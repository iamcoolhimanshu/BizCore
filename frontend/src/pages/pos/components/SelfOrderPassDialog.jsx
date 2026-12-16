import React from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Divider,
  Chip,
} from "@mui/material";
import { CheckCircle2, Share2, Plus } from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export default function SelfOrderPassDialog({
  tokenPassData,
  onClose,
}) {
  if (!tokenPassData) return null;

  const handleShareWhatsApp = () => {
    const itemsStr = (tokenPassData.items || [])
      .map(
        (i) =>
          `• ${i.product_name || i.productName} × ${i.qty} = ₹${(
            (parseFloat(i.price) || 0) * i.qty
          ).toFixed(2)}`
      )
      .join("\n");

    const text = `🛍️ *BizCore Self-Order Receipt*\n*Token:* ${
      tokenPassData.tokenNumber
    }\n*Order Ref:* ${tokenPassData.billRef}\n*Table:* ${
      tokenPassData.table || "Takeaway"
    }\n*Customer:* ${tokenPassData.customerName}\n\n*Items:*\n${itemsStr}\n\n*Total:* ₹${Number(
      tokenPassData.grandTotal
    ).toFixed(2)}\n*Status:* ${
      tokenPassData.isPaid ? "PAID (UPI)" : "Pay at Counter"
    }\n\nThank you for ordering with us!`;

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <Dialog
      open={Boolean(tokenPassData)}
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
          color: "#ffffff",
          p: 3,
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: POS_THEME.radius.full,
            backgroundColor: "rgba(255,255,255,0.2)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 1.25,
          }}
        >
          <CheckCircle2 size={30} strokeWidth={2.5} color="#ffffff" />
        </Box>
        <Typography sx={{ fontWeight: 900, fontSize: 19, letterSpacing: "-0.01em" }}>
          Order Placed Successfully!
        </Typography>
        <Typography sx={{ fontSize: 12, color: "rgba(255,255,255,0.9)", mt: 0.2 }}>
          Your order is sent to the kitchen & dispatch queue
        </Typography>
      </Box>

      <DialogContent sx={{ p: 2.5, backgroundColor: "#ffffff" }}>
        {/* Token Number Card */}
        <Box
          sx={{
            textAlign: "center",
            p: 2,
            backgroundColor: POS_THEME.colors.successLight,
            borderRadius: POS_THEME.radius.md,
            border: `2px dashed ${POS_THEME.colors.successBorder}`,
            mb: 2,
          }}
        >
          <Typography
            sx={{
              fontSize: 10.5,
              fontWeight: 800,
              color: POS_THEME.colors.success,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Pickup / Dining Token
          </Typography>
          <Typography
            sx={{
              fontSize: 32,
              fontWeight: 900,
              color: "#065f46",
              fontFamily: "monospace",
              my: 0.5,
            }}
          >
            {tokenPassData.tokenNumber}
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[600] }}>
            Present this token number at the billing counter
          </Typography>
        </Box>

        {/* Order Details List */}
        <Box
          sx={{
            backgroundColor: POS_THEME.colors.slate[50],
            borderRadius: POS_THEME.radius.md,
            p: 1.75,
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            mb: 2,
            display: "flex",
            flexDirection: "column",
            gap: 0.8,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>
              Order Reference
            </Typography>
            <Typography sx={{ fontSize: 12, fontWeight: 700, fontFamily: "monospace" }}>
              {tokenPassData.billRef}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>
              Dining Location
            </Typography>
            <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
              {tokenPassData.table || "Takeaway / Direct"}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>
              Customer
            </Typography>
            <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
              {tokenPassData.customerName || "Guest"}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography sx={{ fontSize: 12, color: POS_THEME.colors.slate[500] }}>
              Payment Status
            </Typography>
            <Chip
              label={tokenPassData.isPaid ? "PAID (UPI)" : "PAY AT COUNTER"}
              size="small"
              sx={{
                backgroundColor: tokenPassData.isPaid ? "#dcfce7" : "#ffedd5",
                color: tokenPassData.isPaid ? "#15803d" : "#c2410c",
                fontWeight: 800,
                fontSize: 10,
                height: 20,
              }}
            />
          </Box>

          <Divider sx={{ my: 0.5, borderColor: POS_THEME.colors.slate[200] }} />

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <Typography sx={{ fontSize: 13, fontWeight: 800 }}>Total Amount</Typography>
            <Typography sx={{ fontSize: 18, fontWeight: 900, color: POS_THEME.colors.success }}>
              {formatINR(tokenPassData.grandTotal)}
            </Typography>
          </Box>
        </Box>

        {/* Buttons */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Button
            fullWidth
            variant="contained"
            startIcon={<Share2 size={16} />}
            onClick={handleShareWhatsApp}
            sx={{
              backgroundColor: "#25d366",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 13,
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              py: 1,
              "&:hover": { backgroundColor: "#1ebc59" },
            }}
          >
            Share Order on WhatsApp
          </Button>

          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 700,
              fontSize: 12.5,
              color: POS_THEME.colors.slate[700],
              borderColor: POS_THEME.colors.slate[300],
            }}
          >
            Close & Order More Items
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
