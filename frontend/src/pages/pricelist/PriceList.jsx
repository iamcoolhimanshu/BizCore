import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Box, Typography, Paper, Button, TextField, IconButton,
  Divider, Chip, Dialog, DialogContent, Snackbar, Alert,
  InputAdornment, CircularProgress, Table,
  TableHead, TableBody, TableRow, TableCell, TableContainer,
  Select, MenuItem, FormControl, InputLabel, Switch, FormControlLabel, Autocomplete,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PriceCheckIcon from "@mui/icons-material/PriceCheck";
import DiscountIcon from "@mui/icons-material/Discount";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InventoryIcon from "@mui/icons-material/Inventory";
import RuleIcon from "@mui/icons-material/Rule";
import RedeemIcon from "@mui/icons-material/Redeem";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import CalculateIcon from "@mui/icons-material/Calculate";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
import API from "../../api/api";
import { getDropdownOptions } from "../../data/dropdownService";

const C = {
  bg: "#f4f6f9",
  surface: "#ffffff",
  surfaceL: "#f8f9fb",
  accent: "#4f46e5",
  accentG: "linear-gradient(135deg,#4f46e5,#7c3aed)",
  accentLight: "#ede9fe",
  green: "#059669",
  greenLight: "#d1fae5",
  red: "#dc2626",
  redLight: "#fee2e2",
  yellow: "#d97706",
  yellowLight: "#fef3c7",
  blue: "#2563eb",
  blueLight: "#dbeafe",
  text: "#111827",
  textSec: "#374151",
  muted: "#6b7280",
  mutedLight: "#9ca3af",
  border: "#e5e7eb",
  radius: "14px",
  radiusSm: "10px",
};

const HEADER_GRAD = "linear-gradient(135deg, #3b4fd8 0%, #5b3fc8 50%, #7c2dd4 100%)";

const DISCOUNT_TYPES = ["PERCENTAGE", "FIXED"];
const SCHEME_TYPES = ["BUY_GET_FREE", "FLAT_DISCOUNT", "SPECIAL_PRICE"];
const CURRENCIES_FALLBACK = ["INR", "USD", "EUR", "GBP"];

/* ── Pricing Engine constants ─────────────────────────── */
const CALC_TYPES = ["PERCENTAGE", "FIXED_AMOUNT", "PER_UNIT"];
const ADV_SCHEME_TYPES = ["QTY_DISCOUNT", "VALUE_DISCOUNT", "BUY_X_GET_Y", "ORDER_DISCOUNT", "FREE_GOOD"];
const SLAB_BASIS = ["QUANTITY", "VALUE"];

const inputSx = {
  "& .MuiOutlinedInput-root": {
    background: "#fff",
    borderRadius: "9px",
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: C.accent },
    "&.Mui-focused fieldset": { borderColor: C.accent },
  },
  "& input, & textarea": { color: C.text, fontSize: 13 },
  "& .MuiInputLabel-root": { fontSize: 13 },
  "& .MuiInputLabel-root.Mui-focused": { color: C.accent },
};

