import React from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
  CircularProgress,
} from "@mui/material";
import { RotateCcw, RefreshCw, Plus } from "lucide-react";
import EmptyState from "./EmptyState";
import { POS_THEME, formatINR } from "../posTheme";

export default function ReturnHistoryView({
  returns = [],
  loading = false,
  onRefresh,
  onOpenNewReturn,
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
            Returns, Refunds & Exchanges ({returns.length})
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500], mt: 0.2 }}>
            Complete audit trail of returned goods, customer refunds and product exchanges
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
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

          <Button
            onClick={onOpenNewReturn}
            startIcon={<Plus size={14} />}
            sx={{
              textTransform: "none",
              fontSize: 12,
              fontWeight: 700,
              backgroundColor: POS_THEME.colors.warningLight,
              color: POS_THEME.colors.warning,
              border: `1px solid ${POS_THEME.colors.warningBorder}`,
              borderRadius: POS_THEME.radius.sm,
              px: 1.5,
              py: 0.6,
              "&:hover": { backgroundColor: "#fef3c7" },
            }}
          >
            New Return
          </Button>
        </Box>
      </Box>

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
        ) : returns.length === 0 ? (
          <EmptyState
            icon={RotateCcw}
            title="No Returns or Refunds"
            description="There are no returned products or processed refunds recorded on this terminal."
            actionLabel="Start First Return"
            onAction={onOpenNewReturn}
          />
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: POS_THEME.colors.slate[50] }}>
                  {[
                    "Return Ref",
                    "Original Bill",
                    "Customer",
                    "Type",
                    "Items",
                    "Refund Amount",
                    "Mode",
                    "Reason",
                    "Cashier",
                    "Timestamp",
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
                {returns.slice(0, 100).map((row) => {
                  const items = (() => {
                    try {
                      return JSON.parse(row.returned_items_json || "[]");
                    } catch {
                      return [];
                    }
                  })();

                  return (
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
                            color: POS_THEME.colors.warning,
                            fontFamily: "monospace",
                          }}
                        >
                          {row.return_ref || `RET-${row.id}`}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: POS_THEME.colors.primary,
                            fontFamily: "monospace",
                          }}
                        >
                          {row.original_bill_ref}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[800], fontWeight: 600 }}>
                          {row.customer_name || "Walk-in"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={row.return_type || "Return"}
                          size="small"
                          sx={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            backgroundColor: POS_THEME.colors.warningLight,
                            color: POS_THEME.colors.warning,
                            border: `1px solid ${POS_THEME.colors.warningBorder}`,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[600] }}>
                          {items.length} items
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 800,
                            color: POS_THEME.colors.danger,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {formatINR(row.refund_amount)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[600] }}>
                          {row.refund_mode || "—"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[600] }}>
                          {row.reason || "—"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[600] }}>
                          {row.cashier_name || "—"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[500] }}>
                          {row.createdAt ? new Date(row.createdAt).toLocaleString("en-IN") : "—"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
