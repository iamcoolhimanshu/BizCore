import React from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Button,
  FormControl,
  Select,
  MenuItem,
  IconButton,
} from "@mui/material";
import {
  Lock,
  Unlock,
  IndianRupee,
  Wallet,
  X,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export function OpenShiftDialog({
  open,
  onClose,
  terminal,
  cashier,
  shift,
  openingCash,
  setOpeningCash,
  onSubmit,
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: POS_THEME.radius.lg,
          boxShadow: POS_THEME.shadows.modal,
          overflow: "hidden",
        },
      }}
    >
      <Box
        sx={{
          background: POS_THEME.colors.primaryG,
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Lock size={18} />
          <Typography sx={{ fontWeight: 800, fontSize: 16 }}>Open New Shift</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#ffffff", opacity: 0.8 }}>
          <X size={16} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, backgroundColor: "#ffffff" }}>
        <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500], mb: 2 }}>
          Terminal: <strong>{terminal}</strong> · Cashier: <strong>{cashier}</strong> · Shift:{" "}
          <strong>{shift}</strong>
        </Typography>

        <TextField
          fullWidth
          size="small"
          type="number"
          label="Opening Float Cash (₹)"
          placeholder="0.00"
          value={openingCash}
          onChange={(e) => setOpeningCash(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IndianRupee size={15} color={POS_THEME.colors.slate[400]} />
              </InputAdornment>
            ),
          }}
          sx={{
            mb: 2.5,
            "& .MuiOutlinedInput-root": {
              borderRadius: POS_THEME.radius.sm,
            },
          }}
        />

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              color: POS_THEME.colors.slate[600],
              borderColor: POS_THEME.colors.slate[300],
            }}
          >
            Cancel
          </Button>

          <Button
            fullWidth
            variant="contained"
            onClick={onSubmit}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 800,
              background: POS_THEME.colors.successG,
            }}
          >
            Confirm & Open Shift
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export function CloseShiftDialog({
  open,
  onClose,
  activeShift,
  closingCash,
  setClosingCash,
  totalBills = 0,
  totalRevenue = 0,
  onSubmit,
}) {
  const openingAmt = Number(activeShift?.opening_cash || 0);
  const expectedCash = openingAmt + totalRevenue;
  const actualCash = Number(closingCash || 0);
  const diff = actualCash - expectedCash;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: POS_THEME.radius.lg,
          boxShadow: POS_THEME.shadows.modal,
          overflow: "hidden",
        },
      }}
    >
      <Box
        sx={{
          background: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Unlock size={18} />
          <Typography sx={{ fontWeight: 800, fontSize: 16 }}>Close Register Shift</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#ffffff", opacity: 0.8 }}>
          <X size={16} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, backgroundColor: "#ffffff" }}>
        <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500], mb: 2 }}>
          Shift Ref: <strong>{activeShift?.shift_ref}</strong>
        </Typography>

        <Box
          sx={{
            backgroundColor: POS_THEME.colors.slate[50],
            borderRadius: POS_THEME.radius.md,
            p: 1.75,
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.8 }}>
            <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>Opening Float</Typography>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{formatINR(openingAmt)}</Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.8 }}>
            <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>Completed Bills</Typography>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>{totalBills}</Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>Total Shift Sales</Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 800, color: POS_THEME.colors.success }}>
              {formatINR(totalRevenue)}
            </Typography>
          </Box>
        </Box>

        <TextField
          fullWidth
          size="small"
          type="number"
          label="Actual Closing Cash Counted (₹)"
          placeholder="0.00"
          value={closingCash}
          onChange={(e) => setClosingCash(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IndianRupee size={15} color={POS_THEME.colors.slate[400]} />
              </InputAdornment>
            ),
          }}
          sx={{
            mb: 2,
            "& .MuiOutlinedInput-root": {
              borderRadius: POS_THEME.radius.sm,
            },
          }}
        />

        {closingCash && (
          <Box
            sx={{
              p: 1.25,
              borderRadius: POS_THEME.radius.sm,
              backgroundColor: diff < 0 ? POS_THEME.colors.dangerLight : POS_THEME.colors.successLight,
              border: `1px solid ${diff < 0 ? POS_THEME.colors.dangerBorder : POS_THEME.colors.successBorder}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2.5,
            }}
          >
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 700,
                color: diff < 0 ? POS_THEME.colors.danger : POS_THEME.colors.success,
              }}
            >
              Cash Discrepancy
            </Typography>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 800,
                color: diff < 0 ? POS_THEME.colors.danger : POS_THEME.colors.success,
              }}
            >
              {diff < 0 ? `Short by ${formatINR(Math.abs(diff))}` : diff > 0 ? `Excess of ${formatINR(diff)}` : "Exact Match (₹0)"}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              color: POS_THEME.colors.slate[600],
              borderColor: POS_THEME.colors.slate[300],
            }}
          >
            Cancel
          </Button>

          <Button
            fullWidth
            variant="contained"
            onClick={onSubmit}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 800,
              background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
            }}
          >
            Close Shift & Reconcile
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export function CashMovementDialog({
  open,
  onClose,
  cashMoveType,
  setCashMoveType,
  cashMoveAmount,
  setCashMoveAmount,
  cashMoveReason,
  setCashMoveReason,
  cashMovements = [],
  onSubmit,
}) {
  const isCashIn = cashMoveType === "CASH_IN";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: POS_THEME.radius.lg,
          boxShadow: POS_THEME.shadows.modal,
          overflow: "hidden",
        },
      }}
    >
      <Box
        sx={{
          background: isCashIn ? POS_THEME.colors.successG : "linear-gradient(135deg, #ea580c 0%, #f97316 100%)",
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Wallet size={18} />
          <Typography sx={{ fontWeight: 800, fontSize: 16 }}>
            {isCashIn ? "Cash In (Add to Drawer)" : "Cash Out (Petty Cash/Deposit)"}
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#ffffff", opacity: 0.8 }}>
          <X size={16} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, backgroundColor: "#ffffff" }}>
        {/* Toggle Mode */}
        <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
          {["CASH_IN", "CASH_OUT"].map((t) => (
            <Button
              key={t}
              fullWidth
              size="small"
              onClick={() => setCashMoveType(t)}
              startIcon={t === "CASH_IN" ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12,
                borderRadius: POS_THEME.radius.sm,
                py: 0.8,
                backgroundColor: cashMoveType === t ? (t === "CASH_IN" ? POS_THEME.colors.successLight : POS_THEME.colors.dangerLight) : POS_THEME.colors.slate[50],
                color: cashMoveType === t ? (t === "CASH_IN" ? POS_THEME.colors.success : POS_THEME.colors.danger) : POS_THEME.colors.slate[600],
                border: `1.5px solid ${cashMoveType === t ? (t === "CASH_IN" ? POS_THEME.colors.successBorder : POS_THEME.colors.dangerBorder) : POS_THEME.colors.slate[200]}`,
              }}
            >
              {t === "CASH_IN" ? "Cash In (+)" : "Cash Out (-)"}
            </Button>
          ))}
        </Box>

        <TextField
          fullWidth
          size="small"
          type="number"
          label="Amount (₹)"
          placeholder="0.00"
          value={cashMoveAmount}
          onChange={(e) => setCashMoveAmount(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IndianRupee size={15} color={POS_THEME.colors.slate[400]} />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <Select
            value={cashMoveReason}
            onChange={(e) => setCashMoveReason(e.target.value)}
            displayEmpty
            sx={{
              borderRadius: POS_THEME.radius.sm,
              fontSize: 12.5,
            }}
          >
            <MenuItem value="" sx={{ fontSize: 12.5 }}>
              Select Reason
            </MenuItem>
            {(isCashIn
              ? ["Opening Float", "Bank Withdrawal", "Cash Advance", "Other"]
              : ["Bank Deposit", "Petty Cash Expense", "Vendor Payment", "Till Adjustment", "Other"]
            ).map((r) => (
              <MenuItem key={r} value={r} sx={{ fontSize: 12.5 }}>
                {r}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {cashMovements.length > 0 && (
          <Box
            sx={{
              backgroundColor: POS_THEME.colors.slate[50],
              borderRadius: POS_THEME.radius.sm,
              p: 1.5,
              mb: 2,
              maxHeight: 110,
              overflowY: "auto",
            }}
          >
            <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: POS_THEME.colors.slate[500], textTransform: "uppercase", mb: 0.5 }}>
              Recent Shift Movements
            </Typography>
            {cashMovements.slice(0, 5).map((m, i) => (
              <Box key={i} sx={{ display: "flex", justifyContent: "space-between", py: 0.2 }}>
                <Typography sx={{ fontSize: 11, color: m.movement_type === "CASH_IN" ? POS_THEME.colors.success : POS_THEME.colors.danger, fontWeight: 600 }}>
                  {m.movement_type === "CASH_IN" ? "+" : "-"} {formatINR(m.amount)} · {m.reason}
                </Typography>
                <Typography sx={{ fontSize: 10, color: POS_THEME.colors.slate[400] }}>
                  {m.createdAt ? new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : ""}
                </Typography>
              </Box>
            ))}
          </Box>
        )}

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              color: POS_THEME.colors.slate[600],
              borderColor: POS_THEME.colors.slate[300],
            }}
          >
            Cancel
          </Button>

          <Button
            fullWidth
            variant="contained"
            onClick={onSubmit}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 800,
              background: isCashIn ? POS_THEME.colors.successG : "linear-gradient(135deg, #ea580c 0%, #f97316 100%)",
            }}
          >
            Record Movement
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
