"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CurrencyCode = "GBP" | "USD" | "EUR" | "CAD";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  shortLabel: string;
  name: string;
  rateFromGbp: number;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  GBP: {
    code: "GBP",
    symbol: "£",
    shortLabel: "GBP £",
    name: "British Pound",
    rateFromGbp: 1,
    locale: "en-GB",
  },
  USD: {
    code: "USD",
    symbol: "$",
    shortLabel: "USD $",
    name: "US Dollar",
    rateFromGbp: 1.28,
    locale: "en-US",
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    shortLabel: "EUR €",
    name: "Euro",
    rateFromGbp: 1.18,
    locale: "en-IE",
  },
  CAD: {
    code: "CAD",
    symbol: "CA$",
    shortLabel: "CAD $",
    name: "Canadian Dollar",
    rateFromGbp: 1.78,
    locale: "en-CA",
  },
};

const STORAGE_KEY = "stamply_currency_v1";

interface CurrencyContextValue {
  currency: CurrencyCode;
  config: CurrencyConfig;
  setCurrency: (code: CurrencyCode) => void;
  convertFromGbp: (gbpAmount: number) => number;
  formatAmount: (gbpAmount: number, decimals?: number) => string;
  formatWhole: (gbpAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "GBP",
  config: CURRENCIES.GBP,
  setCurrency: () => {},
  convertFromGbp: (amt) => amt,
  formatAmount: (amt, decimals = 0) => `£${amt.toFixed(decimals)}`,
  formatWhole: (amt) => `£${Math.round(amt)}`,
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("GBP");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
      if (saved && CURRENCIES[saved]) {
        setCurrencyState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore
    }
  };

  const config = CURRENCIES[currency];

  const convertFromGbp = (gbpAmount: number) => gbpAmount * config.rateFromGbp;

  const formatAmount = (gbpAmount: number, decimals = 2) => {
    const val = convertFromGbp(gbpAmount);
    return `${config.symbol}${val.toLocaleString(config.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  };

  const formatWhole = (gbpAmount: number) => {
    if (gbpAmount === 0) return `${config.symbol}0`;
    const val = Math.round(convertFromGbp(gbpAmount));
    return `${config.symbol}${val.toLocaleString(config.locale)}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        config,
        setCurrency,
        convertFromGbp,
        formatAmount,
        formatWhole,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
