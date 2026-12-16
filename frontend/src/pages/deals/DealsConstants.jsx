import React, { useState } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableHead, TableRow, IconButton, Snackbar, Alert,
  Chip, Avatar, Tooltip, Select, MenuItem, FormControl,
  Checkbox, Dialog, DialogContent, DialogActions, Collapse,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import TimelineIcon from "@mui/icons-material/Timeline";
import AddIcon from "@mui/icons-material/Add";
import TuneIcon from "@mui/icons-material/Tune";
import DownloadIcon from "@mui/icons-material/Download";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";

export const EditIcon2   = EditIcon;
export const DeleteIcon2 = DeleteIcon;
export const CheckIcon2  = CheckIcon;

export const C = {
  primary: "#059669", primaryDark: "#047857", primaryLight: "#D1FAE5",
  danger: "#C62828", dangerBg: "#FDECEA",
  border: "#DADCE0", bg: "#F1F5F9", text: "#202124",
  textSub: "#5F6368", textMuted: "#80868B",
};

// ── Stage map ────────────────────────────────────────────────────────────────
export const STAGE_MAP = {
  "Lead gen by Pre-Sales":   { bg: "#607D8B", glow: "rgba(96,125,139,.35)",  order: 0 },
  "Site assessment":         { bg: "#1565C0", glow: "rgba(21,101,192,.4)",   order: 1 },
  "Proposal Submitted":      { bg: "#6A1B9A", glow: "rgba(106,27,154,.4)",   order: 2 },
  "Under Negotiation":       { bg: "#E65100", glow: "rgba(230,81,0,.4)",     order: 3 },
  "PO received":             { bg: "#2E7D32", glow: "rgba(46,125,50,.4)",    order: 4 },
  "Implementation done":     { bg: "#00838F", glow: "rgba(0,131,143,.4)",    order: 5 },
  "Implementation signoff":  { bg: "#1B5E20", glow: "rgba(27,94,32,.4)",     order: 6 },
  "Won":                     { bg: "#137333", glow: "rgba(19,115,51,.4)",     order: 7 },
  "Lost":                    { bg: "#C62828", glow: "rgba(198,40,40,.4)",     order: 8 },
  "Prospecting":             { bg: "#1565C0", glow: "rgba(21,101,192,.4)",   order: 0 },
  "Qualification":           { bg: "#6A1B9A", glow: "rgba(106,27,154,.4)",   order: 1 },
  "Proposal Sent":           { bg: "#E65100", glow: "rgba(230,81,0,.4)",     order: 2 },
  "Negotiation":             { bg: "#2E7D32", glow: "rgba(46,125,50,.4)",    order: 3 },
  "Closed Won":              { bg: "#137333", glow: "rgba(19,115,51,.4)",     order: 4 },
  "Closed Lost":             { bg: "#C62828", glow: "rgba(198,40,40,.4)",     order: 5 },
};

export const getSM = s => STAGE_MAP[s] || { bg: "#546E7A", glow: "rgba(0,0,0,.2)", order: -1 };

// ── Static lists ─────────────────────────────────────────────────────────────
export const LEAD_SCALES  = ["Not Entered", "Straight Fit", "Minor Customization", "Major Customization", "Not Fit"];
export const OWNERS       = ["Pre-Sales", "Sales", "Marketing", "Support", "Ganesh", "Himanshu"];
export const DOC_STATUSES = ["Draft", "Submitted for Approval", "Approved", "Communicated"];
export const SO_STAGES    = ["Draft", "Approval", "Approve"];
export const PIPELINES    = ["Key Account", "Standard", "Partner"];

