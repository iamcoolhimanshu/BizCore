import React from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { RefreshCw, Printer, Check, Send, Phone } from "lucide-react";
import EmptyState from "./EmptyState";
import { POS_THEME, formatINR } from "../posTheme";

export default function SelfOrdersQueueView({
  orders = [],
  loading = false,
  onRefresh,
  onUpdateStatus,
  onPrint,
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
            Incoming Self-Orders & QR Kiosk Queue ({orders.length})
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500], mt: 0.2 }}>
            Real-time contactless customer orders placed via table QR code or self-order link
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
          Refresh Queue
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress size={36} sx={{ color: POS_THEME.colors.primary }} />
        </Box>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No Incoming Self-Orders"
          description="When customers scan table QR codes or place an order via the self-order link, orders will appear here automatically with token numbers."
        />
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(auto-fill, minmax(320px, 1fr))",
              md: "repeat(auto-fill, minmax(350px, 1fr))",
            },
            gap: 2,
          }}
        >
          {orders.map((order) => {
            const items = (() => {
              try {
                return JSON.parse(order.items_json || "[]");
              } catch {
                return [];
              }
            })();
            const isPaid = order.payment_status === "Paid";
            const isDispatched = order.status === "Dispatched" || order.status === "Completed";
            const tokenMatch = (order.notes || "").match(/Token:\s*([^\s|]+)/);
            const tableMatch = (order.notes || "").match(/Table:\s*([^\s|]+)/);
            const tokenDisplay = tokenMatch ? tokenMatch[1] : order.bill_ref || `ORD-#${order.id}`;
            const tableDisplay = tableMatch ? tableMatch[1] : order.table || "Takeaway";

            return (
              <Paper
                key={order.id}
                elevation={0}
                sx={{
                  backgroundColor: "#ffffff",
                  borderRadius: POS_THEME.radius.md,
                  p: 2,
                  border: `1.5px solid ${isDispatched ? "#bbf7d0" : "#fed7aa"}`,
                  display: "flex",
                  flexDirection: "column",
                  boxShadow: POS_THEME.shadows.card,
                }}
              >
                {/* Header */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    mb: 1.25,
                  }}
                >
                  <Box>
                    <Chip
                      label={tokenDisplay}
                      size="small"
                      sx={{
                        background: POS_THEME.colors.successG,
                        color: "#ffffff",
                        fontWeight: 800,
                        fontSize: 11.5,
                        mb: 0.5,
                      }}
                    />
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: POS_THEME.colors.slate[400],
                        fontFamily: "monospace",
                      }}
                    >
                      {order.bill_ref}
                    </Typography>
                  </Box>

                  <Box sx={{ textAlign: "right" }}>
                    <Chip
                      label={isPaid ? "PAID (UPI)" : "UNBILLED / COUNTER"}
                      size="small"
                      sx={{
                        backgroundColor: isPaid ? POS_THEME.colors.successLight : POS_THEME.colors.warningLight,
                        color: isPaid ? POS_THEME.colors.success : POS_THEME.colors.warning,
                        border: `1px solid ${isPaid ? POS_THEME.colors.successBorder : POS_THEME.colors.warningBorder}`,
                        fontWeight: 800,
                        fontSize: 10,
                      }}
                    />
                    <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[500], mt: 0.5 }}>
                      Table: <strong>{tableDisplay}</strong>
                    </Typography>
                  </Box>
                </Box>

                {/* Customer Info */}
                <Box sx={{ mb: 1.2, pb: 1, borderBottom: `1px solid ${POS_THEME.colors.slate[100]}` }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: POS_THEME.colors.slate[900] }}>
                    {order.customer_name || "Guest Customer"}
                  </Typography>
                  {order.customer_phone && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.2 }}>
                      <Phone size={12} color={POS_THEME.colors.slate[400]} />
                      <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[500] }}>
                        {order.customer_phone}
                      </Typography>
                    </Box>
                  )}
                </Box>

                {/* Items */}
                <Box
                  sx={{
                    flex: 1,
                    mb: 1.5,
                    backgroundColor: POS_THEME.colors.slate[50],
                    p: 1.25,
                    borderRadius: POS_THEME.radius.sm,
                    maxHeight: 120,
                    overflowY: "auto",
                  }}
                >
                  {items.map((it, idx) => (
                    <Box key={idx} sx={{ display: "flex", justifyContent: "space-between", py: 0.3 }}>
                      <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[800] }}>
                        • {it.name || it.product_name} × {it.qty}
                      </Typography>
                      <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: POS_THEME.colors.slate[700] }}>
                        {formatINR(it.line_total || it.unit_price * it.qty)}
                      </Typography>
                    </Box>
                  ))}
                </Box>

                {/* Total */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1.5,
                    pt: 0.5,
                  }}
                >
                  <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>
                    Total Amount
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 17,
                      fontWeight: 900,
                      color: POS_THEME.colors.success,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {formatINR(order.grand_total)}
                  </Typography>
                </Box>

                {/* Actions */}
                <Box sx={{ display: "flex", gap: 1 }}>
                  {!isPaid && (
                    <Button
                      fullWidth
                      size="small"
                      variant="contained"
                      onClick={() => onUpdateStatus(order, "Received", "Paid")}
                      sx={{
                        backgroundColor: POS_THEME.colors.success,
                        color: "#ffffff",
                        textTransform: "none",
                        fontWeight: 700,
                        fontSize: 11.5,
                        borderRadius: POS_THEME.radius.sm,
                        "&:hover": { backgroundColor: "#047857" },
                      }}
                    >
                      Mark Paid
                    </Button>
                  )}

                  {!isDispatched ? (
                    <Button
                      fullWidth
                      size="small"
                      variant="contained"
                      onClick={() => onUpdateStatus(order, "Dispatched", isPaid ? "Paid" : "Paid")}
                      startIcon={<Send size={13} />}
                      sx={{
                        background: POS_THEME.colors.primaryG,
                        color: "#ffffff",
                        textTransform: "none",
                        fontWeight: 700,
                        fontSize: 11.5,
                        borderRadius: POS_THEME.radius.sm,
                      }}
                    >
                      Dispatch
                    </Button>
                  ) : (
                    <Chip
                      label="Dispatched ✓"
                      sx={{
                        flex: 1,
                        backgroundColor: POS_THEME.colors.successLight,
                        color: POS_THEME.colors.success,
                        fontWeight: 800,
                        borderRadius: POS_THEME.radius.sm,
                      }}
                    />
                  )}

                  <IconButton
                    size="small"
                    onClick={() => onPrint(order)}
                    sx={{
                      border: `1px solid ${POS_THEME.colors.slate[200]}`,
                      borderRadius: POS_THEME.radius.sm,
                    }}
                  >
                    <Printer size={15} color={POS_THEME.colors.slate[600]} />
                  </IconButton>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
