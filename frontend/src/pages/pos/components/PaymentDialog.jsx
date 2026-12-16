import React from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Divider,
} from "@mui/material";
import { CheckCircle2, Printer, Plus, Sparkles } from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export default function PaymentDialog({
  bill,
  onClose,
  onPrint,
  payMode = "Cash",
}) {
  if (!bill) return null;

  return (
    <Dialog
      open={Boolean(bill)}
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
          background: POS_THEME.colors.successG,
          p: 3,
          textAlign: "center",
          color: "#ffffff",
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: POS_THEME.radius.full,
            backgroundColor: "rgba(255,255,255,0.2)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 1.5,
          }}
        >
          <CheckCircle2 size={32} strokeWidth={2.5} color="#ffffff" />
        </Box>
        <Typography sx={{ fontWeight: 900, fontSize: 20, letterSpacing: "-0.01em" }}>
          Payment Successful!
        </Typography>
        <Typography sx={{ fontSize: 12, color: "rgba(255,255,255,0.9)", mt: 0.3, fontFamily: "monospace" }}>
          Bill Ref: {bill.bill_ref}
        </Typography>
      </Box>

      <DialogContent sx={{ p: 2.5, backgroundColor: "#ffffff" }}>
        <Box
          sx={{
            backgroundColor: POS_THEME.colors.slate[50],
            borderRadius: POS_THEME.radius.md,
            p: 2,
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            mb: 2.5,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500] }}>
              Customer
            </Typography>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: POS_THEME.colors.slate[800] }}>
              {bill.customer_name || "Walk-in Customer"}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500] }}>
              Payment Method
            </Typography>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: POS_THEME.colors.slate[800] }}>
              {bill.payment_mode || payMode}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[500] }}>
              Items Purchased
            </Typography>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: POS_THEME.colors.slate[800] }}>
              {bill.item_count || 0} items
            </Typography>
          </Box>

          <Divider sx={{ my: 1.5, borderColor: POS_THEME.colors.slate[200] }} />

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <Typography sx={{ fontSize: 14, fontWeight: 800, color: POS_THEME.colors.slate[900] }}>
              Grand Total
            </Typography>
            <Typography
              sx={{
                fontSize: 22,
                fontWeight: 900,
                color: POS_THEME.colors.success,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatINR(bill.grandTotal || bill.grand_total)}
            </Typography>
          </Box>

          {bill.payment_mode === "Cash" && Number(bill.change) > 0 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mt: 1,
                pt: 1,
                borderTop: `1px dashed ${POS_THEME.colors.slate[200]}`,
              }}
            >
              <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[600] }}>
                Change Returned
              </Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: POS_THEME.colors.warning }}>
                {formatINR(bill.change)}
              </Typography>
            </Box>
          )}

          {Number(bill.loyaltyEarned) > 0 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.6,
                mt: 1.5,
                backgroundColor: POS_THEME.colors.warningLight,
                border: `1px solid ${POS_THEME.colors.warningBorder}`,
                borderRadius: POS_THEME.radius.xs,
                p: 0.8,
              }}
            >
              <Sparkles size={14} color={POS_THEME.colors.warning} />
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#92400e" }}>
                +{bill.loyaltyEarned} loyalty points added to account!
              </Typography>
            </Box>
          )}
        </Box>

        {/* Buttons */}
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Printer size={16} />}
            onClick={() => onPrint(bill)}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 700,
              fontSize: 13,
              borderColor: POS_THEME.colors.slate[300],
              color: POS_THEME.colors.slate[700],
              py: 1,
              "&:hover": {
                borderColor: POS_THEME.colors.primary,
                color: POS_THEME.colors.primary,
                backgroundColor: POS_THEME.colors.primaryLight,
              },
            }}
          >
            Print Receipt
          </Button>

          <Button
            fullWidth
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={onClose}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 800,
              fontSize: 13,
              background: POS_THEME.colors.primaryG,
              py: 1,
              boxShadow: "0 2px 8px rgba(79, 70, 229, 0.3)",
              "&:hover": {
                background: POS_THEME.colors.primaryHover,
              },
            }}
          >
            New Sale
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
