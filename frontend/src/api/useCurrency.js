import { useState, useEffect, useCallback } from "react";
import api from "./api";

export function useCurrencyList() {
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get("/api/currency/master/active")
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : [];
        setCurrencies(list.map(c => ({
          code: c.code,
          name: c.name,
          symbol: c.symbol,
          
          isBase: c.baseCurrency ?? c.isBaseCurrency ?? false,
        })));
      })
      .catch(() => {
       
        setCurrencies([
          { code: "INR", name: "Indian Rupee", symbol: "₹", isBase: true },
          { code: "USD", name: "US Dollar",    symbol: "$" },
          { code: "EUR", name: "Euro",         symbol: "€" },
          { code: "GBP", name: "British Pound",symbol: "£" },
          { code: "AED", name: "UAE Dirham",   symbol: "د.إ" },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  return { currencies, loading };
}

export function useExchangeRate(from, to) {
  const [rate, setRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRate = useCallback(() => {
    if (!from || !to || from === to) {
      setRate(1.0);
      return;
    }
    setLoading(true);
    setError(null);
    api.get(`/api/currency/rates/active?from=${from}&to=${to}`)
      .then(res => setRate(parseFloat(res.data?.rate) || 1.0))
      .catch(() => {
        setError(`No rate found for ${from}→${to}`);
        setRate(null);
      })
      .finally(() => setLoading(false));
  }, [from, to]);

  useEffect(() => { fetchRate(); }, [fetchRate]);

  return { rate, loading, error, refetch: fetchRate };
}

export function getCurrencyFromDeal(deal) {
  if (!deal) return { currencyCode: "INR", exchangeRate: 1 };
  return {
    currencyCode: deal.currency || deal.currencyCode || "INR",
    exchangeRate:  parseFloat(deal.exchange_rate || deal.exchangeRate || 1) || 1,
  };
}

export const CURRENCY_SOURCE_LABELS = {
  DEFAULT:  { label: "Default",  color: "#64748b" },
  DEAL:     { label: "From Deal",color: "#2563eb" },
  LEAD:     { label: "From Lead",color: "#7c3aed" },
  OVERRIDE: { label: "Override", color: "#d97706" },
  SO:       { label: "From SO",  color: "#059669" },
  INVOICE:  { label: "From Invoice", color: "#ea580c" },
};

/** Convert amount using exchange rate */
export function convertAmount(amount, rate) {
  const a = parseFloat(amount) || 0;
  const r = parseFloat(rate) || 1;
  return +(a * r).toFixed(2);
}


export function getCurrencyBadge(currencyCode, source) {
  const src = CURRENCY_SOURCE_LABELS[source] || CURRENCY_SOURCE_LABELS.DEFAULT;
  return {
    label: `${currencyCode || "INR"} • ${src.label}`,
    sx: {
      background: src.color + "18",
      color: src.color,
      border: `1px solid ${src.color}40`,
      fontWeight: 700,
      fontSize: "10px",
      borderRadius: "20px",
      height: 20,
    },
  };
}