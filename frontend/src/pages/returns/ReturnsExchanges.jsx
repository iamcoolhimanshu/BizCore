import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Grid,
  Button, Dialog, DialogContent, DialogActions,
  TextField, MenuItem, Select, FormControl, InputLabel,
  IconButton, Snackbar, Alert, CircularProgress,
  InputAdornment, Tooltip, Divider, LinearProgress,
  Chip, Autocomplete, ToggleButton, ToggleButtonGroup,
  Collapse, List, ListItem, ListItemButton, ListItemText,
  ListItemSecondaryAction, Radio, RadioGroup, FormControlLabel,
  Stepper, Step, StepLabel, StepContent
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CloseIcon from "@mui/icons-material/Close";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PendingIcon from "@mui/icons-material/Pending";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import ReceiptIcon from "@mui/icons-material/Receipt";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckIcon from "@mui/icons-material/Check";
import PersonIcon from "@mui/icons-material/Person";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import API from "../../api/api";
import { getDropdownValues } from "../../data/dropdownService";
import { useCurrencyList } from "../../api/useCurrency";
import CurrencyField from "../../components/CurrencyField";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

/* ─── Design Tokens ──────────────────────────────────────── */
const G = {
  headerBg: "linear-gradient(135deg, #0f1f5c 0%, #1a3a8f 50%, #2563eb 100%)",
  accent: "#2563eb",
  accentLight: "#dbeafe",
  surface: "#ffffff",
  bg: "#f0f4ff",
  border: "#e2e8f0",
  text: "#0f172a",
  muted: "#64748b",
  radius: "14px",
  radiusSm: "8px",
  font: "'DM Sans', 'Inter', sans-serif",
};

/* ─── Doc type config ─────────────────────────────────────── */
const DOC_TYPES = [
  {
    key: "invoice",
    label: "Invoice",
    sublabel: "Return against a sales invoice",
    icon: ReceiptIcon,
    color: "#2563eb",
    bg: "#eff6ff",
    border: "#bfdbfe",
    apiPath: "/Invoice",
    refField: "invoiceNumber",
    customerField: "customerId",
    amountField: "totalAmount",
    dateField: "invoiceDate",
    displayRef: (r) => r.invoiceNumber,
    displayCustomer: (r) => `Customer #${r.customerId}`,
    displayAmount: (r) => r.totalAmount,
    displayDate: (r) => r.invoiceDate,
  },
  {
    key: "pos",
    label: "POS Bill",
    sublabel: "Return against a retail POS transaction",
    icon: PointOfSaleIcon,
    color: "#7c3aed",
    bg: "#f5f3ff",
    border: "#ddd6fe",
    apiPath: "/pos",
    refField: "bill_ref",
    customerField: "customer_name",
    amountField: "grand_total",
    dateField: "billed_at",
    displayRef: (r) => r.bill_ref,
    displayCustomer: (r) => r.customer_name || "Walk-in Customer",
    displayAmount: (r) => r.grand_total,
    displayDate: (r) => r.billed_at ? r.billed_at.substring(0, 10) : "",
  },
  {
    key: "order",
    label: "Sales Order",
    sublabel: "Return against a CRM deal / sales order",
    icon: ShoppingBagIcon,
    color: "#059669",
    bg: "#f0fdf4",
    border: "#a7f3d0",
    apiPath: "/Deals",
    refField: "sequenceNo",
    customerField: "contact_name",
    amountField: "amount",
    dateField: "closing_date",
    displayRef: (r) => r.sequenceNo || `DEAL-${r.id}`,
    displayCustomer: (r) => r.contact_name || r.company_name || "—",
    displayAmount: (r) => r.amount,
    displayDate: (r) => r.closing_date,
  },
];

/* ─── KPI / status config ─────────────────────────────────── */
const KPI_CARDS = [
  { key: "total",     label: "Total Returns",  icon: AssignmentReturnIcon, bg: "linear-gradient(135deg,#1e3a8a,#2563eb)",  iconBg: "rgba(255,255,255,0.15)" },
  { key: "open",      label: "Open",           icon: PendingIcon,          bg: "linear-gradient(135deg,#92400e,#d97706)",  iconBg: "rgba(255,255,255,0.15)" },
  { key: "approved",  label: "Approved",       icon: ThumbUpAltIcon,       bg: "linear-gradient(135deg,#065f46,#059669)",  iconBg: "rgba(255,255,255,0.15)" },
  { key: "completed", label: "Completed",      icon: DoneAllIcon,          bg: "linear-gradient(135deg,#4c1d95,#7c3aed)",  iconBg: "rgba(255,255,255,0.15)" },
  { key: "value",     label: "Total Value",    icon: CurrencyRupeeIcon,    bg: "linear-gradient(135deg,#0c4a6e,#0284c7)",  iconBg: "rgba(255,255,255,0.15)" },
];

const STATUS_COLORS = {
  Open:      { bg: "#fef3c7", color: "#92400e",  border: "#fde68a" },
  Approved:  { bg: "#dbeafe", color: "#1e40af",  border: "#bfdbfe" },
  Completed: { bg: "#d1fae5", color: "#065f46",  border: "#a7f3d0" },
  Rejected:  { bg: "#fee2e2", color: "#991b1b",  border: "#fecaca" },
};

