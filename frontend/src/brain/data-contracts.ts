/** BalanceResponse */
export interface BalanceResponse {
  /** Vehicle Number */
  vehicle_number: string;
  /**
   * Balance
   * @exclusiveMin 0
   */
  balance: number;
  /** Customer Name */
  customer_name: string;
  /** Tag Status */
  tag_status: string;
}

/** HTTPValidationError */
export interface HTTPValidationError {
  /** Detail */
  detail?: ValidationError[];
}

/** HealthResponse */
export interface HealthResponse {
  /** Status */
  status: string;
}

/** RechargeRequest */
export interface RechargeRequest {
  /** Vehicle Number */
  vehicle_number: string;
  /**
   * Amount
   * Recharge amount
   * @exclusiveMin 0
   */
  amount: number;
}

/** RechargeResponse */
export interface RechargeResponse {
  /** Transaction Id */
  transaction_id: string;
  /** Vehicle Number */
  vehicle_number: string;
  /** Amount */
  amount: number;
  /** New Balance */
  new_balance: number;
  /** Status */
  status: string;
  /** Message */
  message: string;
}

/** Transaction */
export interface Transaction {
  /** Id */
  id: string;
  /**
   * Date
   * @format date-time
   */
  date: string;
  /** Amount */
  amount: number;
  /** Type */
  type: string;
  /** Description */
  description: string;
}

/** TransactionHistoryResponse */
export interface TransactionHistoryResponse {
  /** Vehicle Number */
  vehicle_number: string;
  /** Transactions */
  transactions: Transaction[];
}

/** ValidationError */
export interface ValidationError {
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
}

/** ValidationResponse */
export interface ValidationResponse {
  /** Is Valid */
  is_valid: boolean;
  /** Vehicle Number */
  vehicle_number: string;
  /** Message */
  message: string;
}

/** Vehicle */
export interface Vehicle {
  /**
   * Vehicle Number
   * Vehicle registration number, e.g., MH12AB1234
   */
  vehicle_number: string;
}

export type CheckHealthData = HealthResponse;

export type CheckHealthResult = any;

export type ValidateVehicleData = ValidationResponse;

export type ValidateVehicleError = HTTPValidationError;

export interface GetBalanceParams {
  /** Vehicle Number */
  vehicleNumber: string;
}

export type GetBalanceData = BalanceResponse;

export type GetBalanceError = HTTPValidationError;

export interface GetTransactionHistoryParams {
  /** Vehicle Number */
  vehicleNumber: string;
}

export type GetTransactionHistoryData = TransactionHistoryResponse;

export type GetTransactionHistoryError = HTTPValidationError;

export type RechargeFastagData = RechargeResponse;

export type RechargeFastagError = HTTPValidationError;
