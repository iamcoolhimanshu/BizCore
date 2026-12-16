import React from "react";
import { Box, Button } from "@mui/material";
import {
  ShoppingCart,
  QrCode,
  History,
  PauseCircle,
  RotateCcw,
  BarChart3,
  ScanLine,
  RefreshCw,
} from "lucide-react";
import { POS_THEME } from "../posTheme";

export default function POSNavigation({
  tab,
  setTab,
  cartCount = 0,
  incomingOrdersCount = 0,
  heldCount = 0,
  onOpenReturn,
  onOpenScanner,
  onRefresh,
  isSelfOrder = false,
}) {
  const tabs = [
    { key: "pos", label: "POS", icon: ShoppingCart, badge: cartCount, badgeColor: "#ef4444" },
    { key: "selfOrders", label: "Self-Orders (QR)", icon: QrCode, badge: incomingOrdersCount, badgeColor: "#059669" },
    { key: "history", label: "History", icon: History, badge: null },
    { key: "hold", label: "Hold Bills", icon: PauseCircle, badge: heldCount, badgeColor: "#ea580c" },
    { key: "returns", label: "Returns", icon: RotateCcw, badge: null },
    { key: "reports", label: "Reports", icon: BarChart3, badge: null },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: { xs: 2, sm: 3 },
        py: 0.8,
        backgroundColor: "#ffffff",
        borderBottom: `1px solid ${POS_THEME.colors.slate[200]}`,
        flexWrap: "wrap",
        gap: 1.5,
      }}
    >
      {/* Navigation Pills */}
      <Box sx={{ display: "flex", gap: 0.6, flexWrap: "wrap", alignItems: "center" }}>
        {isSelfOrder ? (
          <Button
            onClick={() => setTab("pos")}
            size="small"
            startIcon={<ShoppingCart size={15} />}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: POS_THEME.radius.sm,
              fontSize: 12.5,
              px: 2,
              py: 0.7,
              background: POS_THEME.colors.primaryLight,
              color: POS_THEME.colors.primary,
              boxShadow: "0 1px 2px rgba(79, 70, 229, 0.1)",
            }}
          >
            Menu & Cart
            {cartCount > 0 && (
              <Box
                component="span"
                sx={{
                  ml: 0.8,
                  backgroundColor: "#ef4444",
                  color: "#ffffff",
                  borderRadius: "10px",
                  fontSize: 10,
                  fontWeight: 800,
                  px: 0.7,
                  py: 0.1,
                }}
              >
                {cartCount}
              </Box>
            )}
          </Button>
        ) : (
          tabs.map((t) => {
            const Icon = t.icon;
            const isActive = tab === t.key;
            return (
              <Button
                key={t.key}
                onClick={() => setTab(t.key)}
                size="small"
                startIcon={<Icon size={14} />}
                sx={{
                  textTransform: "none",
                  fontWeight: isActive ? 700 : 600,
                  borderRadius: POS_THEME.radius.sm,
                  fontSize: 12.5,
                  px: 1.8,
                  py: 0.65,
                  backgroundColor: isActive ? POS_THEME.colors.primaryLight : "transparent",
                  color: isActive ? POS_THEME.colors.primary : POS_THEME.colors.slate[600],
                  border: `1px solid ${isActive ? "#c7d2fe" : "transparent"}`,
                  transition: "all 0.15s ease",
                  "&:hover": {
                    backgroundColor: isActive ? POS_THEME.colors.primaryLight : POS_THEME.colors.slate[100],
                    color: isActive ? POS_THEME.colors.primary : POS_THEME.colors.slate[900],
                  },
                }}
              >
                {t.label}
                {t.badge !== null && t.badge !== undefined && t.badge > 0 && (
                  <Box
                    component="span"
                    sx={{
                      ml: 0.8,
                      backgroundColor: t.badgeColor || POS_THEME.colors.primary,
                      color: "#ffffff",
                      borderRadius: "10px",
                      fontSize: 10,
                      fontWeight: 800,
                      px: 0.7,
                      py: 0.1,
                      lineHeight: 1.2,
                    }}
                  >
                    {t.badge}
                  </Box>
                )}
              </Button>
            );
          })
        )}
      </Box>

      {/* Right Action Buttons */}
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        {!isSelfOrder && (
          <Button
            size="small"
            startIcon={<RotateCcw size={13} />}
            onClick={onOpenReturn}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              backgroundColor: POS_THEME.colors.warningLight,
              color: POS_THEME.colors.warning,
              border: `1px solid ${POS_THEME.colors.warningBorder}`,
              borderRadius: POS_THEME.radius.sm,
              px: 1.4,
              py: 0.5,
              "&:hover": {
                backgroundColor: "#fef3c7",
              },
            }}
          >
            Return / Refund
          </Button>
        )}

        <Button
          size="small"
          startIcon={<ScanLine size={13} />}
          onClick={onOpenScanner}
          sx={{
            textTransform: "none",
            fontSize: 11.5,
            fontWeight: 700,
            backgroundColor: POS_THEME.colors.primaryLight,
            color: POS_THEME.colors.primary,
            border: "1px solid #c7d2fe",
            borderRadius: POS_THEME.radius.sm,
            px: 1.4,
            py: 0.5,
            "&:hover": {
              backgroundColor: "#ede9fe",
            },
          }}
        >
          Scan Barcode
        </Button>

        <Button
          size="small"
          startIcon={<RefreshCw size={13} />}
          onClick={onRefresh}
          sx={{
            textTransform: "none",
            fontSize: 11.5,
            fontWeight: 600,
            backgroundColor: POS_THEME.colors.slate[50],
            color: POS_THEME.colors.slate[700],
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            borderRadius: POS_THEME.radius.sm,
            px: 1.3,
            py: 0.5,
            "&:hover": {
              borderColor: POS_THEME.colors.primary,
              color: POS_THEME.colors.primary,
            },
          }}
        >
          Refresh
        </Button>
      </Box>
    </Box>
  );
}