export const TABS = [
  { label: "All Deals",  filter: () => true },
  { label: "Open Deals", filter: d => !d.isWon && !d.isLost && d.stage !== "Won" && d.stage !== "Lost" && d.stage !== "Closed Won" && d.stage !== "Closed Lost" },
  { label: "Won Deals",  filter: d => d.isWon  || d.stage === "Won"  || d.stage === "Closed Won" },
  { label: "Lost Deals", filter: d => d.isLost || d.stage === "Lost" || d.stage === "Closed Lost" },
  { label: "My Deals",   filter: (d, user) => d.deal_owner === (user || "Pre-Sales") },
];

export const SYS_FILTERS = ["Activities", "Cadences", "Campaigns", "Latest Email Status", "Locked", "Record Action"];

export const DEAL_FIELDS = [
  { key: "deal_name",    label: "Deal Name",    type: "text" },
  { key: "deal_owner",   label: "Deal Owner",   type: "text" },
  { key: "company_name", label: "Company",      type: "text" },
  { key: "contact_name", label: "Contact",      type: "text" },
  { key: "description",  label: "Description",  type: "text" },
  { key: "closing_date", label: "Closing Date", type: "date" },
  { key: "amount",       label: "Amount",       type: "number" },
  { key: "stage",        label: "Stage",        type: "enum",
    options: ["Lead gen by Pre-Sales","Needs Analysis","Proposal/Price Quote","Negotiation/Review","Closed Won","Closed Lost","Won","Lost"] },
  { key: "pipline",      label: "Pipeline",     type: "enum", options: ["Key Account","Standard","Partner"] },
  { key: "priority",     label: "Priority",     type: "enum", options: ["High","Medium","Low"] },
  { key: "lead_source",  label: "Lead Source",  type: "enum", options: ["-None-","Cold Call","Web","Email","Advertisement","Referral","Other"] },
  { key: "currency",     label: "Currency",     type: "enum", options: ["INR","USD","EUR","GBP","AED","SGD"] },
  { key: "product",      label: "Product",      type: "text" },
  { key: "manager",      label: "Manager",      type: "text" },
  { key: "dealer_assigned",    label: "Dealer",           type: "text" },
  { key: "campaign_source",    label: "Campaign",         type: "text" },
  { key: "sap_customer_code",  label: "SAP Code",         type: "text" },
  { key: "secondary_contacts", label: "Secondary Contacts", type: "text" },
];

export const AV_COLORS = ["#1A73E8","#E8710A","#1E8E3E","#7B1FA2","#D93025","#00ACC1","#F4511E","#0288D1"];
export const avColor = n => AV_COLORS[(n?.charCodeAt(0) || 0) % AV_COLORS.length];

export const NOTE_COLORS = [
  { value: "#FEFCE8", border: "#FEF08A" },
  { value: "#CCFBF1", border: "#99F6E4" },
  { value: "#EDE9FE", border: "#C4B5FD" },
  { value: "#FCE7F3", border: "#F9A8D4" },
  { value: "#FEF3C7", border: "#FDE68A" },
  { value: "#FFEDD5", border: "#FED7AA" },
];

export const TIMELINE_CONFIG = {
  DEAL_CREATED: { emoji: "🟢", color: "#1E8E3E", label: "Deal Created" },
  STAGE_CHANGE: { emoji: "🔄", color: "#1E40AF", label: "Stage Changed" },
  TASK:         { emoji: "✅", color: "#1E40AF", label: "Task" },
  CALL:         { emoji: "📞", color: "#10B981", label: "Call" },
  NOTE:         { emoji: "📝", color: "#F59E0B", label: "Note" },
  QUOTE:        { emoji: "💬", color: "#7C3AED", label: "Quote" },
  INVOICE:      { emoji: "🧾", color: "#EA580C", label: "Invoice" },
  SALES_ORDER:  { emoji: "📋", color: "#065F46", label: "Sales Order" },
  ATTACHMENT:   { emoji: "📎", color: "#9F1239", label: "Attachment" },
};

