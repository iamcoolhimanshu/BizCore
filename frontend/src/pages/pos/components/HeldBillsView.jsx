import React from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  CircularProgress,
} from "@mui/material";
import { PauseCircle, Play, RefreshCw } from "lucide-react";
import EmptyState from "./EmptyState";
import { POS_THEME, formatINR } from "../posTheme";

export default function HeldBillsView({
  heldSales = [],
  loading = false,
  onRefresh,
  onResume,
}) {
  return (
    <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflowY: "auto", width: "100%", boxSizing: "border-box" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2.5,
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18, color: POS_THEME.colors.slate[900] }}>
            On-Hold Orders & Parked Bills ({heldSales.length})
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500], mt: 0.2 }}>
            Temporarily paused carts that can be resumed and completed at any time
          </Typography>
        </Box>

        <Button
          onClick={onRefresh}
          startIcon={<RefreshCw size={14} />}
          sx={{
            textTransform: "none",
            fontSize: 12,
            fontWeight: 700,
            color: POS_THEME.colors.primary,
            backgroundColor: POS_THEME.colors.primaryLight,
            borderRadius: POS_THEME.radius.sm,
            px: 1.5,
            py: 0.6,
            "&:hover": { backgroundColor: "#e0e7ff" },
          }}
        >
          Refresh
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress size={36} sx={{ color: POS_THEME.colors.primary }} />
        </Box>
      ) : heldSales.length === 0 ? (
        <EmptyState
          icon={PauseCircle}
          title="No Held Bills"
          description="You don't have any parked or on-hold sales right now. You can click 'Hold' on any active cart to pause it."
        />
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(auto-fill, minmax(300px, 1fr))",
              md: "repeat(auto-fill, minmax(340px, 1fr))",
            },
            gap: 2,
          }}
        >
          {heldSales.map((h) => {
            const items = (() => {
              try {
                return JSON.parse(h.items_json || "[]");
              } catch {
                return [];
              }
            })();

            return (
              <Paper
                key={h.id}
                elevation={0}
                sx={{
                  backgroundColor: "#ffffff",
                  borderRadius: POS_THEME.radius.md,
                  p: 2.25,
                  border: `1.5px solid ${POS_THEME.colors.warningBorder}`,
                  display: "flex",
                  flexDirection: "column",
                  boxShadow: POS_THEME.shadows.card,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: 14.5,
                      color: POS_THEME.colors.warning,
                      fontFamily: "monospace",
                    }}
                  >
                    {h.hold_ref}
                  </Typography>
                  <Chip
                    label="On Hold"
                    size="small"
                    sx={{
                      backgroundColor: POS_THEME.colors.warningLight,
                      color: POS_THEME.colors.warning,
                      fontWeight: 800,
                      fontSize: 10.5,
                    }}
                  />
                </Box>

                <Typography sx={{ fontSize: 13, fontWeight: 700, color: POS_THEME.colors.slate[800] }}>
                  {h.customer_name || "Walk-in Customer"}
                </Typography>
                <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[400], mb: 1.5 }}>
                  {items.length} item(s) ·{" "}
                  {h.held_at ? new Date(h.held_at).toLocaleString("en-IN") : ""}
                </Typography>

                {/* Items Preview */}
                <Box
                  sx={{
                    mb: 1.75,
                    backgroundColor: POS_THEME.colors.slate[50],
                    borderRadius: POS_THEME.radius.sm,
                    p: 1.25,
                    maxHeight: 90,
                    overflowY: "auto",
                  }}
                >
                  {items.slice(0, 3).map((it, idx) => (
                    <Typography key={idx} sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[700] }}>
                      • {it.name || it.product_name} × {it.qty}
                    </Typography>
                  ))}
                  {items.length > 3 && (
                    <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[400], mt: 0.2 }}>
                      ...and {items.length - 3} more items
                    </Typography>
                  )}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mt: "auto",
                    pt: 1,
                    borderTop: `1px dashed ${POS_THEME.colors.slate[200]}`,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 18,
                      fontWeight: 900,
                      color: POS_THEME.colors.primary,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {formatINR(h.grand_total)}
                  </Typography>

                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<Play size={13} />}
                    onClick={() => onResume(h)}
                    sx={{
                      backgroundColor: POS_THEME.colors.success,
                      color: "#ffffff",
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: POS_THEME.radius.sm,
                      fontSize: 12,
                      px: 1.8,
                      py: 0.6,
                      "&:hover": { backgroundColor: "#047857" },
                    }}
                  >
                    Resume Sale
                  </Button>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
