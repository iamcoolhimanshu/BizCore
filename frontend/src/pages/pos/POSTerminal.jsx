/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  Box,
  Snackbar,
  Alert,
  Drawer,
  IconButton,
  Badge,
  Fab,
} from "@mui/material";
import { ShoppingCart, X } from "lucide-react";

// API & Environment
import API from "../../api/api";
import publicApi from "../../api/publicApi";

// Design & Modular Components
import { POS_THEME, formatINR } from "./posTheme";
import POSTerminalHeader from "./components/POSTerminalHeader";
import POSSummaryCards from "./components/POSSummaryCards";
import POSNavigation from "./components/POSNavigation";
import ProductSearch from "./components/ProductSearch";
import ProductCategoryFilter from "./components/ProductCategoryFilter";
import ProductGrid from "./components/ProductGrid";
import CartPanel from "./components/CartPanel";
import PaymentDialog from "./components/PaymentDialog";
import BarcodeScannerDialog from "./components/BarcodeScannerDialog";
import {
  OpenShiftDialog,
  CloseShiftDialog,
  CashMovementDialog,
} from "./components/ShiftDialogs";
import ReturnRefundDialog from "./components/ReturnRefundDialog";
import UpiQrDialog from "./components/UpiQrDialog";
import SelfOrderPassDialog from "./components/SelfOrderPassDialog";
import SelfOrdersQueueView from "./components/SelfOrdersQueueView";
import TransactionHistoryView from "./components/TransactionHistoryView";
import HeldBillsView from "./components/HeldBillsView";
import ReturnHistoryView from "./components/ReturnHistoryView";
import ShiftReportsView from "./components/ShiftReportsView";

/* ─── Helpers ────────────────────────────────────────────── */
let billCounter = 1000 + (Date.now() % 9000);
const genBillRef = () => `BILL-${++billCounter}`;
const normKey = (v) => String(v || "").toLowerCase().trim().replace(/[-_\s]/g, "");

