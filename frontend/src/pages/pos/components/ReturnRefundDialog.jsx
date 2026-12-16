import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  Select,
  MenuItem,
  CircularProgress,
  IconButton,
} from "@mui/material";
import {
  RotateCcw,
  RefreshCw,
  ArrowLeftRight,
  Search,
  X,
  Plus,
} from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export default function ReturnRefundDialog({
  open,
  onClose,
  returnType,
  setReturnType,
  returnBillRef,
  setReturnBillRef,
  onLookupBill,
  returnLoading = false,
  returnBillData,
  returnItems = [],
  setReturnItems,
  returnReason,
  setReturnReason,
  refundMode,
  setRefundMode,
  exchangeItems = [],
  setExchangeItems,
  products = [],
  onProcessReturn,
}) {
  const [exSearch, setExSearch] = useState("");

  const returnReasons = [
    "Defective",
    "Wrong Item",
    "Size Issue",
    "Changed Mind",
    "Duplicate Order",
    "Other",
  ];
  const refundModes = ["Cash", "Card", "UPI", "Store Credit"];

  const refundAmt = returnItems
    .filter((i) => i.selected && i.return_qty > 0)
    .reduce((s, i) => s + Number(i.unit_price) * Number(i.return_qty), 0);

  const exTotal =
    returnType === "Exchange"
      ? exchangeItems.reduce((s, i) => s + Number(i.unit_price) * Number(i.qty), 0)
      : 0;

  const exchangeDiff = exTotal - refundAmt;

  const handleAddExchangeItem = (prod) => {
    const existing = exchangeItems.find((i) => i.product_id === prod.id);
    if (existing) {
      setExchangeItems((prev) =>
        prev.map((i) => (i.product_id === prod.id ? { ...i, qty: i.qty + 1 } : i))
      );
    } else {
      setExchangeItems((prev) => [
        ...prev,
        {
          product_id: prod.id,
          name: prod.product_name || prod.productName,
          unit_price: parseFloat(prod.price) || 0,
          qty: 1,
          tax_rate: parseFloat(prod.tax_rate) || 0,
          line_total: parseFloat(prod.price) || 0,
        },
      ]);
    }
  };

  const handleRemoveExchangeItem = (idx) => {
    setExchangeItems((prev) => prev.filter((_, j) => j !== idx));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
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
          background: "linear-gradient(135deg, #ea580c 0%, #f97316 100%)",
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <RotateCcw size={20} strokeWidth={2.2} />
          <Typography sx={{ fontWeight: 800, fontSize: 16 }}>
            Returns, Refunds & Item Exchange
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#ffffff", opacity: 0.8 }}>
          <X size={16} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, backgroundColor: "#ffffff" }}>
        {/* Type Selector Pills */}
        <Box sx={{ display: "flex", gap: 1, mb: 2.5 }}>
          {["Return", "Refund", "Exchange"].map((t) => (
            <Button
              key={t}
              fullWidth
              size="small"
              onClick={() => setReturnType(t)}
              startIcon={
                t === "Exchange" ? (
                  <ArrowLeftRight size={14} />
                ) : t === "Refund" ? (
                  <RefreshCw size={14} />
                ) : (
                  <RotateCcw size={14} />
                )
              }
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12.5,
                borderRadius: POS_THEME.radius.sm,
                py: 0.8,
                backgroundColor:
                  returnType === t ? POS_THEME.colors.warningLight : POS_THEME.colors.slate[50],
                color: returnType === t ? POS_THEME.colors.warning : POS_THEME.colors.slate[600],
                border: `1.5px solid ${
                  returnType === t ? POS_THEME.colors.warningBorder : POS_THEME.colors.slate[200]
                }`,
              }}
            >
              {t}
            </Button>
          ))}
        </Box>

        {/* Bill Search Bar */}
        <Box sx={{ display: "flex", gap: 1, mb: 2.5 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Original Bill Reference (e.g. BILL-1001)"
            value={returnBillRef}
            onChange={(e) => setReturnBillRef(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && onLookupBill()}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: POS_THEME.radius.sm,
                fontSize: 13,
                fontFamily: "monospace",
                fontWeight: 600,
              },
            }}
          />

          <Button
            variant="contained"
            size="small"
            onClick={onLookupBill}
            disabled={returnLoading}
            startIcon={returnLoading ? <CircularProgress size={14} color="inherit" /> : <Search size={14} />}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              backgroundColor: POS_THEME.colors.warning,
              borderRadius: POS_THEME.radius.sm,
              minWidth: 78,
              "&:hover": { backgroundColor: "#c2410c" },
            }}
          >
            Find
          </Button>
        </Box>

        {/* Found Bill Items */}
        {returnBillData && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: POS_THEME.radius.sm,
                backgroundColor: POS_THEME.colors.successLight,
                border: `1px solid ${POS_THEME.colors.successBorder}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: POS_THEME.colors.success }}>
                  {returnBillData.bill_ref}
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[600] }}>
                  {returnBillData.customer_name || "Walk-in"} ·{" "}
                  {returnBillData.billed_at
                    ? new Date(returnBillData.billed_at).toLocaleString("en-IN")
                    : ""}
                </Typography>
              </Box>
              <Typography sx={{ fontSize: 16, fontWeight: 900, color: POS_THEME.colors.success }}>
                {formatINR(returnBillData.grand_total)}
              </Typography>
            </Box>

            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 800,
                color: POS_THEME.colors.slate[500],
                textTransform: "uppercase",
              }}
            >
              Select Items for Return
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1, maxHeight: 180, overflowY: "auto" }}>
              {returnItems.map((item, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    p: 1.25,
                    borderRadius: POS_THEME.radius.sm,
                    backgroundColor: item.selected ? "#fff7ed" : POS_THEME.colors.slate[50],
                    border: `1px solid ${item.selected ? POS_THEME.colors.warningBorder : POS_THEME.colors.slate[200]}`,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={item.selected || false}
                    onChange={(e) =>
                      setReturnItems((prev) =>
                        prev.map((i, j) =>
                          j === idx ? { ...i, selected: e.target.checked, return_qty: e.target.checked ? 1 : 0 } : i
                        )
                      )
                    }
                    style={{ width: 16, height: 16, accentColor: POS_THEME.colors.warning, cursor: "pointer" }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: POS_THEME.colors.slate[900] }}>
                      {item.name || item.product_name}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[500] }}>
                      {formatINR(item.unit_price)} · Purchased: {item.qty}
                    </Typography>
                  </Box>

                  {item.selected && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
                      <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[600] }}>
                        Return Qty:
                      </Typography>
                      <input
                        type="number"
                        min={1}
                        max={item.qty}
                        value={item.return_qty || 1}
                        onChange={(e) =>
                          setReturnItems((prev) =>
                            prev.map((i, j) =>
                              j === idx
                                ? { ...i, return_qty: Math.min(Math.max(1, Number(e.target.value)), i.qty) }
                                : i
                            )
                          )
                        }
                        style={{
                          width: 44,
                          padding: "3px 4px",
                          borderRadius: 6,
                          border: `1px solid ${POS_THEME.colors.warningBorder}`,
                          textAlign: "center",
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      />
                    </Box>
                  )}
                </Box>
              ))}
            </Box>

            {/* Exchange Section when type is Exchange */}
            {returnType === "Exchange" && (
              <Box
                sx={{
                  backgroundColor: "#f0f9ff",
                  borderRadius: POS_THEME.radius.md,
                  p: 2,
                  border: "1px solid #bae6fd",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#0369a1",
                    textTransform: "uppercase",
                    mb: 1,
                  }}
                >
                  Select New Exchange Products
                </Typography>

                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search products to exchange..."
                  value={exSearch}
                  onChange={(e) => setExSearch(e.target.value)}
                  sx={{
                    mb: 1,
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "#ffffff",
                      fontSize: 12.5,
                    },
                  }}
                />

                <Box sx={{ maxHeight: 110, overflowY: "auto", mb: 1 }}>
                  {products
                    .filter(
                      (p) =>
                        !exSearch ||
                        (p.product_name || p.productName)?.toLowerCase().includes(exSearch.toLowerCase())
                    )
                    .slice(0, 5)
                    .map((p) => (
                      <Box
                        key={p.id}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          py: 0.5,
                          borderBottom: "1px solid #e0f2fe",
                        }}
                      >
                        <Typography sx={{ fontSize: 12 }}>
                          {p.product_name || p.productName} · {formatINR(p.price)}
                        </Typography>
                        <Button
                          size="small"
                          startIcon={<Plus size={12} />}
                          onClick={() => handleAddExchangeItem(p)}
                          sx={{ fontSize: 11, textTransform: "none", py: 0.2 }}
                        >
                          Add
                        </Button>
                      </Box>
                    ))}
                </Box>

                {exchangeItems.length > 0 && (
                  <Box sx={{ borderTop: "1px solid #bae6fd", pt: 1 }}>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#0369a1", mb: 0.5 }}>
                      Items to Receive:
                    </Typography>
                    {exchangeItems.map((exItem, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          py: 0.25,
                        }}
                      >
                        <Typography sx={{ fontSize: 11.5 }}>
                          • {exItem.name} × {exItem.qty} ({formatINR(exItem.unit_price * exItem.qty)})
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveExchangeItem(idx)}
                          sx={{ p: 0.2, color: POS_THEME.colors.danger }}
                        >
                          <X size={12} />
                        </IconButton>
                      </Box>
                    ))}

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mt: 1,
                        pt: 0.8,
                        borderTop: "1px dashed #bae6fd",
                      }}
                    >
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#0369a1" }}>
                        Exchange Difference
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 900,
                          color:
                            exchangeDiff > 0
                              ? POS_THEME.colors.warning
                              : exchangeDiff < 0
                              ? POS_THEME.colors.success
                              : "#0369a1",
                        }}
                      >
                        {exchangeDiff > 0
                          ? `Customer Pays ${formatINR(exchangeDiff)}`
                          : exchangeDiff < 0
                          ? `Store Refunds ${formatINR(Math.abs(exchangeDiff))}`
                          : "Even Exchange (₹0)"}
                      </Typography>
                    </Box>
                  </Box>
                )}
              </Box>
            )}

            {/* Reason & Refund Mode */}
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <FormControl fullWidth size="small">
                <Select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  displayEmpty
                  sx={{ borderRadius: POS_THEME.radius.sm, fontSize: 12.5 }}
                >
                  <MenuItem value="" sx={{ fontSize: 12.5 }}>
                    Select Return Reason
                  </MenuItem>
                  {returnReasons.map((r) => (
                    <MenuItem key={r} value={r} sx={{ fontSize: 12.5 }}>
                      {r}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <Select
                  value={refundMode}
                  onChange={(e) => setRefundMode(e.target.value)}
                  sx={{ borderRadius: POS_THEME.radius.sm, fontSize: 12.5 }}
                >
                  {refundModes.map((m) => (
                    <MenuItem key={m} value={m} sx={{ fontSize: 12.5 }}>
                      Refund to: {m}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Refund Total Box */}
            {refundAmt > 0 && (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: POS_THEME.radius.sm,
                  backgroundColor: POS_THEME.colors.warningLight,
                  border: `1px solid ${POS_THEME.colors.warningBorder}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: POS_THEME.colors.warning }}>
                  Calculated Refund Amount
                </Typography>
                <Typography sx={{ fontSize: 16, fontWeight: 900, color: POS_THEME.colors.warning }}>
                  {formatINR(refundAmt)}
                </Typography>
              </Box>
            )}

            <Button
              fullWidth
              variant="contained"
              onClick={onProcessReturn}
              disabled={refundAmt === 0 || !returnReason}
              sx={{
                background: "linear-gradient(135deg, #ea580c 0%, #f97316 100%)",
                fontWeight: 800,
                fontSize: 14,
                py: 1.2,
                borderRadius: POS_THEME.radius.sm,
                textTransform: "none",
              }}
            >
              Complete {returnType}
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
