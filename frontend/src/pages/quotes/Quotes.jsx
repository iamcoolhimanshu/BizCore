import React, { useEffect, useState, useMemo, useRef } from "react";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton,
  Snackbar, Alert, Chip, Tooltip, CircularProgress,
} from "@mui/material";
import AddIcon              from "@mui/icons-material/Add";
import EditIcon             from "@mui/icons-material/Edit";
import DeleteIcon           from "@mui/icons-material/Delete";
import RequestQuoteIcon     from "@mui/icons-material/RequestQuote";
import CloseIcon            from "@mui/icons-material/Close";
import SearchIcon           from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckIcon            from "@mui/icons-material/Check";
import WarningAmberIcon     from "@mui/icons-material/WarningAmber";
import UploadFileIcon       from "@mui/icons-material/UploadFile";
import DownloadIcon         from "@mui/icons-material/Download";
import api from "../../api/api";
import { CRM } from "../../components/crmTheme";
import { getDropdownValues, getDropdownOptions } from "../../data/dropdownService";

/* ─── ALL ORIGINAL LOGIC FUNCTIONS (unchanged) ─────────────────────── */
function parseCSVText(text) {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, "").toLowerCase().replace(/ /g, "_"));
  return lines.slice(1).filter(l => l.trim()).map(line => {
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

function rowToQuoteForm(row) {
  return {
    ...mkEmpty(),
    dealId: row.deal_id || row.dealid || "",
    subject: row.subject || "",
    quoteStage: row.quote_stage || row.stage || "Draft",
    quoteOwner: row.quote_owner || row.owner || "",
    contactName: row.contact_name || row.contact || "",
    companyName: row.company_name || row.company || "",
    validUntil: row.valid_until || row.valid_date || "",
    quotationDate: row.quotation_date || "",
    quotationNumber: row.quotation_number || "",
    currencyCode: row.currency || row.currency_code || "INR",
    exchangeRate: parseFloat(row.exchange_rate || 1) || 1,
    shippingRule: row.shipping_rule || "",
    incoterm: row.incoterm || "",
    taxCategory: row.tax_category || "",
    salesTaxTemplate: row.sales_tax_template || "",
    termsAndConditions: row.terms || row.terms_and_conditions || "",
    description: row.description || "",
  };
}

const EMPTY_ITEM = {
  sno: 1, item_code: "", product_name: "", uom: "", description: "",
  qty: "", list_price: "", amount: "", discount: "", tax: "", total: "",
};

const mkEmpty = () => ({
  id: null, dealId: "", subject: "", quoteStage: "Draft", validUntil: "",
  contactName: "", companyName: "", quoteOwner: "",
  quotationDate: new Date().toISOString().slice(0, 10), quotationNumber: "",
  currencyCode: "INR", exchangeRate: 1, currencySource: "DEFAULT", baseAmount: 0,
  shippingRule: "", incoterm: "", taxCategory: "", salesTaxTemplate: "", taxAmount: 0,
  subTotal: 0, discount: 0, tax: 0, adjustment: 0, discountPct: 0, grandTotal: 0,
  roundingAdjustment: 0, roundedTotal: 0, disableRoundedTotal: false,
  billingStreet: "", billingCity: "", billingState: "", billingCountry: "", billingPincode: "",
  shippingStreet: "", shippingCity: "", shippingState: "", shippingCountry: "", shippingPincode: "",
  termsAndConditions: "", description: "", productsJson: "[]",
});

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n || 0);

const recalc = (items, discountRs = 0, taxRs = 0, adjustment = 0, taxAmount = 0) => {
  const subTotal = items.reduce((s, r) => s + (Number(r.qty || 0) * Number(r.list_price || 0)), 0);
  const grandTotal = subTotal - Number(discountRs || 0) + Number(taxRs || 0) + Number(adjustment || 0) + Number(taxAmount || 0);
  const roundedTotal = Math.round(grandTotal);
  const roundingAdjustment = +(roundedTotal - grandTotal).toFixed(2);
  return { subTotal: +subTotal.toFixed(2), grandTotal: +grandTotal.toFixed(2), roundedTotal, roundingAdjustment };
};

// ─── QUOTE_STAGES is now loaded dynamically via useLookup ───

/* ─── DESIGN TOKENS ─────────────────────────────────────────────────── */
const T = {
  bg:        "#F7F8FC",
  surface:   "#FFFFFF",
  border:    "#E4E9F2",
  borderHov: "#7C3AED",
  text:      "#0F172A",
  textSub:   "#64748B",
  textMuted: "#94A3B8",
  primary:   "#6D28D9",
  primaryLt: "#F5F3FF",
  primaryBd: "#DDD6FE",
  green:     "#059669",
  greenLt:   "#ECFDF5",
  red:       "#DC2626",
  redLt:     "#FEF2F2",
  amber:     "#D97706",
  amberLt:   "#FFFBEB",
  blue:      "#2563EB",
  blueLt:    "#EFF6FF",
  font:      "'DM Sans', -apple-system, sans-serif",
  mono:      "'DM Mono', monospace",
  radius:    10,
  radiusLg:  14,
};

const STATUS_META = {
  Draft:         { bg: T.primaryLt, color: T.primary,  border: T.primaryBd },
  Delivered:     { bg: T.blueLt,    color: T.blue,     border: "#BFDBFE"   },
  "On Hold":     { bg: T.amberLt,   color: T.amber,    border: "#FDE68A"   },
  Confirmed:     { bg: T.greenLt,   color: T.green,    border: "#A7F3D0"   },
  "Closed Lost": { bg: T.redLt,     color: T.red,      border: "#FECACA"   },
};

/* ─── SHARED INPUT STYLES ───────────────────────────────────────────── */
const inputBase = {
  width: "100%", boxSizing: "border-box",
  border: `1.5px solid ${T.border}`, borderRadius: T.radius,
  padding: "9px 12px", fontSize: 13.5, color: T.text,
  background: T.surface, outline: "none", fontFamily: T.font,
  transition: "border-color 0.15s, box-shadow 0.15s",
};
const inputRO = { ...inputBase, background: "#F8FAFC", color: T.textSub, cursor: "default" };
const selBase  = { ...inputBase, cursor: "pointer", appearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center", paddingRight: 32,
};
const taBase   = { ...inputBase, resize: "vertical", minHeight: 80 };

const onFocus = e => { e.target.style.borderColor = T.primary; e.target.style.boxShadow = `0 0 0 3px rgba(109,40,217,0.10)`; };
const onBlur  = e => { e.target.style.borderColor = T.border;  e.target.style.boxShadow = "none"; };

/* ─── LABEL ─────────────────────────────────────────────────────────── */
const Lbl = ({ children, required }) => (
  <label style={{ display:"block", fontSize:11, fontWeight:700, color:T.textSub,
    textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:5, fontFamily:T.font }}>
    {children}{required && <span style={{ color:T.red, marginLeft:3 }}>*</span>}
  </label>
);

/* ─── SECTION CARD ──────────────────────────────────────────────────── */
const SCard = ({ title, icon, children, action }) => (
  <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:T.radiusLg,
    overflow:"hidden", marginBottom:16, boxShadow:"0 1px 4px rgba(0,0,0,0.05)" }}>
    <div style={{ padding:"12px 20px", borderBottom:`1px solid ${T.border}`, display:"flex",
      alignItems:"center", justifyContent:"space-between", background:"#FAFBFD" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        {icon && <span style={{ fontSize:15 }}>{icon}</span>}
        <span style={{ fontSize:12, fontWeight:800, color:T.text, textTransform:"uppercase",
          letterSpacing:"0.06em", fontFamily:T.font }}>{title}</span>
      </div>
      {action}
    </div>
    <div style={{ padding:"18px 20px" }}>{children}</div>
  </div>
);

/* ─── GRID HELPERS ───────────────────────────────────────────────────── */
const G2 = ({ children, gap=14 }) => (
  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap, marginBottom:14 }}>{children}</div>
);
const G3 = ({ children, gap=14 }) => (
  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap, marginBottom:14 }}>{children}</div>
);

/* ─── STATUS CHIP ───────────────────────────────────────────────────── */
const StatusChip = ({ status }) => {
  const m = STATUS_META[status] || STATUS_META.Draft;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5,
      background:m.bg, color:m.color, border:`1px solid ${m.border}`,
      fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:20, fontFamily:T.font,
      letterSpacing:"0.02em", whiteSpace:"nowrap" }}>
      <span style={{ width:5, height:5, borderRadius:"50%", background:m.color, display:"inline-block" }}/>
      {status || "Draft"}
    </span>
  );
};

