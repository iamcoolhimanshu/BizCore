import React from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  LinearProgress,
} from "@mui/material";
import {
  Banknote,
  CreditCard,
  QrCode,
  Wallet,
  Split,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export default function PaymentMethodSelector({
  payMode,
  setPayMode,
  amtTendered,
  setAmtTendered,
  change = 0,
  grandTotal = 0,
  splitCash,
  setSplitCash,
  splitCard,
  setSplitCard,
  splitUPI,
  setSplitUPI,
  splitWallet,
  setSplitWallet,
  splitRemaining = 0,
  splitTotal = 0,
  onShowUpiQr,
  isSelfOrder = false,
  onSelfOrderSubmit,
  paying = false,
  cartEmpty = false,
}) {
  const modes = [
    { key: "Cash", label: "Cash", icon: Banknote },
    { key: "Card", label: "Card", icon: CreditCard },
    { key: "UPI", label: "UPI", icon: QrCode },
    { key: "Wallet", label: "Wallet", icon: Wallet },
    { key: "Split", label: "Split", icon: Split },
  ];

  // Tender quick buttons
  const quickTenders = [
    { label: "Exact", value: grandTotal },
    { label: "₹100", value: 100 },
    { label: "₹200", value: 200 },
    { label: "₹500", value: 500 },
    { label: "₹2000", value: 2000 },
  ];

  // Self Order Mode Payment Buttons
  if (isSelfOrder) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, width: "100%" }}>
        <Button
          fullWidth
          variant="contained"
          onClick={onShowUpiQr}
          disabled={paying || cartEmpty}
          startIcon={<QrCode size={18} />}
          sx={{
            background: POS_THEME.colors.successG,
            color: "#ffffff",
            fontWeight: 800,
            fontSize: 14,
            borderRadius: POS_THEME.radius.md,
            textTransform: "none",
            py: 1.3,
            boxShadow: "0 4px 14px rgba(5, 150, 105, 0.35)",
            "&:hover": { background: "linear-gradient(135deg, #047857 0%, #059669 100%)" },
          }}
        >
          Pay with UPI (GPay/PhonePe) · {formatINR(grandTotal)}
        </Button>

        <Button
          fullWidth
          variant="outlined"
          onClick={() => onSelfOrderSubmit("Counter", false)}
          disabled={paying || cartEmpty}
          sx={{
            borderColor: POS_THEME.colors.primary,
            color: POS_THEME.colors.primary,
            backgroundColor: POS_THEME.colors.primaryLight,
            fontWeight: 700,
            fontSize: 13.5,
            borderRadius: POS_THEME.radius.md,
            textTransform: "none",
            py: 1.2,
            "&:hover": {
              backgroundColor: "#ede9fe",
              borderColor: POS_THEME.colors.primaryHover,
            },
          }}
        >
          {paying ? "Placing Order..." : `Place Order · Pay at Counter · ${formatINR(grandTotal)}`}
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, width: "100%" }}>
      {/* Mode Selection Pills */}
      <Box sx={{ display: "flex", gap: 0.8, width: "100%" }}>
        {modes.map((m) => {
          const Icon = m.icon;
          const isSelected = payMode === m.key;
          return (
            <Button
              key={m.key}
              fullWidth
              size="small"
              onClick={() => setPayMode(m.key)}
              startIcon={<Icon size={14} />}
              sx={{
                textTransform: "none",
                fontWeight: isSelected ? 800 : 600,
                fontSize: 12,
                borderRadius: POS_THEME.radius.sm,
                py: 0.8,
                backgroundColor: isSelected ? POS_THEME.colors.primary : "#ffffff",
                color: isSelected ? "#ffffff" : POS_THEME.colors.slate[600],
                border: `1.5px solid ${isSelected ? POS_THEME.colors.primary : POS_THEME.colors.slate[200]}`,
                boxShadow: isSelected ? "0 2px 8px rgba(79, 70, 229, 0.25)" : "none",
                transition: "all 0.15s ease",
                "&:hover": {
                  backgroundColor: isSelected ? POS_THEME.colors.primaryHover : POS_THEME.colors.slate[100],
                  borderColor: isSelected ? POS_THEME.colors.primaryHover : POS_THEME.colors.slate[300],
                },
              }}
            >
              {m.label}
            </Button>
          );
        })}
      </Box>

      {/* Cash Mode Details */}
      {payMode === "Cash" && (
        <Box
          sx={{
            backgroundColor: "#ffffff",
            p: 1.5,
            borderRadius: POS_THEME.radius.md,
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", gap: 0.6, flexWrap: "wrap" }}>
            {quickTenders.map((qt) => (
              <Button
                key={qt.label}
                size="small"
                variant="outlined"
                onClick={() => setAmtTendered(String(qt.value))}
                sx={{
                  textTransform: "none",
                  fontSize: 11,
                  fontWeight: 700,
                  color: POS_THEME.colors.slate[700],
                  borderColor: POS_THEME.colors.slate[200],
                  borderRadius: POS_THEME.radius.xs,
                  py: 0.3,
                  px: 1,
                  minWidth: 0,
                  "&:hover": {
                    borderColor: POS_THEME.colors.primary,
                    color: POS_THEME.colors.primary,
                    backgroundColor: POS_THEME.colors.primaryLight,
                  },
                }}
              >
                {qt.label}
              </Button>
            ))}
          </Box>

          <TextField
            fullWidth
            size="small"
            type="number"
            placeholder="Amount Tendered by Customer"
            value={amtTendered}
            onChange={(e) => setAmtTendered(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IndianRupee size={15} color={POS_THEME.colors.slate[400]} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: POS_THEME.colors.slate[50],
                borderRadius: POS_THEME.radius.sm,
                fontSize: 13,
                fontWeight: 700,
                "& fieldset": { borderColor: POS_THEME.colors.slate[200] },
                "&.Mui-focused fieldset": { borderColor: POS_THEME.colors.primary },
              },
            }}
          />

          {amtTendered && Number(amtTendered) > 0 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 1,
                borderRadius: POS_THEME.radius.xs,
                backgroundColor:
                  Number(amtTendered) >= grandTotal
                    ? POS_THEME.colors.successLight
                    : POS_THEME.colors.dangerLight,
                border: `1px solid ${
                  Number(amtTendered) >= grandTotal
                    ? POS_THEME.colors.successBorder
                    : POS_THEME.colors.dangerBorder
                }`,
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  color:
                    Number(amtTendered) >= grandTotal
                      ? POS_THEME.colors.success
                      : POS_THEME.colors.danger,
                }}
              >
                {Number(amtTendered) >= grandTotal ? "Change to Return" : "Amount Due"}
              </Typography>
              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 800,
                  color:
                    Number(amtTendered) >= grandTotal
                      ? POS_THEME.colors.success
                      : POS_THEME.colors.danger,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {Number(amtTendered) >= grandTotal
                  ? formatINR(change)
                  : formatINR(grandTotal - Number(amtTendered))}
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {/* UPI Mode Button */}
      {(payMode === "UPI" || payMode === "Split") && (
        <Button
          fullWidth
          size="small"
          onClick={onShowUpiQr}
          startIcon={<QrCode size={16} />}
          sx={{
            backgroundColor: POS_THEME.colors.successLight,
            color: POS_THEME.colors.success,
            border: `1.5px solid ${POS_THEME.colors.successBorder}`,
            borderRadius: POS_THEME.radius.sm,
            textTransform: "none",
            fontWeight: 700,
            fontSize: 12.5,
            py: 0.9,
            "&:hover": {
              backgroundColor: "#d1fae5",
            },
          }}
        >
          Show Live UPI QR Code · {formatINR(grandTotal)}
        </Button>
      )}

      {/* Split Mode Inputs */}
      {payMode === "Split" && (
        <Box
          sx={{
            backgroundColor: "#ffffff",
            borderRadius: POS_THEME.radius.md,
            p: 1.5,
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 800,
              color: POS_THEME.colors.slate[500],
              textTransform: "uppercase",
            }}
          >
            Multi-Tender Split Payment
          </Typography>

          {[
            { label: "Cash", val: splitCash, setter: setSplitCash, icon: Banknote },
            { label: "Card", val: splitCard, setter: setSplitCard, icon: CreditCard },
            { label: "UPI", val: splitUPI, setter: setSplitUPI, icon: QrCode },
            { label: "Wallet", val: splitWallet, setter: setSplitWallet, icon: Wallet },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <Box key={row.label} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: POS_THEME.colors.slate[600], minWidth: 46 }}>
                  {row.label}
                </Typography>
                <TextField
                  size="small"
                  type="number"
                  placeholder="0"
                  value={row.val}
                  onChange={(e) => row.setter(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon size={13} color={POS_THEME.colors.slate[400]} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    flex: 1,
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: POS_THEME.colors.slate[50],
                      borderRadius: POS_THEME.radius.xs,
                      fontSize: 12,
                      "& fieldset": { borderColor: POS_THEME.colors.slate[200] },
                    },
                    "& input": { py: "5px" },
                  }}
                />
              </Box>
            );
          })}

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 0.5 }}>
            <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[500] }}>
              Remaining to cover
            </Typography>
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 800,
                color: splitRemaining > 0.5 ? POS_THEME.colors.danger : POS_THEME.colors.success,
              }}
            >
              {splitRemaining > 0.5 ? formatINR(splitRemaining) : "✓ Fully Covered"}
            </Typography>
          </Box>

          <LinearProgress
            variant="determinate"
            value={Math.min(100, (splitTotal / (grandTotal || 1)) * 100)}
            sx={{
              height: 5,
              borderRadius: 3,
              backgroundColor: POS_THEME.colors.slate[100],
              "& .MuiLinearProgress-bar": {
                backgroundColor:
                  splitRemaining > 0.5 ? POS_THEME.colors.warning : POS_THEME.colors.success,
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
}