export const BACKEND_FIELDS = [
  "id", "deal_name", "deal_owner", "company_name", "contact_name", "amount", "stage",
  "closing_date", "pipline", "lead_source", "lead_scale", "currency", "product",
  "quantity", "per_unit_cost", "campaign_source", "description", "priority",
  "manager", "sap_customer_code", "reason_for_lost", "exchange_rate",
  "dealer_assigned", "secondary_contacts", "current_stage_name",
  "current_stage_code", "pipeline_snapshot_json", "current_stage_index",
  "total_stages", "isWon", "isLost", "isClosed",
  "opportunity_from", "opportunity_type", "prospect_name", "probability",
  "no_of_employees", "industry", "market_segment", "city",
  "annual_revenue", "fax", "whatsapp", "opportunity_amount",
  "contact_email", "contact_phone", "designation",
  "address_street1", "address_street2", "address_city",
  "address_state", "address_country", "address_pincode",
  "expected_closing_date",
];

const _loggedInName = localStorage.getItem("fullname") || localStorage.getItem("shortName") || "Pre-Sales";
export const EMPTY = {
  id: null, deal_name: "", deal_owner: _loggedInName, company_name: "", contact_name: "",
  amount: "", stage: "Lead gen by Pre-Sales", closing_date: "", pipline: "Key Account",
  lead_source: "-None-", lead_scale: "Not Entered", currency: "INR", product: "",
  quantity: "", per_unit_cost: "", campaign_source: "", description: "", priority: "",
  manager: "", sap_customer_code: "", reason_for_lost: "", exchange_rate: "",
  dealer_assigned: "", secondary_contacts: "",
  designation: "", contact_email: "", contact_phone: "",
  address_street1: "", address_street2: "",
  address_city: "", address_state: "", address_country: "", address_pincode: "",
  bu: "", sequenceNo: "",
  opportunity_from: "", opportunity_type: "", prospect_name: "",
  probability: "20", no_of_employees: "1-10",
  industry: "", market_segment: "", city: "",
  annual_revenue: "", fax: "", whatsapp: "", opportunity_amount: "",
  expected_closing_date: "",
};

// ── Local-storage helpers ────────────────────────────────────────────────────
const LS_KEY    = id => `deal_extra_${id}`;
export const saveExtra = async (id, extValues) => {
  if (!extValues || Object.keys(extValues).length === 0) return;
  try {
    const { default: api } = await import("../../api/api");
    await api.post("/deals-extension/data/save", { moduleName: "DEALS", recordId: id, fieldValues: extValues });
  } catch (e) { console.error("Extension data save failed:", e); }
};
export const loadExtra = id => {
  try { return JSON.parse(localStorage.getItem(LS_KEY(id)) || "{}"); } catch { return {}; }
};

const PROD_KEY = id => `deal_products_${id}`;
export const saveProdsLS = (id, prods) => localStorage.setItem(PROD_KEY(id), JSON.stringify(prods));
export const loadProdsLS = id => { try { return JSON.parse(localStorage.getItem(PROD_KEY(id)) || "[]"); } catch { return []; } };

export const toBackendPayload = form => {
  const payload = {};
  BACKEND_FIELDS.forEach(k => { if (k in form) payload[k] = form[k]; });
  const er = parseInt(payload.exchange_rate, 10);
  payload.exchange_rate = isNaN(er) ? 0 : er;
  payload.amount = Number(payload.amount) || 0;
  if (payload.quantity === "" || payload.quantity === undefined) payload.quantity = null;
  if (payload.per_unit_cost === "" || payload.per_unit_cost === undefined) payload.per_unit_cost = null;
  return payload;
};

// ── Extension data API helpers ────────────────────────────────────────────────
export const getExtensionData = async (module, recordId) => {
  try {
    const { default: api } = await import("../../api/api");
    const r = await api.get(`/deals-extension/data/${module}/${recordId}`);
    return r.data;
  } catch { return null; }
};
export const saveExtensionData = async (module, recordId, values) => {
  const { default: api } = await import("../../api/api");
  await api.post("/deals-extension/data/save", { moduleName: module, recordId, fieldValues: values });
};

