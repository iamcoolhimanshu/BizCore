import React from "react";
import { Box, Typography, Divider } from "@mui/material";
import { Sparkles, Tag } from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export default function PriceSummary({
  subTotal = 0,
  taxTotal = 0,
  discountTotal = 0,
  couponDiscount = 0,
  couponCode = "",
  billDiscount = 0,
  loyaltyDiscount = 0,
  grandTotal = 0,
  loyaltyEarned = 0,
}) {
  return (
    <Box
      sx={{
        backgroundColor: "#ffffff",
        borderRadius: POS_THEME.radius.md,
        p: 1.75,
        border: `1px solid ${POS_THEME.colors.slate[200]}`,
        display: "flex",
        flexDirection: "column",
        gap: 0.8,
      }}
    >
      {/* Subtotal */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[600] }}>
          Subtotal
        </Typography>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 600,
            color: POS_THEME.colors.slate[800],
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatINR(subTotal)}
        </Typography>
      </Box>

      {/* Tax / GST */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[600] }}>
          GST / Taxes
        </Typography>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 600,
            color: POS_THEME.colors.slate[800],
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatINR(taxTotal)}
        </Typography>
      </Box>

      {/* Discounts breakdown if any */}
      {discountTotal > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.4 }}>
          {billDiscount > 0 && (
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography sx={{ fontSize: 12, color: POS_THEME.colors.success }}>
                Special Bill Discount
              </Typography>
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: POS_THEME.colors.success,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                -{formatINR(billDiscount)}
              </Typography>
            </Box>
          )}

          {couponDiscount > 0 && (
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography sx={{ fontSize: 12, color: POS_THEME.colors.success }}>
                Coupon ({couponCode})
              </Typography>
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: POS_THEME.colors.success,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                -{formatINR(couponDiscount)}
              </Typography>
            </Box>
          )}

          {loyaltyDiscount > 0 && (
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography sx={{ fontSize: 12, color: POS_THEME.colors.success }}>
                Loyalty Points Redeemed
              </Typography>
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: POS_THEME.colors.success,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                -{formatINR(loyaltyDiscount)}
              </Typography>
            </Box>
          )}
        </Box>
      )}

      <Divider sx={{ my: 0.5, borderColor: POS_THEME.colors.slate[200] }} />

      {/* Grand Total */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <Typography
          sx={{
            fontSize: 14.5,
            fontWeight: 800,
            color: POS_THEME.colors.slate[900],
          }}
        >
          Grand Total
        </Typography>
        <Typography
          sx={{
            fontSize: 20,
            fontWeight: 900,
            color: POS_THEME.colors.primary,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatINR(grandTotal)}
        </Typography>
      </Box>

      {/* Points Earned Banner */}
      {loyaltyEarned > 0 && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.6,
            mt: 0.5,
            backgroundColor: POS_THEME.colors.warningLight,
            border: `1px solid ${POS_THEME.colors.warningBorder}`,
            borderRadius: POS_THEME.radius.xs,
            px: 1,
            py: 0.5,
          }}
        >
          <Sparkles size={13} color={POS_THEME.colors.warning} />
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#92400e" }}>
            Customer earns +{loyaltyEarned} loyalty points on this order
          </Typography>
        </Box>
      )}
    </Box>
  );
}
