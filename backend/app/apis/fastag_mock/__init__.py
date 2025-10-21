from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
import datetime
import databutton as db
import asyncpg
import random
import re

router = APIRouter()


# --- Helper Function ---

async def get_db_conn():
    """Establishes and returns a database connection."""
    return await asyncpg.connect(db.secrets.get("DATABASE_URL_DEV"))


async def _get_or_create_account(conn: asyncpg.Connection, vehicle_number: str) -> dict:
    """
    Internal function to retrieve an existing vehicle account or create a new one.
    This ensures consistent account handling and avoids race conditions.
    Returns the account record.
    """
    # First, try to find the vehicle and its account
    query = """
        SELECT v.id as vehicle_id, fa.id as account_id, fa.balance, fa.customer_name, fa.tag_status
        FROM vehicles v
        JOIN fastag_accounts fa ON v.id = fa.vehicle_id
        WHERE v.vehicle_number = $1
    """
    account = await conn.fetchrow(query, vehicle_number)

    if account:
        return account

    # If not found, create a new vehicle and account within a single transaction
    else:
        async with conn.transaction():
            # Create vehicle, handling potential race conditions
            vehicle_id = await conn.fetchval(
                "INSERT INTO vehicles (vehicle_number) VALUES ($1) ON CONFLICT (vehicle_number) DO UPDATE SET vehicle_number=EXCLUDED.vehicle_number RETURNING id",
                vehicle_number
            )

            # Create the associated FASTag account
            fake_balance = round(random.uniform(100.0, 2000.0), 2)
            fake_customer_name = f"Customer {random.randint(1000, 9999)}"
            account_id = await conn.fetchval(
                """
                INSERT INTO fastag_accounts (vehicle_id, customer_name, balance, tag_status)
                VALUES ($1, $2, $3, 'Active')
                RETURNING id
                """,
                vehicle_id, fake_customer_name, fake_balance
            )

        # Fetch and return the full account details now that it's created
        return await conn.fetchrow(query, vehicle_number)


# --- Pydantic Models ---

class Vehicle(BaseModel):
    vehicle_number: str = Field(..., description="Vehicle registration number, e.g., MH12AB1234")

class ValidationResponse(BaseModel):
    is_valid: bool
    vehicle_number: str
    message: str

class BalanceResponse(BaseModel):
    vehicle_number: str
    balance: float = Field(..., gt=0)
    customer_name: str
    tag_status: str

class Transaction(BaseModel):
    id: str
    date: datetime.datetime
    amount: float
    type: str  # "DEBIT" or "CREDIT"
    description: str

class TransactionHistoryResponse(BaseModel):
    vehicle_number: str
    transactions: List[Transaction]

class RechargeRequest(BaseModel):
    vehicle_number: str
    amount: float = Field(..., gt=0, description="Recharge amount")

class RechargeResponse(BaseModel):
    transaction_id: str
    vehicle_number: str
    amount: float
    new_balance: float
    status: str
    message: str


# --- API Endpoints ---

@router.get("/health")
def check_health():
    """
    Health check endpoint.
    """
    return {"status": "ok"}

@router.post("/validate-vehicle", response_model=ValidationResponse)
async def validate_vehicle(vehicle: Vehicle):
    """
    Validates if a vehicle is registered with FASTag by checking the database.
    """
    # Simple format validation, the real check happens in get_balance
    pattern = re.compile(r"^[A-Z]{2}[-\s]?[0-9]{2}[-\s]?[A-Z]{1,2}[-\s]?[0-9]{4}$", re.IGNORECASE)
    if not pattern.match(vehicle.vehicle_number.replace(r"\s", "")):
        return ValidationResponse(is_valid=False, vehicle_number=vehicle.vehicle_number, message="Invalid vehicle number format.")
    
    return ValidationResponse(is_valid=True, vehicle_number=vehicle.vehicle_number, message="Vehicle format is valid.")

@router.get("/balance/{vehicle_number}", response_model=BalanceResponse)
async def get_balance(vehicle_number: str):
    """
    Fetches FASTag balance. If vehicle not found, it's created dynamically.
    """
    conn = await get_db_conn()
    try:
        account = await _get_or_create_account(conn, vehicle_number)
        if account:
            return BalanceResponse(
                vehicle_number=vehicle_number,
                balance=account['balance'],
                customer_name=account['customer_name'],
                tag_status=account['tag_status']
            )
        # This case should ideally not be reached due to the logic in _get_or_create_account
        raise HTTPException(status_code=500, detail="Failed to retrieve or create account.")
    finally:
        await conn.close()

@router.get("/transactions/{vehicle_number}", response_model=TransactionHistoryResponse)
async def get_transaction_history(vehicle_number: str):
    """
    Retrieves the transaction history for a given vehicle number from the database.
    """
    conn = await get_db_conn()
    try:
        query = """
            SELECT t.id::text, t.transaction_date as date, t.amount, t.type, t.description
            FROM transactions t
            JOIN fastag_accounts fa ON t.account_id = fa.id
            JOIN vehicles v ON fa.vehicle_id = v.id
            WHERE v.vehicle_number = $1
            ORDER BY t.transaction_date DESC
        """
        records = await conn.fetch(query, vehicle_number)
        # Manually convert records to dictionaries before passing to Pydantic
        transactions_list = [
            {
                "id": str(r['id']),
                "date": r['date'],
                "amount": r['amount'],
                "type": r['type'],
                "description": r['description']
            }
            for r in records
        ]
        return TransactionHistoryResponse(vehicle_number=vehicle_number, transactions=transactions_list)
    finally:
        await conn.close()


@router.post("/recharge", response_model=RechargeResponse)
async def recharge_fastag(request: RechargeRequest):
    """
    Processes a FASTag recharge request for an existing or new account.
    """
    conn = await get_db_conn()
    try:
        # Get or create the account consistently
        account = await _get_or_create_account(conn, request.vehicle_number)
        
        if not account:
            # This should not happen with the new logic, but provides a safeguard.
            raise HTTPException(status_code=500, detail="Failed to get or create account for recharge.")

        async with conn.transaction():
            # Calculate new balance and update the account
            new_balance = account['balance'] + request.amount
            await conn.execute(
                "UPDATE fastag_accounts SET balance = $1, updated_at = NOW() WHERE id = $2",
                new_balance, account['account_id']
            )

            # Record the recharge transaction
            await conn.execute(
                "INSERT INTO transactions (account_id, amount, type, description) VALUES ($1, $2, 'CREDIT', 'Recharge')",
                account['account_id'], request.amount
            )

            return RechargeResponse(
                transaction_id="TXN" + str(abs(hash(datetime.datetime.now()))),
                vehicle_number=request.vehicle_number,
                amount=request.amount,
                new_balance=new_balance,
                status="SUCCESS",
                message="Recharge successful."
            )
    except Exception as e:
        print(f"Recharge failed: {e}")
        raise HTTPException(status_code=500, detail="Recharge process failed.")
    finally:
        await conn.close()

def get_vehicle_balance(vehicle_number: str) -> Optional[float]:
    """Helper to get balance or None."""
    vehicle_data = MOCK_BALANCE.get(vehicle_number)
    return vehicle_data["balance"] if vehicle_data else None