/* ─── SEARCHABLE SELECT ─────────────────────────────────────────────── */
function SearchableSelect({ label, value, onChange, options, placeholder, required, getLabel, getValue, icon }) {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState("");
  const ref               = useRef(null);
  const inputRef          = useRef(null);
  const getL = getLabel || (o => o.label || String(o));
  const getV = getValue || (o => o.value !== undefined ? o.value : o);
  const filtered = useMemo(() => options.filter(o => getL(o).toLowerCase().includes(query.toLowerCase())), [options, query]);
  const selected     = options.find(o => String(getV(o)) === String(value));
  const displayLabel = selected ? getL(selected) : "";
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div ref={ref} style={{ position:"relative", width:"100%" }}>
      <div onClick={() => { setOpen(true); setQuery(""); setTimeout(() => inputRef.current?.focus(), 80); }}
        style={{ ...inputBase, padding:"9px 36px 9px 36px", cursor:"pointer", display:"flex", alignItems:"center",
          minHeight:40, borderColor: open ? T.primary : T.border,
          boxShadow: open ? `0 0 0 3px rgba(109,40,217,0.10)` : "none" }}>
        <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:14, color: open ? T.primary : T.textMuted }}>{icon || "🔍"}</span>
        <span style={{ flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontSize:13.5,
          color: displayLabel ? T.text : T.textMuted }}>
          {displayLabel || placeholder || `Select ${label}`}
        </span>
        <KeyboardArrowDownIcon style={{ position:"absolute", right:10, top:"50%", transform:`translateY(-50%) rotate(${open?180:0}deg)`, transition:"transform 0.2s", color: open ? T.primary : T.textMuted, fontSize:18 }}/>
      </div>
      {open && (
        <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, right:0, background:T.surface,
          border:`1.5px solid ${T.border}`, borderRadius:T.radiusLg,
          boxShadow:"0 12px 40px rgba(15,23,42,0.14)", zIndex:99999, overflow:"hidden",
          animation:"qsDrop 0.12s ease" }}>
          <style>{`@keyframes qsDrop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}} .qs-opt:hover{background:${T.primaryLt}!important}`}</style>
          <div style={{ padding:"9px 12px", borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"center", gap:8, background:"#FAFBFC" }}>
            <SearchIcon style={{ color:T.textMuted, fontSize:16, flexShrink:0 }}/>
            <input ref={inputRef} type="text" value={query} onChange={e => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}…`}
              style={{ border:"none", outline:"none", background:"transparent", fontSize:13, color:T.text, width:"100%", fontFamily:T.font }}/>
            {query && <button onClick={() => setQuery("")} style={{ border:"none", background:"none", cursor:"pointer", color:T.textMuted, padding:0, fontSize:13 }}>✕</button>}
          </div>
          <div style={{ maxHeight:220, overflowY:"auto" }}>
            {!required && (
              <div className="qs-opt" onClick={() => { onChange(""); setOpen(false); setQuery(""); }}
                style={{ padding:"9px 14px", fontSize:13, color:T.textMuted, cursor:"pointer", borderBottom:`1px solid #F8FAFC`, fontStyle:"italic" }}>— None —</div>
            )}
            {filtered.length === 0
              ? <div style={{ padding:"16px 14px", fontSize:13, color:T.textMuted, textAlign:"center" }}>No results</div>
              : filtered.map((opt, idx) => {
                  const isSel = String(getV(opt)) === String(value);
                  return (
                    <div key={idx} className="qs-opt" onClick={() => { onChange(String(getV(opt))); setOpen(false); setQuery(""); }}
                      style={{ padding:"9px 14px", fontSize:13, color:isSel ? T.primary : T.text, cursor:"pointer",
                        background:isSel ? T.primaryLt : T.surface, fontWeight:isSel ? 700 : 400,
                        borderBottom: idx < filtered.length - 1 ? `1px solid #F8FAFC` : "none",
                        display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                      <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{getL(opt)}</span>
                      {isSel && <CheckIcon style={{ fontSize:14, color:T.primary, flexShrink:0 }}/>}
                    </div>
                  );
                })
            }
          </div>
          <div style={{ padding:"5px 14px", borderTop:`1px solid ${T.border}`, background:"#FAFBFC", fontSize:11, color:T.textMuted, textAlign:"right" }}>{filtered.length} of {options.length}</div>
        </div>
      )}
    </div>
  );
}

