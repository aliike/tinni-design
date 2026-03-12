import { create } from 'zustand';
import { CurrencyType } from '@/types/cost';
import { DEFAULT_USD_RATE, DEFAULT_EUR_RATE } from '@/constants/costs';

interface CostState {
  currency: CurrencyType;
  usdRate: number;
  eurRate: number;

  setCurrency: (currency: CurrencyType) => void;
  setRates: (usdRate: number, eurRate: number) => void;
}

export const useCostStore = create<CostState>((set) => ({
  currency: 'TL',
  usdRate: DEFAULT_USD_RATE,
  eurRate: DEFAULT_EUR_RATE,

  setCurrency: (currency: CurrencyType) => set({ currency }),
  setRates: (usdRate: number, eurRate: number) => set({ usdRate, eurRate }),
}));