// ── MUI style helpers ─────────────────────────────────────────────────────────
export const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px", background: "#fff", fontSize: "13.5px",
    "& fieldset": { borderColor: "#CFD8DC" },
    "&:hover fieldset": { borderColor: "#6EE7B7" },
    "&.Mui-focused fieldset": { borderColor: C.primary, borderWidth: "2px" },
    "& input": { padding: "8px 12px", fontSize: "13.5px", color: C.text }
  }
};

export const selSx = {
  fontSize: "13.5px", borderRadius: "8px", background: "#fff",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CFD8DC" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6EE7B7" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.primary, borderWidth: "2px" },
  "& .MuiSelect-select": { padding: "8px 12px", fontSize: "13.5px", color: C.text }
};

export const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,.16)", border: "1px solid #DADCE0",
      "& .MuiMenuItem-root": {
        fontSize: "13.5px", py: 1, borderRadius: "6px", mx: 0.5, my: "1px",
        "&:hover": { background: "#D1FAE5", color: "#059669" }
      }
    }
  }
};

// ── Shared small components ───────────────────────────────────────────────────
export const Lbl = ({ children, required }) => (
  <Typography sx={{ fontSize: "11.5px", color: C.textSub, fontWeight: 600, mb: "4px", letterSpacing: ".02em", textTransform: "uppercase" }}>
    {children}{required && <span style={{ color: "#D93025", marginLeft: 2 }}>*</span>}
  </Typography>
);

export const FField = ({ label, required, children }) => (
  <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
    <Lbl required={required}>{label}</Lbl>
    {children}
  </Box>
);

export const TwoCol = ({ children }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: "18px" }}>
    {children}
  </Box>
);

export const ThreeCol = ({ children }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px", mb: "18px" }}>
    {children}
  </Box>
);

export const SectionHead = ({ title }) => (
  <Box sx={{ mt: 2.5, mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
    <Typography sx={{ fontSize: "11px", fontWeight: 800, color: C.primary, letterSpacing: ".08em", textTransform: "uppercase" }}>{title}</Typography>
    <Box sx={{ flex: 1, height: "1px", background: "linear-gradient(to right, #D1FAE5, transparent)", ml: 1 }} />
  </Box>
);

export const StageChip = ({ stage }) => {
  const sm = getSM(stage);
  return (
    <Chip
      label={stage || "—"}
      size="small"
      sx={{ background: sm.bg, color: "#fff", fontWeight: 700, fontSize: "10px", borderRadius: "20px", height: 20, "& .MuiChip-label": { px: "9px" } }}
    />
  );
};

export const InfoBox = ({ label, value }) => (
  <Box>
    <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".04em", mb: 0.3 }}>{label}</Typography>
    <Typography sx={{ fontSize: "13px", color: C.text, fontWeight: 500 }}>{value || "—"}</Typography>
  </Box>
);

export const SectionCard = ({ title, bg, titleColor, action, children }) => (
  <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", mb: 2, overflow: "visible", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
    <Box sx={{ px: 2.5, py: 1.5, background: bg, borderBottom: "1px solid #DADCE0", display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: "12px 12px 0 0", position: "relative", zIndex: 10 }}>
      <Typography sx={{ fontSize: "13px", fontWeight: 800, color: titleColor }}>{title}</Typography>
      {action}
    </Box>
    <Box sx={{ p: 2 }}>{children}</Box>
  </Box>
);

export function Snack({ notify, onClose }) {
  return (
    <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical: "top", horizontal: "right" }} onClose={onClose}>
      <Alert severity={notify.type} variant="filled" sx={{ borderRadius: "10px", fontWeight: 700 }}>{notify.msg}</Alert>
    </Snackbar>
  );
}

