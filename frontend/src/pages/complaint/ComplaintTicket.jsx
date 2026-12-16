import React, { useState, useEffect, useRef } from "react";
import {
  Box, Typography, Paper, Button, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Select, FormControl, InputLabel,
  IconButton, Snackbar, Alert, LinearProgress, CircularProgress,
  InputAdornment, Tooltip, Divider, ToggleButtonGroup, ToggleButton,
  List, ListItem, ListItemText, ListItemButton, Collapse
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SearchIcon from "@mui/icons-material/Search";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import PendingIcon from "@mui/icons-material/Pending";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import CloseIcon from "@mui/icons-material/Close";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ArticleIcon from "@mui/icons-material/Article";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LinkIcon from "@mui/icons-material/Link";
import API from "../../api/api";
import { getDropdownValues } from "../../data/dropdownService";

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
};

const KPI_CARDS = [
  { key: "total",     label: "Total Tickets",  icon: ConfirmationNumberIcon, bg: "linear-gradient(135deg,#1e3a8a,#2563eb)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "open",      label: "Open",           icon: PendingIcon,            bg: "linear-gradient(135deg,#92400e,#d97706)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "assigned",  label: "Assigned",       icon: AssignmentIndIcon,      bg: "linear-gradient(135deg,#065f46,#059669)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "escalated", label: "Escalated",      icon: ErrorOutlineIcon,       bg: "linear-gradient(135deg,#7f1d1d,#dc2626)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "resolved",  label: "Resolved",       icon: TaskAltIcon,            bg: "linear-gradient(135deg,#4c1d95,#7c3aed)", iconBg: "rgba(255,255,255,0.15)" },
];

const STATUS_COLORS = {
  Open:      { bg: "#fef3c7", color: "#92400e", border: "#fde68a" },
  Assigned:  { bg: "#dbeafe", color: "#1e40af", border: "#bfdbfe" },
  Escalated: { bg: "#fee2e2", color: "#991b1b", border: "#fecaca" },
  Resolved:  { bg: "#d1fae5", color: "#065f46", border: "#a7f3d0" },
  Closed:    { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" },
};
const PRIORITY_CFG = {
  High:   { color: "#dc2626", bg: "#fee2e2" },
  Medium: { color: "#d97706", bg: "#fef3c7" },
  Low:    { color: "#16a34a", bg: "#dcfce7" },
};

const EMPTY_FORM = {
  ticket_ref: "", customer_name: "", contact_id: "", issue_summary: "",
  category: "Billing", status: "Open", priority: "Medium",
  sla_hours: "48h", sla_due: "", assigned_agent: "", return_ref: "",
  resolution_notes: "",
  // New ref doc fields
  ref_doc_type: "",   // "Invoice" | "SalesOrder"
  ref_doc_id: "",     // the linked record id
  ref_doc_number: "", // display label (invoice number / SO subject)
};

const FILTERS = ["All", "Open", "Assigned", "Escalated", "Resolved", "Closed"];

/* ─── Reusable StatusChip ────────────────────────────────── */
const StatusChip = ({ label }) => {
  const cfg = STATUS_COLORS[label] || STATUS_COLORS.Closed;
  return (
    <Box component="span" sx={{
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
      letterSpacing: "0.03em", background: cfg.bg, color: cfg.color,
      border: `1px solid ${cfg.border}`, display: "inline-block",
      fontFamily: "'DM Sans', sans-serif",
    }}>{label}</Box>
  );
};

/* ─── Ref Doc Badge ──────────────────────────────────────── */
const RefDocBadge = ({ type, number }) => {
  if (!type || !number) return <span style={{ color: "#94a3b8" }}>—</span>;
  const isInvoice = type === "Invoice";
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5,
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
      background: isInvoice ? "#fef3c7" : "#ede9fe",
      color: isInvoice ? "#92400e" : "#5b21b6",
      border: `1px solid ${isInvoice ? "#fde68a" : "#ddd6fe"}`,
    }}>
      {isInvoice ? <ReceiptLongIcon sx={{ fontSize: 12 }} /> : <ShoppingCartIcon sx={{ fontSize: 12 }} />}
      {number}
    </Box>
  );
};