/* ─── BULK UPLOAD MODAL ─────────────────────────────────────────────── */
function BulkUploadModal({ onClose, onSaveAll, saving }) {
  const [file, setFile]           = useState(null);
  const [dragging, setDrag]       = useState(false);
  const [parsing, setParsing]     = useState(false);
  const [parsedRows, setParsedRows] = useState(null);
  const [error, setError]         = useState("");
  const fileRef                   = useRef(null);

  const validateAndSet = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["csv","xlsx"].includes(ext)) { setError("Only .csv or .xlsx files supported."); return; }
    setFile(f); setError(""); setParsedRows(null);
  };
  const handleParse = async () => {
    if (!file || parsing) return;
    setParsing(true); setError("");
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      let rows  = ext === "csv" ? parseCSVText(await file.text()) : await parseXLSXFile(file);
      if (rows.length === 0)  { setError("No data rows found."); setParsing(false); return; }
      if (rows.length > 500)  { setError(`Max 500 rows. Found ${rows.length}.`); setParsing(false); return; }
      const valid = rows.filter(r => (r.subject||"").trim() || (r.deal_id||"").trim()).map(rowToQuoteForm);
      if (valid.length === 0) { setError("No valid rows — need 'subject' or 'deal_id' column."); setParsing(false); return; }
      setParsedRows(valid);
    } catch (err) { setError("Parse error: " + err.message); }
    setParsing(false);
  };
  const COLS = ["deal_id ★","subject ★","quote_owner","contact_name","company_name","quote_stage","valid_until","quotation_date","quotation_number","currency","incoterm","shipping_rule","tax_category","description"];

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.6)", zIndex:10001,
      display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)" }}>
      <div style={{ background:T.surface, borderRadius:T.radiusLg+4, width:"min(480px,96vw)",
        boxShadow:"0 24px 64px rgba(0,0,0,0.22)", overflow:"hidden", display:"flex",
        flexDirection:"column", maxHeight:"92vh", animation:"modalIn 0.18s ease" }}>
        <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>

        {/* Header */}
        <div style={{ background:`linear-gradient(135deg,#0A1628 0%,#4C1D95 60%,#6D28D9 100%)`,
          padding:"16px 20px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"rgba(255,255,255,0.14)",
              display:"flex", alignItems:"center", justifyContent:"center", border:"1px solid rgba(255,255,255,0.2)" }}>
              <UploadFileIcon style={{ color:"#fff", fontSize:18 }}/>
            </div>
            <div>
              <div style={{ color:"#fff", fontWeight:800, fontSize:14, fontFamily:T.font }}>Bulk Upload Quotes</div>
              <div style={{ color:"rgba(255,255,255,0.6)", fontSize:11, fontFamily:T.font }}>CSV / XLSX → saves all rows automatically</div>
            </div>
          </div>
          <button onClick={onClose} disabled={saving}
            style={{ background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.25)",
              borderRadius:8, color:"#fff", cursor:saving?"not-allowed":"pointer", width:30, height:30,
              display:"flex", alignItems:"center", justifyContent:"center" }}>
            <CloseIcon style={{ fontSize:16 }}/>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding:"18px 20px", overflowY:"auto", flex:1, background:"#F8FAFC" }}>
          <div style={{ background:T.primaryLt, border:`1.5px solid ${T.primaryBd}`, borderRadius:10,
            padding:"10px 14px", marginBottom:14 }}>
            <div style={{ fontWeight:700, color:T.primary, fontSize:12, marginBottom:3 }}>ℹ️ How it works</div>
            <div style={{ fontSize:11.5, color:"#5B21B6", lineHeight:1.6 }}>Upload your CSV/XLSX. All valid rows are <strong>saved directly</strong> to the grid.</div>
          </div>
          <div style={{ background:T.surface, border:`1.5px solid ${T.border}`, borderRadius:10,
            padding:"10px 14px", marginBottom:14 }}>
            <div style={{ fontSize:10.5, fontWeight:700, color:T.textSub, textTransform:"uppercase",
              letterSpacing:"0.06em", marginBottom:7 }}>Supported Columns</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:4 }}>
              {COLS.map(col => (
                <span key={col} style={{ fontSize:10.5, padding:"2px 8px", borderRadius:20,
                  background:col.includes("★")?T.primaryLt:"#F1F5F9",
                  color:col.includes("★")?T.primary:T.textSub,
                  fontWeight:col.includes("★")?800:500,
                  border:`1px solid ${col.includes("★")?T.primaryBd:T.border}` }}>{col}</span>
              ))}
            </div>
          </div>
          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); validateAndSet(e.dataTransfer.files[0]); }}
            onClick={() => !parsing && !saving && fileRef.current?.click()}
            style={{ border:`2px dashed ${dragging?T.primary:parsedRows?"#22C55E":file?"#8B5CF6":T.border}`,
              borderRadius:T.radiusLg, padding:"24px 14px", textAlign:"center",
              cursor:(parsing||saving)?"not-allowed":"pointer",
              background:dragging?T.primaryLt:parsedRows?T.greenLt:file?T.primaryLt:"#FAFAFA",
              transition:"all 0.2s", marginBottom:12 }}>
            <input ref={fileRef} type="file" accept=".csv,.xlsx" style={{ display:"none" }}
              onChange={e => { if (e.target.files[0]) validateAndSet(e.target.files[0]); e.target.value=""; }}/>
            {parsedRows ? (
              <><div style={{ fontSize:28, marginBottom:6 }}>✅</div>
                <div style={{ fontSize:13, fontWeight:700, color:T.green, fontFamily:T.font }}>{parsedRows.length} valid row{parsedRows.length!==1?"s":""} ready</div>
                <div style={{ fontSize:11, color:T.textSub, marginTop:3 }}>{file.name} · Click to change</div></>
            ) : file ? (
              <><div style={{ fontSize:26, marginBottom:5 }}>📄</div>
                <div style={{ fontSize:12.5, fontWeight:700, color:T.primary, fontFamily:T.font, wordBreak:"break-all" }}>{file.name}</div>
                <div style={{ fontSize:11, color:T.textSub, marginTop:3 }}>Click to change</div></>
            ) : (
              <><UploadFileIcon style={{ fontSize:34, color:T.textMuted, marginBottom:6 }}/>
                <div style={{ fontSize:13, fontWeight:700, color:T.textSub, fontFamily:T.font }}>Drag & drop CSV or XLSX</div>
                <div style={{ fontSize:11, color:T.textMuted, marginTop:4 }}>or click to browse · max 500 rows</div></>
            )}
          </div>
          {error && <div style={{ fontSize:11.5, color:T.red, background:T.redLt, border:`1px solid #FCA5A5`,
            borderRadius:8, padding:"8px 12px", marginBottom:12, fontFamily:T.font }}>⚠️ {error}</div>}
          <button onClick={() => {
            const csv="deal_id,subject,quote_owner,contact_name,company_name,quote_stage,valid_until,quotation_date,quotation_number,currency,incoterm,shipping_rule,tax_category,description\n1,Q-SAMPLE-001,Admin,John Doe,Acme Corp,Draft,2026-06-30,2026-05-18,QN-001,INR,EXW,Standard,GST,Sample quote";
            const blob=new Blob([csv],{type:"text/csv"}); const a=document.createElement("a");
            a.href=URL.createObjectURL(blob); a.download="sample_quote.csv"; a.click();
          }} style={{ background:"none", border:`1.5px solid ${T.border}`, borderRadius:8,
            padding:"6px 14px", fontSize:11.5, color:T.textSub, cursor:"pointer", fontFamily:T.font,
            display:"flex", alignItems:"center", gap:5 }}>
            <DownloadIcon style={{ fontSize:14 }}/> Download Sample CSV
          </button>
        </div>

        {/* Footer */}
        <div style={{ padding:"14px 20px", borderTop:`1px solid ${T.border}`, background:T.surface,
          flexShrink:0, display:"flex", gap:10 }}>
          {!parsedRows ? (
            <button onClick={handleParse} disabled={!file||parsing}
              style={{ flex:1, padding:"10px 0", borderRadius:T.radius, border:"none",
                background:(!file||parsing)?"#E2E8F0":`linear-gradient(135deg,#4C1D95,#6D28D9)`,
                color:(!file||parsing)?T.textMuted:"#fff", fontWeight:700, fontSize:13.5,
                cursor:(!file||parsing)?"not-allowed":"pointer", fontFamily:T.font,
                display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
              {parsing ? <><CircularProgress size={14} color="inherit"/> Parsing…</> : <><UploadFileIcon style={{ fontSize:16 }}/> Parse File</>}
            </button>
          ) : (
            <>
              <button onClick={() => { setParsedRows(null); setFile(null); setError(""); }} disabled={saving}
                style={{ padding:"10px 16px", borderRadius:T.radius, border:`1.5px solid ${T.border}`,
                  background:T.surface, color:T.textSub, fontWeight:600, fontSize:13.5,
                  cursor:saving?"not-allowed":"pointer", fontFamily:T.font }}>Back</button>
              <button onClick={() => onSaveAll(parsedRows, file)} disabled={saving}
                style={{ flex:1, padding:"10px 0", borderRadius:T.radius, border:"none",
                  background:saving?"#A78BFA":`linear-gradient(135deg,#065F46,#059669)`,
                  color:"#fff", fontWeight:700, fontSize:13.5, cursor:saving?"wait":"pointer",
                  fontFamily:T.font, display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                  boxShadow:"0 4px 14px rgba(5,150,105,0.25)" }}>
                {saving ? <><CircularProgress size={14} color="inherit"/> Saving {parsedRows.length} quotes…</> : <><CheckIcon style={{ fontSize:16 }}/> Save {parsedRows.length} Quote{parsedRows.length!==1?"s":""}</>}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── DELETE CONFIRM MODAL ──────────────────────────────────────────── */
function DeleteConfirmModal({ quote, onConfirm, onCancel, deleting }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.65)", zIndex:10000,
      display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)" }}>
      <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}} @keyframes spin{to{transform:rotate(360deg)}} .del-cancel:hover{background:#F1F5F9!important} .del-confirm:hover{background:#B91C1C!important}`}</style>
      <div style={{ background:T.surface, borderRadius:T.radiusLg+4, width:"min(440px,94vw)",
        boxShadow:"0 28px 72px rgba(0,0,0,0.25)", overflow:"hidden", animation:"modalIn 0.18s ease" }}>
        <div style={{ height:4, background:"linear-gradient(90deg,#DC2626,#EF4444,#F87171)" }}/>
        <div style={{ padding:"26px 26px 22px" }}>
          <div style={{ display:"flex", alignItems:"flex-start", gap:14, marginBottom:16 }}>
            <div style={{ width:44, height:44, borderRadius:12, background:T.redLt,
              border:`1.5px solid #FECACA`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <WarningAmberIcon style={{ color:T.red, fontSize:22 }}/>
            </div>
            <div>
              <div style={{ fontSize:16, fontWeight:800, color:T.text, marginBottom:3, fontFamily:T.font }}>Delete Quote</div>
              <div style={{ fontSize:13, color:T.textSub, fontFamily:T.font }}>This action cannot be undone.</div>
            </div>
          </div>
          <div style={{ background:"#F8FAFC", border:`1.5px solid ${T.border}`, borderRadius:T.radius,
            padding:"12px 16px", marginBottom:20 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
              <RequestQuoteIcon style={{ color:T.primary, fontSize:15 }}/>
              <span style={{ fontSize:13.5, fontWeight:700, color:T.text, fontFamily:T.font }}>{quote.subject || "Untitled Quote"}</span>
            </div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:"4px 14px" }}>
              {quote._dealName  && <span style={{ fontSize:12, color:T.textSub, fontFamily:T.font }}>🤝 <strong style={{ color:T.textSub }}>{quote._dealName}</strong></span>}
              {quote.contactName && <span style={{ fontSize:12, color:T.textSub, fontFamily:T.font }}>👤 <strong style={{ color:T.textSub }}>{quote.contactName}</strong></span>}
              {quote.grandTotal > 0 && <span style={{ fontSize:12, color:T.textSub, fontFamily:T.font }}>💰 <strong style={{ color:T.textSub }}>{fmt(quote.grandTotal)}</strong></span>}
            </div>
          </div>
          <p style={{ fontSize:13, color:T.textSub, margin:"0 0 22px", lineHeight:1.6, fontFamily:T.font }}>
            Are you sure you want to permanently delete <strong style={{ color:T.text }}>"{quote.subject}"</strong>? All line items and associated data will be removed.
          </p>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button className="del-cancel" onClick={onCancel} disabled={deleting}
              style={{ padding:"9px 22px", borderRadius:T.radius, border:`1.5px solid ${T.border}`,
                background:T.surface, color:T.textSub, fontWeight:600, fontSize:13.5,
                cursor:"pointer", transition:"background 0.15s", fontFamily:T.font }}>Cancel</button>
            <button className="del-confirm" onClick={onConfirm} disabled={deleting}
              style={{ padding:"9px 22px", borderRadius:T.radius, border:"none",
                background:deleting?"#FCA5A5":T.red, color:"#fff", fontWeight:700, fontSize:13.5,
                cursor:deleting?"wait":"pointer", fontFamily:T.font,
                transition:"background 0.15s", display:"flex", alignItems:"center", gap:8,
                boxShadow:"0 4px 14px rgba(220,38,38,0.25)", opacity:deleting?0.75:1 }}>
              {deleting
                ? <><span style={{ width:14, height:14, borderRadius:"50%", border:"2px solid rgba(255,255,255,0.4)", borderTopColor:"#fff", animation:"spin 0.6s linear infinite", display:"inline-block" }}/> Deleting…</>
                : <><DeleteIcon style={{ fontSize:15 }}/> Delete Quote</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── ITEM TABLE COLUMNS ────────────────────────────────────────────── */
const ITEM_COLS = [
  { key:"sno",          label:"S.No",        width:"44px",  type:"readonly" },
  { key:"item_code",    label:"Item Code",   width:"110px", type:"text"     },
  { key:"product_name", label:"Product Name",width:"1fr",   type:"text"     },
  { key:"uom",          label:"UOM",         width:"80px",  type:"text"     },
  { key:"description",  label:"Description", width:"140px", type:"text"     },
  { key:"qty",          label:"QTY",         width:"70px",  type:"number"   },
  { key:"list_price",   label:"Price(₹)",    width:"100px", type:"number"   },
  { key:"amount",       label:"Amount(₹)",   width:"100px", type:"computed" },
  { key:"discount",     label:"Disc(₹)",     width:"80px",  type:"number"   },
  { key:"tax",          label:"Tax(₹)",      width:"80px",  type:"number"   },
  { key:"total",        label:"Total(₹)",    width:"100px", type:"computed" },
  { key:"_del",         label:"",            width:"30px",  type:"delete"   },
];
const GRID_COLS = ITEM_COLS.map(c => c.width).join(" ");

/* ─── QUOTE MODAL ───────────────────────────────────────────────────── */
function QuoteModal({ form, setForm, items, setItems, deals, contacts, companies, currencyOptions, onSave, onClose, saving }) {
  const QUOTE_STAGES = getDropdownValues("QUOTE_STAGE");
  const INCOTERMS    = getDropdownValues("INCOTERM");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const totals = useMemo(() => recalc(items, form.discount, form.tax, form.adjustment, form.taxAmount), [items, form.discount, form.tax, form.adjustment, form.taxAmount]);
  const dealOpts  = deals.map(d => ({ value: String(d.id), label: d.deal_name || `Deal #${d.id}` }));
  const stageOpts = QUOTE_STAGES.map(s => ({ value: s, label: s }));
  const currOpts  = currencyOptions.map(o => ({ value: o.value, label: o.label }));

  const onDealChange = (dealId) => {
    const d = deals.find(x => String(x.id) === String(dealId));
    if (d) {
      setForm(f => ({ ...f, dealId,
        contactName:  d.contact_name  || f.contactName,
        companyName:  d.company_name  || f.companyName,
        quoteOwner:   d.deal_owner    || f.quoteOwner,
        currencyCode: d.currency || d.currencyCode || "INR",
        exchangeRate: parseFloat(d.exchange_rate || d.exchangeRate || 1),
        currencySource: "DEAL",
      }));
    } else { set("dealId", dealId); }
  };

  const updItem = (i, k, v) => {
    setItems(ls => ls.map((r, idx) => {
      if (idx !== i) return r;
      const updated = { ...r, [k]: v };
      const amount  = (Number(updated.qty||0) * Number(updated.list_price||0)).toFixed(2);
      const total   = (Number(amount) - Number(updated.discount||0) + Number(updated.tax||0)).toFixed(2);
      return { ...updated, amount, total };
    }));
  };
  const addRow    = () => setItems(ls => [...ls, { ...EMPTY_ITEM, sno: ls.length + 1 }]);
  const removeRow = (i) => setItems(ls => ls.filter((_,j) => j !== i).map((r,j) => ({ ...r, sno: j+1 })));
  const copyBillingToShipping = () => setForm(f => ({
    ...f, shippingStreet:f.billingStreet, shippingCity:f.billingCity,
    shippingState:f.billingState, shippingCountry:f.billingCountry, shippingPincode:f.billingPincode,
  }));

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.6)", zIndex:9999,
      display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)" }}>
      <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
      <div style={{ background:"#F7F8FC", borderRadius:T.radiusLg+4, width:"min(1000px,98vw)",
        maxHeight:"96vh", display:"flex", flexDirection:"column",
        boxShadow:"0 24px 64px rgba(0,0,0,0.25)", overflow:"hidden", animation:"modalIn 0.18s ease" }}>

        {/* Header */}
        <div style={{ background:`linear-gradient(135deg,#0A1628 0%,#4C1D95 55%,#6D28D9 100%)`,
          padding:"16px 24px", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"rgba(255,255,255,0.14)",
              display:"flex", alignItems:"center", justifyContent:"center", border:"1px solid rgba(255,255,255,0.2)" }}>
              <RequestQuoteIcon style={{ color:"#C4B5FD", fontSize:20 }}/>
            </div>
            <div>
              <div style={{ color:"#fff", fontWeight:800, fontSize:15, fontFamily:T.font }}>
                {form.id ? "Edit Quote" : "Create Quote"}
              </div>
              <div style={{ color:"rgba(255,255,255,0.55)", fontSize:11, fontFamily:T.font }}>
                {form.id ? "Update existing record" : "Fill in the details below"}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.25)",
            borderRadius:8, color:"rgba(255,255,255,0.8)", cursor:"pointer", width:32, height:32,
            display:"flex", alignItems:"center", justifyContent:"center" }}>
            <CloseIcon style={{ fontSize:18 }}/>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding:"20px 24px", overflowY:"auto", flex:1 }}>

          {/* Quote Information */}
          <SCard title="Quote Information" icon="📋">
            <G2>
              <div><Lbl>Quote Owner</Lbl>
                <input style={inputBase} type="text" value={form.quoteOwner||""} onChange={e => set("quoteOwner",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Owner name"/></div>
              <div><Lbl required>Subject</Lbl>
                <input style={inputBase} type="text" value={form.subject||""} onChange={e => set("subject",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Quote subject"/></div>
            </G2>
            <G2>
              <div><Lbl>Quotation Date</Lbl>
                <input style={inputBase} type="date" value={form.quotationDate||""} onChange={e => set("quotationDate",e.target.value)} onFocus={onFocus} onBlur={onBlur}/></div>
              <div><Lbl>Quotation Number</Lbl>
                <input style={inputRO} type="text" value={form.quotationNumber||"(Auto-generated on save)"} readOnly/></div>
            </G2>
            <G2>
              <div><Lbl>Quote Stage</Lbl>
                <SearchableSelect label="Stage" value={form.quoteStage} onChange={v => set("quoteStage",v)}
                  options={stageOpts} placeholder="Select stage…" required icon="📋" getLabel={o=>o.label} getValue={o=>o.value}/></div>
              <div><Lbl>Valid Until</Lbl>
                <input style={inputBase} type="date" value={form.validUntil||""} onChange={e => set("validUntil",e.target.value)} onFocus={onFocus} onBlur={onBlur}/></div>
            </G2>
            <G2>
              <div><Lbl>Deal Name</Lbl>
                <SearchableSelect label="Deal" value={form.dealId} onChange={onDealChange}
                  options={dealOpts} placeholder="Select a deal…" required icon="🤝" getLabel={o=>o.label} getValue={o=>o.value}/>
                {deals.length === 0 && <div style={{ fontSize:11, color:T.red, marginTop:4 }}>⚠ No deals found</div>}</div>
              <div><Lbl>Contact Name</Lbl>
                <input style={inputBase} type="text" value={form.contactName||""} onChange={e => set("contactName",e.target.value)} onFocus={onFocus} onBlur={onBlur} list="q-contacts" placeholder="Contact name"/>
                <datalist id="q-contacts">{contacts.map(c => <option key={c.id} value={`${c.first_name||""} ${c.last_name||""}`.trim()}/>)}</datalist></div>
            </G2>
            <G2>
              <div><Lbl>Company Name</Lbl>
                <input style={inputBase} type="text" value={form.companyName||""} onChange={e => set("companyName",e.target.value)} onFocus={onFocus} onBlur={onBlur} list="q-companies" placeholder="Company name"/>
                <datalist id="q-companies">{companies.map(c => <option key={c.id} value={c.company_name}/>)}</datalist></div>
              <div>
                <Lbl>Currency
                  {form.currencySource==="DEAL" && <span style={{ fontSize:10, color:T.green, marginLeft:6, fontWeight:600 }}>● From Deal</span>}
                  {form.currencySource==="OVERRIDE" && <span style={{ fontSize:10, color:T.amber, marginLeft:6, fontWeight:600 }}>● Overridden</span>}
                </Lbl>
                <SearchableSelect label="Currency" value={form.currencyCode||""} onChange={v => setForm(f => ({
                  ...f, currencyCode:v, currencySource: v !== (deals.find(d=>String(d.id)===String(f.dealId))?.currency||"INR") ? "OVERRIDE" : "DEAL",
                }))} options={currOpts} placeholder="Select currency…" icon="💱" getLabel={o=>o.label} getValue={o=>o.value}/></div>
            </G2>
            <G2>
              <div><Lbl>Exchange Rate</Lbl>
                <input style={inputBase} type="number" min="0" step="0.000001" value={form.exchangeRate||1}
                  onChange={e => setForm(f => ({ ...f, exchangeRate: parseFloat(e.target.value)||1 }))} onFocus={onFocus} onBlur={onBlur} placeholder="1.000000"/></div>
              <div><Lbl>Sequence No</Lbl>
                <input style={inputRO} type="text" value={form.sequenceNo||"(Auto-assigned on save)"} readOnly/></div>
            </G2>
          </SCard>

          {/* Shipping & Tax */}
          <SCard title="Shipping, Trade & Tax" icon="🚚">
            <G2>
              <div><Lbl>Shipping Rule</Lbl>
                <input style={inputBase} type="text" value={form.shippingRule||""} onChange={e => set("shippingRule",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="e.g. Free Shipping, DHL Express"/></div>
              <div><Lbl>Incoterm</Lbl>
                <select style={selBase} value={form.incoterm||""} onChange={e => set("incoterm",e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                  <option value="">-- Select Incoterm --</option>
                  {INCOTERMS.map(t => <option key={t} value={t}>{t}</option>)}
                </select></div>
            </G2>
            <G3>
              <div><Lbl>Tax Category</Lbl>
                <input style={inputBase} type="text" value={form.taxCategory||""} onChange={e => set("taxCategory",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="e.g. GST, VAT"/></div>
              <div><Lbl>Sales Tax Template</Lbl>
                <input style={inputBase} type="text" value={form.salesTaxTemplate||""} onChange={e => set("salesTaxTemplate",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="e.g. GST 18%"/></div>
              <div><Lbl>Tax Amount (₹)</Lbl>
                <input style={inputBase} type="number" min="0" step="0.01" value={form.taxAmount||""} onChange={e => set("taxAmount",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="0.00"/></div>
            </G3>
          </SCard>

          {/* Address */}
          <SCard title="Address" icon="📍"
            action={
              <button onClick={copyBillingToShipping}
                style={{ background:T.primaryLt, border:`1px solid ${T.primaryBd}`, borderRadius:7,
                  padding:"5px 12px", fontSize:11, color:T.primary, fontWeight:700, cursor:"pointer", fontFamily:T.font }}>
                Copy Billing → Shipping
              </button>
            }>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
              {/* Billing */}
              <div>
                <div style={{ fontSize:11, fontWeight:800, color:T.textSub, textTransform:"uppercase",
                  letterSpacing:"0.06em", marginBottom:12, paddingBottom:8, borderBottom:`1px solid ${T.border}` }}>📦 Billing Address</div>
                <div style={{ marginBottom:10 }}><Lbl>Street</Lbl>
                  <input style={inputBase} type="text" value={form.billingStreet||""} onChange={e => set("billingStreet",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Street / Area"/></div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
                  <div><Lbl>City</Lbl><input style={inputBase} type="text" value={form.billingCity||""} onChange={e => set("billingCity",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="City"/></div>
                  <div><Lbl>State</Lbl><input style={inputBase} type="text" value={form.billingState||""} onChange={e => set("billingState",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="State"/></div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  <div><Lbl>Country</Lbl><input style={inputBase} type="text" value={form.billingCountry||""} onChange={e => set("billingCountry",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Country"/></div>
                  <div><Lbl>Pincode</Lbl><input style={inputBase} type="text" value={form.billingPincode||""} onChange={e => set("billingPincode",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Pincode"/></div>
                </div>
              </div>
              {/* Shipping */}
              <div>
                <div style={{ fontSize:11, fontWeight:800, color:T.textSub, textTransform:"uppercase",
                  letterSpacing:"0.06em", marginBottom:12, paddingBottom:8, borderBottom:`1px solid ${T.border}` }}>🚚 Shipping Address</div>
                <div style={{ marginBottom:10 }}><Lbl>Street</Lbl>
                  <input style={inputBase} type="text" value={form.shippingStreet||""} onChange={e => set("shippingStreet",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Street / Area"/></div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
                  <div><Lbl>City</Lbl><input style={inputBase} type="text" value={form.shippingCity||""} onChange={e => set("shippingCity",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="City"/></div>
                  <div><Lbl>State</Lbl><input style={inputBase} type="text" value={form.shippingState||""} onChange={e => set("shippingState",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="State"/></div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  <div><Lbl>Country</Lbl><input style={inputBase} type="text" value={form.shippingCountry||""} onChange={e => set("shippingCountry",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Country"/></div>
                  <div><Lbl>Pincode</Lbl><input style={inputBase} type="text" value={form.shippingPincode||""} onChange={e => set("shippingPincode",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Pincode"/></div>
                </div>
              </div>
            </div>
          </SCard>

          {/* Quoted Items */}
          <SCard title="Quoted Items" icon="📦">
            <div style={{ border:`1px solid ${T.border}`, borderRadius:T.radius, overflow:"hidden", marginBottom:14, overflowX:"auto" }}>
              {/* Table header */}
              <div style={{ display:"grid", gridTemplateColumns:GRID_COLS, gap:6, padding:"10px 14px",
                background:"#F8FAFC", borderBottom:`1px solid ${T.border}`, minWidth:900 }}>
                {ITEM_COLS.map(col => (
                  <span key={col.key} style={{ fontSize:10, fontWeight:800, color:T.textMuted,
                    textTransform:"uppercase", letterSpacing:".05em", fontFamily:T.font }}>{col.label}</span>
                ))}
              </div>
              {items.map((row, i) => (
                <div key={i} style={{ display:"grid", gridTemplateColumns:GRID_COLS, gap:6,
                  padding:"8px 14px", borderBottom: i < items.length-1 ? `1px solid #F1F5F9` : "none",
                  alignItems:"center", minWidth:900, background: i%2===0 ? T.surface : "#FAFBFD" }}>
                  <span style={{ fontSize:13, fontWeight:700, color:T.primary, textAlign:"center", fontFamily:T.mono }}>{row.sno}</span>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="text" placeholder="Code" value={row.item_code||""} onChange={e => updItem(i,"item_code",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="text" placeholder="Product name" value={row.product_name||""} onChange={e => updItem(i,"product_name",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="text" placeholder="UOM" value={row.uom||""} onChange={e => updItem(i,"uom",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="text" placeholder="Desc" value={row.description||""} onChange={e => updItem(i,"description",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="number" min="0" placeholder="0" value={row.qty||""} onChange={e => updItem(i,"qty",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="number" min="0" step="0.01" placeholder="0.00" value={row.list_price||""} onChange={e => updItem(i,"list_price",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <div style={{ textAlign:"center" }}>
                    <span style={{ fontSize:12.5, color:row.amount?T.text:T.textMuted, fontWeight:row.amount?600:400, fontFamily:T.mono }}>
                      {row.amount ? `₹${Number(row.amount).toLocaleString("en-IN")}` : "—"}
                    </span>
                  </div>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="number" min="0" step="0.01" placeholder="0.00" value={row.discount||""} onChange={e => updItem(i,"discount",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <input style={{ ...inputBase, padding:"6px 8px", fontSize:12.5 }} type="number" min="0" step="0.01" placeholder="0.00" value={row.tax||""} onChange={e => updItem(i,"tax",e.target.value)} onFocus={onFocus} onBlur={onBlur}/>
                  <div style={{ textAlign:"center" }}>
                    <span style={{ fontSize:12.5, color:row.total?T.primary:T.textMuted, fontWeight:row.total?700:400, fontFamily:T.mono }}>
                      {row.total ? `₹${Number(row.total).toLocaleString("en-IN")}` : "—"}
                    </span>
                  </div>
                  <button onClick={() => removeRow(i)} disabled={items.length===1}
                    style={{ background:"none", border:"none", cursor:items.length===1?"not-allowed":"pointer",
                      color:"#EF4444", opacity:items.length===1?0.25:1, fontSize:15, padding:0, lineHeight:1 }}>✕</button>
                </div>
              ))}
              <div style={{ padding:"10px 14px", background:"#F8FAFC", borderTop:`1px solid ${T.border}` }}>
                <button onClick={addRow} style={{ background:"none", border:`1px dashed ${T.primaryBd}`,
                  borderRadius:8, cursor:"pointer", color:T.primary, fontWeight:700, fontSize:13,
                  padding:"5px 16px", display:"flex", alignItems:"center", gap:6, fontFamily:T.font }}>
                  + Add row
                </button>
              </div>
            </div>

            {/* Totals */}
            <div style={{ display:"flex", justifyContent:"flex-end" }}>
              <div style={{ width:340, background:T.surface, border:`1px solid ${T.border}`, borderRadius:T.radiusLg, overflow:"hidden" }}>
                {[
                  { label:"Sub Total",           value:`₹${totals.subTotal.toLocaleString("en-IN",{minimumFractionDigits:2})}`, readOnly:true },
                  { label:"Discount (₹)",         key:"discount",   value:form.discount,   readOnly:false },
                  { label:"Tax (₹)",              key:"tax",        value:form.tax,        readOnly:false },
                  { label:"Tax Amount (₹)",       key:"taxAmount",  value:form.taxAmount,  readOnly:false },
                  { label:"Adjustment (₹)",       key:"adjustment", value:form.adjustment, readOnly:false },
                  { label:"Grand Total",          value:`₹${totals.grandTotal.toLocaleString("en-IN",{minimumFractionDigits:2})}`, readOnly:true, grand:true },
                  { label:"Rounding Adjustment",  value:`₹${(totals.roundingAdjustment||0).toFixed(2)}`, readOnly:true },
                  { label:"Rounded Total",        value:`₹${(totals.roundedTotal||0).toLocaleString("en-IN",{minimumFractionDigits:2})}`, readOnly:true, accent:true },
                  { label:"Discount %",           key:"discountPct",value:form.discountPct,readOnly:false },
                ].map(({ label, value, key, readOnly, grand, accent }) => (
                  <div key={label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                    padding:"10px 16px", borderBottom:`1px solid #F1F5F9`,
                    background: grand ? T.primaryLt : accent ? T.greenLt : "transparent" }}>
                    <span style={{ fontSize:13, color: grand?T.primary : accent?T.green : T.textSub,
                      fontWeight: grand||accent ? 800 : 500, fontFamily:T.font }}>{label}</span>
                    {readOnly
                      ? <span style={{ fontSize:13.5, fontWeight:grand||accent?800:600, fontFamily:T.mono,
                          color: grand?T.primary : accent?T.green : T.text }}>{value}</span>
                      : <input type="number" min="0" step="0.01" value={value||""} onChange={e => set(key,e.target.value)}
                          onFocus={onFocus} onBlur={onBlur}
                          style={{ ...inputBase, width:110, textAlign:"right", padding:"5px 10px", fontSize:13 }}/>
                    }
                  </div>
                ))}
                <div style={{ padding:"10px 16px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <span style={{ fontSize:13, color:T.textSub, fontWeight:500, fontFamily:T.font }}>Disable Rounded Total</span>
                  <input type="checkbox" checked={!!form.disableRoundedTotal}
                    onChange={e => set("disableRoundedTotal",e.target.checked)}
                    style={{ width:15, height:15, accentColor:T.primary, cursor:"pointer" }}/>
                </div>
              </div>
            </div>
          </SCard>

          {/* Terms & Description */}
          <SCard title="Terms & Description" icon="📝">
            <G2>
              <div><Lbl>Terms and Conditions</Lbl>
                <textarea style={taBase} rows={4} value={form.termsAndConditions||""} onChange={e => set("termsAndConditions",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Enter terms and conditions…"/></div>
              <div><Lbl>Description</Lbl>
                <textarea style={taBase} rows={4} value={form.description||""} onChange={e => set("description",e.target.value)} onFocus={onFocus} onBlur={onBlur} placeholder="Enter description…"/></div>
            </G2>
          </SCard>
        </div>

        {/* Footer */}
        <div style={{ padding:"14px 24px", background:T.surface, borderTop:`1px solid ${T.border}`,
          display:"flex", justifyContent:"flex-end", gap:10, flexShrink:0 }}>
          <button onClick={onClose} style={{ padding:"9px 22px", borderRadius:T.radius,
            border:`1.5px solid ${T.border}`, background:T.surface, color:T.textSub,
            fontWeight:600, fontSize:13.5, cursor:"pointer", fontFamily:T.font }}>Cancel</button>
          <button onClick={() => onSave(totals)} disabled={saving}
            style={{ padding:"9px 28px", borderRadius:T.radius, border:"none",
              background:`linear-gradient(135deg,#4C1D95,#6D28D9)`, color:"#fff",
              fontWeight:700, fontSize:13.5, cursor:saving?"wait":"pointer", opacity:saving?0.7:1,
              boxShadow:"0 4px 14px rgba(109,40,217,0.30)", fontFamily:T.font,
              display:"flex", alignItems:"center", gap:8 }}>
            {saving ? <><CircularProgress size={14} color="inherit"/> Saving…</> : form.id ? "Update Quote" : "Save Quote"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   MAIN QUOTES COMPONENT
═══════════════════════════════════════════════════════════════════════ */
export default function Quotes() {
  const QUOTE_STAGES    = getDropdownValues("QUOTE_STAGE");

  const [rows,          setRows]          = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [deals,         setDeals]         = useState([]);
  const [companies,     setCompanies]     = useState([]);
  const [contacts,      setContacts]      = useState([]);
  const [search,        setSearch]        = useState("");
  const [stageFilter,   setStageFilter]   = useState("All");
  const [modalOpen,     setModalOpen]     = useState(false);
  const [form,          setForm]          = useState(mkEmpty());
  const [items,         setItems]         = useState([{ ...EMPTY_ITEM }]);
  const [saving,        setSaving]        = useState(false);
  const [deleteTarget,  setDeleteTarget]  = useState(null);
  const [deleting,      setDeleting]      = useState(false);
  const [snack,         setSnack]         = useState({ open:false, msg:"", sev:"success" });
  const [bulkQueue,     setBulkQueue]     = useState([]);
  const [bulkIndex,     setBulkIndex]     = useState(0);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkSaving,    setBulkSaving]    = useState(false);

  const isBulk = bulkQueue.length > 0;
  const currencyOptions = getDropdownOptions("CURRENCY");
  const toast = (msg, sev = "success") => setSnack({ open:true, msg, sev });

  useEffect(() => {
    Promise.allSettled([api.get("/deals/getall"), api.get("/Company"), api.get("/Contact")])
      .then(([dr,cr,cor]) => {
        if (dr.status  === "fulfilled") setDeals(Array.isArray(dr.value.data)     ? dr.value.data  : []);
        if (cr.status  === "fulfilled") setCompanies(Array.isArray(cr.value.data) ? cr.value.data  : []);
        if (cor.status === "fulfilled") setContacts(Array.isArray(cor.value.data) ? cor.value.data : []);
      });
  }, []);

  const refreshQuotes = async (dealList) => {
    const dl = dealList || deals;
    if (!dl.length) { setRows([]); return; }
    const results = await Promise.all(
      dl.map(d => api.get(`/deals/${d.id}/quotes`)
        .then(r => (Array.isArray(r.data) ? r.data : []).map(q => ({ ...q, _dealName: d.deal_name })))
        .catch(() => []))
    );
    setRows(results.flat());
  };
  useEffect(() => { if (deals.length) refreshQuotes(deals); }, [deals]);

  const openCreate = () => { setForm(mkEmpty()); setItems([{ ...EMPTY_ITEM }]); setModalOpen(true); };
  const openEdit   = (q) => {
    const { createdAt, _dealName, ...safe } = q;
    setForm({ ...mkEmpty(), ...safe,
      currencyCode:safe.currencyCode||"INR", exchangeRate:safe.exchangeRate||1,
      currencySource:safe.currencySource||"DEFAULT", baseAmount:safe.baseAmount||0,
      quotationDate:safe.quotationDate||"", quotationNumber:safe.quotationNumber||"",
      shippingRule:safe.shippingRule||"", incoterm:safe.incoterm||"",
      taxCategory:safe.taxCategory||"", salesTaxTemplate:safe.salesTaxTemplate||"",
      taxAmount:safe.taxAmount||0, roundingAdjustment:safe.roundingAdjustment||0,
      roundedTotal:safe.roundedTotal||0, disableRoundedTotal:safe.disableRoundedTotal||false,
      billingStreet:safe.billingStreet||"", billingCity:safe.billingCity||"",
      billingState:safe.billingState||"", billingCountry:safe.billingCountry||"",
      billingPincode:safe.billingPincode||"", shippingStreet:safe.shippingStreet||"",
      shippingCity:safe.shippingCity||"", shippingState:safe.shippingState||"",
      shippingCountry:safe.shippingCountry||"", shippingPincode:safe.shippingPincode||"",
    });
    try { setItems(JSON.parse(q.productsJson||"[]")); } catch { setItems([{ ...EMPTY_ITEM }]); }
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); if (!isBulk) { setBulkQueue([]); setBulkIndex(0); } };

  const handleSave = async (totals) => {
    if (!form.dealId)          return toast("Please select a deal", "error");
    if (!form.subject?.trim()) return toast("Subject is required", "error");
    setSaving(true);
    const { createdAt, _dealName, ...cleanForm } = form;
    const rate = parseFloat(form.exchangeRate)||1;
    const payload = { ...cleanForm,
      subTotal:totals.subTotal, grandTotal:totals.grandTotal,
      roundingAdjustment:totals.roundingAdjustment, roundedTotal:totals.roundedTotal,
      productsJson:JSON.stringify(items), currencyCode:form.currencyCode||"INR",
      exchangeRate:rate, currencySource:form.currencySource||"DEFAULT",
      baseAmount:+(totals.grandTotal*rate).toFixed(2),
      quotationDate:form.quotationDate||new Date().toISOString().slice(0,10),
      quotationNumber:form.quotationNumber||"", shippingRule:form.shippingRule||"",
      incoterm:form.incoterm||"", taxCategory:form.taxCategory||"",
      salesTaxTemplate:form.salesTaxTemplate||"", taxAmount:parseFloat(form.taxAmount)||0,
      disableRoundedTotal:!!form.disableRoundedTotal,
      billingStreet:form.billingStreet||"", billingCity:form.billingCity||"",
      billingState:form.billingState||"", billingCountry:form.billingCountry||"",
      billingPincode:form.billingPincode||"", shippingStreet:form.shippingStreet||"",
      shippingCity:form.shippingCity||"", shippingState:form.shippingState||"",
      shippingCountry:form.shippingCountry||"", shippingPincode:form.shippingPincode||"",
    };
    try {
      if (form.id) { await api.put(`/deals/${form.dealId}/quotes/${form.id}`, payload); toast("Quote updated"); }
      else {
        await api.post(`/deals/${form.dealId}/quotes`, payload);
        toast(isBulk ? `Quote ${bulkIndex+1}/${bulkQueue.length} saved! ✓` : "Quote created");
      }
      if (isBulk && !form.id) {
        const next = bulkIndex + 1;
        if (next < bulkQueue.length) {
          setBulkIndex(next); setForm({ ...bulkQueue[next] }); setItems([{ ...EMPTY_ITEM }]);
          await refreshQuotes(); setSaving(false); return;
        } else {
          toast(`All ${bulkQueue.length} Quotes saved! 🎉`, "success");
          setBulkQueue([]); setBulkIndex(0); setModalOpen(false);
          await refreshQuotes(); setSaving(false); return;
        }
      }
      closeModal(); await refreshQuotes();
    } catch { toast("Failed to save quote", "error"); }
    finally { setSaving(false); }
  };

  const handleBulkSaveAll = async (parsedRows, originalFile) => {
    setBulkSaving(true);
    let savedCount = 0, failedCount = 0;
    for (const quoteForm of parsedRows) {
      if (!quoteForm.dealId || !quoteForm.subject?.trim()) { failedCount++; continue; }
      try {
        const rate = parseFloat(quoteForm.exchangeRate)||1;
        await api.post(`/deals/${quoteForm.dealId}/quotes`, {
          dealId:quoteForm.dealId, subject:quoteForm.subject, quoteStage:quoteForm.quoteStage||"Draft",
          contactName:quoteForm.contactName||"", companyName:quoteForm.companyName||"",
          validUntil:quoteForm.validUntil||"", quotationDate:quoteForm.quotationDate||new Date().toISOString().slice(0,10),
          quotationNumber:quoteForm.quotationNumber||"", description:quoteForm.description||"",
          termsAndConditions:quoteForm.termsAndConditions||"", currencyCode:quoteForm.currencyCode||"INR",
          exchangeRate:rate, currencySource:"BULK", baseAmount:0, subTotal:0, grandTotal:0,
          taxAmount:parseFloat(quoteForm.taxAmount)||0, shippingRule:quoteForm.shippingRule||"",
          incoterm:quoteForm.incoterm||"", taxCategory:quoteForm.taxCategory||"",
          salesTaxTemplate:quoteForm.salesTaxTemplate||"", productsJson:JSON.stringify([{ ...EMPTY_ITEM }]),
        });
        savedCount++;
      } catch { failedCount++; }
    }
    try {
      const formData = new FormData();
      formData.append("moduleName", "Quotes");
      if (originalFile) { formData.append("file", originalFile); }
      else {
        formData.append("file", new Blob([`subject,status\n${parsedRows.map(r=>`${r.subject},saved`).join("\n")}`],{type:"text/csv"}), "bulk_quotes.csv");
      }
      await api.post("/api/upload-management/upload", formData, { headers:{"Content-Type":"multipart/form-data"} });
    } catch { /* non-fatal */ }
    setBulkSaving(false); setBulkModalOpen(false);
    if      (failedCount === 0) toast(`✅ All ${savedCount} quotes saved!`, "success");
    else if (savedCount  > 0)   toast(`⚠️ ${savedCount} saved, ${failedCount} failed`, "warning");
    else                        toast(`❌ All ${failedCount} quotes failed`, "error");
    await refreshQuotes();
  };

  const promptDelete  = (q) => setDeleteTarget(q);
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/deals/${deleteTarget.dealId}/quotes/${deleteTarget.id}`);
      toast("Quote deleted");
      setRows(r => r.filter(x => x.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch { toast("Failed to delete", "error"); }
    finally { setDeleting(false); }
  };
  const cancelDelete = () => { if (!deleting) setDeleteTarget(null); };

  const handleSkip = () => {
    const next = bulkIndex + 1;
    if (next < bulkQueue.length) { setBulkIndex(next); setForm({ ...bulkQueue[next] }); setItems([{ ...EMPTY_ITEM }]); }
    else { setBulkQueue([]); setBulkIndex(0); setModalOpen(false); toast("Bulk upload completed", "success"); }
  };

  const filtered = useMemo(() =>
    rows.filter(r => {
      const s = search.toLowerCase();
      const ok = !s || [r.subject, r.contactName, r.companyName, r._dealName, r.quoteStage, r.quotationNumber].some(v => v?.toLowerCase().includes(s));
      return ok && (stageFilter === "All" || r.quoteStage === stageFilter);
    }), [rows, search, stageFilter]);

  const kpi = useMemo(() => ({
    total:     rows.length,
    confirmed: rows.filter(r => r.quoteStage === "Confirmed").length,
    draft:     rows.filter(r => r.quoteStage === "Draft").length,
    totalVal:  rows.reduce((s, r) => s + (r.grandTotal || 0), 0),
  }), [rows]);

  /* ── KPI CARDS DATA ── */
  const KPI_CARDS = [
    { label:"Total Quotes", val:kpi.total,         icon:"📋", grad:`linear-gradient(135deg,#4C1D95,#6D28D9)`, shadow:"rgba(109,40,217,0.28)" },
    { label:"Confirmed",    val:kpi.confirmed,      icon:"✅", grad:`linear-gradient(135deg,#065F46,#059669)`, shadow:"rgba(5,150,105,0.28)"  },
    { label:"Drafts",       val:kpi.draft,          icon:"✏️", grad:`linear-gradient(135deg,#92400E,#D97706)`, shadow:"rgba(217,119,6,0.28)"  },
    { label:"Total Value",  val:fmt(kpi.totalVal),  icon:"💰", grad:`linear-gradient(135deg,#1E3A8A,#2563EB)`, shadow:"rgba(37,99,235,0.28)"  },
  ];

  return (
    <div style={{ padding:24, minHeight:"100vh", background:T.bg, fontFamily:T.font }}>

      {/* ── Page Header ── */}
      <div style={{ background:`linear-gradient(135deg,#0A1628 0%,#4C1D95 55%,#6D28D9 100%)`,
        borderRadius:T.radiusLg, padding:"22px 28px", marginBottom:20,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        position:"relative", overflow:"hidden",
        boxShadow:"0 10px 36px rgba(76,29,149,0.35)" }}>
        {/* deco circles */}
        <div style={{ position:"absolute", top:-40, right:-40, width:160, height:160, borderRadius:"50%", background:"rgba(255,255,255,0.04)", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", bottom:-30, right:200, width:100, height:100, borderRadius:"50%", background:"rgba(196,181,253,0.10)", pointerEvents:"none" }}/>

        <div style={{ display:"flex", alignItems:"center", gap:16, position:"relative", zIndex:1 }}>
          <div style={{ width:48, height:48, borderRadius:13, background:"rgba(255,255,255,0.13)",
            display:"flex", alignItems:"center", justifyContent:"center",
            border:"1px solid rgba(255,255,255,0.18)", fontSize:22 }}>
            <RequestQuoteIcon style={{ color:"#C4B5FD", fontSize:24 }}/>
          </div>
          <div>
            <div style={{ color:"#fff", fontWeight:800, fontSize:21, letterSpacing:"-0.3px" }}>Quotes</div>
            <div style={{ color:"rgba(255,255,255,0.55)", fontSize:12.5, marginTop:2 }}>Manage all deal quotes</div>
          </div>
        </div>

        <div style={{ display:"flex", gap:10, alignItems:"center", position:"relative", zIndex:1 }}>
          
          <button onClick={() => setBulkModalOpen(true)}
            style={{ background:"rgba(255,255,255,0.13)", color:"#fff", border:"1.5px solid rgba(255,255,255,0.28)",
              borderRadius:10, padding:"8px 18px", fontWeight:700, fontSize:13, cursor:"pointer",
              display:"flex", alignItems:"center", gap:7, fontFamily:T.font, transition:"all 0.15s" }}>
            <UploadFileIcon style={{ fontSize:16 }}/> Bulk Upload
          </button>
          <button onClick={openCreate}
            style={{ background:"rgba(255,255,255,0.18)", color:"#fff", border:"1.5px solid rgba(255,255,255,0.35)",
              borderRadius:10, padding:"8px 20px", fontWeight:700, fontSize:13, cursor:"pointer",
              display:"flex", alignItems:"center", gap:7, fontFamily:T.font, transition:"all 0.15s" }}>
            <AddIcon style={{ fontSize:17 }}/> New Quote
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>
        {KPI_CARDS.map(({ label, val, icon, grad, shadow }) => (
          <div key={label} style={{ background:grad, borderRadius:T.radiusLg, padding:"18px 20px",
            display:"flex", alignItems:"center", justifyContent:"space-between",
            boxShadow:`0 4px 20px ${shadow}`, position:"relative", overflow:"hidden",
            transition:"transform 0.18s", cursor:"default" }}
            onMouseEnter={e => e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e => e.currentTarget.style.transform="translateY(0)"}>
            <div style={{ position:"absolute", right:-16, bottom:-16, width:70, height:70,
              borderRadius:"50%", background:"rgba(255,255,255,0.08)" }}/>
            <div>
              <div style={{ fontSize:10, fontWeight:700, color:"rgba(255,255,255,0.65)",
                textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:6 }}>{label}</div>
              <div style={{ fontSize:28, fontWeight:800, color:"#fff", lineHeight:1 }}>{val}</div>
            </div>
            <div style={{ width:40, height:40, background:"rgba(255,255,255,0.15)", borderRadius:11,
              display:"flex", alignItems:"center", justifyContent:"center",
              border:"1px solid rgba(255,255,255,0.2)", fontSize:18, flexShrink:0, position:"relative", zIndex:1 }}>
              {icon}
            </div>
          </div>
        ))}
      </div>

      {/* ── Filters Row ── */}
      <div style={{ display:"flex", gap:12, marginBottom:16, alignItems:"center" }}>
        <div style={{ flex:1, maxWidth:420, position:"relative" }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:T.textMuted, fontSize:15 }}>🔍</span>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search subject, contact, company, deal…"
            style={{ ...inputBase, paddingLeft:38, height:40, fontSize:13 }}
            onFocus={onFocus} onBlur={onBlur}/>
        </div>
        <select value={stageFilter} onChange={e => setStageFilter(e.target.value)}
          style={{ ...selBase, width:180, height:40, fontSize:13 }}
          onFocus={onFocus} onBlur={onBlur}>
          <option value="All">All Stages</option>
          {QUOTE_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {/* Stage filter pills */}
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {["All",...QUOTE_STAGES].map(s => {
            const active = stageFilter === s;
            const m = s === "All" ? null : STATUS_META[s];
            return (
              <button key={s} onClick={() => setStageFilter(s)}
                style={{ fontSize:11.5, fontWeight:700, padding:"5px 12px", borderRadius:20, cursor:"pointer",
                  border: active ? `1.5px solid ${m?.border||T.primaryBd}` : `1.5px solid ${T.border}`,
                  background: active ? (m?.bg||T.primaryLt) : T.surface,
                  color: active ? (m?.color||T.primary) : T.textSub,
                  transition:"all 0.13s", fontFamily:T.font }}>
                {s} {s !== "All" && `(${rows.filter(r=>r.quoteStage===s).length})`}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Table ── */}
      <div style={{ background:T.surface, borderRadius:T.radiusLg, border:`1px solid ${T.border}`,
        boxShadow:"0 2px 12px rgba(0,0,0,0.06)", overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ background:"#F8FAFC" }}>
                {["Seq No","Quot. No","Subject","Deal","Contact","Company","Stage","Currency","Valid Until","Sub Total","Grand Total","Rounded Total","Actions"].map(h => (
                  <th key={h} style={{ fontSize:10, fontWeight:800, color:T.textSub,
                    textTransform:"uppercase", letterSpacing:"0.07em", padding:"11px 14px",
                    textAlign:"left", borderBottom:`1px solid ${T.border}`, whiteSpace:"nowrap",
                    fontFamily:T.font }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={13} style={{ textAlign:"center", padding:"52px 20px", color:T.textMuted }}>
                    <div style={{ width:56, height:56, borderRadius:14, background:"#F5F3FF",
                      display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 12px", fontSize:26 }}>📋</div>
                    <div style={{ fontSize:14, fontWeight:600, marginBottom:4, fontFamily:T.font }}>No quotes found</div>
                    <div style={{ fontSize:12, fontFamily:T.font }}>Click "New Quote" to get started</div>
                  </td>
                </tr>
              ) : filtered.map((row, idx) => (
                <tr key={row.id}
                  style={{ transition:"background 0.12s", cursor:"default" }}
                  onMouseEnter={e => e.currentTarget.style.background="#F0FDF4"}
                  onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:12, color:T.green, fontWeight:700, fontFamily:T.mono }}>{row.sequenceNo||"—"}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:12, color:T.textSub, fontFamily:T.mono }}>{row.quotationNumber||"—"}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:13, fontWeight:700, color:T.primary, fontFamily:T.font }}>{row.subject||"—"}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:12.5, color:T.text, fontFamily:T.font }}>{row._dealName||`#${row.dealId}`}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:12.5, color:T.textSub, fontFamily:T.font }}>{row.contactName||"—"}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:12.5, color:T.textSub, fontFamily:T.font }}>{row.companyName||"—"}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC` }}><StatusChip status={row.quoteStage}/></td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:11.5, color:T.textSub, fontFamily:T.mono }}>{row.currencyCode||"INR"}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:12, color:T.textSub, fontFamily:T.font }}>{row.validUntil||"—"}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:12.5, color:T.text, fontFamily:T.mono }}>{fmt(row.subTotal)}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:13, fontWeight:700, color:T.text, fontFamily:T.mono }}>{fmt(row.grandTotal)}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC`, fontSize:13, fontWeight:700, color:T.green, fontFamily:T.mono }}>{fmt(row.roundedTotal||row.grandTotal)}</td>
                  <td style={{ padding:"11px 14px", borderBottom:`1px solid #F8FAFC` }}>
                    <div style={{ display:"flex", gap:4 }}>
                      <Tooltip title="Edit">
                        <IconButton onClick={() => openEdit(row)} size="small"
                          sx={{ background:"#F5F3FF", color:T.primary, borderRadius:"8px", width:30, height:30,
                            "&:hover":{ background:T.primary, color:"#fff" }, transition:"all 0.15s" }}>
                          <EditIcon sx={{ fontSize:15 }}/>
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => promptDelete(row)} size="small"
                          sx={{ background:T.redLt, color:T.red, borderRadius:"8px", width:30, height:30,
                            "&:hover":{ background:T.red, color:"#fff" }, transition:"all 0.15s" }}>
                          <DeleteIcon sx={{ fontSize:15 }}/>
                        </IconButton>
                      </Tooltip>
                      <AuditWhoButton iconSize={15} style={{ width: 30, height: 30 }} onClick={() => setWhoModalRecord(row)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Count footer */}
      {filtered.length > 0 && (
        <div style={{ marginTop:10, fontSize:12, color:T.textMuted, textAlign:"right", fontFamily:T.font }}>
          Showing <strong style={{ color:T.textSub }}>{filtered.length}</strong> of <strong style={{ color:T.textSub }}>{rows.length}</strong> quotes
        </div>
      )}

      {/* Modals */}
      {modalOpen && (
        <QuoteModal form={form} setForm={setForm} items={items} setItems={setItems}
          deals={deals} contacts={contacts} companies={companies} currencyOptions={currencyOptions}
          onSave={handleSave} onClose={closeModal} saving={saving}
          isBulk={isBulk} bulkIndex={bulkIndex} bulkTotal={bulkQueue.length}
          onSkip={isBulk ? handleSkip : undefined}/>
      )}
      {bulkModalOpen && (
        <BulkUploadModal onClose={() => { if (!bulkSaving) setBulkModalOpen(false); }}
          onSaveAll={handleBulkSaveAll} saving={bulkSaving}/>
      )}
      {deleteTarget && (
        <DeleteConfirmModal quote={deleteTarget} onConfirm={confirmDelete}
          onCancel={cancelDelete} deleting={deleting}/>
      )}

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s=>({...s,open:false}))}
        anchorOrigin={{ vertical:"bottom", horizontal:"right" }}>
        <Alert severity={snack.sev} sx={{ borderRadius:"10px", fontWeight:600 }}>{snack.msg}</Alert>
      </Snackbar>

      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </div>
  );
}