export function PaginationBar({ page, setPage, filtered, ROWS }) {
  const total = Math.ceil(filtered.length / ROWS) || 1;
  return (
    <Box sx={{ px: 2.5, py: 1.5, background: "#fff", borderTop: "1px solid #F3F4F6", display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1, borderRadius: "0 0 12px 12px" }}>
      <Typography sx={{ fontSize: "12.5px", color: C.textSub, fontWeight: 500 }}>Total Records <strong>{filtered.length}</strong></Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography sx={{ fontSize: "12.5px", color: C.textSub }}>{filtered.length === 0 ? "0" : `${(page - 1) * ROWS + 1} to ${Math.min(page * ROWS, filtered.length)}`}</Typography>
        <IconButton size="small" disabled={page === 1} onClick={() => setPage(p => p - 1)} sx={{ color: page === 1 ? C.textMuted : C.primary, border: "1.5px solid", borderColor: page === 1 ? C.border : C.primary, borderRadius: "6px", p: 0.4 }}>{"<"}</IconButton>
        <IconButton size="small" disabled={page === total} onClick={() => setPage(p => p + 1)} sx={{ color: page === total ? C.textMuted : C.primary, border: "1.5px solid", borderColor: page === total ? C.border : C.primary, borderRadius: "6px", p: 0.4 }}>{">"}</IconButton>
      </Box>
    </Box>
  );
}