const EMPTY_FORM = {
  return_ref: "", customer_name: "", contact_id: "", bill_ref: "",
  return_type: "Refund", reason: "", refund_mode: "Original Payment",
  status: "Open", sla_due: "", amount: "", agent_notes: "",
  currency: "INR", exchange_rate: 1, currency_source: "DEFAULT",
  // source document meta (not sent to backend, used for display only)
  _docType: null, _docRef: null, _docId: null,
};

const FILTERS = ["All", "Open", "Approved", "Completed", "Rejected"];

/* ─── Small reusable chips ───────────────────────────────── */
const StatusChip = ({ label }) => {
  const cfg = STATUS_COLORS[label] || { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" };
  return (
    <Box component="span" sx={{
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
      letterSpacing: "0.03em", background: cfg.bg, color: cfg.color,
      border: `1px solid ${cfg.border}`, display: "inline-block", fontFamily: G.font,
    }}>{label}</Box>
  );
};

const TypeBadge = ({ type }) => {
  const isExchange = type === "Exchange";
  return (
    <Box component="span" sx={{
      display: "inline-flex", alignItems: "center", gap: 0.5,
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
      background: isExchange ? "#eff6ff" : "#fff7ed",
      color: isExchange ? "#1d4ed8" : "#b45309",
      border: `1px solid ${isExchange ? "#bfdbfe" : "#fde68a"}`,
      fontFamily: G.font,
    }}>
      {isExchange ? <SwapHorizIcon sx={{ fontSize: 12 }} /> : <AssignmentReturnIcon sx={{ fontSize: 12 }} />}
      {type}
    </Box>
  );
};

const DocTypeBadge = ({ docType }) => {
  const cfg = DOC_TYPES.find(d => d.key === docType);
  if (!cfg) return null;
  const Icon = cfg.icon;
  return (
    <Box component="span" sx={{
      display: "inline-flex", alignItems: "center", gap: 0.5,
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      fontFamily: G.font,
    }}>
      <Icon sx={{ fontSize: 12 }} />{cfg.label}
    </Box>
  );
};

/* ─── Confirm Dialog ─────────────────────────────────────── */
function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = "Confirm", confirmColor = "#dc2626" }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: G.radius } }}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: `${confirmColor}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <WarningAmberIcon sx={{ color: confirmColor, fontSize: 22 }} />
          </Box>
          <Typography fontWeight={700} fontSize={16} color={G.text}>{title}</Typography>
        </Box>
        <Typography fontSize={13.5} color={G.muted} sx={{ mb: 2.5, ml: "52px" }}>{message}</Typography>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
          <Button onClick={onCancel} variant="outlined" size="small"
            sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600, color: G.muted, borderColor: G.border }}>
            Cancel
          </Button>
          <Button onClick={onConfirm} variant="contained" size="small"
            sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600, background: confirmColor, "&:hover": { background: confirmColor + "dd" } }}>
            {confirmLabel}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}

/* ─── Step 1: Document type selector ─────────────────────── */
function DocTypeStep({ selected, onSelect }) {
  return (
    <Box>
      <Typography fontSize={13} color={G.muted} mb={2}>
        Select the type of reference document this return is raised against.
      </Typography>
      <Grid container spacing={1.5}>
        {DOC_TYPES.map(({ key, label, sublabel, icon: Icon, color, bg, border }) => {
          const active = selected === key;
          return (
            <Grid item xs={12} sm={4} key={key}>
              <Box
                onClick={() => onSelect(key)}
                sx={{
                  p: 2, borderRadius: "10px", cursor: "pointer",
                  border: `2px solid ${active ? color : G.border}`,
                  background: active ? bg : G.surface,
                  display: "flex", flexDirection: "column", gap: 0.8,
                  transition: "all 0.15s",
                  "&:hover": { border: `2px solid ${color}`, background: bg },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Box sx={{
                    width: 36, height: 36, borderRadius: "9px",
                    background: active ? color : `${color}18`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "background 0.15s",
                  }}>
                    <Icon sx={{ fontSize: 20, color: active ? "#fff" : color }} />
                  </Box>
                  {active && (
                    <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <CheckIcon sx={{ fontSize: 12, color: "#fff" }} />
                    </Box>
                  )}
                </Box>
                <Typography fontWeight={700} fontSize={13.5} color={active ? color : G.text}>{label}</Typography>
                <Typography fontSize={11.5} color={G.muted} lineHeight={1.4}>{sublabel}</Typography>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}

/* ─── Step 2: Document search & select ───────────────────── */
function DocSearchStep({ docTypeCfg, onSelect, selectedDoc }) {
  const [query, setQuery]       = useState("");
  const [results, setResults]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);

  const doSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      // Fetch all and filter client-side — the APIs are simple list endpoints
      const { data } = await API.get(docTypeCfg.apiPath);
      const q = query.toLowerCase();
      const filtered = (data || []).filter(r => {
        const ref  = (docTypeCfg.displayRef(r) || "").toLowerCase();
        const cust = (docTypeCfg.displayCustomer(r) || "").toLowerCase();
        return ref.includes(q) || cust.includes(q);
      });
      setResults(filtered.slice(0, 20));
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, docTypeCfg]);

  const handleKey = (e) => {
    if (e.key === "Enter") doSearch();
  };

  const Icon = docTypeCfg.icon;

  return (
    <Box>
      <Typography fontSize={13} color={G.muted} mb={2}>
        Search by {docTypeCfg.label} number or customer name.
      </Typography>

      {/* Search bar */}
      <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
        <TextField
          size="small"
          fullWidth
          placeholder={`Search ${docTypeCfg.label} number or customer…`}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKey}
          autoFocus
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon sx={{ fontSize: 18, color: docTypeCfg.color }} />
              </InputAdornment>
            ),
            sx: { borderRadius: "10px", fontSize: 13, background: "#f8fafc" },
          }}
        />
        <Button
          variant="contained"
          onClick={doSearch}
          disabled={loading || !query.trim()}
          sx={{
            borderRadius: "10px", textTransform: "none", fontWeight: 700,
            background: docTypeCfg.color, px: 2.5, flexShrink: 0,
            "&:hover": { background: docTypeCfg.color + "dd" },
          }}
        >
          {loading ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : "Search"}
        </Button>
      </Box>

      {/* Results */}
      {searched && !loading && results.length === 0 && (
        <Box sx={{ py: 3, textAlign: "center" }}>
          <Typography color={G.muted} fontSize={13}>No {docTypeCfg.label} records found for "{query}"</Typography>
        </Box>
      )}

      {results.length > 0 && (
        <Box sx={{
          border: `1px solid ${G.border}`, borderRadius: "10px", overflow: "hidden",
          maxHeight: 280, overflowY: "auto",
        }}>
          {results.map((r, i) => {
            const isSelected = selectedDoc && docTypeCfg.displayRef(selectedDoc) === docTypeCfg.displayRef(r);
            return (
              <Box
                key={r.id || i}
                onClick={() => onSelect(r)}
                sx={{
                  px: 2, py: 1.5, cursor: "pointer", display: "flex",
                  justifyContent: "space-between", alignItems: "center",
                  background: isSelected ? docTypeCfg.bg : G.surface,
                  borderBottom: i < results.length - 1 ? `1px solid ${G.border}` : "none",
                  "&:hover": { background: isSelected ? docTypeCfg.bg : "#f8fafc" },
                  transition: "background 0.12s",
                }}
              >
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography fontFamily="monospace" fontSize={13} fontWeight={700} color={docTypeCfg.color}>
                      {docTypeCfg.displayRef(r)}
                    </Typography>
                    {isSelected && (
                      <Box sx={{ width: 18, height: 18, borderRadius: "50%", background: docTypeCfg.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <CheckIcon sx={{ fontSize: 11, color: "#fff" }} />
                      </Box>
                    )}
                  </Box>
                  <Box sx={{ display: "flex", gap: 1.5, mt: 0.3 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                      <PersonIcon sx={{ fontSize: 12, color: G.muted }} />
                      <Typography fontSize={12} color={G.muted}>{docTypeCfg.displayCustomer(r)}</Typography>
                    </Box>
                    {docTypeCfg.displayDate(r) && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                        <CalendarTodayIcon sx={{ fontSize: 12, color: G.muted }} />
                        <Typography fontSize={12} color={G.muted}>
                          {String(docTypeCfg.displayDate(r)).substring(0, 10)}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  <Typography fontWeight={700} fontSize={13} color={G.text}>
                    ₹{Number(docTypeCfg.displayAmount(r) || 0).toLocaleString()}
                  </Typography>
                  {r.status && (
                    <Typography fontSize={11} color={G.muted}>{r.status}</Typography>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

/* ─── Selected document preview banner ───────────────────── */
function DocPreviewBanner({ docTypeCfg, doc, onClear }) {
  const Icon = docTypeCfg.icon;
  return (
    <Box sx={{
      p: 1.8, borderRadius: "10px", mb: 2,
      background: docTypeCfg.bg,
      border: `1.5px solid ${docTypeCfg.border}`,
      display: "flex", justifyContent: "space-between", alignItems: "center",
    }}>
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
        <Box sx={{
          width: 34, height: 34, borderRadius: "8px",
          background: docTypeCfg.color,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Icon sx={{ fontSize: 18, color: "#fff" }} />
        </Box>
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography fontFamily="monospace" fontSize={13} fontWeight={800} color={docTypeCfg.color}>
              {docTypeCfg.displayRef(doc)}
            </Typography>
            <Typography fontSize={11.5} color={G.muted}>•</Typography>
            <Typography fontSize={12} color={G.muted}>{docTypeCfg.label}</Typography>
          </Box>
          <Typography fontSize={12} color={G.text} fontWeight={500}>
            {docTypeCfg.displayCustomer(doc)}
            {docTypeCfg.displayDate(doc) && (
              <Box component="span" sx={{ color: G.muted, ml: 1 }}>
                · {String(docTypeCfg.displayDate(doc)).substring(0, 10)}
              </Box>
            )}
            <Box component="span" sx={{ fontWeight: 700, ml: 1, color: docTypeCfg.color }}>
              · ₹{Number(docTypeCfg.displayAmount(doc) || 0).toLocaleString()}
            </Box>
          </Typography>
        </Box>
      </Box>
      {onClear && (
        <Tooltip title="Change document">
          <IconButton size="small" onClick={onClear}
            sx={{ color: G.muted, "&:hover": { background: "rgba(0,0,0,0.06)" } }}>
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}

/* ─── The new return dialog (2-step wizard) ──────────────── */
function NewReturnDialog({ open, onClose, onSaved, contacts, returnTypes, returnStatuses, refundModes, currencyList, baseCurrency }) {
  const [step, setStep]             = useState(0); // 0=docType, 1=docSearch, 2=form
  const [docType, setDocType]       = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [saving, setSaving]         = useState(false);
  const [snack, setSnack]           = useState({ open: false, msg: "", severity: "success" });

  const docTypeCfg = DOC_TYPES.find(d => d.key === docType);

  const reset = () => {
    setStep(0);
    setDocType(null);
    setSelectedDoc(null);
    setForm(EMPTY_FORM);
    setSaving(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleDocTypeSelect = (key) => {
    setDocType(key);
  };

  const handleDocSelect = (doc) => {
    setSelectedDoc(doc);
    const cfg = DOC_TYPES.find(d => d.key === docType);
    // Pre-fill form fields from the selected document
    const billRef = cfg.displayRef(doc);
    const customerName = cfg.displayCustomer(doc);
    const amount = cfg.displayAmount(doc);
    const contactId = doc.contact_id || doc.customerId || "";
    setForm(f => ({
      ...f,
      bill_ref: billRef || "",
      customer_name: customerName || "",
      amount: amount || "",
      contact_id: String(contactId),
      _docType: docType,
      _docRef: billRef,
      _docId: doc.id,
    }));
  };

  const stepToForm = () => {
    if (!selectedDoc) return;
    setStep(2);
  };

  const fld = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.bill_ref || !form.customer_name) {
      setSnack({ open: true, msg: "Bill Ref and Customer Name are required.", severity: "error" });
      return;
    }
    setSaving(true);
    try {
      // Strip internal _doc* fields before sending
      const { _docType, _docRef, _docId, ...payload } = form;
      await API.post("/Return", payload);
      setSnack({ open: true, msg: "Return created successfully", severity: "success" });
      setTimeout(() => { handleClose(); onSaved(); }, 800);
    } catch {
      setSnack({ open: true, msg: "Save failed. Please try again.", severity: "error" });
      setSaving(false);
    }
  };

  const STEPS = ["Select Document Type", "Find Reference Document", "Return Details"];

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth
      PaperProps={{ sx: { borderRadius: G.radius, overflow: "hidden" } }}>

      {/* Header */}
      <Box sx={{ background: G.headerBg, px: 3, py: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box sx={{ width: 36, height: 36, borderRadius: "9px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AssignmentReturnIcon sx={{ color: "#fff", fontSize: 20 }} />
          </Box>
          <Box>
            <Typography fontWeight={800} fontSize={16} color="#fff">New Return / Exchange</Typography>
            <Typography fontSize={11.5} color="rgba(255,255,255,0.7)">{STEPS[step]}</Typography>
          </Box>
        </Box>
        <IconButton onClick={handleClose} sx={{ color: "rgba(255,255,255,0.8)", "&:hover": { background: "rgba(255,255,255,0.1)" } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Step indicator */}
      <Box sx={{ px: 3, pt: 2.5, pb: 0 }}>
        <Stepper activeStep={step} sx={{ "& .MuiStepLabel-label": { fontFamily: G.font, fontSize: 12.5 } }}>
          {STEPS.map((label, i) => (
            <Step key={label} completed={step > i}>
              <StepLabel
                StepIconProps={{
                  sx: {
                    color: step > i ? "#16a34a !important" : step === i ? `${G.accent} !important` : undefined,
                  }
                }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        <Divider sx={{ mt: 2 }} />
      </Box>

      <DialogContent sx={{ pt: 2.5, pb: 1, minHeight: 320 }}>

        {/* ── Step 0: Choose doc type ── */}
        {step === 0 && (
          <DocTypeStep selected={docType} onSelect={handleDocTypeSelect} />
        )}

        {/* ── Step 1: Search & select doc ── */}
        {step === 1 && docTypeCfg && (
          <>
            {selectedDoc && (
              <DocPreviewBanner
                docTypeCfg={docTypeCfg}
                doc={selectedDoc}
                onClear={() => setSelectedDoc(null)}
              />
            )}
            <DocSearchStep
              docTypeCfg={docTypeCfg}
              onSelect={handleDocSelect}
              selectedDoc={selectedDoc}
            />
          </>
        )}

        {/* ── Step 2: Return details form ── */}
        {step === 2 && docTypeCfg && selectedDoc && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.2 }}>
            {/* Linked document banner */}
            <DocPreviewBanner docTypeCfg={docTypeCfg} doc={selectedDoc} onClear={null} />

            {/* Read-only source fields */}
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField
                size="small" label="Reference Doc" value={form.bill_ref} fullWidth
                InputProps={{ readOnly: true, sx: { borderRadius: G.radiusSm, background: "#f8fafc" } }}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                size="small" label="Customer Name" value={form.customer_name}
                onChange={fld("customer_name")} fullWidth
                InputProps={{ sx: { borderRadius: G.radiusSm } }}
              />
            </Box>

            {/* Contact override */}
            <FormControl size="small" fullWidth>
              <InputLabel>Contact (override)</InputLabel>
              <Select
                value={form.contact_id ?? ""}
                label="Contact (override)"
                sx={{ borderRadius: "10px", fontSize: 13, background: "#f8fafc" }}
                onChange={e => {
                  const c = contacts.find(x => String(x.id) === String(e.target.value));
                  setForm(p => ({
                    ...p,
                    contact_id: String(e.target.value),
                    customer_name: c ? `${c.first_name || ""} ${c.last_name || ""}`.trim() : p.customer_name,
                  }));
                }}
              >
                <MenuItem value=""><em>— use name from document —</em></MenuItem>
                {contacts.map(c => (
                  <MenuItem key={c.id} value={String(c.id)} sx={{ fontFamily: G.font, fontSize: 13 }}>
                    {`${c.first_name || ""} ${c.last_name || ""}`.trim() || c.email}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Return Type</InputLabel>
                <Select value={form.return_type} label="Return Type" onChange={fld("return_type")}
                  sx={{ borderRadius: G.radiusSm }}>
                  {returnTypes.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={form.status} label="Status" onChange={fld("status")}
                  sx={{ borderRadius: G.radiusSm }}>
                  {returnStatuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <TextField size="small" label="Reason" value={form.reason} onChange={fld("reason")} fullWidth
              InputProps={{ sx: { borderRadius: G.radiusSm } }} />

            <FormControl size="small" fullWidth>
              <InputLabel>Refund Mode</InputLabel>
              <Select value={form.refund_mode} label="Refund Mode" onChange={fld("refund_mode")}
                sx={{ borderRadius: G.radiusSm }}>
                {refundModes.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </Select>
            </FormControl>

            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField size="small" label="Amount (₹)" type="number" value={form.amount}
                onChange={fld("amount")} fullWidth
                InputProps={{ sx: { borderRadius: G.radiusSm }, startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
              <TextField size="small" label="SLA Due" type="datetime-local" value={form.sla_due}
                onChange={fld("sla_due")} fullWidth
                InputLabelProps={{ shrink: true }}
                InputProps={{ sx: { borderRadius: G.radiusSm } }} />
            </Box>

            <CurrencyField
              currency={form.currency || baseCurrency}
              exchangeRate={parseFloat(form.exchange_rate) || 1}
              source={form.currency_source || "DEFAULT"}
              currencies={currencyList}
              baseCurrency={baseCurrency}
              onChange={(code, rate, source) =>
                setForm(f => ({ ...f, currency: code, exchange_rate: rate, currency_source: source }))
              }
            />

            <TextField size="small" label="Agent Notes" value={form.agent_notes}
              onChange={fld("agent_notes")} fullWidth multiline rows={2}
              InputProps={{ sx: { borderRadius: G.radiusSm } }} />
          </Box>
        )}
      </DialogContent>

      {/* Footer navigation */}
      <DialogActions sx={{ px: 3, py: 2.5, gap: 1, borderTop: `1px solid ${G.border}` }}>
        <Button onClick={handleClose} variant="outlined"
          sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 600, color: G.muted, borderColor: G.border, px: 2.5 }}>
          Cancel
        </Button>
        <Box sx={{ flex: 1 }} />

        {/* Back */}
        {step > 0 && (
          <Button onClick={() => setStep(s => s - 1)} variant="outlined"
            sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 600, color: G.accent, borderColor: G.accent, px: 2.5 }}>
            Back
          </Button>
        )}

        {/* Step 0 → 1: must pick doc type */}
        {step === 0 && (
          <Button
            onClick={() => setStep(1)}
            variant="contained"
            disabled={!docType}
            endIcon={<ArrowForwardIcon />}
            sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 700, background: G.accent, px: 3, "&:hover": { background: "#1d4ed8" } }}
          >
            Next
          </Button>
        )}

        {/* Step 1 → 2: must pick a document */}
        {step === 1 && (
          <Button
            onClick={stepToForm}
            variant="contained"
            disabled={!selectedDoc}
            endIcon={<ArrowForwardIcon />}
            sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 700, background: G.accent, px: 3, "&:hover": { background: "#1d4ed8" } }}
          >
            Continue with this document
          </Button>
        )}

        {/* Step 2: save */}
        {step === 2 && (
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={saving}
            sx={{
              borderRadius: "9px", textTransform: "none", fontWeight: 700, px: 3,
              background: saving ? "#94a3b8" : "linear-gradient(135deg,#2563eb,#1d4ed8)",
              boxShadow: saving ? "none" : "0 4px 14px rgba(37,99,235,0.4)",
              "&:hover": { background: "linear-gradient(135deg,#1d4ed8,#1e40af)" },
            }}
          >
            {saving
              ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />Creating…</>
              : "Create Return"
            }
          </Button>
        )}
      </DialogActions>

      <Snackbar open={snack.open} autoHideDuration={3500}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity={snack.severity} sx={{ borderRadius: G.radiusSm, fontWeight: 600 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Dialog>
  );
}

/* ─────────────────── MAIN COMPONENT ─────────────────────── */
export default function ReturnsExchanges() {
  const { currencies: currencyList } = useCurrencyList();
  const baseCurrency = currencyList.find(c => c.isBase)?.code || "INR";
  const RETURN_TYPES    = getDropdownValues("RETURN_TYPE");
  const RETURN_STATUSES = getDropdownValues("RETURN_STATUS");
  const REFUND_MODES    = getDropdownValues("REFUND_MODE");

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("All");
  const [search, setSearch]   = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  // Edit dialog (existing records — no wizard needed)
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editSaving, setEditSaving] = useState(false);

  const [snack, setSnack]     = useState({ open: false, msg: "", severity: "success" });
  const [confirm, setConfirm] = useState({ open: false, type: null, payload: null });

  const [contacts, setContacts] = useState([]);
  useEffect(() => {
    API.get("/Contact").then(({ data }) => setContacts(data || [])).catch(() => {});
  }, []);

  const load = () => {
    setLoading(true);
    API.get("/Return")
      .then(({ data }) => setRecords(data || []))
      .catch(() => toast("Failed to load returns", "error"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toast = (msg, severity = "success") => setSnack({ open: true, msg, severity });

  /* Edit existing */
  const handleOpenEdit = (rec) => {
    setEditId(rec.id);
    setEditForm({ ...rec });
    setEditOpen(true);
  };

  const handleEditSave = async () => {
    setEditSaving(true);
    try {
      await API.put(`/Return/${editId}`, editForm);
      toast("Return updated successfully");
      setEditOpen(false);
      load();
    } catch {
      toast("Save failed. Please try again.", "error");
    } finally {
      setEditSaving(false);
    }
  };

  const efld = (k) => (e) => setEditForm(p => ({ ...p, [k]: e.target.value }));

  /* Delete */
  const handleDelete = (id) => setConfirm({ open: true, type: "delete", payload: id });
  const executeDelete = async () => {
    const id = confirm.payload;
    setConfirm({ open: false, type: null, payload: null });
    try {
      await API.delete(`/Return/${id}`);
      toast("Return deleted");
      load();
    } catch {
      toast("Delete failed", "error");
    }
  };

  /* Quick status */
  const handleQuickStatus = (id, status) =>
    setConfirm({ open: true, type: "status", payload: { id, status } });
  const executeStatus = async () => {
    const { id, status } = confirm.payload;
    setConfirm({ open: false, type: null, payload: null });
    try {
      await API.put(`/Return/${id}`, { status });
      toast(`Return marked as ${status}`);
      load();
    } catch {
      toast("Update failed", "error");
    }
  };

  const handleConfirm = () => {
    if (confirm.type === "delete") executeDelete();
    if (confirm.type === "status") executeStatus();
  };

  /* ── Derived ── */
  const totalValue = records.reduce((a, b) => {
    const amt  = Number(b.amount) || 0;
    const rate = parseFloat(b.exchange_rate || 1) || 1;
    return a + (b.currency && b.currency !== baseCurrency ? amt * rate : amt);
  }, 0);
  const counts = {
    total:     records.length,
    open:      records.filter(r => r.status === "Open").length,
    approved:  records.filter(r => r.status === "Approved").length,
    completed: records.filter(r => r.status === "Completed").length,
    value:     `${baseCurrency} ${totalValue.toLocaleString()}`,
  };
  const completionRate = counts.total ? Math.round((counts.completed / counts.total) * 100) : 0;

  const filtered = records
    .filter(r => filter === "All" || r.status === filter)
    .filter(r =>
      !search ||
      r.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.return_ref?.toLowerCase().includes(search.toLowerCase()) ||
      r.bill_ref?.toLowerCase().includes(search.toLowerCase())
    );

  const CONFIRM_CFG = {
    delete: { title: "Delete Return",  message: "This return record will be permanently removed. This cannot be undone.", confirmLabel: "Delete",  confirmColor: "#dc2626" },
    status: { title: "Update Status",  message: `Mark this return as "${confirm.payload?.status}"?`,                      confirmLabel: "Confirm", confirmColor: "#7c3aed" },
  };
  const cfg = confirm.type ? CONFIRM_CFG[confirm.type] : {};

  /* ─────────────────── RENDER ─────────────────────────── */
  return (
    <Box sx={{ minHeight: "100vh", background: G.bg, fontFamily: G.font }}>

      {/* ── Header ─────────────────────────────────────── */}
      <Box sx={{ background: G.headerBg, px: { xs: 2, md: 4 }, py: 3 }}>
        <Box sx={{ maxWidth: 1300, mx: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ width: 44, height: 44, borderRadius: "10px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <AssignmentReturnIcon sx={{ color: "#fff", fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={800} color="#fff" letterSpacing="-0.3px" sx={{ fontFamily: G.font }}>
                Returns &amp; Exchanges
              </Typography>
              <Typography fontSize={13} color="rgba(255,255,255,0.7)" fontWeight={400}>
                Raise returns against invoices, POS bills or sales orders
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setNewOpen(true)}
            sx={{
              background: "#fff", color: G.accent, fontWeight: 700, borderRadius: "10px",
              px: 2.5, py: 1, textTransform: "none", fontSize: 14, boxShadow: "none",
              "&:hover": { background: "#f0f4ff", boxShadow: "none" },
            }}
          >
            New Return
          </Button>
        </Box>
      </Box>

      {/* ── Body ───────────────────────────────────────── */}
      <Box sx={{ maxWidth: 1300, mx: "auto", px: { xs: 2, md: 4 }, py: 3 }}>

        {/* KPI */}
        <Grid container spacing={2} mb={3}>
          {KPI_CARDS.map(({ key, label, icon: Icon, bg, iconBg }) => (
            <Grid item xs={6} sm={4} md key={key}>
              <Paper elevation={0} sx={{
                background: bg, borderRadius: G.radius, p: 2.5,
                display: "flex", alignItems: "center", gap: 2,
                boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                transition: "transform 0.2s", "&:hover": { transform: "translateY(-2px)" }
              }}>
                <Box sx={{ width: 48, height: 48, borderRadius: "12px", background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon sx={{ color: "#fff", fontSize: 26 }} />
                </Box>
                <Box>
                  <Typography fontSize={28} fontWeight={800} color="#fff" lineHeight={1}>{counts[key]}</Typography>
                  <Typography fontSize={12} color="rgba(255,255,255,0.8)" fontWeight={500} mt={0.3}>{label}</Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Completion rate */}
        <Paper elevation={0} sx={{ borderRadius: G.radius, p: 2.5, mb: 2.5, border: `1px solid ${G.border}`, background: G.surface }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
            <Typography fontWeight={700} fontSize={13.5} color={G.text}>Completion Rate</Typography>
            <Typography fontWeight={700} fontSize={13.5} color="#16a34a">{completionRate}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate" value={completionRate}
            sx={{ borderRadius: 4, height: 8, background: "#e2e8f0", "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#2563eb,#7c3aed)", borderRadius: 4 } }}
          />
          <Typography fontSize={11.5} color={G.muted} mt={0.8}>{counts.completed} of {counts.total} returns completed</Typography>
        </Paper>

        {/* Table */}
        <Paper elevation={0} sx={{ border: `1px solid ${G.border}`, borderRadius: G.radius, background: G.surface, overflow: "hidden" }}>
          <Box sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "space-between", alignItems: "center" }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {FILTERS.map(fl => (
                <Box key={fl} onClick={() => setFilter(fl)} sx={{
                  px: 2, py: 0.6, borderRadius: "8px", cursor: "pointer", fontSize: 13, fontWeight: 600,
                  background: filter === fl ? G.accent : "transparent",
                  color: filter === fl ? "#fff" : G.muted,
                  border: `1.5px solid ${filter === fl ? G.accent : G.border}`,
                  transition: "all 0.15s",
                  "&:hover": { background: filter === fl ? G.accent : "#f0f4ff" },
                }}>{fl}</Box>
              ))}
            </Box>
            <TextField
              size="small"
              placeholder="Search returns, customers, refs…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: G.muted }} /></InputAdornment>,
                sx: { borderRadius: "10px", fontSize: 13, background: "#f8fafc" },
              }}
              sx={{ width: 280, "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
            />
          </Box>

          {loading ? (
            <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress sx={{ color: G.accent }} /></Box>
          ) : filtered.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <AssignmentReturnIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1.5 }} />
              <Typography color={G.muted} fontWeight={600}>No returns found</Typography>
              <Typography fontSize={13} color="#94a3b8">Try a different filter or raise a new return</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: "#f8fafc" }}>
                    {["Return Ref", "Source Doc", "Customer", "Type", "Reason", "Refund Mode", "Amount", "SLA Due", "Status", "Actions"].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: G.muted, textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, borderBottom: `1.5px solid ${G.border}` }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((row) => {
                    const slaPassed = row.sla_due && new Date(row.sla_due) < new Date() && row.status === "Open";
                    // Try to infer doc type from source fields
                    const docTypeKey = row.bill_ref
                      ? (row.bill_ref.startsWith("INV") ? "invoice"
                        : row.bill_ref.startsWith("BILL") ? "pos"
                        : row.bill_ref.startsWith("DEAL") ? "order"
                        : null)
                      : null;
                    return (
                      <TableRow key={row.id} hover sx={{ "&:hover": { background: "#f8fafc" }, transition: "background 0.1s" }}>
                        <TableCell sx={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: G.accent }}>{row.return_ref || row.sequenceNo}</TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3 }}>
                            {docTypeKey && <DocTypeBadge docType={docTypeKey} />}
                            <Typography fontFamily="monospace" fontSize={11.5} color={G.muted}>{row.bill_ref || <span style={{ color: "#94a3b8" }}>—</span>}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 13, color: G.text }}>{row.customer_name}</TableCell>
                        <TableCell><TypeBadge type={row.return_type} /></TableCell>
                        <TableCell sx={{ fontSize: 12, color: G.muted, maxWidth: 130 }}>
                          <Tooltip title={row.reason || ""} placement="top">
                            <Box sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 120 }}>{row.reason || <span style={{ color: "#94a3b8" }}>—</span>}</Box>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 600, background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" }}>
                            {row.refund_mode}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 13, color: G.text }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <span>{row.currency || "INR"}</span>
                            <span>{Number(row.amount || 0).toLocaleString()}</span>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={12} color={slaPassed ? "#dc2626" : G.text} fontWeight={slaPassed ? 700 : 400}>
                            {row.sla_due ? row.sla_due.substring(0, 10) : <span style={{ color: "#94a3b8" }}>—</span>}
                          </Typography>
                        </TableCell>
                        <TableCell><StatusChip label={row.status} /></TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                            {row.status === "Open" && (<>
                              <Tooltip title="Approve">
                                <IconButton size="small" onClick={() => handleQuickStatus(row.id, "Approved")}
                                  sx={{ color: "#16a34a", "&:hover": { background: "#dcfce7" } }}>
                                  <CheckCircleIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Reject">
                                <IconButton size="small" onClick={() => handleQuickStatus(row.id, "Rejected")}
                                  sx={{ color: "#dc2626", "&:hover": { background: "#fee2e2" } }}>
                                  <CancelIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>
                            </>)}
                            <AuditWhoButton iconSize={16} style={{ width: 30, height: 30 }} onClick={() => setWhoModalRecord(row)} />
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => handleOpenEdit(row)}
                                sx={{ color: G.accent, "&:hover": { background: "#dbeafe" } }}>
                                <EditIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton size="small" onClick={() => handleDelete(row.id)}
                                sx={{ color: "#dc2626", "&:hover": { background: "#fee2e2" } }}>
                                <DeleteIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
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
      </Box>

      {/* ── New Return wizard ─────────────────────────── */}
      <NewReturnDialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onSaved={load}
        contacts={contacts}
        returnTypes={RETURN_TYPES}
        returnStatuses={RETURN_STATUSES}
        refundModes={REFUND_MODES}
        currencyList={currencyList}
        baseCurrency={baseCurrency}
      />

      {/* ── Edit dialog (existing records) ───────────── */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: G.radius, overflow: "hidden" } }}>
        <Box sx={{ background: G.headerBg, px: 3, py: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: "9px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <EditIcon sx={{ color: "#fff", fontSize: 20 }} />
            </Box>
            <Box>
              <Typography fontWeight={800} fontSize={16} color="#fff">Edit Return</Typography>
              <Typography fontSize={11.5} color="rgba(255,255,255,0.7)">Update return details below</Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setEditOpen(false)} sx={{ color: "rgba(255,255,255,0.8)" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ pt: 3, pb: 1, display: "flex", flexDirection: "column", gap: 2.2 }}>
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField size="small" label="Reference Doc" value={editForm.bill_ref || ""} fullWidth
              InputProps={{ readOnly: true, sx: { borderRadius: G.radiusSm, background: "#f8fafc" } }}
              InputLabelProps={{ shrink: true }} />
            <TextField size="small" label="Customer Name" value={editForm.customer_name || ""}
              onChange={efld("customer_name")} fullWidth
              InputProps={{ sx: { borderRadius: G.radiusSm } }} />
          </Box>
          <Box sx={{ display: "flex", gap: 2 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Return Type</InputLabel>
              <Select value={editForm.return_type || ""} label="Return Type" onChange={efld("return_type")} sx={{ borderRadius: G.radiusSm }}>
                {RETURN_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={editForm.status || ""} label="Status" onChange={efld("status")} sx={{ borderRadius: G.radiusSm }}>
                {RETURN_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <TextField size="small" label="Reason" value={editForm.reason || ""} onChange={efld("reason")} fullWidth
            InputProps={{ sx: { borderRadius: G.radiusSm } }} />
          <FormControl size="small" fullWidth>
            <InputLabel>Refund Mode</InputLabel>
            <Select value={editForm.refund_mode || ""} label="Refund Mode" onChange={efld("refund_mode")} sx={{ borderRadius: G.radiusSm }}>
              {REFUND_MODES.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </Select>
          </FormControl>
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField size="small" label="Amount (₹)" type="number" value={editForm.amount || ""}
              onChange={efld("amount")} fullWidth
              InputProps={{ sx: { borderRadius: G.radiusSm }, startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
            <TextField size="small" label="SLA Due" type="datetime-local" value={editForm.sla_due || ""}
              onChange={efld("sla_due")} fullWidth
              InputLabelProps={{ shrink: true }} InputProps={{ sx: { borderRadius: G.radiusSm } }} />
          </Box>
          <CurrencyField
            currency={editForm.currency || baseCurrency}
            exchangeRate={parseFloat(editForm.exchange_rate) || 1}
            source={editForm.currency_source || "DEFAULT"}
            currencies={currencyList}
            baseCurrency={baseCurrency}
            onChange={(code, rate, source) => setEditForm(f => ({ ...f, currency: code, exchange_rate: rate, currency_source: source }))}
          />
          <TextField size="small" label="Agent Notes" value={editForm.agent_notes || ""} onChange={efld("agent_notes")} fullWidth multiline rows={2}
            InputProps={{ sx: { borderRadius: G.radiusSm } }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2.5, gap: 1 }}>
          <Button onClick={() => setEditOpen(false)} variant="outlined"
            sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 600, color: G.muted, borderColor: G.border, px: 2.5 }}>
            Cancel
          </Button>
          <Button onClick={handleEditSave} variant="contained" disabled={editSaving}
            sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 700, background: G.accent, px: 3, "&:hover": { background: "#1d4ed8" } }}>
            {editSaving ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />Saving…</> : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Confirm ───────────────────────────────────── */}
      <ConfirmDialog
        open={confirm.open}
        title={cfg.title || ""}
        message={cfg.message || ""}
        confirmLabel={cfg.confirmLabel}
        confirmColor={cfg.confirmColor}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm({ open: false, type: null, payload: null })}
      />

      {/* ── Snackbar ──────────────────────────────────── */}
      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
      <Snackbar open={snack.open} autoHideDuration={3500}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))}
          sx={{ borderRadius: G.radiusSm, fontWeight: 600 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}