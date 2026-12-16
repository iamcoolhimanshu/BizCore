import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
  IconButton,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import { Search, RefreshCw, Printer, RotateCcw } from "lucide-react";
import EmptyState from "./EmptyState";
import { POS_THEME, formatINR } from "../posTheme";

export default function TransactionHistoryView({
  history = [],
  loading = false,
  onRefresh,
  onPrint,
  onStartReturn,
}) {
  const [filter, setFilter] = useState("");

  const filtered = history.filter((r) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      r.bill_ref?.toLowerCase().includes(q) ||
      r.customer_name?.toLowerCase().includes(q) ||
      r.customer_phone?.toLowerCase().includes(q) ||
      r.payment_mode?.toLowerCase().includes(q)
    );
  });

  return (
    <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflowY: "auto", width: "100%", boxSizing: "border-box" }}>
      {/* Action Header */}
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
            Transaction History ({history.length})
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500], mt: 0.2 }}>
            Complete audit ledger of sales and receipts generated on this terminal
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <TextField
            size="small"
            placeholder="Search by Bill Ref, Customer..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={15} color={POS_THEME.colors.slate[400]} />
                </InputAdornment>
              ),
            }}
            sx={{
              width: 240,
              "& .MuiOutlinedInput-root": {
                borderRadius: POS_THEME.radius.sm,
                fontSize: 12.5,
                backgroundColor: "#ffffff",
              },
            }}
          />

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
              py: 0.7,
              "&:hover": { backgroundColor: "#e0e7ff" },
            }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Table Container */}
      <Paper
        elevation={0}
        sx={{
          backgroundColor: "#ffffff",
          borderRadius: POS_THEME.radius.md,
          border: `1px solid ${POS_THEME.colors.slate[200]}`,
          overflow: "hidden",
        }}
      >
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress size={36} sx={{ color: POS_THEME.colors.primary }} />
          </Box>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No transactions found"
            description={
              filter
                ? `No transactions match "${filter}". Try searching another bill reference or phone number.`
                : "No sales transactions have been created yet on this POS terminal."
            }
          />
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: POS_THEME.colors.slate[50] }}>
                  {[
                    "Bill Reference",
                    "Customer",
                    "Items",
                    "Grand Total",
                    "Payment Mode",
                    "Status",
                    "Timestamp",
                    "Actions",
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
                {filtered.slice(0, 100).map((row) => (
                  <TableRow
                    key={row.id}
                    sx={{
                      "&:hover": { backgroundColor: POS_THEME.colors.slate[50] },
                      "& td": { borderColor: POS_THEME.colors.slate[100], py: 1.2 },
                    }}
                  >
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12.5,
                          fontWeight: 800,
                          color: POS_THEME.colors.primary,
                          fontFamily: "monospace",
                        }}
                      >
                        {row.bill_ref}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: POS_THEME.colors.slate[800] }}>
                        {row.customer_name || "Walk-in Customer"}
                      </Typography>
                      {row.customer_phone && (
                        <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[400] }}>
                          {row.customer_phone}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[600] }}>
                        {row.item_count || 0} items
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 13.5,
                          fontWeight: 800,
                          color: POS_THEME.colors.success,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {formatINR(row.grand_total)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={row.payment_mode || "Cash"}
                        size="small"
                        sx={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          backgroundColor: POS_THEME.colors.slate[100],
                          color: POS_THEME.colors.slate[700],
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={row.status || "Completed"}
                        size="small"
                        sx={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          backgroundColor:
                            row.status === "Completed"
                              ? POS_THEME.colors.successLight
                              : POS_THEME.colors.warningLight,
                          color:
                            row.status === "Completed"
                              ? POS_THEME.colors.success
                              : POS_THEME.colors.warning,
                          border: `1px solid ${
                            row.status === "Completed"
                              ? POS_THEME.colors.successBorder
                              : POS_THEME.colors.warningBorder
                          }`,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[500] }}>
                        {row.billed_at ? new Date(row.billed_at).toLocaleString("en-IN") : "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: "flex", gap: 0.5 }}>
                        <Tooltip title="Print Thermal Receipt">
                          <IconButton
                            size="small"
                            onClick={() => onPrint(row)}
                            sx={{
                              color: POS_THEME.colors.slate[500],
                              "&:hover": {
                                color: POS_THEME.colors.primary,
                                backgroundColor: POS_THEME.colors.primaryLight,
                              },
                            }}
                          >
                            <Printer size={15} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Initiate Return / Refund">
                          <IconButton
                            size="small"
                            onClick={() => onStartReturn(row.bill_ref)}
                            sx={{
                              color: POS_THEME.colors.slate[500],
                              "&:hover": {
                                color: POS_THEME.colors.warning,
                                backgroundColor: POS_THEME.colors.warningLight,
                              },
                            }}
                          >
                            <RotateCcw size={15} />
                          </IconButton>
                        </Tooltip>
                      </Box>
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