export function StageTrackerDialog({ open, deal, onClose, onStageChange, dealStages = [] }) {
  const resolvedStages = React.useMemo(() => {
    if (deal?.pipeline_snapshot_json) {
      try {
        const s = JSON.parse(deal.pipeline_snapshot_json);
        if (s?.stages?.length) return s.stages.slice().sort((a, b) => a.stageOrder - b.stageOrder).map(x => x.stageName);
      } catch { }
    }
    try {
      const m = JSON.parse(localStorage.getItem("deal_pipeline_masters") || "[]");
      const match = m.find(x => x.buCode === deal?.pipline && x.isActive) || m.find(x => x.isActive);
      if (match) {
        const p = JSON.parse(match.stagesJson);
        if (p?.stages?.length) return p.stages.slice().sort((a, b) => a.stageOrder - b.stageOrder).map(x => x.stageName);
      }
    } catch { }
    return dealStages;
  }, [deal?.pipeline_snapshot_json, deal?.pipline, dealStages]);

  const curName = deal?.current_stage_name || deal?.stage || resolvedStages[0];
  const curIdx  = Math.max(0, resolvedStages.indexOf(curName));
  const isWon   = curName === "Won", isLost = curName === "Lost";
  const nextStage = curIdx < resolvedStages.length - 1 ? resolvedStages[curIdx + 1] : null;
  const prevStage = curIdx > 0 ? resolvedStages[curIdx - 1] : null;
  const pct = Math.round(((curIdx + 1) / resolvedStages.length) * 100);

  if (!open || !deal) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: "20px", overflow: "hidden", maxHeight: "92vh" } }}>
      <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", px: 3, py: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: "14px", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <TimelineIcon sx={{ color: "#fff", fontSize: 24 }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>Stage Journey Tracker</Typography>
            <Typography sx={{ fontSize: 12.5, color: "rgba(255,255,255,0.7)", mt: 0.2 }}>{deal.deal_name} — {deal.company_name || "No Company"}</Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: "rgba(255,255,255,0.75)", "&:hover": { background: "rgba(255,255,255,0.15)" }, borderRadius: "10px" }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <DialogContent sx={{ p: 3, background: "#F8FAFC" }}>
        <Box sx={{ p: 2.5, borderRadius: "16px", mb: 3, background: isWon ? "linear-gradient(135deg,#ECFDF5,#D1FAE5)" : isLost ? "linear-gradient(135deg,#FEF2F2,#FECACA)" : "linear-gradient(135deg,#EFF6FF,#DBEAFE)", border: `2px solid ${isWon ? "#86EFAC" : isLost ? "#FCA5A5" : "#BFDBFE"}`, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
          <Box>
            <Typography sx={{ fontSize: "12px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".06em", mb: 0.5 }}>Current Stage</Typography>
            <Typography sx={{ fontSize: "22px", fontWeight: 900, color: isWon ? "#059669" : isLost ? "#C62828" : "#1E40AF" }}>{curName}</Typography>
          </Box>
          <Box sx={{ textAlign: "right" }}>
            <Typography sx={{ fontSize: "12px", color: C.textMuted, mb: 0.5 }}>Progress</Typography>
            <Typography sx={{ fontSize: "28px", fontWeight: 900, color: isWon ? "#059669" : isLost ? "#C62828" : "#1E40AF" }}>{pct}%</Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 3, p: 2, background: "#fff", borderRadius: "12px", border: "1px solid #E2E8F0" }}>
          {resolvedStages.map((s, i) => {
            const done = i < curIdx, cur = i === curIdx, sm = getSM(s);
            return (
              <Box key={s} sx={{ display: "flex", alignItems: "center", gap: .5 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", background: done ? "#059669" : cur ? sm.bg : "#CBD5E1", boxShadow: cur ? `0 0 0 3px ${sm.glow}` : "none", transition: "all .3s" }} />
                <Typography sx={{ fontSize: "11px", fontWeight: cur ? 800 : 400, color: cur ? sm.bg : done ? "#059669" : "#94A3B8" }}>{s}</Typography>
                {i < resolvedStages.length - 1 && <Box sx={{ width: 14, height: 1, background: done ? "#059669" : "#CBD5E1", mx: .5 }} />}
              </Box>
            );
          })}
        </Box>
        <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
          {prevStage && !isWon && !isLost && (
            <Button variant="outlined" onClick={() => { onStageChange(prevStage); onClose(); }} sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#CBD5E1", color: "#64748B", fontWeight: 700, px: 3 }}>
              ← Revert to {prevStage}
            </Button>
          )}
          {nextStage && !isWon && !isLost && (
            <Button variant="contained" onClick={() => { onStageChange(nextStage); onClose(); }} sx={{ textTransform: "none", borderRadius: "10px", background: getSM(nextStage).bg, fontWeight: 800, px: 3 }}>
              Advance to {nextStage} →
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export function BulkUploadDialog({ open, onClose, onParsed }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) { setFile(null); setDragging(false); setParsing(false); setError(""); }
  }, [open]);

  const validateAndSet = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx"].includes(ext)) { setError("Only .csv or .xlsx files are supported."); return; }
    setFile(f); setError("");
  };

  const parseCSV = (text) => {
    const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim().split("\n");
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, "").toLowerCase());
    return lines.slice(1).filter(l => l.trim()).map(line => {
      const vals = []; let cur = "", inQ = false;
      for (let c of line) {
        if (c === '"') { inQ = !inQ; }
        else if (c === "," && !inQ) { vals.push(cur.trim()); cur = ""; }
        else { cur += c; }
      }
      vals.push(cur.trim());
      const obj = {};
      headers.forEach((h, i) => { obj[h] = vals[i] !== undefined ? vals[i] : ""; });
      return obj;
    });
  };

  const loadXLSX = () => new Promise((res, rej) => {
    if (window.XLSX) { res(); return; }
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload = res; s.onerror = () => rej(new Error("Failed to load XLSX library.")); document.head.appendChild(s);
  });

  const parseXLSX = async (f) => {
    await loadXLSX();
    return new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const wb = window.XLSX.read(e.target.result, { type: "binary" });
          const ws = wb.Sheets[wb.SheetNames[0]];
          res(window.XLSX.utils.sheet_to_json(ws, { defval: "" }).map(row => {
            const obj = {}; Object.keys(row).forEach(k => { obj[k.toLowerCase().trim()] = String(row[k] ?? ""); }); return obj;
          }));
        } catch (err) { rej(err); }
      };
      reader.onerror = () => rej(new Error("Failed to read file."));
      reader.readAsBinaryString(f);
    });
  };

  const rowToForm = (row) => ({
    id: null,
    deal_name: (row.deal_name || "").trim(),
    deal_owner: row.deal_owner || "Pre-Sales",
    company_name: row.company_name || row.company || "",
    contact_name: row.contact_name || row.contact || "",
    amount: row.amount || "",
    stage: row.stage || "Lead gen by Pre-Sales",
    closing_date: row.closing_date || "",
    pipline: row.pipline || row.pipeline || "Key Account",
    lead_source: row.lead_source || "-None-",
    lead_scale: row.lead_scale || "Not Entered",
    currency: row.currency || "INR",
    product: row.product || "",
    quantity: row.quantity || "",
    per_unit_cost: row.per_unit_cost || "",
    campaign_source: row.campaign_source || "",
    description: row.description || "",
    priority: row.priority || "",
    manager: row.manager || "",
    sap_customer_code: row.sap_customer_code || "",
    reason_for_lost: "",
    exchange_rate: row.exchange_rate || "1",
    dealer_assigned: row.dealer_assigned || "",
    secondary_contacts: row.secondary_contacts || "",
    designation: row.designation || "",
    email: row.email || "",
    phone: row.phone || "",
    address_street1: row.address_street1 || "",
    address_street2: row.address_street2 || "",
    address_city: row.address_city || "",
    address_state: row.address_state || "",
    address_country: row.address_country || "",
    address_pincode: row.address_pincode || "",
    bu: row.bu || "",
    sequenceNo: "",
  });

  const handleParse = async () => {
    if (!file || parsing) return;
    setParsing(true); setError("");
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      let rows = ext === "csv" ? parseCSV(await file.text()) : await parseXLSX(file);
      if (rows.length === 0) { setError("No data rows found."); setParsing(false); return; }
      if (rows.length > 500) { setError(`Max 500 rows. Your file has ${rows.length}.`); setParsing(false); return; }
      const valid = rows.filter(r => (r.deal_name || "").trim()).map(rowToForm);
      if (valid.length === 0) { setError("No valid rows found. 'deal_name' column is required."); setParsing(false); return; }
      onParsed(valid, file);
      onClose();
    } catch (err) { setError("Could not parse file: " + err.message); }
    setParsing(false);
  };

  const COLS = ["deal_name ★","deal_owner","company_name","contact_name","amount","stage","closing_date","lead_source","currency","manager","pipline"];

  const downloadTemplate = () => {
    const headers = ["deal_name","deal_owner","company_name","contact_name","amount","stage","closing_date","lead_source","currency","manager","pipline","product","quantity","per_unit_cost","description","priority","phone","email","address_city","address_state","address_country"];
    const sampleRow = ["Sample Deal","Pre-Sales","Acme Corp","John Doe","50000","Lead gen by Pre-Sales","2025-12-31","Cold Call","INR","Manager Name","Key Account","Product A","1","50000","Deal description","High","+91-9999999999","john@acme.com","Mumbai","Maharashtra","India"];
    const blankRow = Array(headers.length).fill("").join(",");
    const blankRows = Array(5).fill(blankRow).join("\n");
    const csvContent = [headers.join(","), sampleRow.join(","), blankRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "deals_upload_template.csv";
    document.body.appendChild(link); link.click();
    document.body.removeChild(link); URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "16px", boxShadow: "0 24px 64px rgba(0,0,0,.22)", overflow: "hidden" } }}>
      <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <UploadFileIcon sx={{ color: "#fff", fontSize: 22 }} />
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#fff" }}>Bulk Upload Deals</Typography>
        </Box>
        <IconButton onClick={onClose} size="small" sx={{ color: "rgba(255,255,255,.8)" }}><CloseIcon fontSize="small" /></IconButton>
      </Box>
      <DialogContent sx={{ p: 3, pt: 2.5 }}>
        <Box sx={{ mb: 2.5, p: 2, background: "#F0FDF4", border: "1px solid #86EFAC", borderRadius: "10px" }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#065F46" }}>ℹ️ How it works</Typography>
          <Typography sx={{ fontSize: 12, color: "#166534", mt: 0.5, lineHeight: 1.6 }}>
            Upload a CSV/XLSX file. All valid deals will be saved automatically and tracked in Upload Management.
          </Typography>
        </Box>
        <Box sx={{ mb: 2.5, p: 2, background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "10px" }}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 1, textTransform: "uppercase", letterSpacing: "0.05em" }}>Key Columns</Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
            {COLS.map(col => (
              <Chip key={col} label={col} size="small" sx={{ fontSize: 10.5, height: 22, background: col.includes("★") ? "#DCFCE7" : "#F1F5F9", color: col.includes("★") ? "#15803D" : "#475569", fontWeight: col.includes("★") ? 800 : 500, border: col.includes("★") ? "1px solid #86EFAC" : "1px solid #E2E8F0" }} />
            ))}
          </Box>
        </Box>
        <Box
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); validateAndSet(e.dataTransfer.files[0]); }}
          onClick={() => !parsing && fileInputRef.current?.click()}
          sx={{ border: `2px dashed ${dragging ? "#059669" : file ? "#22C55E" : "#CBD5E1"}`, borderRadius: "12px", p: 4, textAlign: "center", cursor: parsing ? "not-allowed" : "pointer", background: dragging ? "#F0FDF4" : file ? "#F0FDF4" : "#F8FAFC", transition: "all 0.2s ease", "&:hover": !parsing ? { borderColor: "#059669", background: "#F0FDF4" } : {} }}
        >
          <input ref={fileInputRef} type="file" accept=".csv,.xlsx" style={{ display: "none" }}
            onChange={(e) => { if (e.target.files[0]) validateAndSet(e.target.files[0]); e.target.value = ""; }} />
          {file ? (
            <><Typography sx={{ fontSize: 32, mb: 0.5 }}>✅</Typography><Typography sx={{ fontSize: 14, fontWeight: 700, color: "#15803D" }}>{file.name}</Typography><Typography sx={{ fontSize: 11.5, color: "#64748B", mt: 0.5 }}>Click to change file</Typography></>
          ) : (
            <><UploadFileIcon sx={{ fontSize: 44, color: "#94A3B8", mb: 1 }} /><Typography sx={{ fontSize: 14, fontWeight: 700, color: "#475569" }}>Drag &amp; drop your CSV or XLSX here</Typography><Typography sx={{ fontSize: 12, color: "#94A3B8", mt: 0.5 }}>or click to browse &nbsp;•&nbsp; Max 500 rows per upload</Typography></>
          )}
        </Box>
        {error && (
          <Typography sx={{ fontSize: 12.5, color: "#DC2626", mt: 1.5, background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "8px", p: 1.5 }}>
            ⚠️ {error}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1.5, borderTop: "1px solid #F1F5F9", flexWrap: "wrap" }}>
        <Button onClick={downloadTemplate} variant="outlined" startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
          sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#059669", color: "#059669", fontWeight: 600, px: 2.5, mr: "auto", "&:hover": { background: "#F0FDF4", borderColor: "#047857" } }}>
          Download Template
        </Button>
        <Button onClick={onClose} variant="outlined" sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#E2E8F0", color: "#64748B", fontWeight: 600, px: 3 }}>Cancel</Button>
        <Button onClick={handleParse} disabled={!file || parsing} variant="contained"
          startIcon={parsing ? <CircularProgress size={15} color="inherit" /> : <UploadFileIcon />}
          sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 800, px: 3, background: "#059669", boxShadow: "0 4px 14px rgba(5,150,105,.35)", "&:hover": { background: "#047857" }, "&.Mui-disabled": { background: "#E2E8F0" } }}>
          {parsing ? "Parsing..." : "Upload Deals"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}