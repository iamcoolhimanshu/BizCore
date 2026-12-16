import React from "react";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Button,
  FormControl,
  Select,
  MenuItem,
  CircularProgress,
  Chip,
} from "@mui/material";
import { Phone, User, Star, Search, UtensilsCrossed } from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export default function CustomerSelector({
  customerPhone,
  setCustomerPhone,
  customerName,
  setCustomerName,
  loyaltyTier,
  setLoyaltyTier,
  loyaltyBalance = 0,
  loyaltyRedeem = 0,
  setLoyaltyRedeem,
  onLookupCustomer,
  lookupLoading = false,
  isSelfOrder = false,
  urlTable = "",
}) {
  const redeemDiscount = Math.min(loyaltyRedeem, loyaltyBalance) / 10;

  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: "#ffffff",
        borderBottom: `1px solid ${POS_THEME.colors.slate[200]}`,
        display: "flex",
        flexDirection: "column",
        gap: 1.25,
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 800,
            color: POS_THEME.colors.slate[500],
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {isSelfOrder ? "Customer & Dining Details" : "Customer Information"}
        </Typography>

        {isSelfOrder && urlTable && (
          <Chip
            size="small"
            icon={<UtensilsCrossed size={12} color={POS_THEME.colors.success} />}
            label={`Table #${urlTable}`}
            sx={{
              backgroundColor: POS_THEME.colors.successLight,
              color: POS_THEME.colors.success,
              fontWeight: 700,
              fontSize: 11,
              height: 22,
            }}
          />
        )}
      </Box>

      {/* Phone Lookup Row */}
      <Box sx={{ display: "flex", gap: 1 }}>
        <TextField
          size="small"
          placeholder={isSelfOrder ? "Phone Number (for SMS & Token)" : "Phone number (for lookup)"}
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onLookupCustomer()}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Phone size={14} color={POS_THEME.colors.slate[400]} />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: 1,
            "& .MuiOutlinedInput-root": {
              backgroundColor: POS_THEME.colors.slate[50],
              borderRadius: POS_THEME.radius.sm,
              fontSize: 12.5,
              "& fieldset": { borderColor: POS_THEME.colors.slate[200] },
              "&:hover fieldset": { borderColor: POS_THEME.colors.slate[300] },
              "&.Mui-focused fieldset": { borderColor: POS_THEME.colors.primary },
            },
            "& input": { py: "7px" },
          }}
        />

        {!isSelfOrder && (
          <Button
            size="small"
            variant="contained"
            onClick={onLookupCustomer}
            disabled={lookupLoading}
            sx={{
              backgroundColor: POS_THEME.colors.primaryLight,
              color: POS_THEME.colors.primary,
              boxShadow: "none",
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: POS_THEME.radius.sm,
              minWidth: 58,
              border: "1px solid #c7d2fe",
              "&:hover": {
                backgroundColor: "#e0e7ff",
                boxShadow: "none",
              },
            }}
          >
            {lookupLoading ? <CircularProgress size={14} color="inherit" /> : "Find"}
          </Button>
        )}
      </Box>

      {/* Customer Name & Tier */}
      <Box sx={{ display: "flex", gap: 1 }}>
        <TextField
          size="small"
          placeholder={isSelfOrder ? "Your Name / Guest Name" : "Customer Name"}
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <User size={14} color={POS_THEME.colors.slate[400]} />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: 1,
            "& .MuiOutlinedInput-root": {
              backgroundColor: POS_THEME.colors.slate[50],
              borderRadius: POS_THEME.radius.sm,
              fontSize: 12.5,
              "& fieldset": { borderColor: POS_THEME.colors.slate[200] },
              "&:hover fieldset": { borderColor: POS_THEME.colors.slate[300] },
              "&.Mui-focused fieldset": { borderColor: POS_THEME.colors.primary },
            },
            "& input": { py: "7px" },
          }}
        />

        {!isSelfOrder && (
          <FormControl size="small" sx={{ width: 115 }}>
            <Select
              value={loyaltyTier || ""}
              onChange={(e) => setLoyaltyTier(e.target.value)}
              displayEmpty
              sx={{
                backgroundColor: POS_THEME.colors.slate[50],
                borderRadius: POS_THEME.radius.sm,
                fontSize: 12,
                fontWeight: 600,
                color: loyaltyTier ? POS_THEME.colors.primary : POS_THEME.colors.slate[500],
                "& fieldset": { borderColor: POS_THEME.colors.slate[200] },
                "& .MuiSelect-select": { py: "7px" },
              }}
            >
              <MenuItem value="" sx={{ fontSize: 12 }}>
                Tier (None)
              </MenuItem>
              {["Bronze", "Silver", "Gold", "Platinum"].map((t) => (
                <MenuItem key={t} value={t} sx={{ fontSize: 12, fontWeight: 600 }}>
                  {t}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Box>

      {/* Loyalty Points Redemption Box */}
      {loyaltyBalance > 0 && (
        <Box
          sx={{
            backgroundColor: POS_THEME.colors.warningLight,
            border: `1px solid ${POS_THEME.colors.warningBorder}`,
            borderRadius: POS_THEME.radius.sm,
            p: 1.2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
            <Star size={14} color={POS_THEME.colors.warning} />
            <Typography sx={{ fontSize: 11.5, color: "#92400e", fontWeight: 700 }}>
              Balance: {loyaltyBalance} pts
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
            <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[600] }}>
              Redeem:
            </Typography>
            <input
              type="number"
              min={0}
              max={loyaltyBalance}
              value={loyaltyRedeem || ""}
              onChange={(e) =>
                setLoyaltyRedeem(Math.min(Math.max(0, Number(e.target.value)), loyaltyBalance))
              }
              style={{
                width: 54,
                border: `1px solid ${POS_THEME.colors.warningBorder}`,
                borderRadius: 6,
                padding: "2px 6px",
                fontSize: 11.5,
                fontWeight: 700,
                backgroundColor: "#ffffff",
                outline: "none",
                textAlign: "center",
              }}
            />
            <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: POS_THEME.colors.success }}>
              = {formatINR(redeemDiscount)}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
