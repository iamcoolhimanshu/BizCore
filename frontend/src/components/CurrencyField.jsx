import React, { useState, useEffect } from "react";
import {
  Box, Select, MenuItem, TextField, Chip, Typography,
  FormControl, Tooltip, CircularProgress,
} from "@mui/material";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { CURRENCY_SOURCE_LABELS, useExchangeRate } from "../api/useCurrency";

const selSx = {
  fontSize: 13,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94A3B8" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2563EB" },
  borderRadius: "8px",
};

export default function CurrencyField({
  currency = "INR",
  exchangeRate,
  source = "DEFAULT",
  currencies = [],
  baseCurrency = "INR",
  onChange,
  readOnly = false,
}) {
  // Auto-fetch rate when currency changes (only used as a suggestion, not forced)
  const { rate: autoRate, loading: rateLoading } = useExchangeRate(currency, baseCurrency);
  const srcMeta = CURRENCY_SOURCE_LABELS[source] || CURRENCY_SOURCE_LABELS.DEFAULT;

  // Local editable value — user can freely type; we only seed from prop or autoRate
  const [localRate, setLocalRate] = useState(
    exchangeRate != null && exchangeRate !== "" ? String(exchangeRate) : ""
  );

  // Sync if parent prop changes from outside (e.g. loading saved record)
  useEffect(() => {
    if (exchangeRate != null && exchangeRate !== "") {
      setLocalRate(String(exchangeRate));
    }
  }, [exchangeRate]);

  // When currency changes: reset local rate so user can enter fresh value
  const handleCurrencyChange = (newCode) => {
    setLocalRate("");
    onChange?.(newCode, null, "OVERRIDE");
  };

  // User typing in exchange rate field
  const handleRateChange = (val) => {
    setLocalRate(val);
    const r = parseFloat(val);
    onChange?.(currency, isNaN(r) ? null : r, "OVERRIDE");
  };

  // "Use" button: apply auto-fetched rate
  const applyAutoRate = () => {
    if (autoRate != null) {
      setLocalRate(String(autoRate));
      onChange?.(currency, autoRate, "OVERRIDE");
    }
  };

  // Display: show localRate while typing; fall back to empty string (not "1")
  const displayValue = rateLoading ? "" : localRate;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
        <CurrencyExchangeIcon sx={{ fontSize: 13, color: "#64748b" }} />
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          Currency
        </Typography>
        <Chip
          label={srcMeta.label}
          size="small"
          sx={{
            ml: 0.5,
            background: srcMeta.color + "18",
            color: srcMeta.color,
            border: `1px solid ${srcMeta.color}40`,
            fontWeight: 700, fontSize: "9px", borderRadius: "20px", height: 16,
            "& .MuiChip-label": { px: "6px" },
          }}
        />
      </Box>

      <Box sx={{ display: "flex", gap: 1 }}>
        {/* Currency Code */}
        <FormControl size="small" sx={{ minWidth: 110 }}>
          <Select
            value={currency}
            onChange={e => handleCurrencyChange(e.target.value)}
            disabled={readOnly}
            sx={selSx}
          >
            {currencies.length > 0
              ? currencies.map(c => (
                  <MenuItem key={c.code} value={c.code}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{c.code}</Typography>
                      <Typography sx={{ fontSize: 11, color: "#64748b" }}>{c.symbol}</Typography>
                    </Box>
                  </MenuItem>
                ))
              : ["INR", "USD", "EUR", "GBP", "AED"].map(c => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))
            }
          </Select>
        </FormControl>

        {/* Exchange Rate — fully user-editable, never auto-forced */}
        <Box sx={{ position: "relative", flex: 1 }}>
          <TextField
            size="small"
            type="number"
            label="Exchange Rate"
            value={displayValue}
            onChange={e => handleRateChange(e.target.value)}
            disabled={readOnly}
            placeholder="Enter rate"
            inputProps={{ step: "0.0001", min: 0 }}
            sx={{
              width: "100%",
              "& .MuiInputBase-input": { fontSize: 13 },
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0", borderRadius: "8px" },
            }}
          />
          {rateLoading && (
            <CircularProgress size={14} sx={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)" }} />
          )}
        </Box>

        {currency !== baseCurrency && localRate && (
          <Tooltip title={`1 ${currency} = ${localRate} ${baseCurrency}. All amounts will be stored in ${baseCurrency} equivalent.`}>
            <InfoOutlinedIcon sx={{ fontSize: 18, color: "#94A3B8", mt: 1, cursor: "help" }} />
          </Tooltip>
        )}
      </Box>

      {!readOnly && autoRate && currency !== baseCurrency && (
        <Typography sx={{ fontSize: 10, color: "#64748b", mt: 0.25 }}>
          Current rate: 1 {currency} = {autoRate} {baseCurrency}
          {" "}
          <Box
            component="span"
            onClick={applyAutoRate}
            sx={{ color: "#2563eb", cursor: "pointer", textDecoration: "underline" }}
          >
            Use
          </Box>
        </Typography>
      )}
    </Box>
  );
}
