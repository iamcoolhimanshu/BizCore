import React from "react";
import { Box, Typography, Paper, Tooltip, IconButton } from "@mui/material";
import { Plus, Check, Package, AlertCircle } from "lucide-react";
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

export default function ProductCard({
  product,
  onAdd,
  gridView = true,
  cartQty = 0,
}) {
  const price = parseFloat(product.price) || 0;
  const mrp = parseFloat(product.mrp) || 0;
  const taxPct = parseFloat(product.tax_rate) || 0;
  const stock = product.stock_qty ?? product.quantity_in_hand ?? null;
  const isOutOfStock = stock !== null && stock <= 0;
  const isLowStock = stock !== null && stock > 0 && stock <= 5;
  const hasDiscount = mrp > price && price > 0;
  const discPct = hasDiscount ? Math.round(((mrp - price) / mrp) * 100) : 0;

  // Resolve image URL
  const getProductImage = (p) => {
    if (p.product_image) {
      if (p.product_image.startsWith("data:") || p.product_image.startsWith("http")) {
        return p.product_image;
      }
      return `${environment.backendUrl}${p.product_image}`;
    }
    return null;
  };

  const imgSrc = getProductImage(product);
  const emoji = CATEGORY_EMOJI[product.category] || CATEGORY_EMOJI.Default;

  // List View Mode
  if (!gridView) {
    return (
      <Paper
        elevation={0}
        onClick={() => !isOutOfStock && onAdd(product)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          p: 1.5,
          backgroundColor: isOutOfStock ? POS_THEME.colors.slate[50] : "#ffffff",
          borderRadius: POS_THEME.radius.md,
          border: `1px solid ${cartQty > 0 ? POS_THEME.colors.primary : POS_THEME.colors.slate[200]}`,
          cursor: isOutOfStock ? "not-allowed" : "pointer",
          opacity: isOutOfStock ? 0.6 : 1,
          transition: "all 0.15s ease",
          position: "relative",
          "&:hover": !isOutOfStock
            ? {
                borderColor: POS_THEME.colors.primary,
                boxShadow: POS_THEME.shadows.cardHover,
                transform: "translateY(-1px)",
              }
            : {},
        }}
      >
        {/* Thumbnail */}
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: POS_THEME.radius.sm,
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
              alt={product.product_name}
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const fb = e.currentTarget.parentElement?.querySelector(".list-fallback");
                if (fb) fb.style.display = "block";
              }}
              sx={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : null}
          <Typography
            className="list-fallback"
            sx={{ fontSize: 22, display: imgSrc ? "none" : "block" }}
          >
            {emoji}
          </Typography>
        </Box>

        {/* Info */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography
              sx={{
                fontSize: 13.5,
                fontWeight: 700,
                color: POS_THEME.colors.slate[900],
                noWrap: true,
              }}
            >
              {product.product_name || product.productName}
            </Typography>
            {product.sku && (
              <Typography
                sx={{
                  fontFamily: "monospace",
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: POS_THEME.colors.slate[500],
                  backgroundColor: POS_THEME.colors.slate[100],
                  px: 0.6,
                  py: 0.2,
                  borderRadius: POS_THEME.radius.xs,
                }}
              >
                {product.sku}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.3 }}>
            <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[500] }}>
              {product.category_hierarchy || product.category || "General"}
              {taxPct ? ` · GST ${taxPct}%` : ""}
            </Typography>
            {stock !== null && (
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: isOutOfStock
                    ? POS_THEME.colors.danger
                    : isLowStock
                    ? POS_THEME.colors.warning
                    : POS_THEME.colors.success,
                }}
              >
                • {isOutOfStock ? "Out of Stock" : isLowStock ? `Low: ${stock}` : `${stock} in stock`}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Pricing & Add Action */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
          <Box sx={{ textAlign: "right" }}>
            <Typography
              sx={{
                fontSize: 15,
                fontWeight: 800,
                color: POS_THEME.colors.primary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatINR(price)}
            </Typography>
            {hasDiscount && (
              <Typography
                sx={{
                  fontSize: 10.5,
                  color: POS_THEME.colors.slate[400],
                  textDecoration: "line-through",
                }}
              >
                MRP {formatINR(mrp)}
              </Typography>
            )}
          </Box>

          <IconButton
            size="small"
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              if (!isOutOfStock) onAdd(product);
            }}
            sx={{
              backgroundColor: cartQty > 0 ? POS_THEME.colors.primary : POS_THEME.colors.slate[100],
              color: cartQty > 0 ? "#ffffff" : POS_THEME.colors.slate[700],
              width: 32,
              height: 32,
              borderRadius: POS_THEME.radius.sm,
              "&:hover": {
                backgroundColor: POS_THEME.colors.primary,
                color: "#ffffff",
              },
            }}
          >
            {cartQty > 0 ? <Check size={16} strokeWidth={2.5} /> : <Plus size={16} />}
          </IconButton>
        </Box>
      </Paper>
    );
  }

  // Grid View Mode (Default Tile)
  return (
    <Paper
      elevation={0}
      onClick={() => !isOutOfStock && onAdd(product)}
      sx={{
        backgroundColor: isOutOfStock ? POS_THEME.colors.slate[50] : "#ffffff",
        borderRadius: POS_THEME.radius.md,
        border: `1.5px solid ${cartQty > 0 ? POS_THEME.colors.primary : POS_THEME.colors.slate[200]}`,
        p: 1.5,
        display: "flex",
        flexDirection: "column",
        cursor: isOutOfStock ? "not-allowed" : "pointer",
        opacity: isOutOfStock ? 0.65 : 1,
        transition: "all 0.18s cubic-bezier(0.4, 0, 0.2, 1)",
        position: "relative",
        overflow: "hidden",
        "&:hover": !isOutOfStock
          ? {
              borderColor: POS_THEME.colors.primary,
              boxShadow: "0 8px 20px rgba(79, 70, 229, 0.12)",
              transform: "translateY(-3px)",
            }
          : {},
      }}
    >
      {/* Stock & Discount Badges */}
      <Box
        sx={{
          position: "absolute",
          top: 8,
          left: 8,
          right: 8,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        {isOutOfStock ? (
          <Box
            sx={{
              backgroundColor: POS_THEME.colors.danger,
              color: "#ffffff",
              fontSize: 9.5,
              fontWeight: 800,
              px: 0.8,
              py: 0.25,
              borderRadius: POS_THEME.radius.xs,
              letterSpacing: "0.04em",
              boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
            }}
          >
            OUT OF STOCK
          </Box>
        ) : isLowStock ? (
          <Box
            sx={{
              backgroundColor: POS_THEME.colors.warning,
              color: "#ffffff",
              fontSize: 9.5,
              fontWeight: 800,
              px: 0.8,
              py: 0.25,
              borderRadius: POS_THEME.radius.xs,
              letterSpacing: "0.04em",
              boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
            }}
          >
            ONLY {stock} LEFT
          </Box>
        ) : (
          <Box />
        )}

        {hasDiscount && !isOutOfStock && (
          <Box
            sx={{
              backgroundColor: POS_THEME.colors.success,
              color: "#ffffff",
              fontSize: 9.5,
              fontWeight: 800,
              px: 0.8,
              py: 0.25,
              borderRadius: POS_THEME.radius.xs,
              letterSpacing: "0.02em",
              boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
            }}
          >
            {discPct}% OFF
          </Box>
        )}
      </Box>

      {/* Product Image Box */}
      <Box
        sx={{
          width: "100%",
          height: 110,
          borderRadius: POS_THEME.radius.sm,
          backgroundColor: POS_THEME.colors.slate[50],
          border: `1px solid ${POS_THEME.colors.slate[100]}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          position: "relative",
          mb: 1.5,
        }}
      >
        {imgSrc ? (
          <Box
            component="img"
            src={imgSrc}
            alt={product.product_name}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const fb = e.currentTarget.parentElement?.querySelector(".grid-fallback");
              if (fb) fb.style.display = "block";
            }}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              p: 1,
              boxSizing: "border-box",
              transition: "transform 0.2s ease",
              "&:hover": { transform: "scale(1.05)" },
            }}
          />
        ) : null}
        <Typography
          className="grid-fallback"
          sx={{ fontSize: 44, display: imgSrc ? "none" : "block", userSelect: "none" }}
        >
          {emoji}
        </Typography>

        {/* Cart quantity tag if already added */}
        {cartQty > 0 && (
          <Box
            sx={{
              position: "absolute",
              bottom: 6,
              right: 6,
              backgroundColor: POS_THEME.colors.primary,
              color: "#ffffff",
              fontSize: 10,
              fontWeight: 800,
              borderRadius: POS_THEME.radius.full,
              px: 0.9,
              py: 0.2,
              boxShadow: "0 2px 6px rgba(79, 70, 229, 0.4)",
            }}
          >
            {cartQty} in cart
          </Box>
        )}
      </Box>

      {/* Product Title & Info */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 700,
            color: POS_THEME.colors.slate[900],
            lineHeight: 1.3,
            height: 34,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            mb: 0.5,
          }}
        >
          {product.product_name || product.productName}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.8 }}>
          <Typography
            sx={{
              fontSize: 10.5,
              color: POS_THEME.colors.slate[500],
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              overflow: "hidden",
              maxWidth: "60%",
            }}
          >
            {product.category_hierarchy || product.category || "General"}
          </Typography>

          {product.sku && (
            <Typography
              sx={{
                fontFamily: "monospace",
                fontSize: 10,
                fontWeight: 600,
                color: POS_THEME.colors.slate[500],
                backgroundColor: POS_THEME.colors.slate[100],
                px: 0.5,
                py: 0.1,
                borderRadius: POS_THEME.radius.xs,
              }}
            >
              {product.sku}
            </Typography>
          )}
        </Box>

        {/* Pricing Row + Action */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            mt: "auto",
            pt: 0.8,
            borderTop: `1px dashed ${POS_THEME.colors.slate[200]}`,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: 15,
                fontWeight: 900,
                color: POS_THEME.colors.primary,
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1.1,
              }}
            >
              {formatINR(price)}
              {product.uom && (
                <Typography
                  component="span"
                  sx={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: POS_THEME.colors.slate[500],
                    ml: 0.3,
                  }}
                >
                  /{product.uom}
                </Typography>
              )}
            </Typography>
            {hasDiscount && (
              <Typography
                sx={{
                  fontSize: 10.5,
                  color: POS_THEME.colors.slate[400],
                  textDecoration: "line-through",
                  mt: 0.2,
                }}
              >
                MRP {formatINR(mrp)}
              </Typography>
            )}
          </Box>

          <IconButton
            size="small"
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              if (!isOutOfStock) onAdd(product);
            }}
            sx={{
              backgroundColor: cartQty > 0 ? POS_THEME.colors.primaryLight : POS_THEME.colors.slate[100],
              color: cartQty > 0 ? POS_THEME.colors.primary : POS_THEME.colors.slate[700],
              border: `1px solid ${cartQty > 0 ? "#c7d2fe" : POS_THEME.colors.slate[200]}`,
              width: 30,
              height: 30,
              borderRadius: POS_THEME.radius.sm,
              transition: "all 0.15s ease",
              "&:hover": {
                backgroundColor: POS_THEME.colors.primary,
                color: "#ffffff",
                borderColor: POS_THEME.colors.primary,
              },
            }}
          >
            <Plus size={16} strokeWidth={2.2} />
          </IconButton>
        </Box>
      </Box>
    </Paper>
  );
}