const StatCard = ({ label, value, icon: Icon, color }) => (
  <Paper elevation={0} sx={{
    background: C.surface, borderRadius: C.radiusSm,
    p: 2, border: `1px solid ${C.border}`,
    display: "flex", alignItems: "center", gap: 1.5, flex: 1, minWidth: 140,
  }}>
    <Box sx={{
      width: 40, height: 40, borderRadius: "10px",
      background: color + "18",
      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      <Icon sx={{ color, fontSize: 20 }} />
    </Box>
    <Box>
      <Typography fontSize={20} fontWeight={800} color={C.text} lineHeight={1}>{value}</Typography>
      <Typography fontSize={10.5} color={C.muted} textTransform="uppercase" letterSpacing="0.06em" mt={0.3}>{label}</Typography>
    </Box>
  </Paper>
);

const StatusChip = ({ active }) => (
  <Chip size="small"
    icon={active
      ? <CheckCircleIcon sx={{ fontSize: "13px !important", color: `${C.green} !important` }} />
      : <CancelIcon sx={{ fontSize: "13px !important", color: `${C.red} !important` }} />}
    label={active ? "Active" : "Inactive"}
    sx={{
      background: active ? C.greenLight : C.redLight,
      color: active ? C.green : C.red,
      fontWeight: 700, fontSize: 10.5,
      border: `1px solid ${active ? C.green : C.red}33`,
    }} />
);

const TabPanel = ({ value, index, children }) =>
  value === index ? <Box sx={{ pt: 2.5 }}>{children}</Box> : null;

const DialogHeader = ({ title, subtitle, icon: Icon, onClose }) => (
  <Box sx={{
    background: HEADER_GRAD,
    px: 3, py: 2.2,
    display: "flex", alignItems: "center", justifyContent: "space-between",
  }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Box sx={{
        width: 36, height: 36, borderRadius: "9px",
        background: "rgba(255,255,255,0.18)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon sx={{ color: "#fff", fontSize: 19 }} />
      </Box>
      <Box>
        <Typography fontWeight={700} fontSize={15} color="#fff">{title}</Typography>
        {subtitle && <Typography fontSize={11} color="rgba(255,255,255,0.72)">{subtitle}</Typography>}
      </Box>
    </Box>
    <IconButton onClick={onClose} size="small"
      sx={{ color: "rgba(255,255,255,0.8)", "&:hover": { background: "rgba(255,255,255,0.15)" } }}>
      <CloseIcon sx={{ fontSize: 18 }} />
    </IconButton>
  </Box>
);

const thSx = {
  color: C.muted, fontWeight: 700, fontSize: 11,
  textTransform: "uppercase", letterSpacing: "0.05em",
  borderBottom: `1px solid ${C.border}`,
  background: C.surfaceL, py: 1.3,
};
const tdSx = { color: C.text, fontSize: 13, borderBottom: `1px solid ${C.border}`, py: 1.2 };

export default function PriceList() {
  const CURRENCY_OPTIONS = getDropdownOptions("CURRENCY").length > 0
    ? getDropdownOptions("CURRENCY")
    : CURRENCIES_FALLBACK.map(c => ({ label: c, value: c, code: c }));

  const [activeTab, setActiveTab] = useState(0);
  const [snack, setSnack] = useState({ open: false, msg: "", sev: "success" });
  const toast = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  const [deleteDialog, setDeleteDialog] = useState({ open: false, title: "", message: "", onConfirm: null });
  const confirmDelete = (title, message, onConfirm) =>
    setDeleteDialog({ open: true, title, message, onConfirm });

  /* ── Price Lists ─────────────────────────────────────── */
  const [priceLists, setPriceLists] = useState([]);
  const [plLoading, setPlLoading] = useState(true);
  const [plSearch, setPlSearch] = useState("");
  const [plDialog, setPlDialog] = useState(false);
  const [plEdit, setPlEdit] = useState(null);
  const [plSaving, setPlSaving] = useState(false);
  const emptyPL = { name: "", description: "", currency: "INR", price_list_type: "CUSTOMER", is_active: true, is_default: false, valid_from: "", valid_to: "" };
  const [plForm, setPlForm] = useState(emptyPL);

  /* ── Price List Items ────────────────────────────────── */
  const [plItems, setPlItems] = useState([]);
  const [pliLoading, setPliLoading] = useState(false);
  const [pliDialog, setPliDialog] = useState(false);
  const [pliEdit, setPliEdit] = useState(null);
  const [pliSaving, setPliSaving] = useState(false);
  const [selectedPL, setSelectedPL] = useState(null);
  const [plUploading, setPlUploading] = useState(false);

  // ✅ SKU, product code, uom, and description in emptyPLI
  const emptyPLI = {
    price_list_id: "",
    product_id: "",
    product_name: "",
    product_code: "",
    sku_id: "",
    sku_code: "",
    uom: "PCS",
    description: "",
    base_price: "",
    cost_price: "",
    discount_type: "PERCENTAGE",
    discount_value: "0",
    final_price: "",
    min_quantity: 1,
    max_quantity: "",
  };
  const [pliForm, setPliForm] = useState(emptyPLI);

  /* ── Products & SKUs ─────────────────────────────────── */
  const [products, setProducts] = useState([]);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodSearch, setProdSearch] = useState("");
  const [prodDropOpen, setProdDropOpen] = useState(false);
  const [skuMasters, setSkuMasters] = useState([]);
  const [skuLoading, setSkuLoading] = useState(false);
  const dropRef = useRef(null);

  /* ── Fetch ───────────────────────────────────────────── */
  const fetchPriceLists = useCallback(async () => {
    setPlLoading(true);
    try { const r = await API.get("/api/price-lists"); setPriceLists(r.data || []); }
    catch { setPriceLists([]); } finally { setPlLoading(false); }
  }, []);

  const fetchPLItems = useCallback(async (plId) => {
    if (!plId) return;
    setPliLoading(true);
    try { const r = await API.get(`/api/price-lists/${plId}/items`); setPlItems(r.data || []); }
    catch { setPlItems([]); } finally { setPliLoading(false); }
  }, []);

  const fetchProducts = useCallback(async () => {
    setProdLoading(true);
    try { const r = await API.get("/Product"); setProducts(r.data || []); }
    catch { setProducts([]); } finally { setProdLoading(false); }
  }, []);

  const fetchSkuMasters = useCallback(async () => {
    setSkuLoading(true);
    try {
      const r = await API.get("/sku-master");
      const data = Array.isArray(r.data) ? r.data : r.data?.content || r.data?.data || [];
      setSkuMasters(data);
    } catch {
      try {
        const r2 = await API.get("/sku-master/getAll");
        const data2 = Array.isArray(r2.data) ? r2.data : r2.data?.content || r2.data?.data || [];
        setSkuMasters(data2);
      } catch {
        setSkuMasters([]);
      }
    } finally {
      setSkuLoading(false);
    }
  }, []);

  // Helper to find all SKUs belonging to a product
  const getProductSkus = useCallback((prodId, prodCode, prodName) => {
    if (!prodId && !prodCode && !prodName) return [];
    return (skuMasters || []).filter(s => {
      if (prodId && (String(s.productId) === String(prodId) || String(s.id) === String(prodId))) return true;
      if (prodCode && (s.itemCode === prodCode || s.skuCode === prodCode || s.code === prodCode)) return true;
      if (prodName && (s.itemName === prodName || s.productName === prodName || s.skuName === prodName)) return true;
      return false;
    });
  }, [skuMasters]);

  /* ── Tax Rules (Tax Engine) ──────────────────────────── */
  const [taxHeaders, setTaxHeaders] = useState([]);
  const [txLoading, setTxLoading] = useState(true);
  const [txDialog, setTxDialog] = useState(false);
  const [txEdit, setTxEdit] = useState(null);
  const [txSaving, setTxSaving] = useState(false);
  const emptyTX = { code: "", tax_rule_key: "", priority: 1, effective_from: "", effective_to: "", is_active: true };
  const [txForm, setTxForm] = useState(emptyTX);

  const [selectedTX, setSelectedTX] = useState(null);
  const [taxDetails, setTaxDetails] = useState([]);
  const [tdLoading, setTdLoading] = useState(false);
  const [tdDialog, setTdDialog] = useState(false);
  const [tdEdit, setTdEdit] = useState(null);
  const [tdSaving, setTdSaving] = useState(false);
  const emptyTD = { hsn_code: "", category_id: "", customer_group: "", origin_state: "", dest_state: "", gst_registration_type: "", tax_type: "GST", country_code: "IN", tax_rate: "", cgst_rate: "", sgst_rate: "", igst_rate: "", state_tax_rate: "", local_tax_rate: "", cess_rate: "", priority: 1, is_active: true };
  const [tdForm, setTdForm] = useState(emptyTD);

  // Tax Type → country + field-label config. When tax_type changes, the split-rate
  // fields (CGST/SGST/IGST etc.) relabel and re-map to that country's tax structure.
  const TAX_TYPES = [
    { value:"GST", label:"GST", country:"IN", countryLabel:"India" },
    { value:"VAT", label:"VAT", country:"GB", countryLabel:"UK / EU" },
    { value:"HST", label:"HST", country:"CA", countryLabel:"Canada" },
    { value:"SALES_TAX", label:"Sales Tax", country:"US", countryLabel:"United States" },
    { value:"CONSUMPTION_TAX", label:"Consumption Tax", country:"JP", countryLabel:"Japan" },
  ];
  const taxTypeConfig = (taxType) => {
    switch (taxType) {
      case "GST": return { splitFields:[
          { key:"cgst_rate", label:"CGST %" }, { key:"sgst_rate", label:"SGST %" }, { key:"igst_rate", label:"IGST %" },
        ], stateLabels:{ origin:"Origin State", dest:"Destination State" } };
      case "VAT": return { splitFields:[
          { key:"tax_rate", label:"VAT Rate %", isTotal:true },
        ], stateLabels:{ origin:"Origin Country/Region", dest:"Destination Country/Region" } };
      case "HST": return { splitFields:[
          { key:"tax_rate", label:"HST Rate %", isTotal:true },
        ], stateLabels:{ origin:"Origin Province", dest:"Destination Province" } };
      case "SALES_TAX": return { splitFields:[
          { key:"state_tax_rate", label:"State Tax %" }, { key:"local_tax_rate", label:"Local Tax %" },
        ], stateLabels:{ origin:"Origin State", dest:"Destination State" } };
      case "CONSUMPTION_TAX": return { splitFields:[
          { key:"tax_rate", label:"Consumption Tax %", isTotal:true },
        ], stateLabels:{ origin:"Origin Prefecture", dest:"Destination Prefecture" } };
      default: return { splitFields:[{ key:"tax_rate", label:"Tax Rate %", isTotal:true }], stateLabels:{ origin:"Origin", dest:"Destination" } };
    }
  };
  const onTaxTypeChange = (newType) => {
    const cfg = TAX_TYPES.find(t=>t.value===newType);
    setTdForm(p => ({ ...p, tax_type: newType, country_code: cfg?.country || p.country_code }));
  };

  const fetchTaxHeaders = useCallback(async () => {
    setTxLoading(true);
    try { const r = await API.get("/api/tax-engine/rule-headers"); setTaxHeaders(r.data || []); }
    catch { setTaxHeaders([]); } finally { setTxLoading(false); }
  }, []);
  const fetchTaxDetails = useCallback(async (headerId) => {
    if (!headerId) { setTaxDetails([]); return; }
    setTdLoading(true);
    try { const r = await API.get(`/api/tax-engine/rule-details/by-header/${headerId}`); setTaxDetails(r.data || []); }
    catch { setTaxDetails([]); } finally { setTdLoading(false); }
  }, []);
  const genTaxCode = () => `TAX-${Date.now().toString(36).toUpperCase()}`;
  const openNewTX = () => { setTxEdit(null); setTxForm({ ...emptyTX, code: genTaxCode() }); setTxDialog(true); };
  const openEditTX = (h) => {
    setTxEdit(h);
    setTxForm({ code: h.code || "", tax_rule_key: h.tax_rule_key || "", priority: h.priority ?? 1, effective_from: h.effective_from || "", effective_to: h.effective_to || "", is_active: h.is_active !== false });
    setTxDialog(true);
  };
  const saveTX = async () => {
    if (!txForm.effective_from) { toast("Effective From is required", "error"); return; }
    setTxSaving(true);
    try {
      const p = { ...txForm };
      if (!p.effective_to) delete p.effective_to;
      if (txEdit) await API.put(`/api/tax-engine/rule-headers/${txEdit.id}`, p);
      else await API.post("/api/tax-engine/rule-headers", p);
      toast(txEdit ? "Tax rule updated" : "Tax rule created");
      setTxDialog(false); fetchTaxHeaders();
    } catch { toast("Failed to save tax rule", "error"); } finally { setTxSaving(false); }
  };
  const deleteTX = (h) => confirmDelete("Delete Tax Rule", `Delete tax rule "${h.code || h.id}"?`,
    async () => { try { await API.delete(`/api/tax-engine/rule-headers/${h.id}`); toast("Tax rule deleted"); if (selectedTX?.id === h.id) { setSelectedTX(null); setTaxDetails([]); } fetchTaxHeaders(); } catch { toast("Failed to delete", "error"); } });

  const openNewTD = () => { if (!selectedTX) { toast("Select a tax rule first", "error"); return; } setTdEdit(null); setTdForm(emptyTD); setTdDialog(true); };
  const openEditTD = (d) => {
    setTdEdit(d);
    setTdForm({
      hsn_code: d.hsn_code || "", category_id: d.category_id ?? "", customer_group: d.customer_group || "",
      origin_state: d.origin_state || "", dest_state: d.dest_state || "", gst_registration_type: d.gst_registration_type || "",
      tax_type: d.tax_type || "GST", country_code: d.country_code || "IN",
      tax_rate: d.tax_rate ?? "", cgst_rate: d.cgst_rate ?? "", sgst_rate: d.sgst_rate ?? "", igst_rate: d.igst_rate ?? "",
      state_tax_rate: d.state_tax_rate ?? "", local_tax_rate: d.local_tax_rate ?? "",
      cess_rate: d.cess_rate ?? "", priority: d.priority ?? 1, is_active: d.is_active !== false,
    });
    setTdDialog(true);
  };
  const saveTD = async () => {
    setTdSaving(true);
    try {
      const p = { ...tdForm, tax_rule_header_id: selectedTX.id };
      if (!p.category_id) delete p.category_id;
      if (tdEdit) await API.put(`/api/tax-engine/rule-details/${tdEdit.id}`, p);
      else await API.post("/api/tax-engine/rule-details", p);
      toast(tdEdit ? "Tax slab updated" : "Tax slab added");
      setTdDialog(false); fetchTaxDetails(selectedTX.id);
    } catch { toast("Failed to save tax slab", "error"); } finally { setTdSaving(false); }
  };
  const deleteTD = (d) => confirmDelete("Delete Tax Slab", `Remove this tax rule detail row?`,
    async () => { try { await API.delete(`/api/tax-engine/rule-details/${d.id}`); toast("Tax slab removed"); fetchTaxDetails(selectedTX?.id); } catch { toast("Failed to delete", "error"); } });

  /* ── Price Calculator ────────────────────────────────── */
  const [calcCustomerId, setCalcCustomerId] = useState("");
  const [calcLines, setCalcLines] = useState([{ line_id: 1, product_id: "", quantity: "", base_price: "" }]);
  const [calcResult, setCalcResult] = useState(null);
  const [calcRunning, setCalcRunning] = useState(false);

  const addCalcLine = () => setCalcLines(l => [...l, { line_id: (l[l.length - 1]?.line_id || 0) + 1, product_id: "", quantity: "", base_price: "" }]);
  const removeCalcLine = (lineId) => setCalcLines(l => l.filter(x => x.line_id !== lineId));
  const updateCalcLine = (lineId, field, value) => setCalcLines(l => l.map(x => x.line_id === lineId ? { ...x, [field]: value } : x));

  const runCalculate = async () => {
    if (calcLines.some(l => !l.product_id || !l.quantity)) { toast("Every line needs a Product ID and Quantity", "error"); return; }
    setCalcRunning(true); setCalcResult(null);
    try {
      const payload = {
        customer_id: calcCustomerId || undefined,
        lines: calcLines.map(l => ({
          line_id: l.line_id, product_id: Number(l.product_id), quantity: Number(l.quantity),
          base_price: l.base_price ? Number(l.base_price) : undefined,
        })),
      };
      const r = await API.post("/api/pricing-engine/calculate", payload);
      setCalcResult(r.data);
    } catch { toast("Calculation failed", "error"); } finally { setCalcRunning(false); }
  };

  useEffect(() => {
    fetchPriceLists();
    fetchProducts();
    fetchSkuMasters();
    fetchTaxHeaders();
  }, [fetchPriceLists, fetchProducts, fetchSkuMasters, fetchTaxHeaders]);

  /* ── CRUD: Price List ────────────────────────────────── */
  const openNewPL = () => { setPlEdit(null); setPlForm(emptyPL); setPlDialog(true); };
  const openEditPL = (pl) => {
    setPlEdit(pl);
    setPlForm({ name: pl.name||"", description: pl.description||"", currency: pl.currency||"INR", price_list_type: pl.price_list_type||"CUSTOMER", is_active: pl.is_active!==false, is_default: pl.is_default===true, valid_from: pl.valid_from||"", valid_to: pl.valid_to||"" });
    setPlDialog(true);
  };
  const savePL = async () => {
    if (!plForm.name.trim()) { toast("Name is required","error"); return; }
    setPlSaving(true);
    try {
      const p = { ...plForm };
      if (!p.valid_from) delete p.valid_from;
      if (!p.valid_to) delete p.valid_to;
      if (plEdit) await API.put(`/api/price-lists/${plEdit.id}`, p);
      else await API.post("/api/price-lists", p);
      toast(plEdit ? "Price list updated!" : "Price list created!");
      setPlDialog(false); fetchPriceLists();
    } catch { toast("Failed to save price list","error"); } finally { setPlSaving(false); }
  };
  const deletePL = (pl) => confirmDelete("Delete Price List",
    `Are you sure you want to delete "${pl.name}"? This will also remove all its product items.`,
    async () => {
      try { await API.delete(`/api/price-lists/${pl.id}`); toast("Price list deleted"); if (selectedPL?.id===pl.id) { setSelectedPL(null); setPlItems([]); } fetchPriceLists(); }
      catch { toast("Failed to delete","error"); }
    });

  const downloadPLTemplate = async () => {
    try {
      const r = await API.get("/api/price-lists/download-template", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement("a");
      a.href = url; a.download = "pricelist_template.xlsx";
      document.body.appendChild(a); a.click(); a.remove();
      window.URL.revokeObjectURL(url);
    } catch { toast("Failed to download template", "error"); }
  };

  const handlePLUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!selectedPL) { toast("Select a price list first", "error"); return; }
    setPlUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await API.post(`/api/price-lists/${selectedPL.id}/upload-items`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      const saved = r.data?.itemsSaved ?? 0;
      const errCount = r.data?.errors?.length || 0;
      toast(`${saved} item(s) uploaded${errCount ? `, ${errCount} row(s) skipped` : ""}`, errCount ? "warning" : "success");
      fetchPLItems(selectedPL.id);
    } catch { toast("Upload failed. Please use the downloaded template format.", "error"); }
    finally { setPlUploading(false); }
  };

  const exportPLItems = async () => {
    if (!selectedPL) { toast("Select a price list first", "error"); return; }
    try {
      const r = await API.get(`/api/price-lists/${selectedPL.id}/export`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement("a");
      a.href = url; a.download = `${selectedPL.name || "pricelist"}_export.xlsx`;
      document.body.appendChild(a); a.click(); a.remove();
      window.URL.revokeObjectURL(url);
    } catch { toast("Export failed", "error"); }
  };

  /* ── CRUD: Price List Items ──────────────────────────── */
  const openNewPLI = () => {
    setPliEdit(null);
    setPliForm({ ...emptyPLI, price_list_id: selectedPL?.id || "" });
    setProdSearch("");
    setProdDropOpen(false);
    setPliDialog(true);
  };

  // ✅ SKU, product_code, uom & description loaded when editing existing item
  const openEditPLI = (item) => {
    setPliEdit(item);
    setPliForm({
      price_list_id: item.price_list_id,
      product_id: item.product_id || item.productId || "",
      product_name: item.product_name || item.productName || "",
      product_code: item.product_code || item.productCode || item.sku || "",
      sku_id: item.sku_id || item.skuId || "",
      sku_code: item.sku_code || item.skuCode || item.sku || "",
      uom: item.uom || item.unitOfMeasure || "PCS",
      description: item.description || "",
      base_price: item.base_price || item.basePrice || "",
      cost_price: item.cost_price || item.costPrice || "",
      discount_type: item.discount_type || item.discountType || "PERCENTAGE",
      discount_value: item.discount_value || item.discountValue || "0",
      final_price: item.final_price || item.finalPrice || "",
      min_quantity: item.min_quantity || item.minQuantity || 1,
      max_quantity: item.max_quantity || item.maxQuantity || "",
    });
    setProdSearch(item.product_name || item.productName || "");
    setProdDropOpen(false);
    setPliDialog(true);
  };

  const savePLI = async () => {
    if (!pliForm.product_name && !pliForm.product_id && !pliForm.sku_code) {
      toast("Please select a Product or SKU", "error");
      return;
    }
    if (!pliForm.base_price || parseFloat(pliForm.base_price) <= 0) {
      toast("Base price is required and must be greater than 0", "error");
      return;
    }
    setPliSaving(true);
    try {
      const p = { ...pliForm };
      if (!p.max_quantity) delete p.max_quantity;
      if (!p.product_id) delete p.product_id;
      if (pliEdit) await API.put(`/api/price-list-items/${pliEdit.id}`, p);
      else await API.post("/api/price-list-items", p);
      toast(pliEdit ? "Item updated!" : "Item added!");
      setPliDialog(false);
      fetchPLItems(selectedPL?.id);
    } catch {
      toast("Failed to save item", "error");
    } finally {
      setPliSaving(false);
    }
  };

  const deletePLI = (item) => confirmDelete("Remove Product",
    `Remove "${item.product_name||"this product"}" from the price list?`,
    async () => {
      try { await API.delete(`/api/price-list-items/${item.id}`); toast("Item removed"); fetchPLItems(selectedPL?.id); }
      catch { toast("Failed to delete","error"); }
    });

  const filteredPL = priceLists.filter(pl => !plSearch || pl.name?.toLowerCase().includes(plSearch.toLowerCase()));

  const calcFinalPrice = (base, discType, discVal) => {
    const b = parseFloat(base)||0, d = parseFloat(discVal)||0;
    if (!b) return "";
    if (discType==="PERCENTAGE") return Math.max(0, b-(b*d/100)).toFixed(2);
    return Math.max(0, b-d).toFixed(2);
  };

  const PRICING_STAGES = [
    { key:"BASE",     label:"Base Price",     shortLabel:"Base",     desc:"Product's default price",   color:C.blue,       icon:LocalOfferIcon },
    { key:"COUNTRY",  label:"Country Price",  shortLabel:"Country",  desc:"Region-specific override",  color:"#7c3aed",    icon:TrendingDownIcon },
    { key:"CUSTOMER", label:"Customer Price", shortLabel:"Customer", desc:"Customer-specific rate",    color:C.green,      icon:CheckCircleIcon },
    { key:"DISCOUNT", label:"Discount Group", shortLabel:"Discount", desc:"Group discounts applied",   color:C.yellow,     icon:DiscountIcon },
    { key:"SCHEME",   label:"Scheme",         shortLabel:"Scheme",   desc:"Promotional schemes",       color:"#ec4899",    icon:CardGiftcardIcon },
    { key:"TAX",      label:"Tax",            shortLabel:"Tax",      desc:"Applicable taxes added",     color:"#0891b2",    icon:ReceiptLongIcon },
    { key:"RULE",     label:"Price Rule",     shortLabel:"Rule",     desc:"Rule-based overrides",       color:C.red,        icon:RuleIcon },
    { key:"FINAL",    label:"Final Price",    shortLabel:"Final",    desc:"Customer pays this",         color:C.accent,     icon:PriceCheckIcon },
  ];
  const [pricingStageIdx, setPricingStageIdx] = useState(1); // 0-based index of current stage
  const [stageEditOpen, setStageEditOpen] = useState(false);
  const [stageEditIdx, setStageEditIdx] = useState(null);
  const [stageValues, setStageValues] = useState({
    BASE:1000, COUNTRY:900, CUSTOMER:855, DISCOUNT:769.5, SCHEME:730.03, TAX:817.63, RULE:817.63, FINAL:817.63,
  });
  const [stageEditForm, setStageEditForm] = useState({ label:"", desc:"", value:"" });

  const advanceStage = () => setPricingStageIdx(i => Math.min(i+1, PRICING_STAGES.length-1));
  const revertStage = () => setPricingStageIdx(i => Math.max(i-1, 0));

  const openStageEdit = (idx) => {
    const st = PRICING_STAGES[idx];
    setStageEditIdx(idx);
    setStageEditForm({ label: st.label, desc: st.desc, value: stageValues[st.key] ?? "" });
    setStageEditOpen(true);
  };
  const saveStageEdit = () => {
    const st = PRICING_STAGES[stageEditIdx];
    setStageValues(p => ({ ...p, [st.key]: parseFloat(stageEditForm.value) || 0 }));
    setStageEditOpen(false);
    toast(`${st.label} updated`);
  };

  return (
    <Box sx={{ background: C.bg, minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "Google Sans, Roboto, sans-serif" }}>

      {/* PAGE HEADER */}
      <Box sx={{ background: HEADER_GRAD, px: 3, py: 2.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width:40, height:40, borderRadius:"11px", background:"rgba(255,255,255,0.18)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <PriceCheckIcon sx={{ color:"#fff", fontSize:22 }} />
            </Box>
            <Box>
              <Typography fontWeight={800} fontSize={18} color="#fff" lineHeight={1.2}>Price List</Typography>
              <Typography fontSize={11.5} color="rgba(255,255,255,0.72)">Centralized pricing, discounts &amp; scheme management</Typography>
            </Box>
          </Box>
          <Box sx={{ display:"flex", gap:1 }}>
            <Button size="small" startIcon={<CloudDownloadIcon sx={{ fontSize:14 }} />} onClick={downloadPLTemplate}
              sx={{ textTransform:"none", fontSize:12, fontWeight:600, background:"rgba(255,255,255,0.15)", color:"#fff", border:"1px solid rgba(255,255,255,0.3)", borderRadius:"8px", px:1.5, "&:hover":{ background:"rgba(255,255,255,0.25)" } }}>
              Template
            </Button>
            <Button size="small" component="label" startIcon={plUploading?<CircularProgress size={13} color="inherit" />:<UploadFileIcon sx={{ fontSize:14 }} />}
              sx={{ textTransform:"none", fontSize:12, fontWeight:600, background:"rgba(255,255,255,0.15)", color:"#fff", border:"1px solid rgba(255,255,255,0.3)", borderRadius:"8px", px:1.5, "&:hover":{ background:"rgba(255,255,255,0.25)" } }}>
              {plUploading?"Uploading…":"Upload"}
              <input type="file" hidden accept=".xlsx,.xls" onChange={handlePLUpload} />
            </Button>
            <Button size="small" startIcon={<FileDownloadIcon sx={{ fontSize:14 }} />} onClick={exportPLItems}
              sx={{ textTransform:"none", fontSize:12, fontWeight:600, background:"rgba(255,255,255,0.15)", color:"#fff", border:"1px solid rgba(255,255,255,0.3)", borderRadius:"8px", px:1.5, "&:hover":{ background:"rgba(255,255,255,0.25)" } }}>
              Export
            </Button>
            <Button size="small" startIcon={<AddIcon sx={{ fontSize:14 }} />} onClick={openNewPL}
              sx={{ textTransform:"none", fontSize:12, fontWeight:700, background:"#fff", color:C.accent, borderRadius:"8px", px:1.8, "&:hover":{ background:"#f5f3ff" } }}>
              New Price List
            </Button>
          </Box>
        </Box>
        <Box sx={{ display:"flex", gap:1.5, mt:2.5, flexWrap:"wrap" }}>
          <StatCard label="Price Lists" value={priceLists.length} icon={LocalOfferIcon} color={C.accent} />
          <StatCard label="Active Lists" value={priceLists.filter(p=>p.is_active!==false).length} icon={CheckCircleIcon} color={C.green} />
        </Box>
      </Box>

      {/* MAIN LAYOUT — left sidebar + right content (FSA / Inventory style) */}
      <Box sx={{ flex:1, display:"flex", gap:0, m:3, background:C.surface, borderRadius:C.radius, border:`1px solid ${C.border}`, boxShadow:"0 2px 12px rgba(0,0,0,0.06)", overflow:"hidden", minHeight:0 }}>

        {/* ── Left Sidebar ── */}
        <Box sx={{ width:230, minWidth:230, background:C.surface, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", overflowY:"auto" }}>
          <Box sx={{ px:2, pt:2.2, pb:1.2, borderBottom:`1px solid ${C.border}` }}>
            <Typography fontSize={15} fontWeight={800} color={C.text} sx={{ display:"flex", alignItems:"center", gap:1 }}>
              <PriceCheckIcon sx={{ fontSize:18, color:C.accent }} /> Price List
            </Typography>
            <Typography fontSize={11.5} color={C.mutedLight} mt={0.4}>Pricing modules</Typography>
          </Box>
          <Box sx={{ p:1, display:"flex", flexDirection:"column", gap:0.3 }}>
            {[
              { label:"Price Lists", icon:LocalOfferIcon },
              { label:"Pricing Engine", icon:TrendingDownIcon },
              { label:"Price Calculator", icon:CalculateIcon },
              { label:"Tax Rules", icon:ReceiptLongIcon },
            ].map((t, i) => {
              const Ic = t.icon;
              const active = activeTab === i;
              return (
                <Box key={i} onClick={() => setActiveTab(i)}
                  sx={{
                    display:"flex", alignItems:"center", gap:1.2, px:1.2, py:1.05, borderRadius:"9px", cursor:"pointer",
                    fontSize:13, fontWeight:600, color: active ? C.accent : C.textSec,
                    background: active ? "linear-gradient(135deg,#ede9fe,#e0d7fb)" : "transparent",
                    transition:"all 0.14s",
                    "&:hover": { background: active ? "linear-gradient(135deg,#ede9fe,#e0d7fb)" : C.surfaceL },
                  }}>
                  <Box sx={{
                    width:26, height:26, borderRadius:"7px", display:"flex", alignItems:"center", justifyContent:"center",
                    background: active ? C.accent : "#F8FAFC", flexShrink:0, transition:"all 0.14s",
                  }}>
                    <Ic sx={{ fontSize:14, color: active ? "#fff" : C.muted }} />
                  </Box>
                  {t.label}
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* ── Right Content ── */}
        <Box sx={{ flex:1, minWidth:0, p:3, overflowY:"auto", background:C.surfaceL }}>

        {/* ── Tab 0: Price Lists ── */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ display:"flex", gap:2.5 }}>

            {/* Left: Master list */}
            <Box sx={{ width:340, flexShrink:0 }}>
              <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, overflow:"hidden" }}>
                <Box sx={{ px:2, py:1.5, background:C.surfaceL, borderBottom:`1px solid ${C.border}` }}>
                  <TextField size="small" fullWidth placeholder="Search price lists…" value={plSearch} onChange={e=>setPlSearch(e.target.value)}
                    InputProps={{ startAdornment:<InputAdornment position="start"><SearchIcon sx={{ color:C.muted, fontSize:16 }} /></InputAdornment> }}
                    sx={inputSx} />
                </Box>
                {plLoading ? (
                  <Box sx={{ display:"flex", justifyContent:"center", py:6 }}><CircularProgress size={26} sx={{ color:C.accent }} /></Box>
                ) : filteredPL.length===0 ? (
                  <Box sx={{ textAlign:"center", py:6 }}>
                    <Typography fontSize={30} mb={1}>🏷️</Typography>
                    <Typography fontSize={13} color={C.muted} fontWeight={600}>No price lists found</Typography>
                    <Button size="small" startIcon={<AddIcon />} onClick={openNewPL} sx={{ mt:1.5, textTransform:"none", fontSize:12, color:C.accent }}>Create First Price List</Button>
                  </Box>
                ) : (
                  <Box sx={{ maxHeight:560, overflowY:"auto" }}>
                    {filteredPL.map(pl => (
                      <Box key={pl.id} onClick={() => { setSelectedPL(pl); fetchPLItems(pl.id); }}
                        sx={{ px:2, py:1.5, cursor:"pointer", borderBottom:`1px solid ${C.border}`, background:selectedPL?.id===pl.id?"#f0edff":C.surface, borderLeft:selectedPL?.id===pl.id?`3px solid ${C.accent}`:"3px solid transparent", "&:hover":{ background:selectedPL?.id===pl.id?"#f0edff":"#faf8ff" }, transition:"all 0.12s" }}>
                        <Box sx={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
                          <Box sx={{ flex:1, minWidth:0 }}>
                            <Box sx={{ display:"flex", alignItems:"center", gap:0.8, flexWrap:"wrap" }}>
                              <Typography fontSize={13} fontWeight={700} color={selectedPL?.id===pl.id?C.accent:C.text} noWrap>{pl.name}</Typography>
                              {pl.is_default && <Chip size="small" label="Default" sx={{ fontSize:9.5, fontWeight:700, height:18, background:"#dbeafe", color:C.blue }} />}
                            </Box>
                            <Box sx={{ display:"flex", alignItems:"center", gap:1, mt:0.4, flexWrap:"wrap" }}>
                              <StatusChip active={pl.is_active!==false} />
                              <Typography fontSize={11} color={C.muted}>{pl.currency}</Typography>
                              {pl.price_list_type && <Chip size="small" label={pl.price_list_type} sx={{ fontSize:9.5, fontWeight:700, height:18, background:C.surfaceL, color:C.muted, border:`1px solid ${C.border}` }} />}
                              {pl.valid_from && <Typography fontSize={10.5} color={C.mutedLight}>{pl.valid_from}</Typography>}
                            </Box>
                          </Box>
                          <Box sx={{ display:"flex", gap:0.2, ml:0.5, flexShrink:0 }}>
                            <IconButton size="small" onClick={e=>{ e.stopPropagation(); openEditPL(pl); }} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.accent, background:C.accentLight } }}><EditIcon sx={{ fontSize:14 }} /></IconButton>
                            <IconButton size="small" onClick={e=>{ e.stopPropagation(); deletePL(pl); }} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.red, background:"#fef2f2" } }}><DeleteOutlineIcon sx={{ fontSize:14 }} /></IconButton>
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Paper>
            </Box>

            {/* Right: Items */}
            <Box sx={{ flex:1 }}>
              {!selectedPL ? (
                <Paper elevation={0} sx={{ border:`1.5px dashed ${C.border}`, borderRadius:C.radius, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:320 }}>
                  <Typography fontSize={34} mb={1}>👈</Typography>
                  <Typography fontSize={14} fontWeight={600} color={C.muted}>Select a Price List</Typography>
                  <Typography fontSize={12} color={C.mutedLight} mt={0.5}>Click any price list to view and manage its products</Typography>
                </Paper>
              ) : (
                <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, overflow:"hidden" }}>
                  <Box sx={{ px:2.5, py:1.8, background:HEADER_GRAD, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <Box>
                      <Typography fontWeight={700} fontSize={14} color="#fff">{selectedPL.name}</Typography>
                      <Typography fontSize={11} color="rgba(255,255,255,0.7)">
                        Product pricing · {selectedPL.currency}
                        {plItems.length>0 ? ` · ${plItems.length} item${plItems.length!==1?"s":""}` : ""}
                      </Typography>
                    </Box>
                    <Button size="small" startIcon={<AddIcon sx={{ fontSize:13 }} />} onClick={openNewPLI}
                      sx={{ textTransform:"none", fontSize:12, fontWeight:700, background:"#fff", color:C.accent, borderRadius:"8px", px:1.5, "&:hover":{ background:"#f5f3ff" } }}>
                      Add Product
                    </Button>
                  </Box>
                  {pliLoading ? (
                    <Box sx={{ display:"flex", justifyContent:"center", py:5 }}><CircularProgress size={24} sx={{ color:C.accent }} /></Box>
                  ) : (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            {["Product & Details", "SKU / Code", "UOM", "Base Price", "Cost Price", "Discount", "Final Price", "Qty Range", "Actions"].map(h=>(
                              <TableCell key={h} sx={thSx}>{h}</TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {plItems.length===0 ? (
                            <TableRow>
                              <TableCell colSpan={9} align="center" sx={{ py:6, color:C.muted, borderBottom:"none" }}>
                                <Typography fontSize={26} mb={1}>📦</Typography>
                                <Typography fontSize={13}>No products added yet.</Typography>
                                <Button size="small" startIcon={<AddIcon />} onClick={openNewPLI} sx={{ mt:1, textTransform:"none", fontSize:12, color:C.accent }}>Add First Product</Button>
                              </TableCell>
                            </TableRow>
                          ) : plItems.map(item => {
                            const curSym = selectedPL?.currency === "USD" ? "$" : selectedPL?.currency === "EUR" ? "€" : selectedPL?.currency === "GBP" ? "£" : "₹";
                            const skuTag = item.sku_code || item.skuCode || item.sku || item.product_code || item.productCode || "";
                            return (
                              <TableRow key={item.id} sx={{ "&:hover":{ background:C.surfaceL } }}>
                                {/* ✅ Product name + description + ID in table */}
                                <TableCell sx={tdSx}>
                                  <Typography fontSize={13} fontWeight={700} color={C.text}>{item.product_name || item.productName||`Product #${item.product_id}`}</Typography>
                                  {item.description && (
                                    <Typography fontSize={11} color={C.muted} noWrap sx={{ maxWidth:220 }}>
                                      {item.description}
                                    </Typography>
                                  )}
                                  {item.product_id && <Typography fontSize={10.5} color={C.mutedLight}>ID: {item.product_id}</Typography>}
                                </TableCell>
                                <TableCell sx={tdSx}>
                                  {skuTag ? (
                                    <Chip size="small" label={skuTag} sx={{ fontSize:10.5, fontWeight:700, fontFamily:"monospace", background:"#EEF2FF", color:C.accent, border:`1px solid ${C.accent}33` }} />
                                  ) : (
                                    <Typography fontSize={11} color={C.mutedLight}>Default</Typography>
                                  )}
                                </TableCell>
                                <TableCell sx={tdSx}>
                                  <Typography fontSize={12} color={C.muted} fontWeight={600}>{item.uom || item.unitOfMeasure || "PCS"}</Typography>
                                </TableCell>
                                <TableCell sx={tdSx}><Typography fontSize={13} fontWeight={600}>{curSym}{item.base_price ?? "—"}</Typography></TableCell>
                                <TableCell sx={{ ...tdSx, color:C.muted }}>{item.cost_price ? `${curSym}${item.cost_price}` : "—"}</TableCell>
                                <TableCell sx={tdSx}>
                                  {item.discount_value && parseFloat(item.discount_value)>0 ? (
                                    <Chip size="small" label={`${item.discount_value}${item.discount_type==="PERCENTAGE"?"%":curSym} off`}
                                      sx={{ fontSize:10.5, fontWeight:700, background:C.yellowLight, color:C.yellow }} />
                                  ) : "—"}
                                </TableCell>
                                <TableCell sx={{ ...tdSx, fontWeight:800, color:C.green }}>{curSym}{item.final_price ?? "—"}</TableCell>
                                <TableCell sx={{ ...tdSx, color:C.muted }}>{item.min_quantity||1}{item.max_quantity?`–${item.max_quantity}`:"+"}</TableCell>
                                <TableCell sx={tdSx}>
                                  <Box sx={{ display:"flex", gap:0.3 }}>
                                    <IconButton size="small" onClick={()=>openEditPLI(item)} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.accent, background:C.accentLight } }}><EditIcon sx={{ fontSize:14 }} /></IconButton>
                                    <IconButton size="small" onClick={()=>deletePLI(item)} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.red, background:"#fef2f2" } }}><DeleteOutlineIcon sx={{ fontSize:14 }} /></IconButton>
                                  </Box>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Paper>
              )}
            </Box>
          </Box>
        </TabPanel>

        {/* ── Tab 1: Pricing Engine (pipeline tracker) ── */}
        <TabPanel value={activeTab} index={1}>
          <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, overflow:"hidden" }}>

            {/* Header */}
            <Box sx={{ background:"#eef4ff", px:3, py:1.8, display:"flex", alignItems:"center", justifyContent:"space-between", borderBottom:`1px solid ${C.border}` }}>
              <Box sx={{ display:"flex", alignItems:"center", gap:1.2 }}>
                <Box sx={{ width:30, height:30, borderRadius:"8px", background:C.accentG, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <TrendingDownIcon sx={{ color:"#fff", fontSize:16 }} />
                </Box>
                <Box>
                  <Typography fontWeight={800} fontSize={14.5} color={C.text}>
                    Pricing Engine — <Typography component="span" fontWeight={800} fontSize={14.5} color={C.blue}>Pipeline</Typography>
                  </Typography>
                  <Typography fontSize={11} color={C.muted}>Stage {pricingStageIdx+1} of {PRICING_STAGES.length}</Typography>
                </Box>
              </Box>
              <Box sx={{ display:"flex", gap:0.8 }}>
                <IconButton size="small" onClick={()=>setPricingStageIdx(1)} sx={{ border:`1px solid ${C.border}`, borderRadius:"8px", background:"#fff" }}>
                  <RefreshIcon sx={{ fontSize:16, color:C.muted }} />
                </IconButton>
                <IconButton size="small" onClick={()=>openStageEdit(pricingStageIdx)} sx={{ border:`1px solid ${C.border}`, borderRadius:"8px", background:"#fff" }}>
                  <EditIcon sx={{ fontSize:16, color:C.muted }} />
                </IconButton>
              </Box>
            </Box>

            <Box sx={{ px:3, py:2.5 }}>
              {/* Overall progress */}
              <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", mb:0.8 }}>
                <Typography fontSize={12} fontWeight={600} color={C.textSec}>Overall Progress</Typography>
                <Typography fontSize={12} fontWeight={800} color={C.blue}>{Math.round(((pricingStageIdx+1)/PRICING_STAGES.length)*100)}%</Typography>
              </Box>
              <Box sx={{ width:"100%", height:8, borderRadius:"999px", background:C.border, overflow:"hidden", mb:2.5 }}>
                <Box sx={{ width:`${((pricingStageIdx+1)/PRICING_STAGES.length)*100}%`, height:"100%", background:"linear-gradient(90deg,#3b82f6,#4f46e5)", borderRadius:"999px", transition:"width 0.25s" }} />
              </Box>

              {/* Stage pill bar */}
              <Box sx={{ display:"flex", width:"100%", borderRadius:"10px", overflow:"hidden", mb:3, border:`1px solid ${C.border}` }}>
                {PRICING_STAGES.map((st, idx) => {
                  const done = idx < pricingStageIdx, current = idx === pricingStageIdx;
                  return (
                    <Box key={st.key} onClick={()=>setPricingStageIdx(idx)}
                      sx={{
                        flex:1, py:1, textAlign:"center", cursor:"pointer", fontSize:11.5, fontWeight:700,
                        color: (done||current) ? "#fff" : C.mutedLight,
                        background: current ? C.accentG : done ? "#8b7cf0" : C.surfaceL,
                        borderRight: idx<PRICING_STAGES.length-1 ? `1px solid ${C.border}` : "none",
                        display:"flex", alignItems:"center", justifyContent:"center", gap:0.5,
                        transition:"all 0.15s",
                      }}>
                      {done && <CheckCircleIcon sx={{ fontSize:12 }} />}
                      {st.shortLabel}
                    </Box>
                  );
                })}
              </Box>

              {/* Stage node timeline */}
              <Box sx={{ display:"flex", alignItems:"flex-start", mb:3, overflowX:"auto", pb:1 }}>
                {PRICING_STAGES.map((st, idx) => {
                  const done = idx < pricingStageIdx, current = idx === pricingStageIdx;
                  const Ic = st.icon;
                  return (
                    <React.Fragment key={st.key}>
                      <Box sx={{ display:"flex", flexDirection:"column", alignItems:"center", minWidth:70, position:"relative" }}>
                        <Box onClick={()=>setPricingStageIdx(idx)} sx={{
                            width:44, height:44, borderRadius:"50%", flexShrink:0, cursor:"pointer",
                            display:"flex", alignItems:"center", justifyContent:"center",
                            background: current ? C.accentG : done ? st.color : "#fff",
                            border: current ? "none" : `2px solid ${done ? st.color : C.border}`,
                            boxShadow: current ? `0 3px 10px ${C.accent}55` : "none",
                            transition:"all 0.15s",
                          }}>
                          {done
                            ? <CheckCircleIcon sx={{ color:"#fff", fontSize:19 }} />
                            : <Ic sx={{ color: current ? "#fff" : C.mutedLight, fontSize:18 }} />}
                        </Box>
                        <Typography fontSize={10.5} fontWeight={700} color={current ? C.accent : done ? C.text : C.mutedLight} mt={0.8} textAlign="center" sx={{ maxWidth:76 }}>
                          {st.shortLabel}
                        </Typography>
                        <IconButton size="small" onClick={()=>openStageEdit(idx)} sx={{ mt:0.2, p:0.3, color:C.mutedLight, "&:hover":{ color:C.accent } }}>
                          <EditIcon sx={{ fontSize:11 }} />
                        </IconButton>
                      </Box>
                      {idx < PRICING_STAGES.length-1 && (
                        <Box sx={{ flex:1, height:2, background: idx<pricingStageIdx ? st.color : C.border, mt:"21px", minWidth:14 }} />
                      )}
                    </React.Fragment>
                  );
                })}
              </Box>

              {/* Current stage box */}
              <Box sx={{ background:"#eef4ff", border:`1px solid #c7d9fb`, borderRadius:"10px", px:2.5, py:1.6, mb:2 }}>
                <Typography fontSize={10.5} fontWeight={700} color={C.blue} letterSpacing="0.06em">CURRENT STAGE</Typography>
                <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <Typography fontSize={17} fontWeight={800} color={C.blue}>{PRICING_STAGES[pricingStageIdx].label}</Typography>
                  <Typography fontSize={16} fontWeight={800} color={C.text}>
                    ₹{Number(stageValues[PRICING_STAGES[pricingStageIdx].key] ?? 0).toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}
                  </Typography>
                </Box>
                <Typography fontSize={12} color={C.muted} mt={0.3}>{PRICING_STAGES[pricingStageIdx].desc}</Typography>
              </Box>

              {/* Revert / Advance controls */}
              <Box sx={{ display:"flex", gap:1.2 }}>
                <Button fullWidth disabled={pricingStageIdx===0} onClick={revertStage} startIcon={<span style={{fontSize:14}}>←</span>}
                  sx={{ textTransform:"none", fontWeight:700, fontSize:13, color:C.textSec, border:`1.5px solid ${C.border}`, borderRadius:"9px", py:1.1,
                    "&:hover":{ background:C.surfaceL }, "&.Mui-disabled":{ opacity:0.4 } }}>
                  Revert{pricingStageIdx>0 ? `: ${PRICING_STAGES[pricingStageIdx-1].label}` : ""}
                </Button>
                <Button fullWidth disabled={pricingStageIdx===PRICING_STAGES.length-1} onClick={advanceStage}
                  sx={{ textTransform:"none", fontWeight:700, fontSize:13, color:"#fff", background:"linear-gradient(135deg,#f59e0b,#ea580c)", borderRadius:"9px", py:1.1,
                    "&:hover":{ background:"linear-gradient(135deg,#d97706,#c2410c)" }, "&.Mui-disabled":{ opacity:0.4, color:"#fff" } }}>
                  Advance{pricingStageIdx<PRICING_STAGES.length-1 ? `: ${PRICING_STAGES[pricingStageIdx+1].label}` : ""} →
                </Button>
              </Box>
            </Box>
          </Paper>

          {/* Example calculation summary */}
          <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, p:2.5, mt:2.5, maxWidth:420 }}>
            <Typography fontSize={13} fontWeight={700} color={C.text} mb={1.5}>📊 Example Calculation</Typography>
            {PRICING_STAGES.map((st,idx)=>(
              <Box key={st.key} sx={{ display:"flex", justifyContent:"space-between", mb:1, alignItems:"center" }}>
                <Typography fontSize={12} color={idx===pricingStageIdx?C.text:C.muted} fontWeight={idx===pricingStageIdx?700:400}>{st.label}</Typography>
                <Typography fontSize={idx===PRICING_STAGES.length-1?15:13} fontWeight={idx===PRICING_STAGES.length-1?800:600} color={idx<=pricingStageIdx?st.color:C.mutedLight}>
                  ₹{Number(stageValues[st.key] ?? 0).toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2})}
                </Typography>
              </Box>
            ))}
            <Divider sx={{ my:1, borderColor:C.border }} />
            <Typography fontSize={10.5} color={C.mutedLight} textAlign="center">
              Priority: {PRICING_STAGES.map(s=>s.shortLabel).join(" → ")}
            </Typography>
          </Paper>
        </TabPanel>

        {/* STAGE EDIT DIALOG */}
        <Dialog open={stageEditOpen} onClose={()=>setStageEditOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx:{ borderRadius:C.radius, overflow:"hidden" } }}>
          <DialogHeader title={`Edit Stage — ${stageEditForm.label}`} subtitle="Update this pricing stage" icon={EditIcon} onClose={()=>setStageEditOpen(false)} />
          <DialogContent sx={{ pt:3, pb:1 }}>
            <Box sx={{ display:"flex", flexDirection:"column", gap:2 }}>
              <TextField size="small" label="Stage Label" value={stageEditForm.label} onChange={e=>setStageEditForm(p=>({...p,label:e.target.value}))} sx={inputSx} fullWidth />
              <TextField size="small" label="Description" value={stageEditForm.desc} onChange={e=>setStageEditForm(p=>({...p,desc:e.target.value}))} sx={inputSx} fullWidth />
              <TextField size="small" type="number" label="Amount (₹)" value={stageEditForm.value} onChange={e=>setStageEditForm(p=>({...p,value:e.target.value}))} sx={inputSx} fullWidth />
            </Box>
          </DialogContent>
          <Box sx={{ px:3, py:2, display:"flex", gap:1, justifyContent:"flex-end", borderTop:`1px solid ${C.border}` }}>
            <Button onClick={()=>setStageEditOpen(false)} sx={{ textTransform:"none", color:C.muted, fontSize:13 }}>Cancel</Button>
            <Button onClick={saveStageEdit} variant="contained" startIcon={<SaveIcon />}
              sx={{ textTransform:"none", fontWeight:700, background:C.accentG, borderRadius:"8px", fontSize:13 }}>
              Save
            </Button>
          </Box>
        </Dialog>

        {/* ── Tab 2: Price Calculator ── */}
        <TabPanel value={activeTab} index={2}>
          <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, overflow:"hidden", mb:2.5 }}>
            <Box sx={{ px:2.5, py:1.8, background:HEADER_GRAD }}>
              <Typography fontWeight={700} fontSize={14} color="#fff">Pricing Procedure Calculator</Typography>
              <Typography fontSize={11} color="rgba(255,255,255,0.7)">Runs the full waterfall: base price → condition records → schemes → free goods → order discount</Typography>
            </Box>
            <Box sx={{ p:2.5 }}>
              <TextField size="small" label="Customer ID (optional)" value={calcCustomerId} onChange={e=>setCalcCustomerId(e.target.value)} sx={{ ...inputSx, width:240, mb:2 }} />

              <TableContainer sx={{ border:`1px solid ${C.border}`, borderRadius:C.radiusSm, mb:1.5 }}>
                <Table size="small">
                  <TableHead><TableRow>{["Product ID","Quantity","Fallback Base Price",""].map(h=><TableCell key={h} sx={thSx}>{h}</TableCell>)}</TableRow></TableHead>
                  <TableBody>
                    {calcLines.map(l => (
                      <TableRow key={l.line_id}>
                        <TableCell sx={tdSx}><TextField size="small" value={l.product_id} onChange={e=>updateCalcLine(l.line_id,"product_id",e.target.value)} sx={{ ...inputSx, width:140 }} /></TableCell>
                        <TableCell sx={tdSx}><TextField size="small" value={l.quantity} onChange={e=>updateCalcLine(l.line_id,"quantity",e.target.value)} sx={{ ...inputSx, width:120 }} /></TableCell>
                        <TableCell sx={tdSx}><TextField size="small" value={l.base_price} onChange={e=>updateCalcLine(l.line_id,"base_price",e.target.value)} sx={{ ...inputSx, width:160 }} /></TableCell>
                        <TableCell sx={tdSx}>
                          <IconButton size="small" onClick={()=>removeCalcLine(l.line_id)} sx={{ color:C.muted, "&:hover":{ color:C.red, background:"#fef2f2" } }}><DeleteOutlineIcon sx={{ fontSize:16 }} /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ display:"flex", gap:1.5 }}>
                <Button size="small" startIcon={<PlaylistAddIcon />} onClick={addCalcLine} sx={{ textTransform:"none", fontSize:12.5, color:C.accent }}>Add Line</Button>
                <Button size="small" variant="contained" startIcon={calcRunning?<CircularProgress size={14} sx={{ color:"#fff" }} />:<CalculateIcon sx={{ fontSize:16 }} />} disabled={calcRunning} onClick={runCalculate}
                  sx={{ textTransform:"none", fontSize:12.5, fontWeight:700, background:C.accentG, borderRadius:"8px", px:2 }}>
                  {calcRunning?"Calculating…":"Calculate Price"}
                </Button>
              </Box>
            </Box>
          </Paper>

          {calcResult && (
            <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, overflow:"hidden" }}>
              <Box sx={{ px:2.5, py:1.8, background:C.surfaceL, borderBottom:`1px solid ${C.border}`, display:"flex", gap:3 }}>
                <Box><Typography fontSize={10.5} color={C.muted} textTransform="uppercase">Subtotal</Typography><Typography fontSize={16} fontWeight={800}>₹{calcResult.orderSubtotal}</Typography></Box>
                <Box><Typography fontSize={10.5} color={C.muted} textTransform="uppercase">Order Discount</Typography><Typography fontSize={16} fontWeight={800} color={C.red}>-₹{calcResult.orderDiscountAmount}</Typography></Box>
                <Box><Typography fontSize={10.5} color={C.muted} textTransform="uppercase">Order Total</Typography><Typography fontSize={16} fontWeight={800} color={C.green}>₹{calcResult.orderTotal}</Typography></Box>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead><TableRow>{["Product","Qty","Base Price","Net Price","Line Total","Steps Applied","Free Goods"].map(h=><TableCell key={h} sx={thSx}>{h}</TableCell>)}</TableRow></TableHead>
                  <TableBody>
                    {(calcResult.lines||[]).map(l => (
                      <TableRow key={l.lineId}>
                        <TableCell sx={tdSx}>#{l.productId}</TableCell>
                        <TableCell sx={tdSx}>{l.quantity}</TableCell>
                        <TableCell sx={tdSx}>₹{l.basePrice}</TableCell>
                        <TableCell sx={{ ...tdSx, fontWeight:800, color:C.green }}>₹{l.netPrice}</TableCell>
                        <TableCell sx={tdSx}>₹{l.lineTotal}</TableCell>
                        <TableCell sx={tdSx}>
                          {(l.steps||[]).map((s,i)=>(
                            <Chip key={i} size="small" label={`${s.conditionType}: ${s.rate}${s.calculationType==="PERCENTAGE"?"%":""}`}
                              sx={{ fontSize:9.5, fontWeight:700, height:18, mr:0.5, mb:0.5, background:C.blueLight, color:C.blue }} />
                          ))}
                        </TableCell>
                        <TableCell sx={tdSx}>
                          {(l.freeGoods||[]).length===0 ? "—" : l.freeGoods.map((fg,i)=>(
                            <Chip key={i} size="small" label={`#${fg.freeProductId} x${fg.freeQty}`}
                              sx={{ fontSize:9.5, fontWeight:700, height:18, mr:0.5, background:C.greenLight, color:C.green }} />
                          ))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </TabPanel>

        {/* ── Tab 3: Tax Rules (Tax Engine) ── */}
        <TabPanel value={activeTab} index={3}>
          <Box sx={{ display:"flex", gap:2.5 }}>
            <Box sx={{ width:360, flexShrink:0 }}>
              <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, overflow:"hidden" }}>
                <Box sx={{ px:2, py:1.5, background:C.surfaceL, borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <Typography fontSize={12.5} fontWeight={700} color={C.text}>Tax Rules</Typography>
                  <Button size="small" startIcon={<AddIcon sx={{ fontSize:14 }} />} onClick={openNewTX} sx={{ textTransform:"none", fontSize:11.5, color:C.accent }}>New</Button>
                </Box>
                {txLoading ? (
                  <Box sx={{ display:"flex", justifyContent:"center", py:6 }}><CircularProgress size={26} sx={{ color:C.accent }} /></Box>
                ) : taxHeaders.length===0 ? (
                  <Box sx={{ textAlign:"center", py:6 }}>
                    <Typography fontSize={30} mb={1}>🧾</Typography>
                    <Typography fontSize={13} color={C.muted} fontWeight={600}>No tax rules yet</Typography>
                    <Button size="small" startIcon={<AddIcon />} onClick={openNewTX} sx={{ mt:1.5, textTransform:"none", fontSize:12, color:C.accent }}>Create First Rule</Button>
                  </Box>
                ) : (
                  <Box sx={{ maxHeight:560, overflowY:"auto" }}>
                    {taxHeaders.map(h => (
                      <Box key={h.id} onClick={()=>{ setSelectedTX(h); fetchTaxDetails(h.id); }}
                        sx={{ px:2, py:1.5, cursor:"pointer", borderBottom:`1px solid ${C.border}`, background:selectedTX?.id===h.id?"#f0edff":C.surface, borderLeft:selectedTX?.id===h.id?`3px solid ${C.accent}`:"3px solid transparent", "&:hover":{ background:selectedTX?.id===h.id?"#f0edff":"#faf8ff" }, transition:"all 0.12s" }}>
                        <Box sx={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
                          <Box sx={{ flex:1, minWidth:0 }}>
                            <Typography fontSize={13} fontWeight={700} color={selectedTX?.id===h.id?C.accent:C.text} noWrap>{h.code || `Rule #${h.id}`}</Typography>
                            <Box sx={{ display:"flex", alignItems:"center", gap:1, mt:0.4, flexWrap:"wrap" }}>
                              <StatusChip active={h.is_active!==false} />
                              {h.tax_rule_key && <Typography fontSize={11} color={C.muted} noWrap>{h.tax_rule_key}</Typography>}
                            </Box>
                            <Typography fontSize={10.5} color={C.mutedLight} mt={0.3}>{h.effective_from}{h.effective_to?` – ${h.effective_to}`:" – open"}</Typography>
                          </Box>
                          <Box sx={{ display:"flex", gap:0.2, ml:0.5, flexShrink:0 }}>
                            <IconButton size="small" onClick={e=>{ e.stopPropagation(); openEditTX(h); }} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.accent, background:C.accentLight } }}><EditIcon sx={{ fontSize:14 }} /></IconButton>
                            <IconButton size="small" onClick={e=>{ e.stopPropagation(); deleteTX(h); }} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.red, background:"#fef2f2" } }}><DeleteOutlineIcon sx={{ fontSize:14 }} /></IconButton>
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Paper>
            </Box>

            <Box sx={{ flex:1 }}>
              {!selectedTX ? (
                <Paper elevation={0} sx={{ border:`1.5px dashed ${C.border}`, borderRadius:C.radius, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:320 }}>
                  <Typography fontSize={34} mb={1}>👈</Typography>
                  <Typography fontSize={14} fontWeight={600} color={C.muted}>Select a Tax Rule</Typography>
                  <Typography fontSize={12} color={C.mutedLight} mt={0.5}>Click any rule to view and manage its GST slab rows (CGST/SGST/IGST)</Typography>
                </Paper>
              ) : (
                <Paper elevation={0} sx={{ border:`1px solid ${C.border}`, borderRadius:C.radius, overflow:"hidden" }}>
                  <Box sx={{ px:2.5, py:1.8, background:HEADER_GRAD, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <Box>
                      <Typography fontWeight={700} fontSize={14} color="#fff">{selectedTX.code || `Rule #${selectedTX.id}`}</Typography>
                      <Typography fontSize={11} color="rgba(255,255,255,0.7)">GST slab rows{taxDetails.length>0?` · ${taxDetails.length} row${taxDetails.length!==1?"s":""}`:""}</Typography>
                    </Box>
                    <Button size="small" startIcon={<AddIcon sx={{ fontSize:13 }} />} onClick={openNewTD}
                      sx={{ textTransform:"none", fontSize:12, fontWeight:700, background:"#fff", color:C.accent, borderRadius:"8px", px:1.5, "&:hover":{ background:"#f5f3ff" } }}>
                      Add Tax Slab
                    </Button>
                  </Box>
                  {tdLoading ? (
                    <Box sx={{ display:"flex", justifyContent:"center", py:5 }}><CircularProgress size={24} sx={{ color:C.accent }} /></Box>
                  ) : (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>{["HSN Code","Origin → Dest","Reg. Type","CGST %","SGST %","IGST %","Cess %","Actions"].map(h=><TableCell key={h} sx={thSx}>{h}</TableCell>)}</TableRow>
                        </TableHead>
                        <TableBody>
                          {taxDetails.length===0 ? (
                            <TableRow>
                              <TableCell colSpan={8} align="center" sx={{ py:6, color:C.muted, borderBottom:"none" }}>
                                <Typography fontSize={26} mb={1}>📐</Typography>
                                <Typography fontSize={13}>No tax slabs added yet.</Typography>
                                <Button size="small" startIcon={<AddIcon />} onClick={openNewTD} sx={{ mt:1, textTransform:"none", fontSize:12, color:C.accent }}>Add First Slab</Button>
                              </TableCell>
                            </TableRow>
                          ) : taxDetails.map(d => (
                            <TableRow key={d.id} sx={{ "&:hover":{ background:C.surfaceL } }}>
                              <TableCell sx={tdSx}>{d.hsn_code || "—"}</TableCell>
                              <TableCell sx={{ ...tdSx, color:C.muted }}>{d.origin_state || "Any"} → {d.dest_state || "Any"}</TableCell>
                              <TableCell sx={tdSx}><Chip size="small" label={d.gst_registration_type || "ANY"} sx={{ fontSize:10.5, fontWeight:700, background:C.blueLight, color:C.blue }} /></TableCell>
                              <TableCell sx={{ ...tdSx, fontWeight:700, color:C.green }}>{d.cgst_rate ?? "—"}</TableCell>
                              <TableCell sx={{ ...tdSx, fontWeight:700, color:C.green }}>{d.sgst_rate ?? "—"}</TableCell>
                              <TableCell sx={{ ...tdSx, fontWeight:700, color:C.yellow }}>{d.igst_rate ?? "—"}</TableCell>
                              <TableCell sx={{ ...tdSx, color:C.muted }}>{d.cess_rate ?? "—"}</TableCell>
                              <TableCell sx={tdSx}>
                                <Box sx={{ display:"flex", gap:0.3 }}>
                                  <IconButton size="small" onClick={()=>openEditTD(d)} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.accent, background:C.accentLight } }}><EditIcon sx={{ fontSize:14 }} /></IconButton>
                                  <IconButton size="small" onClick={()=>deleteTD(d)} sx={{ color:C.muted, p:0.5, "&:hover":{ color:C.red, background:"#fef2f2" } }}><DeleteOutlineIcon sx={{ fontSize:14 }} /></IconButton>
                                </Box>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Paper>
              )}
            </Box>
          </Box>
        </TabPanel>
        </Box>
      </Box>

      {/* PRICE LIST DIALOG */}
      <Dialog open={plDialog} onClose={()=>setPlDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ borderRadius:C.radius, overflow:"hidden" } }}>
        <DialogHeader title={plEdit?"Edit Price List":"New Price List"} subtitle={plEdit?`Editing: ${plEdit.name}`:"Create a new pricing configuration"} icon={LocalOfferIcon} onClose={()=>setPlDialog(false)} />
        <DialogContent sx={{ pt:3, pb:1 }}>
          <Box sx={{ display:"flex", flexDirection:"column", gap:2 }}>
            <TextField label="Name *" size="small" fullWidth value={plForm.name} onChange={e=>setPlForm(p=>({...p,name:e.target.value}))} sx={inputSx} placeholder="e.g. Retail Price List" />
            <TextField label="Description" size="small" fullWidth multiline rows={2} value={plForm.description} onChange={e=>setPlForm(p=>({...p,description:e.target.value}))} sx={inputSx} placeholder="Optional notes about this price list" />
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Price List Type</InputLabel>
              <Select label="Price List Type" value={plForm.price_list_type||"CUSTOMER"} onChange={e=>setPlForm(p=>({...p,price_list_type:e.target.value}))}>
                <MenuItem value="COUNTRY">Country</MenuItem>
                <MenuItem value="CUSTOMER">Customer</MenuItem>
                <MenuItem value="PARTNER">Partner</MenuItem>
                <MenuItem value="SPECIAL">Special</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ display:"flex", gap:1.5 }}>
              <FormControl size="small" sx={{ minWidth:110, ...inputSx }}>
                <InputLabel>Currency</InputLabel>
                <Select label="Currency" value={plForm.currency} onChange={e=>setPlForm(p=>({...p,currency:e.target.value}))}>
                  {CURRENCY_OPTIONS.map(c=>(
                    <MenuItem key={c.code} value={c.code} sx={{ fontSize:13 }}>
                      {c.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField label="Valid From" size="small" type="date" fullWidth value={plForm.valid_from} onChange={e=>setPlForm(p=>({...p,valid_from:e.target.value}))} sx={inputSx} InputLabelProps={{ shrink:true }} />
              <TextField label="Valid To" size="small" type="date" fullWidth value={plForm.valid_to} onChange={e=>setPlForm(p=>({...p,valid_to:e.target.value}))} sx={inputSx} InputLabelProps={{ shrink:true }} />
            </Box>
            <Box sx={{ display:"flex", gap:3, px:0.5 }}>
              <FormControlLabel control={<Switch checked={plForm.is_active} onChange={e=>setPlForm(p=>({...p,is_active:e.target.checked}))} sx={{ "& .MuiSwitch-thumb":{ background:C.accent }, "& .Mui-checked + .MuiSwitch-track":{ background:C.accentLight } }} />} label={<Typography fontSize={13} color={C.text}>Active</Typography>} />
              <FormControlLabel control={<Switch checked={plForm.is_default} onChange={e=>setPlForm(p=>({...p,is_default:e.target.checked}))} />} label={<Typography fontSize={13} color={C.text}>Set as Default</Typography>} />
            </Box>
          </Box>
        </DialogContent>
        <Box sx={{ px:3, py:2, display:"flex", gap:1, justifyContent:"flex-end", borderTop:`1px solid ${C.border}` }}>
          <Button onClick={()=>setPlDialog(false)} sx={{ textTransform:"none", color:C.muted, fontSize:13 }}>Cancel</Button>
          <Button onClick={savePL} variant="contained" disabled={plSaving} startIcon={plSaving?<CircularProgress size={14} color="inherit" />:<SaveIcon />}
            sx={{ textTransform:"none", fontWeight:700, background:C.accentG, borderRadius:"8px", fontSize:13 }}>
            {plSaving?"Saving…":"Save"}
          </Button>
        </Box>
      </Dialog>

      {/* PRICE LIST ITEM DIALOG (PRODUCT + SKU PICKER & RESPONSIVE FORM) */}
      <Dialog
        open={pliDialog}
        onClose={() => { setPliDialog(false); setProdDropOpen(false); }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: C.radius,
            overflow: "hidden",
            maxWidth: 720,
            boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
          }
        }}
      >
        <DialogHeader
          title={pliEdit ? "Edit Product Pricing" : "Add Product to Price List"}
          subtitle={`${selectedPL?.name || "Price List"} · ${selectedPL?.currency || "INR"}`}
          icon={InventoryIcon}
          onClose={() => { setPliDialog(false); setProdDropOpen(false); }}
        />
        <DialogContent sx={{ p: 3, background: "#F8FAFC" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>

            {/* SECTION 1: PRODUCT & SKU SELECTION */}
            <Paper elevation={0} sx={{ p: 2.2, borderRadius: "12px", border: `1px solid ${C.border}`, background: "#fff" }}>
              <Typography fontSize={12} fontWeight={800} color={C.accent} textTransform="uppercase" letterSpacing="0.06em" mb={1.5} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <InventoryIcon sx={{ fontSize: 16 }} />
                1. Product & SKU Selection
              </Typography>

              {/* Product Selection */}
              <Box ref={dropRef} sx={{ position: "relative", mb: 2 }}>
                <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                  Product <span style={{ color: C.red }}>*</span>
                </Typography>

                {pliForm.product_name && !prodDropOpen ? (
                  <Box sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 1.5,
                    borderRadius: "10px",
                    background: C.accentLight,
                    border: `1.5px solid ${C.accent}55`,
                  }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
                      <Box sx={{ width: 38, height: 38, borderRadius: "8px", background: C.accentG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <InventoryIcon sx={{ color: "#fff", fontSize: 18 }} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontSize={14} fontWeight={800} color={C.accent} noWrap>
                          {pliForm.product_name}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.3, flexWrap: "wrap" }}>
                          {pliForm.product_code && (
                            <Chip size="small" label={`Code: ${pliForm.product_code}`} sx={{ height: 20, fontSize: 10, fontWeight: 700, background: "#fff", color: C.textSec }} />
                          )}
                          {pliForm.product_id && (
                            <Typography fontSize={11} color={C.muted}>ID: {pliForm.product_id}</Typography>
                          )}
                        </Box>
                      </Box>
                    </Box>
                    <Button
                      size="small"
                      onClick={() => {
                        setPliForm(p => ({ ...p, product_id: "", product_name: "", product_code: "", sku_id: "", sku_code: "", base_price: "", final_price: "" }));
                        setProdSearch("");
                        setProdDropOpen(true);
                      }}
                      sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 700, color: C.red, minWidth: "auto", px: 1.2, py: 0.5, borderRadius: "6px", "&:hover": { background: "#fee2e2" } }}
                    >
                      ✕ Change Product
                    </Button>
                  </Box>
                ) : (
                  <Box>
                    <TextField
                      autoFocus={prodDropOpen}
                      size="small"
                      fullWidth
                      placeholder="Search product by name, code, SKU, or category…"
                      value={prodSearch}
                      onChange={e => { setProdSearch(e.target.value); setProdDropOpen(true); }}
                      onFocus={() => setProdDropOpen(true)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon sx={{ color: prodDropOpen ? C.accent : C.muted, fontSize: 18 }} />
                          </InputAdornment>
                        ),
                        endAdornment: prodLoading ? (
                          <InputAdornment position="end">
                            <CircularProgress size={16} sx={{ color: C.accent }} />
                          </InputAdornment>
                        ) : prodSearch ? (
                          <InputAdornment position="end">
                            <IconButton size="small" onClick={() => { setProdSearch(""); setProdDropOpen(false); }}>
                              <CloseIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </InputAdornment>
                        ) : null,
                      }}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          background: "#fff",
                          borderRadius: "9px",
                          "& fieldset": { borderColor: prodDropOpen ? C.accent : C.border, borderWidth: prodDropOpen ? 2 : 1 },
                          "&:hover fieldset": { borderColor: C.accent },
                        }
                      }}
                    />

                    {prodDropOpen && (
                      <Paper
                        elevation={6}
                        sx={{
                          position: "absolute",
                          top: "100%",
                          left: 0,
                          right: 0,
                          zIndex: 1500,
                          borderRadius: "10px",
                          mt: 0.5,
                          overflow: "hidden",
                          border: `1.5px solid ${C.accent}44`,
                          boxShadow: "0 12px 36px rgba(79,70,229,0.18)",
                          maxHeight: 280,
                          display: "flex",
                          flexDirection: "column",
                          background: "#fff"
                        }}
                      >
                        <Box sx={{ px: 2, py: 1, background: C.accentLight, borderBottom: `1px solid ${C.accent}22`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <Typography fontSize={11} fontWeight={800} color={C.accent} textTransform="uppercase" letterSpacing="0.05em">
                            {(() => {
                              const q = (prodSearch || "").toLowerCase();
                              const f = products.filter(p => {
                                if (!q) return true;
                                const nm = (p.product_name || p.productName || p.name || p.title || "").toLowerCase();
                                const cd = (p.product_code || p.productCode || p.code || p.sku || "").toLowerCase();
                                const ct = (p.category || p.product_category || p.categoryName || "").toLowerCase();
                                return nm.includes(q) || cd.includes(q) || ct.includes(q);
                              });
                              return `${f.length} product${f.length !== 1 ? "s" : ""} available`;
                            })()}
                          </Typography>
                          <IconButton size="small" onClick={() => setProdDropOpen(false)} sx={{ color: C.muted, p: 0.3, "&:hover": { color: C.accent } }}>
                            <CloseIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Box>
                        <Box sx={{ overflowY: "auto", flex: 1 }}>
                          {prodLoading ? (
                            <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                              <CircularProgress size={22} sx={{ color: C.accent }} />
                            </Box>
                          ) : (() => {
                            const getName = p => p.product_name || p.productName || p.name || p.title || "";
                            const getCode = p => p.product_code || p.productCode || p.code || p.sku || "";
                            const getCategory = p => p.category || p.product_category || p.categoryName || "";
                            const filtered = products.filter(p => {
                              if (!prodSearch) return true;
                              const q = prodSearch.toLowerCase();
                              return getName(p).toLowerCase().includes(q) || getCode(p).toLowerCase().includes(q) || getCategory(p).toLowerCase().includes(q);
                            });
                            if (filtered.length === 0) {
                              return (
                                <Box sx={{ textAlign: "center", py: 3.5 }}>
                                  <Typography fontSize={22} mb={0.5}>🔍</Typography>
                                  <Typography fontSize={12.5} color={C.muted} fontWeight={600}>
                                    No products matching "{prodSearch}"
                                  </Typography>
                                </Box>
                              );
                            }
                            return filtered.map((prod, idx) => {
                              const isSelected = pliForm.product_id === prod.id || pliForm.product_id === String(prod.id);
                              const displayName = getName(prod) || `Product #${prod.id ?? "—"}`;
                              const displayCode = getCode(prod);
                              const displayCategory = getCategory(prod);
                              const skusForThis = getProductSkus(prod.id, displayCode, displayName);
                              const initial = displayName?.[0]?.toUpperCase() || "P";
                              const colors = ["#4f46e5", "#059669", "#d97706", "#dc2626", "#7c3aed", "#2563eb", "#ec4899"];
                              const avatarColor = colors[(prod.id ?? 0) % colors.length];

                              return (
                                <Box
                                  key={prod.id || idx}
                                  onClick={() => {
                                    const fp = calcFinalPrice(prod.price, pliForm.discount_type, pliForm.discount_value);
                                    const firstSku = skusForThis.length > 0 ? skusForThis[0] : null;
                                    setPliForm(p => ({
                                      ...p,
                                      product_id: prod.id,
                                      product_name: displayName,
                                      product_code: displayCode,
                                      sku_id: firstSku ? firstSku.id : "",
                                      sku_code: firstSku ? (firstSku.skuCode || firstSku.itemCode || firstSku.skuName || "") : displayCode,
                                      uom: firstSku?.uom || firstSku?.unitOfMeasure || prod.unitOfMeasure || prod.uom || p.uom || "PCS",
                                      description: prod.description || firstSku?.skuDescription || "",
                                      base_price: prod.price || firstSku?.purchasePrice || firstSku?.price || "",
                                      cost_price: prod.costPrice || "",
                                      final_price: fp || prod.price || "",
                                    }));
                                    setProdSearch("");
                                    setProdDropOpen(false);
                                  }}
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.5,
                                    px: 2,
                                    py: 1.2,
                                    cursor: "pointer",
                                    background: isSelected ? C.accentLight : "transparent",
                                    borderBottom: idx < filtered.length - 1 ? `1px solid ${C.border}` : "none",
                                    "&:hover": { background: isSelected ? C.accentLight : "#f8faff" },
                                    transition: "background 0.1s"
                                  }}
                                >
                                  <Box sx={{ width: 34, height: 34, borderRadius: "8px", background: avatarColor + "18", border: `1.5px solid ${avatarColor}33`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    <Typography fontSize={13} fontWeight={800} color={avatarColor}>{initial}</Typography>
                                  </Box>
                                  <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                                      <Typography fontSize={13} fontWeight={700} color={isSelected ? C.accent : C.text} noWrap>{displayName}</Typography>
                                      {prod.status === "Active" && <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: C.green, flexShrink: 0 }} />}
                                    </Box>
                                    <Box sx={{ display: "flex", gap: 0.8, alignItems: "center", flexWrap: "wrap", mt: 0.3 }}>
                                      {displayCode && <Typography fontSize={10.5} color={C.mutedLight} sx={{ fontFamily: "monospace" }}>{displayCode}</Typography>}
                                      {displayCategory && <Chip size="small" label={displayCategory} sx={{ height: 18, fontSize: 9.5, fontWeight: 600, background: C.surfaceL, color: C.muted }} />}
                                      {skusForThis.length > 0 && (
                                        <Chip size="small" label={`${skusForThis.length} SKU${skusForThis.length > 1 ? "s" : ""}`} sx={{ height: 18, fontSize: 9.5, fontWeight: 700, background: "#ede9fe", color: "#6d28d9" }} />
                                      )}
                                    </Box>
                                  </Box>
                                  <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                                    {prod.price && <Typography fontSize={13} fontWeight={800} color={isSelected ? C.accent : C.green}>₹{prod.price}</Typography>}
                                  </Box>
                                  {isSelected && <CheckCircleIcon sx={{ color: C.accent, fontSize: 16, flexShrink: 0 }} />}
                                </Box>
                              );
                            });
                          })()}
                        </Box>
                      </Paper>
                    )}
                  </Box>
                )}
              </Box>

              {/* SKU Cell Picker (One Product Multiple SKUs) */}
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.6 }}>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec}>
                    Product SKU / Variant Cell Picker
                  </Typography>
                  {(() => {
                    const skus = getProductSkus(pliForm.product_id, pliForm.product_code, pliForm.product_name);
                    return skus.length > 0 ? (
                      <Chip size="small" label={`${skus.length} SKU variant(s) available`} sx={{ height: 19, fontSize: 10, fontWeight: 700, background: "#EEF2FF", color: C.accent }} />
                    ) : null;
                  })()}
                </Box>

                {(() => {
                  const skus = getProductSkus(pliForm.product_id, pliForm.product_code, pliForm.product_name);
                  if (skus.length > 0) {
                    return (
                      <FormControl size="small" fullWidth sx={{ ...inputSx, background: "#fff" }}>
                        <Select
                          value={pliForm.sku_id || ""}
                          displayEmpty
                          onChange={e => {
                            const selectedId = e.target.value;
                            const sel = skus.find(s => String(s.id) === String(selectedId));
                            if (sel) {
                              setPliForm(p => ({
                                ...p,
                                sku_id: sel.id,
                                sku_code: sel.skuCode || sel.itemCode || sel.skuName || "",
                                uom: sel.uom || sel.unitOfMeasure || p.uom || "PCS",
                                base_price: p.base_price || sel.purchasePrice || sel.price || "",
                                final_price: calcFinalPrice(p.base_price || sel.purchasePrice || sel.price || "", p.discount_type, p.discount_value),
                                description: sel.skuDescription || sel.description || p.description || "",
                              }));
                            } else {
                              setPliForm(p => ({ ...p, sku_id: "", sku_code: "" }));
                            }
                          }}
                        >
                          <MenuItem value="" sx={{ fontSize: 13, color: C.muted }}>
                            <em>-- Default Product SKU ({pliForm.product_code || "Master"}) --</em>
                          </MenuItem>
                          {skus.map(s => {
                            const code = s.skuCode || s.itemCode || `SKU-${s.id}`;
                            const name = s.itemName || s.skuName || s.productName || "";
                            const uom = s.uom || s.unitOfMeasure || "";
                            const price = s.purchasePrice || s.price || 0;
                            return (
                              <MenuItem key={s.id} value={s.id} sx={{ fontSize: 13, py: 1 }}>
                                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 2 }}>
                                  <Box>
                                    <Typography fontSize={13} fontWeight={700} color={C.text}>{code} {name ? `· ${name}` : ""}</Typography>
                                    {uom && <Typography fontSize={11} color={C.muted}>UOM: {uom}</Typography>}
                                  </Box>
                                  {price > 0 && <Chip size="small" label={`₹${price}`} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: C.greenLight, color: C.green }} />}
                                </Box>
                              </MenuItem>
                            );
                          })}
                        </Select>
                      </FormControl>
                    );
                  } else {
                    return (
                      <TextField
                        size="small"
                        fullWidth
                        placeholder="SKU Code (e.g. SKU-1001 or leave blank for default)"
                        value={pliForm.sku_code || ""}
                        onChange={e => setPliForm(p => ({ ...p, sku_code: e.target.value }))}
                        sx={inputSx}
                        helperText={pliForm.product_id ? "No sub-SKUs configured for this product in SKU Master. Using standard product code." : "Select a product above to view linked SKUs"}
                      />
                    );
                  }
                })()}
              </Box>
            </Paper>

            {/* SECTION 2: DESCRIPTION & UOM */}
            <Paper elevation={0} sx={{ p: 2.2, borderRadius: "12px", border: `1px solid ${C.border}`, background: "#fff" }}>
              <Typography fontSize={12} fontWeight={800} color={C.accent} textTransform="uppercase" letterSpacing="0.06em" mb={1.5}>
                2. Item Specifications & UOM
              </Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" }, gap: 2 }}>
                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Description / Notes
                  </Typography>
                  <TextField
                    size="small"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Product specification, packaging details or price list remarks…"
                    value={pliForm.description}
                    onChange={e => setPliForm(p => ({ ...p, description: e.target.value }))}
                    sx={{ ...inputSx, "& .MuiOutlinedInput-root": { ...inputSx["& .MuiOutlinedInput-root"], height: "auto" } }}
                  />
                </Box>
                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Unit of Measure (UOM)
                  </Typography>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="e.g. PCS, BOX, KG"
                    value={pliForm.uom || "PCS"}
                    onChange={e => setPliForm(p => ({ ...p, uom: e.target.value }))}
                    sx={inputSx}
                  />
                </Box>
              </Box>
            </Paper>

            {/* SECTION 3: PRICING & DISCOUNTS */}
            <Paper elevation={0} sx={{ p: 2.2, borderRadius: "12px", border: `1px solid ${C.border}`, background: "#fff" }}>
              <Typography fontSize={12} fontWeight={800} color={C.accent} textTransform="uppercase" letterSpacing="0.06em" mb={1.5}>
                3. Commercial Pricing & Discounts ({selectedPL?.currency || "INR"})
              </Typography>

              {/* Price row */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1.2fr" }, gap: 2, mb: 2 }}>
                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Base / List Price <span style={{ color: C.red }}>*</span>
                  </Typography>
                  <TextField
                    size="small"
                    type="number"
                    fullWidth
                    placeholder="0.00"
                    value={pliForm.base_price}
                    onChange={e => {
                      const val = e.target.value;
                      const fp = calcFinalPrice(val, pliForm.discount_type, pliForm.discount_value);
                      setPliForm(p => ({ ...p, base_price: val, final_price: fp }));
                    }}
                    sx={inputSx}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography fontSize={13} fontWeight={700} color={C.accent}>
                            {selectedPL?.currency === "USD" ? "$" : selectedPL?.currency === "EUR" ? "€" : selectedPL?.currency === "GBP" ? "£" : "₹"}
                          </Typography>
                        </InputAdornment>
                      )
                    }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Cost Price (Reference)
                  </Typography>
                  <TextField
                    size="small"
                    type="number"
                    fullWidth
                    placeholder="0.00"
                    value={pliForm.cost_price}
                    onChange={e => setPliForm(p => ({ ...p, cost_price: e.target.value }))}
                    sx={inputSx}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography fontSize={13} color={C.muted}>
                            {selectedPL?.currency === "USD" ? "$" : selectedPL?.currency === "EUR" ? "€" : selectedPL?.currency === "GBP" ? "£" : "₹"}
                          </Typography>
                        </InputAdornment>
                      )
                    }}
                  />
                </Box>

                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.green} mb={0.6}>
                    Final Net Price (Auto)
                  </Typography>
                  <Box sx={{
                    height: 40,
                    px: 2,
                    borderRadius: "9px",
                    background: "#ecfdf5",
                    border: `1.5px solid ${C.green}55`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between"
                  }}>
                    <Typography fontSize={11.5} fontWeight={700} color={C.green}>NET RATE</Typography>
                    <Typography fontSize={15} fontWeight={900} color={C.green}>
                      {selectedPL?.currency === "USD" ? "$" : selectedPL?.currency === "EUR" ? "€" : selectedPL?.currency === "GBP" ? "£" : "₹"}
                      {pliForm.final_price || pliForm.base_price || "0.00"}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Discount row */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Discount Type
                  </Typography>
                  <FormControl size="small" fullWidth sx={inputSx}>
                    <Select
                      value={pliForm.discount_type}
                      onChange={e => {
                        const dt = e.target.value;
                        const fp = calcFinalPrice(pliForm.base_price, dt, pliForm.discount_value);
                        setPliForm(p => ({ ...p, discount_type: dt, final_price: fp }));
                      }}
                    >
                      <MenuItem value="PERCENTAGE">Percentage (%)</MenuItem>
                      <MenuItem value="FIXED">Fixed Amount ({selectedPL?.currency === "USD" ? "$" : selectedPL?.currency === "EUR" ? "€" : selectedPL?.currency === "GBP" ? "£" : "₹"})</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Discount Value
                  </Typography>
                  <TextField
                    size="small"
                    type="number"
                    fullWidth
                    placeholder="0"
                    value={pliForm.discount_value}
                    onChange={e => {
                      const dv = e.target.value;
                      const fp = calcFinalPrice(pliForm.base_price, pliForm.discount_type, dv);
                      setPliForm(p => ({ ...p, discount_value: dv, final_price: fp }));
                    }}
                    sx={inputSx}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <Typography fontSize={12} fontWeight={700} color={C.muted}>
                            {pliForm.discount_type === "PERCENTAGE" ? "%" : (selectedPL?.currency === "USD" ? "$" : selectedPL?.currency === "EUR" ? "€" : selectedPL?.currency === "GBP" ? "£" : "₹")}
                          </Typography>
                        </InputAdornment>
                      )
                    }}
                  />
                </Box>
              </Box>
            </Paper>

            {/* SECTION 4: QUANTITY TIERS */}
            <Paper elevation={0} sx={{ p: 2.2, borderRadius: "12px", border: `1px solid ${C.border}`, background: "#fff" }}>
              <Typography fontSize={12} fontWeight={800} color={C.accent} textTransform="uppercase" letterSpacing="0.06em" mb={1.5}>
                4. Quantity Tier Limits
              </Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Minimum Quantity
                  </Typography>
                  <TextField
                    size="small"
                    type="number"
                    fullWidth
                    value={pliForm.min_quantity}
                    onChange={e => setPliForm(p => ({ ...p, min_quantity: e.target.value }))}
                    sx={inputSx}
                    inputProps={{ min: 1 }}
                  />
                </Box>
                <Box>
                  <Typography fontSize={11.5} fontWeight={700} color={C.textSec} mb={0.6}>
                    Maximum Quantity
                  </Typography>
                  <TextField
                    size="small"
                    type="number"
                    fullWidth
                    placeholder="Leave blank for no limit"
                    value={pliForm.max_quantity}
                    onChange={e => setPliForm(p => ({ ...p, max_quantity: e.target.value }))}
                    sx={inputSx}
                  />
                </Box>
              </Box>
            </Paper>
          </Box>
        </DialogContent>
        <Box sx={{ px: 3, py: 2, display: "flex", gap: 1.5, justifyContent: "flex-end", borderTop: `1px solid ${C.border}`, background: "#fff" }}>
          <Button
            onClick={() => { setPliDialog(false); setProdDropOpen(false); }}
            sx={{ textTransform: "none", color: C.muted, fontSize: 13, fontWeight: 600, px: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={savePLI}
            variant="contained"
            disabled={pliSaving}
            startIcon={pliSaving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              background: C.accentG,
              borderRadius: "8px",
              fontSize: 13,
              px: 3,
              py: 1,
              boxShadow: "0 4px 14px rgba(79,70,229,0.35)"
            }}
          >
            {pliSaving ? "Saving Pricing…" : "Save Product Pricing"}
          </Button>
        </Box>
      </Dialog>

      {/* TAX RULE HEADER DIALOG */}
      <Dialog open={txDialog} onClose={()=>setTxDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ borderRadius:C.radius, overflow:"hidden" } }}>
        <DialogHeader title={txEdit?"Edit Tax Rule":"New Tax Rule"} subtitle="Tax rule header" icon={ReceiptLongIcon} onClose={()=>setTxDialog(false)} />
        <DialogContent sx={{ pt:3, pb:1 }}>
          <Box sx={{ display:"flex", flexDirection:"column", gap:2 }}>
            <TextField size="small" label="Code" value={txForm.code} onChange={e=>setTxForm(p=>({...p,code:e.target.value}))} sx={inputSx} fullWidth InputProps={{ readOnly:true }} helperText="Auto-generated" />
            <TextField size="small" label="Tax Rule Key (optional)" placeholder="e.g. STATE=MH|CATEGORY=ELECTRONICS" value={txForm.tax_rule_key} onChange={e=>setTxForm(p=>({...p,tax_rule_key:e.target.value}))} sx={inputSx} fullWidth />
            <Box sx={{ display:"flex", gap:1.5 }}>
              <TextField size="small" type="date" label="Effective From *" InputLabelProps={{ shrink:true }} value={txForm.effective_from} onChange={e=>setTxForm(p=>({...p,effective_from:e.target.value}))} sx={inputSx} fullWidth />
              <TextField size="small" type="date" label="Effective To" InputLabelProps={{ shrink:true }} value={txForm.effective_to} onChange={e=>setTxForm(p=>({...p,effective_to:e.target.value}))} sx={inputSx} fullWidth />
            </Box>
            <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <TextField size="small" type="number" label="Priority" value={txForm.priority} onChange={e=>setTxForm(p=>({...p,priority:e.target.value}))} sx={{ ...inputSx, width:140 }} />
              <FormControlLabel control={<Switch checked={txForm.is_active} onChange={e=>setTxForm(p=>({...p,is_active:e.target.checked}))} />} label={<Typography fontSize={13} color={C.text}>Active</Typography>} />
            </Box>
          </Box>
        </DialogContent>
        <Box sx={{ px:3, py:2, display:"flex", gap:1, justifyContent:"flex-end", borderTop:`1px solid ${C.border}` }}>
          <Button onClick={()=>setTxDialog(false)} sx={{ textTransform:"none", color:C.muted, fontSize:13 }}>Cancel</Button>
          <Button onClick={saveTX} variant="contained" disabled={txSaving} startIcon={txSaving?<CircularProgress size={14} color="inherit" />:<SaveIcon />}
            sx={{ textTransform:"none", fontWeight:700, background:C.accentG, borderRadius:"8px", fontSize:13 }}>
            {txSaving?"Saving…":"Save"}
          </Button>
        </Box>
      </Dialog>

      {/* TAX RULE DETAIL DIALOG */}
      <Dialog open={tdDialog} onClose={()=>setTdDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ borderRadius:C.radius, overflow:"hidden" } }}>
        <DialogHeader title={tdEdit?"Edit Tax Slab":"New Tax Slab"} subtitle={`Tax rule detail · ${selectedTX?.code || ""}`} icon={ReceiptLongIcon} onClose={()=>setTdDialog(false)} />
        <DialogContent sx={{ pt:3, pb:1 }}>
          <Box sx={{ display:"flex", flexDirection:"column", gap:2 }}>
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Tax Type</InputLabel>
              <Select label="Tax Type" value={tdForm.tax_type} onChange={e=>onTaxTypeChange(e.target.value)}>
                {TAX_TYPES.map(t=>(
                  <MenuItem key={t.value} value={t.value} sx={{ fontSize:13 }}>
                    {t.label} <Typography component="span" fontSize={11} color={C.mutedLight} ml={0.7}>({t.countryLabel})</Typography>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box sx={{ display:"flex", gap:1.5 }}>
              <TextField size="small" label="HSN Code" value={tdForm.hsn_code} onChange={e=>setTdForm(p=>({...p,hsn_code:e.target.value}))} sx={inputSx} fullWidth />
              <TextField size="small" label="Customer Group" value={tdForm.customer_group} onChange={e=>setTdForm(p=>({...p,customer_group:e.target.value}))} sx={inputSx} fullWidth />
            </Box>
            <Box sx={{ display:"flex", gap:1.5 }}>
              <TextField size="small" label={taxTypeConfig(tdForm.tax_type).stateLabels.origin} placeholder="e.g. Maharashtra" value={tdForm.origin_state} onChange={e=>setTdForm(p=>({...p,origin_state:e.target.value}))} sx={inputSx} fullWidth />
              <TextField size="small" label={taxTypeConfig(tdForm.tax_type).stateLabels.dest} placeholder="e.g. Maharashtra" value={tdForm.dest_state} onChange={e=>setTdForm(p=>({...p,dest_state:e.target.value}))} sx={inputSx} fullWidth />
            </Box>
            {tdForm.tax_type === "GST" && (
              <FormControl size="small" fullWidth sx={inputSx}>
                <InputLabel>GST Registration Type</InputLabel>
                <Select label="GST Registration Type" value={tdForm.gst_registration_type} onChange={e=>setTdForm(p=>({...p,gst_registration_type:e.target.value}))}>
                  <MenuItem value="">Any</MenuItem>
                  <MenuItem value="REGISTERED">REGISTERED</MenuItem>
                  <MenuItem value="UNREGISTERED">UNREGISTERED</MenuItem>
                  <MenuItem value="COMPOSITION">COMPOSITION</MenuItem>
                  <MenuItem value="SEZ">SEZ</MenuItem>
                </Select>
              </FormControl>
            )}
            <Divider><Typography fontSize={11} color={C.mutedLight}>
              {tdForm.tax_type === "GST" ? "GST Split (leave blank to auto-split total rate by state)" : `${TAX_TYPES.find(t=>t.value===tdForm.tax_type)?.label || "Tax"} Rate`}
            </Typography></Divider>
            <Box sx={{ display:"flex", gap:1.5 }}>
              <TextField size="small" type="number" label="Total Tax Rate %" value={tdForm.tax_rate} onChange={e=>setTdForm(p=>({...p,tax_rate:e.target.value}))} sx={inputSx} fullWidth />
              <TextField size="small" type="number" label="Cess %" value={tdForm.cess_rate} onChange={e=>setTdForm(p=>({...p,cess_rate:e.target.value}))} sx={inputSx} fullWidth />
            </Box>
            {/* Split fields change per tax type — GST keeps CGST/SGST/IGST, others swap in automatically */}
            {tdForm.tax_type === "GST" && (
              <Box sx={{ display:"flex", gap:1.5 }}>
                <TextField size="small" type="number" label="CGST %" value={tdForm.cgst_rate} onChange={e=>setTdForm(p=>({...p,cgst_rate:e.target.value}))} sx={inputSx} fullWidth />
                <TextField size="small" type="number" label="SGST %" value={tdForm.sgst_rate} onChange={e=>setTdForm(p=>({...p,sgst_rate:e.target.value}))} sx={inputSx} fullWidth />
                <TextField size="small" type="number" label="IGST %" value={tdForm.igst_rate} onChange={e=>setTdForm(p=>({...p,igst_rate:e.target.value}))} sx={inputSx} fullWidth />
              </Box>
            )}
            {tdForm.tax_type === "SALES_TAX" && (
              <Box sx={{ display:"flex", gap:1.5 }}>
                <TextField size="small" type="number" label="State Tax %" value={tdForm.state_tax_rate} onChange={e=>setTdForm(p=>({...p,state_tax_rate:e.target.value}))} sx={inputSx} fullWidth />
                <TextField size="small" type="number" label="Local Tax %" value={tdForm.local_tax_rate} onChange={e=>setTdForm(p=>({...p,local_tax_rate:e.target.value}))} sx={inputSx} fullWidth />
              </Box>
            )}
            {(tdForm.tax_type === "VAT" || tdForm.tax_type === "HST" || tdForm.tax_type === "CONSUMPTION_TAX") && (
              <Typography fontSize={11} color={C.mutedLight}>
                {taxTypeConfig(tdForm.tax_type).splitFields[0].label} uses the Total Tax Rate field above — no further split needed for {TAX_TYPES.find(t=>t.value===tdForm.tax_type)?.label}.
              </Typography>
            )}
            <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <TextField size="small" type="number" label="Priority" value={tdForm.priority} onChange={e=>setTdForm(p=>({...p,priority:e.target.value}))} sx={{ ...inputSx, width:140 }} />
              <FormControlLabel control={<Switch checked={tdForm.is_active} onChange={e=>setTdForm(p=>({...p,is_active:e.target.checked}))} />} label={<Typography fontSize={13} color={C.text}>Active</Typography>} />
            </Box>
          </Box>
        </DialogContent>
        <Box sx={{ px:3, py:2, display:"flex", gap:1, justifyContent:"flex-end", borderTop:`1px solid ${C.border}` }}>
          <Button onClick={()=>setTdDialog(false)} sx={{ textTransform:"none", color:C.muted, fontSize:13 }}>Cancel</Button>
          <Button onClick={saveTD} variant="contained" disabled={tdSaving} startIcon={tdSaving?<CircularProgress size={14} color="inherit" />:<SaveIcon />}
            sx={{ textTransform:"none", fontWeight:700, background:C.accentG, borderRadius:"8px", fontSize:13 }}>
            {tdSaving?"Saving…":"Save"}
          </Button>
        </Box>
      </Dialog>

      {/* DELETE CONFIRMATION */}
      <Dialog open={deleteDialog.open} onClose={()=>setDeleteDialog(d=>({...d,open:false}))} maxWidth="xs" fullWidth PaperProps={{ sx:{ borderRadius:C.radius, overflow:"hidden" } }}>
        <Box sx={{ background:"#fef2f2", px:3, py:2.2, display:"flex", alignItems:"center", gap:1.5 }}>
          <Box sx={{ width:36, height:36, borderRadius:"50%", background:"#fee2e2", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <WarningAmberIcon sx={{ color:C.red, fontSize:20 }} />
          </Box>
          <Box>
            <Typography fontWeight={700} fontSize={15} color={C.red}>{deleteDialog.title}</Typography>
            <Typography fontSize={11} color="#b91c1c">This action cannot be undone</Typography>
          </Box>
        </Box>
        <Box sx={{ px:3, py:2.5 }}><Typography fontSize={13} color={C.textSec} lineHeight={1.6}>{deleteDialog.message}</Typography></Box>
        <Box sx={{ px:3, pb:2.5, display:"flex", gap:1, justifyContent:"flex-end" }}>
          <Button onClick={()=>setDeleteDialog(d=>({...d,open:false}))} sx={{ textTransform:"none", color:C.muted, fontSize:13, border:`1px solid ${C.border}`, borderRadius:"8px", px:2 }}>Cancel</Button>
          <Button onClick={()=>{ deleteDialog.onConfirm?.(); setDeleteDialog(d=>({...d,open:false})); }} variant="contained"
            sx={{ textTransform:"none", fontWeight:700, fontSize:13, background:C.red, borderRadius:"8px", px:2, "&:hover":{ background:"#b91c1c" } }}>
            Delete
          </Button>
        </Box>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={()=>setSnack(p=>({...p,open:false}))} anchorOrigin={{ vertical:"bottom", horizontal:"center" }}>
        <Alert severity={snack.sev} sx={{ borderRadius:"10px", fontWeight:600 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}