import React, { useState, useEffect } from "react";
import { Search, Wallet, History, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { useFastagStore } from "utils/store";

export default function App() {
  const {
    vehicleNumber,
    setVehicleNumber,
    validation,
    balance,
    transactions,
    loading,
    error,
    validateVehicle,
    fetchBalance,
    fetchTransactions,
    recharge,
    reset,
  } = useFastagStore();

  const [step, setStep] = useState<"search" | "balance" | "recharge" | "success">("search");
  const [rechargeAmount, setRechargeAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (validation?.is_valid) {
      fetchBalance();
      fetchTransactions();
      setStep("balance");
    } else if (validation) {
      setLocalError(validation.message);
    }
  }, [validation, fetchBalance, fetchTransactions]);

  const validateVehicleNumberFormat = (number: string) => {
    const pattern = /^[A-Z]{2}[-\s]?[0-9]{2}[-\s]?[A-Z]{1,2}[-\s]?[0-9]{4}$/i;
    return pattern.test(number.replace(/\s/g, ""));
  };

  const handleSearch = () => {
    setLocalError("");
    if (!vehicleNumber.trim()) {
      setLocalError("Please enter a vehicle number");
      return;
    }
    if (!validateVehicleNumberFormat(vehicleNumber)) {
      setLocalError("Invalid vehicle number format. Use format: MH12AB1234");
      return;
    }
    validateVehicle();
  };

  const handleRecharge = async () => {
    setLocalError("");
    if (!rechargeAmount || parseFloat(rechargeAmount) < 100) {
      setLocalError("Minimum recharge amount is ₹100");
      return;
    }
    if (!paymentMethod) {
      setLocalError("Please select a payment method");
      return;
    }
    const success = await recharge(parseFloat(rechargeAmount));
    if (success) {
      setStep("success");
    }
  };

  const resetFlow = () => {
    reset();
    setRechargeAmount("");
    setPaymentMethod("");
    setLocalError("");
    setStep("search");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-semibold text-foreground">FASTag QuickPay</h1>
          <p className="text-sm text-muted-foreground">Check balance and recharge your FASTag</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Search Step */}
        {step === "search" && (
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center gap-3 mb-6">
              <Search className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-medium text-foreground">Enter Vehicle Number</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="vehicle" className="block text-sm font-medium text-foreground mb-2">
                  Vehicle Registration Number
                </label>
                <input
                  id="vehicle"
                  type="text"
                  placeholder="e.g., MH12AB1234"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={loading}
                />
              </div>

              {(error || localError) && (
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error || localError}</span>
                </div>
              )}

              <button
                onClick={handleSearch}
                className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center justify-center"
                disabled={loading}
              >
                {loading ? "Searching..." : "Check Balance"}
              </button>
            </div>
          </div>
        )}

        {/* Balance Display Step */}
        {step === "balance" && balance && (
          <div className="space-y-6">
            {/* Balance Card */}
            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-foreground">Vehicle: {balance.vehicle_number}</h2>
                <button
                  onClick={resetFlow}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Change
                </button>
              </div>

              <div className="bg-muted rounded-md p-6 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Wallet className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Current Balance</span>
                </div>
                <p className="text-4xl font-semibold text-foreground tabular-nums">₹{balance.balance.toFixed(2)}</p>
              </div>

              <button
                onClick={() => setStep("recharge")}
                className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
              >
                Recharge Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Transaction History */}
            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <History className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-medium text-foreground">Recent Transactions</h3>
              </div>

              <div className="space-y-3">
                {transactions.map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{txn.description}</p>
                      <p className="text-xs text-muted-foreground">{new Date(txn.date).toLocaleString()}</p>
                    </div>
                    <span className={`text-sm font-medium tabular-nums ${txn.type === 'CREDIT' ? 'text-green-600 dark:text-green-500' : 'text-foreground'}`}>
                      {txn.type === 'CREDIT' ? '+' : '-'}₹{Math.abs(txn.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recharge Step */}
        {step === "recharge" && (
          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-xl font-medium text-foreground mb-6">Recharge FASTag</h2>

            <div className="space-y-6">
              {/* Amount Selection */}
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-foreground mb-2">
                  Recharge Amount
                </label>
                <input
                  id="amount"
                  type="number"
                  placeholder="Enter amount (min ₹100)"
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {[200, 500, 1000].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setRechargeAmount(amt.toString())}
                      className="py-2 px-4 rounded-md border border-border bg-background hover:bg-muted text-sm font-medium text-foreground transition-colors"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-3">
                  Payment Method
                </label>
                <div className="space-y-2">
                  {["UPI", "Net Banking", "Wallet"].map((method) => (
                    <label
                      key={method}
                      className="flex items-center gap-3 p-3 rounded-md border border-input bg-background cursor-pointer hover:bg-muted transition-colors"
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method}
                        checked={paymentMethod === method}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-foreground">{method}</span>
                    </label>
                  ))}
                </div>
              </div>

              {(error || localError) && (
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error || localError}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setStep("balance");
                    setLocalError("");
                  }}
                  className="flex-1 py-3 rounded-md border border-border bg-background text-foreground font-medium hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRecharge}
                  className="flex-1 bg-primary text-primary-foreground py-3 rounded-md font-medium hover:bg-primary/90 transition-colors"
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Pay Now"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Step */}
        {step === "success" && (
          <div className="bg-card rounded-lg border border-border p-6 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-500" />
              </div>
            </div>
            
            <h2 className="text-2xl font-semibold text-foreground mb-2">Recharge Successful!</h2>
            <p className="text-muted-foreground mb-6">
              Your FASTag has been recharged with ₹{rechargeAmount}
            </p>

            <div className="bg-muted rounded-md p-4 mb-6">
              <p className="text-sm text-muted-foreground mb-1">New Balance</p>
              <p className="text-3xl font-semibold text-foreground tabular-nums">₹{balance?.balance.toFixed(2)}</p>
            </div>

            <button
              onClick={resetFlow}
              className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium hover:bg-primary/90 transition-colors"
            >
              Done
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
