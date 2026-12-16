import React from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  CircularProgress,
  Badge,
} from "@mui/material";
import {
  ShoppingCart,
  PauseCircle,
  Trash2,
  Tag,
  CreditCard,
  Percent,
} from "lucide-react";
import CustomerSelector from "./CustomerSelector";
import CartItem from "./CartItem";
import PriceSummary from "./PriceSummary";
import PaymentMethodSelector from "./PaymentMethodSelector";
import EmptyState from "./EmptyState";
import { POS_THEME, formatINR } from "../posTheme";

export default function CartPanel({
  cart = [],
  onQtyChange,
  onRemoveItem,
  onClearCart,
  onHoldSale,
  customerPhone,
  setCustomerPhone,
  customerName,
  setCustomerName,
  loyaltyTier,
  setLoyaltyTier,
  loyaltyBalance = 0,
  loyaltyRedeem = 0,
  setLoyaltyRedeem,
  onLookupCustomer,
  lookupLoading = false,
  coupon,
  setCoupon,
  couponApplied,
  couponDiscount,
  onApplyCoupon,
  onRemoveCoupon,
  billDiscount,
  setBillDiscount,
  subTotal = 0,
  taxTotal = 0,
  discountTotal = 0,
  grandTotal = 0,
  change = 0,
  loyaltyEarned = 0,
  payMode,
  setPayMode,
  amtTendered,
  setAmtTendered,
  splitCash,
  setSplitCash,
  splitCard,
  setSplitCard,
  splitUPI,
  setSplitUPI,
  splitWallet,
  setSplitWallet,
  splitRemaining = 0,
  splitTotal = 0,
  onShowUpiQr,
  onCheckout,
  paying = false,
  isSelfOrder = false,
  onSelfOrderSubmit,
  urlTable = "",
}) {
  const totalItemCount = cart.reduce((s, i) => s + i.qty, 0);
  const redeemDiscount = Math.min(loyaltyRedeem, loyaltyBalance) / 10;

  return (
    <Box
      sx={{
        width: { xs: "100%", md: 450, lg: 470 },
        height: "100%",
        backgroundColor: "#ffffff",
        borderLeft: `1px solid ${POS_THEME.colors.slate[200]}`,
        display: "flex",
        flexDirection: "column",
        boxShadow: POS_THEME.shadows.panel,
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* ── Cart Header ────────────────────────────────────── */}
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          backgroundColor: POS_THEME.colors.slate[50],
          borderBottom: `1px solid ${POS_THEME.colors.slate[200]}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <Badge
            badgeContent={totalItemCount}
            color="primary"
            sx={{
              "& .MuiBadge-badge": {
                fontWeight: 800,
                fontSize: 10,
                backgroundColor: POS_THEME.colors.primary,
              },
            }}
          >
            <ShoppingCart size={20} color={POS_THEME.colors.primary} />
          </Badge>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: 15,
              color: POS_THEME.colors.slate[900],
              letterSpacing: "-0.01em",
            }}
          >
            Current Cart
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 0.8, alignItems: "center" }}>
          {!isSelfOrder && cart.length > 0 && (
            <Button
              size="small"
              onClick={onHoldSale}
              startIcon={<PauseCircle size={13} />}
              sx={{
                fontSize: 11.5,
                color: POS_THEME.colors.warning,
                backgroundColor: POS_THEME.colors.warningLight,
                border: `1px solid ${POS_THEME.colors.warningBorder}`,
                borderRadius: POS_THEME.radius.xs,
                textTransform: "none",
                fontWeight: 700,
                px: 1.2,
                py: 0.3,
                "&:hover": { backgroundColor: "#fef3c7" },
              }}
            >
              Hold
            </Button>
          )}

          {cart.length > 0 && (
            <Button
              size="small"
              onClick={onClearCart}
              startIcon={<Trash2 size={13} />}
              sx={{
                fontSize: 11.5,
                color: POS_THEME.colors.danger,
                textTransform: "none",
                fontWeight: 700,
                borderRadius: POS_THEME.radius.xs,
                px: 1,
                py: 0.3,
                "&:hover": { backgroundColor: POS_THEME.colors.dangerLight },
              }}
            >
              Clear
            </Button>
          )}
        </Box>
      </Box>

      {/* ── Customer Details ───────────────────────────────── */}
      <CustomerSelector
        customerPhone={customerPhone}
        setCustomerPhone={setCustomerPhone}
        customerName={customerName}
        setCustomerName={setCustomerName}
        loyaltyTier={loyaltyTier}
        setLoyaltyTier={setLoyaltyTier}
        loyaltyBalance={loyaltyBalance}
        loyaltyRedeem={loyaltyRedeem}
        setLoyaltyRedeem={setLoyaltyRedeem}
        onLookupCustomer={onLookupCustomer}
        lookupLoading={lookupLoading}
        isSelfOrder={isSelfOrder}
        urlTable={urlTable}
      />

      {/* ── Cart Items Scroll Area ─────────────────────────── */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: 2,
          py: 1,
          display: "flex",
          flexDirection: "column",
          gap: 0.5,
          "&::-webkit-scrollbar": { width: 4 },
          "&::-webkit-scrollbar-thumb": { backgroundColor: "#cbd5e1", borderRadius: 4 },
        }}
      >
        {cart.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Cart is empty"
            description="Browse products on the left or scan a barcode to add items to this order."
            compact
          />
        ) : (
          cart.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onQtyChange={onQtyChange}
              onRemove={onRemoveItem}
            />
          ))
        )}
      </Box>

      {/* ── Bottom Section: Coupons, Discounts, Totals & Pay ─ */}
      <Box
        sx={{
          backgroundColor: POS_THEME.colors.slate[50],
          borderTop: `1px solid ${POS_THEME.colors.slate[200]}`,
          p: 2,
          display: "flex",
          flexDirection: "column",
          gap: 1.25,
          maxHeight: "52vh",
          overflowY: "auto",
        }}
      >
        {/* Coupon Code Input */}
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Coupon or Promo Code"
            value={coupon}
            disabled={couponApplied}
            onChange={(e) => setCoupon(e.target.value.toUpperCase())}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Tag
                    size={14}
                    color={couponApplied ? POS_THEME.colors.success : POS_THEME.colors.slate[400]}
                  />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: "#ffffff",
                borderRadius: POS_THEME.radius.sm,
                fontSize: 12,
                "& fieldset": { borderColor: POS_THEME.colors.slate[200] },
                "&.Mui-focused fieldset": { borderColor: POS_THEME.colors.primary },
              },
              "& input": { py: "6.5px" },
            }}
          />

          {couponApplied ? (
            <Button
              size="small"
              onClick={onRemoveCoupon}
              sx={{
                textTransform: "none",
                fontSize: 11.5,
                fontWeight: 700,
                color: POS_THEME.colors.danger,
                borderRadius: POS_THEME.radius.sm,
                minWidth: 64,
                "&:hover": { backgroundColor: POS_THEME.colors.dangerLight },
              }}
            >
              Remove
            </Button>
          ) : (
            <Button
              size="small"
              variant="outlined"
              onClick={onApplyCoupon}
              disabled={!coupon.trim()}
              sx={{
                textTransform: "none",
                fontSize: 11.5,
                fontWeight: 700,
                borderColor: POS_THEME.colors.primary,
                color: POS_THEME.colors.primary,
                borderRadius: POS_THEME.radius.sm,
                minWidth: 64,
                "&:hover": {
                  backgroundColor: POS_THEME.colors.primaryLight,
                  borderColor: POS_THEME.colors.primaryHover,
                },
              }}
            >
              Apply
            </Button>
          )}
        </Box>

        {/* Special Bill Discount (Cashier Mode) */}
        {!isSelfOrder && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 600,
                color: POS_THEME.colors.slate[600],
                minWidth: 84,
              }}
            >
              Bill Disc (₹)
            </Typography>
            <TextField
              size="small"
              type="number"
              placeholder="0"
              value={billDiscount || ""}
              onChange={(e) => setBillDiscount(Math.max(0, Number(e.target.value)))}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Percent size={13} color={POS_THEME.colors.slate[400]} />
                  </InputAdornment>
                ),
              }}
              sx={{
                flex: 1,
                "& .MuiOutlinedInput-root": {
                  backgroundColor: "#ffffff",
                  borderRadius: POS_THEME.radius.sm,
                  fontSize: 12,
                  "& fieldset": { borderColor: POS_THEME.colors.slate[200] },
                },
                "& input": { py: "6px" },
              }}
            />
          </Box>
        )}

        {/* Price Summary Breakdown */}
        <PriceSummary
          subTotal={subTotal}
          taxTotal={taxTotal}
          discountTotal={discountTotal}
          couponDiscount={couponDiscount}
          couponCode={coupon}
          billDiscount={billDiscount}
          loyaltyDiscount={redeemDiscount}
          grandTotal={grandTotal}
          loyaltyEarned={loyaltyEarned}
        />

        {/* Payment Method Selector */}
        <PaymentMethodSelector
          payMode={payMode}
          setPayMode={setPayMode}
          amtTendered={amtTendered}
          setAmtTendered={setAmtTendered}
          change={change}
          grandTotal={grandTotal}
          splitCash={splitCash}
          setSplitCash={setSplitCash}
          splitCard={splitCard}
          setSplitCard={setSplitCard}
          splitUPI={splitUPI}
          setSplitUPI={setSplitUPI}
          splitWallet={splitWallet}
          setSplitWallet={setSplitWallet}
          splitRemaining={splitRemaining}
          splitTotal={splitTotal}
          onShowUpiQr={onShowUpiQr}
          isSelfOrder={isSelfOrder}
          onSelfOrderSubmit={onSelfOrderSubmit}
          paying={paying}
          cartEmpty={cart.length === 0}
        />

        {/* Cashier Checkout CTA Button */}
        {!isSelfOrder && (
          <Button
            fullWidth
            variant="contained"
            onClick={onCheckout}
            disabled={paying || cart.length === 0}
            startIcon={
              paying ? <CircularProgress size={16} color="inherit" /> : <CreditCard size={18} />
            }
            sx={{
              background:
                cart.length > 0
                  ? POS_THEME.colors.successG
                  : POS_THEME.colors.slate[300],
              color: "#ffffff",
              fontWeight: 800,
              fontSize: 15,
              borderRadius: POS_THEME.radius.md,
              textTransform: "none",
              py: 1.4,
              boxShadow:
                cart.length > 0 ? "0 4px 14px rgba(5, 150, 105, 0.35)" : "none",
              transition: "all 0.15s ease",
              "&:hover": {
                background: "linear-gradient(135deg, #047857 0%, #059669 100%)",
                boxShadow: "0 6px 18px rgba(5, 150, 105, 0.45)",
              },
              "&.Mui-disabled": {
                backgroundColor: POS_THEME.colors.slate[200],
                color: POS_THEME.colors.slate[400],
              },
            }}
          >
            {paying ? "Processing Payment..." : `Checkout · ${formatINR(grandTotal)}`}
          </Button>
        )}
      </Box>
    </Box>
  );
}
