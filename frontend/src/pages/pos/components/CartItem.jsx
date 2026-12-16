import React from "react";
import { Box, Typography, IconButton } from "@mui/material";
import { Plus, Minus, Trash2 } from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";
import { environment } from "../../../config/environment";

const CATEGORY_EMOJI = {
  Apparel: "👕",
  Footwear: "👟",
  Accessories: "🕶️",
  Bags: "🎒",
  Electronics: "📱",
  Default: "📦",
};

export default function CartItem({ item, onQtyChange, onRemove }) {
  const price = parseFloat(item.price) || 0;
  const taxPct = parseFloat(item.tax_rate) || parseFloat(item.tax) || 0;
  const lineTotal = price * item.qty;

  const getProductImage = (p) => {
    if (p.product_image) {
      if (p.product_image.startsWith("data:") || p.product_image.startsWith("http")) {
        return p.product_image;
      }
      return `${environment.backendUrl}${p.product_image}`;
    }
    return null;
  };

  const imgSrc = getProductImage(item);
  const emoji = CATEGORY_EMOJI[item.category] || CATEGORY_EMOJI.Default;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        py: 1.2,
        px: 1,
        borderRadius: POS_THEME.radius.sm,
        borderBottom: `1px solid ${POS_THEME.colors.slate[100]}`,
        transition: "background-color 0.15s ease",
        "&:hover": {
          backgroundColor: POS_THEME.colors.slate[50],
        },
      }}
    >
      {/* Thumbnail */}
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: POS_THEME.radius.xs,
          backgroundColor: POS_THEME.colors.slate[100],
          border: `1px solid ${POS_THEME.colors.slate[200]}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        {imgSrc ? (
          <Box
            component="img"
            src={imgSrc}
            alt={item.product_name}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const fb = e.currentTarget.parentElement?.querySelector(".cart-img-fb");
              if (fb) fb.style.display = "block";
            }}
            sx={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
        <Typography
          className="cart-img-fb"
          sx={{ fontSize: 18, display: imgSrc ? "none" : "block" }}
        >
          {emoji}
        </Typography>
      </Box>

      {/* Item Info */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 700,
            color: POS_THEME.colors.slate[900],
            noWrap: true,
            lineHeight: 1.2,
          }}
        >
          {item.product_name || item.productName}
        </Typography>
        <Typography
          sx={{
            fontSize: 11,
            color: POS_THEME.colors.slate[500],
            lineHeight: 1.3,
            mt: 0.2,
          }}
        >
          {formatINR(price)}
          {item.uom ? `/${item.uom}` : " each"}
          {taxPct ? ` · GST ${taxPct}%` : ""}
        </Typography>
      </Box>

      {/* Quantity Stepper */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#ffffff",
          border: `1px solid ${POS_THEME.colors.slate[200]}`,
          borderRadius: POS_THEME.radius.sm,
          p: "2px",
        }}
      >
        <IconButton
          size="small"
          onClick={() => onQtyChange(item.id, -1)}
          sx={{
            width: 22,
            height: 22,
            borderRadius: POS_THEME.radius.xs,
            color: POS_THEME.colors.slate[600],
            "&:hover": {
              backgroundColor: POS_THEME.colors.slate[100],
              color: POS_THEME.colors.primary,
            },
          }}
        >
          <Minus size={12} strokeWidth={2.5} />
        </IconButton>

        <Typography
          sx={{
            minWidth: 24,
            textAlign: "center",
            fontSize: 12,
            fontWeight: 800,
            color: POS_THEME.colors.slate[800],
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {item.qty}
        </Typography>

        <IconButton
          size="small"
          onClick={() => onQtyChange(item.id, 1)}
          sx={{
            width: 22,
            height: 22,
            borderRadius: POS_THEME.radius.xs,
            color: POS_THEME.colors.slate[600],
            "&:hover": {
              backgroundColor: POS_THEME.colors.slate[100],
              color: POS_THEME.colors.primary,
            },
          }}
        >
          <Plus size={12} strokeWidth={2.5} />
        </IconButton>
      </Box>

      {/* Line Total */}
      <Box sx={{ textAlign: "right", minWidth: 64 }}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 800,
            color: POS_THEME.colors.slate[900],
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatINR(lineTotal)}
        </Typography>
      </Box>

      {/* Remove Button */}
      <IconButton
        size="small"
        onClick={() => onRemove(item.id)}
        sx={{
          color: POS_THEME.colors.slate[400],
          p: 0.5,
          "&:hover": {
            color: POS_THEME.colors.danger,
            backgroundColor: POS_THEME.colors.dangerLight,
          },
        }}
      >
        <Trash2 size={15} />
      </IconButton>
    </Box>
  );
}