export default function POSTerminal({ isSelfOrderMode = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  /* ── Self-Order Detection & URL Parameters ────────────── */
  const isSelfOrder = Boolean(
    isSelfOrderMode ||
    location.pathname.includes("self-order") ||
    searchParams.has("storeId") ||
    searchParams.has("table") ||
    searchParams.get("mode") === "self-order"
  );
  const urlStoreId = searchParams.get("storeId") || "STR-001";
  const urlTable = searchParams.get("table") || "";
  const urlRef = searchParams.get("ref") || "";
  const urlUnbilled = searchParams.get("unbilled") === "true";
  const [tokenPassData, setTokenPassData] = useState(null);
  const [incomingOrders, setIncomingOrders] = useState([]);
  const [incomingLoading, setIncomingLoading] = useState(false);

  /* ── Products & Catalog ───────────────────────────────── */
  const [products, setProducts] = useState([]);
  const [rawProducts, setRawProducts] = useState([]);
  const [prodsLoading, setProdsLoading] = useState(true);
  const [catFilter, setCatFilter] = useState("All");
  const [prodSearch, setProdSearch] = useState("");
  const [gridView, setGridView] = useState(true);
  const [categories, setCategories] = useState(["All"]);

  /* ── Price List Integration ───────────────────────────── */
  const [priceLists, setPriceLists] = useState([]);
  const [selectedPriceListId, setSelectedPriceListId] = useState(null);
  const [selectedPriceListName, setSelectedPriceListName] = useState("");
  const [_priceListItemsMap, setPriceListItemsMap] = useState({});

  /* ── Cart (Persisted in sessionStorage across App Link navigations) ── */
  const [cart, setCart] = useState(() => {
    try {
      const saved = sessionStorage.getItem("pos_terminal_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [coupon, setCoupon] = useState(() => sessionStorage.getItem("pos_terminal_coupon") || "");
  const [couponDiscount, setCouponDiscount] = useState(
    () => Number(sessionStorage.getItem("pos_terminal_coupon_disc")) || 0
  );
  const [couponApplied, setCouponApplied] = useState(
    () => sessionStorage.getItem("pos_terminal_coupon_applied") === "true"
  );
  const [billDiscount, setBillDiscount] = useState(
    () => Number(sessionStorage.getItem("pos_terminal_bill_disc")) || 0
  );

  /* ── Customer ─────────────────────────────────────────── */
  const [customerName, setCustomerName] = useState(
    () => sessionStorage.getItem("pos_customer_name") || ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    () => sessionStorage.getItem("pos_customer_phone") || ""
  );
  const [loyaltyId, setLoyaltyId] = useState(
    () => sessionStorage.getItem("pos_customer_loyalty_id") || ""
  );
  const [loyaltyTier, setLoyaltyTier] = useState(
    () => sessionStorage.getItem("pos_customer_loyalty_tier") || ""
  );
  const [loyaltyBalance, setLoyaltyBalance] = useState(
    () => Number(sessionStorage.getItem("pos_customer_loyalty_bal")) || 0
  );
  const [loyaltyRedeem, setLoyaltyRedeem] = useState(0);
  const [customerLookupLoading, setCustomerLookupLoading] = useState(false);

  // Sync active cart & customer state to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem("pos_terminal_cart", JSON.stringify(cart));
    } catch (e) {
      void e;
    }
  }, [cart]);

  useEffect(() => {
    try {
      sessionStorage.setItem("pos_customer_name", customerName);
      sessionStorage.setItem("pos_customer_phone", customerPhone);
      sessionStorage.setItem("pos_customer_loyalty_id", loyaltyId);
      sessionStorage.setItem("pos_customer_loyalty_tier", loyaltyTier);
      sessionStorage.setItem("pos_customer_loyalty_bal", String(loyaltyBalance));
      sessionStorage.setItem("pos_terminal_coupon", coupon);
      sessionStorage.setItem("pos_terminal_coupon_disc", String(couponDiscount));
      sessionStorage.setItem("pos_terminal_coupon_applied", String(couponApplied));
      sessionStorage.setItem("pos_terminal_bill_disc", String(billDiscount));
    } catch (e) {
      void e;
    }
  }, [customerName, customerPhone, loyaltyId, loyaltyTier, loyaltyBalance, coupon, couponDiscount, couponApplied, billDiscount]);

  /* ── Mobile Cart Drawer State ─────────────────────────── */
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  /* ── Cash In/Out ──────────────────────────────────────── */
  const [cashMoveOpen, setCashMoveOpen] = useState(false);
  const [cashMoveType, setCashMoveType] = useState("CASH_IN");
  const [cashMoveAmount, setCashMoveAmount] = useState("");
  const [cashMoveReason, setCashMoveReason] = useState("");
  const [cashMovements, setCashMovements] = useState([]);

  /* ── UPI QR ───────────────────────────────────────────── */
  const [upiQrOpen, setUpiQrOpen] = useState(false);
  const [upiId, setUpiId] = useState("merchant@upi");

  /* ── Exchange items ───────────────────────────────────── */
  const [exchangeItems, setExchangeItems] = useState([]);

  /* ── Session & Shifts ─────────────────────────────────── */
  const [terminal, setTerminal] = useState("TERM-01");
  const [cashier, setCashier] = useState("Cashier 1");
  const [shift, setShift] = useState("Morning");
  const [activeShift, setActiveShift] = useState(null);
  const [shiftOpen, setShiftOpen] = useState(false);
  const [shiftCloseOpen, setShiftCloseOpen] = useState(false);
  const [openingCash, setOpeningCash] = useState("");
  const [closingCash, setClosingCash] = useState("");
  const [shiftHistory, setShiftHistory] = useState([]);

  /* ── Payment ──────────────────────────────────────────── */
  const [payMode, setPayMode] = useState("Cash");
  const [amtTendered, setAmtTendered] = useState("");
  const [splitCash, setSplitCash] = useState("");
  const [splitCard, setSplitCard] = useState("");
  const [splitUPI, setSplitUPI] = useState("");
  const [splitWallet, setSplitWallet] = useState("");

  /* ── Hold Sales ───────────────────────────────────────── */
  const [heldSales, setHeldSales] = useState([]);
  const [heldCount, setHeldCount] = useState(0);
  const [heldLoading, setHeldLoading] = useState(false);

  /* ── Return / Refund ─────────────────────────────────── */
  const [returnOpen, setReturnOpen] = useState(false);
  const [returnBillRef, setReturnBillRef] = useState("");
  const [returnBillData, setReturnBillData] = useState(null);
  const [returnItems, setReturnItems] = useState([]);
  const [returnType, setReturnType] = useState("Return");
  const [returnReason, setReturnReason] = useState("");
  const [refundMode, setRefundMode] = useState("Cash");
  const [returnLoading, setReturnLoading] = useState(false);
  const [returnHistory, setReturnHistory] = useState([]);
  const [returnHistLoading, setReturnHistLoading] = useState(false);

  /* ── UI Navigation & Stats ────────────────────────────── */
  const [tab, setTab] = useState("pos");
  const [paying, setPaying] = useState(false);
  const [successBill, setSuccessBill] = useState(null);
  const [history, setHistory] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", sev: "success" });
  const [kpis, setKpis] = useState({
    total: 0,
    revenue: "₹0",
    avgBill: "₹0",
    todayCount: 0,
    todayRevenue: "₹0",
  });

  /* ── Barcode Scanner ──────────────────────────────────── */
  const [scannerOpen, setScannerOpen] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState("");
  const barcodeRef = useRef(null);

  const toast = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  /* ── Live Clock ───────────────────────────────────────── */
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  /* ─── Fetch Price List Items ──────────────────────────── */
  const fetchPriceListItems = async (plId) => {
    if (!plId) return {};
    try {
      let itemsList = [];
      try {
        const res = await API.get(`/api/price-lists/${plId}/items`);
        if (Array.isArray(res.data)) itemsList = res.data;
      } catch (e1) {
        void e1;
        try {
          const res2 = await API.get(`/api/price-list-items`, { params: { price_list_id: plId } });
          if (Array.isArray(res2.data)) itemsList = res2.data;
        } catch (e2) {
          void e2;
        }
      }

      const map = {};
      itemsList.forEach((it) => {
        const bPrice = parseFloat(
          it.base_price ??
          it.basePrice ??
          it.final_price ??
          it.finalPrice ??
          it.selling_price ??
          it.sellingPrice ??
          it.cost_price ??
          it.costPrice ??
          0
        );
        const fPrice = parseFloat(it.final_price ?? it.finalPrice ?? bPrice);
        const dVal = parseFloat(it.discount_value ?? it.discountValue ?? 0);
        const dType = it.discount_type || it.discountType || "PERCENTAGE";
        const entry = {
          basePrice: bPrice,
          finalPrice: fPrice,
          discountValue: dVal,
          discountType: dType,
          uom: it.uom || "",
          productName: it.product_name || it.productName || "",
          skuCode: it.sku_code || it.skuCode || "",
          productCode: it.product_code || it.productCode || "",
          productId: it.product_id ?? it.productId ?? null,
          skuId: it.sku_id ?? it.skuId ?? null,
          priceListItemId: it.id,
        };

        const sCode = normKey(it.sku_code || it.skuCode);
        const pCode = normKey(it.product_code || it.productCode);
        const pId = it.product_id != null ? String(it.product_id).trim() : it.productId != null ? String(it.productId).trim() : "";
        const sId = it.sku_id != null ? String(it.sku_id).trim() : it.skuId != null ? String(it.skuId).trim() : "";
        const pName = normKey(it.product_name || it.productName);

        if (sCode) map[`sku:${sCode}`] = entry;
        if (pCode) map[`code:${pCode}`] = entry;
        if (pId) map[`id:${pId}`] = entry;
        if (sId) map[`skuId:${sId}`] = entry;
        if (pName) map[`name:${pName}`] = entry;
      });

      return map;
    } catch (e) {
      console.warn("Failed to load price list items:", e);
      return {};
    }
  };

  /* ─── Apply Price List to Products ────────────────────── */
  const applyPriceListToProducts = useCallback((prods, plMap, plId, plName) => {
    return prods.map((p) => {
      const pId = p.id != null ? String(p.id).trim() : "";
      const sCode = normKey(p.sku || p.product_code || p.productCode);
      const pCode = normKey(p.product_code || p.productCode || p.code);
      const pName = normKey(p.product_name || p.productName || p.name);
      const bCode = normKey(p.barcode);

      const plItem =
        (pId && plMap[`id:${pId}`]) ||
        (sCode && plMap[`sku:${sCode}`]) ||
        (pCode && plMap[`code:${pCode}`]) ||
        (bCode && plMap[`sku:${bCode}`]) ||
        (pName && plMap[`name:${pName}`]) ||
        null;

      if (plItem) {
        const finalPrice = plItem.finalPrice > 0 ? plItem.finalPrice : plItem.basePrice;
        const basePrice = plItem.basePrice > 0 ? plItem.basePrice : finalPrice;
        const rawMrp = parseFloat(p.mrp) || 0;
        const mrp = basePrice > finalPrice ? basePrice : rawMrp > finalPrice ? rawMrp : finalPrice;

        return {
          ...p,
          price: finalPrice,
          base_price: basePrice,
          mrp: mrp,
          discount_type: plItem.discountType,
          discount_value: plItem.discountValue,
          uom: plItem.uom || p.unit_of_measure || p.uom,
          price_list_id: plId,
          price_list_name: plName,
          price_source: "PRICE_LIST",
        };
      }

      const fallbackPrice = parseFloat(p.price) || 0;
      const fallbackMrp = parseFloat(p.mrp) || fallbackPrice;
      return {
        ...p,
        price: fallbackPrice,
        mrp: fallbackMrp,
        price_list_id: plId,
        price_list_name: plName,
        price_source: "PRODUCT_CATALOG",
      };
    });
  }, []);

  /* ─── Fetch products & resolve pricing from Price List ── */
  const fetchProducts = useCallback(
    async (forcedPlId = null) => {
      setProdsLoading(true);
      try {
        let currentLists = priceLists;
        if (!currentLists || currentLists.length === 0) {
          try {
            const plRes = await API.get("/api/price-lists");
            const list = Array.isArray(plRes.data) ? plRes.data : plRes.data?.content || [];
            currentLists = list.filter((p) => p.isActive !== false && p.is_active !== false);
            setPriceLists(currentLists);
          } catch {
            currentLists = [];
          }
        }

        let activePl = null;
        const targetPlId = forcedPlId || selectedPriceListId;
        if (targetPlId) {
          activePl = currentLists.find((p) => String(p.id) === String(targetPlId));
        }
        if (!activePl && currentLists.length > 0) {
          activePl =
            currentLists.find((p) => {
              const name = (p.name || p.priceListName || "").toLowerCase();
              return name.includes("point of sale") || name.includes("pos");
            }) ||
            currentLists.find((p) => {
              const type = (p.priceListType || p.price_list_type || "").toUpperCase();
              return type === "POS";
            }) ||
            currentLists.find((p) => p.isDefault || p.is_default) ||
            currentLists[0];
        }

        const activePlId = activePl ? activePl.id : null;
        const activePlName = activePl
          ? activePl.name || activePl.priceListName || "Point Of Sale Price List"
          : "";
        setSelectedPriceListId(activePlId);
        setSelectedPriceListName(activePlName);

        const plMap = activePlId ? await fetchPriceListItems(activePlId) : {};
        setPriceListItemsMap(plMap);

        let data = [];
        try {
          const res = await API.get("/Product");
          data = res.data || [];
        } catch {
          try {
            const res2 = await publicApi.get("/api/pos/self-order/catalog", {
              params: { storeId: urlStoreId },
            });
            data = res2.data?.products || [];
          } catch {
            data = [];
          }
        }
        const active = data.filter((p) => p.status === "Active" || p.product_active !== false);
        setRawProducts(active);

        const enriched = applyPriceListToProducts(active, plMap, activePlId, activePlName);
        setProducts(enriched);

        const cats = [
          "All",
          ...new Set(
            active.map(
              (p) =>
                (p.category_hierarchy ? p.category_hierarchy.split(">")[0].trim() : p.category) ||
                "Other"
            )
          ),
        ];
        setCategories(cats);
      } catch {
        toast("Failed to load products", "warning");
        setProducts([]);
      } finally {
        setProdsLoading(false);
      }
    },
    [priceLists, selectedPriceListId, applyPriceListToProducts, urlStoreId]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  /* ─── Switch Active Price List ───────────────────────── */
  const handlePriceListChange = async (newPlId) => {
    const selected = priceLists.find((p) => String(p.id) === String(newPlId));
    const plName = selected ? selected.name || selected.priceListName : "";
    setSelectedPriceListId(newPlId);
    setSelectedPriceListName(plName);
    setProdsLoading(true);

    try {
      const plMap = await fetchPriceListItems(newPlId);
      setPriceListItemsMap(plMap);

      const prodsToEnrich = rawProducts.length > 0 ? rawProducts : products;
      const enriched = applyPriceListToProducts(prodsToEnrich, plMap, newPlId, plName);
      setProducts(enriched);

      // Update cart items with prices from new price list
      setCart((prev) =>
        prev.map((cItem) => {
          const updated = enriched.find((p) => p.id === cItem.id);
          if (updated) {
            return {
              ...cItem,
              price: updated.price,
              base_price: updated.base_price,
              mrp: updated.mrp,
              uom: updated.uom || cItem.uom,
            };
          }
          return cItem;
        })
      );

      toast(`Pricing updated from "${plName || 'Selected'}" Price List`, "info");
    } catch {
      toast("Failed to load selected price list", "error");
    } finally {
      setProdsLoading(false);
    }
  };

  /* ─── Fetch held count ───────────────────────────────── */
  const fetchHeldCount = useCallback(async () => {
    try {
      const res = await API.get("/pos/hold/count");
      setHeldCount(res.data?.held_count || 0);
    } catch (e) {
      void e;
    }
  }, []);
  useEffect(() => {
    fetchHeldCount();
  }, [fetchHeldCount]);

  /* ─── Load held sales ────────────────────────────────── */
  const loadHeldSales = useCallback(async () => {
    setHeldLoading(true);
    try {
      const res = await API.get("/pos/hold/active");
      setHeldSales(res.data || []);
    } catch {
      toast("Failed to load held sales", "warning");
    } finally {
      setHeldLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "hold") loadHeldSales();
  }, [tab, loadHeldSales]);

  /* ─── Load active shift ──────────────────────────────── */
  const loadActiveShift = useCallback(async () => {
    try {
      const res = await API.get(`/pos/shift/open?terminal=${terminal}`);
      if (res.status === 200 && res.data) setActiveShift(res.data);
      else setActiveShift(null);
    } catch {
      setActiveShift(null);
    }
  }, [terminal]);
  useEffect(() => {
    loadActiveShift();
  }, [loadActiveShift]);

  /* ─── Filtered products ──────────────────────────────── */
  const filteredProds = products.filter((p) => {
    const catLabel = p.category_hierarchy
      ? p.category_hierarchy.split(">")[0].trim()
      : p.category || "Other";
    const matchCat = catFilter === "All" || catLabel === catFilter;
    const s = prodSearch.toLowerCase().trim();
    const matchS =
      !s ||
      (p.product_name || p.productName)?.toLowerCase().includes(s) ||
      p.product_code?.toLowerCase().includes(s) ||
      p.sku?.toLowerCase().includes(s) ||
      p.barcode?.toLowerCase().includes(s);
    return matchCat && matchS;
  });

  /* ─── Cart operations ────────────────────────────────── */
  const addToCart = useCallback((product) => {
    const stock = product.stock_qty ?? product.quantity_in_hand ?? null;
    const key = product.id;
    let addedSuccessfully = false;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === key);
      const currentQty = existing ? existing.qty : 0;
      if (stock !== null && currentQty + 1 > stock) {
        toast(`Insufficient stock! Only ${stock} units available.`, "error");
        return prev;
      }
      addedSuccessfully = true;
      if (existing) {
        return prev.map((i) => (i.id === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          ...product,
          price: parseFloat(product.price) || 0,
          qty: 1,
        },
      ];
    });

    if (addedSuccessfully) {
      toast(`${product.product_name || product.productName} added to cart`, "success");
    }
  }, []);

  const qtyChange = (key, delta) => {
    setCart((prev) => {
      const item = prev.find((i) => i.id === key);
      if (!item) return prev;
      if (delta > 0) {
        const stock = item.stock_qty ?? item.quantity_in_hand ?? null;
        if (stock !== null && item.qty + 1 > stock) {
          toast(`Maximum available stock reached (${stock})`, "warning");
          return prev;
        }
      }
      return prev
        .map((i) => (i.id === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0);
    });
  };

  const removeFromCart = (key) => setCart((prev) => prev.filter((i) => i.id !== key));

  /* ─── Barcode scan ───────────────────────────────────── */
  const handleBarcodeSubmit = useCallback(
    (barcode) => {
      const t = barcode.trim();
      if (!t) return;
      const match = products.find(
        (p) =>
          p.barcode?.toLowerCase() === t.toLowerCase() ||
          p.product_code?.toLowerCase() === t.toLowerCase() ||
          p.sku?.toLowerCase() === t.toLowerCase() ||
          p.product_name?.toLowerCase() === t.toLowerCase()
      );
      if (match) {
        addToCart(match);
        setBarcodeInput("");
        setScannerOpen(false);
        setProdSearch("");
      } else {
        setProdSearch(t);
        setScannerOpen(false);
        setBarcodeInput("");
        toast(`No exact match for "${t}". Filtered product list.`, "warning");
      }
    },
    [products, addToCart]
  );

  useEffect(() => {
    if (scannerOpen) setTimeout(() => barcodeRef.current?.focus(), 100);
  }, [scannerOpen]);

  // Global barcode listener
  useEffect(() => {
    if (tab !== "pos") return;
    let buffer = "";
    let lastKey = Date.now();
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const n = Date.now();
      if (n - lastKey > 100) buffer = "";
      lastKey = n;
      if (e.key === "Enter") {
        if (buffer.length > 2) handleBarcodeSubmit(buffer);
        buffer = "";
      } else if (e.key.length === 1) {
        buffer += e.key;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, handleBarcodeSubmit]);

  /* ─── Customer Lookup ────────────────────────────────── */
  const lookupCustomer = async () => {
    if (!customerPhone || customerPhone.length < 10) {
      toast("Enter a valid 10-digit phone number", "error");
      return;
    }
    setCustomerLookupLoading(true);
    try {
      const res = await API.get(`/Customer?phone=${customerPhone}`);
      const customers = res.data || [];
      const c = Array.isArray(customers) ? customers[0] : customers;
      if (c) {
        setCustomerName(c.customer_name || c.name || "");
        setLoyaltyId(c.loyalty_id || "");
        setLoyaltyTier(c.current_tier || c.loyalty_tier || "");
        setLoyaltyBalance(c.points_balance || 0);
        toast(`Customer identified: ${c.customer_name || c.name}`, "success");
      } else {
        toast("No customer record found with this phone", "warning");
      }
    } catch {
      toast("Customer lookup failed", "warning");
    } finally {
      setCustomerLookupLoading(false);
    }
  };

  /* ─── Totals Calculations ─────────────────────────────── */
  const subTotal = cart.reduce((s, i) => s + (parseFloat(i.price) || 0) * i.qty, 0);
  const taxTotal = cart.reduce((s, i) => {
    const taxRate = parseFloat(i.tax_rate) || parseFloat(i.tax) || 0;
    return s + ((parseFloat(i.price) || 0) * i.qty * taxRate) / 100;
  }, 0);
  const redeemValue = Math.min(loyaltyRedeem, loyaltyBalance) / 10;
  const discountTotal = Number(billDiscount) + couponDiscount + redeemValue;
  const grandTotal = Math.max(0, subTotal + taxTotal - discountTotal);
  const change = Math.max(0, Number(amtTendered) - grandTotal);
  const loyaltyEarned = Math.floor(grandTotal / 100);

  // Split payment totals
  const splitTotal =
    (Number(splitCash) || 0) +
    (Number(splitCard) || 0) +
    (Number(splitUPI) || 0) +
    (Number(splitWallet) || 0);
  const splitRemaining = grandTotal - splitTotal;

  /* ─── Coupon Application ──────────────────────────────── */
  const applyCoupon = async () => {
    const COUPONS = { SAVE10: 0.1, SAVE20: 0.2, FLAT100: null, BACK30: 0.3 };
    const key = coupon.toUpperCase();
    if (COUPONS[key] !== undefined) {
      const disc = key === "FLAT100" ? 100 : Math.round(subTotal * COUPONS[key]);
      setCouponDiscount(disc);
      setCouponApplied(true);
      toast(`Coupon applied! Saved ${formatINR(disc)}`);
    } else {
      try {
        const res = await API.get(`/OfferCoupon?code=${coupon}`);
        const coupons = res.data || [];
        const found = Array.isArray(coupons)
          ? coupons.find((c) => c.code?.toUpperCase() === coupon.toUpperCase())
          : null;
        if (found) {
          const disc =
            found.discount_type === "percent"
              ? Math.round((subTotal * found.discount_value) / 100)
              : found.discount_value || 0;
          setCouponDiscount(disc);
          setCouponApplied(true);
          toast(`Coupon applied! Saved ${formatINR(disc)}`);
        } else {
          toast("Invalid coupon code", "error");
        }
      } catch {
        toast("Invalid coupon code", "error");
      }
    }
  };

  /* ─── Clear cart ─────────────────────────────────────── */
  const clearCart = () => {
    setCart([]);
    setCoupon("");
    setCouponDiscount(0);
    setCouponApplied(false);
    setBillDiscount(0);
    setCustomerName("");
    setCustomerPhone("");
    setLoyaltyId("");
    setLoyaltyTier("");
    setLoyaltyBalance(0);
    setLoyaltyRedeem(0);
    setAmtTendered("");
    setSplitCash("");
    setSplitCard("");
    setSplitUPI("");
    setSplitWallet("");
    try {
      sessionStorage.removeItem("pos_terminal_cart");
      sessionStorage.removeItem("pos_customer_name");
      sessionStorage.removeItem("pos_customer_phone");
      sessionStorage.removeItem("pos_customer_loyalty_id");
      sessionStorage.removeItem("pos_customer_loyalty_tier");
      sessionStorage.removeItem("pos_customer_loyalty_bal");
      sessionStorage.removeItem("pos_terminal_coupon");
      sessionStorage.removeItem("pos_terminal_coupon_disc");
      sessionStorage.removeItem("pos_terminal_coupon_applied");
      sessionStorage.removeItem("pos_terminal_bill_disc");
    } catch (e) {
      void e;
    }
  };

  /* ─── Hold Sale ──────────────────────────────────────── */
  const holdSale = async () => {
    if (cart.length === 0) {
      toast("Cart is empty", "error");
      return;
    }
    const payload = {
      pos_terminal_id: terminal,
      cashier_name: cashier,
      shift,
      customer_name: customerName,
      customer_phone: customerPhone,
      loyalty_id: loyaltyId,
      items_json: JSON.stringify(
        cart.map((i) => ({
          product_id: i.id,
          sku: i.product_code || i.sku || "",
          name: i.product_name || i.productName || "Item",
          qty: i.qty,
          unit_price: parseFloat(i.price) || 0,
          tax_rate: parseFloat(i.tax_rate) || 0,
          barcode: i.barcode || "",
          line_total: (parseFloat(i.price) || 0) * i.qty,
        }))
      ),
      item_count: cart.reduce((s, i) => s + i.qty, 0),
      sub_total: subTotal,
      tax_amount: taxTotal,
      grand_total: grandTotal,
      coupon_code: couponApplied ? coupon : "",
      coupon_discount: couponDiscount,
      bill_discount: Number(billDiscount),
      status: "Held",
    };
    try {
      await API.post("/pos/hold", payload);
      toast("Sale successfully held!", "info");
      clearCart();
      setHeldCount((c) => c + 1);
    } catch {
      toast("Hold saved in local session", "warning");
      setHeldCount((c) => c + 1);
      clearCart();
    }
  };

  /* ─── Resume held sale ───────────────────────────────── */
  const resumeHeldSale = async (heldSale) => {
    try {
      const items = JSON.parse(heldSale.items_json || "[]");
      const restoredCart = items.map((i) => ({
        id: i.product_id,
        product_name: i.name,
        product_code: i.sku,
        price: i.unit_price,
        tax_rate: i.tax_rate,
        barcode: i.barcode,
        qty: i.qty,
      }));
      setCart(restoredCart);
      setCustomerName(heldSale.customer_name || "");
      setCustomerPhone(heldSale.customer_phone || "");
      setLoyaltyId(heldSale.loyalty_id || "");
      if (heldSale.coupon_code) {
        setCoupon(heldSale.coupon_code);
        setCouponDiscount(heldSale.coupon_discount || 0);
        setCouponApplied(true);
      }
      setBillDiscount(heldSale.bill_discount || 0);

      await API.put(`/pos/hold/${heldSale.id}/resume`);
      setHeldSales((prev) => prev.filter((h) => h.id !== heldSale.id));
      setHeldCount((c) => Math.max(0, c - 1));
      setTab("pos");
      toast(`Resumed order: ${heldSale.hold_ref}`, "success");
    } catch {
      toast("Failed to resume sale", "error");
    }
  };

  /* ─── Shift Management ───────────────────────────────── */
  const openShift = async () => {
    if (!openingCash) {
      toast("Enter opening cash float amount", "error");
      return;
    }
    try {
      const res = await API.post("/pos/shift/open", {
        pos_terminal_id: terminal,
        cashier_name: cashier,
        shift_name: shift,
        opening_cash: Number(openingCash),
      });
      setActiveShift(res.data);
      setShiftOpen(false);
      setOpeningCash("");
      toast("Register shift opened successfully!", "success");
    } catch {
      toast("Failed to open shift", "error");
    }
  };

  const closeShiftAction = async () => {
    if (!activeShift) return;
    if (!closingCash) {
      toast("Enter counted closing cash amount", "error");
      return;
    }
    try {
      const completed = history.filter((r) => r.status === "Completed");
      const totalSales = completed.reduce((s, r) => s + (r.grand_total || 0), 0);
      const res = await API.put(`/pos/shift/${activeShift.id}/close`, {
        closing_cash_actual: Number(closingCash),
        total_transactions: completed.length,
        total_sales: totalSales,
        total_returns: 0,
      });
      setShiftHistory((prev) => [res.data, ...prev]);
      setActiveShift(null);
      setShiftCloseOpen(false);
      setClosingCash("");
      toast("Shift successfully closed & balanced!", "success");
    } catch {
      toast("Failed to close shift", "error");
    }
  };

  /* ─── Return / Refund Process ────────────────────────── */
  const lookupBillForReturn = async () => {
    if (!returnBillRef) {
      toast("Enter original bill reference", "error");
      return;
    }
    setReturnLoading(true);
    try {
      const res = await API.get(`/pos/search?q=${returnBillRef}`);
      const bills = res.data || [];
      const bill = bills.find((b) => b.bill_ref === returnBillRef.toUpperCase());
      if (bill) {
        setReturnBillData(bill);
        const items = JSON.parse(bill.items_json || "[]");
        setReturnItems(items.map((i) => ({ ...i, return_qty: 0, selected: false })));
        toast("Original bill located!", "success");
      } else {
        toast("Bill not found in sales history", "error");
        setReturnBillData(null);
      }
    } catch {
      toast("Failed to search bills", "error");
    } finally {
      setReturnLoading(false);
    }
  };

  const processReturn = async () => {
    const selectedItems = returnItems.filter((i) => i.selected && i.return_qty > 0);
    if (selectedItems.length === 0) {
      toast("Select items to return", "error");
      return;
    }
    if (!returnReason) {
      toast("Select return reason", "error");
      return;
    }

    const refundAmt = selectedItems.reduce((s, i) => s + i.unit_price * i.return_qty, 0);
    const exTotal =
      returnType === "Exchange"
        ? exchangeItems.reduce((s, i) => s + i.unit_price * i.qty, 0)
        : 0;
    const exchangeDiff = exTotal - refundAmt;

    const payload = {
      original_bill_ref: returnBillRef.toUpperCase(),
      original_transaction_id: returnBillData?.id,
      return_type: returnType,
      refund_mode: refundMode,
      customer_name: returnBillData?.customer_name || "",
      customer_phone: returnBillData?.customer_phone || "",
      returned_items_json: JSON.stringify(
        selectedItems.map((i) => ({
          product_id: i.product_id,
          name: i.name,
          qty: i.return_qty,
          unit_price: i.unit_price,
          reason: returnReason,
        }))
      ),
      exchange_items_json: returnType === "Exchange" ? JSON.stringify(exchangeItems) : null,
      exchange_difference: returnType === "Exchange" ? exchangeDiff : null,
      return_sub_total: refundAmt,
      refund_amount: returnType === "Exchange" ? Math.max(0, refundAmt - exTotal) : refundAmt,
      reason: returnReason,
      cashier_name: cashier,
      status: "Completed",
    };

    try {
      await API.post("/pos/return", payload);
      toast(`${returnType} processed! Refund: ${formatINR(refundAmt)}`, "success");
      setReturnOpen(false);
      setReturnBillRef("");
      setReturnBillData(null);
      setReturnItems([]);
      setReturnReason("");
      setReturnType("Return");
      setRefundMode("Cash");
      setExchangeItems([]);
      loadReturnHistory();
    } catch {
      toast("Return processed in offline mode", "warning");
      setReturnOpen(false);
    }
  };

  /* ─── Thermal 80mm Receipt Print ─────────────────────── */
  const handlePrint = (bill) => {
    if (!bill) return;
    const items = (() => {
      try {
        return JSON.parse(bill.items_json || "[]");
      } catch {
        return [];
      }
    })();
    const splitInfo = (() => {
      try {
        return JSON.parse(bill.payment_split_json || "{}");
      } catch {
        return {};
      }
    })();
    const splitRows = Object.entries(splitInfo)
      .filter(([, v]) => v > 0)
      .map(
        ([k, v]) =>
          `<div class="row"><span class="muted">${k.charAt(0).toUpperCase() + k.slice(1)}</span><span>${formatINR(
            v
          )}</span></div>`
      )
      .join("");

    const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:'Courier New',monospace;font-size:12px;color:#111;background:#fff;padding:12px;max-width:320px;margin:auto;}
  .center{text-align:center;}
  .bold{font-weight:700;}
  .hr{border:none;border-top:1px dashed #aaa;margin:7px 0;}
  .row{display:flex;justify-content:space-between;margin:2px 0;}
  .big{font-size:15px;font-weight:800;}
  .green{color:#059669;}
  .muted{color:#6b7280;font-size:10.5px;}
  .logo{font-size:18px;font-weight:900;letter-spacing:1px;margin-bottom:2px;}
  table{width:100%;border-collapse:collapse;margin:4px 0;}
  th{text-align:left;font-size:10px;text-transform:uppercase;color:#6b7280;border-bottom:1px dashed #ccc;padding-bottom:3px;}
  td{padding:3px 0;font-size:11px;vertical-align:top;}
  td:last-child{text-align:right;}
  .loyalty-box{background:#fefce8;border:1px dashed #d97706;border-radius:4px;padding:4px 8px;margin:6px 0;text-align:center;font-size:11px;color:#92400e;}
  @media print{@page{margin:0;size:80mm auto;}body{padding:4px;}}
</style>
</head><body>
<div class="center">
  <div class="logo">🏪 BIZCORE POS TERMINAL</div>
  <div class="muted">${bill.store_name || "Main Retail Store"}</div>
  <div class="muted">${bill.pos_terminal_id || "TERM-01"} · ${bill.cashier_name || "Cashier"}</div>
</div>
<hr class="hr"/>
<div class="row"><span class="bold">${bill.bill_ref}</span><span class="muted">${new Date(bill.billed_at || Date.now()).toLocaleString("en-IN")}</span></div>
<div class="row"><span class="muted">Customer</span><span>${bill.customer_name || "Walk-in"}</span></div>
${bill.customer_phone ? `<div class="row"><span class="muted">Phone</span><span>${bill.customer_phone}</span></div>` : ""}
<hr class="hr"/>
<table><thead><tr><th style="width:45%">Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Total</th></tr></thead>
<tbody>${items.map((i) => `<tr><td>${i.name || "Item"}</td><td style="text-align:center">${i.qty}</td><td style="text-align:right">₹${Number(i.unit_price || 0).toLocaleString("en-IN")}</td><td style="text-align:right">₹${Number(i.line_total || i.unit_price * i.qty || 0).toLocaleString("en-IN")}</td></tr>`).join("")}</tbody></table>
<hr class="hr"/>
<div class="row"><span>Subtotal</span><span>₹${Number(bill.sub_total || 0).toLocaleString("en-IN")}</span></div>
${Number(bill.tax_amount) > 0 ? `<div class="row"><span>GST</span><span>₹${Number(bill.tax_amount).toLocaleString("en-IN")}</span></div>` : ""}
${Number(bill.bill_discount) > 0 ? `<div class="row"><span>Discount</span><span>-₹${Number(bill.bill_discount).toLocaleString("en-IN")}</span></div>` : ""}
${Number(bill.coupon_discount) > 0 ? `<div class="row"><span>Coupon (${bill.coupon_code})</span><span>-₹${Number(bill.coupon_discount).toLocaleString("en-IN")}</span></div>` : ""}
<hr class="hr"/>
<div class="row big"><span>GRAND TOTAL</span><span class="green">₹${Number(bill.grand_total || bill.grandTotal || 0).toLocaleString("en-IN")}</span></div>
${splitRows || `<div class="row"><span class="muted">Payment</span><span>${bill.payment_mode || payMode}</span></div>`}
${Number(bill.change_returned) > 0 ? `<div class="row"><span class="muted">Change</span><span>₹${Number(bill.change_returned).toLocaleString("en-IN")}</span></div>` : ""}
${Number(bill.loyalty_points_earned) > 0 ? `<div class="loyalty-box">⭐ +${bill.loyalty_points_earned} Loyalty Points Earned!</div>` : ""}
<hr class="hr"/>
<div class="center muted" style="margin-top:6px;">Thank you for shopping with us!</div>
<div class="center muted">Powered by BizCore Retail Suite</div>
</body></html>`;

    const w = window.open("", "_blank", "width=400,height=640");
    if (!w) {
      toast("Popup blocked! Please allow popups to print receipts.", "error");
      return;
    }
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  /* ─── Fetch KPI Metrics ───────────────────────────────── */
  const fetchTodayKpi = useCallback(async () => {
    try {
      const res = await API.get("/pos/kpi/today");
      const d = res.data || {};
      setKpis({
        total: d.today_count || 0,
        revenue: formatINR(d.today_revenue || 0),
        avgBill: d.today_avg ? formatINR(d.today_avg) : "₹0",
        todayCount: d.today_count || 0,
        todayRevenue: formatINR(d.today_revenue || 0),
        allTimeRev: formatINR(d.all_revenue || 0),
        allTimeCount: d.all_count || 0,
      });
    } catch (e) {
      void e;
    }
  }, []);
  useEffect(() => {
    fetchTodayKpi();
  }, [fetchTodayKpi]);

  /* ─── Cash movements for active shift ────────────────── */
  const loadCashMovements = useCallback(async (shiftId) => {
    if (!shiftId) return;
    try {
      const res = await API.get(`/pos/cash-movement/shift/${shiftId}`);
      setCashMovements(res.data || []);
    } catch {
      setCashMovements([]);
    }
  }, []);
  useEffect(() => {
    if (activeShift?.id) loadCashMovements(activeShift.id);
  }, [activeShift, loadCashMovements]);

  const submitCashMovement = async () => {
    if (!cashMoveAmount || Number(cashMoveAmount) <= 0) {
      toast("Enter a valid amount", "error");
      return;
    }
    if (!activeShift) {
      toast("No active shift found", "error");
      return;
    }
    const payload = {
      shift_id: activeShift.id,
      shift_ref: activeShift.shift_ref,
      pos_terminal_id: terminal,
      cashier_name: cashier,
      movement_type: cashMoveType,
      amount: Number(cashMoveAmount),
      reason: cashMoveReason || cashMoveType,
    };
    try {
      await API.post("/pos/cash-movement", payload);
      toast(
        `${cashMoveType === "CASH_IN" ? "Cash In" : "Cash Out"} of ${formatINR(
          Number(cashMoveAmount)
        )} recorded`,
        "success"
      );
      setCashMoveAmount("");
      setCashMoveReason("");
      setCashMoveOpen(false);
      loadCashMovements(activeShift.id);
    } catch {
      toast("Failed to record cash movement", "error");
    }
  };

  /* ─── Transaction History ────────────────────────────── */
  const loadHistory = useCallback(async () => {
    setHistLoading(true);
    try {
      const res = await API.get("/pos");
      const data = res.data || [];
      setHistory(data);

      const todayStr = new Date().toDateString();
      const completed = data.filter((r) => r.status === "Completed");
      const todayCompleted = completed.filter(
        (r) => r.billed_at && new Date(r.billed_at).toDateString() === todayStr
      );

      const allRev = completed.reduce((s, r) => s + (parseFloat(r.grand_total) || 0), 0);
      const todayRev = todayCompleted.reduce((s, r) => s + (parseFloat(r.grand_total) || 0), 0);

      setKpis({
        total: todayCompleted.length,
        revenue: formatINR(todayRev),
        avgBill: todayCompleted.length
          ? formatINR(Math.round(todayRev / todayCompleted.length))
          : "₹0",
        todayCount: todayCompleted.length,
        todayRevenue: formatINR(todayRev),
        allTimeRev: formatINR(allRev),
        allTimeCount: completed.length,
      });
    } catch {
      toast("Failed to load transactions", "warning");
      setHistory([]);
    } finally {
      setHistLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (tab === "history") loadHistory();
  }, [tab, loadHistory]);

  /* ─── Checkout Sale ──────────────────────────────────── */
  const checkout = async () => {
    if (cart.length === 0) {
      toast("Cart is empty", "error");
      return;
    }
    if (payMode === "Split" && splitRemaining > 0.5) {
      toast(`Split amount short by ${formatINR(splitRemaining)}`, "error");
      return;
    }
    setPaying(true);
    const billRef = genBillRef();
    const splitJson =
      payMode === "Split"
        ? JSON.stringify({
            cash: Number(splitCash) || 0,
            card: Number(splitCard) || 0,
            upi: Number(splitUPI) || 0,
            wallet: Number(splitWallet) || 0,
          })
        : JSON.stringify({ [payMode.toLowerCase()]: grandTotal });

    const payload = {
      bill_ref: billRef,
      pos_terminal_id: terminal,
      store_name: "Main Store",
      cashier_name: cashier,
      shift,
      customer_name: customerName || "Walk-in Customer",
      customer_phone: customerPhone,
      loyalty_id: loyaltyId,
      loyalty_tier: loyaltyTier,
      items_json: JSON.stringify(
        cart.map((i) => ({
          product_id: i.id,
          sku: i.product_code || i.sku || "",
          name: i.product_name || i.productName || "Item",
          qty: i.qty,
          unit_price: parseFloat(i.price) || 0,
          mrp: parseFloat(i.mrp) || 0,
          tax_rate: parseFloat(i.tax_rate) || 0,
          barcode: i.barcode || "",
          line_total: (parseFloat(i.price) || 0) * i.qty,
        }))
      ),
      item_count: cart.reduce((s, i) => s + i.qty, 0),
      sub_total: subTotal,
      item_discount: 0,
      bill_discount: Number(billDiscount),
      tax_amount: taxTotal,
      grand_total: grandTotal,
      amount_tendered: payMode === "Cash" ? Number(amtTendered) || grandTotal : grandTotal,
      change_returned: payMode === "Cash" ? change : 0,
      payment_split_json: splitJson,
      payment_status: "Paid",
      payment_mode: payMode,
      coupon_code: couponApplied ? coupon : "",
      coupon_discount: couponDiscount,
      loyalty_points_earned: loyaltyEarned,
      loyalty_points_redeemed: loyaltyRedeem,
      loyalty_redemption_value: redeemValue,
      notes: selectedPriceListName ? `Price List: ${selectedPriceListName}` : "",
      transaction_type: "Sale",
      status: "Completed",
      billed_at: new Date().toISOString(),
    };

    try {
      await API.post("/pos", payload);
      setSuccessBill({
        ...payload,
        grandTotal,
        loyaltyEarned,
        change,
        grand_total: grandTotal,
        sub_total: subTotal,
        tax_amount: taxTotal,
      });
      toast("Sale completed successfully!");
      clearCart();
      setMobileCartOpen(false);
      loadHistory();
    } catch {
      setSuccessBill({
        ...payload,
        grandTotal,
        loyaltyEarned,
        change,
        grand_total: grandTotal,
        sub_total: subTotal,
        tax_amount: taxTotal,
      });
      toast("Bill saved in offline mode", "warning");
      clearCart();
      setMobileCartOpen(false);
    } finally {
      setPaying(false);
    }
  };

  /* ─── Self-Order Submit (Customer Kiosk Mode) ────────── */
  const handleSelfOrderSubmit = async (paymentMode = "Counter", isPaid = false) => {
    if (cart.length === 0) {
      toast("Cart is empty", "error");
      return;
    }
    setPaying(true);
    const payload = {
      store_id: urlStoreId,
      store_name: "SureStore",
      customer_name: customerName || "Guest Customer",
      customer_phone: customerPhone || "",
      table: urlTable || "",
      payment_mode: paymentMode,
      is_paid: isPaid,
      coupon_code: couponApplied ? coupon : "",
      items_json: JSON.stringify(
        cart.map((i) => ({
          product_id: i.id,
          sku: i.product_code || i.sku || "",
          name: i.product_name || i.productName || "Item",
          qty: i.qty,
          unit_price: parseFloat(i.price) || 0,
          mrp: parseFloat(i.mrp) || 0,
          tax_rate: parseFloat(i.tax_rate) || 0,
          barcode: i.barcode || "",
          line_total: (parseFloat(i.price) || 0) * i.qty,
        }))
      ),
      item_count: cart.reduce((s, i) => s + i.qty, 0),
      sub_total: subTotal,
      tax_amount: taxTotal,
      grand_total: grandTotal,
      notes: (urlRef ? `Referral: ${urlRef}` : "") + (urlUnbilled ? " | Unbilled/Pay-at-Counter" : ""),
    };

    try {
      let res;
      try {
        res = await publicApi.post("/api/pos/self-order/order", payload);
      } catch {
        res = await API.post("/pos", {
          ...payload,
          bill_ref: "SO-" + Date.now(),
          pos_terminal_id: "SELF-ORDER-QR",
          transaction_type: "SelfOrder",
          status: isPaid ? "Received" : "Unbilled",
          payment_status: isPaid ? "Paid" : "Pending",
          billed_at: new Date().toISOString(),
        });
      }
      const data = res?.data || {};
      const tokenInfo = {
        tokenNumber: data.tokenNumber || "TOKEN-" + Math.floor(100 + Math.random() * 900),
        billRef: data.billRef || "SO-" + Date.now(),
        customerName: customerName || "Guest",
        customerPhone: customerPhone,
        table: urlTable || "Takeaway",
        paymentMode,
        isPaid,
        items: [...cart],
        grandTotal,
        createdAt: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      };
      setTokenPassData(tokenInfo);
      setUpiQrOpen(false);
      clearCart();
      setMobileCartOpen(false);
      toast("Order submitted successfully! Token issued.", "success");
    } catch {
      const fallbackToken = {
        tokenNumber: "TOKEN-" + Math.floor(100 + Math.random() * 900),
        billRef: "SO-" + Date.now(),
        customerName: customerName || "Guest",
        customerPhone: customerPhone,
        table: urlTable || "Takeaway",
        paymentMode,
        isPaid,
        items: [...cart],
        grandTotal,
        createdAt: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      };
      setTokenPassData(fallbackToken);
      setUpiQrOpen(false);
      clearCart();
      setMobileCartOpen(false);
      toast("Order submitted! Present token at counter.", "success");
    } finally {
      setPaying(false);
    }
  };

  /* ─── Load Incoming Self-Orders (Cashier Mode) ───────── */
  const loadIncomingOrders = useCallback(async () => {
    setIncomingLoading(true);
    try {
      const res = await API.get("/pos");
      const list = res.data || [];
      const orders = list.filter(
        (r) =>
          r.pos_terminal_id === "SELF-ORDER-QR" ||
          r.transaction_type === "SelfOrder" ||
          (r.notes && (r.notes.includes("Token:") || r.notes.includes("Table:")))
      );
      setIncomingOrders(orders);
    } catch {
      setIncomingOrders([]);
    } finally {
      setIncomingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSelfOrder) {
      loadIncomingOrders();
      const interval = setInterval(loadIncomingOrders, 12000);
      return () => clearInterval(interval);
    }
  }, [isSelfOrder, loadIncomingOrders]);

  const handleUpdateOrderStatus = async (order, newStatus, paymentStatus = "Paid") => {
    try {
      await API.put(`/pos/${order.id}`, {
        ...order,
        status: newStatus,
        payment_status: paymentStatus,
      });
      toast(`Order ${order.bill_ref} marked as ${newStatus}`, "success");
      loadIncomingOrders();
      loadHistory();
    } catch {
      setIncomingOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: newStatus, payment_status: paymentStatus } : o))
      );
      toast(`Order status updated to ${newStatus}`, "info");
    }
  };

  /* ─── Load return history ────────────────────────────── */
  const loadReturnHistory = useCallback(async () => {
    setReturnHistLoading(true);
    try {
      const res = await API.get("/pos/return");
      setReturnHistory(res.data || []);
    } catch {
      setReturnHistory([]);
    } finally {
      setReturnHistLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "returns") loadReturnHistory();
  }, [tab, loadReturnHistory]);

  return (
    <Box
      sx={{
        backgroundColor: POS_THEME.colors.slate[100],
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* ══ HEADER SECTION ═══════════════════════════════════ */}
      <POSTerminalHeader
        terminal={terminal}
        setTerminal={setTerminal}
        cashier={cashier}
        setCashier={setCashier}
        shift={shift}
        setShift={setShift}
        priceLists={priceLists}
        selectedPriceListId={selectedPriceListId}
        onPriceListChange={handlePriceListChange}
        activeShift={activeShift}
        onOpenShift={() => setShiftOpen(true)}
        onCloseShift={() => setShiftCloseOpen(true)}
        onCashMovement={(type) => {
          setCashMoveType(type);
          setCashMoveOpen(true);
        }}
        onNavigateAppMaster={() => navigate("/pos/app-master")}
        currentTime={now}
        isSelfOrder={isSelfOrder}
        urlStoreId={urlStoreId}
        urlTable={urlTable}
        urlRef={urlRef}
        urlUnbilled={urlUnbilled}
      />

      {/* ══ SALES SUMMARY CARDS ═════════════════════════════ */}
      <POSSummaryCards
        kpis={kpis}
        cartCount={cart.reduce((s, i) => s + i.qty, 0)}
        productsCount={products.length}
        heldCount={heldCount}
        loyaltyBalance={loyaltyBalance}
        incomingOrdersCount={incomingOrders.length}
        selectedPriceListName={selectedPriceListName}
        isSelfOrder={isSelfOrder}
        urlTable={urlTable}
        urlUnbilled={urlUnbilled}
      />

      {/* ══ POS NAVIGATION & ACTIONS ════════════════════════ */}
      <POSNavigation
        tab={tab}
        setTab={setTab}
        cartCount={cart.reduce((s, i) => s + i.qty, 0)}
        incomingOrdersCount={incomingOrders.length}
        heldCount={heldCount}
        onOpenReturn={() => setReturnOpen(true)}
        onOpenScanner={() => setScannerOpen(true)}
        onRefresh={() => fetchProducts()}
        isSelfOrder={isSelfOrder}
      />

      {/* ══ POS MAIN WORKSPACE ══════════════════════════════ */}
      {tab === "pos" && (
        <Box sx={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>
          {/* Left Discovery Pane */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              p: { xs: 1.5, sm: 2.5 },
              overflowY: "auto",
              minWidth: 0,
              gap: 1.5,
            }}
          >
            {/* Search Bar + Controls */}
            <ProductSearch
              search={prodSearch}
              setSearch={setProdSearch}
              gridView={gridView}
              setGridView={setGridView}
              onOpenScanner={() => setScannerOpen(true)}
            />

            {/* Category Filter Pills */}
            <ProductCategoryFilter
              categories={categories}
              selectedCategory={catFilter}
              onSelectCategory={setCatFilter}
            />

            {/* Product Catalog Grid / List */}
            <ProductGrid
              products={filteredProds}
              loading={prodsLoading}
              gridView={gridView}
              cart={cart}
              onAdd={addToCart}
              searchQuery={prodSearch}
              onClearSearch={() => setProdSearch("")}
            />
          </Box>

          {/* Right Shopping Cart Panel (Desktop) */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              height: "100%",
            }}
          >
            <CartPanel
              cart={cart}
              onQtyChange={qtyChange}
              onRemoveItem={removeFromCart}
              onClearCart={clearCart}
              onHoldSale={holdSale}
              customerPhone={customerPhone}
              setCustomerPhone={setCustomerPhone}
              customerName={customerName}
              setCustomerName={setCustomerName}
              loyaltyTier={loyaltyTier}
              setLoyaltyTier={setLoyaltyTier}
              loyaltyBalance={loyaltyBalance}
              loyaltyRedeem={loyaltyRedeem}
              setLoyaltyRedeem={setLoyaltyRedeem}
              onLookupCustomer={lookupCustomer}
              lookupLoading={customerLookupLoading}
              coupon={coupon}
              setCoupon={setCoupon}
              couponApplied={couponApplied}
              couponDiscount={couponDiscount}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={() => {
                setCouponApplied(false);
                setCouponDiscount(0);
                setCoupon("");
              }}
              billDiscount={billDiscount}
              setBillDiscount={setBillDiscount}
              subTotal={subTotal}
              taxTotal={taxTotal}
              discountTotal={discountTotal}
              grandTotal={grandTotal}
              change={change}
              loyaltyEarned={loyaltyEarned}
              payMode={payMode}
              setPayMode={setPayMode}
              amtTendered={amtTendered}
              setAmtTendered={setAmtTendered}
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
              onShowUpiQr={() => setUpiQrOpen(true)}
              onCheckout={checkout}
              paying={paying}
              isSelfOrder={isSelfOrder}
              onSelfOrderSubmit={handleSelfOrderSubmit}
              urlTable={urlTable}
            />
          </Box>

          {/* Floating Mobile Cart Trigger button */}
          <Box
            sx={{
              display: { xs: "block", md: "none" },
              position: "fixed",
              bottom: 24,
              right: 24,
              zIndex: 1000,
            }}
          >
            <Fab
              color="primary"
              variant="extended"
              onClick={() => setMobileCartOpen(true)}
              sx={{
                background: POS_THEME.colors.primaryG,
                fontWeight: 800,
                boxShadow: "0 8px 24px rgba(79, 70, 229, 0.4)",
              }}
            >
              <Badge
                badgeContent={cart.reduce((s, i) => s + i.qty, 0)}
                color="error"
                sx={{ mr: 1.5 }}
              >
                <ShoppingCart size={18} />
              </Badge>
              View Cart · {formatINR(grandTotal)}
            </Fab>
          </Box>

          {/* Mobile Cart Drawer */}
          <Drawer
            anchor="right"
            open={mobileCartOpen}
            onClose={() => setMobileCartOpen(false)}
            PaperProps={{
              sx: {
                width: { xs: "90vw", sm: 420 },
                maxWidth: "100%",
              },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "flex-end", p: 1, backgroundColor: POS_THEME.colors.slate[100] }}>
              <IconButton size="small" onClick={() => setMobileCartOpen(false)}>
                <X size={18} />
              </IconButton>
            </Box>
            <CartPanel
              cart={cart}
              onQtyChange={qtyChange}
              onRemoveItem={removeFromCart}
              onClearCart={clearCart}
              onHoldSale={holdSale}
              customerPhone={customerPhone}
              setCustomerPhone={setCustomerPhone}
              customerName={customerName}
              setCustomerName={setCustomerName}
              loyaltyTier={loyaltyTier}
              setLoyaltyTier={setLoyaltyTier}
              loyaltyBalance={loyaltyBalance}
              loyaltyRedeem={loyaltyRedeem}
              setLoyaltyRedeem={setLoyaltyRedeem}
              onLookupCustomer={lookupCustomer}
              lookupLoading={customerLookupLoading}
              coupon={coupon}
              setCoupon={setCoupon}
              couponApplied={couponApplied}
              couponDiscount={couponDiscount}
              onApplyCoupon={applyCoupon}
              onRemoveCoupon={() => {
                setCouponApplied(false);
                setCouponDiscount(0);
                setCoupon("");
              }}
              billDiscount={billDiscount}
              setBillDiscount={setBillDiscount}
              subTotal={subTotal}
              taxTotal={taxTotal}
              discountTotal={discountTotal}
              grandTotal={grandTotal}
              change={change}
              loyaltyEarned={loyaltyEarned}
              payMode={payMode}
              setPayMode={setPayMode}
              amtTendered={amtTendered}
              setAmtTendered={setAmtTendered}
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
              onShowUpiQr={() => setUpiQrOpen(true)}
              onCheckout={checkout}
              paying={paying}
              isSelfOrder={isSelfOrder}
              onSelfOrderSubmit={handleSelfOrderSubmit}
              urlTable={urlTable}
            />
          </Drawer>
        </Box>
      )}

      {/* ══ OTHER POS SUBVIEWS ═══════════════════════════════ */}
      {tab === "selfOrders" && (
        <SelfOrdersQueueView
          orders={incomingOrders}
          loading={incomingLoading}
          onRefresh={loadIncomingOrders}
          onUpdateStatus={handleUpdateOrderStatus}
          onPrint={handlePrint}
        />
      )}

      {tab === "history" && (
        <TransactionHistoryView
          history={history}
          loading={histLoading}
          onRefresh={loadHistory}
          onPrint={handlePrint}
          onStartReturn={(ref) => {
            setReturnBillRef(ref);
            setReturnOpen(true);
          }}
        />
      )}

      {tab === "hold" && (
        <HeldBillsView
          heldSales={heldSales}
          loading={heldLoading}
          onRefresh={loadHeldSales}
          onResume={resumeHeldSale}
        />
      )}

      {tab === "returns" && (
        <ReturnHistoryView
          returns={returnHistory}
          loading={returnHistLoading}
          onRefresh={loadReturnHistory}
          onOpenNewReturn={() => setReturnOpen(true)}
        />
      )}

      {tab === "reports" && (
        <ShiftReportsView
          activeShift={activeShift}
          shiftHistory={shiftHistory}
          kpis={kpis}
        />
      )}

      {/* ══ DIALOGS & OVERLAYS ═══════════════════════════════ */}
      <PaymentDialog
        bill={successBill}
        onClose={() => setSuccessBill(null)}
        onPrint={handlePrint}
        payMode={payMode}
      />

      <BarcodeScannerDialog
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        barcodeInput={barcodeInput}
        setBarcodeInput={setBarcodeInput}
        onSubmit={handleBarcodeSubmit}
        inputRef={barcodeRef}
      />

      <OpenShiftDialog
        open={shiftOpen}
        onClose={() => setShiftOpen(false)}
        terminal={terminal}
        cashier={cashier}
        shift={shift}
        openingCash={openingCash}
        setOpeningCash={setOpeningCash}
        onSubmit={openShift}
      />

      <CloseShiftDialog
        open={shiftCloseOpen}
        onClose={() => setShiftCloseOpen(false)}
        activeShift={activeShift}
        closingCash={closingCash}
        setClosingCash={setClosingCash}
        totalBills={history.filter((r) => r.status === "Completed").length}
        totalRevenue={history
          .filter((r) => r.status === "Completed")
          .reduce((s, r) => s + (r.grand_total || 0), 0)}
        onSubmit={closeShiftAction}
      />

      <CashMovementDialog
        open={cashMoveOpen}
        onClose={() => setCashMoveOpen(false)}
        cashMoveType={cashMoveType}
        setCashMoveType={setCashMoveType}
        cashMoveAmount={cashMoveAmount}
        setCashMoveAmount={setCashMoveAmount}
        cashMoveReason={cashMoveReason}
        setCashMoveReason={setCashMoveReason}
        cashMovements={cashMovements}
        onSubmit={submitCashMovement}
      />

      <ReturnRefundDialog
        open={returnOpen}
        onClose={() => setReturnOpen(false)}
        returnType={returnType}
        setReturnType={setReturnType}
        returnBillRef={returnBillRef}
        setReturnBillRef={setReturnBillRef}
        onLookupBill={lookupBillForReturn}
        returnLoading={returnLoading}
        returnBillData={returnBillData}
        returnItems={returnItems}
        setReturnItems={setReturnItems}
        returnReason={returnReason}
        setReturnReason={setReturnReason}
        refundMode={refundMode}
        setRefundMode={setRefundMode}
        exchangeItems={exchangeItems}
        setExchangeItems={setExchangeItems}
        products={products}
        onProcessReturn={processReturn}
      />

      <UpiQrDialog
        open={upiQrOpen}
        onClose={() => setUpiQrOpen(false)}
        grandTotal={grandTotal}
        upiId={upiId}
        setUpiId={setUpiId}
        customerName={customerName}
        isSelfOrder={isSelfOrder}
        onSelfOrderSubmit={handleSelfOrderSubmit}
        paying={paying}
      />

      <SelfOrderPassDialog
        tokenPassData={tokenPassData}
        onClose={() => setTokenPassData(null)}
      />

      {/* Floating Toast Notification */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3200}
        onClose={() => setSnack((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snack.sev}
          onClose={() => setSnack((p) => ({ ...p, open: false }))}
          sx={{
            borderRadius: POS_THEME.radius.sm,
            fontWeight: 700,
            fontSize: 13,
            boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
          }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