/* ─── Confirmation Dialog ────────────────────────────────── */
function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = "Confirm", confirmColor = "#dc2626" }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: G.radius, overflow: "visible" } }}>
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

/* ─── Ref Doc Selector Step (Step 1 of 2) ───────────────── */
function RefDocSelector({ onSelect, onSkip }) {
  const [docType, setDocType] = useState("Invoice"); // "Invoice" | "SalesOrder"
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const debounceRef = useRef(null);

  const doSearch = async (q, type) => {
    if (!q.trim()) { setResults([]); return; }
    setSearching(true);
    try {
      const endpoint = type === "Invoice" ? "/Invoice" : "/SalesOrder";
      const { data } = await API.get(endpoint);
      // client-side filter on number/subject/customer
      const lower = q.toLowerCase();
      const filtered = (data || []).filter(item => {
        if (type === "Invoice") {
          return (
            item.invoiceNumber?.toLowerCase().includes(lower) ||
            item.description?.toLowerCase().includes(lower) ||
            String(item.customerId || "").includes(lower)
          );
        } else {
          return (
            item.subject?.toLowerCase().includes(lower) ||
            item.contactName?.toLowerCase().includes(lower) ||
            item.companyName?.toLowerCase().includes(lower)
          );
        }
      });
      setResults(filtered.slice(0, 10));
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    setSelected(null);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(q, docType), 350);
  };

  const handleTypeChange = (_, val) => {
    if (!val) return;
    setDocType(val);
    setSearchQuery("");
    setResults([]);
    setSelected(null);
  };

  const handleSelect = (item) => {
    setSelected(item);
    const number = docType === "Invoice" ? item.invoiceNumber : (item.subject || `SO-${item.id}`);
    setSearchQuery(number);
    setResults([]);
  };

  const handleConfirmSelect = () => {
    if (!selected) return;
    const number = docType === "Invoice" ? selected.invoiceNumber : (selected.subject || `SO-${selected.id}`);
    const customerName = docType === "Invoice"
      ? (selected.customerName || `Customer #${selected.customerId}`)
      : (selected.contactName || selected.companyName || "");
    onSelect({
      ref_doc_type: docType,
      ref_doc_id: String(selected.id),
      ref_doc_number: number,
      customer_name: customerName,
    });
  };

  const getItemLabel = (item) => {
    if (docType === "Invoice") {
      return {
        primary: item.invoiceNumber || `INV-${item.id}`,
        secondary: `Customer #${item.customerId}  •  ${item.status || ""}  •  ${item.totalAmount ? "₹" + item.totalAmount : ""}`,
      };
    }
    return {
      primary: item.subject || `SO-${item.id}`,
      secondary: `${item.contactName || item.companyName || ""}  •  ${item.status || ""}  •  ${item.grandTotal ? "₹" + item.grandTotal : ""}`,
    };
  };

  return (
    <Box>
      {/* Step header */}
      <Box sx={{
        background: "linear-gradient(135deg,#1e3a8a,#2563eb)", borderRadius: "12px 12px 0 0",
        px: 3, py: 2.5, display: "flex", alignItems: "center", gap: 1.5
      }}>
        <Box sx={{ width: 36, height: 36, borderRadius: "9px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LinkIcon sx={{ color: "#fff", fontSize: 20 }} />
        </Box>
        <Box>
          <Typography fontWeight={800} fontSize={15} color="#fff">Step 1 of 2 — Link Reference Document</Typography>
          <Typography fontSize={12} color="rgba(255,255,255,0.7)">Search and select the order or invoice this ticket is about</Typography>
        </Box>
      </Box>

      <Box sx={{ px: 3, pt: 3, pb: 1 }}>
        {/* Doc Type Toggle */}
        <Typography fontSize={12} fontWeight={700} color={G.muted} mb={1} textTransform="uppercase" letterSpacing="0.05em">
          Reference Document Type
        </Typography>
        <ToggleButtonGroup
          value={docType} exclusive onChange={handleTypeChange}
          sx={{ mb: 2.5, "& .MuiToggleButton-root": {
            textTransform: "none", fontWeight: 600, fontSize: 13, px: 2.5, py: 0.9,
            borderRadius: "8px !important", border: `1.5px solid ${G.border} !important`,
            mr: 1, color: G.muted,
            "&.Mui-selected": { background: G.accent, color: "#fff", borderColor: `${G.accent} !important` },
          }}}
        >
          <ToggleButton value="Invoice">
            <ReceiptLongIcon sx={{ fontSize: 16, mr: 0.8 }} /> Invoice
          </ToggleButton>
          <ToggleButton value="SalesOrder">
            <ShoppingCartIcon sx={{ fontSize: 16, mr: 0.8 }} /> Sales Order
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Search field */}
        <Typography fontSize={12} fontWeight={700} color={G.muted} mb={1} textTransform="uppercase" letterSpacing="0.05em">
          Search {docType === "Invoice" ? "Invoice" : "Sales Order"}
        </Typography>
        <Box sx={{ position: "relative" }}>
          <TextField
            size="small" fullWidth autoFocus
            placeholder={docType === "Invoice"
              ? "Type invoice number, description…"
              : "Type SO subject, contact name, company…"
            }
            value={searchQuery}
            onChange={handleSearch}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  {searching
                    ? <CircularProgress size={15} sx={{ color: G.accent }} />
                    : <SearchIcon sx={{ fontSize: 18, color: G.muted }} />
                  }
                </InputAdornment>
              ),
              endAdornment: searchQuery && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => { setSearchQuery(""); setResults([]); setSelected(null); }}>
                    <CloseIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ),
              sx: { borderRadius: "10px", fontSize: 13 },
            }}
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
          />

          {/* Dropdown results */}
          {results.length > 0 && (
            <Paper elevation={8} sx={{
              position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 1300,
              borderRadius: "10px", border: `1px solid ${G.border}`, maxHeight: 240, overflow: "auto",
            }}>
              <List dense disablePadding>
                {results.map((item, i) => {
                  const { primary, secondary } = getItemLabel(item);
                  return (
                    <ListItemButton key={item.id}
                      onClick={() => handleSelect(item)}
                      sx={{
                        px: 2, py: 1.2,
                        borderBottom: i < results.length - 1 ? `1px solid ${G.border}` : "none",
                        "&:hover": { background: "#f0f4ff" },
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box sx={{ width: 30, height: 30, borderRadius: "7px", background: docType === "Invoice" ? "#fef3c7" : "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {docType === "Invoice"
                            ? <ReceiptLongIcon sx={{ fontSize: 15, color: "#92400e" }} />
                            : <ShoppingCartIcon sx={{ fontSize: 15, color: "#5b21b6" }} />
                          }
                        </Box>
                        <Box>
                          <Typography fontSize={13} fontWeight={700} color={G.text}>{primary}</Typography>
                          <Typography fontSize={11.5} color={G.muted}>{secondary}</Typography>
                        </Box>
                      </Box>
                    </ListItemButton>
                  );
                })}
              </List>
            </Paper>
          )}
        </Box>

        {/* Selected doc preview */}
        {selected && (
          <Box sx={{
            mt: 2, p: 2, borderRadius: "10px", border: `1.5px solid ${G.accent}`,
            background: "#f0f4ff", display: "flex", alignItems: "center", gap: 1.5
          }}>
            <Box sx={{ width: 36, height: 36, borderRadius: "9px", background: G.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <CheckCircleIcon sx={{ color: "#fff", fontSize: 20 }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography fontSize={13} fontWeight={700} color={G.text}>
                {docType === "Invoice" ? selected.invoiceNumber : (selected.subject || `SO-${selected.id}`)}
              </Typography>
              <Typography fontSize={11.5} color={G.muted}>
                {docType === "Invoice"
                  ? `Customer #${selected.customerId} • ${selected.status}`
                  : `${selected.contactName || selected.companyName || ""} • ${selected.status || ""}`
                }
              </Typography>
            </Box>
            <Chip label="Selected" size="small" sx={{ background: "#dbeafe", color: G.accent, fontWeight: 700, fontSize: 11 }} />
          </Box>
        )}
      </Box>

      {/* Actions */}
      <Box sx={{ px: 3, py: 2.5, display: "flex", gap: 1.5, justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${G.border}`, mt: 1 }}>
        <Button
          onClick={onSkip}
          variant="text"
          sx={{ textTransform: "none", fontWeight: 600, color: G.muted, fontSize: 13 }}
        >
          Skip — No Reference Doc
        </Button>
        <Button
          onClick={handleConfirmSelect}
          disabled={!selected}
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          sx={{
            background: G.accent, borderRadius: "10px", textTransform: "none",
            fontWeight: 700, px: 3, "&:hover": { background: "#1d4ed8" },
            "&:disabled": { background: "#cbd5e1", color: "#fff" },
          }}
        >
          Continue to Ticket
        </Button>
      </Box>
    </Box>
  );
}

/* ─── Main Component ─────────────────────────────────────── */
export default function ComplaintTicket() {
  const CATEGORIES           = getDropdownValues("COMPLAINT_CATEGORY");
  const COMPLAINT_PRIORITIES = getDropdownValues("COMPLAINT_PRIORITY");
  const COMPLAINT_STATUSES   = getDropdownValues("COMPLAINT_STATUS");

  const [records, setRecords]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState("All");
  const [search, setSearch]       = useState("");
  const [open, setOpen]           = useState(false);
  const [step, setStep]           = useState(1);  // 1 = ref doc selector, 2 = ticket form
  const [editId, setEditId]       = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [snack, setSnack]         = useState({ open: false, msg: "", severity: "success" });
  const [confirm, setConfirm]     = useState({ open: false, type: null, payload: null });
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  const [contacts, setContacts] = useState([]);
  useEffect(() => {
    API.get("/Contact").then(({ data }) => setContacts(data || [])).catch(() => {});
  }, []);

  const load = () => {
    setLoading(true);
    API.get("/ComplaintTicket")
      .then(({ data }) => setRecords(data || []))
      .catch(() => toast("Failed to load tickets", "error"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toast = (msg, severity = "success") => setSnack({ open: true, msg, severity });

  /* ── Open form ── */
  const handleOpenForm = (rec = null) => {
    setEditId(rec ? rec.id : null);
    if (rec) {
      setForm({ ...rec });
      setStep(2); // edit goes straight to form
    } else {
      setForm(EMPTY_FORM);
      setStep(1); // new ticket starts at ref doc step
    }
    setOpen(true);
  };

  /* ── Ref doc step completed ── */
  const handleRefDocSelected = (refData) => {
    setForm(prev => ({
      ...prev,
      ref_doc_type: refData.ref_doc_type,
      ref_doc_id: refData.ref_doc_id,
      ref_doc_number: refData.ref_doc_number,
      customer_name: refData.customer_name || prev.customer_name,
    }));
    setStep(2);
  };

  const handleRefDocSkip = () => {
    setForm(prev => ({ ...prev, ref_doc_type: "", ref_doc_id: "", ref_doc_number: "" }));
    setStep(2);
  };

  /* ── Save ── */
  const handleSave = () => setConfirm({
    open: true, type: "save",
    payload: null,
  });

  const executeSave = async () => {
    setConfirm({ open: false, type: null, payload: null });
    try {
      if (editId) {
        await API.put(`/ComplaintTicket/${editId}`, form);
        toast("Ticket updated successfully");
      } else {
        await API.post("/ComplaintTicket", form);
        toast("Ticket created successfully");
      }
      setOpen(false);
      load();
    } catch {
      toast("Save failed. Please try again.", "error");
    }
  };

  /* ── Delete ── */
  const handleDelete = (id) => setConfirm({ open: true, type: "delete", payload: id });
  const executeDelete = async () => {
    const id = confirm.payload;
    setConfirm({ open: false, type: null, payload: null });
    try {
      await API.delete(`/ComplaintTicket/${id}`);
      toast("Ticket deleted");
      load();
    } catch {
      toast("Delete failed", "error");
    }
  };

  /* ── Quick status ── */
  const handleQuickStatus = (id, status) => setConfirm({ open: true, type: "status", payload: { id, status } });
  const executeStatus = async () => {
    const { id, status } = confirm.payload;
    setConfirm({ open: false, type: null, payload: null });
    try {
      await API.put(`/ComplaintTicket/${id}`, { status });
      toast(`Ticket marked as ${status}`);
      load();
    } catch {
      toast("Update failed", "error");
    }
  };

  /* ── Confirm dispatcher ── */
  const handleConfirm = () => {
    if (confirm.type === "delete")  executeDelete();
    if (confirm.type === "save")    executeSave();
    if (confirm.type === "status")  executeStatus();
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  /* ── Derived data ── */
  const counts = {
    total:     records.length,
    open:      records.filter(t => t.status === "Open").length,
    assigned:  records.filter(t => t.status === "Assigned").length,
    escalated: records.filter(t => t.status === "Escalated").length,
    resolved:  records.filter(t => t.status === "Resolved" || t.status === "Closed").length,
  };
  const slaRate = counts.total ? Math.round((counts.resolved / counts.total) * 100) : 0;

  const filtered = records
    .filter(t => filter === "All" || t.status === filter)
    .filter(t =>
      !search ||
      t.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      t.ticket_ref?.toLowerCase().includes(search.toLowerCase()) ||
      t.issue_summary?.toLowerCase().includes(search.toLowerCase()) ||
      t.ref_doc_number?.toLowerCase().includes(search.toLowerCase())
    );

  /* ── Confirm dialog config ── */
  const CONFIRM_CFG = {
    delete: { title: "Delete Ticket", message: "This ticket will be permanently removed. This action cannot be undone.", confirmLabel: "Delete", confirmColor: "#dc2626" },
    save:   { title: editId ? "Update Ticket" : "Create Ticket", message: editId ? "Save changes to this ticket?" : "Are you sure you want to create this new complaint ticket?", confirmLabel: editId ? "Save" : "Create", confirmColor: "#2563eb" },
    status: { title: "Update Status", message: `Mark this ticket as "${confirm.payload?.status}"?`, confirmLabel: "Confirm", confirmColor: "#7c3aed" },
  };
  const cfg = confirm.type ? CONFIRM_CFG[confirm.type] : {};

  /* ─────────────────── RENDER ─────────────────────────── */
  return (
    <Box sx={{ minHeight: "100vh", background: G.bg, fontFamily: "'DM Sans', 'Inter', sans-serif" }}>

      {/* ── Header Banner ─────────────────────────── */}
      <Box sx={{ background: G.headerBg, px: { xs: 2, md: 4 }, py: 3 }}>
        <Box sx={{ maxWidth: 1200, mx: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ width: 44, height: 44, borderRadius: "10px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <SupportAgentIcon sx={{ color: "#fff", fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={800} color="#fff" letterSpacing="-0.3px" sx={{ fontFamily: "'DM Sans', sans-serif" }}>
                Complaint &amp; Service Tickets
              </Typography>
              <Typography fontSize={13} color="rgba(255,255,255,0.7)" fontWeight={400}>
                Track and resolve customer issues with SLA management
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenForm()}
            sx={{
              background: "#fff", color: G.accent, fontWeight: 700, borderRadius: "10px",
              px: 2.5, py: 1, textTransform: "none", fontSize: 14, boxShadow: "none",
              "&:hover": { background: "#f0f4ff", boxShadow: "none" },
            }}
          >
            Add Ticket
          </Button>
        </Box>
      </Box>

      {/* ── Main Content ─────────────────────────────── */}
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 4 }, py: 3 }}>

        {/* KPI Cards */}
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

        {/* Resolution Rate */}
        <Paper elevation={0} sx={{ borderRadius: G.radius, p: 2.5, mb: 2.5, border: `1px solid ${G.border}`, background: G.surface }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
            <Typography fontWeight={700} fontSize={13.5} color={G.text}>Resolution Rate</Typography>
            <Typography fontWeight={700} fontSize={13.5} color="#16a34a">{slaRate}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate" value={slaRate}
            sx={{ borderRadius: 4, height: 8, background: "#e2e8f0", "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#2563eb,#7c3aed)", borderRadius: 4 } }}
          />
          <Typography fontSize={11.5} color={G.muted} mt={0.8}>{counts.resolved} of {counts.total} tickets resolved or closed</Typography>
        </Paper>

        {/* Filters + Search */}
        <Paper elevation={0} sx={{ border: `1px solid ${G.border}`, borderRadius: G.radius, background: G.surface, mb: 0, overflow: "hidden" }}>
          <Box sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "space-between", alignItems: "center" }}>
            {/* Filter pills */}
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {FILTERS.map(fl => (
                <Box
                  key={fl}
                  onClick={() => setFilter(fl)}
                  sx={{
                    px: 2, py: 0.6, borderRadius: "8px", cursor: "pointer", fontSize: 13, fontWeight: 600,
                    background: filter === fl ? G.accent : "transparent",
                    color: filter === fl ? "#fff" : G.muted,
                    border: `1.5px solid ${filter === fl ? G.accent : G.border}`,
                    transition: "all 0.15s",
                    "&:hover": { background: filter === fl ? G.accent : "#f0f4ff" },
                  }}
                >
                  {fl}
                </Box>
              ))}
            </Box>
            {/* Search */}
            <TextField
              size="small"
              placeholder="Search tickets, customers, ref docs…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: G.muted }} /></InputAdornment>,
                sx: { borderRadius: "10px", fontSize: 13, background: "#f8fafc" },
              }}
              sx={{ width: 280, "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
            />
          </Box>

          {/* Table */}
          {loading ? (
            <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress sx={{ color: G.accent }} /></Box>
          ) : filtered.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <SupportAgentIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1.5 }} />
              <Typography color={G.muted} fontWeight={600}>No tickets found</Typography>
              <Typography fontSize={13} color="#94a3b8">Try a different filter or create a new ticket</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: "#f8fafc" }}>
                    {["Ticket Ref", "Customer", "Ref Document", "Issue Summary", "Category", "Priority", "Agent", "SLA Due", "Status", "Actions"].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: G.muted, textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, borderBottom: `1.5px solid ${G.border}` }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((row) => {
                    const slaPassed = row.sla_due && new Date(row.sla_due) < new Date() && row.status === "Open";
                    const pri = PRIORITY_CFG[row.priority] || { color: "#64748b", bg: "#f1f5f9" };
                    return (
                      <TableRow key={row.id} hover sx={{ "&:hover": { background: "#f8fafc" }, transition: "background 0.1s" }}>
                        <TableCell sx={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: G.accent }}>{row.ticket_ref}</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 13, color: G.text }}>{row.customer_name}</TableCell>
                        <TableCell>
                          <RefDocBadge type={row.ref_doc_type} number={row.ref_doc_number} />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12.5, color: G.muted, maxWidth: 160 }}>
                          <Tooltip title={row.issue_summary || ""} placement="top">
                            <Box sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 150 }}>{row.issue_summary}</Box>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 600, background: "#e0e7ff", color: "#3730a3", border: "1px solid #c7d2fe" }}>
                            {row.category}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700, background: pri.bg, color: pri.color }}>
                            {row.priority}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: 12.5, color: G.text }}>{row.assigned_agent || <span style={{ color: "#94a3b8" }}>—</span>}</TableCell>
                        <TableCell>
                          <Typography fontSize={12} color={slaPassed ? "#dc2626" : G.text} fontWeight={slaPassed ? 700 : 400}>
                            {row.sla_due ? row.sla_due.substring(0, 10) : <span style={{ color: "#94a3b8" }}>—</span>}
                          </Typography>
                        </TableCell>
                        <TableCell><StatusChip label={row.status} /></TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                            {row.status === "Open" && (<>
                              <Tooltip title="Mark Resolved">
                                <IconButton size="small" onClick={() => handleQuickStatus(row.id, "Resolved")}
                                  sx={{ color: "#16a34a", "&:hover": { background: "#dcfce7" } }}>
                                  <CheckCircleIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Escalate">
                                <IconButton size="small" onClick={() => handleQuickStatus(row.id, "Escalated")}
                                  sx={{ color: "#dc2626", "&:hover": { background: "#fee2e2" } }}>
                                  <WarningAmberIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                              </Tooltip>
                            </>)}
                            <AuditWhoButton iconSize={16} style={{ width: 30, height: 30 }} onClick={() => setWhoModalRecord(row)} />
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => handleOpenForm(row)}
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

      {/* ── Add / Edit Dialog ────────────────────────── */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: G.radius, overflow: "hidden" } }}>

        {/* ── STEP 1: Ref Doc Selector ── */}
        {step === 1 && (
          <RefDocSelector
            onSelect={handleRefDocSelected}
            onSkip={handleRefDocSkip}
          />
        )}

        {/* ── STEP 2: Ticket Form ── */}
        {step === 2 && (<>
          {/* Dialog Header */}
          <Box sx={{ background: G.headerBg, px: 3, py: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ width: 36, height: 36, borderRadius: "9px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ConfirmationNumberIcon sx={{ color: "#fff", fontSize: 20 }} />
              </Box>
              <Box>
                <Typography fontWeight={800} fontSize={16} color="#fff">{editId ? "Edit Ticket" : "New Complaint Ticket"}</Typography>
                <Typography fontSize={11.5} color="rgba(255,255,255,0.7)">
                  {editId ? "Update ticket details below" : "Step 2 of 2 — Fill ticket details"}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              {!editId && (
                <Button size="small" onClick={() => setStep(1)}
                  sx={{ color: "rgba(255,255,255,0.7)", textTransform: "none", fontSize: 12, fontWeight: 600 }}>
                  ← Back
                </Button>
              )}
              <IconButton onClick={() => setOpen(false)} sx={{ color: "rgba(255,255,255,0.8)", "&:hover": { background: "rgba(255,255,255,0.1)" } }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          <DialogContent sx={{ pt: 3, pb: 1, display: "flex", flexDirection: "column", gap: 2.5 }}>

            {/* Linked Ref Doc Banner (if selected) */}
            {form.ref_doc_type && form.ref_doc_number && (
              <Box sx={{
                display: "flex", alignItems: "center", gap: 1.5,
                p: 1.5, borderRadius: "10px",
                background: form.ref_doc_type === "Invoice" ? "#fefce8" : "#faf5ff",
                border: `1.5px solid ${form.ref_doc_type === "Invoice" ? "#fde68a" : "#ddd6fe"}`,
              }}>
                <Box sx={{ width: 30, height: 30, borderRadius: "7px", background: form.ref_doc_type === "Invoice" ? "#fef3c7" : "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {form.ref_doc_type === "Invoice"
                    ? <ReceiptLongIcon sx={{ fontSize: 15, color: "#92400e" }} />
                    : <ShoppingCartIcon sx={{ fontSize: 15, color: "#5b21b6" }} />
                  }
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography fontSize={12} fontWeight={700} color={form.ref_doc_type === "Invoice" ? "#92400e" : "#5b21b6"}>
                    Linked {form.ref_doc_type}: {form.ref_doc_number}
                  </Typography>
                </Box>
                <IconButton size="small" onClick={() => setForm(p => ({ ...p, ref_doc_type: "", ref_doc_id: "", ref_doc_number: "" }))}>
                  <CloseIcon sx={{ fontSize: 14, color: G.muted }} />
                </IconButton>
              </Box>
            )}

            {/* Row 1 */}
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField size="small" label="Ticket Ref *" value={form.ticket_ref} onChange={f("ticket_ref")} fullWidth
                InputProps={{ sx: { borderRadius: G.radiusSm } }} />
              <FormControl size="small" fullWidth>
                <InputLabel>Select Contact *</InputLabel>
                <Select
                  value={form.contact_id ?? ""}
                  label="Select Contact *"
                  sx={{ borderRadius: "10px", fontSize: 13, background: "#F8FAFF" }}
                  onChange={e => {
                    const c = contacts.find(x => String(x.id) === String(e.target.value));
                    setForm(p => ({
                      ...p,
                      contact_id: String(e.target.value),
                      customer_name: c ? `${c.first_name || ""} ${c.last_name || ""}`.trim() : "",
                    }));
                  }}
                >
                  {contacts.map(c => (
                    <MenuItem key={c.id} value={String(c.id)} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
                      {`${c.first_name || ""} ${c.last_name || ""}`.trim() || c.email}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Issue Summary */}
            <TextField size="small" label="Issue Summary" value={form.issue_summary} onChange={f("issue_summary")} fullWidth
              InputProps={{ sx: { borderRadius: G.radiusSm } }} />

            {/* Row 2 */}
            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Category</InputLabel>
                <Select value={form.category} label="Category" onChange={f("category")} sx={{ borderRadius: G.radiusSm }}>
                  {CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select value={form.priority} label="Priority" onChange={f("priority")} sx={{ borderRadius: G.radiusSm }}>
                  {COMPLAINT_PRIORITIES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            {/* Row 3 */}
            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Status</InputLabel>
                <Select value={form.status} label="Status" onChange={f("status")} sx={{ borderRadius: G.radiusSm }}>
                  {COMPLAINT_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
              <TextField size="small" label="SLA Target" value={form.sla_hours} onChange={f("sla_hours")} fullWidth placeholder="48h"
                InputProps={{ sx: { borderRadius: G.radiusSm } }} />
            </Box>

            {/* Row 4 */}
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField size="small" label="Assigned Agent" value={form.assigned_agent} onChange={f("assigned_agent")} fullWidth
                InputProps={{ sx: { borderRadius: G.radiusSm } }} />
              <TextField size="small" label="SLA Due" type="datetime-local" value={form.sla_due} onChange={f("sla_due")} fullWidth
                InputLabelProps={{ shrink: true }} InputProps={{ sx: { borderRadius: G.radiusSm } }} />
            </Box>

            {/* Row 5 */}
            <TextField size="small" label="Linked Return Ref" value={form.return_ref} onChange={f("return_ref")} fullWidth
              InputProps={{ sx: { borderRadius: G.radiusSm } }} />
            <TextField size="small" label="Resolution Notes" value={form.resolution_notes} onChange={f("resolution_notes")} fullWidth multiline rows={3}
              InputProps={{ sx: { borderRadius: G.radiusSm } }} />
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2.5, gap: 1 }}>
            <Button onClick={() => setOpen(false)} variant="outlined" sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 600, color: G.muted, borderColor: G.border, px: 2.5 }}>
              Cancel
            </Button>
            <Button onClick={handleSave} variant="contained"
              sx={{ borderRadius: "9px", textTransform: "none", fontWeight: 700, background: G.accent, px: 3, "&:hover": { background: "#1d4ed8" } }}>
              {editId ? "Save Changes" : "Create Ticket"}
            </Button>
          </DialogActions>
        </>)}
      </Dialog>

      <ConfirmDialog
        open={confirm.open}
        title={cfg.title || ""}
        message={cfg.message || ""}
        confirmLabel={cfg.confirmLabel}
        confirmColor={cfg.confirmColor}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm({ open: false, type: null, payload: null })}
      />

      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: G.radiusSm, fontWeight: 600 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}