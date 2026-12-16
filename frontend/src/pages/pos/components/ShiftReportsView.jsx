import React from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
} from "@mui/material";
import { Clock, Unlock, Receipt, IndianRupee, TrendingUp, Store } from "lucide-react";
import EmptyState from "./EmptyState";
import { POS_THEME, formatINR } from "../posTheme";

export default function ShiftReportsView({
  activeShift,
  shiftHistory = [],
  kpis = {},
}) {
  const summaryMetrics = [
    { label: "Today's Bills", value: kpis.total || 0, icon: Receipt, color: "#2563eb", bg: "#eff6ff" },
    { label: "Today's Revenue", value: kpis.revenue || "₹0", icon: IndianRupee, color: "#059669", bg: "#ecfdf5" },
    { label: "Avg Bill (Today)", value: kpis.avgBill || "₹0", icon: TrendingUp, color: "#d97706", bg: "#fffbeb" },
    { label: "All-Time Bills", value: kpis.allTimeCount ?? "—", icon: Store, color: "#7c3aed", bg: "#faf5ff" },
  ];

  return (
    <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflowY: "auto", width: "100%", boxSizing: "border-box" }}>
      <Box sx={{ mb: 2.5 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 18, color: POS_THEME.colors.slate[900] }}>
          Shift & Reconciliation Reports
        </Typography>
        <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500], mt: 0.2 }}>
          Daily shift logs, opening floats, closing cash balancing and transaction metrics
        </Typography>
      </Box>

      {/* KPI Summary Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, 1fr)",
            sm: "repeat(4, 1fr)",
          },
          gap: 1.5,
          mb: 2.5,
        }}
      >
        {summaryMetrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <Paper
              key={idx}
              elevation={0}
              sx={{
                p: 1.75,
                borderRadius: POS_THEME.radius.md,
                border: `1px solid ${POS_THEME.colors.slate[200]}`,
                backgroundColor: "#ffffff",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: POS_THEME.radius.sm,
                  backgroundColor: m.bg,
                  color: m.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={18} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: POS_THEME.colors.slate[500], textTransform: "uppercase" }}>
                  {m.label}
                </Typography>
                <Typography sx={{ fontSize: 16, fontWeight: 900, color: m.color, mt: 0.2 }}>
                  {m.value}
                </Typography>
              </Box>
            </Paper>
          );
        })}
      </Box>

      {/* Active Shift Banner if open */}
      {activeShift && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2.5,
            backgroundColor: POS_THEME.colors.successLight,
            border: `1.5px solid ${POS_THEME.colors.successBorder}`,
            borderRadius: POS_THEME.radius.md,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: POS_THEME.radius.sm,
                backgroundColor: POS_THEME.colors.success,
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Unlock size={20} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: POS_THEME.colors.success }}>
                Active Shift: {activeShift.shift_ref}
              </Typography>
              <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[600] }}>
                Cashier: <strong>{activeShift.cashier_name}</strong> · Terminal:{" "}
                <strong>{activeShift.pos_terminal_id}</strong> · Opened:{" "}
                {activeShift.opened_at ? new Date(activeShift.opened_at).toLocaleTimeString("en-IN") : ""}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ textAlign: "right" }}>
            <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[500], textTransform: "uppercase" }}>
              Opening Float
            </Typography>
            <Typography sx={{ fontSize: 18, fontWeight: 900, color: POS_THEME.colors.success }}>
              {formatINR(activeShift.opening_cash)}
            </Typography>
          </Box>
        </Paper>
      )}

      {/* Shift Table */}
      <Paper
        elevation={0}
        sx={{
          backgroundColor: "#ffffff",
          borderRadius: POS_THEME.radius.md,
          border: `1px solid ${POS_THEME.colors.slate[200]}`,
          overflow: "hidden",
        }}
      >
        <Box sx={{ px: 2.5, py: 1.75, borderBottom: `1px solid ${POS_THEME.colors.slate[200]}` }}>
          <Typography sx={{ fontWeight: 800, fontSize: 14.5, color: POS_THEME.colors.slate[800] }}>
            Shift Audit History
          </Typography>
        </Box>

        {shiftHistory.length === 0 && !activeShift ? (
          <EmptyState
            icon={Clock}
            title="No Shift History Recorded"
            description="Shift opening and closing records will appear here once shifts are opened and reconciled."
          />
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: POS_THEME.colors.slate[50] }}>
                  {[
                    "Shift Ref",
                    "Cashier",
                    "Opening Float",
                    "Expected Cash",
                    "Actual Counted",
                    "Difference",
                    "Transactions",
                    "Status",
                  ].map((h) => (
                    <TableCell
                      key={h}
                      sx={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: POS_THEME.colors.slate[600],
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        py: 1.25,
                        borderColor: POS_THEME.colors.slate[200],
                      }}
                    >
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {shiftHistory.map((s) => (
                  <TableRow
                    key={s.id}
                    sx={{
                      "&:hover": { backgroundColor: POS_THEME.colors.slate[50] },
                      "& td": { borderColor: POS_THEME.colors.slate[100], py: 1.2 },
                    }}
                  >
                    <TableCell>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: POS_THEME.colors.primary, fontFamily: "monospace" }}>
                        {s.shift_ref}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontSize: 12.5, fontWeight: 600 }}>{s.cashier_name}</TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{formatINR(s.opening_cash)}</TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{formatINR(s.closing_cash_expected)}</TableCell>
                    <TableCell sx={{ fontSize: 12.5, fontWeight: 700 }}>{formatINR(s.closing_cash_actual)}</TableCell>
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12.5,
                          fontWeight: 800,
                          color: (s.cash_difference || 0) < 0 ? POS_THEME.colors.danger : POS_THEME.colors.success,
                        }}
                      >
                        {formatINR(Math.abs(s.cash_difference || 0))} {(s.cash_difference || 0) < 0 ? "↓" : "↑"}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{s.total_transactions || 0}</TableCell>
                    <TableCell>
                      <Chip
                        label={s.status}
                        size="small"
                        sx={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          backgroundColor: s.status === "Closed" ? POS_THEME.colors.slate[100] : POS_THEME.colors.successLight,
                          color: s.status === "Closed" ? POS_THEME.colors.slate[700] : POS_THEME.colors.success,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
