import React from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
} from "@mui/material";
import { QrCode, X, CheckCircle2, User } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { POS_THEME, formatINR } from "../posTheme";

export default function UpiQrDialog({
  open,
  onClose,
  grandTotal = 0,
  upiId = "merchant@upi",
  setUpiId,
  customerName = "",
  isSelfOrder = false,
  onSelfOrderSubmit,
  paying = false,
}) {
  const upiQrValue = `upi://pay?pa=${upiId}&pn=POS+Terminal&am=${grandTotal.toFixed(2)}&cu=INR&tn=Bill+Payment`;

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
          background: POS_THEME.colors.successG,
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <QrCode size={20} strokeWidth={2.2} />
          <Typography sx={{ fontWeight: 800, fontSize: 16 }}>
            UPI Instant Payment
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#ffffff", opacity: 0.8 }}>
          <X size={16} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, textAlign: "center", backgroundColor: "#ffffff" }}>
        <Typography
          sx={{
            fontSize: 26,
            fontWeight: 900,
            color: POS_THEME.colors.success,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatINR(grandTotal)}
        </Typography>
        <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500], mt: 0.2, mb: 1 }}>
          Scan QR with any UPI app (Google Pay, PhonePe, Paytm, BHIM)
        </Typography>

        {customerName && (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.6, mb: 1.5 }}>
            <User size={13} color={POS_THEME.colors.slate[400]} />
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: POS_THEME.colors.slate[600] }}>
              Customer: {customerName}
            </Typography>
          </Box>
        )}

        {/* Live QR Box */}
        <Box
          sx={{
            display: "inline-block",
            backgroundColor: "#ffffff",
            p: 2,
            borderRadius: POS_THEME.radius.md,
            border: `2px solid ${POS_THEME.colors.slate[200]}`,
            mb: 2,
            boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          }}
        >
          <QRCodeSVG
            value={upiQrValue}
            size={180}
            bgColor="#ffffff"
            fgColor="#0f172a"
            level="M"
            includeMargin={false}
          />
        </Box>

        {/* 1-Tap Mobile UPI Deeplinks */}
        <Box sx={{ display: "flex", gap: 1, mb: 2.5, justifyContent: "center", flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            size="small"
            href={`phonepe://pay?pa=${upiId}&pn=SureStore&am=${grandTotal.toFixed(2)}&cu=INR`}
            sx={{
              borderRadius: POS_THEME.radius.xs,
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderColor: "#5f259f",
              color: "#5f259f",
              "&:hover": { backgroundColor: "#fbf5ff" },
            }}
          >
            PhonePe
          </Button>

          <Button
            variant="outlined"
            size="small"
            href={`tez://upi/pay?pa=${upiId}&pn=SureStore&am=${grandTotal.toFixed(2)}&cu=INR`}
            sx={{
              borderRadius: POS_THEME.radius.xs,
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderColor: "#1a73e8",
              color: "#1a73e8",
              "&:hover": { backgroundColor: "#f4f8fe" },
            }}
          >
            Google Pay
          </Button>

          <Button
            variant="outlined"
            size="small"
            href={`paytmmp://pay?pa=${upiId}&pn=SureStore&am=${grandTotal.toFixed(2)}&cu=INR`}
            sx={{
              borderRadius: POS_THEME.radius.xs,
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderColor: "#00baf2",
              color: "#00baf2",
              "&:hover": { backgroundColor: "#f0fbff" },
            }}
          >
            Paytm
          </Button>
        </Box>

        {!isSelfOrder && (
          <TextField
            fullWidth
            size="small"
            label="Store Merchant VPA / UPI ID"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            sx={{ mb: 2 }}
          />
        )}

        {isSelfOrder ? (
          <Button
            fullWidth
            variant="contained"
            onClick={() => onSelfOrderSubmit("UPI", true)}
            disabled={paying}
            startIcon={<CheckCircle2 size={16} />}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 800,
              fontSize: 14,
              py: 1.25,
              background: POS_THEME.colors.successG,
            }}
          >
            {paying ? "Verifying..." : "I Have Completed UPI Payment"}
          </Button>
        ) : (
          <Button
            fullWidth
            variant="contained"
            onClick={onClose}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 800,
              fontSize: 13.5,
              py: 1,
              background: POS_THEME.colors.successG,
            }}
          >
            Payment Received · Dismiss
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
