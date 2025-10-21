import { create } from "zustand";
import brain from "brain";
import {
  BalanceResponse,
  Transaction,
  ValidationResponse,
} from "brain/data-contracts";

interface FastagState {
  vehicleNumber: string;
  validation: ValidationResponse | null;
  balance: BalanceResponse | null;
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  setVehicleNumber: (vehicleNumber: string) => void;
  validateVehicle: () => Promise<void>;
  fetchBalance: () => Promise<void>;
  fetchTransactions: () => Promise<void>;
  recharge: (amount: number) => Promise<boolean>;
  reset: () => void;
}

export const useFastagStore = create<FastagState>((set, get) => ({
  vehicleNumber: "",
  validation: null,
  balance: null,
  transactions: [],
  loading: false,
  error: null,

  setVehicleNumber: (vehicleNumber) => set({ vehicleNumber }),

  validateVehicle: async () => {
    const { vehicleNumber } = get();
    set({ loading: true, error: null });
    try {
      const response = await brain.validate_vehicle({
        vehicle_number: vehicleNumber,
      });
      const data = await response.json();
      set({ validation: data, loading: false });
    } catch (error) {
      set({ error: "Failed to validate vehicle", loading: false });
    }
  },

  fetchBalance: async () => {
    const { vehicleNumber } = get();
    set({ loading: true, error: null });
    try {
      const response = await brain.get_balance({ vehicleNumber });
      const data = await response.json();
      set({ balance: data, loading: false });
    } catch (error) {
      set({ error: "Failed to fetch balance", loading: false });
    }
  },

  fetchTransactions: async () => {
    const { vehicleNumber } = get();
    set({ loading: true, error: null });
    try {
      const response = await brain.get_transaction_history({ vehicleNumber });
      const data = await response.json();
      set({ transactions: data.transactions, loading: false });
    } catch (error) {
      set({ error: "Failed to fetch transactions", loading: false });
    }
  },

  recharge: async (amount) => {
    const { vehicleNumber } = get();
    set({ loading: true, error: null });
    try {
      const response = await brain.recharge_fastag({
        vehicle_number: vehicleNumber,
        amount,
      });
      const data = await response.json();
      if (data.status === "SUCCESS") {
        await get().fetchBalance(); // Refresh balance after recharge
        set({ loading: false });
        return true;
      }
      set({ error: data.message, loading: false });
      return false;
    } catch (error) {
      set({ error: "Recharge failed", loading: false });
      return false;
    }
  },

  reset: () =>
    set({
      vehicleNumber: "",
      validation: null,
      balance: null,
      transactions: [],
      loading: false,
      error: null,
    }),
}));
