import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import ReactDOM from "react-dom";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton,
  Snackbar, Alert, Chip, Tooltip, CircularProgress,
} from "@mui/material";
import AddIcon              from "@mui/icons-material/Add";
import EditIcon             from "@mui/icons-material/Edit";
import DeleteIcon           from "@mui/icons-material/Delete";
import ShoppingCartIcon     from "@mui/icons-material/ShoppingCart";
import CloseIcon            from "@mui/icons-material/Close";
import SearchIcon           from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckIcon            from "@mui/icons-material/Check";
import WarningAmberIcon     from "@mui/icons-material/WarningAmber";
import UploadFileIcon       from "@mui/icons-material/UploadFile";
import DownloadIcon         from "@mui/icons-material/Download";
import ArrowBackIcon        from "@mui/icons-material/ArrowBack";
import VisibilityIcon       from "@mui/icons-material/Visibility";
import ReceiptLongIcon      from "@mui/icons-material/ReceiptLong";
import PrintIcon            from "@mui/icons-material/Print";
import SyncIcon             from "@mui/icons-material/Sync";
import { useNavigate }       from "react-router-dom";
import api from "../../api/api";
import { getAuthItem } from "../../auth/authUtils";
import { getDropdownValues } from "../../data/dropdownService";
import { CRM } from "../../components/crmTheme";
import { useCurrencyList } from "../../api/useCurrency";
import CurrencyField from "../../components/CurrencyField";

// ─── Fallback values ──────────────────────────────────────────────────────────
const FB = {
  SO_STATUS:        ["Draft", "Sent for Approval", "Approved", "Rejected", "Cancelled"],
  SO_SEGMENT1:      ["Logistics", "Manufacturing", "Retail", "Healthcare"],
  SO_SEGMENT2:      ["Motor Manufacturer", "FMCG", "Pharma", "Auto"],
  PAYMENT_TERMS:    ["None", "Net 30", "Net 60", "Net 90", "Immediate"],
  SO_SCOPE:         ["-None-", "Full", "Partial", "AMC", "SIM"],
  FREIGHT_BY:       ["-None-", "Air", "Sea", "Road", "Courier"],
  CUSTOMER_TYPE:    ["-None-", "Direct", "Indirect", "Partner"],
  TYPE_OF_INVOICING:["-None-", "Monthly", "Milestone", "One-Time"],
  NEW_PO_TYPE:      ["None", "New", "Renewal", "Extension"],
  TYPE_OF_SALE:     ["-None-", "New", "Renewal", "Upgrade"],
  ORDER_CHANNEL:    ["POS", "Web", "App", "WhatsApp", "Phone"],
  FULFILLMENT_TYPE: ["Delivery", "Pickup", "Dark Store", "Click & Collect"],
  PAYMENT_STATUS:   ["Paid", "Pending", "COD", "Partially Paid"],
  SHIPMENT_STATUS:  ["Pending", "Packed", "Shipped", "Out for Delivery", "Delivered", "Returned"],
  IS_IMPLEMENTATION:["-None-", "Yes", "No"],
};

const STATUS_META = {
  Draft:              { bg: "linear-gradient(135deg,#F1F5F9,#E2E8F0)", color: "#475569", border: "#CBD5E1", glow: "rgba(71,85,105,0.15)" },
  "Sent for Approval":{ bg: "linear-gradient(135deg,#FFF7ED,#FED7AA)", color: "#C2410C", border: "#FED7AA", glow: "rgba(194,65,12,0.2)" },
  Approved:           { bg: "linear-gradient(135deg,#F0FDF4,#BBF7D0)", color: "#16A34A", border: "#86EFAC", glow: "rgba(22,163,74,0.2)" },
  Rejected:           { bg: "linear-gradient(135deg,#FEF2F2,#FECACA)", color: "#DC2626", border: "#FCA5A5", glow: "rgba(220,38,38,0.2)" },
  Cancelled:          { bg: "linear-gradient(135deg,#F8FAFC,#F1F5F9)", color: "#64748B", border: "#E2E8F0", glow: "rgba(100,116,139,0.15)" },
};

export const SO_TYPES = [
  "Standard Sales Order",
  "Cash Sale",
  "Rush Order",
  "Free-of-Charge / Sample Order",
  "Returns (RE)",
];

export const SO_TYPE_META = {
  "Standard Sales Order":           { bg: "#EFF6FF", color: "#1D4ED8", border: "#BFDBFE" },
  "Cash Sale":                      { bg: "#F0FDF4", color: "#15803D", border: "#BBF7D0" },
  "Rush Order":                     { bg: "#FFFBEB", color: "#B45309", border: "#FDE68A" },
  "Free-of-Charge / Sample Order":  { bg: "#FAF5FF", color: "#7E22CE", border: "#E9D5FF" },
  "Returns (RE)":                   { bg: "#FEF2F2", color: "#B91C1C", border: "#FECACA" },
};

const EMPTY_ITEM = {
  month: "", product_id: "", product_name: "", type_of_sale: "",
  sap_item_code: "", sap_sku: "", qty: "", price: "", description: "",
};

const mkEmpty = () => ({
  id: null, dealId: "",
  sales_order_type: "Standard Sales Order",
  price_list_id: "",
  price_list_name: "",
  work_order_ref: "",
  so_owner: "", quote_name: "", sap_customer_code: "", subject: "",
  so_creation_date: new Date().toISOString().slice(0, 10),
  currency: "INR", exchange_rate: "1", currency_source: "DEFAULT",
  segment1: "", segment2: "",
  zone: "", amc_sim_platform_date: "", payment_terms: "",
  delivery_terms: "", freight_by: "", scope: "",
  type_of_invoicing: "", customer_type: "",
  purchase_order: "", po_date: "", po_copy: "", new_po_type: "",
  sap_billing_address: "", sap_shipping_address: "",
  billing_address2: "", shipping_address2: "",
  commission_pct: "", terms_and_conditions: "", commission_terms: "",
  is_implementation: "", implementation_terms: "",
  company: "", contact_name: "", campaign: "", partner: "",
  bill_to: "", end_customer: "", referral_partner: "", due_date: "",
  status: "Approved", reason_for_approval: "", description: "",
  sap_so_number: "", reason_for_not_booking: "",
  sub_total: 0, discount: 0, adjustment: 0, grand_total: 0,
  ordered_items_json: "[]",
  order_channel: "", cart_id: "", fulfillment_type: "",
  b2c_customer_id: "", store_id: "", payment_status: "", shipment_status: "",
});

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n || 0);

const calcTotals = (items, discount = 0, adjustment = 0) => {
  const sub = items.reduce((s, r) => s + Number(r.price || 0) * Number(r.qty || 1), 0);
  return { sub_total: +sub.toFixed(2), grand_total: +(sub - Number(discount || 0) + Number(adjustment || 0)).toFixed(2) };
};

const normaliseRow = (so) => {
  const activeOrg = getAuthItem("orgName") || localStorage.getItem("orgName") || "";
  const rawComp = so.company ?? so.companyName ?? "";
  const resolvedCompany = (rawComp && rawComp !== "Central Logistics Hub" && rawComp !== "BizCore Retail")
    ? rawComp
    : (activeOrg || rawComp);

  return {
    ...so,
    grand_total:      so.grand_total      ?? so.grandTotal      ?? 0,
    sub_total:        so.sub_total        ?? so.subTotal        ?? 0,
    contact_name:     so.contact_name     ?? so.contactName     ?? "",
    company:          resolvedCompany,
    so_creation_date: so.so_creation_date ?? so.soCreationDate  ?? "",
    due_date:         so.due_date         ?? so.dueDate         ?? "",
    status:           so.status           ?? "Approved",
    sales_order_type: so.sales_order_type ?? so.salesOrderType ?? "Standard Sales Order",
    work_order_ref:   so.work_order_ref   ?? so.workOrderRef    ?? "",
    price_list_id:    so.price_list_id    ?? so.priceListId     ?? "",
    price_list_name:  so.price_list_name  ?? so.priceListName   ?? "",
    account_id:       so.account_id       ?? so.accountId       ?? null,
  };
};

const useLookupOr = (getValues, key) => {
  const vals = getValues(key);
  return vals.length > 0 ? vals : (FB[key] || []);
};

const FF = "'DM Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

// ─── CSV/XLSX Bulk Upload Parser ──────────────────────────────────────────────
function parseCSVText(text) {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, "").toLowerCase().replace(/ /g, "_"));
  return lines.slice(1).filter(l => l.trim() && !l.trim().startsWith("#")).map(line => {
    const vals = []; let cur = "", inQ = false;
    for (const c of line) {
      if (c === '"') { inQ = !inQ; }
      else if (c === "," && !inQ) { vals.push(cur.trim()); cur = ""; }
      else { cur += c; }
    }
    vals.push(cur.trim());
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] !== undefined ? vals[i] : ""; });
    return obj;
  });
}

async function loadXLSXLib() {
  if (window.XLSX) return;
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload = res; s.onerror = () => rej(new Error("Failed to load XLSX library."));
    document.head.appendChild(s);
  });
}

async function parseXLSXFile(file) {
  await loadXLSXLib();
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = window.XLSX.read(e.target.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        res(window.XLSX.utils.sheet_to_json(ws, { defval: "" }).map(row => {
          const obj = {};
          Object.keys(row).forEach(k => { obj[k.toLowerCase().trim().replace(/ /g, "_")] = String(row[k] ?? ""); });
          return obj;
        }));
      } catch (err) { rej(err); }
    };
    reader.onerror = () => rej(new Error("Failed to read file."));
    reader.readAsBinaryString(file);
  });
}

// Maps a CSV row → SO form object
function rowToSOForm(row) {
  return {
    ...mkEmpty(),
    dealId:            row.deal_id || row.dealid || row.deal_name || "",  // deal_name resolved later in handleBulkGridSave
    deal_name:         row.deal_name || "",   // kept for name-based resolution
    subject:           row.subject || row.so_number || "",
    so_owner:          row.so_owner || row.sales_order_owner || "",
    company:           row.company || row.company_name || "",
    contact_name:      row.contact_name || row.contact || "",
    status:            row.status || "Approved",
    so_creation_date:  row.so_creation_date || new Date().toISOString().slice(0, 10),
    due_date:          row.due_date || "",
    currency:          row.currency || "INR",
    exchange_rate:     row.exchange_rate || "1",
    quote_name:        row.quote_name || "",
    sap_customer_code: row.sap_customer_code || "",
    partner:           row.partner || "",
    bill_to:           row.bill_to || "",
    end_customer:      row.end_customer || "",
    referral_partner:  row.referral_partner || "",
    segment1:          row.segment1 || "",
    segment2:          row.segment2 || "",
    zone:              row.zone || "",
    payment_terms:     row.payment_terms || "",
    delivery_terms:    row.delivery_terms || "",
    freight_by:        row.freight_by || "",
    scope:             row.scope || "",
    type_of_invoicing: row.type_of_invoicing || "",
    customer_type:     row.customer_type || "",
    purchase_order:    row.purchase_order || row.po_number || "",
    po_date:           row.po_date || "",
    commission_pct:    row.commission_pct || "",
    terms_and_conditions: row.terms_and_conditions || "",
    description:       row.description || "",
    sap_billing_address:  row.sap_billing_address || "",
    sap_shipping_address: row.sap_shipping_address || "",
    discount:          Number(row.discount || 0),
    adjustment:        Number(row.adjustment || 0),
  };
}

// ─── Animated KPI Card ────────────────────────────────────────────────────────
function KpiCard({ label, val, grad, icon, delay = 0 }) {
  const [displayed, setDisplayed] = useState(0);
  const isNum = typeof val === "number";

  useEffect(() => {
    if (!isNum) return;
    let start = 0;
    const end = val;
    const duration = 900;
    const step = 16;
    const increment = end / (duration / step);
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        start = Math.min(start + increment, end);
        setDisplayed(Math.round(start));
        if (start >= end) clearInterval(interval);
      }, step);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(timer);
  }, [val, isNum, delay]);

  return (
    <Box sx={{
      background: grad, borderRadius: "18px", p: 2.5,
      display: "flex", alignItems: "center", gap: 2,
      boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
      position: "relative", overflow: "hidden",
      transition: "transform 0.2s, box-shadow 0.2s",
      "&:hover": { transform: "translateY(-4px)", boxShadow: "0 16px 40px rgba(0,0,0,0.25)" },
      "&::after": {
        content: '""', position: "absolute", right: -20, top: -20,
        width: 100, height: 100, borderRadius: "50%",
        background: "rgba(255,255,255,0.08)", pointerEvents: "none",
      }
    }}>
      <Box sx={{
        width: 52, height: 52, borderRadius: "14px",
        background: "rgba(255,255,255,0.18)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 26, flexShrink: 0,
        backdropFilter: "blur(8px)",
        border: "1px solid rgba(255,255,255,0.25)",
      }}>{icon}</Box>
      <Box>
        <Typography sx={{ color: "rgba(255,255,255,0.75)", fontSize: "10.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", fontFamily: FF }}>{label}</Typography>
        <Typography sx={{ color: "#fff", fontSize: "22px", fontWeight: 800, mt: 0.3, fontFamily: FF, letterSpacing: "-0.5px" }}>
          {isNum ? displayed : val}
        </Typography>
      </Box>
    </Box>
  );
}

// ─── StatusChip ───────────────────────────────────────────────────────────────
const StatusChip = ({ status }) => {
  const m = STATUS_META[status] || STATUS_META.Draft;
  return (
    <Chip label={status || "Draft"} size="small" sx={{
      background: m.bg, color: m.color, border: `1.5px solid ${m.border}`,
      fontWeight: 700, fontSize: "11px", borderRadius: "8px", height: 24,
      fontFamily: FF, boxShadow: `0 2px 8px ${m.glow}`,
      "& .MuiChip-label": { px: "10px" },
    }} />
  );
};

// ─── getProductSkus Helper ───────────────────────────────────────────────────
function getProductSkus(prod, variants = []) {
  if (!prod) return [];
  const set = new Set();
  const matchingVars = variants.filter((v) => String(v.productId || v.product_id) === String(prod.id));
  matchingVars.forEach((v) => {
    if (v.sku && String(v.sku).trim()) set.add(String(v.sku).trim());
    if (v.barcode && String(v.barcode).trim()) set.add(String(v.barcode).trim());
  });
  if (prod.sku && String(prod.sku).trim()) set.add(String(prod.sku).trim());
  if (Array.isArray(prod.skus)) {
    prod.skus.forEach((s) => {
      const val = typeof s === "string" ? s : s?.sku;
      if (val && String(val).trim()) set.add(String(val).trim());
    });
  }
  if (prod.barcode && String(prod.barcode).trim()) set.add(String(prod.barcode).trim());
  if (prod.product_code && String(prod.product_code).trim()) set.add(String(prod.product_code).trim());
  return Array.from(set);
}

