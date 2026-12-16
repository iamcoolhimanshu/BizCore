import React from "react";
import { Box, Typography, Paper } from "@mui/material";
import {
  Receipt,
  IndianRupee,
  TrendingUp,
  ShoppingCart,
  Package,
  PauseCircle,
  Sparkles,
  QrCode,
  Tag,
  UtensilsCrossed,
} from "lucide-react";
import { POS_THEME } from "../posTheme";

export default function POSSummaryCards({
  kpis,
  cartCount = 0,
  productsCount = 0,
  heldCount = 0,
  loyaltyBalance = 0,
  incomingOrdersCount = 0,
  selectedPriceListName = "Standard",
  isSelfOrder = false,
  urlTable = "",
  urlUnbilled = false,
}) {
  const cards = isSelfOrder
    ? [
        {
          label: "Available Menu",
          value: `${productsCount} Products`,
          icon: Package,
          color: "#2563eb",
          bgColor: "#eff6ff",
          borderColor: "#bfdbfe",
        },
        {
          label: "Cart Items",
          value: `${cartCount} Items`,
          icon: ShoppingCart,
          color: "#e11d48",
          bgColor: "#fff1f2",
          borderColor: "#fecdd3",
        },
        {
          label: "Dining Mode",
          value: urlTable ? `Table #${urlTable}` : "Takeaway / Direct",
          icon: UtensilsCrossed,
          color: "#059669",
          bgColor: "#ecfdf5",
          borderColor: "#a7f3d0",
        },
        {
          label: "Payment Mode",
          value: urlUnbilled ? "Pay Online / Counter" : "Instant UPI",
          icon: QrCode,
          color: "#7c3aed",
          bgColor: "#faf5ff",
          borderColor: "#e9d5ff",
        },
        {
          label: "Store Status",
          value: "Open · Accepting",
          icon: Sparkles,
          color: "#059669",
          bgColor: "#ecfdf5",
          borderColor: "#a7f3d0",
        },
      ]
    : [
        {
          label: "Today's Bills",
          value: kpis.total ?? 0,
          icon: Receipt,
          color: "#2563eb",
          bgColor: "#eff6ff",
          borderColor: "#dbeafe",
        },
        {
          label: "Today's Revenue",
          value: kpis.revenue || "₹0",
          icon: IndianRupee,
          color: "#059669",
          bgColor: "#ecfdf5",
          borderColor: "#d1fae5",
        },
        {
          label: "Avg Bill (Today)",
          value: kpis.avgBill || "₹0",
          icon: TrendingUp,
          color: "#d97706",
          bgColor: "#fffbeb",
          borderColor: "#fef3c7",
        },
        {
          label: "Cart Items",
          value: cartCount,
          icon: ShoppingCart,
          color: "#e11d48",
          bgColor: "#fff1f2",
          borderColor: "#fecdd3",
        },
        {
          label: "Total Products",
          value: productsCount,
          icon: Package,
          color: "#4f46e5",
          bgColor: "#eef2ff",
          borderColor: "#e0e7ff",
        },
        {
          label: "Price List",
          value: selectedPriceListName || "Standard",
          icon: Tag,
          color: "#7c3aed",
          bgColor: "#faf5ff",
          borderColor: "#f3e8ff",
          isText: true,
        },
        {
          label: "Hold Orders",
          value: heldCount,
          icon: PauseCircle,
          color: "#ea580c",
          bgColor: "#fff7ed",
          borderColor: "#ffedd5",
        },
        {
          label: "QR Orders",
          value: incomingOrdersCount,
          icon: QrCode,
          color: "#059669",
          bgColor: "#ecfdf5",
          borderColor: "#d1fae5",
        },
        {
          label: "Loyalty Points",
          value: loyaltyBalance || 0,
          icon: Sparkles,
          color: "#9333ea",
          bgColor: "#faf5ff",
          borderColor: "#f3e8ff",
        },
      ];

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "stretch",
        px: { xs: 2, sm: 3 },
        py: 1,
        backgroundColor: POS_THEME.colors.slate[50],
        borderBottom: `1px solid ${POS_THEME.colors.slate[200]}`,
        overflowX: "auto",
        gap: 1.5,
        "&::-webkit-scrollbar": { height: 4 },
        "&::-webkit-scrollbar-thumb": { backgroundColor: "#cbd5e1", borderRadius: 4 },
      }}
    >
      {cards.map((c, i) => {
        const IconComponent = c.icon;
        return (
          <Paper
            key={i}
            elevation={0}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              py: 0.9,
              px: 1.5,
              backgroundColor: "#ffffff",
              border: `1px solid ${POS_THEME.colors.slate[200]}`,
              borderRadius: POS_THEME.radius.sm,
              minWidth: c.isText ? 150 : 125,
              flexShrink: 0,
              boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
              transition: "transform 0.15s ease, border-color 0.15s ease",
              "&:hover": {
                borderColor: c.color,
                transform: "translateY(-1px)",
                boxShadow: "0 3px 6px rgba(0,0,0,0.04)",
              },
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: POS_THEME.radius.xs,
                backgroundColor: c.bgColor,
                border: `1px solid ${c.borderColor}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: c.color,
                flexShrink: 0,
              }}
            >
              <IconComponent size={16} strokeWidth={2.2} />
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: POS_THEME.colors.slate[500],
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  lineHeight: 1.2,
                  whiteSpace: "nowrap",
                }}
              >
                {c.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: c.isText ? 12.5 : 14.5,
                  fontWeight: 800,
                  color: c.color,
                  lineHeight: 1.2,
                  mt: 0.2,
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                  overflow: "hidden",
                }}
              >
                {c.value}
              </Typography>
            </Box>
          </Paper>
        );
      })}
    </Box>
  );
}