// ─── SearchableSelect ─────────────────────────────────────────────────────────
function SearchableSelect({ label, value, onChange, options, placeholder, required, getLabel, getValue }) {
  const [open,  setOpen]  = useState(false);
  const [query, setQuery] = useState("");
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 240 });
  const ref = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const getL = getLabel || ((o) => o.label || String(o));
  const getV = getValue || ((o) => (o.value !== undefined ? o.value : o));
  const filtered = useMemo(() => options.filter((o) => getL(o).toLowerCase().includes(query.toLowerCase())), [options, query]);
  const selected = options.find((o) => String(getV(o)) === String(value));
  const displayLabel = selected ? getL(selected) : "";

  const updateCoords = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 240),
      });
    }
  };

  useEffect(() => {
    if (open) {
      updateCoords();
      window.addEventListener("resize", updateCoords);
      window.addEventListener("scroll", updateCoords, true);
    }
    return () => {
      window.removeEventListener("resize", updateCoords);
      window.removeEventListener("scroll", updateCoords, true);
    };
  }, [open]);

  useEffect(() => {
    const h = (e) => {
      if (
        ref.current && !ref.current.contains(e.target) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", width: "100%" }}>
      <div onClick={() => { setOpen(true); setQuery(""); updateCoords(); setTimeout(() => inputRef.current?.focus(), 60); }}
        style={{
          width: "100%", boxSizing: "border-box",
          border: open ? "2px solid #059669" : "1.5px solid #CBD5E1",
          borderRadius: 10, padding: "8px 36px 8px 12px", fontSize: 13,
          color: displayLabel ? "#1E293B" : "#94A3B8", background: "#fff",
          cursor: "pointer", display: "flex", alignItems: "center",
          userSelect: "none", minHeight: 40,
          boxShadow: open ? "0 0 0 4px rgba(5,150,105,0.12)" : "none",
          transition: "all 0.15s", fontFamily: FF,
        }}>
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {displayLabel || placeholder || `Select ${label}`}
        </span>
        <KeyboardArrowDownIcon style={{
          position: "absolute", right: 8, top: "50%",
          transform: `translateY(-50%) rotate(${open ? 180 : 0}deg)`,
          transition: "transform 0.2s", color: open ? "#059669" : "#94A3B8", fontSize: 18,
        }} />
      </div>
      {open && ReactDOM.createPortal(
        <div ref={dropdownRef} style={{
          position: "fixed", top: coords.top, left: coords.left, width: coords.width,
          background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: 12,
          boxShadow: "0 16px 48px rgba(15,23,42,0.22)", zIndex: 999999, overflow: "hidden", fontFamily: FF,
        }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", gap: 6, background: "#FAFAFA" }}>
            <SearchIcon style={{ color: "#94A3B8", fontSize: 15, flexShrink: 0 }} />
            <input ref={inputRef} type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…"
              style={{ border: "none", outline: "none", background: "transparent", fontSize: 13, color: "#1E293B", width: "100%", fontFamily: FF }} />
            {query && <button onClick={() => setQuery("")} style={{ border: "none", background: "none", cursor: "pointer", color: "#94A3B8", padding: 0, fontSize: 13 }}>✕</button>}
          </div>
          <div style={{ maxHeight: 220, overflowY: "auto" }}>
            {!required && (
              <div onClick={() => { onChange(""); setOpen(false); setQuery(""); }}
                style={{ padding: "8px 12px", fontSize: 13, color: "#94A3B8", cursor: "pointer", borderBottom: "1px solid #F8FAFC", fontStyle: "italic" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "#F8FAFC"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>— None —</div>
            )}
            {filtered.length === 0 ? (
              <div style={{ padding: "14px 12px", fontSize: 13, color: "#94A3B8", textAlign: "center" }}>No results</div>
            ) : filtered.map((opt, idx) => {
              const isSel = String(getV(opt)) === String(value);
              return (
                <div key={idx} onClick={() => { onChange(String(getV(opt))); setOpen(false); setQuery(""); }}
                  style={{ padding: "8px 12px", fontSize: 13, color: isSel ? "#059669" : "#1E293B", cursor: "pointer", background: isSel ? "#ECFDF5" : "#fff", fontWeight: isSel ? 700 : 400, borderBottom: idx < filtered.length - 1 ? "1px solid #F8FAFC" : "none", display: "flex", alignItems: "center", justifyContent: "space-between" }}
                  onMouseEnter={(e) => { if (!isSel) e.currentTarget.style.background = "#F8FAFC"; }}
                  onMouseLeave={(e) => { if (!isSel) e.currentTarget.style.background = isSel ? "#ECFDF5" : "#fff"; }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getL(opt)}</span>
                  {isSel && <CheckIcon style={{ fontSize: 14, color: "#059669", flexShrink: 0 }} />}
                </div>
              );
            })}
          </div>
          <div style={{ padding: "5px 12px", borderTop: "1px solid #F1F5F9", background: "#FAFAFA", fontSize: 11, color: "#94A3B8", textAlign: "right" }}>
            {filtered.length} of {options.length}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// ─── Bulk Upload Dialog ───────────────────────────────────────────────────────
function BulkUploadDialog({ open, onClose, onParsed }) {
  const [file, setFile]       = useState(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError]     = useState("");
  const fileInputRef          = useRef(null);

  useEffect(() => { if (!open) { setFile(null); setDragging(false); setParsing(false); setError(""); } }, [open]);

  const validateAndSet = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx"].includes(ext)) { setError("Only .csv or .xlsx files are supported."); return; }
    setFile(f); setError("");
  };

  const handleParse = async () => {
    if (!file || parsing) return;
    setParsing(true); setError("");
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      let rows = ext === "csv" ? parseCSVText(await file.text()) : await parseXLSXFile(file);
      if (rows.length === 0) { setError("No data rows found."); setParsing(false); return; }
      if (rows.length > 500) { setError(`Max 500 rows. Your file has ${rows.length}.`); setParsing(false); return; }
      const valid = rows.filter(r => (r.subject || r.so_number || "").trim() || (r.deal_id || "").trim()).map(rowToSOForm);
      if (valid.length === 0) { setError("No valid rows. 'subject' or 'deal_id' column is required."); setParsing(false); return; }
      onParsed(valid);
      onClose();
    } catch (err) { setError("Could not parse file: " + err.message); }
    setParsing(false);
  };

  const SAMPLE_COLS = ["deal_id ★","subject ★","so_owner","company","contact_name","status","so_creation_date","due_date","currency","partner","payment_terms","description"];

  if (!open) return null;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.7)", zIndex: 99998, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "min(580px,95vw)", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.3)", fontFamily: FF }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <UploadFileIcon style={{ color: "#fff", fontSize: 22 }} />
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, fontFamily: FF }}>Bulk Upload Sales Orders</div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11.5, fontFamily: FF }}>Upload CSV or XLSX — review each in edit mode</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 8, color: "#fff", cursor: "pointer", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CloseIcon style={{ fontSize: 16 }} />
          </button>
        </div>

        <div style={{ padding: "22px 24px" }}>
          {/* How it works */}
          <div style={{ background: "linear-gradient(135deg,#F0FDF4,#ECFDF5)", border: "1.5px solid #86EFAC", borderRadius: 12, padding: "12px 16px", marginBottom: 18 }}>
            <div style={{ fontWeight: 700, color: "#065F46", fontSize: 13, marginBottom: 5 }}>ℹ️ How bulk upload works</div>
            <div style={{ fontSize: 12, color: "#166534", lineHeight: 1.7 }}>
              Each row opens in the <strong>Create Sales Order form</strong> (edit mode) so you can review and adjust before saving. All data from your file is pre-filled.
            </div>
          </div>

          {/* Required columns */}
          <div style={{ background: "#F8FAFC", border: "1.5px solid #E2E8F0", borderRadius: 12, padding: "12px 16px", marginBottom: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Supported Columns</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {SAMPLE_COLS.map(col => (
                <span key={col} style={{
                  fontSize: 11, padding: "3px 10px", borderRadius: 20,
                  background: col.includes("★") ? "#DCFCE7" : "#F1F5F9",
                  color: col.includes("★") ? "#15803D" : "#475569",
                  fontWeight: col.includes("★") ? 800 : 500,
                  border: col.includes("★") ? "1px solid #86EFAC" : "1px solid #E2E8F0",
                }}>{col}</span>
              ))}
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); validateAndSet(e.dataTransfer.files[0]); }}
            onClick={() => !parsing && fileInputRef.current?.click()}
            style={{
              border: `2.5px dashed ${dragging ? "#059669" : file ? "#22C55E" : "#CBD5E1"}`,
              borderRadius: 14, padding: "32px 20px", textAlign: "center",
              cursor: parsing ? "not-allowed" : "pointer",
              background: dragging ? "#F0FDF4" : file ? "#F0FDF4" : "#FAFAFA",
              transition: "all 0.2s ease", marginBottom: 16,
            }}
          >
            <input ref={fileInputRef} type="file" accept=".csv,.xlsx" style={{ display: "none" }}
              onChange={(e) => { if (e.target.files[0]) validateAndSet(e.target.files[0]); e.target.value = ""; }} />
            {file ? (
              <>
                <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#15803D", fontFamily: FF }}>{file.name}</div>
                <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 4, fontFamily: FF }}>Click to change file</div>
              </>
            ) : (
              <>
                <UploadFileIcon style={{ fontSize: 48, color: "#94A3B8", marginBottom: 10 }} />
                <div style={{ fontSize: 14, fontWeight: 700, color: "#475569", fontFamily: FF }}>Drag & drop your CSV or XLSX here</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 6, fontFamily: FF }}>or click to browse &nbsp;•&nbsp; Max 500 rows</div>
              </>
            )}
          </div>

          {error && (
            <div style={{ fontSize: 12.5, color: "#DC2626", background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontFamily: FF }}>
              ⚠️ {error}
            </div>
          )}

          {/* Download sample */}
          <button
            onClick={() => {
              const csvHeaders = "deal_id,deal_name,subject,so_owner,company,contact_name,status,so_creation_date,due_date,currency,partner,payment_terms,description";
              const csvSample  = "# Use deal_id (number) OR deal_name (text) - either works";
              const csvSample2 = ",IoT Fleet Tracker Deal,SO-Fleet-001,Himanshu,Tata Motors Ltd,Rajesh Kumar,Draft,2026-05-01,2026-06-30,INR,ABC Partners,Net 30,Sample Sales Order";
              const blankRows  = Array(5).fill(",,,,,,,,,,,,").join("\n");
              const csvContent = [csvHeaders, csvSample, csvSample2, blankRows].join("\n");
              const blob = new Blob([csvContent], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a"); a.href = url; a.download = "sample_salesorder.csv"; a.click();
            }}
            style={{ background: "none", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "8px 16px", fontSize: 12.5, color: "#475569", cursor: "pointer", fontFamily: FF, display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <DownloadIcon style={{ fontSize: 16 }} /> Download Sample CSV
          </button>
        </div>

        {/* Footer */}
        <div style={{ padding: "14px 24px", borderTop: "1px solid #F1F5F9", display: "flex", justifyContent: "flex-end", gap: 10, background: "#FAFAFA" }}>
          <button onClick={onClose} style={{ padding: "9px 22px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "#fff", color: "#374151", fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: FF }}>Cancel</button>
          <button onClick={handleParse} disabled={!file || parsing}
            style={{
              padding: "9px 26px", borderRadius: 10, border: "none",
              background: !file || parsing ? "#E2E8F0" : "linear-gradient(135deg,#059669,#065F46)",
              color: !file || parsing ? "#94A3B8" : "#fff", fontWeight: 700, fontSize: 13,
              cursor: !file || parsing ? "not-allowed" : "pointer", fontFamily: FF,
              display: "flex", alignItems: "center", gap: 8,
            }}>
            {parsing ? <><CircularProgress size={14} color="inherit" /> Parsing…</> : <><UploadFileIcon style={{ fontSize: 16 }} /> Upload & Preview</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── DeleteConfirmModal ───────────────────────────────────────────────────────
function DeleteConfirmModal({ soSubject, onConfirm, onCancel }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#fff", borderRadius: 16, width: "min(420px,94vw)", boxShadow: "0 20px 60px rgba(0,0,0,0.25)", overflow: "hidden", fontFamily: FF }}>
        <div style={{ background: "linear-gradient(135deg,#FEF2F2,#FEE2E2)", padding: "18px 22px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #FECACA" }}>
          <WarningAmberIcon style={{ color: "#DC2626", fontSize: 24 }} />
          <span style={{ fontWeight: 800, fontSize: 15, color: "#991B1B", fontFamily: FF }}>Delete Sales Order</span>
        </div>
        <div style={{ padding: "24px 26px" }}>
          <p style={{ margin: 0, fontSize: 14, color: "#374151", lineHeight: 1.7 }}>
            Are you sure you want to delete{" "}<strong style={{ color: "#111827" }}>&ldquo;{soSubject}&rdquo;</strong>?<br />
            <span style={{ color: "#6B7280", fontSize: 13 }}>This action cannot be undone.</span>
          </p>
        </div>
        <div style={{ padding: "14px 24px", borderTop: "1px solid #F1F5F9", display: "flex", justifyContent: "flex-end", gap: 10, background: "#FAFAFA" }}>
          <button onClick={onCancel} style={{ padding: "9px 22px", borderRadius: 10, border: "1.5px solid #D1D5DB", background: "#fff", color: "#374151", fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: FF }}>Cancel</button>
          <button onClick={onConfirm} style={{ padding: "9px 22px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#DC2626,#B91C1C)", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: FF }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
  overlay: { position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(8px)" },
  modal: { background: "#F8FAFC", borderRadius: 20, width: "min(1040px,97vw)", maxHeight: "95vh", display: "flex", flexDirection: "column", boxShadow: "0 30px 80px rgba(0,0,0,0.28)", overflow: "hidden", fontFamily: FF },
  hdr: { background: "linear-gradient(135deg,#065F46 0%,#059669 55%,#0891B2 100%)", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 },
  body: { padding: "24px 28px", overflowY: "auto", flex: 1, background: "#F8FAFC" },
  foot: { padding: "14px 24px", background: "#fff", borderTop: "1.5px solid #E2E8F0", display: "flex", justifyContent: "flex-end", gap: 12, flexShrink: 0 },
  card: { background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: 16, padding: "20px 22px", marginBottom: 18, boxShadow: "0 2px 12px rgba(0,0,0,0.05)" },
  cardHdr: { display: "flex", alignItems: "center", gap: 8, marginBottom: 16 },
  cardBadge: (grad) => ({ width: 28, height: 28, borderRadius: 8, background: grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }),
  cardTitle: { fontSize: 12, fontWeight: 800, color: "#1E293B", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: FF },
  cardLine: { flex: 1, height: 1.5, background: "linear-gradient(to right,#E2E8F0,transparent)", marginLeft: 8 },
  twoCol: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 14 },
  threeCol: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 14 },
  lbl: { display: "block", fontSize: 11, fontWeight: 600, color: "#64748B", letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 5, fontFamily: FF },
  reqLbl: { display: "block", fontSize: 11, fontWeight: 700, color: "#EF4444", letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 5, fontFamily: FF },
  inp: { width: "100%", boxSizing: "border-box", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "9px 12px", fontSize: 13.5, color: "#1E293B", background: "#fff", outline: "none", fontFamily: FF, transition: "border-color 0.15s, box-shadow 0.15s" },
  sel: { width: "100%", boxSizing: "border-box", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "9px 12px", fontSize: 13.5, color: "#1E293B", background: "#fff", outline: "none", fontFamily: FF, cursor: "pointer" },
  ta:  { width: "100%", boxSizing: "border-box", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "9px 12px", fontSize: 13.5, color: "#1E293B", background: "#fff", outline: "none", fontFamily: FF, resize: "vertical", minHeight: 72 },
};

const onFocus = (e) => { e.target.style.borderColor = "#059669"; e.target.style.boxShadow = "0 0 0 4px rgba(5,150,105,0.12)"; };
const onBlur  = (e) => { e.target.style.borderColor = "#E2E8F0"; e.target.style.boxShadow = "none"; };

function CardSection({ title, icon, grad, children }) {
  return (
    <div style={S.card}>
      <div style={S.cardHdr}>
        <div style={S.cardBadge(grad)}>{icon}</div>
        <span style={S.cardTitle}>{title}</span>
        <div style={S.cardLine} />
      </div>
      {children}
    </div>
  );
}

// ─── InlineBulkPanel ─────────────────────────────────────────────────────────
function InlineBulkPanel({ onParsed, onClose }) {
  const [file, setFile]     = useState(null);
  const [dragging, setDrag] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError]   = useState("");
  const fileRef             = useRef(null);

  const validateAndSet = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx"].includes(ext)) { setError("Only .csv or .xlsx files supported."); return; }
    setFile(f); setError("");
  };

  const handleParse = async () => {
    if (!file || parsing) return;
    setParsing(true); setError("");
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      let rows = ext === "csv" ? parseCSVText(await file.text()) : await parseXLSXFile(file);
      if (rows.length === 0) { setError("No data rows found."); setParsing(false); return; }
      if (rows.length > 500) { setError(`Max 500 rows. Found ${rows.length}.`); setParsing(false); return; }
      const valid = rows.filter(r => (r.subject || r.so_number || "").trim() || (r.deal_id || "").trim()).map(rowToSOForm);
      if (valid.length === 0) { setError("No valid rows — need 'subject' or 'deal_id' column."); setParsing(false); return; }
      onParsed(valid);
    } catch (err) { setError("Parse error: " + err.message); }
    setParsing(false);
  };

  const COLS = ["deal_id ★", "subject ★", "so_owner", "company", "contact_name", "status", "so_creation_date", "due_date", "currency", "partner", "payment_terms", "description"];

  return (
    <div style={{ width: 320, flexShrink: 0, borderLeft: "1.5px solid #E2E8F0", background: "#fff", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Panel Header */}
      <div style={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <UploadFileIcon style={{ color: "#fff", fontSize: 17 }} />
          </div>
          <div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 13, fontFamily: FF }}>Bulk Upload</div>
            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 10.5, fontFamily: FF }}>CSV / XLSX → pre-fill form</div>
          </div>
        </div>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 7, color: "#fff", cursor: "pointer", width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CloseIcon style={{ fontSize: 14 }} />
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: "14px", overflowY: "auto", flex: 1 }}>
        <div style={{ background: "#F0FDF4", border: "1.5px solid #86EFAC", borderRadius: 10, padding: "10px 12px", marginBottom: 12 }}>
          <div style={{ fontWeight: 700, color: "#065F46", fontSize: 11.5, marginBottom: 3 }}>ℹ️ How it works</div>
          <div style={{ fontSize: 11, color: "#166534", lineHeight: 1.6 }}>All rows are saved directly to the grid. The upload is logged in Upload Management.</div>
        </div>

        <div style={{ background: "#F8FAFC", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "10px 12px", marginBottom: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 7 }}>Supported Columns</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {COLS.map(col => (
              <span key={col} style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20, background: col.includes("★") ? "#DCFCE7" : "#F1F5F9", color: col.includes("★") ? "#15803D" : "#475569", fontWeight: col.includes("★") ? 800 : 500, border: col.includes("★") ? "1px solid #86EFAC" : "1px solid #E2E8F0" }}>{col}</span>
            ))}
          </div>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); validateAndSet(e.dataTransfer.files[0]); }}
          onClick={() => !parsing && fileRef.current?.click()}
          style={{ border: `2px dashed ${dragging ? "#059669" : file ? "#22C55E" : "#CBD5E1"}`, borderRadius: 12, padding: "20px 12px", textAlign: "center", cursor: parsing ? "not-allowed" : "pointer", background: dragging || file ? "#F0FDF4" : "#FAFAFA", transition: "all 0.2s", marginBottom: 10 }}
        >
          <input ref={fileRef} type="file" accept=".csv,.xlsx" style={{ display: "none" }} onChange={e => { if (e.target.files[0]) validateAndSet(e.target.files[0]); e.target.value = ""; }} />
          {file ? (
            <><div style={{ fontSize: 28, marginBottom: 5 }}>✅</div><div style={{ fontSize: 12, fontWeight: 700, color: "#15803D", fontFamily: FF, wordBreak: "break-all" }}>{file.name}</div><div style={{ fontSize: 10.5, color: "#64748B", marginTop: 3 }}>Click to change</div></>
          ) : (
            <><UploadFileIcon style={{ fontSize: 34, color: "#94A3B8", marginBottom: 5 }} /><div style={{ fontSize: 12.5, fontWeight: 700, color: "#475569", fontFamily: FF }}>Drag & drop CSV or XLSX</div><div style={{ fontSize: 11, color: "#94A3B8", marginTop: 4 }}>or click to browse • max 500 rows</div></>
          )}
        </div>

        {error && <div style={{ fontSize: 11, color: "#DC2626", background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: 8, padding: "7px 10px", marginBottom: 10, fontFamily: FF }}>⚠️ {error}</div>}

        <button onClick={() => { const csv = "deal_id,deal_name,subject,so_owner,company,contact_name,status,so_creation_date,due_date,currency,partner,payment_terms,description\n# Use deal_id (number) OR deal_name (text)\n,IoT Fleet Tracker Deal,SO-Fleet-001,Admin,Tata Motors,Rajesh,Draft,2026-05-01,2026-06-30,INR,ABC Partners,Net 30,Sample"; const blob = new Blob([csv], { type: "text/csv" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sample_salesorder.csv"; a.click(); }}
          style={{ background: "none", border: "1.5px solid #E2E8F0", borderRadius: 8, padding: "6px 12px", fontSize: 11, color: "#475569", cursor: "pointer", fontFamily: FF, display: "flex", alignItems: "center", gap: 5 }}>
          <DownloadIcon style={{ fontSize: 13 }} /> Download Sample CSV
        </button>
      </div>

      {/* Footer */}
      <div style={{ padding: "12px 14px", borderTop: "1px solid #F1F5F9", background: "#FAFAFA", flexShrink: 0 }}>
        <button onClick={handleParse} disabled={!file || parsing}
          style={{ width: "100%", padding: "9px 0", borderRadius: 10, border: "none", background: !file || parsing ? "#E2E8F0" : "linear-gradient(135deg,#059669,#065F46)", color: !file || parsing ? "#94A3B8" : "#fff", fontWeight: 700, fontSize: 13, cursor: !file || parsing ? "not-allowed" : "pointer", fontFamily: FF, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {parsing ? <><CircularProgress size={14} color="inherit" /> Parsing…</> : <><UploadFileIcon style={{ fontSize: 15 }} /> Upload & Preview</>}
        </button>
      </div>
    </div>
  );
}

// ─── SOFormView (Full Page Form) ─────────────────────────────────────────────
function SOFormView({
  form, setForm, items, setItems,
  deals, campaigns, products, variants = [], purchaseOrders = [],
  onSave, onClose, saving,
  currencyList, baseCurrency,
  segment1Opts, segment2Opts, soStatusOpts,
  paymentTermsOpts, scopeOpts, freightByOpts, customerTypeOpts,
  invoicingOpts, poTypeOpts, typeOfSaleOpts, isImplementationOpts,
  orderChannelOpts, fulfillmentOpts, paymentStatusOpts, shipmentStatusOpts,
  // bulk mode
  isBulk, bulkIndex, bulkTotal, onSkip,
  // inline bulk upload panel
  showBulkPanel, onBulkPanelClose, onBulkPanelOpen, onBulkParsed,
  // price list
  priceLists = [], priceListItemsMap = {}, activePriceListId = "", setActivePriceListId, loadPriceListItems,
}) {
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const updItem = (i, k, v) => setItems((ls) => ls.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));

  const totals = useMemo(() => calcTotals(items, form.discount, form.adjustment), [items, form.discount, form.adjustment]);

  const dealOpts = deals.map((d) => ({ value: String(d.id), label: d.deal_name || `Deal #${d.id}` }));
  const camOpts  = (campaigns || []).map((c) => ({ value: c.campaign_name || "", label: c.campaign_name || `Campaign #${c.id}` })).filter((o) => o.value);
  const stOpts   = (soStatusOpts || []).map((s) => ({ value: s, label: s }));
  const productOpts = products.map((p) => ({ value: String(p.id), label: p.product_name || p.productName || `Product #${p.id}`, price: p.price || "", sap_item_code: p.product_code || "", sap_sku: p.barcode || "" }));

  const formatPoDate = (val) => {
    if (!val) return "";
    if (Array.isArray(val) && val.length >= 3) {
      const y = val[0];
      const m = String(val[1]).padStart(2, "0");
      const d = String(val[2]).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
    return String(val).slice(0, 10);
  };

  const poOpts = useMemo(() => {
    const list = (purchaseOrders || []).map((po) => {
      const poNum = po.poNumber || po.po_number || po.sequenceNo || `PO-${po.id}`;
      const supplier = po.supplierName || po.supplier_name || po.company || "";
      const label = supplier ? `${poNum} — ${supplier}` : poNum;
      return { value: poNum, label, po };
    });
    if (form.purchase_order && !list.some((o) => String(o.value) === String(form.purchase_order))) {
      list.unshift({ value: form.purchase_order, label: form.purchase_order, po: null });
    }
    return list;
  }, [purchaseOrders, form.purchase_order]);

  const onPurchaseOrderSelect = async (poNum) => {
    if (!poNum) {
      set("purchase_order", "");
      return;
    }
    const matchedOpt = poOpts.find((o) => String(o.value) === String(poNum));
    const po = matchedOpt?.po;
    if (!po) {
      set("purchase_order", poNum);
      return;
    }

    const resolveOpt = (rawVal, opts) => {
      if (!rawVal) return "";
      const str = String(rawVal).trim();
      const exact = (opts || []).find((o) => o.toLowerCase() === str.toLowerCase());
      if (exact) return exact;
      const numMatch = str.match(/(\d+)\s*days?/i);
      if (numMatch) {
        const netMatch = (opts || []).find((o) => o.toLowerCase() === `net ${numMatch[1]}`);
        if (netMatch) return netMatch;
      }
      return str;
    };

    const poDateStr = formatPoDate(po.poDate || po.po_date);
    const dueDateStr = formatPoDate(po.expectedDeliveryDate || po.expected_delivery_date);
    const rawPoType = po.renewalType ? "Renewal" : (po.poType || po.po_type || "");
    const resolvedPoType = resolveOpt(rawPoType, poTypeOpts) || (poTypeOpts.includes("New") ? "New" : rawPoType);
    const resolvedPaymentTerms = resolveOpt(po.paymentTerms || po.payment_terms, paymentTermsOpts);
    const resolvedDeliveryTerms = po.deliveryTerms || po.delivery_terms || po.incoterms || "";

    setForm((f) => ({
      ...f,
      purchase_order: poNum,
      po_date: poDateStr || f.po_date,
      po_copy: po.poPdfUrl || po.po_pdf_url || po.contractDocumentUrl || poNum,
      new_po_type: resolvedPoType || f.new_po_type,
      due_date: dueDateStr || f.due_date,
      so_owner: po.buyer || f.so_owner,
      company: po.company || po.supplierName || po.supplier_name || f.company,
      quote_name: po.quotationNumber || po.quotation_number || f.quote_name,
      currency: po.currency || f.currency,
      exchange_rate: po.exchangeRate != null ? String(po.exchangeRate) : f.exchange_rate,
      payment_terms: resolvedPaymentTerms || f.payment_terms,
      delivery_terms: resolvedDeliveryTerms || f.delivery_terms,
      sap_shipping_address: po.shipToLocation || po.ship_to_location || po.serviceLocation || f.sap_shipping_address,
      sap_billing_address: po.purchaseOrg || po.company || po.shipToLocation || f.sap_billing_address,
      terms_and_conditions: po.vendorNotes || po.penaltyTerms || po.deliveryTerms || f.terms_and_conditions,
      description: po.notes || po.scopeDescription || po.internalNotes || f.description,
      discount: po.discountAmount != null && Number(po.discountAmount) > 0 ? Number(po.discountAmount) : f.discount,
      subject: f.subject || `SO-${poNum}`,
    }));

    if (po.id) {
      try {
        const res = await api.get(`/inventory/purchase-orders/${po.id}/items`);
        const poItems = Array.isArray(res.data) ? res.data : [];
        if (poItems.length > 0) {
          const mappedItems = poItems.map((it) => {
            const matchedProd = products.find(
              (p) =>
                (it.productId && String(p.id) === String(it.productId)) ||
                (it.productCode && (p.product_code === it.productCode || p.productCode === it.productCode)) ||
                (it.productName && (p.product_name || p.productName || "").toLowerCase() === String(it.productName).toLowerCase())
            );
            return {
              ...EMPTY_ITEM,
              month: formatPoDate(it.deliveryDate) || poDateStr || new Date().toISOString().slice(0, 10),
              product_id: matchedProd ? String(matchedProd.id) : (it.productId ? String(it.productId) : ""),
              product_name: it.productName || matchedProd?.product_name || matchedProd?.productName || "",
              type_of_sale: typeOfSaleOpts.includes("New") ? "New" : "",
              sap_item_code: it.productCode || matchedProd?.product_code || "",
              sap_sku: it.skuCode || matchedProd?.barcode || matchedProd?.sku || "",
              qty: it.orderedQty != null ? String(it.orderedQty) : "1",
              price: it.unitPrice != null ? String(it.unitPrice) : (it.agreedRate != null ? String(it.agreedRate) : "0"),
              description: it.itemDescription || it.remarks || it.productName || "",
            };
          });
          setItems(mappedItems);
        }
      } catch (err) {
        console.warn("Failed to load PO items:", err);
      }
    }
  };

  const onDealChange = (dealId) => {
    const d = deals.find((x) => String(x.id) === String(dealId));
    const upd = { dealId };
    if (d) {
      if (d.contact_name) upd.contact_name = d.contact_name;
      if (d.company_name) upd.company = d.company_name;
      if (d.deal_owner) upd.so_owner = d.deal_owner;
      if (d.campaign_source) upd.campaign = d.campaign_source;
      upd.currency = d.currency || d.currencyCode || "INR";
      upd.exchange_rate = String(parseFloat(d.exchange_rate || d.exchangeRate || 1) || 1);
    }
    setForm(f => ({ ...f, ...upd }));
  };

  const onProductSelect = (rowIdx, productId) => {
    const prod = products.find((p) => String(p.id) === String(productId));
    if (prod) {
      const availableSkus = getProductSkus(prod, variants);
      const defaultSku = availableSkus.length > 0 ? availableSkus[0] : (prod.barcode || prod.product_code || "");
      const matchedVar = variants.find(v => String(v.productId || v.product_id) === String(prod.id) && (v.sku === defaultSku || v.barcode === defaultSku));

      // ── Priority 1: Check active Price List for this product / SKU ──
      const pIdKey = String(prod.id).trim();
      const pNameKey = String(prod.product_name || prod.productName || "").toLowerCase().trim();
      const skuKey = String(defaultSku).toLowerCase().trim();
      const pCodeKey = String(prod.product_code || "").toLowerCase().trim();

      const plMatch = (pIdKey && priceListItemsMap[pIdKey]) ||
                      (pNameKey && priceListItemsMap[pNameKey]) ||
                      (skuKey && priceListItemsMap[skuKey]) ||
                      (pCodeKey && priceListItemsMap[pCodeKey]);

      let priceToSet = "";
      if (plMatch) {
        priceToSet = plMatch.finalPrice > 0 ? plMatch.finalPrice : (plMatch.basePrice > 0 ? plMatch.basePrice : "");
      }
      if (!priceToSet) {
        priceToSet = matchedVar?.salePrice || matchedVar?.price || prod.price || "";
      }

      setItems((ls) => ls.map((r, idx) => idx === rowIdx ? {
        ...r,
        product_id: String(prod.id),
        product_name: prod.product_name || prod.productName || "",
        price: priceToSet !== "" && priceToSet !== undefined ? String(priceToSet) : r.price,
        sap_item_code: prod.product_code || r.sap_item_code,
        sap_sku: defaultSku,
        description: r.description || prod.description || "",
      } : r));
    } else { updItem(rowIdx, "product_id", productId); }
  };

  const onSkuSelect = (rowIdx, newSku) => {
    setItems((ls) => ls.map((r, idx) => {
      if (idx !== rowIdx) return r;
      const prod = products.find((p) => String(p.id) === String(r.product_id));
      const sKey = String(newSku).toLowerCase().trim();
      const pIdKey = prod ? String(prod.id).trim() : "";
      const pNameKey = prod ? String(prod.product_name || prod.productName || "").toLowerCase().trim() : "";

      const plMatch = (sKey && priceListItemsMap[sKey]) ||
                      (pIdKey && priceListItemsMap[pIdKey]) ||
                      (pNameKey && priceListItemsMap[pNameKey]);

      let newPrice = "";
      if (plMatch) {
        newPrice = plMatch.finalPrice > 0 ? plMatch.finalPrice : (plMatch.basePrice > 0 ? plMatch.basePrice : "");
      }
      if (!newPrice) {
        const matchedVar = prod ? variants.find(v => String(v.productId || v.product_id) === String(prod.id) && (v.sku === newSku || v.barcode === newSku)) : null;
        newPrice = matchedVar?.salePrice || matchedVar?.price || r.price;
      }
      return {
        ...r,
        sap_sku: newSku,
        price: newPrice !== undefined && newPrice !== "" ? String(newPrice) : r.price,
      };
    }));
  };

  const handlePriceListChange = async (selId) => {
    const pl = priceLists.find(p => String(p.id) === String(selId));
    set("price_list_id", selId);
    set("price_list_name", pl?.name || pl?.priceListName || "");
    if (setActivePriceListId) setActivePriceListId(selId);
    if (loadPriceListItems) {
      const newMap = await loadPriceListItems(selId);
      if (newMap && Object.keys(newMap).length > 0) {
        setItems(prevItems => prevItems.map(row => {
          if (!row.product_id) return row;
          const pId = String(row.product_id).trim();
          const pName = String(row.product_name || "").toLowerCase().trim();
          const sSku = String(row.sap_sku || "").toLowerCase().trim();
          const pCode = String(row.sap_item_code || "").toLowerCase().trim();
          const match = (pId && newMap[pId]) || (pName && newMap[pName]) || (sSku && newMap[sSku]) || (pCode && newMap[pCode]);
          if (match) {
            const p = match.finalPrice > 0 ? match.finalPrice : match.basePrice;
            if (p > 0) return { ...row, price: String(p) };
          }
          return row;
        }));
      }
    }
  };

  const inp = (label, key, type = "text", req = false, ro = false) => (
    <div>
      <label style={req ? S.reqLbl : S.lbl}>{label}{req ? " *" : ""}</label>
      <input style={{ ...S.inp, background: ro ? "#F0FDF4" : "#fff" }} type={type} value={form[key] || ""} readOnly={ro}
        onChange={(e) => set(key, e.target.value)} onFocus={ro ? undefined : onFocus} onBlur={ro ? undefined : onBlur} />
    </div>
  );

  const sel = (label, key, opts) => {
    const val = form[key] || "";
    const allOpts = val && !opts.includes(val) ? [val, ...opts] : opts;
    return (
      <div>
        <label style={S.lbl}>{label}</label>
        <select style={S.sel} value={val} onChange={(e) => set(key, e.target.value)} onFocus={onFocus} onBlur={onBlur}>
          <option value="">— Select —</option>
          {allOpts.map((o, i) => <option key={i} value={o}>{o}</option>)}
        </select>
      </div>
    );
  };

  const ta = (label, key, rows = 2) => (
    <div>
      <label style={S.lbl}>{label}</label>
      <textarea style={{ ...S.ta, minHeight: rows * 30 }} value={form[key] || ""}
        onChange={(e) => set(key, e.target.value)} onFocus={onFocus} onBlur={onBlur} />
    </div>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, minHeight: "100vh", background: "linear-gradient(160deg,#F0FDF4 0%,#F1F5F9 40%,#EFF6FF 100%)", fontFamily: FF }}>
      <Box sx={{ background: "#fff", borderRadius: "20px", border: "1.5px solid #E2E8F0", boxShadow: "0 12px 40px rgba(0,0,0,0.08)", overflow: "hidden" }}>
        {/* Full-width Page Header */}
        <div style={S.hdr}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.18)",
                border: "1.5px solid rgba(255,255,255,0.35)",
                borderRadius: 12,
                color: "#fff",
                cursor: "pointer",
                padding: "8px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontWeight: 700,
                fontSize: 13,
                fontFamily: FF,
                transition: "all 0.15s",
              }}
            >
              <ArrowBackIcon style={{ fontSize: 18 }} /> Back to Sales Orders
            </button>
            <div style={{ height: 26, width: 1.5, background: "rgba(255,255,255,0.3)" }} />
            <div style={{ width: 42, height: 42, borderRadius: 13, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", border: "1.5px solid rgba(255,255,255,0.3)" }}>
              <ShoppingCartIcon style={{ color: "#6EE7B7", fontSize: 22 }} />
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 18, fontFamily: FF }}>
                {form.id ? "Edit Sales Order" : isBulk ? `Create Sales Order (${bulkIndex + 1} of ${bulkTotal})` : "Create Sales Order"}
              </div>
              {isBulk ? (
                <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: FF }}>Bulk upload — review and save each record</div>
              ) : (
                <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: FF }}>Comprehensive Sales Order creation form view</div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {isBulk && onSkip && (
              <button onClick={onSkip} style={{ background: "rgba(255,255,255,0.15)", border: "1.5px solid rgba(255,255,255,0.4)", borderRadius: 10, color: "#fff", cursor: "pointer", padding: "8px 18px", fontWeight: 700, fontSize: 13, fontFamily: FF }}>
                Skip →
              </button>
            )}
            <button onClick={onClose} style={{ padding: "9px 22px", borderRadius: 10, border: "1.5px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: FF }}>
              Cancel
            </button>
            <button onClick={() => onSave(totals)} disabled={saving}
              style={{ padding: "9px 28px", borderRadius: 10, border: "none", background: saving ? "#E2E8F0" : "#fff", color: saving ? "#94A3B8" : "#065F46", fontWeight: 800, fontSize: 13.5, cursor: saving ? "wait" : "pointer", fontFamily: FF, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 16px rgba(0,0,0,0.15)" }}>
              {saving ? <><CircularProgress size={16} color="inherit" /> Saving…</> : isBulk ? `Save & Next →` : form.id ? "Update Sales Order" : "Save Sales Order"}
            </button>
          </div>
        </div>

        {/* Bulk progress bar */}
        {isBulk && (
          <div style={{ background: "rgba(5,150,105,0.1)", height: 5 }}>
            <div style={{ width: `${((bulkIndex + 1) / bulkTotal) * 100}%`, height: "100%", background: "linear-gradient(90deg,#059669,#0891B2)", transition: "width 0.4s ease" }} />
          </div>
        )}

        {/* Main content row: form + optional bulk panel */}
        <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
          {/* Left: scrollable form */}
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>

            {/* Body */}
            <div style={{ ...S.body, padding: "28px 32px" }}>

              {/* ── SO Information ── */}
              <CardSection title="Sales Order Information" icon="📋" grad="linear-gradient(135deg,#059669,#065F46)">
                <div style={S.twoCol}>
                  <div>
                    <label style={S.reqLbl}>Deal *</label>
                    <SearchableSelect label="Deal" value={form.dealId} onChange={onDealChange} options={dealOpts} placeholder="Select a deal…" required getLabel={(o) => o.label} getValue={(o) => o.value} />
                    {deals.length === 0 && <div style={{ fontSize: 11, color: "#EF4444", marginTop: 4 }}>⚠ No deals found</div>}
                  </div>
                  <div>
                    <label style={S.lbl}>Deal Name</label>
                    <input style={{ ...S.inp, background: "#F0FDF4" }} type="text"
                      value={dealOpts.find(d => String(d.value) === String(form.dealId))?.label || ""}
                      readOnly />
                  </div>
                </div>
                <div style={S.twoCol}>
                  {inp("Sales Order Owner", "so_owner")}
                  <div>
                    <label style={S.lbl}>Campaign</label>
                    <SearchableSelect label="Campaign" value={form.campaign || ""} onChange={(v) => set("campaign", v)} options={camOpts} placeholder="Select campaign…" getLabel={(o) => o.label} getValue={(o) => o.value} />
                  </div>
                </div>
                <div style={S.twoCol}>
                  {inp("Quote Name", "quote_name")}
                  {inp("Company", "company")}
                </div>
                <div style={S.twoCol}>
                  {inp("SAP Customer Code", "sap_customer_code")}
                  {inp("Partner", "partner")}
                </div>
                <div style={S.twoCol}>
                  <div>
                    <label style={S.lbl}>Price List (Automatic Pricing)</label>
                    <input
                      style={{
                        ...S.inp,
                        background: "#F1F5F9",
                        color: "#334155",
                        borderColor: "#CBD5E1",
                        fontWeight: 600,
                        cursor: "not-allowed",
                      }}
                      type="text"
                      value={(() => {
                        const matchedPl = priceLists.find((pl) => String(pl.id) === String(form.price_list_id || activePriceListId));
                        if (matchedPl) {
                          const curr = matchedPl.currency ? ` (${matchedPl.currency.toLowerCase()})` : "";
                          return `${matchedPl.name || matchedPl.priceListName || `Price List #${matchedPl.id}`}${curr}`;
                        }
                        return form.price_list_name || "Sales Order Price List";
                      })()}
                      readOnly
                      title="Automatically assigned from active Price List"
                    />
                  </div>
                  <div>
                    <label style={S.reqLbl}>Sales Order Type *</label>
                    <select
                      style={S.sel}
                      value={form.sales_order_type || "Standard Sales Order"}
                      onChange={(e) => set("sales_order_type", e.target.value)}
                      onFocus={onFocus}
                      onBlur={onBlur}
                    >
                      {SO_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={S.twoCol}>
                  {inp("Subject / SO #", "subject", "text", true)}
                  {form.work_order_ref ? (
                    <div>
                      <label style={S.lbl}>Linked Work Order Ref</label>
                      <input
                        style={{ ...S.inp, background: "#F0FDF4", fontWeight: 700, color: "#065F46" }}
                        type="text"
                        value={form.work_order_ref}
                        readOnly
                      />
                    </div>
                  ) : (
                    inp("Bill To", "bill_to")
                  )}
                </div>
                <div style={S.twoCol}>
                  {inp("SO Creation Date", "so_creation_date", "date")}
                  {inp("End Customer", "end_customer")}
                </div>
                <div style={{ ...S.twoCol, gridTemplateColumns: "1fr" }}>
                  <CurrencyField currency={form.currency || baseCurrency} exchangeRate={parseFloat(form.exchange_rate) || 1} source={form.currency_source || "DEFAULT"} currencies={currencyList} baseCurrency={baseCurrency}
                    onChange={(code, rate, source) => setForm(f => ({ ...f, currency: code, exchange_rate: String(rate), currency_source: source }))} />
                </div>
                <div style={S.twoCol}>
                  {inp("Referral Partner", "referral_partner")}
                  {inp("Due Date", "due_date", "date")}
                </div>
                <div style={S.twoCol}>
                  {sel("Segment 1", "segment1", segment1Opts)}
                  {inp("Contact Name", "contact_name")}
                </div>
                <div style={S.twoCol}>
                  {sel("Segment 2", "segment2", segment2Opts)}
                  <div>
                    <label style={S.lbl}>Status</label>
                    <input
                      style={{
                        ...S.inp,
                        background: "#F1F5F9",
                        color: "#64748B",
                        borderColor: "#CBD5E1",
                        fontWeight: 600,
                        cursor: "not-allowed",
                      }}
                      type="text"
                      value={form.status || "Approved"}
                      readOnly
                      disabled
                      title="Default status is Approved"
                    />
                  </div>
                </div>
                <div style={S.twoCol}>
                  {inp("Zone", "zone")}
                  {ta("Reason for Approval/Rejection", "reason_for_approval", 2)}
                </div>
                <div style={S.twoCol}>
                  {inp("AMC/SIM/Platform Date", "amc_sim_platform_date", "date")}
                  {inp("Delivery Terms", "delivery_terms")}
                </div>
                <div style={S.twoCol}>
                  {sel("Payment Terms", "payment_terms", paymentTermsOpts)}
                  {sel("Scope", "scope", scopeOpts)}
                </div>
                <div style={S.twoCol}>
                  {sel("Freight By", "freight_by", freightByOpts)}
                  {sel("Customer Type", "customer_type", customerTypeOpts)}
                </div>
                <div style={S.twoCol}>
                  {sel("Type of Invoicing", "type_of_invoicing", invoicingOpts)}
                  <div />
                </div>
              </CardSection>

              {/* ── Purchase Details ── */}
              <CardSection title="Purchase Details" icon="🛒" grad="linear-gradient(135deg,#1E40AF,#2563EB)">
                <div style={S.twoCol}>
                  <div>
                    <label style={S.lbl}>Purchase Order</label>
                    <SearchableSelect
                      label="Purchase Order"
                      value={form.purchase_order || ""}
                      onChange={onPurchaseOrderSelect}
                      options={poOpts}
                      placeholder="Select Purchase Order…"
                      getLabel={(o) => o.label}
                      getValue={(o) => o.value}
                    />
                  </div>
                  {inp("PO Copy", "po_copy")}
                </div>
                <div style={S.twoCol}>
                  {inp("PO Date", "po_date", "date")}
                  {sel("New PO Type", "new_po_type", poTypeOpts)}
                </div>
              </CardSection>

              {/* ── Address Information ── */}
              <CardSection title="Address Information" icon="📍" grad="linear-gradient(135deg,#D97706,#F59E0B)">
                <div style={S.twoCol}>
                  {ta("SAP Billing Address", "sap_billing_address", 3)}
                  {ta("SAP Shipping Address", "sap_shipping_address", 3)}
                </div>
                <div style={S.twoCol}>
                  {ta("Billing Address 2", "billing_address2", 3)}
                  {ta("Shipping Address 2", "shipping_address2", 3)}
                </div>
              </CardSection>

              {/* ── Other Terms ── */}
              <CardSection title="Other Terms and Conditions" icon="📄" grad="linear-gradient(135deg,#7C3AED,#9333EA)">
                <div style={S.twoCol}>
                  {inp("Commission %", "commission_pct")}
                  {ta("Terms and Conditions", "terms_and_conditions", 2)}
                </div>
                <div style={S.twoCol}>
                  {ta("Commission Terms & Conditions", "commission_terms", 2)}
                  {sel("Is Implementation Applicable?", "is_implementation", isImplementationOpts)}
                </div>
                <div style={S.twoCol}>
                  {ta("Implementation Terms & Conditions", "implementation_terms", 2)}
                  <div />
                </div>
              </CardSection>

              {/* ── Ordered Items ── */}
              <CardSection title="Ordered Items" icon="📦" grad="linear-gradient(135deg,#065F46,#059669)">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, padding: "8px 14px", background: "#F0FDF4", border: "1.5px solid #86EFAC", borderRadius: 10, flexWrap: "wrap", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#166534", fontFamily: FF }}>
                    <span>🏷️ Price List:</span>
                    <span style={{ color: "#065F46", background: "#DCFCE7", padding: "2px 10px", borderRadius: 6, border: "1px solid #86EFAC", fontWeight: 800 }}>
                      {priceLists.find(p => String(p.id) === String(form.price_list_id || activePriceListId))?.name || form.price_list_name || (activePriceListId ? `Price List #${activePriceListId}` : "Sales Order Price List")}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 500, color: "#047857" }}>
                      • Selecting a product automatically fills Price (₹) from this Price List
                    </span>
                  </div>
                  {Boolean(form.price_list_id || activePriceListId) && (
                    <button
                      type="button"
                      onClick={() => {
                        const targetId = form.price_list_id || activePriceListId;
                        if (handlePriceListChange) handlePriceListChange(targetId);
                      }}
                      style={{ background: "#ECFDF5", border: "1px solid #6EE7B7", borderRadius: 6, color: "#065F46", fontSize: 11, fontWeight: 700, padding: "3px 10px", cursor: "pointer" }}
                    >
                      🔄 Re-apply / Sync Prices
                    </button>
                  )}
                </div>
                <div style={{ border: "1.5px solid #E2E8F0", borderRadius: 12, overflowX: "auto", marginBottom: 16, background: "#fff" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "120px 180px 130px 110px 110px 80px 110px 1fr 36px", minWidth: 900, gap: 6, padding: "10px 14px", background: "linear-gradient(135deg,#F8FAFC,#F1F5F9)", borderBottom: "1.5px solid #E2E8F0" }}>
                    {["Month", "Product", "Type of Sale", "SAP Item Code", "SAP SKU", "Qty", "Price (₹)", "Description", ""].map((h, i) => (
                      <span key={i} style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: ".05em", fontFamily: FF }}>{h}</span>
                    ))}
                  </div>
                  {items.map((row, i) => (
                    <div key={i} style={{ display: "grid", gridTemplateColumns: "120px 180px 130px 110px 110px 80px 110px 1fr 36px", minWidth: 900, gap: 6, padding: "8px 14px", borderBottom: i < items.length - 1 ? "1px solid #F1F5F9" : "none", alignItems: "center", background: i % 2 === 0 ? "#fff" : "#FAFAFA" }}>
                      <input style={S.inp} type="date" value={row.month} onChange={(e) => updItem(i, "month", e.target.value)} onFocus={onFocus} onBlur={onBlur} />
                      <SearchableSelect label="Product" value={row.product_id || ""} onChange={(val) => onProductSelect(i, val)} options={productOpts} placeholder="Select product…" getLabel={(o) => o.label} getValue={(o) => o.value} />
                      <select style={S.sel} value={row.type_of_sale} onChange={(e) => updItem(i, "type_of_sale", e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                        <option value="">— Select —</option>
                        {typeOfSaleOpts.map((o, i) => <option key={i} value={o}>{o}</option>)}
                      </select>
                      <input style={S.inp} type="text" placeholder="Item code" value={row.sap_item_code} onChange={(e) => updItem(i, "sap_item_code", e.target.value)} onFocus={onFocus} onBlur={onBlur} />
                      {(() => {
                        const currentProd = products.find((p) => String(p.id) === String(row.product_id));
                        const skus = currentProd ? getProductSkus(currentProd, variants) : [];
                        if (skus.length > 1) {
                          return (
                            <select style={S.sel} value={row.sap_sku || ""} onChange={(e) => onSkuSelect(i, e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                              <option value="">— Select SKU —</option>
                              {skus.map((skuVal, sIdx) => (
                                <option key={sIdx} value={skuVal}>{skuVal}</option>
                              ))}
                            </select>
                          );
                        }
                        return (
                          <input style={S.inp} type="text" placeholder="SKU" value={row.sap_sku || ""} onChange={(e) => updItem(i, "sap_sku", e.target.value)} onFocus={onFocus} onBlur={onBlur} />
                        );
                      })()}
                      <input style={S.inp} type="number" min="0" value={row.qty} onChange={(e) => updItem(i, "qty", e.target.value)} onFocus={onFocus} onBlur={onBlur} />
                      <input style={S.inp} type="number" min="0" step="0.01" value={row.price} onChange={(e) => updItem(i, "price", e.target.value)} onFocus={onFocus} onBlur={onBlur} />
                      <input style={S.inp} type="text" placeholder="Description" value={row.description} onChange={(e) => updItem(i, "description", e.target.value)} onFocus={onFocus} onBlur={onBlur} />
                      <button onClick={() => setItems((ls) => ls.filter((_, j) => j !== i))} disabled={items.length === 1}
                        style={{ background: items.length === 1 ? "none" : "#FEF2F2", border: "none", cursor: items.length === 1 ? "not-allowed" : "pointer", color: "#EF4444", opacity: items.length === 1 ? 0.3 : 1, fontSize: 15, padding: 0, borderRadius: 6, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
                    </div>
                  ))}
                  <div style={{ padding: "10px 14px", background: "linear-gradient(135deg,#F8FAFC,#F1F5F9)", borderTop: "1.5px solid #E2E8F0" }}>
                    <button onClick={() => setItems((ls) => [...ls, { ...EMPTY_ITEM }])}
                      style={{ background: "none", border: "1.5px dashed #6EE7B7", borderRadius: 8, cursor: "pointer", color: "#059669", fontWeight: 700, fontSize: 13, padding: "5px 14px", display: "flex", alignItems: "center", gap: 6, fontFamily: FF }}>
                      + Add Row
                    </button>
                  </div>
                </div>

                {/* Totals */}
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div style={{ width: 340, background: "linear-gradient(135deg,#F8FAFC,#F1F5F9)", border: "1.5px solid #E2E8F0", borderRadius: 14, padding: 20 }}>
                    {[["Sub Total (₹)", fmt(totals.sub_total), null], ["Discount (₹)", null, "discount"], ["Adjustment (₹)", null, "adjustment"]].map(([l, v, key]) => (
                      <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid #E2E8F0" }}>
                        <span style={{ fontSize: 13, color: "#64748B", fontFamily: FF }}>{l}</span>
                        {v !== null ? <span style={{ fontSize: 13, fontWeight: 600, color: "#1E293B", fontFamily: FF }}>{v}</span>
                          : <input style={{ ...S.inp, width: 120, textAlign: "right", padding: "5px 10px" }} type="number" min="0" step="0.01" value={form[key] || ""} onChange={(e) => set(key, e.target.value)} onFocus={onFocus} onBlur={onBlur} />}
                      </div>
                    ))}
                    <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, borderTop: "2.5px solid #1E293B", marginTop: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 800, color: "#1E293B", fontFamily: FF }}>Grand Total (₹)</span>
                      <span style={{ fontSize: 16, fontWeight: 800, color: "#059669", fontFamily: FF }}>{fmt(totals.grand_total)}</span>
                    </div>
                  </div>
                </div>
              </CardSection>

              {/* ── Description ── */}
              <CardSection title="Description" icon="📝" grad="linear-gradient(135deg,#F59E0B,#D97706)">
                {ta("Description", "description", 3)}
              </CardSection>

              {/* ── SAP Details ── */}
              <CardSection title="SAP Creation Details (Post Booking)" icon="🏭" grad="linear-gradient(135deg,#475569,#334155)">
                <div style={S.twoCol}>
                  {inp("SAP SO Number", "sap_so_number")}
                  {inp("Reason for Not Booking", "reason_for_not_booking")}
                </div>
              </CardSection>

              {/* ── B2C ── */}
              <CardSection title="B2C / Retail Order Info" icon="🛍️" grad="linear-gradient(135deg,#EC4899,#BE185D)">
                <div style={S.twoCol}>
                  {sel("Order Channel", "order_channel", orderChannelOpts)}
                  {sel("Fulfillment Type", "fulfillment_type", fulfillmentOpts)}
                </div>
                <div style={S.twoCol}>
                  {inp("Cart ID", "cart_id")}
                  {inp("Store ID", "store_id")}
                </div>
                <div style={S.twoCol}>
                  {inp("B2C Customer ID", "b2c_customer_id")}
                  {sel("Payment Status", "payment_status", paymentStatusOpts)}
                </div>
                <div style={S.twoCol}>
                  {sel("Shipment Status", "shipment_status", shipmentStatusOpts)}
                  <div />
                </div>
              </CardSection>

            </div>

            {/* Bottom Sticky Action Bar */}
            <div style={{ ...S.foot, padding: "16px 32px", position: "sticky", bottom: 0, zIndex: 10, boxShadow: "0 -4px 20px rgba(0,0,0,0.06)" }}>
              <button onClick={onClose} style={{ padding: "10px 24px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "#fff", color: "#374151", fontWeight: 600, fontSize: 13.5, cursor: "pointer", fontFamily: FF }}>Cancel</button>
              <button onClick={() => onSave(totals)} disabled={saving}
                style={{ padding: "10px 32px", borderRadius: 10, border: "none", background: saving ? "#E2E8F0" : "linear-gradient(135deg,#059669,#065F46)", color: saving ? "#94A3B8" : "#fff", fontWeight: 700, fontSize: 13.5, cursor: saving ? "wait" : "pointer", opacity: saving ? 0.8 : 1, fontFamily: FF, display: "flex", alignItems: "center", gap: 8, boxShadow: saving ? "none" : "0 4px 16px rgba(5,150,105,0.35)" }}>
                {saving ? <><CircularProgress size={16} color="inherit" /> Saving…</> : isBulk ? `Save & Next →` : form.id ? "Update Sales Order" : "Save Sales Order"}
              </button>
            </div>
          </div>{/* end left form column */}

          {/* Right: Inline Bulk Upload Panel */}
          {showBulkPanel && (
            <InlineBulkPanel onParsed={onBulkParsed} onClose={onBulkPanelClose} />
          )}
        </div>{/* end flex row */}
      </Box>
    </Box>
  );
}

// ─── BulkUploadGridDialog ─────────────────────────────────────────────────────
// Standalone dialog from grid header — parses file and directly saves all rows
function BulkUploadGridDialog({ onClose, onSave, saving }) {
  const [file, setFile]       = useState(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsedRows, setParsedRows] = useState(null);
  const [error, setError]     = useState("");
  const fileInputRef          = useRef(null);

  const validateAndSet = async (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx"].includes(ext)) { setError("Only .csv or .xlsx files are supported."); return; }
    setFile(f); setError(""); setParsedRows(null);
    setParsing(true);
    try {
      let rows = ext === "csv" ? parseCSVText(await f.text()) : await parseXLSXFile(f);
      if (rows.length === 0) { setError("No data rows found."); setParsing(false); return; }
      if (rows.length > 500) { setError(`Max 500 rows. Your file has ${rows.length}.`); setParsing(false); return; }
      const valid = rows.filter(r => (r.subject || r.so_number || "").trim() || (r.deal_id || "").trim()).map(rowToSOForm);
      if (valid.length === 0) { setError("No valid rows. 'subject' or 'deal_id' column is required."); setParsing(false); return; }
      setParsedRows(valid);
    } catch (err) { setError("Could not parse file: " + err.message); }
    setParsing(false);
  };

  const SAMPLE_COLS = ["deal_id ★","subject ★","so_owner","company","contact_name","status","so_creation_date","due_date","currency","partner","payment_terms","description"];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.7)", zIndex: 99998, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "min(560px,95vw)", overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.3)", fontFamily: FF }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <UploadFileIcon style={{ color: "#fff", fontSize: 22 }} />
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, fontFamily: FF }}>Bulk Upload Sales Orders</div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11.5, fontFamily: FF }}>CSV / XLSX → saved directly to grid + logged in Upload Management</div>
            </div>
          </div>
          <button onClick={onClose} disabled={saving} style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 8, color: "#fff", cursor: saving ? "not-allowed" : "pointer", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CloseIcon style={{ fontSize: 16 }} />
          </button>
        </div>

        <div style={{ padding: "22px 24px" }}>
          {/* How it works */}
          <div style={{ background: "linear-gradient(135deg,#F0FDF4,#ECFDF5)", border: "1.5px solid #86EFAC", borderRadius: 12, padding: "12px 16px", marginBottom: 18 }}>
            <div style={{ fontWeight: 700, color: "#065F46", fontSize: 13, marginBottom: 5 }}>ℹ️ How it works</div>
            <div style={{ fontSize: 12, color: "#166534", lineHeight: 1.7 }}>
              All rows are <strong>saved directly</strong> to the Sales Orders grid — no edit mode. The operation is automatically logged in <strong>Upload Management</strong>.
            </div>
          </div>

          {/* Supported columns */}
          <div style={{ background: "#F8FAFC", border: "1.5px solid #E2E8F0", borderRadius: 12, padding: "12px 16px", marginBottom: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Supported Columns</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {SAMPLE_COLS.map(col => (
                <span key={col} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: col.includes("★") ? "#DCFCE7" : "#F1F5F9", color: col.includes("★") ? "#15803D" : "#475569", fontWeight: col.includes("★") ? 800 : 500, border: col.includes("★") ? "1px solid #86EFAC" : "1px solid #E2E8F0" }}>{col}</span>
              ))}
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); validateAndSet(e.dataTransfer.files[0]); }}
            onClick={() => !parsing && !saving && fileInputRef.current?.click()}
            style={{ border: `2.5px dashed ${dragging ? "#059669" : parsedRows ? "#22C55E" : "#CBD5E1"}`, borderRadius: 14, padding: "28px 20px", textAlign: "center", cursor: (parsing || saving) ? "not-allowed" : "pointer", background: dragging ? "#F0FDF4" : parsedRows ? "#F0FDF4" : "#FAFAFA", transition: "all 0.2s ease", marginBottom: 16 }}
          >
            <input ref={fileInputRef} type="file" accept=".csv,.xlsx" style={{ display: "none" }} onChange={(e) => { if (e.target.files[0]) validateAndSet(e.target.files[0]); e.target.value = ""; }} />
            {parsing ? (
              <><CircularProgress size={32} sx={{ color: "#059669", mb: 1 }} /><div style={{ fontSize: 13, color: "#475569", fontFamily: FF }}>Parsing file…</div></>
            ) : parsedRows ? (
              <><div style={{ fontSize: 36, marginBottom: 6 }}>✅</div><div style={{ fontSize: 14, fontWeight: 700, color: "#15803D", fontFamily: FF }}>{file.name}</div><div style={{ fontSize: 12, color: "#059669", mt: 2, fontFamily: FF, marginTop: 4 }}><strong>{parsedRows.length}</strong> valid rows ready to save</div><div style={{ fontSize: 11.5, color: "#64748B", marginTop: 4 }}>Click to change file</div></>
            ) : (
              <><UploadFileIcon style={{ fontSize: 44, color: "#94A3B8", marginBottom: 8 }} /><div style={{ fontSize: 14, fontWeight: 700, color: "#475569", fontFamily: FF }}>Drag & drop your CSV or XLSX here</div><div style={{ fontSize: 12, color: "#94A3B8", marginTop: 6, fontFamily: FF }}>or click to browse &nbsp;•&nbsp; Max 500 rows</div></>
            )}
          </div>

          {error && (
            <div style={{ fontSize: 12.5, color: "#DC2626", background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontFamily: FF }}>⚠️ {error}</div>
          )}

          {/* Download sample */}
          <button
            onClick={() => {
              const csv = "deal_id,deal_name,subject,so_owner,company,contact_name,status,so_creation_date,due_date,currency,partner,payment_terms,description\n# Use deal_id (number) OR deal_name (text) - either works\n,IoT Fleet Tracker Deal,SO-Fleet-001,Himanshu,Tata Motors,Rajesh Kumar,Draft,2026-05-01,2026-06-30,INR,ABC Partners,Net 30,Sample Sales Order";
              const blob = new Blob([csv], { type: "text/csv" });
              const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sample_salesorder.csv"; a.click();
            }}
            style={{ background: "none", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "8px 16px", fontSize: 12.5, color: "#475569", cursor: "pointer", fontFamily: FF, display: "flex", alignItems: "center", gap: 6 }}>
            <DownloadIcon style={{ fontSize: 16 }} /> Download Sample CSV
          </button>
        </div>

        {/* Footer */}
        <div style={{ padding: "14px 24px", borderTop: "1px solid #F1F5F9", display: "flex", justifyContent: "flex-end", gap: 10, background: "#FAFAFA" }}>
          <button onClick={onClose} disabled={saving} style={{ padding: "9px 22px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "#fff", color: "#374151", fontWeight: 600, fontSize: 13, cursor: saving ? "not-allowed" : "pointer", fontFamily: FF }}>Cancel</button>
          <button onClick={() => parsedRows && onSave(parsedRows, file?.name)} disabled={!parsedRows || saving}
            style={{ padding: "9px 26px", borderRadius: 10, border: "none", background: (!parsedRows || saving) ? "#E2E8F0" : "linear-gradient(135deg,#059669,#065F46)", color: (!parsedRows || saving) ? "#94A3B8" : "#fff", fontWeight: 700, fontSize: 13, cursor: (!parsedRows || saving) ? "not-allowed" : "pointer", fontFamily: FF, display: "flex", alignItems: "center", gap: 8 }}>
            {saving ? <><CircularProgress size={14} color="inherit" /> Saving…</> : <><UploadFileIcon style={{ fontSize: 16 }} /> Save {parsedRows ? `${parsedRows.length} Records` : "All Records"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Sales Order Overview Component (Image 4 Style) ───────────────────────────
function SOOverviewView({ so, onBack, onEdit, onInvoiceCreated, toast }) {
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const items = useMemo(() => {
    try {
      if (so.productsJson) {
        const parsed = typeof so.productsJson === "string" ? JSON.parse(so.productsJson) : so.productsJson;
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      if (so.ordered_items_json) {
        const parsed = typeof so.ordered_items_json === "string" ? JSON.parse(so.ordered_items_json) : so.ordered_items_json;
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [];
  }, [so]);

  const grandTotal = parseFloat(so.grand_total || so.grandTotal || so.sub_total || so.subTotal || 0) || 0;
  const subTotal = parseFloat(so.sub_total || so.subTotal || grandTotal) || 0;
  const tax = parseFloat(so.tax || 0) || 0;

  const handleCreateInvoice = async () => {
    setCreating(true);
    try {
      const invoiceItems = items.map((p) => {
        const qty = parseFloat(p.qty || p.quantity || 1) || 1;
        const unitPrice = parseFloat(p.price || p.unit_price || p.unitPrice || 0) || 0;
        const taxPct = p.tax_pct != null ? parseFloat(p.tax_pct) : (unitPrice > 0 ? 18 : 0);
        return {
          description: p.description || p.product_name || p.name || "Service Execution",
          quantity: qty,
          unitPrice: unitPrice,
          discountPct: 0,
          taxPct: taxPct,
          lineTotal: qty * unitPrice,
        };
      });

      const finalItems = invoiceItems.length > 0 ? invoiceItems : [{
        description: so.subject || "Work Order Execution",
        quantity: 1,
        unitPrice: grandTotal,
        discountPct: 0,
        taxPct: 0,
        lineTotal: grandTotal,
      }];

      const payload = {
        invoice: {
          customerName: so.contact_name || so.contactName || so.company || "Valued Customer",
          customerCode: so.sapCustomerCode || ("CUST-" + (so.dealId || "101")),
          invoiceDate: new Date().toISOString().slice(0, 10),
          dueDate: so.due_date || so.dueDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
          invoiceType: "SERVICE",
          status: "DRAFT",
          purchaseOrderNumber: so.subject || so.work_order_ref || "",
          currency: so.currency || "INR",
          subtotal: subTotal,
          totalAmount: grandTotal,
          notes: `Auto-generated from Sales Order ${so.subject || ""}`
        },
        items: finalItems
      };

      await api.post("/ar/invoice/add", payload);
      toast("Invoice created successfully in Receivable Invoices!", "success");
      if (onInvoiceCreated) onInvoiceCreated();
      // Navigate to Image 2: /receivable-invoice
      setTimeout(() => {
        navigate("/receivable-invoice");
      }, 500);
    } catch (err) {
      toast(err?.response?.data?.message || "Failed to create invoice in Receivable Invoices", "error");
    } finally {
      setCreating(false);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank", "width=850,height=900");
    if (!printWindow) {
      window.print();
      return;
    }
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Sales Order - ${so.subject || so.sequenceNo || "SO"}</title>
        <style>
          @page { size: A4; margin: 12mm; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a; margin: 0; padding: 24px; font-size: 13px; line-height: 1.5; background: #fff; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 18px; border-bottom: 2.5px solid #065F46; margin-bottom: 24px; }
          .company-title { font-size: 24px; font-weight: 800; color: #065F46; letter-spacing: -0.5px; }
          .doc-type { font-size: 13px; font-weight: 600; color: #64748b; margin-top: 3px; }
          .so-num { font-size: 20px; font-weight: 800; color: #0f172a; text-align: right; }
          .status-badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 800; text-transform: uppercase; background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; margin-top: 6px; }
          .grid-card { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 18px 22px; margin-bottom: 24px; }
          .meta-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12.5px; }
          .meta-label { font-weight: 700; color: #64748b; text-transform: uppercase; font-size: 11px; letter-spacing: 0.04em; }
          .meta-val { font-weight: 700; color: #0f172a; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
          th { background: #f1f5f9; color: #475569; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 12px 14px; text-align: left; border-bottom: 2px solid #cbd5e1; }
          td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #334155; }
          .text-right { text-align: right; }
          .totals-container { display: flex; justify-content: flex-end; margin-top: 10px; }
          .totals-table { width: 320px; background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; }
          .tot-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; color: #475569; }
          .tot-grand { display: flex; justify-content: space-between; padding-top: 10px; border-top: 2px dashed #cbd5e1; font-size: 16px; font-weight: 800; color: #065F46; }
          .notes-box { margin-top: 24px; padding: 14px 18px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 12.5px; color: #334155; }
          .footer-note { margin-top: 36px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="company-title">${so.company || so.companyName || "BizCore"}</div>
            <div class="doc-type">Sales Order Confirmation</div>
          </div>
          <div style="text-align: right;">
            <div class="so-num">${so.subject || so.sequenceNo || "SO"}</div>
            <div><span class="status-badge">${so.status || "Approved"}</span></div>
          </div>
        </div>

        <div class="grid-card">
          <div>
            <div class="meta-row"><span class="meta-label">Customer / Contact:</span> <span class="meta-val">${so.contact_name || so.contactName || "—"}</span></div>
            <div class="meta-row"><span class="meta-label">Company Name:</span> <span class="meta-val">${so.company || so.companyName || "—"}</span></div>
            <div class="meta-row"><span class="meta-label">Work Order Ref:</span> <span class="meta-val" style="color: #059669; font-family: monospace;">${so.work_order_ref || so.workOrderRef || "Direct"}</span></div>
            <div class="meta-row"><span class="meta-label">Deal:</span> <span class="meta-val">${so._dealName || ("#" + (so.dealId || "1"))}</span></div>
          </div>
          <div>
            <div class="meta-row"><span class="meta-label">Order Date:</span> <span class="meta-val">${so.so_creation_date || so.soCreationDate || "—"}</span></div>
            <div class="meta-row"><span class="meta-label">Due Date:</span> <span class="meta-val">${so.due_date || so.dueDate || "—"}</span></div>
            <div class="meta-row"><span class="meta-label">Payment Terms:</span> <span class="meta-val">${so.payment_terms || so.paymentTerms || "Net 30"}</span></div>
            <div class="meta-row"><span class="meta-label">Currency:</span> <span class="meta-val">${so.currency || "INR"}</span></div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 35px;">#</th>
              <th>Product / Service / Expense Description</th>
              <th>Code / Expense Ref</th>
              <th class="text-right" style="width: 60px;">Qty</th>
              <th class="text-right" style="width: 55px;">UOM</th>
              <th class="text-right" style="width: 110px;">Unit Price (₹)</th>
              <th class="text-right" style="width: 75px;">Tax %</th>
              <th class="text-right" style="width: 125px;">Line Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${
              items.length === 0
                ? `<tr>
                    <td>1</td>
                    <td><strong>${so.subject || "Work Order Service Execution"}</strong></td>
                    <td style="color: #64748b; font-family: monospace;">${so.work_order_ref || "—"}</td>
                    <td class="text-right">1</td>
                    <td class="text-right">NOS</td>
                    <td class="text-right">₹${grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td class="text-right">18%</td>
                    <td class="text-right" style="font-weight: 800; color: #065F46;">₹${grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  </tr>`
                : items.map((it, idx) => {
                    const q = parseFloat(it.qty || it.quantity || 1) || 1;
                    const p = parseFloat(it.price || it.unit_price || it.unitPrice || 0) || 0;
                    const tot = it.total != null ? parseFloat(it.total) : (q * p);
                    const uom = it.uom || (it.line_type === "DISTANCE" ? "KM" : it.line_type === "TRAVEL_EXPENSE" ? "TRIP" : "NOS");
                    const taxPct = it.tax_pct != null ? it.tax_pct : (p > 0 ? 18 : 0);
                    const ref = it.linked_references || it.sap_sku || it.sap_item_code || it.sku || it.product_code || "—";
                    return `<tr>
                      <td>${idx + 1}</td>
                      <td><strong>${it.product_name || it.name || it.description || "Service Item"}</strong>${it.description && it.description !== it.product_name ? `<br/><span style="font-size: 11px; color: #64748b;">${it.description}</span>` : ""}</td>
                      <td style="color: #64748b; font-family: monospace; font-size: 11.5px;">${ref}</td>
                      <td class="text-right">${it.line_type === "DISTANCE" ? q.toFixed(2) : q}</td>
                      <td class="text-right" style="font-weight: 600; color: #475569;">${uom}</td>
                      <td class="text-right">₹${p.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td class="text-right">${taxPct}%</td>
                      <td class="text-right" style="font-weight: 800; color: #065F46;">₹${tot.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    </tr>`;
                  }).join("")
            }
          </tbody>
        </table>

        <div class="totals-container">
          <div class="totals-table">
            <div class="tot-row"><span>Subtotal:</span> <strong>₹${subTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
            <div class="tot-row"><span>Tax / GST:</span> <strong>₹${tax.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
            <div class="tot-grand"><span>Grand Total:</span> <span>₹${grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
          </div>
        </div>

        ${so.description ? `<div class="notes-box"><strong>Description / Scope:</strong> ${so.description}</div>` : ""}

        <div class="footer-note">
          This is an official computer-generated Sales Order confirmation issued by ${so.company || so.companyName || "BizCore"}.
        </div>
      </body>
      </html>
    `;
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <Box id="so-overview-printable" sx={{ p: { xs: 2, md: 3 }, width: "100%", maxWidth: "100%", boxSizing: "border-box", fontFamily: FF, background: "linear-gradient(160deg,#F0FDF4 0%,#F1F5F9 40%,#EFF6FF 100%)", minHeight: "100vh" }}>
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #so-overview-printable, #so-overview-printable * { visibility: visible !important; }
          #so-overview-printable {
            position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important;
            padding: 10px !important; background: #ffffff !important; box-shadow: none !important; border: none !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>
      {/* ── Top Header Ribbon (Image 4 Style) ── */}
      <Box className="no-print" sx={{
        background: "linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #065F46 100%)",
        borderRadius: "20px", p: { xs: 2.5, md: 3 }, mb: 3,
        display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 2,
        boxShadow: "0 12px 40px rgba(15,23,42,0.25)",
        position: "relative", overflow: "hidden"
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Button
            onClick={onBack}
            startIcon={<ArrowBackIcon />}
            sx={{
              background: "rgba(255,255,255,0.12)", color: "#fff",
              borderRadius: "12px", px: 2, py: 1, textTransform: "none", fontWeight: 700, fontSize: "13px",
              border: "1px solid rgba(255,255,255,0.2)", backdropFilter: "blur(6px)",
              "&:hover": { background: "rgba(255,255,255,0.2)" }
            }}
          >
            Back to Orders
          </Button>
          <Box sx={{ width: 44, height: 44, borderRadius: "12px", background: "rgba(16,185,129,0.2)", display: "flex", alignItems: "center", justifyContent: "center", border: "1.5px solid rgba(52,211,153,0.3)" }}>
            <ShoppingCartIcon sx={{ color: "#34D399", fontSize: 24 }} />
          </Box>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
              <Typography sx={{ color: "#fff", fontWeight: 900, fontSize: "21px", letterSpacing: "-0.4px" }}>
                {so.subject || so.sequenceNo || "Sales Order Overview"}
              </Typography>
              <StatusChip status={so.status} />
              {(so.work_order_ref || so.workOrderRef) && (
                <Chip
                  label={`WO: ${so.work_order_ref || so.workOrderRef}`}
                  size="small"
                  sx={{ background: "rgba(16,185,129,0.2)", color: "#6EE7B7", border: "1px solid rgba(110,231,183,0.4)", fontWeight: 800, fontFamily: "monospace" }}
                />
              )}
            </Box>
            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "12.5px", mt: 0.3 }}>
              Order Date: {so.so_creation_date || so.soCreationDate || "—"} • Company: <strong>{so.company || so.companyName || "—"}</strong>
            </Typography>
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Button
            onClick={handlePrint}
            startIcon={<PrintIcon />}
            sx={{
              background: "rgba(255,255,255,0.1)", color: "#fff",
              borderRadius: "12px", px: 2.2, py: 1, textTransform: "none", fontWeight: 700, fontSize: "13px",
              border: "1px solid rgba(255,255,255,0.2)",
              "&:hover": { background: "rgba(255,255,255,0.2)" }
            }}
          >
            Print
          </Button>

          {onEdit && (
            <Button
              onClick={onEdit}
              startIcon={<EditIcon />}
              sx={{
                background: "rgba(255,255,255,0.15)", color: "#fff",
                borderRadius: "12px", px: 2.2, py: 1, textTransform: "none", fontWeight: 700, fontSize: "13px",
                border: "1px solid rgba(255,255,255,0.3)",
                "&:hover": { background: "rgba(255,255,255,0.25)" }
              }}
            >
              Edit
            </Button>
          )}

          {/* Primary CTA: Create Invoice in Image 2 (#/receivable-invoice) */}
          <Button
            onClick={handleCreateInvoice}
            disabled={creating}
            startIcon={creating ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : <ReceiptLongIcon />}
            sx={{
              background: "linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)",
              color: "#fff", borderRadius: "12px", px: 3, py: 1.1,
              textTransform: "none", fontWeight: 800, fontSize: "13.5px",
              boxShadow: "0 4px 18px rgba(124,58,237,0.35)",
              "&:hover": { background: "linear-gradient(135deg, #6D28D9 0%, #5B21B6 100%)", transform: "translateY(-1px)", boxShadow: "0 8px 24px rgba(124,58,237,0.45)" },
              transition: "all 0.18s"
            }}
          >
            {creating ? "Generating Invoice…" : "+ Create Invoice"}
          </Button>
        </Box>
      </Box>

      {/* ── Service Execution Details Card (For Work Order Sales Orders) ── */}
      {(so.work_order_ref || so.workOrderRef) && (
        <Box sx={{ background: "#fff", borderRadius: "18px", border: "1.5px solid #A7F3D0", p: 3, mb: 3, boxShadow: "0 4px 20px rgba(16,185,129,0.06)" }}>
          <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#047857", textTransform: "uppercase", letterSpacing: "0.08em", mb: 2.5 }}>
            Service Execution Details
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }, gap: 2.5 }}>
            <Box>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Service Engineer Name</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#0F172A", mt: 0.5 }}>{so.serviceEngineerName || "—"}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Engineer Code</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#334155", fontFamily: "monospace", mt: 0.5 }}>{so.engineerCode || "—"}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Engineer Type</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#1E293B", mt: 0.5 }}>{so.engineerType || (so.franchiseId ? "Franchise" : "Employee")}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Franchise Name</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#0F172A", mt: 0.5 }}>{so.franchiseName || "—"}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Work Order Reference</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#059669", fontFamily: "monospace", mt: 0.5 }}>{so.work_order_ref || so.workOrderRef}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Completion Date</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "#334155", mt: 0.5 }}>{so.workOrderCompletionDate ? String(so.workOrderCompletionDate).slice(0, 10) : (so.so_creation_date || so.soCreationDate || "—")}</Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* ── Order Metadata Details Card (4-column Grid) ── */}
      <Box sx={{ background: "#fff", borderRadius: "18px", border: "1.5px solid #E2E8F0", p: 3, mb: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
        <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.08em", mb: 2.5 }}>
          Order Details & Customer Metadata
        </Typography>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 2.5 }}>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>SO Number</Typography>
            <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#0F172A", fontFamily: "monospace", mt: 0.5 }}>{so.subject || so.sequenceNo || "—"}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Work Order Reference</Typography>
            <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#059669", fontFamily: "monospace", mt: 0.5 }}>
              {so.work_order_ref || so.workOrderRef ? `⚡ ${so.work_order_ref || so.workOrderRef}` : "Direct Sales Order"}
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Customer / Contact</Typography>
            <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#1E293B", mt: 0.5 }}>{so.contact_name || so.contactName || "—"}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Company Name</Typography>
            <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#0F172A", mt: 0.5 }}>{so.company || so.companyName || "—"}</Typography>
          </Box>

          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Deal</Typography>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#334155", mt: 0.5 }}>{so._dealName || `#${so.dealId}`}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Order Date</Typography>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#334155", mt: 0.5 }}>{so.so_creation_date || so.soCreationDate || "—"}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Due Date</Typography>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#334155", mt: 0.5 }}>{so.due_date || so.dueDate || "—"}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Payment Terms</Typography>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#334155", mt: 0.5 }}>{so.payment_terms || so.paymentTerms || "Net 30"}</Typography>
          </Box>

          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Currency</Typography>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#1E293B", mt: 0.5 }}>{so.currency || "INR"}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Order Type</Typography>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#334155", mt: 0.5 }}>{so.sales_order_type || "Standard Sales Order"}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>SO Owner</Typography>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#334155", mt: 0.5 }}>{so.so_owner || so.soOwner || "—"}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>Status</Typography>
            <Box sx={{ mt: 0.5 }}><StatusChip status={so.status} /></Box>
          </Box>

          {so.description && (
            <Box sx={{ gridColumn: { xs: "1", md: "span 4" }, background: "#F8FAFC", p: 1.8, borderRadius: "10px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.5 }}>Scope & Description</Typography>
              <Typography sx={{ fontSize: "13px", color: "#334155" }}>{so.description}</Typography>
            </Box>
          )}
        </Box>
      </Box>

      {/* ── eCommerce Order-to-Delivery & Fulfillment Trace Card ── */}
      {(so.order_source === "eCommerce" || so.orderSource === "eCommerce" || so.external_order_id || so.externalOrderId || so.subject?.startsWith("SO-WS-")) && (
        <Box sx={{ background: "linear-gradient(135deg, #F0FDF4 0%, #EFF6FF 100%)", borderRadius: "18px", border: "1.5px solid #86EFAC", p: 3, mb: 3, boxShadow: "0 4px 20px rgba(5,150,105,0.08)" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5, flexWrap: "wrap", gap: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ width: 38, height: 38, borderRadius: "10px", background: "#059669", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 20 }}>
                🛒
              </Box>
              <Box>
                <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#065F46" }}>
                  eCommerce Order-to-Delivery Lifecycle Trace
                </Typography>
                <Typography sx={{ fontSize: "11.5px", color: "#047857" }}>
                  Synchronized live across Customer App ↔ Deal Sales Order ↔ Seller App ↔ TMS Dispatch ↔ Delivery Rider App
                </Typography>
              </Box>
            </Box>
            <Button
              onClick={() => navigate(`/order-to-delivery?orderRef=${encodeURIComponent(so.subject || so.external_order_ref || so.externalOrderRef || "")}`)}
              startIcon={<VisibilityIcon sx={{ fontSize: 16 }} />}
              sx={{
                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                color: "#fff",
                borderRadius: "10px",
                px: 2.5,
                py: 0.9,
                fontWeight: 800,
                fontSize: "12.5px",
                textTransform: "none",
                fontFamily: FF,
                boxShadow: "0 4px 12px rgba(5,150,105,0.25)",
                "&:hover": { background: "#065F46" }
              }}
            >
              Open in Control Tower
            </Button>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 2 }}>
            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Webshop Order ID</Typography>
              <Typography sx={{ fontSize: "13.5px", fontWeight: 800, color: "#0F172A", fontFamily: "monospace", mt: 0.5 }}>
                {so.external_order_id || so.externalOrderId ? `#${so.external_order_id || so.externalOrderId}` : (so.external_order_ref || so.externalOrderRef || "—")}
              </Typography>
            </Box>
            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Fulfillment Status</Typography>
              <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#1D4ED8", mt: 0.5 }}>
                📦 {so.fulfillment_status || so.fulfillmentStatus || "PENDING"}
              </Typography>
            </Box>
            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Assigned Seller</Typography>
              <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#0F172A", mt: 0.5 }}>
                🏢 {so.seller_name || so.sellerName || "Direct / Self-fulfilled"}
              </Typography>
            </Box>
            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>TMS Shipment #</Typography>
              <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#059669", fontFamily: "monospace", mt: 0.5 }}>
                {so.shipment_number || so.shipmentNumber ? `🚚 ${so.shipment_number || so.shipmentNumber}` : "Pending Packing"}
              </Typography>
            </Box>

            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Delivery Rider</Typography>
              <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#0F172A", mt: 0.5 }}>
                🏍️ {so.delivery_boy_name || so.deliveryBoyName || "Pending Assignment"}
              </Typography>
              {(so.delivery_boy_phone || so.deliveryBoyPhone) && (
                <Typography sx={{ fontSize: "11px", color: "#64748B", mt: 0.3 }}>
                  📞 {so.delivery_boy_phone || so.deliveryBoyPhone}
                </Typography>
              )}
            </Box>
            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Pickup OTP</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 900, color: "#D97706", fontFamily: "monospace", letterSpacing: "2px", mt: 0.5 }}>
                {so.pickup_otp || so.pickupOtp || "••••"}
              </Typography>
            </Box>
            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Delivery OTP</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 900, color: "#059669", fontFamily: "monospace", letterSpacing: "2px", mt: 0.5 }}>
                {so.delivery_otp || so.deliveryOtp || "••••"}
              </Typography>
            </Box>
            <Box sx={{ background: "#fff", p: 1.8, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Payment Mode</Typography>
              <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#475569", mt: 0.5 }}>
                💳 {so.payment_method || so.paymentMethod || "COD"} ({so.payment_status || so.paymentStatus || "PENDING"})
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* ── Line Items / Products Section ── */}
      <Box sx={{ background: "#fff", borderRadius: "18px", border: "1.5px solid #E2E8F0", p: 3, mb: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
        <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.08em", mb: 2 }}>
          Service Products & Line Items
        </Typography>

        <TableContainer sx={{ border: "1.5px solid #E2E8F0", borderRadius: "12px", overflow: "hidden" }}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: "linear-gradient(135deg,#F8FAFC,#F1F5F9)" }}>
                {["Line #", "Product / Service / Expense", "Code / Expense Ref", "Qty", "UOM", "Unit Price", "Tax / GST", "Line Total"].map((h, i) => (
                  <TableCell key={i} sx={{ fontWeight: 800, fontSize: "11px", color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", py: 1.8 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, color: "#94A3B8" }}>1</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#1E293B" }}>{so.subject || "Work Order Execution"}</TableCell>
                  <TableCell sx={{ color: "#64748B", fontFamily: "monospace" }}>{so.work_order_ref || "—"}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>1</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#64748B" }}>NOS</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{fmt(grandTotal)}</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#64748B" }}>18%</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: "#059669" }}>{fmt(grandTotal)}</TableCell>
                </TableRow>
              ) : items.map((it, idx) => {
                const q = parseFloat(it.qty || it.quantity || 1) || 1;
                const p = parseFloat(it.price || it.unit_price || it.unitPrice || 0) || 0;
                const tot = it.total != null ? parseFloat(it.total) : (q * p);
                const uom = it.uom || (it.line_type === "DISTANCE" ? "KM" : it.line_type === "TRAVEL_EXPENSE" ? "TRIP" : "NOS");
                const taxPct = it.tax_pct != null ? it.tax_pct : (p > 0 ? 18 : 0);
                const ref = it.linked_references || it.sap_sku || it.sap_item_code || it.sku || it.product_code || "—";
                const isTravel = it.line_type === "TRAVEL_EXPENSE" || (it.product_name && it.product_name.toLowerCase().includes("travel"));
                const isDist = it.line_type === "DISTANCE" || (it.product_name && it.product_name.toLowerCase().includes("distance"));

                return (
                  <TableRow key={idx} sx={{ "&:hover": { background: "#F8FAFC" } }}>
                    <TableCell sx={{ fontWeight: 700, color: "#94A3B8" }}>{idx + 1}</TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {isTravel ? (
                          <Box sx={{ px: 1, py: 0.3, borderRadius: "6px", background: "#FEF3C7", color: "#B45309", fontSize: "11px", fontWeight: 800 }}>✈️ TRAVEL EXPENSE</Box>
                        ) : isDist ? (
                          <Box sx={{ px: 1, py: 0.3, borderRadius: "6px", background: "#DBEAFE", color: "#1D4ED8", fontSize: "11px", fontWeight: 800 }}>📍 DISTANCE</Box>
                        ) : null}
                        <Typography sx={{ fontWeight: 700, color: "#1E293B", fontSize: "13.5px" }}>
                          {it.product_name || it.name || it.description || "Service Item"}
                        </Typography>
                      </Box>
                      {it.description && it.description !== it.product_name && (
                        <Typography sx={{ fontSize: "11.5px", color: "#64748B", mt: 0.3 }}>{it.description}</Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ color: "#475569", fontFamily: "monospace", fontSize: "12px", fontWeight: 600 }}>{ref}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{isDist ? q.toFixed(2) : q}</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: "#64748B", fontSize: "12px" }}>{uom}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{fmt(p)}</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: "#64748B" }}>{taxPct}%</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: "#059669" }}>{fmt(tot)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* ── Financial Summary ── */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
          <Box sx={{ width: { xs: "100%", sm: "320px" }, background: "#F8FAFC", borderRadius: "14px", border: "1.5px solid #E2E8F0", p: 2.5 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography sx={{ fontSize: "13px", color: "#64748B" }}>Subtotal:</Typography>
              <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#1E293B" }}>{fmt(subTotal)}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5, pb: 1.5, borderBottom: "1px dashed #CBD5E1" }}>
              <Typography sx={{ fontSize: "13px", color: "#64748B" }}>Tax / GST:</Typography>
              <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#1E293B" }}>{fmt(tax)}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography sx={{ fontSize: "14.5px", fontWeight: 800, color: "#0F172A" }}>Grand Total:</Typography>
              <Typography sx={{ fontSize: "18px", fontWeight: 900, color: "#059669" }}>{fmt(grandTotal)}</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SalesOrder() {
  const navigate = useNavigate();
  const getValues = getDropdownValues;

  const { currencies: currencyList } = useCurrencyList();
  const baseCurrency = currencyList.find(c => c.isBase)?.code || "INR";

  const segment1Opts       = useLookupOr(getValues, "SO_SEGMENT1");
  const segment2Opts       = useLookupOr(getValues, "SO_SEGMENT2");
  const soStatusOpts       = useLookupOr(getValues, "SO_STATUS");
  const paymentTermsOpts   = useLookupOr(getValues, "PAYMENT_TERMS");
  const scopeOpts          = useLookupOr(getValues, "SO_SCOPE");
  const freightByOpts      = useLookupOr(getValues, "FREIGHT_BY");
  const customerTypeOpts   = useLookupOr(getValues, "CUSTOMER_TYPE");
  const invoicingOpts      = useLookupOr(getValues, "TYPE_OF_INVOICING");
  const poTypeOpts         = useLookupOr(getValues, "NEW_PO_TYPE");
  const typeOfSaleOpts     = useLookupOr(getValues, "TYPE_OF_SALE");
  const orderChannelOpts   = useLookupOr(getValues, "ORDER_CHANNEL");
  const fulfillmentOpts    = useLookupOr(getValues, "FULFILLMENT_TYPE");
  const paymentStatusOpts  = useLookupOr(getValues, "PAYMENT_STATUS");
  const shipmentStatusOpts = useLookupOr(getValues, "SHIPMENT_STATUS");
  const isImplementationOpts = useLookupOr(getValues, "IS_IMPLEMENTATION");

  const [rows,         setRows]         = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [deals,        setDeals]        = useState([]);
  const [campaigns,    setCampaigns]    = useState([]);
  const [products,     setProducts]     = useState([]);
  const [variants,     setVariants]     = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [overviewSO,   setOverviewSO]   = useState(null);
  const [modalOpen,    setModalOpen]    = useState(false);
  const [form,         setForm]         = useState(mkEmpty());
  const [items,        setItems]        = useState([{ ...EMPTY_ITEM }]);
  const [saving,       setSaving]       = useState(false);
  const [snack,        setSnack]        = useState({ open: false, msg: "", sev: "success" });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkOpen,     setBulkOpen]     = useState(false);
  const [bulkQueue,    setBulkQueue]    = useState([]);
  const [bulkIndex,    setBulkIndex]    = useState(0);
  const [showBulkPanel, setShowBulkPanel] = useState(false);
  const [bulkGridOpen, setBulkGridOpen] = useState(false);
  const [bulkGridSaving, setBulkGridSaving] = useState(false);

  const isBulk = bulkQueue.length > 0;

  const [priceLists,        setPriceLists]        = useState([]);
  const [priceListItemsMap, setPriceListItemsMap] = useState({});
  const [activePriceListId, setActivePriceListId] = useState("");

  const loadPriceListItems = useCallback(async (plId) => {
    if (!plId) {
      setPriceListItemsMap({});
      return {};
    }
    try {
      let itemsList = [];
      try {
        const res = await api.get(`/api/price-lists/${plId}/items`);
        if (Array.isArray(res.data)) itemsList = res.data;
      } catch {
        try {
          const res2 = await api.get(`/api/price-list-items`, { params: { price_list_id: plId } });
          if (Array.isArray(res2.data)) itemsList = res2.data;
        } catch { }
      }

      const map = {};
      itemsList.forEach((it) => {
        const bPrice = parseFloat(it.base_price ?? it.basePrice ?? it.final_price ?? it.finalPrice ?? it.selling_price ?? it.sellingPrice ?? it.cost_price ?? it.costPrice ?? 0);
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
          productId: it.product_id || it.productId || null,
          skuId: it.sku_id || it.skuId || null,
        };

        const sCode = String(it.sku_code || it.skuCode || "").toLowerCase().trim();
        const pCode = String(it.product_code || it.productCode || "").toLowerCase().trim();
        const pId = String(it.product_id || it.productId || "").trim();
        const sId = String(it.sku_id || it.skuId || "").trim();
        const pName = String(it.product_name || it.productName || "").toLowerCase().trim();

        if (sCode) map[sCode] = entry;
        if (pCode) map[pCode] = entry;
        if (pId) map[pId] = entry;
        if (sId) map[sId] = entry;
        if (pName) map[pName] = entry;
      });

      setPriceListItemsMap(map);
      return map;
    } catch {
      setPriceListItemsMap({});
      return {};
    }
  }, []);

  const loadPriceLists = useCallback(async () => {
    try {
      const res = await api.get("/api/price-lists");
      const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
      setPriceLists(list);
      const soList = list.find((p) => (p.name || p.priceListName || "").toLowerCase().includes("sales order")) ||
                     list.find((p) => p.is_active || p.isActive || p.is_default || p.defaultPriceList) ||
                     list[0];
      if (soList) {
        setActivePriceListId(String(soList.id));
        loadPriceListItems(soList.id);
      }
      return list;
    } catch (err) {
      console.warn("Failed to load price lists:", err);
      setPriceLists([]);
      return [];
    }
  }, [loadPriceListItems]);

  useEffect(() => {
    loadPriceLists();
  }, [loadPriceLists]);

  const toast = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  useEffect(() => {
    Promise.allSettled([
      api.get("/deals/getall"),
      api.get("/Campaign"),
      api.get("/Product"),
      api.get("/ProductVariant"),
      api.get("/inventory/purchase-orders"),
    ]).then(([dr, camR, prodR, varR, poR]) => {
      if (dr.status   === "fulfilled") setDeals(Array.isArray(dr.value.data)       ? dr.value.data      : []);
      if (camR.status === "fulfilled") setCampaigns(Array.isArray(camR.value.data)  ? camR.value.data   : []);
      if (prodR.status === "fulfilled") setProducts(Array.isArray(prodR.value.data) ? prodR.value.data  : []);
      if (varR.status  === "fulfilled") setVariants(Array.isArray(varR.value.data) ? varR.value.data  : []);
      if (poR.status   === "fulfilled") {
        const poData = poR.value.data;
        setPurchaseOrders(Array.isArray(poData) ? poData : (poData?.content || poData?.data || []));
      }
    });
  }, []);

  const refreshSOs = async (dealList) => {
    let dl = dealList;
    if (!dl) {
      try {
        const r = await api.get("/deals/getall");
        dl = Array.isArray(r.data) ? r.data : [];
        setDeals(dl);
      } catch {
        dl = [];
      }
    }

    const currentAccountId = getAuthItem("accountId");
    const isSuperAdmin = getAuthItem("isSuperAdmin") === "true";

    try {
      const allRes = await api.get("/deals/salesorders/all");
      if (Array.isArray(allRes.data)) {
        const mapped = allRes.data.map((so) => {
          const matchedDeal = dl.find((d) => String(d.id) === String(so.dealId));
          const isEcom = so.orderSource === "eCommerce" || so.order_source === "eCommerce" || so.subject?.startsWith("SO-WS-");
          return normaliseRow({
            ...so,
            _dealName: matchedDeal?.deal_name || (isEcom ? "🛒 eCommerce Webshop" : (so.workOrderRef ? `WO: ${so.workOrderRef}` : (so.dealId ? `#${so.dealId}` : "Standard Deal"))),
          });
        });
        // Auto-merge live eCommerce Webshop orders to guarantee zero missing orders
        try {
          const wsRes = await api.get("/api/webshop/orders");
          if (Array.isArray(wsRes.data)) {
            wsRes.data.forEach((wo) => {
              const soNum = wo.salesOrderNumber || `SO-${wo.orderNumber}`;
              const exists = mapped.some((r) => r.subject === soNum || r.external_order_id === wo.orderId || r.external_order_ref === wo.orderNumber);
              if (!exists && wo.orderNumber) {
                mapped.unshift(normaliseRow({
                  id: wo.salesOrderId || `ws-${wo.id}`,
                  subject: soNum,
                  sequence_no: soNum,
                  deal_id: 0,
                  _dealName: "🛒 eCommerce Webshop",
                  contact_name: wo.customerId || "Webshop Customer",
                  company: "BizCore Retail",
                  so_creation_date: wo.orderedAt ? String(wo.orderedAt).substring(0, 10) : new Date().toISOString().substring(0, 10),
                  due_date: new Date(Date.now() + 86400000 * 2).toISOString().substring(0, 10),
                  status: wo.orderStatus === "CANCELLED" ? "Cancelled" : "Approved",
                  fulfillment_status: wo.orderStatus || "ORDER_PLACED",
                  sales_order_type: "Standard Sales Order",
                  order_source: "eCommerce",
                  orderSource: "eCommerce",
                  external_order_id: wo.orderId,
                  external_order_ref: wo.orderNumber,
                  sub_total: Number(wo.subtotal || wo.grandTotal || 0),
                  discount: Number(wo.discountAmount || 0),
                  tax: Number(wo.taxAmount || 0),
                  grand_total: Number(wo.grandTotal || 0),
                  payment_method: (wo.paymentMethod || "COD").toUpperCase(),
                  payment_terms: (wo.paymentMethod === "COD" || !wo.paymentMethod) ? "Cash on Delivery" : "Prepaid Online",
                  payment_status: wo.paymentStatus || "PENDING",
                  pickup_otp: wo.pickupOtp,
                  delivery_otp: wo.deliveryOtp,
                  shipment_number: wo.shipmentNumber,
                  delivery_boy_name: wo.deliveryBoyName,
                }));
              }
            });
          }
        } catch { }

        const scopedRows = mapped.filter((r) => {
          if (!currentAccountId || isSuperAdmin) return true;
          if (r.order_source === "eCommerce" || r.orderSource === "eCommerce" || r.subject?.startsWith("SO-WS-")) return true;
          if (r.account_id && String(r.account_id) !== String(currentAccountId)) {
            return false;
          }
          return true;
        });
        setRows(scopedRows);
        return;
      }
    } catch {
      // fallback to per-deal
    }

    if (!dl.length) { setRows([]); return; }
    const results = await Promise.all(
      dl.map((d) =>
        api.get(`/deals/${d.id}/salesorders`)
          .then((r) => (Array.isArray(r.data) ? r.data : []).map((so) => normaliseRow({ ...so, _dealName: d.deal_name })))
          .catch(() => [])
      )
    );
    const flat = results.flat();
    const scopedRows = flat.filter((r) => {
      if (!currentAccountId || isSuperAdmin) return true;
      if (r.account_id && String(r.account_id) !== String(currentAccountId)) {
        return false;
      }
      return true;
    });
    setRows(scopedRows);
  };

  useEffect(() => {
    refreshSOs(deals);
    // Automatically prune any accumulated duplicate Work Order Sales Orders
    api.post("/deals/salesorders/cleanup-duplicates")
      .then(() => refreshSOs(deals))
      .catch(() => {});
  }, [deals]);

  const [syncingPrices, setSyncingPrices] = useState(false);

  const handleSyncPrices = async () => {
    try {
      setSyncingPrices(true);
      const res = await api.post("/deals/salesorders/reprice-work-orders");
      const cnt = res.data?.repricedCount ?? 0;
      toast(`Price List Sync complete! (${cnt} Work Order SOs repriced from Price List)`, "success");
      await refreshSOs(deals);
    } catch {
      toast("Failed to sync prices from Price List", "error");
    } finally {
      setSyncingPrices(false);
    }
  };

  const openCreate = () => { 
    const empty = mkEmpty();
    const soList = priceLists.find((p) => (p.name || p.priceListName || "").toLowerCase().includes("sales order")) ||
                   priceLists.find((p) => p.is_active || p.isActive) ||
                   priceLists[0];
    if (soList) {
      empty.price_list_id = String(soList.id);
      empty.price_list_name = soList.name || soList.priceListName || "Sales Order Price List";
      setActivePriceListId(String(soList.id));
      loadPriceListItems(soList.id);
    }
    setForm(empty); 
    setItems([{ ...EMPTY_ITEM }]); 
    setModalOpen(true); 
  };

  const openEdit = (so) => {
    const { createdAt, _dealName, ...safe } = so;
    const targetPlId = safe.priceListId || safe.price_list_id || "";
    if (targetPlId) {
      setActivePriceListId(String(targetPlId));
      loadPriceListItems(targetPlId);
    } else {
      const soList = priceLists.find((p) => (p.name || p.priceListName || "").toLowerCase().includes("sales order")) || priceLists[0];
      if (soList) {
        setActivePriceListId(String(soList.id));
        loadPriceListItems(soList.id);
      }
    }
    setForm({
      ...safe,
      so_creation_date: safe.soCreationDate || safe.so_creation_date || "",
      due_date: safe.dueDate || safe.due_date || "",
      contact_name: safe.contactName || safe.contact_name || "",
      company: safe.companyName || safe.company || "",
      so_owner: safe.soOwner || safe.so_owner || "",
      quote_name: safe.quoteName || safe.quote_name || "",
      sap_customer_code: safe.sapCustomerCode || safe.sap_customer_code || "",
      currency: safe.currency || "INR",
      exchange_rate: safe.exchangeRate || safe.exchange_rate || "1",
      currency_source: safe.currencySource || safe.currency_source || "DEFAULT",
      campaign: safe.campaign || "",
      partner: safe.partner || "",
      bill_to: safe.billTo || safe.bill_to || "",
      end_customer: safe.endCustomer || safe.end_customer || "",
      referral_partner: safe.referralPartner || safe.referral_partner || "",
      segment1: safe.segment1 || "",
      segment2: safe.segment2 || "",
      zone: safe.zone || "",
      amc_sim_platform_date: safe.amcSimPlatformDate || safe.amc_sim_platform_date || "",
      payment_terms: safe.paymentTerms || safe.payment_terms || "",
      delivery_terms: safe.deliveryTerms || safe.delivery_terms || "",
      freight_by: safe.freightBy || safe.freight_by || "",
      scope: safe.scope || "",
      type_of_invoicing: safe.typeOfInvoicing || safe.type_of_invoicing || "",
      customer_type: safe.customerType || safe.customer_type || "",
      purchase_order: safe.purchaseOrder || safe.purchase_order || "",
      po_date: safe.poDate || safe.po_date || "",
      po_copy: safe.poCopy || safe.po_copy || "",
      new_po_type: safe.newPoType || safe.new_po_type || "",
      sap_billing_address: safe.sapBillingAddress || safe.sap_billing_address || "",
      sap_shipping_address: safe.sapShippingAddress || safe.sap_shipping_address || "",
      billing_address2: safe.billingAddress2 || safe.billing_address2 || "",
      shipping_address2: safe.shippingAddress2 || safe.shipping_address2 || "",
      commission_pct: safe.commissionPct || safe.commission_pct || "",
      commission_terms: safe.commissionTerms || safe.commission_terms || "",
      is_implementation: safe.isImplementation || safe.is_implementation || "",
      implementation_terms: safe.implementationTerms || safe.implementation_terms || "",
      reason_for_approval: safe.reasonForApproval || safe.reason_for_approval || "",
      sap_so_number: safe.sapSoNumber || safe.sap_so_number || "",
      reason_for_not_booking: safe.reasonForNotBooking || safe.reason_for_not_booking || "",
      terms_and_conditions: safe.termsAndConditions || safe.terms_and_conditions || "",
      sales_order_type: safe.salesOrderType || safe.sales_order_type || "Standard Sales Order",
      price_list_id: safe.priceListId || safe.price_list_id || (targetPlId ? String(targetPlId) : ""),
      price_list_name: safe.priceListName || safe.price_list_name || "",
      work_order_ref: safe.workOrderRef || safe.work_order_ref || "",
      discount: safe.discount || 0, tax: safe.tax || 0, adjustment: safe.adjustment || 0,
    });
    try {
      const parsed = JSON.parse(so.ordered_items_json || so.productsJson || "[]");
      setItems(parsed.length ? parsed : [{ ...EMPTY_ITEM }]);
    } catch { setItems([{ ...EMPTY_ITEM }]); }
    setModalOpen(true);
  };

  const closeModal = () => { setModalOpen(false); setShowBulkPanel(false); if (!isBulk) { setBulkQueue([]); setBulkIndex(0); } };

  const buildPayload = (formData, totals) => {
    const rest = formData;
    return {
      dealId: rest.dealId, subject: rest.subject, status: rest.status,
      salesOrderType: rest.sales_order_type || "Standard Sales Order",
      priceListId: rest.price_list_id || activePriceListId || null,
      priceListName: rest.price_list_name || "",
      workOrderRef: rest.work_order_ref || "",
      soCreationDate: rest.so_creation_date || "", dueDate: rest.due_date || "",
      contactName: rest.contact_name || "", companyName: rest.company || "",
      subTotal: totals.sub_total, grandTotal: totals.grand_total,
      discount: Number(rest.discount || 0), tax: Number(rest.tax || 0), adjustment: Number(rest.adjustment || 0),
      productsJson: JSON.stringify(items), ordered_items_json: JSON.stringify(items),
      termsAndConditions: rest.terms_and_conditions || "", description: rest.description || "",
      soOwner: rest.so_owner || "", quoteName: rest.quote_name || "",
      sapCustomerCode: rest.sap_customer_code || "",
      currency: rest.currency || "INR", exchangeRate: rest.exchange_rate || "1", currencySource: rest.currency_source || "DEFAULT",
      campaign: rest.campaign || "", partner: rest.partner || "",
      billTo: rest.bill_to || "", endCustomer: rest.end_customer || "",
      referralPartner: rest.referral_partner || "",
      segment1: rest.segment1 || "", segment2: rest.segment2 || "", zone: rest.zone || "",
      amcSimPlatformDate: rest.amc_sim_platform_date || "",
      paymentTerms: rest.payment_terms || "", deliveryTerms: rest.delivery_terms || "",
      freightBy: rest.freight_by || "", scope: rest.scope || "",
      typeOfInvoicing: rest.type_of_invoicing || "", customerType: rest.customer_type || "",
      purchaseOrder: rest.purchase_order || "", poDate: rest.po_date || "",
      poCopy: rest.po_copy || "", newPoType: rest.new_po_type || "",
      sapBillingAddress: rest.sap_billing_address || "", sapShippingAddress: rest.sap_shipping_address || "",
      billingAddress2: rest.billing_address2 || "", shippingAddress2: rest.shipping_address2 || "",
      commissionPct: rest.commission_pct || "", commissionTerms: rest.commission_terms || "",
      isImplementation: rest.is_implementation || "", implementationTerms: rest.implementation_terms || "",
      reasonForApproval: rest.reason_for_approval || "",
      sapSoNumber: rest.sap_so_number || "", reasonForNotBooking: rest.reason_for_not_booking || "",
      orderChannel: rest.order_channel || "", cartId: rest.cart_id || "",
      fulfillmentType: rest.fulfillment_type || "", b2cCustomerId: rest.b2c_customer_id || "",
      storeId: rest.store_id || "", paymentStatus: rest.payment_status || "",
      shipmentStatus: rest.shipment_status || "",
      accountId: getAuthItem("accountId") ? Number(getAuthItem("accountId")) : undefined,
      ...(rest.id ? { id: rest.id } : {}),
    };
  };

  const handleSave = async (totals) => {
    if (!form.dealId) return toast("Please select a deal", "error");
    if (!form.subject?.trim()) return toast("Subject / SO # is required", "error");
    setSaving(true);
    const payload = buildPayload(form, totals);
    try {
      if (form.id) {
        await api.put(`/deals/${form.dealId}/salesorders/${form.id}`, payload);
        toast("Sales Order updated ✓");
      } else {
        await api.post(`/deals/${form.dealId}/salesorders`, payload);
        toast(isBulk ? `SO ${bulkIndex + 1}/${bulkQueue.length} saved! ✓` : "Sales Order created ✓");
      }
      // Bulk mode: advance to next
      if (isBulk && !form.id) {
        const next = bulkIndex + 1;
        if (next < bulkQueue.length) {
          setBulkIndex(next);
          setForm({ ...bulkQueue[next] });
          setItems([{ ...EMPTY_ITEM }]);
          await refreshSOs();
          setSaving(false);
          return;
        } else {
          toast(`All ${bulkQueue.length} Sales Orders saved! 🎉`, "success");
          setBulkQueue([]); setBulkIndex(0);
          setModalOpen(false);
          await refreshSOs();
          setSaving(false);
          return;
        }
      }
      setModalOpen(false);
      await refreshSOs();
    } catch {
      toast("Failed to save Sales Order", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    const next = bulkIndex + 1;
    if (next < bulkQueue.length) {
      setBulkIndex(next);
      setForm({ ...bulkQueue[next] });
      setItems([{ ...EMPTY_ITEM }]);
    } else {
      setBulkQueue([]); setBulkIndex(0); setModalOpen(false);
      toast("Bulk upload completed", "success");
    }
  };

  // Direct bulk save — saves all rows to API and logs to upload management
  const handleBulkGridSave = async (parsedRows, fileName) => {
    if (!parsedRows.length) return;
    setBulkGridSaving(true);
    let saved = 0, failed = 0;
    const errors = [];

    // Build a name→id lookup so CSV can use deal_name instead of deal_id
    const dealNameMap = {};
    deals.forEach(d => {
      if (d.deal_name) dealNameMap[d.deal_name.trim().toLowerCase()] = d.id;
    });

    for (const row of parsedRows) {
      // Resolve dealId: prefer numeric deal_id, fallback to deal_name lookup
      let dealIdInt = parseInt(row.dealId, 10);
      if (isNaN(dealIdInt) && row.dealId) {
        const resolved = dealNameMap[String(row.dealId).trim().toLowerCase()];
        if (resolved) dealIdInt = resolved;
      }
      // Also try deal_name column directly if dealId was empty
      if (!dealIdInt && row.deal_name) {
        const resolved = dealNameMap[String(row.deal_name).trim().toLowerCase()];
        if (resolved) dealIdInt = resolved;
      }

      if (!dealIdInt || !row.subject?.trim()) {
        failed++;
        errors.push(`Row "${row.subject || "unknown"}": valid deal_id or deal_name required (and subject)`);
        continue;
      }
      const items = [{ ...EMPTY_ITEM }];
      const totals = calcTotals(items, 0, 0);
      const payload = {
        dealId: dealIdInt, subject: row.subject, status: row.status || "Approved",
        salesOrderType: row.sales_order_type || "Standard Sales Order",
        soCreationDate: row.so_creation_date || new Date().toISOString().slice(0,10),
        dueDate: row.due_date || "",
        contactName: row.contact_name || "", companyName: row.company || "",
        subTotal: totals.sub_total, grandTotal: totals.grand_total,
        discount: 0, tax: 0, adjustment: 0,
        productsJson: "[]", ordered_items_json: "[]",
        soOwner: row.so_owner || "", quoteName: row.quote_name || "",
        sapCustomerCode: row.sap_customer_code || "",
        currency: row.currency || "INR", exchangeRate: row.exchange_rate || "1", currencySource: "DEFAULT",
        campaign: row.campaign || "", partner: row.partner || "",
        billTo: row.bill_to || "", endCustomer: row.end_customer || "",
        referralPartner: row.referral_partner || "",
        paymentTerms: row.payment_terms || "", description: row.description || "",
        accountId: getAuthItem("accountId") ? Number(getAuthItem("accountId")) : undefined,
      };
      try {
        await api.post(`/deals/${dealIdInt}/salesorders`, payload);
        saved++;
      } catch (err) {
        failed++;
        const msg = err?.response?.data?.message || err?.response?.data || err?.message || "API error";
        errors.push(`Row "${row.subject}" (deal_id=${dealIdInt}): ${msg}`);
      }
    }
    // Log to upload management — record actual result per row
    try {
      const csvContent = [
        "deal_id,subject,so_owner,company,contact_name,status,so_creation_date,due_date,currency,partner,payment_terms,description,result",
        ...parsedRows.map(r => `${r.dealId},${r.subject},${r.so_owner || ""},${r.company || ""},${r.contact_name || ""},${r.status || "Draft"},${r.so_creation_date || ""},${r.due_date || ""},${r.currency || "INR"},${r.partner || ""},${r.payment_terms || ""},${r.description || ""},${errors.some(e => e.includes(`"${r.subject}"`)) ? "Failed" : "Saved"}`)
      ].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv" });
      const file = new File([blob], fileName || "bulk_salesorder.csv", { type: "text/csv" });
      const formData = new FormData();
      formData.append("moduleName", "Sales Orders");
      formData.append("file", file);
      await api.post("/api/upload-management/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
    } catch { /* upload management log is best-effort */ }
    setBulkGridOpen(false);
    setBulkGridSaving(false);
    if (errors.length > 0) {
      console.error("Bulk SO upload errors:", errors);
    }
    await refreshSOs();
    const msg = saved > 0
      ? `Bulk upload complete: ${saved} saved${failed ? `, ${failed} failed` : ""} ✓`
      : `Bulk upload failed: ${failed} rows failed. Check deal_id values match existing deals.`;
    toast(msg, saved > 0 ? "success" : "error");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/deals/${deleteTarget.dealId}/salesorders/${deleteTarget.id}`);
      toast("Sales Order deleted");
      setRows((r) => r.filter((x) => x.id !== deleteTarget.id));
    } catch { toast("Failed to delete", "error"); }
    finally { setDeleteTarget(null); }
  };

  const filtered = useMemo(() => rows.filter((r) => {
    const s = search.toLowerCase();
    const ok = !s || [r.subject, r.contact_name, r.company, r._dealName, r.status, r.work_order_ref, r.external_order_id, r.externalOrderRef, r.shipment_number, r.shipmentNumber, r.seller_name, r.delivery_boy_name].some((v) => v?.toLowerCase().includes(s));
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    const isWO = Boolean(r.work_order_ref || r.workOrderRef || r.subject?.startsWith("SO-WO-"));
    const isEcom = Boolean(r.order_source === "eCommerce" || r.orderSource === "eCommerce" || r.external_order_id || r.externalOrderId || r.subject?.startsWith("SO-WS-"));
    const matchesSource = sourceFilter === "All"
      ? true
      : sourceFilter === "eCommerce"
        ? isEcom
        : sourceFilter === "WO"
          ? isWO
          : (!isWO && !isEcom);
    return ok && matchesStatus && matchesSource;
  }), [rows, search, statusFilter, sourceFilter]);

  const kpi = useMemo(() => ({
    total:    rows.length,
    approved: rows.filter((r) => r.status === "Approved").length,
    pending:  rows.filter((r) => r.status === "Sent for Approval").length,
    totalVal: rows.reduce((s, r) => s + (r.grand_total || r.grandTotal || 0), 0),
  }), [rows]);

  if (overviewSO) {
    return (
      <>
        <SOOverviewView
          so={overviewSO}
          onBack={() => setOverviewSO(null)}
          onEdit={() => {
            const rowToEdit = overviewSO;
            setOverviewSO(null);
            openEdit(rowToEdit);
          }}
          onInvoiceCreated={() => {
            refreshSOs();
          }}
          toast={toast}
        />
        <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
          <Alert severity={snack.sev} sx={{ borderRadius: "12px", fontFamily: FF, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.15)" }}>{snack.msg}</Alert>
        </Snackbar>
      </>
    );
  }

  if (modalOpen) {
    return (
      <>
        <SOFormView
          form={form} setForm={setForm}
          items={items} setItems={setItems}
          deals={deals} campaigns={campaigns} products={products} variants={variants} purchaseOrders={purchaseOrders}
          onSave={handleSave} onClose={closeModal} saving={saving}
          currencyList={currencyList} baseCurrency={baseCurrency}
          segment1Opts={segment1Opts} segment2Opts={segment2Opts}
          soStatusOpts={soStatusOpts} paymentTermsOpts={paymentTermsOpts}
          scopeOpts={scopeOpts} freightByOpts={freightByOpts}
          customerTypeOpts={customerTypeOpts} invoicingOpts={invoicingOpts}
          poTypeOpts={poTypeOpts} typeOfSaleOpts={typeOfSaleOpts}
          isImplementationOpts={isImplementationOpts}
          orderChannelOpts={orderChannelOpts} fulfillmentOpts={fulfillmentOpts}
          paymentStatusOpts={paymentStatusOpts} shipmentStatusOpts={shipmentStatusOpts}
          priceLists={priceLists} priceListItemsMap={priceListItemsMap}
          activePriceListId={activePriceListId} setActivePriceListId={setActivePriceListId}
          loadPriceListItems={loadPriceListItems}
          isBulk={isBulk} bulkIndex={bulkIndex} bulkTotal={bulkQueue.length}
          onSkip={isBulk ? handleSkip : undefined}
          showBulkPanel={showBulkPanel}
          onBulkPanelClose={() => setShowBulkPanel(false)}
          onBulkPanelOpen={() => setShowBulkPanel(true)}
          onBulkParsed={(rows) => {
            if (rows.length > 0) {
              setBulkQueue(rows);
              setBulkIndex(0);
              setForm({ ...rows[0] });
              setItems([{ ...EMPTY_ITEM }]);
              setShowBulkPanel(false);
            }
          }}
        />
        {/* Snackbar for notifications inside form view */}
        <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
          <Alert severity={snack.sev} sx={{ borderRadius: "12px", fontFamily: FF, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.15)" }}>{snack.msg}</Alert>
        </Snackbar>
      </>
    );
  }

  return (
    <Box sx={{ p: 3, minHeight: "100vh", background: "linear-gradient(160deg,#F0FDF4 0%,#F1F5F9 40%,#EFF6FF 100%)", fontFamily: FF }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      {/* ── Page Header ── */}
      <Box sx={{
        background: "linear-gradient(135deg,#065F46 0%,#059669 50%,#0891B2 100%)",
        borderRadius: "20px", px: 3, py: 2.5, mb: 3,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        boxShadow: "0 12px 40px rgba(5,150,105,0.3)",
        position: "relative", overflow: "hidden",
        "&::before": { content: '""', position: "absolute", right: -60, top: -60, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.07)", pointerEvents: "none" },
        "&::after":  { content: '""', position: "absolute", right: 80, bottom: -40, width: 140, height: 140, borderRadius: "50%", background: "rgba(255,255,255,0.05)", pointerEvents: "none" },
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, position: "relative" }}>
          <Box sx={{ width: 48, height: 48, borderRadius: "14px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", border: "1.5px solid rgba(255,255,255,0.3)", backdropFilter: "blur(8px)" }}>
            <ShoppingCartIcon sx={{ color: "#6EE7B7", fontSize: 26 }} />
          </Box>
          <Box>
            <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: "20px", fontFamily: FF, letterSpacing: "-0.3px" }}>Sales Orders</Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: "12px", fontFamily: FF }}>Manage all deal sales orders</Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", position: "relative" }}>
          
          {/* Bulk Upload button */}
          <Button
            onClick={() => setBulkGridOpen(true)}
            startIcon={<UploadFileIcon sx={{ fontSize: 17 }} />}
            sx={{
              background: "rgba(255,255,255,0.15)", color: "#fff",
              border: "1.5px solid rgba(255,255,255,0.4)",
              borderRadius: "12px", px: 2.5, py: 1.1,
              fontWeight: 700, fontSize: "13px", textTransform: "none", fontFamily: FF,
              "&:hover": { background: "rgba(255,255,255,0.25)", transform: "translateY(-2px)" },
              transition: "all 0.2s",
            }}
          >Bulk Upload</Button>
          {/* New SO button */}
          <Button
            onClick={openCreate}
            startIcon={<AddIcon sx={{ fontSize: 18 }} />}
            sx={{
              background: "#fff", color: "#065F46",
              borderRadius: "12px", px: 2.5, py: 1.1,
              fontWeight: 800, fontSize: "13.5px", textTransform: "none", fontFamily: FF,
              boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
              "&:hover": { background: "#F0FDF4", transform: "translateY(-2px)", boxShadow: "0 8px 24px rgba(0,0,0,0.22)" },
              transition: "all 0.2s",
            }}
          >New Sales Order</Button>
        </Box>
      </Box>

      {/* ── KPI Cards ── */}
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 2, mb: 3 }}>
        <KpiCard label="Total Orders"     val={kpi.total}         grad="linear-gradient(135deg,#065F46,#059669)"      icon="📋" delay={0}   />
        <KpiCard label="Approved"         val={kpi.approved}      grad="linear-gradient(135deg,#1E40AF,#3B82F6)"      icon="✅" delay={100} />
        <KpiCard label="Pending Approval" val={kpi.pending}       grad="linear-gradient(135deg,#92400E,#F59E0B)"      icon="⏳" delay={200} />
        <KpiCard label="Total Value"      val={fmt(kpi.totalVal)} grad="linear-gradient(135deg,#6B21A8,#A855F7)"      icon="💰" delay={300} />
      </Box>

      {/* ── Toolbar ── */}
      <Box sx={{ display: "flex", gap: 2, mb: 2.5, alignItems: "center" }}>
        <Box sx={{ flex: 1, maxWidth: 420, position: "relative" }}>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SO #, contact, company, deal…"
            style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #E2E8F0", borderRadius: 12, padding: "10px 14px 10px 40px", fontSize: 13.5, color: "#1E293B", background: "#fff", outline: "none", fontFamily: FF, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
            onFocus={(e) => { e.target.style.borderColor = "#059669"; e.target.style.boxShadow = "0 0 0 4px rgba(5,150,105,0.12)"; }}
            onBlur={(e) => { e.target.style.borderColor = "#E2E8F0"; e.target.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"; }}
          />
          <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#94A3B8", fontSize: 15 }}>🔍</span>
        </Box>
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}
          style={{ border: "1.5px solid #E2E8F0", borderRadius: 12, padding: "10px 16px", fontSize: 13.5, color: "#1E293B", background: "#fff", outline: "none", fontFamily: FF, cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          <option value="All">All Sources</option>
          <option value="eCommerce">🛒 eCommerce Orders</option>
          <option value="WO">Work Order SO</option>
          <option value="STD">Standard SO</option>
        </select>
        <Button
          onClick={() => navigate("/order-to-delivery")}
          startIcon={<VisibilityIcon sx={{ fontSize: 16 }} />}
          sx={{
            border: "1.5px solid #93C5FD",
            borderRadius: "12px",
            px: 2,
            py: "9px",
            fontSize: "12.5px",
            fontWeight: 700,
            color: "#1D4ED8",
            background: "#EFF6FF",
            textTransform: "none",
            fontFamily: FF,
            whiteSpace: "nowrap",
            "&:hover": { background: "#DBEAFE", borderColor: "#60A5FA" },
            boxShadow: "0 2px 8px rgba(29,78,216,0.08)",
          }}
        >
          Control Tower 🚀
        </Button>
        <Button
          onClick={handleSyncPrices}
          disabled={syncingPrices}
          title="Recalculate product prices for Work Order Sales Orders from active Price List"
          startIcon={<SyncIcon sx={{ fontSize: 16 }} />}
          sx={{
            border: "1.5px solid #A7F3D0",
            borderRadius: "12px",
            px: 2,
            py: "9px",
            fontSize: "12.5px",
            fontWeight: 700,
            color: "#065F46",
            background: "#ECFDF5",
            textTransform: "none",
            fontFamily: FF,
            whiteSpace: "nowrap",
            "&:hover": { background: "#D1FAE5", borderColor: "#6EE7B7" },
            boxShadow: "0 2px 8px rgba(5,150,105,0.08)",
          }}
        >
          {syncingPrices ? "Syncing Prices…" : "Sync Price List"}
        </Button>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          style={{ border: "1.5px solid #E2E8F0", borderRadius: 12, padding: "10px 16px", fontSize: 13.5, color: "#1E293B", background: "#fff", outline: "none", fontFamily: FF, cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          <option value="All">All Statuses</option>
          {(soStatusOpts || []).map((s, i) => <option key={i} value={s}>{s}</option>)}
        </select>
        <Typography sx={{ fontSize: "12.5px", color: "#64748B", fontFamily: FF, ml: "auto" }}>
          Showing <strong>{filtered.length}</strong> of <strong>{rows.length}</strong> records
        </Typography>
      </Box>

      {/* ── Table ── */}
      <Box sx={{ background: "#fff", borderRadius: "16px", border: "1.5px solid #E2E8F0", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", overflow: "hidden" }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ background: "linear-gradient(135deg,#F8FAFC,#F1F5F9)" }}>
                {["SO #", "SO Type", "Deal", "Contact", "Company", "SO Date", "Due Date", "Status", "Grand Total", "Actions"].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 800, fontSize: "11px", color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", py: 2, fontFamily: FF, borderBottom: "2px solid #E2E8F0" }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} sx={{ textAlign: "center", py: 10, color: "#94A3B8" }}>
                    <ShoppingCartIcon sx={{ fontSize: 52, opacity: .2, display: "block", mx: "auto", mb: 1.5 }} />
                    <Typography sx={{ fontSize: 15, fontWeight: 700, fontFamily: FF, color: "#64748B" }}>No sales orders found</Typography>
                    <Typography sx={{ fontSize: 12.5, mt: 0.5, fontFamily: FF, color: "#94A3B8" }}>Click "New Sales Order" or use Bulk Upload to get started</Typography>
                  </TableCell>
                </TableRow>
              ) : filtered.map((row, idx) => (
                <TableRow key={row.id} sx={{ "&:hover": { background: "#F0FDF4" }, "& td": { borderBottom: "1px solid #F1F5F9", py: 2, fontFamily: FF }, transition: "background 0.15s" }}>
                  <TableCell
                    onClick={() => setOverviewSO(row)}
                    sx={{ fontWeight: 800, color: "#059669", fontSize: "13.5px", cursor: "pointer", textDecoration: "underline", "&:hover": { color: "#047857" } }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <span>{row.subject || "—"}</span>
                      {(row.order_source === "eCommerce" || row.orderSource === "eCommerce" || row.subject?.startsWith("SO-WS-")) && (
                        <Chip
                          label="🛒 eCommerce"
                          size="small"
                          sx={{
                            background: "linear-gradient(135deg,#ECFDF5,#D1FAE5)",
                            color: "#065F46",
                            border: "1px solid #10B981",
                            fontWeight: 800,
                            fontSize: "10px",
                            height: 20,
                            borderRadius: "6px"
                          }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.sales_order_type || "Standard Sales Order"}
                      size="small"
                      sx={{
                        background: SO_TYPE_META[row.sales_order_type]?.bg || "#EFF6FF",
                        color: SO_TYPE_META[row.sales_order_type]?.color || "#1D4ED8",
                        border: `1.5px solid ${SO_TYPE_META[row.sales_order_type]?.border || "#BFDBFE"}`,
                        fontWeight: 700,
                        fontSize: "11px",
                        borderRadius: "8px",
                        height: 24,
                        fontFamily: FF,
                      }}
                    />
                    {row.work_order_ref && (
                      <Typography sx={{ fontSize: "10.5px", color: "#059669", fontWeight: 700, mt: 0.3, fontFamily: "monospace" }}>
                        ⚡ {row.work_order_ref}
                      </Typography>
                    )}
                    {(row.fulfillment_status || row.fulfillmentStatus) && (
                      <Typography sx={{ fontSize: "10.5px", color: "#2563EB", fontWeight: 700, mt: 0.3, fontFamily: "monospace" }}>
                        📦 {row.fulfillment_status || row.fulfillmentStatus}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ fontSize: "13px", color: "#475569" }}>{row._dealName || `#${row.dealId}`}</TableCell>
                  <TableCell sx={{ fontSize: "13.5px" }}>{row.contact_name || "—"}</TableCell>
                  <TableCell sx={{ fontSize: "13.5px" }}>{row.company || "—"}</TableCell>
                  <TableCell sx={{ fontSize: "12.5px", color: "#64748B" }}>{row.so_creation_date || "—"}</TableCell>
                  <TableCell sx={{ fontSize: "12.5px", color: "#64748B" }}>{row.due_date || "—"}</TableCell>
                  <TableCell><StatusChip status={row.status} /></TableCell>
                  <TableCell sx={{ fontWeight: 800, color: "#065F46", fontSize: "13.5px" }}>{fmt(row.grand_total)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Tooltip title="View Overview">
                        <IconButton
                          onClick={() => setOverviewSO(row)}
                          size="small"
                          sx={{
                            width: 30,
                            height: 30,
                            p: 0,
                            borderRadius: "8px",
                            border: "1.5px solid #CBD5E1",
                            background: "#F8FAFC",
                            color: "#475569",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                            transition: "all 0.18s ease-in-out",
                            "&:hover": { borderColor: "#3B82F6", background: "#EFF6FF", color: "#2563EB", transform: "translateY(-1px)" },
                          }}
                        >
                          <VisibilityIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton
                          onClick={() => openEdit(row)}
                          size="small"
                          sx={{
                            width: 30,
                            height: 30,
                            p: 0,
                            borderRadius: "8px",
                            border: "1.5px solid #CBD5E1",
                            background: "#F8FAFC",
                            color: "#475569",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                            transition: "all 0.18s ease-in-out",
                            "&:hover": { borderColor: "#10B981", background: "#ECFDF5", color: "#059669", transform: "translateY(-1px)" },
                          }}
                        >
                          <EditIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          onClick={() => setDeleteTarget(row)}
                          size="small"
                          sx={{
                            width: 30,
                            height: 30,
                            p: 0,
                            borderRadius: "8px",
                            border: "1.5px solid #CBD5E1",
                            background: "#F8FAFC",
                            color: "#475569",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                            transition: "all 0.18s ease-in-out",
                            "&:hover": { borderColor: "#EF4444", background: "#FEF2F2", color: "#DC2626", transform: "translateY(-1px)" },
                          }}
                        >
                          <DeleteIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <AuditWhoButton iconSize={16} style={{ width: 30, height: 30 }} onClick={() => setWhoModalRecord(row)} />
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* ── Bulk Upload Grid Dialog ── */}
      {bulkGridOpen && (
        <BulkUploadGridDialog
          onClose={() => setBulkGridOpen(false)}
          onSave={handleBulkGridSave}
          saving={bulkGridSaving}
        />
      )}

      {/* ── Delete Confirm ── */}
      {deleteTarget && (
        <DeleteConfirmModal
          soSubject={deleteTarget.subject || "this order"}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* ── Snackbar ── */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} sx={{ borderRadius: "12px", fontFamily: FF, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.15)" }}>{snack.msg}</Alert>
      </Snackbar>

      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </Box>
  );
}