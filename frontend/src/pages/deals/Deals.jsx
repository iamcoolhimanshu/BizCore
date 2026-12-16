import Filter from "../../components/Filter";
import ZohoFilter from "../../components/Filter";
import React, { useEffect, useState, useMemo } from "react";
import { getDropdownValues } from "../../data/dropdownService";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow,
  TextField, IconButton, Snackbar, Alert,
  InputAdornment, Chip, Avatar, Tooltip,
  Select, MenuItem, FormControl, Checkbox, Divider,
  Dialog, DialogContent, DialogActions, CircularProgress, Collapse,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import ViewListIcon from "@mui/icons-material/ViewList";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EmailIcon from "@mui/icons-material/Email";
import SortIcon from "@mui/icons-material/Sort";
import CloseIcon from "@mui/icons-material/Close";
import BusinessIcon from "@mui/icons-material/Business";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import TimelineIcon from "@mui/icons-material/Timeline";
import AddIcon from "@mui/icons-material/Add";
import TuneIcon from "@mui/icons-material/Tune";
import DownloadIcon from "@mui/icons-material/Download";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import CheckIcon from "@mui/icons-material/Check";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import api from "../../api/api";
import DealPipeline from "../pipeline/DealPipeline";
import { useNavigate } from "react-router-dom";
import { useCurrencyList } from "../../api/useCurrency";
import CurrencyField from "../../components/CurrencyField";
import { useGeography } from "../../hooks/useGeography";
import GeographySelector from "../../components/GeographySelector";

// ── Imports from split parts ──────────────────────────────────────────────────
import {
  C, STAGE_MAP, getSM, LEAD_SCALES, OWNERS, DOC_STATUSES, SO_STAGES, PIPELINES,
  TABS, SYS_FILTERS, DEAL_FIELDS, AV_COLORS, avColor, NOTE_COLORS, TIMELINE_CONFIG,
  BACKEND_FIELDS, EMPTY, saveExtra, loadExtra, saveProdsLS, loadProdsLS, toBackendPayload,
  inputSx, selSx, menuProps,
  Lbl, FField, TwoCol, ThreeCol, SectionHead, StageChip, InfoBox, SectionCard,
  Snack, PaginationBar, StageTrackerDialog, BulkUploadDialog,
} from "./DealsConstants";
import { DealStudioExtension } from "./DealsComponents";
import { useMenuAccess } from "../../context/MenuAccessContext";
import DealAISummarizer from "./DealAISummarizer";
import SelectedDealsSummarizer from "./SelectedDealsSummarizer";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

// ── Deal Owner Dropdown (same style as Leads, with clear button) ───────────
function DealOwnerDropdown({ value, onChange, owners, onAddOwner, isAdmin }) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const filtered = owners.filter(o => o.toLowerCase().includes(search.toLowerCase()));
  const noMatch = search.trim() && !owners.some(o => o.toLowerCase() === search.trim().toLowerCase());
  const handleAdd = () => {
    const name = search.trim();
    if (!name) return;
    onAddOwner(name);
    onChange(name);
    setOpen(false);
    setSearch("");
  };

  // Avatar color helper (copied from DealsConstants avColor)
  const _avColors = ["#4F46E5","#0891B2","#059669","#D97706","#DC2626","#7C3AED","#DB2777","#65A30D"];
  const _avColor = (name) => _avColors[(name || "").charCodeAt(0) % _avColors.length];

  return (
    <Box sx={{ position: "relative" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <Box
          onClick={() => setOpen(p => !p)}
          sx={{
            flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between",
            border: `${open ? "2px" : "1.5px"} solid ${open ? "#059669" : "#CFD8DC"}`,
            borderRadius: "8px", px: 1.5, py: "7px", cursor: "pointer", background: "#fff",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {value && (
              <Avatar sx={{ width: 22, height: 22, fontSize: 10, fontWeight: 700, background: _avColor(value) }}>
                {value.charAt(0).toUpperCase()}
              </Avatar>
            )}
            <Typography sx={{ fontSize: "13.5px", color: value ? "#1A1A2E" : "#9AA0A6" }}>
              {value || "Select owner"}
            </Typography>
          </Box>
          {open ? <ExpandLessIcon sx={{ fontSize: 16, color: "#059669" }} /> : <ExpandMoreIcon sx={{ fontSize: 16, color: "#78909C" }} />}
        </Box>

        {/* Clear (×) button — only if value is set AND not admin */}
        {value && !isAdmin && (
          <IconButton
            size="small"
            onClick={() => onChange("")}
            title="Remove owner"
            sx={{
              width: 28, height: 28, border: "1.5px solid #FECDD3",
              background: "#FFF1F2", color: "#E11D48",
              borderRadius: "8px", flexShrink: 0,
              "&:hover": { background: "#FFE4E6", borderColor: "#E11D48" },
            }}
          >
            <CloseIcon sx={{ fontSize: 13 }} />
          </IconButton>
        )}
      </Box>

      {open && (
        <Box sx={{
          position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 1400,
          background: "#fff", border: "2px solid #059669", borderRadius: "10px",
          boxShadow: "0 8px 24px rgba(5,150,105,.2)", animation: "fadeSlideIn .15s ease", overflow: "hidden",
        }}>
          <Box sx={{ p: 1 }}>
            <TextField
              autoFocus size="small" fullWidth value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && noMatch) handleAdd();
                if (e.key === "Escape") { setOpen(false); setSearch(""); }
              }}
              placeholder="Search or type new name…"
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 14, color: "#9AA0A6" }} /></InputAdornment> }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13.5px" } }}
            />
          </Box>
          <Box sx={{ maxHeight: 200, overflowY: "auto" }}>
            {filtered.length === 0 && !noMatch && (
              <Typography sx={{ fontSize: "12.5px", color: "#9AA0A6", px: 2, py: 1.5, textAlign: "center" }}>No owners found</Typography>
            )}
            {filtered.map(o => (
              <Box
                key={o}
                onClick={() => { onChange(o); setOpen(false); setSearch(""); }}
                sx={{
                  px: 2, py: 0.9, cursor: "pointer", fontSize: "13.5px", color: "#1A1A2E",
                  mx: 0.5, my: "1px", borderRadius: "6px",
                  background: value === o ? "#ECFDF5" : "transparent",
                  "&:hover": { background: "#ECFDF5", color: "#059669" },
                  display: "flex", alignItems: "center", gap: 1.5,
                }}
              >
                <Avatar sx={{ width: 24, height: 24, fontSize: 11, fontWeight: 700, background: _avColor(o) }}>
                  {o.charAt(0).toUpperCase()}
                </Avatar>
                <Typography sx={{ fontSize: "13.5px" }}>{o}</Typography>
                {value === o && <CheckIcon sx={{ fontSize: 14, color: "#059669", ml: "auto" }} />}
              </Box>
            ))}
          </Box>
          {noMatch && (
            <>
              <Divider sx={{ mx: 1 }} />
              <Box
                onClick={handleAdd}
                sx={{
                  px: 2, py: 1.2, cursor: "pointer", mx: 0.5, my: 0.5, borderRadius: "8px",
                  display: "flex", alignItems: "center", gap: 1.5, background: "#F0FFF4",
                  "&:hover": { background: "#ECFDF5" }, transition: "background .15s",
                }}
              >
                <Box sx={{ width: 28, height: 28, borderRadius: "8px", background: "#059669", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <AddIcon sx={{ fontSize: 16, color: "#fff" }} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: "12px", color: "#64748B", lineHeight: 1.2 }}>Create owner</Typography>
                  <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#059669", lineHeight: 1.3 }}>"{search.trim()}"</Typography>
                </Box>
              </Box>
            </>
          )}
          <Box sx={{ position: "fixed", inset: 0, zIndex: -1 }} onClick={() => { setOpen(false); setSearch(""); }} />
        </Box>
      )}
    </Box>
  );
}

export default function Deals() {
  const { canUseAi } = useMenuAccess();
  const hasAiAccess = canUseAi("/deals", "Deals");
  const DEAL_STAGES          = getDropdownValues("DEAL_STAGE");
  const OPPORTUNITY_FROMS    = getDropdownValues("OPPORTUNITY_FROM");
  const OPPORTUNITY_TYPES    = getDropdownValues("OPPORTUNITY_TYPE");
  const EMPLOYEE_RANGES      = getDropdownValues("NO_OF_EMPLOYEES");
  const LEAD_SCALES_LOOKUP   = getDropdownValues("LEAD_SCALE");
  const PIPELINES_LOOKUP     = getDropdownValues("PIPELINE");
  const DOC_STATUSES_LOOKUP  = getDropdownValues("DOC_STATUS");
  const SO_STAGES_LOOKUP     = getDropdownValues("SO_STAGE");
  const TASK_PRIORITIES      = getDropdownValues("TASK_PRIORITY");
  const CALL_STATUSES        = getDropdownValues("CALL_STATUS");
  // ── Lead Sources: loaded from /leadsource/master/values/lead-source ──────
  const [LEAD_SOURCES, setLeadSources] = useState([]);

  const { currencies: currencyList } = useCurrencyList();
  const CURRENCIES = currencyList.map(c => c.code);
  const baseCurrency = currencyList.find(c => c.isBase)?.code || "INR";

  // ── Geography master hook — cascading selects driven by field definitions ──
  const geo = useGeography();

  const navigate = useNavigate();
  const [deals, setDeals] = useState([]);
  const [view, setView] = useState("list");
  // ── Admin + Setup Mode guard ────────────────────────────────────────────────
  const _dealAccountId    = localStorage.getItem("accountId") || "";
  const _dealIsSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
  const dealIsAdminUser   = _dealIsSuperAdmin || _dealAccountId === "0" || _dealAccountId === "1";
  const dealIsSetupMode   = localStorage.getItem("setupMode") === "true";
  const dealShowExtension = dealIsAdminUser && dealIsSetupMode;
  const loggedInName      = localStorage.getItem("fullname") || localStorage.getItem("shortName") || "Pre-Sales";
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  // ── Owner list (persisted in localStorage, seeded with loggedIn user only) ──
  const [owners, setOwners] = useState(() => {
    try {
      const stored = localStorage.getItem("crm_deal_owners");
      const base = stored ? JSON.parse(stored) : [];
      return loggedInName && !base.includes(loggedInName) ? [loggedInName, ...base] : base.length ? base : (loggedInName ? [loggedInName] : []);
    } catch { return loggedInName ? [loggedInName] : []; }
  });
  const addOwner = (name) => {
    setOwners(prev => {
      const next = prev.includes(name) ? prev : [...prev, name];
      try { localStorage.setItem("crm_deal_owners", JSON.stringify(next)); } catch { }
      return next;
    });
  };
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebarSearch, setSidebarSearch] = useState("");
  // ── NEW: stage filter state ──────────────────────────────────────────────
  const [stageFilter, setStageFilter] = useState(null);
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState(0);
  const [selRows, setSelRows] = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [summarizerOpen, setSummarizerOpen] = useState(false);
  const [viewMode, setViewMode] = useState("table");
  const [savedOpen, setSavedOpen] = useState(true);
  const [sysOpen, setSysOpen] = useState(false);
  const [sysFilters, setSysFilters] = useState({});
  // ── Saved filters (per-user from API) ──
  const [dealSavedFilters, setDealSavedFilters] = useState([]);
  const [dealSavedFiltersLoading, setDealSavedFiltersLoading] = useState(false);
  const [activeDealSavedFilter, setActiveDealSavedFilter] = useState(null);
  // ── Zoho advanced filter state ──
  const [advancedFilterActive, setAdvancedFilterActive] = useState(false);
  const [advancedFilterResults, setAdvancedFilterResults] = useState([]);
  const [detailTab, setDetailTab] = useState("overview");
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });
  const [stageTrackerOpen, setStageTrackerOpen] = useState(false);
  const [savedNotes, setSavedNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0].value);
  const [attachments, setAttachments] = useState([]);
  const [attachLoading, setAttachLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [calls, setCalls] = useState([]);
  const [emails, setEmails] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [assocProducts, setAssocProducts] = useState([]);

  const [timeline, setTimeline] = useState([]);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineFilter, setTimelineFilter] = useState("ALL");

  const [taskModal, setTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ subject: "", due_date: "", priority: "High", owner: "Pre-Sales" });
  const [callModal, setCallModal] = useState(null);
  const [callForm, setCallForm] = useState({});
  const [callDropOpen, setCallDropOpen] = useState(false);
  const [emailModal, setEmailModal] = useState(false);
  const [emailForm, setEmailForm] = useState({ to: "", subject: "", body: "" });
  const [emailTab, setEmailTab] = useState("mails");
  const [viewEmailModal, setViewEmailModal] = useState(null);
  const [emailValidationError, setEmailValidationError] = useState("");
  const [emailCcOpen, setEmailCcOpen] = useState(false);
  const [emailBccOpen, setEmailBccOpen] = useState(false);
  const [emailCc, setEmailCc] = useState("");
  const [emailBcc, setEmailBcc] = useState("");
  const [emailFmt, setEmailFmt] = useState({ bold: false, italic: false, underline: false, strike: false });
  const [emailToList, setEmailToList] = useState([]);
  const [emailToInput, setEmailToInput] = useState("");
  const [emailAttachments, setEmailAttachments] = useState([]);
  const [emailSchedule, setEmailSchedule] = useState("");
  const [emailScheduleOpen, setEmailScheduleOpen] = useState(false);
  const [emailTemplateOpen, setEmailTemplateOpen] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const EMAIL_TEMPLATES = [
    { label: "Introduction", body: "Hi {name},\n\nI wanted to reach out and introduce myself. I'm {owner} from our team.\n\nLooking forward to connecting!\n\nBest regards,\n{owner}" },
    { label: "Follow Up", body: "Hi {name},\n\nJust following up on our recent conversation regarding {deal}.\n\nPlease let me know if you have any questions.\n\nBest regards,\n{owner}" },
    { label: "Proposal Ready", body: "Hi {name},\n\nI'm pleased to inform you that your proposal for {deal} is ready.\n\nPlease review and let us know if you'd like to discuss further.\n\nBest regards,\n{owner}" },
    { label: "Meeting Request", body: "Hi {name},\n\nI'd love to schedule a quick call to discuss {deal} in more detail.\n\nAre you available this week for a 30-minute call?\n\nBest regards,\n{owner}" },
    { label: "Thank You", body: "Hi {name},\n\nThank you for your time and interest in working with us on {deal}.\n\nWe truly appreciate your consideration and look forward to a successful partnership.\n\nBest regards,\n{owner}" },
  ];
  const [quoteModal, setQuoteModal] = useState(false);
  const [quoteEditId, setQuoteEditId] = useState(null);
  const [quoteForm, setQuoteForm] = useState({ subject: "", quote_stage: "Draft", valid_until: "", contact_name: "", company_name: "", terms_and_conditions: "", currency: "INR", deal_info: "" });
  const [quoteProducts, setQuoteProducts] = useState([{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]);
  const [quoteTotals, setQuoteTotals] = useState({ adjustment: "", discount: "", tax: "" });
  // ── Assign Quote states ──────────────────────────────────────────────────────
  const [assignQuoteModal, setAssignQuoteModal] = useState(false);
  const [allQuotesList, setAllQuotesList] = useState([]);
  const [allQuotesLoading, setAllQuotesLoading] = useState(false);
  const [assignQuoteSearch, setAssignQuoteSearch] = useState("");
  const [assigningQuoteId, setAssigningQuoteId] = useState(null);
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [invoiceEditId, setInvoiceEditId] = useState(null);
  const [invoiceForm, setInvoiceForm] = useState({ subject: "", invoice_status: "Draft", invoice_date: "", due_date: "", contact_name: "", company_name: "", terms_and_conditions: "", description: "" });
  const [invoiceProducts, setInvoiceProducts] = useState([{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]);
  const [soModal, setSoModal] = useState(false);
  const [soEditId, setSoEditId] = useState(null);
  const [soForm, setSoForm] = useState({ subject: "", status: "Draft", so_creation_date: "", due_date: "", contact_name: "", company_name: "", terms_and_conditions: "" });
  const [soProducts, setSoProducts] = useState([{ product_name: "", quantity: "", list_price: "", discount: "", total: "" }]);
  const [productList, setProductList] = useState([]);
  const [buList, setBuList] = useState([]);
  const [companiesList, setCompaniesList] = useState([]);
  const [companyContacts, setCompanyContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [dealerList, setDealerList] = useState([]);
  const [dealerLoading, setDealerLoading] = useState(false);
  const [bantModal, setBantModal] = useState(false);
  const [bantEditId, setBantEditId] = useState(null);
  const [bants, setBants] = useState([]);
  const [bantForm, setBantForm] = useState({
    company: "", bant_status: "-None-", bant_owner: "Pre-Sales", bant_owner2: "-None-",
    mobile: "", related_to_lead: "", industry: "", job_title: "", lead_email: "", source_name: "",
    company_name: "", iot_use_case: "None", is_decision_maker: "-None-",
    tor_buyers_persona: "-None-", turnover: "", employee_count: "", products_and_services: "",
    org_priorities: "", business_driving: "", why_now: "", iot_use_case_need: "",
    kras: "", challenges: "", improvement_kpis: "", tried_iot_before: "-None-",
  });
  const [bantSaving, setBantSaving] = useState(false);
  const [docSetupTerms, setDocSetupTerms] = useState("");
  const [docSetupSaving, setDocSetupSaving] = useState(false);
  const [docUploads, setDocUploads] = useState([]);
  const [docUploading, setDocUploading] = useState(false);
  const [contactEditOpen, setContactEditOpen] = useState(false);
  const [contactEditSaving, setContactEditSaving] = useState(false);
  const [contactEditForm, setContactEditForm] = useState({ contact_name: "", secondary_contacts: "", deal_owner: "", manager: "" });

  const [currentUser] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return u.name || u.username || u.email || "Pre-Sales";
    } catch { return "Pre-Sales"; }
  });

  const ROWS = 50;
  const show = (msg, type = "success") => setNotify({ open: true, msg, type });

  useEffect(() => { load(); loadProducts(); loadBuList(); loadCompaniesList(); loadDealSavedFilters(); loadDealerList(); loadLeadSources(); }, []);

  const loadDealSavedFilters = async () => {
    setDealSavedFiltersLoading(true);
    try {
      const r = await api.get("/deals/saved-filters");
      setDealSavedFilters(Array.isArray(r.data) ? r.data : []);
    } catch {
      setDealSavedFilters([]);
    } finally {
      setDealSavedFiltersLoading(false);
    }
  };

  const applyDealSavedFilterFromSidebar = async (sf) => {
    if (!sf) { setActiveDealSavedFilter(null); setAdvancedFilterActive(false); setAdvancedFilterResults([]); return; }
    setActiveDealSavedFilter(sf);
    if (sf.criteria && typeof sf.criteria === "string") {
      try {
        const criteria = JSON.parse(sf.criteria);
        const r = await api.post("/deals/filter", criteria);
        setAdvancedFilterResults(r.data);
        setAdvancedFilterActive(true);
        setSysFilters({});
        setStageFilter(null);
      } catch {}
    }
  };

  const loadCompaniesList = async () => {
    try { const r = await api.get("/Company"); setCompaniesList(r.data || []); } catch { setCompaniesList([]); }
  };

  // Load contacts for selected company — fetches from backend filtered by company
  const loadContactsForCompany = async (companyName) => {
    if (!companyName) { setCompanyContacts([]); return; }
    setContactsLoading(true);
    try {
      // Try company-specific endpoint first, fall back to query param, then client-side filter
      let contacts = [];
      try {
        const r = await api.get(`/Contact/by-company`, { params: { company_name: companyName } });
        contacts = r.data || [];
      } catch {
        // Fallback: fetch all and filter client-side
        const r = await api.get("/Contact");
        const all = r.data || [];
        contacts = all.filter(c =>
          (c.company_name || "").toLowerCase() === companyName.toLowerCase()
        );
      }
      setCompanyContacts(contacts);
    } catch {
      setCompanyContacts([]);
    } finally {
      setContactsLoading(false);
    }
  };

  const load = async () => {
    try {
      const r = await api.get("/deals/getall");
      // Newest deals first
      const sorted = [...(r.data || [])].sort((a, b) => (b.id || 0) - (a.id || 0));
      setDeals(sorted);
    } catch {
      setDeals([]);
    }
  };

  const loadProducts = async () => {
    try {
      const r = await api.get("/Product");
      const list = (r.data || []).map(p => ({
        ...p,
        product_name: p.product_name || p.productName || "",
      }));
      setProductList(list);
    } catch { setProductList([]); }
  };

  // ── Load Business Units from /BusinessUnit (business_unit table) ──────────
  const loadBuList = async () => {
    try {
      const r = await api.get("/BusinessUnit");
      // Filter only Active BUs, or show all if status not set
      const all = r.data || [];
      const active = all.filter(b => !b.status || b.status === "Active");
      setBuList(active.length > 0 ? active : all);
    } catch { setBuList([]); }
  };

  // ── Load Lead Sources from dedicated backend API ─────────────────────────
  const loadLeadSources = async () => {
    try {
      const r = await api.get("/leadsource/master/values/lead-source");
      // API returns List<String> directly
      setLeadSources(Array.isArray(r.data) ? r.data : []);
    } catch {
      // Fallback: try getAll and extract leadSource field
      try {
        const r2 = await api.get("/leadsource/master/getAll");
        const sources = [...new Set((r2.data || []).map(s => s.leadSource).filter(Boolean))];
        setLeadSources(sources);
      } catch {
        setLeadSources([]);
      }
    }
  };

  const loadDealerList = async () => {
    setDealerLoading(true);
    try { const r = await api.get("/Dealer"); setDealerList(r.data || []); } catch { setDealerList([]); } finally { setDealerLoading(false); }
  };

  // ── Email persistence helpers ──────────────────────────────────────────────
  const saveEmailsLS = (dealId, emailList) => {
    try { localStorage.setItem(`deal_emails_${dealId}`, JSON.stringify(emailList)); } catch { }
  };
  const loadEmailsLS = (dealId) => {
    try { return JSON.parse(localStorage.getItem(`deal_emails_${dealId}`) || "[]"); } catch { return []; }
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());


  // Quotes in this system are deal-scoped (/deals/{id}/quotes).
  // We fetch all deals first, then collect their quotes in parallel.
  const loadAllQuotes = async () => {
    setAllQuotesLoading(true);
    try {
      // Step 1: get all deals
      const dealsRes = await api.get("/deals/getall");
      const allDeals = Array.isArray(dealsRes.data) ? dealsRes.data : [];

      // Step 2: fetch quotes for every deal in parallel (max 20 concurrent)
      const BATCH = 20;
      let allCollected = [];
      for (let i = 0; i < allDeals.length; i += BATCH) {
        const batch = allDeals.slice(i, i + BATCH);
        const results = await Promise.allSettled(
          batch.map(d => api.get(`/deals/${d.id}/quotes`).then(r => {
            const qs = Array.isArray(r.data) ? r.data : [];
            // Attach deal info so the assign modal can show context
            return qs.map(q => ({
              ...q,
              dealName: q.dealName || q.deal_name || d.deal_name || "",
              dealId: q.dealId || q.deal_id || d.id,
            }));
          }))
        );
        results.forEach(r => {
          if (r.status === "fulfilled") allCollected = allCollected.concat(r.value);
        });
      }

      // Deduplicate by id
      const seen = new Set();
      const unique = allCollected.filter(q => {
        if (!q.id || seen.has(q.id)) return false;
        seen.add(q.id);
        return true;
      });

      setAllQuotesList(unique);
    } catch {
      setAllQuotesList([]);
    } finally {
      setAllQuotesLoading(false);
    }
  };

  // ── Assign an existing quote to this deal ──────────────────────────────────
  const handleAssignQuote = async (quote) => {
    setAssigningQuoteId(quote.id);
    const updatedQuote = { ...quote, dealId: selected.id, deal_id: selected.id };
    let assigned = false;
    // Try linking via deal-specific endpoint first, then direct quote update
    const assignEndpoints = [
      () => api.post(`/deals/${selected.id}/quotes/assign`, { quoteId: quote.id }),
      () => api.put(`/deals/${selected.id}/quotes/${quote.id}/assign`, {}),
      () => api.put(`/Quote/${quote.id}`, updatedQuote),
      () => api.put(`/quotes/${quote.id}`, updatedQuote),
    ];
    for (const fn of assignEndpoints) {
      try { await fn(); assigned = true; break; } catch { /* try next */ }
    }
    // Refresh deal quotes list
    try {
      const r = await api.get(`/deals/${selected.id}/quotes`);
      setQuotes(r.data || []);
    } catch {
      if (!assigned) {
        // Fallback: optimistically add to local list
        setQuotes(p => [updatedQuote, ...p.filter(x => x.id !== quote.id)]);
      }
    }
    show(`Quote "${quote.subject || quote.quoteNo || "selected"}" assigned to deal!`);
    setAssignQuoteModal(false);
    setAssigningQuoteId(null);
  };
  const filtered = useMemo(() => {
    // When advanced filter is active, use its results as the base
    if (advancedFilterActive) {
      const q = search.trim().toLowerCase();
      if (!q) return advancedFilterResults;
      return advancedFilterResults.filter(d =>
        [d.deal_name, d.company_name, d.contact_name, d.deal_owner, d.stage, d.product]
          .some(v => v?.toLowerCase().includes(q))
      );
    }

    const tabFilterFn = TABS[tab]?.filter || (() => true);
    let result = deals.filter(d => tabFilterFn(d, currentUser));

    // Stage filter from sidebar click
    if (stageFilter) {
      result = result.filter(d => d.stage === stageFilter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(d =>
        [d.deal_name, d.company_name, d.contact_name, d.deal_owner, d.stage, d.product]
          .some(v => v?.toLowerCase().includes(q))
      );
    }
    return result;
  }, [deals, tab, search, currentUser, stageFilter, advancedFilterActive, advancedFilterResults]);

  // Reset page when tab/search/stageFilter changes
  useEffect(() => { setPage(1); }, [tab, search, stageFilter]);

  // Reset stageFilter when tab changes
  useEffect(() => { setStageFilter(null); }, [tab]);

  const ch = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.deal_name?.trim()) { show("Deal Name is required", "error"); return; }
    try {
      const geoPayload = geo.buildGeoPayload("geo");
      const payload = { ...toBackendPayload(form), ...geoPayload };
      let savedId = form.id;
      if (editMode) {
        await api.put(`/deals/update/${form.id}`, payload);
        savedId = form.id;
      } else {
        const r = await api.post("/deals/save", payload);
        savedId = r.data?.id;
      }
      show(editMode ? "Deal updated!" : "Deal created!");
      geo.reset();
      setView("list");
      load();
      // ✅ If editing an existing deal and we go back to detail, refresh timeline
      if (editMode && savedId) {
        setTimeout(() => loadTimeline(savedId), 800);
      }
    } catch {
      show("Error saving deal", "error");
    }
  };

  const doEdit = d => {
    setEditMode(true);
    const extra = loadExtra(d.id);
    setForm({ ...EMPTY, ...d, ...extra });
    loadContactsForCompany(d.company_name);
    // Seed geography selectors from saved IDs
    geo.seed({
      country: d.geo_country_id,
      state: d.geo_state_id,
      district: d.geo_district_id,
      city: d.geo_city_id,
    });
    setView("create");
  };
  const doAdd = () => { setEditMode(false); setForm({ ...EMPTY, deal_owner: loggedInName }); geo.reset(); setCompanyContacts([]); setContactsLoading(false); setView("create"); };

  const loadTimeline = async (dealId) => {
    setTimelineLoading(true);
    setTimeline([]);
    try {
      const r = await api.get(`/deals/${dealId}/timeline`);
      const events = r.data || [];
      setTimeline([...events].sort((a, b) => new Date(b.occurredAt || 0) - new Date(a.occurredAt || 0)));
    } catch {
      setTimeline([]);
    } finally {
      setTimelineLoading(false);
    }
  };

  const loadDealData = async (d) => {
    const id = d.id;
    setSavedNotes([]); setAttachments([]); setTasks([]); setCalls([]);
    setEmails([]); setQuotes([]); setSalesOrders([]); setInvoices([]);
    setBants([]); setTimeline([]);
    setDocSetupTerms(localStorage.getItem(`deal_doc_terms_${id}`) || "");
    try { setDocUploads(JSON.parse(localStorage.getItem(`deal_doc_uploads_${id}`) || "[]")); } catch { setDocUploads([]); }
    setAssocProducts(loadProdsLS(id));

    setNotesLoading(true);
    api.get(`/deals/${id}/notes`).then(r => setSavedNotes(r.data || [])).catch(() => { }).finally(() => setNotesLoading(false));
    setAttachLoading(true);
    api.get(`/deals/${id}/attachments`).then(r => setAttachments(r.data || [])).catch(() => { }).finally(() => setAttachLoading(false));
    api.get(`/deals/${id}/tasks`).then(r => setTasks(r.data || [])).catch(() => { });
    api.get(`/deals/${id}/calls`).then(r => setCalls(r.data || [])).catch(() => { });
    // Load emails: try backend first, fall back to localStorage
    api.get(`/deals/${id}/emails`).then(r => {
      const backendEmails = Array.isArray(r.data) ? r.data : [];
      const localEmails = loadEmailsLS(id);
      // Merge: backend emails take priority, then local-only ones
      const backendIds = new Set(backendEmails.map(e => e.id).filter(Boolean));
      const localOnly = localEmails.filter(e => !e.id || !backendIds.has(e.id));
      const merged = [...backendEmails, ...localOnly].sort((a, b) => new Date(b.sent_at || 0) - new Date(a.sent_at || 0));
      setEmails(merged);
      // Sync local storage
      saveEmailsLS(id, merged);
    }).catch(() => {
      // Backend doesn't have email endpoint yet — use localStorage only
      setEmails(loadEmailsLS(id));
    });
    api.get(`/deals/${id}/quotes`).then(r => setQuotes(r.data || [])).catch(() => { });
    api.get(`/deals/${id}/salesorders`).then(r => setSalesOrders(r.data || [])).catch(() => { });
    api.get(`/deals/${id}/invoices`).then(r => setInvoices(r.data || [])).catch(() => { });
    api.get(`/deals/${id}/bants`).then(r => setBants(r.data || [])).catch(() => { });
    loadTimeline(id);
  };

  const doDetail = d => {
    const extra = loadExtra(d.id);
    setSelected({ ...d, ...extra });
    setDetailTab("overview");
    setTimelineFilter("ALL");
    setView("detail");
    loadDealData(d);
  };

  const doDel = async id => { setDeleteConfirm({ open: true, id }); };

  const doDelConfirmed = async () => {
    const id = deleteConfirm.id;
    setDeleteConfirm({ open: false, id: null });
    try { await api.delete(`/deals/delete/${id}`); show("Deal deleted", "warning"); load(); }
    catch { show("Delete failed", "error"); }
  };

  const handleStageChange = async (newStage) => {
    if (!selected) return;
    const fromStage = selected.current_stage_name || selected.stage || "";
    const moveType = "FORWARD";
    const updates = { stage: newStage, current_stage_name: newStage, current_stage_code: newStage.toLowerCase().replace(/ /g, "_") };
    try {
      // Call moveStage so DealStageHistory is recorded
      await api.post(`/deals/${selected.id}/moveStage`, {
        newStage,
        fromStage,
        moveType,
        modifiedBy: selected.deal_owner || "System",
      });
      // Also persist rest of deal fields
      await api.put(`/deals/update/${selected.id}`, toBackendPayload({ ...selected, ...updates }));
    } catch { }
    setSelected(s => ({ ...s, ...updates }));
    show(`Stage → ${newStage}`);
    load();
    setTimeout(() => loadTimeline(selected.id), 500);
  };

  const saveAssocProducts = () => {
    if (!selected) return;
    saveProdsLS(selected.id, assocProducts);
    show("Products saved!");
  };

  const filteredTimeline = useMemo(() => {
    if (timelineFilter === "ALL") return timeline;
    return timeline.filter(e => e.type === timelineFilter);
  }, [timeline, timelineFilter]);

  const paginated = useMemo(() => filtered.slice((page - 1) * ROWS, page * ROWS), [filtered, page]);
  const allSel = paginated.length > 0 && paginated.every(r => selRows.includes(r.id));
  const toggleAll = () => allSel ? setSelRows([]) : setSelRows(paginated.map(r => r.id));

  const pipelineStages = DEAL_STAGES;

  const filteredPipelineStages = useMemo(() => {
    if (!sidebarSearch.trim()) return pipelineStages;
    const q = sidebarSearch.toLowerCase();
    return pipelineStages.filter(s => s.toLowerCase().includes(q));
  }, [pipelineStages, sidebarSearch]);

  // ─── DETAIL VIEW ───────────────────────────────────────────────────────────
  if (view === "detail" && selected) {
    const subTotal = (assocProducts || []).reduce((s, r) => s + Number(r.total || 0), 0);

    return (
      <Box sx={{ background: C.bg, minHeight: "calc(100vh - 64px)", fontFamily: "Google Sans, Roboto, sans-serif" }}>
        {/* Detail Header */}
        <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
          <Box sx={{ position: "absolute", right: -40, top: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,.06)", pointerEvents: "none" }} />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ width: 40, height: 40, fontWeight: 800, fontSize: 16, background: avColor(selected.deal_name || "?"), border: "2px solid rgba(255,255,255,.5)" }}>
              {selected.deal_name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <Box>
              <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>{selected.deal_name}</Typography>
              {selected.company_name && <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)" }}>— {selected.company_name}</Typography>}
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            <Chip label={`₹${Number(selected.amount || 0).toLocaleString()}`} sx={{ background: "rgba(255,255,255,.2)", color: "#fff", fontWeight: 800, fontSize: "13px" }} />
            <StageChip stage={selected.stage} />
            <Button variant="contained" startIcon={<EmailIcon sx={{ fontSize: 14 }} />} onClick={() => { setEmailForm({ to: selected.contact_name || "", subject: "", body: "" }); setEmailModal(true); }} sx={{ background: "rgba(255,255,255,.18)", border: "1.5px solid rgba(255,255,255,.45)", "&:hover": { background: "rgba(255,255,255,.28)" }, textTransform: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 700, px: 2, boxShadow: "none", color: "#fff" }}>Send Email</Button>
            <Button variant="contained" onClick={() => doEdit(selected)} sx={{ background: "#fff", "&:hover": { background: "#F0FFF4" }, textTransform: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 700, px: 2, color: "#065F46", boxShadow: "0 4px 12px rgba(0,0,0,.2)" }}>Edit</Button>
            <Button variant="contained" onClick={() => setView("list")} sx={{ background: "rgba(255,255,255,.15)", border: "1.5px solid rgba(255,255,255,.45)", "&:hover": { background: "rgba(255,255,255,.25)" }, textTransform: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 700, px: 2, color: "#fff", boxShadow: "none" }}>Cancel </Button>
          </Box>
        </Box>

        {/* Tabs */}
        <Box sx={{ background: "#fff", borderBottom: "2px solid #DADCE0", px: 3, display: "flex" }}>
          {["overview", "timeline"].map(t => (
            <Box key={t} onClick={() => setDetailTab(t)} sx={{ px: 2.5, py: 1.5, cursor: "pointer", fontSize: "13.5px", fontWeight: detailTab === t ? 800 : 400, color: detailTab === t ? "#059669" : C.textSub, borderBottom: detailTab === t ? "2.5px solid #059669" : "2.5px solid transparent", mb: "-2px", textTransform: "capitalize" }}>
              {t === "timeline" ? `Timeline ${timeline.length > 0 ? `(${timeline.length})` : ""}` : t.charAt(0).toUpperCase() + t.slice(1)}
            </Box>
          ))}
        </Box>

        <Box sx={{ p: 2.5, width: "100%", boxSizing: "border-box" }}>

          {/* ── OVERVIEW TAB ── */}
          {detailTab === "overview" && (
            <Box>
              {/* AI Deal Summarizer */}
              {hasAiAccess && (
                <DealAISummarizer
                  deal={selected}
                  timeline={timeline}
                  notes={savedNotes}
                  bants={bants}
                  tasks={tasks}
                  calls={calls}
                />
              )}
              <DealPipeline
                deal={selected}
                onDealUpdate={async (updates) => {
                  try {
                    await api.put(`/deals/update/${selected.id}`, toBackendPayload({ ...selected, ...updates }));
                    setSelected(s => ({ ...s, ...updates }));
                    load();
                  } catch { }
                }}
              />

              {/* Deal Information */}
              <SectionCard title="💰 Deal Information" bg="linear-gradient(135deg,#ECFDF5,#D1FAE5)" titleColor="#065F46"
                action={<Button size="small" onClick={() => doEdit(selected)} sx={{ textTransform: "none", fontSize: "12px", color: "#065F46", borderRadius: "8px", "&:hover": { background: "#D1FAE5" } }}>Edit</Button>}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px 16px" }}>
                  {[
                    ["Deal Owner", selected.deal_owner || "Pre-Sales"],
                    ["Company", selected.company_name || "—"],
                    ["Deal Name", selected.deal_name || "—"],
                    ["Opportunity From", selected.opportunity_from || "—"],
                    ["Opportunity Type", selected.opportunity_type || "—"],
                    ["Prospect", selected.prospect_name || "—"],
                    ["Amount", "₹" + Number(selected.amount || 0).toLocaleString()],
                    ["Opportunity Amount", "$" + Number(selected.opportunity_amount || 0).toLocaleString()],
                    ["Currency", selected.currency || "INR"],
                    ["Probability", selected.probability ? selected.probability + "%" : "—"],
                    ["Lead Source", selected.lead_source || "—"],
                    ["Lead Scale", selected.lead_scale || "—"],
                    ["BU / Pipeline", selected.bu || selected.pipline || "—"],
                    ["Organization", selected.priority || "—"],
                    ["Closing Date", selected.closing_date || "—"],
                    ["Expected Closing", selected.expected_closing_date || "—"],
                    ["Manager", selected.manager || "—"],
                    ["Industry", selected.industry || "—"],
                    ["Market Segment", selected.market_segment || "—"],
                    ["No of Employees", selected.no_of_employees || "—"],
                    ["Annual Revenue", selected.annual_revenue || "—"],
                    ["Fax", selected.fax || "—"],
                    ["SAP Code", selected.sap_customer_code || "—"],
                    ["Exchange Rate", selected.exchange_rate || "—"],
                    ["Dealer", selected.dealer_assigned || "—"],
                    ["Stage", ""],
                  ].map(([l, v], i) => (
                    <Box key={i} sx={{ p: 1.5, background: "#F8FAFC", borderRadius: "8px", border: "1px solid #F0F4F8" }}>
                      <Typography sx={{ fontSize: "10px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".04em", mb: .3 }}>{l}</Typography>
                      {l === "Stage" ? <StageChip stage={selected.stage} /> : <Typography sx={{ fontSize: "13px", color: C.text, fontWeight: 500 }}>{v}</Typography>}
                    </Box>
                  ))}
                </Box>
              </SectionCard>

              {/* Contact Info + Address Info — side by side */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>

                {/* Contact Info */}
                <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
                  <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", borderBottom: "1px solid #DADCE0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#1E40AF" }}>👤 Contact Info</Typography>
                    <Button size="small" onClick={() => doEdit(selected)} sx={{ textTransform: "none", fontSize: "12px", color: "#1E40AF", borderRadius: "8px", "&:hover": { background: "#DBEAFE" } }}>Edit</Button>
                  </Box>
                  <Box sx={{ p: 2, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 16px" }}>
                    {[
                      ["Contact Name", selected.contact_name || "—"],
                      ["Designation", selected.designation || "—"],
                      ["Email", selected.contact_email || "—"],
                      ["Phone", selected.contact_phone || "—"],
                      ["WhatsApp", selected.whatsapp || "—"],
                    ].map(([l, v]) => (
                      <Box key={l} sx={{ p: 1.5, background: "#F8FAFC", borderRadius: "8px", border: "1px solid #F0F4F8" }}>
                        <Typography sx={{ fontSize: "10px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".04em", mb: .3 }}>{l}</Typography>
                        <Typography sx={{ fontSize: "13px", color: C.text, fontWeight: 500 }}>{v}</Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>

                {/* Address Info */}
                <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
                  <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#FDF4FF,#F3E8FF)", borderBottom: "1px solid #DADCE0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#6B21A8" }}>📍 Address Info</Typography>
                    <Button size="small" onClick={() => doEdit(selected)} sx={{ textTransform: "none", fontSize: "12px", color: "#6B21A8", borderRadius: "8px", "&:hover": { background: "#F3E8FF" } }}>Edit</Button>
                  </Box>
                  <Box sx={{ p: 2, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 16px" }}>
                    {[
                      ["Street 1", selected.address_street1 || "—"],
                      ["Street 2", selected.address_street2 || "—"],
                      ["City", selected.address_city || "—"],
                      ["State / Province", selected.address_state || "—"],
                      ["Country", selected.address_country || "—"],
                      ["Pin Code", selected.address_pincode || "—"],
                    ].map(([l, v]) => (
                      <Box key={l} sx={{ p: 1.5, background: "#F8FAFC", borderRadius: "8px", border: "1px solid #F0F4F8" }}>
                        <Typography sx={{ fontSize: "10px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".04em", mb: .3 }}>{l}</Typography>
                        <Typography sx={{ fontSize: "13px", color: C.text, fontWeight: 500 }}>{v}</Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>

              </Box>

              {/* Associated Products */}
              <SectionCard title="📦 Associated Products" bg="linear-gradient(135deg,#FFF7ED,#FED7AA)" titleColor="#9A3412"
                action={
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button size="small" startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                      onClick={() => setAssocProducts(p => [...p, { product_name: "", list_price: "", quantity: "", discount: "", total: "" }])}
                      sx={{ textTransform: "none", fontSize: "12px", color: "#9A3412", borderRadius: "8px", border: "1px solid #FED7AA", "&:hover": { background: "#FED7AA" } }}>
                      Add row
                    </Button>
                    <Button size="small" variant="contained" onClick={saveAssocProducts}
                      sx={{ textTransform: "none", fontSize: "12px", background: "#9A3412", color: "#fff", borderRadius: "8px", "&:hover": { background: "#7C2D12" } }}>
                      Save
                    </Button>
                  </Box>
                }>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ "& th": { fontSize: "11.5px", fontWeight: 700, color: C.textSub, py: 1.5, background: "#FAFAFA", borderBottom: "1.5px solid #F3F4F6", textTransform: "uppercase" } }}>
                      <TableCell>Product</TableCell><TableCell>List Price(₹)</TableCell><TableCell>Quantity</TableCell><TableCell>Discount</TableCell><TableCell>Total(₹)</TableCell><TableCell sx={{ width: 80 }}>≡</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {assocProducts.length === 0
                      ? <TableRow><TableCell colSpan={6} sx={{ textAlign: "center", py: 3, color: C.textMuted, fontSize: "13px" }}>No data found.</TableCell></TableRow>
                      : assocProducts.map((row, i) => (
                        <TableRow key={i} sx={{ "& td": { py: 1, px: 1.5, borderBottom: "1px solid #F9FAFB" } }}>
                          <TableCell>
                            <FormControl size="small" sx={{ minWidth: 160 }}>
                              <Select value={row.product_name || ""} onChange={e => { const p = [...assocProducts]; const prod = productList.find(x => x.product_name === e.target.value); p[i].product_name = e.target.value; if (prod?.price) { p[i].list_price = prod.price; p[i].total = ((Number(prod.price) * Number(p[i].quantity || 1)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); } setAssocProducts(p); }} displayEmpty sx={{ fontSize: "13px", borderRadius: "6px", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CFD8DC" } }} MenuProps={menuProps}>
                                <MenuItem value="" sx={{ fontSize: "13px", color: C.textMuted }}>Select product…</MenuItem>
                                {productList.map(p => <MenuItem key={p.id} value={p.product_name || p.productName} sx={{ fontSize: "13px" }}>{p.product_name || p.productName}</MenuItem>)}
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell><TextField size="small" type="number" value={row.list_price} onChange={e => { const p = [...assocProducts]; p[i].list_price = e.target.value; p[i].total = ((Number(e.target.value) * Number(p[i].quantity || 1)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); setAssocProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "13px" }, width: 110 }} /></TableCell>
                          <TableCell><TextField size="small" type="number" value={row.quantity} onChange={e => { const p = [...assocProducts]; p[i].quantity = e.target.value; p[i].total = ((Number(p[i].list_price || 0) * Number(e.target.value)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); setAssocProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "13px" }, width: 80 }} /></TableCell>
                          <TableCell><TextField size="small" type="number" value={row.discount} onChange={e => { const p = [...assocProducts]; p[i].discount = e.target.value; p[i].total = ((Number(p[i].list_price || 0) * Number(p[i].quantity || 1)) * (1 - Number(e.target.value) / 100)).toFixed(2); setAssocProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "13px" }, width: 80 }} /></TableCell>
                          <TableCell sx={{ fontWeight: 700, color: "#065F46" }}>{row.total ? "₹" + Number(row.total).toLocaleString() : "—"}</TableCell>
                          <TableCell><IconButton size="small" onClick={() => setAssocProducts(p => p.filter((_, j) => j !== i))} sx={{ color: C.textMuted, "&:hover": { color: C.danger }, p: .5 }}><CloseIcon sx={{ fontSize: 14 }} /></IconButton></TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
                {assocProducts.length > 0 && (
                  <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1.5, pt: 1, borderTop: "1px solid #F3F4F6" }}>
                    <Typography sx={{ fontSize: "13.5px", fontWeight: 800, color: "#065F46" }}>Total: ₹{subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Typography>
                  </Box>
                )}
              </SectionCard>

              {/* Notes */}
              <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", mb: 2, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
                <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#FEFCE8,#FEF9C3)", borderBottom: "1px solid #DADCE0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#854D0E" }}>📝 Notes</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography sx={{ fontSize: "11.5px", color: "#94A3B8", fontWeight: 600 }}>Color:</Typography>
                    <Box sx={{ display: "flex", gap: "5px", alignItems: "center" }}>
                      {NOTE_COLORS.map((c, i) => (
                        <Box key={i} onClick={() => setNoteColor(c.value)} sx={{ width: 18, height: 18, borderRadius: "50%", background: c.value, border: noteColor === c.value ? `2.5px solid #059669` : `1.5px solid ${c.border}`, cursor: "pointer", boxShadow: noteColor === c.value ? "0 0 0 2px rgba(5,150,105,0.3)" : "none", transition: "all .15s", "&:hover": { transform: "scale(1.2)" } }} />
                      ))}
                    </Box>
                  </Box>
                </Box>
                <Box sx={{ p: 2 }}>
                  <Box sx={{ border: "1.5px solid #E2E8F0", borderRadius: "10px", p: 1.5, mb: 2, background: noteColor }}>
                    <TextField fullWidth multiline minRows={2} placeholder="Type your note here..." value={noteText} onChange={e => setNoteText(e.target.value)} variant="standard" InputProps={{ disableUnderline: true }} sx={{ "& textarea": { fontSize: "13.5px", color: "#374151", background: "transparent" } }} />
                    <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                      <Button size="small" variant="contained" disabled={!noteText.trim()}
                        onClick={async () => {
                          try {
                            const r = await api.post(`/deals/${selected.id}/notes`, { content: noteText, color: noteColor, created_by: selected.deal_owner || "Me" });
                            setSavedNotes(p => [r.data, ...p]);
                            setTimeout(() => loadTimeline(selected.id), 300);
                          } catch {
                            setSavedNotes(p => [{ id: Date.now(), deal_id: selected.id, content: noteText, color: noteColor, created_at: new Date().toISOString() }, ...p]);
                          }
                          setNoteText("");
                        }}
                        sx={{ background: "#6366F1", textTransform: "none", borderRadius: "8px", "&:hover": { background: "#4F46E5" }, px: 2.5, fontSize: "12.5px", fontWeight: 700 }}>
                        Save
                      </Button>
                    </Box>
                  </Box>
                  {notesLoading
                    ? <Typography sx={{ textAlign: "center", py: 2, color: C.textMuted, fontSize: "13px" }}>Loading notes…</Typography>
                    : savedNotes.length === 0
                      ? <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 1 }}>No notes yet — add one above</Typography>
                      : (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                          {savedNotes.map((n, i) => (
                            <Box key={n.id || i} sx={{ background: n.color || "#FEF9C3", borderRadius: "10px", p: 2, boxShadow: "0 2px 8px rgba(0,0,0,.07)", border: `1px solid ${n.color || "#FEF9C3"}` }}>
                              {n.title && <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#0F172A", mb: .5 }}>{n.title}</Typography>}
                              <Typography sx={{ fontSize: "13px", color: "#374151", fontWeight: 500, whiteSpace: "pre-wrap" }}>{n.content || n.text}</Typography>
                              <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
                                <Typography sx={{ fontSize: "11px", color: C.textMuted }}>{n.created_at ? new Date(n.created_at).toLocaleString() : ""}</Typography>
                                <IconButton size="small"
                                  onClick={async () => {
                                    try { if (n.id && typeof n.id === "number" && n.id < 1e12) await api.delete(`/deals/${selected.id}/notes/${n.id}`); } catch { }
                                    setSavedNotes(p => p.filter((_, j) => j !== i));
                                    setTimeout(() => loadTimeline(selected.id), 300);
                                  }}
                                  sx={{ p: .3, color: C.textMuted, "&:hover": { color: C.danger } }}>
                                  <CloseIcon sx={{ fontSize: 13 }} />
                                </IconButton>
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      )
                  }
                </Box>
              </Box>

              {/* Open Activities */}
              <SectionCard title="⚡ Open Activities" bg="linear-gradient(135deg,#EFF6FF,#DBEAFE)" titleColor="#1E40AF"
                action={
                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Button size="small" variant="outlined" onClick={() => setTaskModal(true)} sx={{ textTransform: "none", fontSize: "11.5px", borderColor: "#BFDBFE", color: "#1E40AF", borderRadius: "8px", "&:hover": { background: "#DBEAFE" } }}>+ Task</Button>
                    <Box sx={{ position: "relative" }}>
                      <Button size="small" variant="outlined" onClick={() => setCallDropOpen(p => !p)} sx={{ textTransform: "none", fontSize: "11.5px", borderColor: "#BFDBFE", color: "#1E40AF", borderRadius: "8px", "&:hover": { background: "#DBEAFE" } }}>+ Call</Button>
                      {callDropOpen && (
                        <>
                          <Box onClick={() => setCallDropOpen(false)} sx={{ position: "fixed", inset: 0, zIndex: 9998 }} />
                          <Box sx={{ position: "absolute", top: "calc(100% + 6px)", right: 0, background: "#fff", border: "1px solid #E2E8F0", borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,.15)", zIndex: 9999, minWidth: 190, overflow: "hidden" }}>
                            {[{ label: "Schedule a call", emoji: "📅", type: "schedule" }, { label: "Log a call", emoji: "📋", type: "log" }, { label: "Call now", emoji: "📞", type: "now" }].map((opt, idx) => (
                              <Box key={opt.label} onClick={() => { setCallDropOpen(false); setCallForm({ call_for: "Contact", call_for_val: selected.contact_name || "", related_to: "Deal", related_to_val: selected.deal_name || "", call_type: "Outbound", status: opt.type === "log" ? "Completed" : "Scheduled", start_time: new Date().toISOString().slice(0, 16), duration_min: "00", duration_sec: "00", subject: opt.type === "schedule" ? `Call scheduled with ${selected.contact_name || ""}` : `Outgoing call to ${selected.contact_name || ""}`, reminder: "None", purpose: "-None-" }); setCallModal(opt.type); }} sx={{ px: 2, py: 1.2, cursor: "pointer", display: "flex", alignItems: "center", gap: 1.5, borderBottom: idx < 2 ? "1px solid #F1F5F9" : "none", "&:hover": { background: "#EFF6FF" } }}>
                                <Typography sx={{ fontSize: 15 }}>{opt.emoji}</Typography>
                                <Typography sx={{ fontSize: "13px", fontWeight: 500, color: "#374151" }}>{opt.label}</Typography>
                              </Box>
                            ))}
                          </Box>
                        </>
                      )}
                    </Box>
                  </Box>
                }>
                {tasks.length === 0 && calls.length === 0
                  ? (
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: 4, gap: 0.5 }}>
                      <Typography sx={{ fontSize: 28 }}>⚡</Typography>
                      <Typography sx={{ fontSize: "13px", color: C.textMuted, fontWeight: 500 }}>No open activities</Typography>
                      <Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>Add a task or log a call to get started</Typography>
                    </Box>
                  )
                  : (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      {tasks.map((t, i) => (
                        <Box key={t.id || i} sx={{ display: "flex", alignItems: "center", gap: 2, p: 1.5, borderRadius: "8px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                          <Checkbox size="small" sx={{ p: 0, color: "#BFDBFE", "&.Mui-checked": { color: "#1E40AF" } }} />
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontSize: "13px", fontWeight: 600, color: C.text }}>{t.subject}</Typography>
                            <Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>Due: {t.dueDate || t.due_date || "—"} · {t.priority}</Typography>
                          </Box>
                          <IconButton size="small" onClick={async () => {
                            try { await api.delete(`/deals/${selected.id}/tasks/${t.id}`); } catch { }
                            setTasks(p => p.filter((_, j) => j !== i));
                            setTimeout(() => loadTimeline(selected.id), 300);
                          }} sx={{ color: C.textMuted, "&:hover": { color: C.danger, background: "#FEF2F2" }, borderRadius: "6px" }}>
                            <CloseIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                        </Box>
                      ))}
                      {calls.map((c, i) => (
                        <Box key={c.id || i} sx={{ display: "flex", alignItems: "center", gap: 2, p: 1.5, borderRadius: "8px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                          <Typography sx={{ fontSize: 18 }}>📞</Typography>
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontSize: "13px", fontWeight: 600, color: C.text }}>{c.subject || "Call"}</Typography>
                            <Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>{c.callDate || c.call_date || "—"} · {c.status || "—"}</Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  )
                }
              </SectionCard>

              {/* Emails */}
              <SectionCard title="📧 Emails" bg="linear-gradient(135deg,#F0FDF4,#DCFCE7)" titleColor="#166534"
                action={<Button size="small" variant="outlined" onClick={() => { setEmailValidationError(""); setEmailForm({ to: selected.contact_name || "", subject: "", body: "" }); setEmailModal(true); }} sx={{ textTransform: "none", fontSize: "12px", color: "#166534", borderRadius: "8px", borderColor: "#86EFAC", "&:hover": { background: "#DCFCE7" } }}>Compose Email</Button>}>
                {/* Tab bar */}
                <Box sx={{ display: "flex", borderBottom: "1px solid #E2E8F0", mb: 2 }}>
                  {[["mails","Mails"], ["drafts","Drafts"], ["scheduled","Scheduled"]].map(([key, label]) => {
                    const cnt = emails.filter(e => e.email_type === (key === "mails" ? "sent" : key) || (key === "mails" && !e.email_type)).length;
                    const active = emailTab === key;
                    return (
                      <Box key={key} onClick={() => setEmailTab(key)} sx={{ px: 2, py: 1, fontSize: "13px", fontWeight: active ? 700 : 500, color: active ? "#166534" : C.textMuted, borderBottom: active ? "2px solid #166534" : "2px solid transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 0.8 }}>
                        {label}
                        {cnt > 0 && <Box component="span" sx={{ fontSize: "10px", fontWeight: 800, background: active ? "#166534" : "#E2E8F0", color: active ? "#fff" : "#64748B", px: 0.8, py: "1px", borderRadius: "10px" }}>{cnt}</Box>}
                      </Box>
                    );
                  })}
                </Box>
                {/* Email list filtered by tab */}
                {(() => {
                  const tabEmails = emails.filter(e => {
                    if (emailTab === "mails") return e.email_type === "sent" || !e.email_type;
                    if (emailTab === "drafts") return e.email_type === "draft";
                    if (emailTab === "scheduled") return e.email_type === "scheduled";
                    return true;
                  });
                  if (tabEmails.length === 0) return (
                    <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 2 }}>
                      {emailTab === "drafts" ? "No drafts saved" : emailTab === "scheduled" ? "No scheduled emails" : "No emails sent yet"}
                    </Typography>
                  );
                  return tabEmails.map((e, i) => (
                    <Box key={e.id || i} onClick={() => setViewEmailModal(e)} sx={{ p: 1.8, borderRadius: "10px", background: e.email_type === "draft" ? "#FFFBEB" : "#F0FDF4", border: `1px solid ${e.email_type === "draft" ? "#FDE68A" : e.email_type === "scheduled" ? "#BFDBFE" : "#86EFAC"}`, mb: 1, cursor: "pointer", "&:hover": { boxShadow: "0 2px 8px rgba(0,0,0,.08)", transform: "translateY(-1px)" }, transition: "all .15s" }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 0.5 }}>
                        <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#166534" }}>{e.subject || "(No subject)"}</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          {e.email_type === "draft" && <Box component="span" sx={{ fontSize: "9.5px", fontWeight: 800, background: "#FEF3C7", color: "#92400E", px: 1, py: "2px", borderRadius: "8px", border: "1px solid #FDE68A" }}>DRAFT</Box>}
                          {e.email_type === "scheduled" && <Box component="span" sx={{ fontSize: "9.5px", fontWeight: 800, background: "#DBEAFE", color: "#1E40AF", px: 1, py: "2px", borderRadius: "8px", border: "1px solid #BFDBFE" }}>SCHEDULED</Box>}
                          {(!e.email_type || e.email_type === "sent") && <Box component="span" sx={{ fontSize: "9.5px", fontWeight: 800, background: "#D1FAE5", color: "#065F46", px: 1, py: "2px", borderRadius: "8px", border: "1px solid #6EE7B7" }}>SENT</Box>}
                        </Box>
                      </Box>
                      <Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>To: {e.to || "—"}</Typography>
                      <Typography sx={{ fontSize: "11px", color: "#94A3B8", mt: 0.3 }}>
                        {e.email_type === "scheduled" ? `⏰ Scheduled: ${new Date(e.sent_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}` : new Date(e.sent_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                      </Typography>
                      {e.attachments?.length > 0 && <Typography sx={{ fontSize: "11px", color: "#64748B", mt: 0.3 }}>📎 {e.attachments.length} attachment{e.attachments.length > 1 ? "s" : ""}</Typography>}
                    </Box>
                  ));
                })()}
              </SectionCard>

              {/* Email View Modal */}
              {viewEmailModal && (
                <Box onClick={() => setViewEmailModal(null)} sx={{ position: "fixed", inset: 0, zIndex: 9990, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Box onClick={e => e.stopPropagation()} sx={{ background: "#fff", borderRadius: "16px", width: "min(600px,94vw)", maxHeight: "80vh", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.25)", display: "flex", flexDirection: "column" }}>
                    <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#fff" }}>{viewEmailModal.subject || "(No subject)"}</Typography>
                      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                        {viewEmailModal.email_type === "draft" && (
                          <Button size="small" onClick={() => { setEmailForm({ to: viewEmailModal.to || "", subject: viewEmailModal.subject || "", body: viewEmailModal.body || "" }); setEmailToList(viewEmailModal.to_emails || []); setViewEmailModal(null); setEmailModal(true); }} sx={{ textTransform: "none", fontSize: "11.5px", background: "rgba(255,255,255,.2)", color: "#fff", borderRadius: "8px", "&:hover": { background: "rgba(255,255,255,.3)" } }}>✏️ Edit Draft</Button>
                        )}
                        <IconButton onClick={() => setViewEmailModal(null)} size="small" sx={{ color: "rgba(255,255,255,.8)", "&:hover": { background: "rgba(255,255,255,.15)" }, borderRadius: "8px" }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
                      </Box>
                    </Box>
                    <Box sx={{ p: 3, overflowY: "auto", flex: 1 }}>
                      <Box sx={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: "8px 12px", mb: 2, p: 2, background: "#F8FAFC", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                        {[["To", viewEmailModal.to], ["CC", viewEmailModal.cc], ["BCC", viewEmailModal.bcc], ["Date", viewEmailModal.email_type === "scheduled" ? `⏰ Scheduled: ${new Date(viewEmailModal.sent_at).toLocaleString("en-IN")}` : new Date(viewEmailModal.sent_at).toLocaleString("en-IN")]].filter(([, v]) => v).map(([l, v]) => (
                          <React.Fragment key={l}>
                            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", pt: 0.2 }}>{l}</Typography>
                            <Typography sx={{ fontSize: "12.5px", color: "#334155" }}>{v}</Typography>
                          </React.Fragment>
                        ))}
                      </Box>
                      <Box sx={{ p: 2, background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: "10px", minHeight: 120 }}>
                        <Typography sx={{ fontSize: "13.5px", color: "#374151", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{viewEmailModal.body || "(No body)"}</Typography>
                      </Box>
                      {viewEmailModal.attachments?.length > 0 && (
                        <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                          {viewEmailModal.attachments.map((att, i) => (
                            <Box key={i} sx={{ fontSize: "11.5px", background: "#F0FDF4", border: "1px solid #6EE7B7", borderRadius: "8px", px: 1.5, py: 0.5, color: "#065F46" }}>📎 {att}</Box>
                          ))}
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>
              )}

              {/* Quotes */}
              <SectionCard title="💬 Quotes" bg="linear-gradient(135deg,#F5F3FF,#EDE9FE)" titleColor="#5B21B6"
                action={
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button size="small" variant="outlined" onClick={() => { setQuoteEditId(null); setQuoteForm({ subject: "", quote_stage: "Draft", valid_until: "", contact_name: selected.contact_name || "", company_name: selected.company_name || "", currency: selected.currency || "INR", deal_name: selected.deal_name || "", deal_owner: selected.deal_owner || "", contact_address_street1: selected.address_street1 || "", contact_address_street2: selected.address_street2 || "", contact_address_city: selected.address_city || "", contact_address_state: selected.address_state || "", contact_address_country: selected.address_country || "", contact_address_pincode: selected.address_pincode || "", terms_and_conditions: "", document_setup_terms: "" }); setQuoteProducts([{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]); setQuoteTotals({ adjustment: "", discount: "", tax: "" }); setQuoteModal(true); }} sx={{ textTransform: "none", fontSize: "12px", color: "#5B21B6", borderRadius: "8px", borderColor: "#C4B5FD", "&:hover": { background: "#EDE9FE" } }}>New</Button>
                    <Button size="small" variant="outlined" onClick={() => { setAssignQuoteSearch(""); setAssignQuoteModal(true); loadAllQuotes(); }} sx={{ textTransform: "none", fontSize: "12px", color: "#5B21B6", borderRadius: "8px", borderColor: "#C4B5FD", "&:hover": { background: "#EDE9FE" } }}>Assign</Button>
                  </Box>
                }>
                {quotes.length === 0 ? <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 2 }}>No records found</Typography>
                  : quotes.map((q, i) => {
                    const openEdit = () => {
                      const prods = (() => { try { return JSON.parse(q.productsJson || q.products_json || "[]"); } catch { return []; } })();
                      setQuoteEditId(q.id || null);
                      setQuoteForm({ subject: q.subject || "", quote_stage: q.quoteStage || q.quote_stage || "Draft", valid_until: q.validUntil || q.valid_until || "", contact_name: q.contactName || q.contact_name || selected.contact_name || "", company_name: q.companyName || q.company_name || selected.company_name || "", currencyCode: q.currencyCode || q.currency || selected.currency || "INR", deal_name: selected.deal_name || "", deal_owner: selected.deal_owner || "", contact_address_street1: q.contactAddressStreet1 || selected.address_street1 || "", contact_address_street2: q.contactAddressStreet2 || selected.address_street2 || "", contact_address_city: q.contactAddressCity || selected.address_city || "", contact_address_state: q.contactAddressState || selected.address_state || "", contact_address_country: q.contactAddressCountry || selected.address_country || "", contact_address_pincode: q.contactAddressPincode || selected.address_pincode || "", terms_and_conditions: q.termsAndConditions || q.terms_and_conditions || "", document_setup_terms: "" });
                      setQuoteProducts(prods.length ? prods.map(p => ({ product_name: p.product_name || "", quantity: p.quantity || "", list_price: p.list_price || "", discount: p.discount || "", tax: p.tax || "", total: p.total || "" })) : [{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]);
                      setQuoteTotals({ adjustment: q.adjustment || "", discount: q.discount || "", tax: q.taxAmount || "" });
                      setQuoteModal(true);
                    };
                    return (
                    <Box key={q.id || i} sx={{ p: 1.5, borderRadius: "8px", background: "#F5F3FF", border: "1px solid #C4B5FD", mb: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.8 }}>
                        <Box><Typography sx={{ fontSize: "13px", fontWeight: 600 }}>{q.subject || "Quote #" + (i + 1)}</Typography><Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>Stage: {q.quoteStage || q.quote_stage || "Draft"} · Valid: {q.validUntil || q.valid_until || "—"}</Typography></Box>
                        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                          <Chip label={q.quoteStage || q.quote_stage || "Draft"} size="small" sx={{ background: "#EDE9FE", color: "#5B21B6", fontWeight: 700, fontSize: "10px" }} />
                          <Button size="small" onClick={openEdit} sx={{ textTransform: "none", fontSize: "11px", color: "#5B21B6", borderRadius: "6px", border: "1px solid #C4B5FD", py: 0.3, "&:hover": { background: "#EDE9FE" } }}>Edit</Button>
                        </Box>
                      </Box>
                      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                        <Button size="small" variant="outlined" onClick={() => { const prods = (() => { try { return JSON.parse(q.productsJson || q.products_json || "[]"); } catch { return []; } })(); setSoEditId(null); setSoForm({ subject: q.subject ? `SO-${q.subject}` : "", status: "Draft", so_creation_date: new Date().toISOString().split("T")[0], due_date: "", contact_name: q.contactName || q.contact_name || selected.contact_name || "", company_name: q.companyName || q.company_name || selected.company_name || "", terms_and_conditions: q.termsAndConditions || q.terms_and_conditions || "", quote_name: q.subject || "" }); setSoProducts(prods.length ? prods : [{ product_name: "", quantity: "", list_price: "", discount: "", total: "" }]); setSoModal(true); }} sx={{ textTransform: "none", fontSize: "11px", color: "#065F46", borderColor: "#6EE7B7", borderRadius: "6px", py: 0.3, "&:hover": { background: "#D1FAE5" } }}>→ Create SO</Button>
                        <Button size="small" variant="outlined" onClick={() => { const prods = (() => { try { return JSON.parse(q.productsJson || q.products_json || "[]"); } catch { return []; } })(); setQuoteEditId(null); setQuoteForm({ subject: `Copy of ${q.subject || "Quote"}`, quote_stage: "Draft", valid_until: q.validUntil || q.valid_until || "", contact_name: q.contactName || q.contact_name || selected.contact_name || "", company_name: q.companyName || q.company_name || selected.company_name || "", currency: q.currency || selected.currency || "INR", deal_name: selected.deal_name || "", deal_owner: selected.deal_owner || "", contact_address_street1: selected.address_street1 || "", contact_address_street2: selected.address_street2 || "", contact_address_city: selected.address_city || "", contact_address_state: selected.address_state || "", contact_address_country: selected.address_country || "", contact_address_pincode: selected.address_pincode || "", terms_and_conditions: q.termsAndConditions || q.terms_and_conditions || "", document_setup_terms: "" }); setQuoteProducts(prods.length ? prods.map(p => ({ ...p })) : [{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]); setQuoteTotals({ adjustment: "", discount: "", tax: "" }); setQuoteModal(true); }} sx={{ textTransform: "none", fontSize: "11px", color: "#5B21B6", borderColor: "#C4B5FD", borderRadius: "6px", py: 0.3, "&:hover": { background: "#EDE9FE" } }}>Copy to New</Button>
                      </Box>
                    </Box>
                  );})}
              </SectionCard>

              {/* Sales Orders */}
              <SectionCard title="📋 Sales Orders" bg="linear-gradient(135deg,#ECFDF5,#D1FAE5)" titleColor="#065F46"
                action={<Button size="small" variant="outlined" onClick={() => { setSoEditId(null); setSoForm({ subject: "", status: "Draft", so_creation_date: new Date().toISOString().split("T")[0], due_date: "", contact_name: selected.contact_name || "", company_name: selected.company_name || "", terms_and_conditions: "" }); setSoProducts([{ product_name: "", quantity: "", list_price: "", discount: "", total: "" }]); setSoModal(true); }} sx={{ textTransform: "none", fontSize: "12px", color: "#065F46", borderRadius: "8px", borderColor: "#6EE7B7", "&:hover": { background: "#D1FAE5" } }}>New</Button>}>
                {salesOrders.length === 0 ? <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 2 }}>No records found</Typography>
                  : salesOrders.map((so, i) => {
                    const openSoEdit = () => {
                      const prods = (() => { try { return JSON.parse(so.productsJson || so.products_json || "[]"); } catch { return []; } })();
                      setSoEditId(so.id || null);
                      setSoForm({ subject: so.subject || "", status: so.status || "Draft", so_creation_date: so.soCreationDate || so.so_creation_date || new Date().toISOString().split("T")[0], due_date: so.dueDate || so.due_date || "", contact_name: so.contactName || so.contact_name || selected.contact_name || "", company_name: so.companyName || so.company_name || selected.company_name || "", terms_and_conditions: so.termsAndConditions || so.terms_and_conditions || "" });
                      setSoProducts(prods.length ? prods.map(p => ({ product_name: p.product_name || "", quantity: p.quantity || "", list_price: p.list_price || "", discount: p.discount || "", total: p.total || "" })) : [{ product_name: "", quantity: "", list_price: "", discount: "", total: "" }]);
                      setSoModal(true);
                    };
                    return (
                    <Box key={so.id || i} sx={{ p: 1.5, borderRadius: "8px", background: "#F0FDF4", border: "1px solid #86EFAC", mb: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.8 }}>
                        <Box><Typography sx={{ fontSize: "13px", fontWeight: 600 }}>{so.subject || "SO #" + (i + 1)}</Typography><Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>Status: {so.status || "—"} · {so.soCreationDate || so.so_creation_date || "—"}</Typography></Box>
                        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                          <Chip label={so.status || "Draft"} size="small" sx={{ background: "#D1FAE5", color: "#065F46", fontWeight: 700, fontSize: "10px" }} />
                          <Button size="small" onClick={openSoEdit} sx={{ textTransform: "none", fontSize: "11px", color: "#065F46", borderRadius: "6px", border: "1px solid #6EE7B7", py: 0.3, "&:hover": { background: "#D1FAE5" } }}>Edit</Button>
                        </Box>
                      </Box>
                      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                        <Button size="small" variant="outlined" onClick={() => { const prods = (() => { try { return JSON.parse(so.productsJson || so.products_json || "[]"); } catch { return []; } })(); const today = new Date().toISOString().split("T")[0]; const v = invoices.length + 1; setInvoiceEditId(null); setInvoiceForm({ subject: `${so.subject || selected.deal_name}_${today.replace(/-/g, "")}_V${v}`, invoice_status: "Draft", invoice_date: today, due_date: so.dueDate || so.due_date || "", contact_name: so.contactName || so.contact_name || selected.contact_name || "", company_name: so.companyName || so.company_name || selected.company_name || "", terms_and_conditions: so.termsAndConditions || so.terms_and_conditions || "", description: "" }); setInvoiceProducts(prods.length ? prods.map(p => ({ ...p, tax: p.tax || "" })) : [{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]); setInvoiceModal(true); }} sx={{ textTransform: "none", fontSize: "11px", color: "#9A3412", borderColor: "#FED7AA", borderRadius: "6px", py: 0.3, "&:hover": { background: "#FFF7ED" } }}>→ Generate Invoice</Button>
                        <Button size="small" variant="outlined" onClick={() => { const prods = (() => { try { return JSON.parse(so.productsJson || so.products_json || "[]"); } catch { return []; } })(); setSoForm({ subject: `Copy of ${so.subject || "SO"}`, status: "Draft", so_creation_date: new Date().toISOString().split("T")[0], due_date: so.dueDate || so.due_date || "", contact_name: so.contactName || so.contact_name || selected.contact_name || "", company_name: so.companyName || so.company_name || selected.company_name || "", terms_and_conditions: so.termsAndConditions || so.terms_and_conditions || "" }); setSoProducts(prods.length ? prods.map(p => ({ ...p })) : [{ product_name: "", quantity: "", list_price: "", discount: "", total: "" }]); setSoModal(true); }} sx={{ textTransform: "none", fontSize: "11px", color: "#065F46", borderColor: "#6EE7B7", borderRadius: "6px", py: 0.3, "&:hover": { background: "#D1FAE5" } }}>Copy to New</Button>
                      </Box>
                    </Box>
                  );})}
              </SectionCard>

              {/* BANT */}
              <SectionCard title="📊 BANT" bg="linear-gradient(135deg,#F5F3FF,#EDE9FE)" titleColor="#5B21B6"
                action={<Button size="small" variant="outlined" onClick={() => { setBantEditId(null); setBantForm(f => ({ ...f, company: selected.company_name || "", company_name: selected.company_name || "", bant_owner: selected.deal_owner || "Pre-Sales", related_to_lead: selected.deal_name || "" })); setBantModal(true); }} sx={{ textTransform: "none", fontSize: "12px", color: "#5B21B6", borderRadius: "8px", borderColor: "#C4B5FD", "&:hover": { background: "#EDE9FE" } }}>New</Button>}>
                {bants.length === 0 ? <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 2 }}>No records found</Typography>
                  : bants.map((b, i) => {
                    const openBantEdit = () => {
                      setBantEditId(b.id || null);
                      setBantForm({
                        company: b.company || b.company_name || "", bant_status: b.bant_status || "-None-", bant_owner: b.bant_owner || "Pre-Sales", bant_owner2: b.bant_owner2 || "-None-",
                        mobile: b.mobile || "", related_to_lead: b.related_to_lead || selected.deal_name || "", industry: b.industry || "", job_title: b.job_title || "", lead_email: b.lead_email || "", source_name: b.source_name || "",
                        company_name: b.company_name || b.company || "", iot_use_case: b.iot_use_case || "None", is_decision_maker: b.is_decision_maker || "-None-",
                        tor_buyers_persona: b.tor_buyers_persona || "-None-", turnover: b.turnover || "", employee_count: b.employee_count || "", products_and_services: b.products_and_services || "",
                        org_priorities: b.org_priorities || "", business_driving: b.business_driving || "", why_now: b.why_now || "", iot_use_case_need: b.iot_use_case_need || "",
                        kras: b.kras || "", challenges: b.challenges || "", improvement_kpis: b.improvement_kpis || "", tried_iot_before: b.tried_iot_before || "-None-",
                      });
                      setBantModal(true);
                    };
                    return (
                    <Box key={b.id || i} sx={{ p: 1.5, borderRadius: "8px", background: "#F5F3FF", border: "1px solid #C4B5FD", mb: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Box><Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#5B21B6" }}>{b.company_name || b.company || "BANT #" + (i + 1)}</Typography><Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>Status: {b.bant_status || "—"} · Owner: {b.bant_owner || "—"}</Typography></Box>
                        <Button size="small" onClick={openBantEdit} sx={{ textTransform: "none", fontSize: "11px", color: "#5B21B6", borderRadius: "6px", border: "1px solid #C4B5FD", py: 0.3, "&:hover": { background: "#EDE9FE" } }}>Edit</Button>
                      </Box>
                    </Box>
                  );})}
              </SectionCard>

              {/* Invoices */}
              <SectionCard title="🧾 Invoices" bg="linear-gradient(135deg,#FFF7ED,#FED7AA)" titleColor="#9A3412"
                action={<Button size="small" variant="outlined" onClick={() => { const today = new Date().toISOString().split("T")[0]; const v = (invoices.filter(inv => inv.subject?.startsWith(selected.deal_name)).length + 1); setInvoiceEditId(null); setInvoiceForm({ subject: `${selected.deal_name}_${today.replace(/-/g, "")}_V${v}`, invoice_status: "Draft", invoice_date: today, due_date: "", contact_name: selected.contact_name || "", company_name: selected.company_name || "", terms_and_conditions: "", description: "" }); setInvoiceProducts([{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]); setInvoiceModal(true); }} sx={{ textTransform: "none", fontSize: "12px", color: "#9A3412", borderRadius: "8px", borderColor: "#FED7AA", "&:hover": { background: "#FED7AA" } }}>Generate Invoice</Button>}>
                {invoices.length === 0 ? <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 2 }}>No records found</Typography>
                  : invoices.map((inv, i) => {
                    const openInvEdit = () => {
                      const prods = (() => { try { return JSON.parse(inv.productsJson || inv.products_json || "[]"); } catch { return []; } })();
                      setInvoiceEditId(inv.id || null);
                      setInvoiceForm({ subject: inv.subject || "", invoice_status: inv.invoiceStatus || inv.invoice_status || "Draft", invoice_date: inv.invoiceDate || inv.invoice_date || "", due_date: inv.dueDate || inv.due_date || "", contact_name: inv.contactName || inv.contact_name || selected.contact_name || "", company_name: inv.companyName || inv.company_name || selected.company_name || "", terms_and_conditions: inv.termsAndConditions || inv.terms_and_conditions || "", description: inv.description || "" });
                      setInvoiceProducts(prods.length ? prods.map(p => ({ product_name: p.product_name || "", quantity: p.quantity || "", list_price: p.list_price || "", discount: p.discount || "", tax: p.tax || "", total: p.total || "" })) : [{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]);
                      setInvoiceModal(true);
                    };
                    return (
                    <Box key={inv.id || i} sx={{ p: 1.5, borderRadius: "8px", background: "#FFF7ED", border: "1px solid #FED7AA", mb: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.8 }}>
                        <Box><Typography sx={{ fontSize: "13px", fontWeight: 600 }}>{inv.subject || "Invoice #" + (i + 1)}</Typography><Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>Status: {inv.invoiceStatus || inv.invoice_status || "—"} · Due: {inv.dueDate || inv.due_date || "—"}</Typography></Box>
                        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                          <Chip label={inv.invoiceStatus || inv.invoice_status || "Draft"} size="small" sx={{ background: "#FED7AA", color: "#9A3412", fontWeight: 700, fontSize: "10px" }} />
                          <Button size="small" onClick={openInvEdit} sx={{ textTransform: "none", fontSize: "11px", color: "#9A3412", borderRadius: "6px", border: "1px solid #FED7AA", py: 0.3, "&:hover": { background: "#FFF7ED" } }}>Edit</Button>
                        </Box>
                      </Box>
                      <Button size="small" variant="outlined" onClick={() => { const prods = (() => { try { return JSON.parse(inv.productsJson || inv.products_json || "[]"); } catch { return []; } })(); const today = new Date().toISOString().split("T")[0]; const v = invoices.length + 1; setInvoiceEditId(null); setInvoiceForm({ subject: `${selected.deal_name}_${today.replace(/-/g, "")}_V${v}`, invoice_status: "Draft", invoice_date: today, due_date: inv.dueDate || inv.due_date || "", contact_name: inv.contactName || inv.contact_name || selected.contact_name || "", company_name: inv.companyName || inv.company_name || selected.company_name || "", terms_and_conditions: inv.termsAndConditions || inv.terms_and_conditions || "", description: inv.description || "" }); setInvoiceProducts(prods.length ? prods.map(p => ({ ...p })) : [{ product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }]); setInvoiceModal(true); }} sx={{ textTransform: "none", fontSize: "11px", color: "#9A3412", borderColor: "#FED7AA", borderRadius: "6px", py: 0.3, "&:hover": { background: "#FFF7ED" } }}>Copy to New</Button>
                    </Box>
                  );})}
              </SectionCard>

              {/* Upload Documents */}
              <SectionCard title="📁 Upload Documents" bg="linear-gradient(135deg,#F5F3FF,#EDE9FE)" titleColor="#5B21B6"
                action={
                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Button size="small" variant="contained" onClick={async () => { setDocSetupSaving(true); try { localStorage.setItem(`deal_doc_terms_${selected.id}`, docSetupTerms); await new Promise(r => setTimeout(r, 300)); show("Saved!"); } catch { show("Save failed", "error"); } setDocSetupSaving(false); }} disabled={docSetupSaving} sx={{ textTransform: "none", fontSize: "12px", background: "#5B21B6", color: "#fff", borderRadius: "8px", "&:hover": { background: "#4C1D95" }, px: 2.5 }}>{docSetupSaving ? "Saving…" : "Save"}</Button>
                    <Button size="small" component="label" disabled={docUploading} startIcon={docUploading ? <CircularProgress size={12} color="inherit" /> : null} sx={{ textTransform: "none", fontSize: "12px", color: "#5B21B6", borderRadius: "8px", border: "1px dashed #C4B5FD", px: 2, "&:hover": { background: "#F5F3FF" } }}>
                      {docUploading ? "Uploading…" : "+ Upload File"}
                      <input hidden type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg"
                        onChange={async e => {
                          const files = Array.from(e.target.files);
                          if (!files.length) return;
                          setDocUploading(true);
                          for (const file of files) {
                            try {
                              const fd = new FormData();
                              fd.append("file", file);
                              fd.append("uploadedBy", selected.deal_owner || "Me");
                              const r = await api.post(`/deals/${selected.id}/attachments`, fd, { headers: { "Content-Type": "multipart/form-data" } });
                              setAttachments(p => [r.data, ...p]);
                              setTimeout(() => loadTimeline(selected.id), 300);
                            } catch { show("Upload failed", "error"); }
                          }
                          setDocUploading(false);
                          show("Document(s) uploaded!");
                          e.target.value = "";
                        }}
                      />
                    </Button>
                  </Box>
                }>
                {/* Terms & Conditions */}
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Document Terms &amp; Conditions</Typography>
                  <TextField size="small" fullWidth multiline rows={4} placeholder="Enter document-level terms and conditions…" value={docSetupTerms} onChange={e => setDocSetupTerms(e.target.value)} sx={inputSx} />
                </Box>

                {/* Files list — uses real backend attachments */}
                {attachLoading ? (
                  <Typography sx={{ textAlign: "center", py: 2, color: C.textMuted, fontSize: "13px" }}>Loading…</Typography>
                ) : attachments.length === 0 ? (
                  <Box sx={{ py: 3, textAlign: "center", border: "1.5px dashed #DDD6FE", borderRadius: "10px", background: "#FAFAF9" }}>
                    <Typography sx={{ fontSize: 26, mb: 0.5 }}>📂</Typography>
                    <Typography sx={{ fontSize: "12.5px", color: C.textMuted, fontWeight: 500 }}>No documents uploaded yet</Typography>
                    <Typography sx={{ fontSize: "11px", color: C.textMuted }}>PDF, Word, Excel, PPT, images supported</Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {attachments.map((a, i) => (
                      <Box key={a.id || i} sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.2, borderRadius: "8px", background: "#F5F3FF", border: "1px solid #EDE9FE" }}>
                        <Typography sx={{ fontSize: 20, flexShrink: 0 }}>{a.fileType?.includes("pdf") ? "📄" : a.fileType?.includes("image") ? "🖼️" : "📎"}</Typography>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: "#3B0764", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.fileOriginalName || a.file_original_name || a.fileName || a.file_name}</Typography>
                          <Typography sx={{ fontSize: "10.5px", color: C.textMuted }}>{a.fileSize ? `${(a.fileSize / 1024).toFixed(1)} KB` : ""}{a.fileSize ? " · " : ""}{a.uploadedBy || a.uploaded_by || "Me"}</Typography>
                        </Box>
                        <Box sx={{ display: "flex", gap: .5 }}>
                          <IconButton size="small" component="a" href={`${api.defaults?.baseURL || ""}/deals/attachments/download/${a.fileName || a.file_name}`} download={a.fileOriginalName || a.file_original_name} sx={{ color: "#5B21B6", background: "#EDE9FE", borderRadius: "6px", p: .5, "&:hover": { background: "#DDD6FE" } }}><DownloadIcon sx={{ fontSize: 14 }} /></IconButton>
                          <IconButton size="small" onClick={async () => { try { await api.delete(`/deals/${selected.id}/attachments/${a.id}`); } catch { } setAttachments(p => p.filter((_, j) => j !== i)); setTimeout(() => loadTimeline(selected.id), 300); }} sx={{ color: C.textMuted, "&:hover": { color: C.danger, background: "#FEF2F2" }, borderRadius: "6px", p: .5 }}><CloseIcon sx={{ fontSize: 13 }} /></IconButton>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </SectionCard>

              {/* Additional Contacts */}
              <SectionCard title="👤 Additional Contacts" bg="linear-gradient(135deg,#EFF6FF,#DBEAFE)" titleColor="#1E40AF"
                action={
                  <Button size="small" onClick={() => { setContactEditForm({ contact_name: selected.contact_name || "", secondary_contacts: selected.secondary_contacts || "", deal_owner: selected.deal_owner || "", manager: selected.manager || "" }); setContactEditOpen(true); }}
                    sx={{ textTransform: "none", fontSize: "12px", color: "#1E40AF", borderRadius: "8px", border: "1px solid #BFDBFE", "&:hover": { background: "#DBEAFE" }, px: 2 }}>
                    Edit
                  </Button>
                }>
                {contactEditOpen ? (
                  <Box>
                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", mb: 2 }}>
                      {[["Contact Name", "contact_name", "Contact person"], ["Secondary Contacts", "secondary_contacts", "Secondary contact number"], ["Deal Owner", "deal_owner", "Owner name"], ["Manager", "manager", "Manager name"]].map(([label, key, placeholder]) => (
                        <Box key={key}>
                          <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#1E40AF", textTransform: "uppercase", mb: 0.5, letterSpacing: ".04em" }}>{label}</Typography>
                          <TextField size="small" fullWidth placeholder={placeholder} value={contactEditForm[key]} onChange={e => setContactEditForm(p => ({ ...p, [key]: e.target.value }))}
                            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#BFDBFE" }, "&:hover fieldset": { borderColor: "#3B82F6" }, "&.Mui-focused fieldset": { borderColor: "#1E40AF" } } }} />
                        </Box>
                      ))}
                    </Box>
                    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                      <Button size="small" onClick={() => setContactEditOpen(false)} sx={{ textTransform: "none", fontSize: "12px", color: "#6B7280", borderRadius: "8px", border: "1px solid #E5E7EB", "&:hover": { background: "#F9FAFB" }, px: 2 }}>Cancel</Button>
                      <Button size="small" variant="contained" disabled={contactEditSaving}
                        onClick={async () => {
                          setContactEditSaving(true);
                          try {
                            const updates = { contact_name: contactEditForm.contact_name, secondary_contacts: contactEditForm.secondary_contacts, deal_owner: contactEditForm.deal_owner, manager: contactEditForm.manager };
                            await api.put(`/deals/update/${selected.id}`, toBackendPayload({ ...selected, ...updates }));
                            setSelected(s => ({ ...s, ...updates }));
                            setContactEditOpen(false);
                            show("Contact details updated!");
                          } catch { show("Update failed", "error"); }
                          setContactEditSaving(false);
                        }}
                        sx={{ textTransform: "none", fontSize: "12px", background: "#1E40AF", color: "#fff", borderRadius: "8px", "&:hover": { background: "#1E3A8A" }, px: 2.5 }}>
                        {contactEditSaving ? "Saving…" : "Save"}
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                    <InfoBox label="Contact Name" value={selected.contact_name} />
                    <InfoBox label="Secondary Contacts" value={selected.secondary_contacts} />
                    <InfoBox label="Deal Owner" value={selected.deal_owner} />
                    <InfoBox label="Manager" value={selected.manager} />
                  </Box>
                )}
              </SectionCard>

            </Box>
          )}

          {/* ── TIMELINE TAB ── */}
          {detailTab === "timeline" && (
            <Box>
              <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", p: 2, mb: 2, display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <Typography sx={{ fontSize: "12px", fontWeight: 700, color: C.textSub, mr: 1 }}>Filter:</Typography>
                {["ALL", "DEAL_CREATED", "STAGE_CHANGE", "TASK", "CALL", "NOTE", "QUOTE", "INVOICE", "SALES_ORDER", "ATTACHMENT"].map(f => {
                  const cfg = TIMELINE_CONFIG[f] || { emoji: "📌", color: C.primary };
                  const count = f === "ALL" ? timeline.length : timeline.filter(e => e.type === f).length;
                  return (
                    <Box key={f} onClick={() => setTimelineFilter(f)} sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1.5, py: 0.5, borderRadius: "20px", cursor: "pointer", border: "1.5px solid", borderColor: timelineFilter === f ? cfg.color : "#E2E8F0", background: timelineFilter === f ? cfg.color + "15" : "#F8FAFC", transition: "all .15s", "&:hover": { borderColor: cfg.color, background: cfg.color + "10" } }}>
                      {f !== "ALL" && <Typography sx={{ fontSize: 12 }}>{cfg.emoji}</Typography>}
                      <Typography sx={{ fontSize: "11.5px", fontWeight: timelineFilter === f ? 700 : 500, color: timelineFilter === f ? cfg.color : C.textSub }}>
                        {f === "ALL" ? "All" : f.replace("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase())}
                      </Typography>
                      {count > 0 && <Typography sx={{ fontSize: "10px", fontWeight: 800, color: timelineFilter === f ? cfg.color : C.textMuted, ml: 0.3 }}>({count})</Typography>}
                    </Box>
                  );
                })}
                <Box sx={{ ml: "auto" }}>
                  <Button size="small" onClick={() => loadTimeline(selected.id)} sx={{ textTransform: "none", fontSize: "12px", color: C.primary, borderRadius: "8px", border: "1px solid #D1FAE5", "&:hover": { background: "#D1FAE5" }, px: 1.5 }}>
                    🔄 Refresh
                  </Button>
                </Box>
              </Box>

              <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", p: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5 }}>
                  <Typography sx={{ fontSize: "14px", fontWeight: 800, color: C.text }}>Activity Timeline</Typography>
                  <Typography sx={{ fontSize: "12px", color: C.textMuted }}>{filteredTimeline.length} event{filteredTimeline.length !== 1 ? "s" : ""}</Typography>
                </Box>

                {timelineLoading ? (
                  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 6, gap: 1.5 }}>
                    <Box sx={{ width: 36, height: 36, borderRadius: "50%", border: `3px solid ${C.primary}`, borderTopColor: "transparent", animation: "spin 0.8s linear infinite", "@keyframes spin": { "0%": { transform: "rotate(0deg)" }, "100%": { transform: "rotate(360deg)" } } }} />
                    <Typography sx={{ fontSize: "13px", color: C.textMuted }}>Loading timeline…</Typography>
                  </Box>
                ) : filteredTimeline.length === 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 7, gap: 1 }}>
                    <Typography sx={{ fontSize: 40 }}>📋</Typography>
                    <Typography sx={{ fontSize: "13.5px", color: C.text, fontWeight: 700 }}>No activity yet</Typography>
                    <Typography sx={{ fontSize: "12px", color: C.textMuted, textAlign: "center" }}>
                      {timelineFilter === "ALL" ? "Add a task, call, note or move a stage to see events here" : `No ${timelineFilter.toLowerCase().replace("_", " ")} events found`}
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    {filteredTimeline.map((e, i) => {
                      const cfg = TIMELINE_CONFIG[e.type] || { emoji: "📌", color: "#6B7280" };
                      const formattedTime = e.occurredAt ? new Date(e.occurredAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
                      const isLast = i === filteredTimeline.length - 1;
                      const wfPending = !e.wfExecFlag;
                      const wfDone = e.wfExecFlag === "Y";
                      const hasRules = e.rulesApplied && e.rulesApplied.trim().length > 0;
                      return (
                        <Box key={e.id || i} sx={{ display: "flex", gap: 2 }}>
                          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                            <Box sx={{ width: 40, height: 40, borderRadius: "50%", background: cfg.color + "15", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid " + cfg.color + "30", fontSize: "17px", flexShrink: 0, boxShadow: "0 2px 8px " + cfg.color + "20" }}>{cfg.emoji}</Box>
                            {!isLast && <Box sx={{ width: "2px", flex: 1, minHeight: 20, background: "linear-gradient(to bottom, #E2E8F0, #F1F5F9)", my: "4px" }} />}
                          </Box>
                          <Box sx={{ flex: 1, pb: isLast ? 0 : 2.5 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 0.5 }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                                <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: C.text }}>{e.title}</Typography>
                                <Box sx={{ px: 1, py: "1px", borderRadius: "10px", background: cfg.color + "12", border: "1px solid " + cfg.color + "25" }}>
                                  <Typography sx={{ fontSize: "10px", fontWeight: 700, color: cfg.color }}>{e.type?.replace(/_/g, " ")}</Typography>
                                </Box>
                              </Box>
                              <Typography sx={{ fontSize: "11px", color: C.textMuted, flexShrink: 0, ml: 1 }}>{formattedTime}</Typography>
                            </Box>
                            {e.description && <Typography sx={{ fontSize: "12.5px", color: C.textSub, mb: 0.5, lineHeight: 1.5 }}>{e.description}</Typography>}
                            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center", mb: 0.5 }}>
                              {e.entity && <Box sx={{ background: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE", borderRadius: "20px", px: 1.2, py: "2px", fontSize: "10.5px", fontWeight: 700 }}>🏢 {e.entity}</Box>}
                              {e.subEntity && <Box sx={{ background: "#F0FDF4", color: "#15803D", border: "1px solid #BBF7D0", borderRadius: "20px", px: 1.2, py: "2px", fontSize: "10.5px", fontWeight: 700 }}>📂 {e.subEntity}</Box>}
                              {e.action && <Box sx={{ background: e.action === "added" ? "#ECFDF5" : "#FFF7ED", color: e.action === "added" ? "#059669" : "#D97706", border: "1px solid " + (e.action === "added" ? "#A7F3D0" : "#FED7AA"), borderRadius: "20px", px: 1.2, py: "2px", fontSize: "10.5px", fontWeight: 700 }}>{e.action === "added" ? "➕ added" : "✏️ updated"}</Box>}
                              {e.performedBy && <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}><Avatar sx={{ width: 18, height: 18, fontSize: 9, fontWeight: 800, background: avColor(e.performedBy) }}>{e.performedBy.charAt(0).toUpperCase()}</Avatar><Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>{e.performedBy}</Typography></Box>}
                              {e.meta && <Box sx={{ background: cfg.color + "10", color: cfg.color, border: "1px solid " + cfg.color + "25", borderRadius: "20px", px: 1.2, py: "2px", fontSize: "11px", fontWeight: 600 }}>{e.meta}</Box>}
                            </Box>
                            {(hasRules || wfDone) && (
                              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center", mt: 0.5 }}>
                                {hasRules && e.rulesApplied.split(",").map((rule, ri) => (<Box key={ri} sx={{ background: "#FDF4FF", color: "#7C3AED", border: "1px solid #E9D5FF", borderRadius: "20px", px: 1.2, py: "2px", fontSize: "10px", fontWeight: 700 }}>⚙️ {rule.trim()}</Box>))}
                                {wfDone && <Box sx={{ background: hasRules ? "#F0FDF4" : "#F8FAFC", color: hasRules ? "#059669" : "#6B7280", border: "1px solid " + (hasRules ? "#BBF7D0" : "#E2E8F0"), borderRadius: "20px", px: 1.2, py: "2px", fontSize: "10px", fontWeight: 700 }}>{hasRules ? "✅ Workflow Executed" : "✓ No Rule Matched"}</Box>}
                              </Box>
                            )}
                            {wfPending && <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}><Box sx={{ width: 6, height: 6, borderRadius: "50%", background: "#F59E0B" }} /><Typography sx={{ fontSize: "10px", color: "#D97706", fontWeight: 600 }}>Pending workflow check</Typography></Box>}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </Box>

        <StageTrackerDialog open={stageTrackerOpen} deal={selected} onClose={() => setStageTrackerOpen(false)} onStageChange={handleStageChange} dealStages={DEAL_STAGES} />

        {/* ── Assign Quote Modal ─────────────────────────────────────────────── */}
        <Dialog open={assignQuoteModal} onClose={() => setAssignQuoteModal(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "16px", maxHeight: "80vh" } }}>
          <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#5B21B6,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box>
              <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>📋 Assign Quote</Typography>
              <Typography sx={{ fontSize: "11.5px", color: "rgba(255,255,255,.7)", mt: 0.3 }}>Select a quote to link to this deal</Typography>
            </Box>
            <IconButton onClick={() => setAssignQuoteModal(false)} sx={{ color: "rgba(255,255,255,.8)", "&:hover": { background: "rgba(255,255,255,.15)" }, borderRadius: "8px" }}><CloseIcon /></IconButton>
          </Box>
          <Box sx={{ px: 2.5, pt: 2, pb: 1 }}>
            <TextField
              autoFocus fullWidth size="small" placeholder="Search by subject, deal, contact…"
              value={assignQuoteSearch} onChange={e => setAssignQuoteSearch(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: "#9AA0A6" }} /></InputAdornment> }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: "13.5px" } }}
            />
          </Box>
          <DialogContent sx={{ px: 2.5, py: 1, background: "#F8FAFC" }}>
            {allQuotesLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 6, gap: 1.5 }}>
                <CircularProgress size={24} sx={{ color: "#5B21B6" }} />
                <Typography sx={{ fontSize: "13px", color: "#64748B" }}>Loading quotes…</Typography>
              </Box>
            ) : (() => {
              const q = assignQuoteSearch.trim().toLowerCase();
              const filtered = allQuotesList.filter(qt =>
                !q || [qt.subject, qt.quoteNo, qt.dealName || qt.deal_name, qt.contactName || qt.contact_name, qt.companyName || qt.company_name]
                  .some(v => v?.toLowerCase().includes(q))
              );
              // Exclude quotes already assigned to this deal
              const alreadyAssigned = new Set(quotes.map(x => x.id));
              const available = filtered.filter(qt => !alreadyAssigned.has(qt.id));
              if (available.length === 0) return (
                <Box sx={{ py: 5, textAlign: "center" }}>
                  <Typography sx={{ fontSize: 32, mb: 1 }}>🔍</Typography>
                  <Typography sx={{ fontSize: "13.5px", color: "#64748B", fontWeight: 600 }}>
                    {allQuotesList.length === 0 ? "No quotes found in system" : "No matching quotes"}
                  </Typography>
                  <Typography sx={{ fontSize: "12px", color: "#94A3B8", mt: 0.5 }}>
                    {allQuotesList.length === 0 ? "Create a quote first from the Quotes module" : "Try a different search term"}
                  </Typography>
                </Box>
              );
              return (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1, py: 1 }}>
                  {available.map((qt) => {
                    const isAssigning = assigningQuoteId === qt.id;
                    const stageBg = qt.quoteStage === "Confirmed" || qt.quote_stage === "Confirmed" ? "#D1FAE5"
                      : qt.quoteStage === "Draft" || qt.quote_stage === "Draft" ? "#EDE9FE"
                      : qt.quoteStage === "Closed Won" || qt.quote_stage === "Closed Won" ? "#D1FAE5"
                      : "#FEF3C7";
                    const stageColor = qt.quoteStage === "Confirmed" || qt.quote_stage === "Confirmed" ? "#065F46"
                      : qt.quoteStage === "Draft" || qt.quote_stage === "Draft" ? "#5B21B6"
                      : "#92400E";
                    return (
                      <Box key={qt.id} sx={{ p: 1.8, borderRadius: "10px", background: "#fff", border: "1.5px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, "&:hover": { border: "1.5px solid #C4B5FD", background: "#FAFAFA" }, transition: "all .15s" }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.4 }}>
                            <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{qt.subject || "Untitled Quote"}</Typography>
                            <Box sx={{ px: 1, py: "2px", borderRadius: "20px", background: stageBg, flexShrink: 0 }}>
                              <Typography sx={{ fontSize: "10px", fontWeight: 700, color: stageColor }}>{qt.quoteStage || qt.quote_stage || "Draft"}</Typography>
                            </Box>
                          </Box>
                          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
                            {(qt.quoteNo || qt.sequenceNo) && <Typography sx={{ fontSize: "11px", color: "#059669", fontWeight: 700 }}>{qt.quoteNo || qt.sequenceNo}</Typography>}
                            {(qt.dealName || qt.deal_name) && <Typography sx={{ fontSize: "11px", color: "#64748B" }}>📁 {qt.dealName || qt.deal_name}</Typography>}
                            {(qt.contactName || qt.contact_name) && <Typography sx={{ fontSize: "11px", color: "#64748B" }}>👤 {qt.contactName || qt.contact_name}</Typography>}
                            {(qt.companyName || qt.company_name) && <Typography sx={{ fontSize: "11px", color: "#64748B" }}>🏢 {qt.companyName || qt.company_name}</Typography>}
                            {qt.grandTotal > 0 && <Typography sx={{ fontSize: "11px", color: "#059669", fontWeight: 600 }}>₹{Number(qt.grandTotal).toLocaleString()}</Typography>}
                          </Box>
                        </Box>
                        <Button
                          size="small" variant="contained" disabled={isAssigning}
                          onClick={() => handleAssignQuote(qt)}
                          sx={{ textTransform: "none", fontSize: "12px", fontWeight: 700, borderRadius: "8px", background: "#5B21B6", "&:hover": { background: "#4C1D95" }, px: 2, flexShrink: 0, minWidth: 70 }}
                        >
                          {isAssigning ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : "Assign"}
                        </Button>
                      </Box>
                    );
                  })}
                </Box>
              );
            })()}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, pt: 1, borderTop: "1px solid #E2E8F0", background: "#F8FAFC" }}>
            <Typography sx={{ fontSize: "11.5px", color: "#94A3B8", flex: 1 }}>
              {allQuotesLoading ? "Loading…" : `${allQuotesList.length} quote${allQuotesList.length !== 1 ? "s" : ""} in system`}
            </Typography>
            <Button onClick={() => setAssignQuoteModal(false)} sx={{ textTransform: "none", borderRadius: "8px", color: "#64748B", border: "1px solid #E2E8F0", px: 3, fontWeight: 600 }}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* BANT Modal */}
        <Dialog open={bantModal} onClose={() => setBantModal(false)} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: "20px", maxHeight: "92vh", overflow: "hidden" } }}>
          <Box sx={{ background: "linear-gradient(135deg,#1E1B4B,#3B3087,#5B21B6)", px: 3, py: 2.2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ width: 40, height: 40, borderRadius: "12px", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}><Typography sx={{ fontSize: 20 }}>📊</Typography></Box>
              <Box><Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#fff" }}>{bantEditId ? "Edit BANT" : "Create BANT"}</Typography><Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.65)" }}>for Deal: {selected?.deal_name}</Typography></Box>
            </Box>
            <IconButton onClick={() => setBantModal(false)} sx={{ color: "rgba(255,255,255,.75)", "&:hover": { background: "rgba(255,255,255,.15)" }, borderRadius: "10px" }}><CloseIcon /></IconButton>
          </Box>
          <DialogContent sx={{ p: 3, background: "#F8FAFC" }}>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "14px", p: 2.5, mb: 2.5 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#5B21B6", mb: 2, textTransform: "uppercase", letterSpacing: ".05em" }}>📊 BANT Information</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                {[["Company", "company", "text"], ["Related to Lead", "related_to_lead", "text"], ["Industry", "industry", "text"], ["Job Title", "job_title", "text"], ["Lead Email", "lead_email", "email"], ["Source Name", "source_name", "text"], ["Mobile", "mobile", "text"]].map(([label, field, type]) => (
                  <Box key={field}><Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: .5 }}>{label}</Typography><TextField size="small" fullWidth type={type} value={bantForm[field] || ""} onChange={e => setBantForm(p => ({ ...p, [field]: e.target.value }))} sx={inputSx} /></Box>
                ))}
                {[["BANT Status", "bant_status", ["-None-", "Qualified", "Not Qualified", "In Progress"]], ["BANT Owner", "bant_owner", ["Pre-Sales", "Sales", "Marketing", "Support"]], ["BANT Owner 2", "bant_owner2", ["-None-", "Pre-Sales", "Sales", "Marketing", "Support"]]].map(([label, field, opts]) => (
                  <Box key={field}><Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: .5 }}>{label}</Typography><FormControl size="small" fullWidth><Select value={bantForm[field] || ""} onChange={e => setBantForm(p => ({ ...p, [field]: e.target.value }))} sx={selSx} MenuProps={menuProps}>{opts.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
                ))}
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "14px", p: 2.5 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#065F46", mb: 2, textTransform: "uppercase", letterSpacing: ".05em" }}>🏢 Org Level</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#EF4444", textTransform: "uppercase", mb: .5 }}>Company Name *</Typography><TextField size="small" fullWidth value={bantForm.company_name || ""} onChange={e => setBantForm(p => ({ ...p, company_name: e.target.value }))} sx={inputSx} /></Box>
                {[["IoT Use Case Fitment?", "iot_use_case", ["None", "Tracking", "Monitoring", "Automation", "Predictive Maintenance"]], ["Is Decision Maker?", "is_decision_maker", ["-None-", "Yes", "No", "Influencer"]], ["Tor Buyers Persona", "tor_buyers_persona", ["-None-", "Champion", "Economic Buyer", "End User", "Gatekeeper"]], ["Tried IoT Before?", "tried_iot_before", ["-None-", "Yes", "No"]]].map(([label, field, opts]) => (
                  <Box key={field}><Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: .5 }}>{label}</Typography><FormControl size="small" fullWidth><Select value={bantForm[field] || ""} onChange={e => setBantForm(p => ({ ...p, [field]: e.target.value }))} sx={selSx} MenuProps={menuProps}>{opts.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
                ))}
                {[["Turnover (INR Cr)", "turnover"], ["Employee Count", "employee_count"]].map(([label, field]) => (
                  <Box key={field}><Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: .5 }}>{label}</Typography><TextField size="small" fullWidth value={bantForm[field] || ""} onChange={e => setBantForm(p => ({ ...p, [field]: e.target.value }))} sx={inputSx} /></Box>
                ))}
                {[["Products and Services", "products_and_services"], ["Org Priorities", "org_priorities"], ["Business Driving", "business_driving"], ["Why Now?", "why_now"], ["KRAs", "kras"], ["Challenges", "challenges"], ["Improvement KPIs", "improvement_kpis"], ["IoT Use Case Need", "iot_use_case_need"]].map(([label, field]) => (
                  <Box key={field} sx={{ gridColumn: "1 / -1" }}><Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: .5 }}>{label}</Typography><TextField size="small" fullWidth multiline rows={2} value={bantForm[field] || ""} onChange={e => setBantForm(p => ({ ...p, [field]: e.target.value }))} sx={inputSx} /></Box>
                ))}
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1.5, background: "#F8FAFC", borderTop: "1px solid #E2E8F0" }}>
            <Button onClick={() => setBantModal(false)} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3, fontWeight: 600 }}>Cancel</Button>
            <Button variant="contained" disabled={bantSaving}
              onClick={async () => {
                if (!bantForm.company_name?.trim()) { show("Company Name required", "error"); return; }
                setBantSaving(true);
                try {
                  if (bantEditId) {
                    const r = await api.put(`/deals/${selected.id}/bants/${bantEditId}`, bantForm);
                    setBants(p => p.map(b => (b.id === bantEditId ? { ...b, ...bantForm, ...(r.data || {}) } : b)));
                    show("BANT updated!");
                  } else {
                    const r = await api.post(`/deals/${selected.id}/bants`, bantForm); setBants(p => [r.data, ...p]); show("BANT created!");
                  }
                }
                catch {
                  if (bantEditId) {
                    setBants(p => p.map(b => (b.id === bantEditId ? { ...b, ...bantForm } : b)));
                  } else {
                    setBants(p => [{ ...bantForm, id: Date.now() }, ...p]);
                  }
                  show(bantEditId ? "BANT updated locally!" : "BANT saved locally!", "warning");
                }
                setBantSaving(false); setBantModal(false);
              }}
              sx={{ textTransform: "none", borderRadius: "10px", background: "linear-gradient(135deg,#3B3087,#5B21B6)", "&:hover": { background: "#4C1D95" }, px: 3.5, fontWeight: 700 }}>
              {bantSaving ? "Saving…" : bantEditId ? "Update BANT" : "Save BANT"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Task Modal */}
        <Dialog open={taskModal} onClose={() => setTaskModal(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "14px", overflow: "hidden" } }}>
          <Box sx={{ background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", px: 3, py: 2, borderBottom: "1px solid #BFDBFE", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box><Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#1E40AF" }}>Create Task</Typography><Typography sx={{ fontSize: "12px", color: "#3B82F6", mt: .2 }}>Add a task for this deal</Typography></Box>
            <IconButton size="small" onClick={() => setTaskModal(false)} sx={{ color: "#3B82F6", "&:hover": { background: "#BFDBFE" }, borderRadius: "8px" }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
          </Box>
          <DialogContent sx={{ px: 3, py: 2.5 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box>
                <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#EF4444", textTransform: "uppercase", letterSpacing: ".04em", mb: .8 }}>Subject *</Typography>
                <TextField fullWidth size="small" placeholder="Enter task subject" value={taskForm.subject} onChange={e => setTaskForm(p => ({ ...p, subject: e.target.value }))} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13.5px", "&.Mui-focused fieldset": { borderColor: "#3B82F6", borderWidth: "2px" }, "& fieldset": { borderColor: "#EF444466" } } }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#EF4444", textTransform: "uppercase", letterSpacing: ".04em", mb: .8 }}>Due Date *</Typography>
                <TextField fullWidth size="small" type="date" value={taskForm.due_date} onChange={e => setTaskForm(p => ({ ...p, due_date: e.target.value }))} InputLabelProps={{ shrink: true }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13.5px", "&.Mui-focused fieldset": { borderColor: "#3B82F6", borderWidth: "2px" }, "& fieldset": { borderColor: "#EF444466" } } }} />
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: ".04em", mb: .8 }}>Priority</Typography>
                  <FormControl fullWidth size="small">
                    <Select value={taskForm.priority} onChange={e => setTaskForm(p => ({ ...p, priority: e.target.value }))} sx={{ fontSize: "13.5px", borderRadius: "8px", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" }, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#3B82F6", borderWidth: "2px" }, "& .MuiSelect-select": { py: "8px", px: "12px", fontSize: "13.5px" } }} MenuProps={menuProps}>
                      {TASK_PRIORITIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Box>
                <Box>
                  <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: ".04em", mb: .8 }}>Owner</Typography>
                  <FormControl fullWidth size="small">
                    <Select value={taskForm.owner} onChange={e => setTaskForm(p => ({ ...p, owner: e.target.value }))} sx={{ fontSize: "13.5px", borderRadius: "8px", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" }, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#3B82F6", borderWidth: "2px" }, "& .MuiSelect-select": { py: "8px", px: "12px", fontSize: "13.5px" } }} MenuProps={menuProps}>
                      {OWNERS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, pt: 0, gap: 1, borderTop: "1px solid #F1F5F9" }}>
            <Button onClick={() => setTaskModal(false)} sx={{ textTransform: "none", borderRadius: "8px", color: "#64748B", border: "1px solid #E2E8F0", px: 3, fontWeight: 600, "&:hover": { background: "#F8FAFC" } }}>Cancel</Button>
            <Button variant="contained"
              onClick={async () => {
                if (!taskForm.subject.trim()) return;
                const payload = { subject: taskForm.subject, dueDate: taskForm.due_date, priority: taskForm.priority, taskOwner: taskForm.owner, status: "Open", reminder: false };
                try { const r = await api.post(`/deals/${selected.id}/tasks`, payload); setTasks(p => [...p, r.data]); setTimeout(() => loadTimeline(selected.id), 300); }
                catch { setTasks(p => [...p, { ...payload, id: Date.now(), dealId: selected.id }]); }
                setTaskModal(false);
              }}
              sx={{ textTransform: "none", borderRadius: "8px", background: "linear-gradient(135deg,#2563EB,#3B82F6)", "&:hover": { background: "linear-gradient(135deg,#1D4ED8,#2563EB)" }, px: 3, fontWeight: 700, boxShadow: "0 2px 8px rgba(37,99,235,.35)" }}>
              Save Task
            </Button>
          </DialogActions>
        </Dialog>

        {/* Call Modal */}
        {callModal && (
          <Dialog open onClose={() => setCallModal(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "14px", overflow: "hidden" } }}>
            <Box sx={{ background: callModal === "schedule" ? "linear-gradient(135deg,#ECFDF5,#D1FAE5)" : callModal === "log" ? "linear-gradient(135deg,#EFF6FF,#DBEAFE)" : "linear-gradient(135deg,#FFF7ED,#FED7AA)", px: 3, py: 2, borderBottom: `1px solid ${callModal === "schedule" ? "#6EE7B7" : callModal === "log" ? "#93C5FD" : "#FCD34D"}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography sx={{ fontSize: "16px", fontWeight: 800, color: callModal === "schedule" ? "#065F46" : callModal === "log" ? "#1E40AF" : "#92400E" }}>
                {callModal === "schedule" ? "📅 Schedule a call" : callModal === "log" ? "📋 Log a call" : "📞 Call now"}
              </Typography>
              <IconButton size="small" onClick={() => setCallModal(null)} sx={{ color: callModal === "schedule" ? "#059669" : callModal === "log" ? "#3B82F6" : "#D97706", "&:hover": { background: "rgba(0,0,0,.06)" }, borderRadius: "8px" }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>
            <DialogContent sx={{ px: 3, py: 2.5 }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0 }}>
                {[{ label: callModal === "now" ? "Call To" : "Call For", field: "call_for_val", typeField: "call_for", types: ["Contact", "Lead", "Dealer"] }, { label: "Related To", field: "related_to_val", typeField: "related_to", types: ["Deal", "Lead", "Contact"] }].map(({ label, field, typeField, types }) => (
                  <Box key={label} sx={{ display: "grid", gridTemplateColumns: "160px 1fr", alignItems: "center", py: 1.5, borderBottom: "1px solid #F1F5F9" }}>
                    <Typography sx={{ fontSize: "13px", color: "#64748B", fontWeight: 500 }}>{label}</Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <FormControl size="small" sx={{ minWidth: 110 }}><Select value={callForm[typeField] || types[0]} onChange={e => setCallForm(p => ({ ...p, [typeField]: e.target.value }))} sx={{ fontSize: "13px", borderRadius: "8px", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0" }, "& .MuiSelect-select": { py: "7px", px: "10px" } }} MenuProps={menuProps}>{types.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}</Select></FormControl>
                      <TextField size="small" value={callForm[field] || ""} onChange={e => setCallForm(p => ({ ...p, [field]: e.target.value }))} sx={{ flex: 1, "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#E2E8F0" } } }} />
                    </Box>
                  </Box>
                ))}
                <Box sx={{ display: "grid", gridTemplateColumns: "160px 1fr", alignItems: "center", py: 1.5, borderBottom: "1px solid #F1F5F9" }}>
                  <Typography sx={{ fontSize: "13px", color: "#EF4444", fontWeight: 500 }}>Call Start Time</Typography>
                  <TextField size="small" fullWidth type="datetime-local" value={callForm.start_time || ""} onChange={e => setCallForm(p => ({ ...p, start_time: e.target.value }))} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#E2E8F0" } } }} />
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "160px 1fr", alignItems: "center", py: 1.5, borderBottom: "1px solid #F1F5F9" }}>
                  <Typography sx={{ fontSize: "13px", color: "#64748B", fontWeight: 500 }}>Outgoing Call Status</Typography>
                  <FormControl size="small" fullWidth><Select value={callForm.status || "Scheduled"} onChange={e => setCallForm(p => ({ ...p, status: e.target.value }))} sx={{ fontSize: "13px", borderRadius: "8px", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0" }, "& .MuiSelect-select": { py: "7px", px: "10px" } }} MenuProps={menuProps}>{CALL_STATUSES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}</Select></FormControl>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "160px 1fr", alignItems: "center", py: 1.5 }}>
                  <Typography sx={{ fontSize: "13px", color: "#64748B", fontWeight: 500 }}>Subject</Typography>
                  <TextField size="small" fullWidth value={callForm.subject || ""} onChange={e => setCallForm(p => ({ ...p, subject: e.target.value }))} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#E2E8F0" } } }} />
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1, borderTop: "1px solid #F1F5F9" }}>
              <Button onClick={() => setCallModal(null)} sx={{ textTransform: "none", borderRadius: "8px", color: "#64748B", border: "1px solid #E2E8F0", px: 3, fontWeight: 600 }}>Cancel</Button>
              <Button variant="contained"
                onClick={async () => {
                  const payload = { callType: callForm.call_type || "Outbound", callOwner: callForm.call_owner || "Pre-Sales", subject: callForm.subject, contactName: callForm.call_for_val, relatedTo: String(selected.id), callDate: callForm.start_time, status: callForm.status, callPurpose: callForm.purpose, durationMin: 0, durationSec: 0 };
                  try { const r = await api.post(`/deals/${selected.id}/calls`, payload); setCalls(p => [...p, r.data]); show("Call saved!"); setTimeout(() => loadTimeline(selected.id), 300); }
                  catch { setCalls(p => [...p, { ...payload, id: Date.now(), createdAt: new Date().toISOString() }]); show("Call saved locally!", "warning"); }
                  setCallModal(null);
                }}
                sx={{ textTransform: "none", borderRadius: "8px", background: callModal === "schedule" ? "linear-gradient(135deg,#059669,#10B981)" : callModal === "log" ? "linear-gradient(135deg,#2563EB,#3B82F6)" : "linear-gradient(135deg,#D97706,#F59E0B)", px: 3, fontWeight: 700 }}>
                {callModal === "schedule" ? "Schedule" : callModal === "log" ? "Save" : "Call"}
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {/* Email Modal */}
        {emailModal && (() => {
          const closeEmail = () => {
            setEmailModal(false); setEmailCcOpen(false); setEmailBccOpen(false);
            setEmailCc(""); setEmailBcc(""); setEmailToList([]); setEmailToInput("");
            setEmailAttachments([]); setEmailSchedule(""); setEmailScheduleOpen(false);
            setEmailTemplateOpen(false); setEmailSending(false);
            setEmailFmt({ bold: false, italic: false, underline: false, strike: false });
            setEmailValidationError("");
          };

          const applyTemplate = (tpl) => {
            const name = selected.contact_name || "there";
            const deal = selected.deal_name || "your deal";
            const owner = selected.deal_owner || "Pre-Sales";
            const body = tpl.body
              .replace(/{name}/g, name)
              .replace(/{deal}/g, deal)
              .replace(/{owner}/g, owner);
            setEmailForm(p => ({ ...p, subject: tpl.label + " — " + deal, body }));
            setEmailTemplateOpen(false);
          };

          const addToRecipient = (val) => {
            const email = val.trim();
            if (!email) return;
            setEmailToList(p => p.includes(email) ? p : [...p, email]);
            setEmailToInput("");
            setEmailValidationError("");
          };

          const removeToRecipient = (email) => setEmailToList(p => p.filter(e => e !== email));

          const handleAttach = (e) => {
            const files = Array.from(e.target.files || []);
            setEmailAttachments(p => [...p, ...files]);
            e.target.value = "";
          };

          const removeAttachment = (idx) => setEmailAttachments(p => p.filter((_, i) => i !== idx));

          const fmtBtn = (key, label, title) => (
            <Box
              key={key}
              title={title}
              onClick={() => setEmailFmt(p => ({ ...p, [key]: !p[key] }))}
              sx={{
                minWidth: 28, height: 28, px: 0.5, borderRadius: "5px",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", fontSize: "13px", color: emailFmt[key] ? "#059669" : "#374151",
                background: emailFmt[key] ? "#D1FAE5" : "transparent",
                border: emailFmt[key] ? "1px solid #6EE7B7" : "1px solid transparent",
                "&:hover": { background: "#ECFDF5", color: "#059669" },
                transition: "all .12s", userSelect: "none",
              }}
            >{label}</Box>
          );

          const insertAtCursor = (prefix, suffix = "") => {
            const ta = document.getElementById("email-body-textarea");
            if (!ta) return;
            const start = ta.selectionStart, end = ta.selectionEnd;
            const selected_text = emailForm.body.substring(start, end);
            const newText = emailForm.body.substring(0, start) + prefix + selected_text + suffix + emailForm.body.substring(end);
            setEmailForm(p => ({ ...p, body: newText }));
            setTimeout(() => { ta.focus(); ta.setSelectionRange(start + prefix.length, end + prefix.length); }, 0);
          };

          const divider = <Box sx={{ width: "1px", height: 18, background: "#D1FAE5", mx: 0.3, flexShrink: 0 }} />;

          const toolBtn = (icon, tip, onClick) => (
            <Box title={tip} onClick={onClick}
              sx={{ minWidth: 28, height: 28, borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "14px", color: "#374151", "&:hover": { background: "#ECFDF5", color: "#059669" }, transition: "all .12s", flexShrink: 0 }}>
              {icon}
            </Box>
          );

          const handleSaveDraft = () => {
            const allTo = [...emailToList].join(", ");
            if (!emailForm.subject.trim() && !emailForm.body.trim()) { show("Add subject or body to save draft", "error"); return; }
            const draftEntry = {
              id: `draft_${Date.now()}`,
              to: allTo, to_emails: [...emailToList],
              cc: emailCc, bcc: emailBcc,
              subject: emailForm.subject, body: emailForm.body,
              sent_at: new Date().toISOString(),
              email_type: "draft",
              attachments: emailAttachments.map(f => f.name),
            };
            const updated = [draftEntry, ...emails];
            setEmails(updated);
            saveEmailsLS(selected.id, updated);
            show("Draft saved!");
            setEmailTab("drafts");
            closeEmail();
          };

          const handleSend = async () => {
            setEmailValidationError("");
            // Must have at least one valid real email address
            const allInputEmails = [...emailToList];
            if (emailToInput.trim()) allInputEmails.push(emailToInput.trim());
            const validEmails = allInputEmails.filter(e => isValidEmail(e));
            if (validEmails.length === 0) {
              setEmailValidationError("⚠️ Please add a valid email address (e.g. name@example.com) to send.");
              return;
            }
            if (!emailForm.subject.trim() && !emailForm.body.trim()) { show("Subject or body required", "error"); return; }
            setEmailSending(true);
            const allTo = validEmails.join(", ");
            const emailType = emailSchedule ? "scheduled" : "sent";
            const newEntry = {
              id: `local_${Date.now()}`,
              to: allTo, to_emails: validEmails,
              cc: emailCc, bcc: emailBcc,
              subject: emailForm.subject, body: emailForm.body,
              sent_at: emailSchedule || new Date().toISOString(),
              email_type: emailType,
              attachments: emailAttachments.map(f => f.name),
            };
            try {
              const formData = new FormData();
              formData.append("to", allTo);
              formData.append("cc", emailCc);
              formData.append("bcc", emailBcc);
              formData.append("subject", emailForm.subject);
              formData.append("body", emailForm.body);
              formData.append("dealId", String(selected.id));
              if (emailSchedule) formData.append("scheduledAt", emailSchedule);
              emailAttachments.forEach(f => formData.append("attachments", f));
              const r = await api.post(`/deals/${selected.id}/emails`, formData, { headers: { "Content-Type": "multipart/form-data" } });
              if (r?.data?.id) newEntry.id = r.data.id;
            } catch { /* non-blocking — saved locally */ }
            const updated = [newEntry, ...emails];
            setEmails(updated);
            saveEmailsLS(selected.id, updated);
            show(emailSchedule ? "Email scheduled!" : "Email sent successfully!");
            try {
              await api.post(`/deals/${selected.id}/timeline`, {
                type: "EMAIL", title: emailSchedule ? "Email Scheduled" : "Email Sent",
                description: `To: ${allTo} | Subject: ${emailForm.subject}`,
                performedBy: selected.deal_owner || "Me",
                meta: emailSchedule ? `Scheduled: ${emailSchedule}` : "Sent immediately",
                entity: "deal", subEntity: "Email", action: "added",
              });
              setTimeout(() => loadTimeline(selected.id), 300);
            } catch { }
            closeEmail();
          };

          // initial recipient from deal contact
          const primaryContact = selected.contact_name || "";

          return (
            <>
              {/* Backdrop */}
              <Box onClick={closeEmail} sx={{ position: "fixed", inset: 0, zIndex: 9990, background: "rgba(3,15,8,0.5)", backdropFilter: "blur(6px)" }} />

              {/* Modal */}
              <Box sx={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 660, zIndex: 9999, borderRadius: "16px", overflow: "hidden", boxShadow: "0 20px 70px rgba(4,120,87,0.3), 0 0 0 1.5px rgba(52,211,153,0.2)", display: "flex", flexDirection: "column", maxHeight: "90vh", background: "#fff" }}>

                {/* ── HEADER ── */}
                <Box sx={{ background: "linear-gradient(135deg,#065F46 0%,#059669 55%,#10B981 100%)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Box sx={{ width: 40, height: 40, borderRadius: "11px", background: "rgba(255,255,255,0.16)", border: "1.5px solid rgba(255,255,255,0.26)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <EmailIcon sx={{ color: "#fff", fontSize: 20 }} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#fff", lineHeight: 1.15 }}>New Message</Typography>
                      <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,0.62)" }}>Compose &amp; send</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <IconButton size="small" title="Minimize" sx={{ color: "rgba(255,255,255,0.7)", borderRadius: "7px", p: 0.8, "&:hover": { background: "rgba(255,255,255,0.14)" } }}>
                      <Box sx={{ width: 13, height: 2, background: "rgba(255,255,255,0.85)", borderRadius: "2px" }} />
                    </IconButton>
                    <IconButton size="small" onClick={closeEmail} sx={{ color: "rgba(255,255,255,0.7)", borderRadius: "7px", p: 0.8, "&:hover": { background: "rgba(255,255,255,0.14)", color: "#fff" } }}>
                      <CloseIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                </Box>

                {/* ── FROM ROW ── */}
                <Box sx={{ px: 3, py: 1.4, borderBottom: "1px solid #ECFDF5", display: "flex", alignItems: "center", gap: 2, background: "#F9FFFE", position: "relative", flexShrink: 0 }}>
                  <Box sx={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#A7F3D0,#6EE7B7)", border: "2px solid #34D399", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#065F46" }}>{(selected.deal_owner || "P").charAt(0).toUpperCase()}</Typography>
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#065F46", lineHeight: 1.2 }}>{selected.deal_owner || "Pre Sales"}</Typography>
                    <Typography sx={{ fontSize: "11.5px", color: "#059669" }}>presales@company.ai</Typography>
                  </Box>
                  {/* Insert Template dropdown */}
                  <Box sx={{ position: "relative", flexShrink: 0 }}>
                    <Button size="small" onClick={() => setEmailTemplateOpen(p => !p)} sx={{ textTransform: "none", fontSize: "12px", color: "#059669", border: "1.5px solid #A7F3D0", borderRadius: "8px", px: 1.8, py: 0.5, fontWeight: 600, whiteSpace: "nowrap", "&:hover": { background: "#ECFDF5", borderColor: "#6EE7B7" }, background: emailTemplateOpen ? "#ECFDF5" : "transparent" }}>
                      Insert Template ▾
                    </Button>
                    {emailTemplateOpen && (
                      <>
                        <Box onClick={() => setEmailTemplateOpen(false)} sx={{ position: "fixed", inset: 0, zIndex: 10001 }} />
                        <Box sx={{ position: "absolute", right: 0, top: "calc(100% + 6px)", zIndex: 10002, background: "#fff", border: "1.5px solid #6EE7B7", borderRadius: "10px", boxShadow: "0 8px 24px rgba(5,150,105,.18)", minWidth: 200, overflow: "hidden" }}>
                          <Typography sx={{ fontSize: "10px", fontWeight: 800, color: "#059669", px: 2, pt: 1.5, pb: 0.5, textTransform: "uppercase", letterSpacing: ".06em" }}>Templates</Typography>
                          {EMAIL_TEMPLATES.map((t, i) => (
                            <Box key={i} onClick={() => applyTemplate(t)} sx={{ px: 2, py: 1, cursor: "pointer", fontSize: "13px", color: "#1A1A2E", "&:hover": { background: "#ECFDF5", color: "#059669" }, display: "flex", alignItems: "center", gap: 1 }}>
                              <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: "#059669", flexShrink: 0 }} />
                              {t.label}
                            </Box>
                          ))}
                        </Box>
                      </>
                    )}
                  </Box>
                </Box>

                {/* ── TO ROW ── */}
                <Box sx={{ px: 3, py: 1.2, borderBottom: "1px solid #ECFDF5", display: "flex", alignItems: "center", gap: 1, minHeight: 46, flexWrap: "wrap", flexShrink: 0 }}>
                  <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#9CA3AF", minWidth: 24 }}>To</Typography>
                  {/* Primary contact chip (fixed) */}
                  {primaryContact && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.7, background: "#ECFDF5", border: "1.5px solid #6EE7B7", borderRadius: "20px", px: 1.2, py: 0.3, flexShrink: 0 }}>
                      <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: "linear-gradient(135deg,#059669,#10B981)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 800, color: "#fff" }}>{primaryContact.charAt(0).toUpperCase()}</Box>
                      <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: "#065F46" }}>{primaryContact}</Typography>
                    </Box>
                  )}
                  {/* Extra recipients chips */}
                  {emailToList.map((e, i) => (
                    <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 0.5, background: "#F0FDF4", border: "1.5px solid #A7F3D0", borderRadius: "20px", px: 1.2, py: 0.3, flexShrink: 0 }}>
                      <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#065F46" }}>{e}</Typography>
                      <CloseIcon onClick={() => removeToRecipient(e)} sx={{ fontSize: 11, color: "#059669", cursor: "pointer", ml: 0.2, "&:hover": { color: "#DC2626" } }} />
                    </Box>
                  ))}
                  <input
                    value={emailToInput}
                    onChange={ev => { setEmailToInput(ev.target.value); setEmailValidationError(""); }}
                    onKeyDown={ev => {
                      if (ev.key === "Enter" || ev.key === ",") { ev.preventDefault(); addToRecipient(emailToInput); }
                      if (ev.key === "Backspace" && !emailToInput && emailToList.length > 0) removeToRecipient(emailToList[emailToList.length - 1]);
                    }}
                    onBlur={() => { if (emailToInput.trim()) addToRecipient(emailToInput); }}
                    placeholder="Add email address & press Enter..."
                    style={{ border: "none", outline: "none", flex: 1, fontSize: "13px", color: "#374151", background: "transparent", minWidth: 160 }}
                  />
                  <Box sx={{ display: "flex", gap: 1.5, flexShrink: 0, ml: "auto" }}>
                    <Typography onClick={() => setEmailBccOpen(p => !p)} sx={{ fontSize: "12px", fontWeight: 600, color: emailBccOpen ? "#059669" : "#9CA3AF", cursor: "pointer", "&:hover": { color: "#059669" }, transition: "color .12s" }}>Bcc</Typography>
                    <Typography onClick={() => setEmailCcOpen(p => !p)} sx={{ fontSize: "12px", fontWeight: 600, color: emailCcOpen ? "#059669" : "#9CA3AF", cursor: "pointer", "&:hover": { color: "#059669" }, transition: "color .12s" }}>Cc</Typography>
                  </Box>
                </Box>
                {/* Validation error */}
                {emailValidationError && (
                  <Box sx={{ px: 3, py: 1, background: "#FEF2F2", borderBottom: "1px solid #FECACA", display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
                    <Typography sx={{ fontSize: "12px", color: "#DC2626", fontWeight: 600 }}>{emailValidationError}</Typography>
                  </Box>
                )}

                {/* ── CC ROW ── */}
                {emailCcOpen && (
                  <Box sx={{ px: 3, py: 1, borderBottom: "1px solid #ECFDF5", display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
                    <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#9CA3AF", minWidth: 24 }}>Cc</Typography>
                    <input value={emailCc} onChange={e => setEmailCc(e.target.value)} placeholder="Add Cc recipients..." style={{ border: "none", outline: "none", flex: 1, fontSize: "13px", color: "#374151", background: "transparent" }} />
                  </Box>
                )}

                {/* ── BCC ROW ── */}
                {emailBccOpen && (
                  <Box sx={{ px: 3, py: 1, borderBottom: "1px solid #ECFDF5", display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
                    <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#9CA3AF", minWidth: 24 }}>Bcc</Typography>
                    <input value={emailBcc} onChange={e => setEmailBcc(e.target.value)} placeholder="Add Bcc recipients..." style={{ border: "none", outline: "none", flex: 1, fontSize: "13px", color: "#374151", background: "transparent" }} />
                  </Box>
                )}

                {/* ── SUBJECT ROW ── */}
                <Box sx={{ px: 3, py: 1.2, borderBottom: "1px solid #ECFDF5", display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
                  <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#9CA3AF", minWidth: 24 }}>Sub</Typography>
                  <input
                    value={emailForm.subject}
                    onChange={e => setEmailForm(p => ({ ...p, subject: e.target.value }))}
                    placeholder="Subject line..."
                    style={{ border: "none", outline: "none", flex: 1, fontSize: "14px", fontWeight: 500, color: "#111827", background: "transparent" }}
                  />
                </Box>

                {/* ── FORMATTING TOOLBAR ── */}
                <Box sx={{ px: 2, py: 0.8, borderBottom: "1px solid #ECFDF5", display: "flex", alignItems: "center", gap: 0.4, background: "#F9FFFE", flexWrap: "nowrap", overflowX: "auto", flexShrink: 0 }}>
                  {fmtBtn("bold",      <b>B</b>,  "Bold")}
                  {fmtBtn("italic",    <i>I</i>,   "Italic")}
                  {fmtBtn("underline", <u>U</u>,  "Underline")}
                  {fmtBtn("strike",    <s>S</s>,   "Strikethrough")}
                  {divider}
                  {toolBtn("≡", "Align Left", () => insertAtCursor("", ""))}
                  {toolBtn("᪻", "Ordered List", () => insertAtCursor("\n1. "))}
                  {toolBtn("☰", "Unordered List", () => insertAtCursor("\n• "))}
                  {divider}
                  {toolBtn("🔗", "Insert Link", () => { const url = prompt("Enter URL:"); if (url) insertAtCursor(`[`, `](${url})`); })}
                  {toolBtn("</>", "Code Block", () => insertAtCursor("`", "`"))}
                  {toolBtn("❝", "Blockquote", () => insertAtCursor("\n> "))}
                  <Box sx={{ flex: 1 }} />
                  <Typography sx={{ fontSize: "11.5px", color: "#9CA3AF", whiteSpace: "nowrap", flexShrink: 0 }}>Plain text</Typography>
                </Box>

                {/* ── BODY ── */}
                <Box sx={{ flex: 1, px: 3, pt: 2, pb: 1, overflowY: "auto", minHeight: 140 }}>
                  <textarea
                    id="email-body-textarea"
                    value={emailForm.body}
                    onChange={e => setEmailForm(p => ({ ...p, body: e.target.value }))}
                    placeholder="Write your message here..."
                    style={{
                      width: "100%", minHeight: 130, border: "none", outline: "none",
                      fontSize: "13.5px", color: "#334155", lineHeight: 1.75,
                      resize: "none", background: "transparent", fontFamily: "inherit",
                      fontWeight: emailFmt.bold ? 700 : 400,
                      fontStyle: emailFmt.italic ? "italic" : "normal",
                      textDecoration: emailFmt.underline ? "underline" : emailFmt.strike ? "line-through" : "none",
                    }}
                  />
                </Box>

                {/* ── ATTACHMENTS PREVIEW ── */}
                {emailAttachments.length > 0 && (
                  <Box sx={{ px: 3, pb: 1, display: "flex", flexWrap: "wrap", gap: 0.8, flexShrink: 0 }}>
                    {emailAttachments.map((f, i) => (
                      <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 0.6, background: "#F0FDF4", border: "1px solid #A7F3D0", borderRadius: "8px", px: 1.2, py: 0.5 }}>
                        <Typography sx={{ fontSize: "11.5px", color: "#065F46", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📎 {f.name}</Typography>
                        <CloseIcon onClick={() => removeAttachment(i)} sx={{ fontSize: 12, color: "#059669", cursor: "pointer", "&:hover": { color: "#DC2626" } }} />
                      </Box>
                    ))}
                  </Box>
                )}

                {/* ── SCHEDULE PICKER (visible when open) ── */}
                {emailScheduleOpen && (
                  <Box sx={{ px: 3, pb: 1.5, display: "flex", alignItems: "center", gap: 1.5, background: "#F9FFFE", borderTop: "1px solid #ECFDF5", pt: 1.2, flexShrink: 0 }}>
                    <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#059669" }}>📅 Schedule for:</Typography>
                    <input
                      type="datetime-local"
                      value={emailSchedule}
                      onChange={e => setEmailSchedule(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                      style={{ border: "1.5px solid #6EE7B7", borderRadius: "8px", padding: "5px 10px", fontSize: "12.5px", color: "#065F46", background: "#fff", outline: "none", flex: 1, maxWidth: 240 }}
                    />
                    {emailSchedule && (
                      <Typography onClick={() => { setEmailSchedule(""); setEmailScheduleOpen(false); }} sx={{ fontSize: "11.5px", color: "#DC2626", cursor: "pointer", "&:hover": { textDecoration: "underline" } }}>Clear</Typography>
                    )}
                  </Box>
                )}

                {/* ── FOOTER ── */}
                <Box sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #ECFDF5", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F9FFFE", flexShrink: 0 }}>
                  <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                    {/* Hidden file input */}
                    <input
                      type="file"
                      id="email-attach-input"
                      multiple
                      style={{ display: "none" }}
                      onChange={handleAttach}
                    />
                    <Box
                      title="Attach file"
                      onClick={() => document.getElementById("email-attach-input").click()}
                      sx={{ width: 34, height: 34, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "17px", "&:hover": { background: "#ECFDF5" }, transition: "background .12s" }}
                    >📎</Box>
                    <Box
                      title={emailScheduleOpen ? "Hide scheduler" : "Schedule send"}
                      onClick={() => setEmailScheduleOpen(p => !p)}
                      sx={{ width: 34, height: 34, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "17px", background: emailScheduleOpen ? "#D1FAE5" : "transparent", border: emailScheduleOpen ? "1.5px solid #6EE7B7" : "1.5px solid transparent", "&:hover": { background: "#ECFDF5" }, transition: "all .12s" }}
                    >📅</Box>
                    {emailSchedule && (
                      <Typography sx={{ fontSize: "11px", color: "#059669", fontWeight: 600, ml: 0.5, whiteSpace: "nowrap" }}>
                        Scheduled: {new Date(emailSchedule).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                    <Button
                      onClick={closeEmail}
                      sx={{ textTransform: "none", borderRadius: "9px", color: "#6B7280", border: "1.5px solid #E5E7EB", px: 2.5, py: 0.75, fontWeight: 600, fontSize: "13px", "&:hover": { background: "#F9FAFB", borderColor: "#D1D5DB" } }}
                    >Discard</Button>
                    <Button
                      onClick={handleSaveDraft}
                      sx={{ textTransform: "none", borderRadius: "9px", color: "#92400E", border: "1.5px solid #FDE68A", background: "#FFFBEB", px: 2.5, py: 0.75, fontWeight: 700, fontSize: "13px", "&:hover": { background: "#FEF3C7", borderColor: "#F59E0B" } }}
                    >💾 Save Draft</Button>
                    <Button
                      variant="contained"
                      disabled={emailSending}
                      onClick={handleSend}
                      sx={{ textTransform: "none", borderRadius: "9px", background: "linear-gradient(135deg,#059669,#10B981)", "&:hover": { background: "linear-gradient(135deg,#047857,#059669)" }, "&.Mui-disabled": { background: "#A7F3D0" }, fontWeight: 700, px: 2.8, py: 0.75, fontSize: "13px", boxShadow: "0 4px 16px rgba(5,150,105,0.35)", display: "flex", alignItems: "center", gap: 0.8 }}
                    >
                      <EmailIcon sx={{ fontSize: 15 }} />
                      {emailSending ? "Sending…" : emailSchedule ? "Schedule" : "Send"}
                    </Button>
                  </Box>
                </Box>

              </Box>
            </>
          );
        })()}

        {/* Quote Modal */}
        <Dialog open={quoteModal} onClose={() => setQuoteModal(false)} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: "16px", maxHeight: "92vh" } }}>
          <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#5B21B6,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#fff" }}>{quoteEditId ? "Edit Quote" : "Create Quote"}</Typography>
            <IconButton onClick={() => setQuoteModal(false)} sx={{ color: "rgba(255,255,255,.8)" }}><CloseIcon /></IconButton>
          </Box>
          <DialogContent sx={{ px: 3, py: 2.5, background: "#F8FAFC" }}>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#5B21B6", mb: 1.5, textTransform: "uppercase", letterSpacing: ".05em" }}>📋 Deal Information (Reference)</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px" }}>
                {[["Deal Name", selected.deal_name], ["Owner", selected.deal_owner], ["Company", selected.company_name], ["Contact", selected.contact_name], ["Amount", "₹" + Number(selected.amount || 0).toLocaleString()], ["Stage", selected.stage], ["Currency", selected.currency || "INR"], ["BU / Pipeline", selected.bu || selected.pipline]].map(([l, v]) => (
                  <Box key={l} sx={{ p: 1.2, background: "#F8FAFC", borderRadius: "8px", border: "1px solid #F0F4F8" }}><Typography sx={{ fontSize: "10px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".04em", mb: .3 }}>{l}</Typography><Typography sx={{ fontSize: "12.5px", color: C.text, fontWeight: 500 }}>{v || "—"}</Typography></Box>
                ))}
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#5B21B6", mb: 2, textTransform: "uppercase", letterSpacing: ".05em" }}>Quote Information</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#EF4444", mb: .5, textTransform: "uppercase" }}>Subject *</Typography><TextField size="small" fullWidth value={quoteForm.subject || ""} onChange={e => setQuoteForm(p => ({ ...p, subject: e.target.value }))} sx={inputSx} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Quote Stage</Typography><FormControl size="small" fullWidth><Select value={quoteForm.quote_stage} onChange={e => setQuoteForm(p => ({ ...p, quote_stage: e.target.value }))} sx={selSx} MenuProps={menuProps}>{["Draft", "Submitted for Approval", "Approved", "Communicated", "Negotiation", "Delivered", "On Hold", "Confirmed", "Closed Won", "Closed Lost"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Valid Until</Typography><TextField size="small" fullWidth type="date" value={quoteForm.valid_until || ""} onChange={e => setQuoteForm(p => ({ ...p, valid_until: e.target.value }))} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Contact Name</Typography><TextField size="small" fullWidth value={quoteForm.contact_name || ""} onChange={e => setQuoteForm(p => ({ ...p, contact_name: e.target.value }))} sx={inputSx} /></Box>
                <Box sx={{ gridColumn: "1 / -1" }}>
                  <CurrencyField
                    currency={quoteForm.currencyCode || quoteForm.currency || "INR"}
                    exchangeRate={parseFloat(quoteForm.exchangeRate) || 1}
                    source={quoteForm.currencySource || "DEAL"}
                    currencies={currencyList}
                    baseCurrency={baseCurrency}
                    onChange={(code, rate, source) => setQuoteForm(p => ({
                      ...p, currency: code, currencyCode: code, exchangeRate: rate, currencySource: source,
                    }))}
                  />
                </Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Company Name</Typography><TextField size="small" fullWidth value={quoteForm.company_name || ""} onChange={e => setQuoteForm(p => ({ ...p, company_name: e.target.value }))} sx={inputSx} /></Box>
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#5B21B6", mb: 2, textTransform: "uppercase", letterSpacing: ".05em" }}>📍 Contact Address</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
                {[["Street 1", "contact_address_street1"], ["Street 2", "contact_address_street2"], ["City", "contact_address_city"], ["State / Province", "contact_address_state"], ["Country", "contact_address_country"], ["Pin Code", "contact_address_pincode"]].map(([label, key]) => (
                  <Box key={key}><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>{label}</Typography><TextField size="small" fullWidth value={quoteForm[key] || ""} onChange={e => setQuoteForm(p => ({ ...p, [key]: e.target.value }))} sx={inputSx} /></Box>
                ))}
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#5B21B6", mb: 2, textTransform: "uppercase", letterSpacing: ".05em" }}>Quoted Items</Typography>
              <Table size="small">
                <TableHead><TableRow sx={{ "& th": { fontSize: "11px", fontWeight: 700, color: C.textSub, py: 1.5, background: "#FAFAFA", textTransform: "uppercase" } }}><TableCell>S.NO</TableCell><TableCell sx={{ minWidth: 160 }}>Product Name</TableCell><TableCell>Qty</TableCell><TableCell>List Price(₹)</TableCell><TableCell>Amount(₹)</TableCell><TableCell>Discount(₹)</TableCell><TableCell>Tax(₹)</TableCell><TableCell>Total(₹)</TableCell><TableCell></TableCell></TableRow></TableHead>
                <TableBody>
                  {quoteProducts.map((row, i) => (
                    <TableRow key={i} sx={{ "& td": { py: 1, px: 1 } }}>
                      <TableCell sx={{ color: C.textSub, fontWeight: 600, pl: 2 }}>{i + 1}</TableCell>
                      <TableCell><FormControl size="small" sx={{ minWidth: 150 }}><Select value={row.product_name || ""} onChange={e => { const p = [...quoteProducts]; const prod = productList.find(x => (x.product_name || x.productName) === e.target.value); p[i].product_name = e.target.value; if (prod?.price) { p[i].list_price = prod.price; p[i].total = (Number(prod.price) * Number(p[i].quantity || 1)).toFixed(2); } setQuoteProducts(p); }} displayEmpty sx={{ fontSize: "12.5px", borderRadius: "6px", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CFD8DC" } }} MenuProps={menuProps}><MenuItem value="" sx={{ fontSize: "12.5px", color: C.textMuted }}>Select…</MenuItem>{productList.map(p => <MenuItem key={p.id} value={p.product_name || p.productName} sx={{ fontSize: "12.5px" }}>{p.product_name || p.productName}</MenuItem>)}</Select></FormControl></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.quantity} onChange={e => { const p = [...quoteProducts]; p[i].quantity = e.target.value; const disc = Number(p[i].discount || 0); const tax = Number(p[i].tax || 0); const base = Number(p[i].list_price || 0) * Number(e.target.value); p[i].total = (base - disc + tax).toFixed(2); setQuoteProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 65 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.list_price} onChange={e => { const p = [...quoteProducts]; p[i].list_price = e.target.value; const disc = Number(p[i].discount || 0); const tax = Number(p[i].tax || 0); const base = Number(e.target.value) * Number(p[i].quantity || 1); p[i].total = (base - disc + tax).toFixed(2); setQuoteProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 85 }} /></TableCell>
                      <TableCell sx={{ color: "#065F46", fontWeight: 600 }}>{row.list_price && row.quantity ? "₹" + (Number(row.list_price) * Number(row.quantity)).toFixed(2) : "—"}</TableCell>
                      <TableCell><TextField size="small" type="number" value={row.discount || ""} onChange={e => { const p = [...quoteProducts]; p[i].discount = e.target.value; const tax = Number(p[i].tax || 0); const base = Number(p[i].list_price || 0) * Number(p[i].quantity || 1); p[i].total = (base - Number(e.target.value) + tax).toFixed(2); setQuoteProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 75 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.tax || ""} onChange={e => { const p = [...quoteProducts]; p[i].tax = e.target.value; const disc = Number(p[i].discount || 0); const base = Number(p[i].list_price || 0) * Number(p[i].quantity || 1); p[i].total = (base - disc + Number(e.target.value)).toFixed(2); setQuoteProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 65 }} /></TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#065F46" }}>{row.total ? "₹" + row.total : "—"}</TableCell>
                      <TableCell><IconButton size="small" onClick={() => setQuoteProducts(p => p.filter((_, j) => j !== i))} sx={{ color: C.textMuted, "&:hover": { color: C.danger }, p: .3 }}><CloseIcon sx={{ fontSize: 13 }} /></IconButton></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Button size="small" onClick={() => setQuoteProducts(p => [...p, { product_name: "", quantity: "", list_price: "", discount: "", total: "" }])} sx={{ mt: 1.5, textTransform: "none", fontSize: "12.5px", color: "#5B21B6", border: "1px dashed #C4B5FD", borderRadius: "8px", px: 2, "&:hover": { background: "#F5F3FF" } }}>+ Add row</Button>
              {(() => {
                const subTotal = quoteProducts.reduce((s, r) => s + Number(r.total || 0), 0);
                const discountAmt = Number(quoteTotals.discount || 0);
                const taxAmt = Number(quoteTotals.tax || 0);
                const adjustmentAmt = Number(quoteTotals.adjustment || 0);
                const grandTotal = subTotal - discountAmt + taxAmt + adjustmentAmt;
                return (
                  <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                    <Box sx={{ minWidth: 260, display: "flex", flexDirection: "column", gap: .8 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, py: .5, borderBottom: "1px solid #F3F4F6" }}>
                        <Typography sx={{ fontSize: "12.5px", color: C.textSub }}>Sub Total</Typography>
                        <TextField size="small" value={"₹" + subTotal.toFixed(2)} InputProps={{ readOnly: true }} sx={{ width: 130, "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px", background: "#F8FAFC" } }} />
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, py: .5, borderBottom: "1px solid #F3F4F6" }}>
                        <Typography sx={{ fontSize: "12.5px", color: C.textSub }}>Discount (₹)</Typography>
                        <TextField size="small" type="number" value={quoteTotals.discount} onChange={e => setQuoteTotals(p => ({ ...p, discount: e.target.value }))} placeholder="0" sx={{ width: 130, "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" } }} />
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, py: .5, borderBottom: "1px solid #F3F4F6" }}>
                        <Typography sx={{ fontSize: "12.5px", color: C.textSub }}>Tax (₹)</Typography>
                        <TextField size="small" type="number" value={quoteTotals.tax} onChange={e => setQuoteTotals(p => ({ ...p, tax: e.target.value }))} placeholder="0" sx={{ width: 130, "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" } }} />
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, py: .5, borderBottom: "1px solid #F3F4F6" }}>
                        <Typography sx={{ fontSize: "12.5px", color: C.textSub }}>Adjustment (₹)</Typography>
                        <TextField size="small" type="number" value={quoteTotals.adjustment} onChange={e => setQuoteTotals(p => ({ ...p, adjustment: e.target.value }))} placeholder="0" sx={{ width: 130, "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" } }} />
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, py: .8, borderTop: "2px solid #5B21B6", mt: 0.5 }}>
                        <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#5B21B6" }}>Grand Total (₹)</Typography>
                        <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#5B21B6" }}>₹{grandTotal.toFixed(2)}</Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })()}
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#5B21B6", mb: 2, textTransform: "uppercase", letterSpacing: ".05em" }}>Terms &amp; Description</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Terms and Conditions</Typography><TextField size="small" fullWidth multiline rows={3} value={quoteForm.terms_and_conditions || ""} onChange={e => setQuoteForm(p => ({ ...p, terms_and_conditions: e.target.value }))} sx={inputSx} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Description</Typography><TextField size="small" fullWidth multiline rows={3} sx={inputSx} /></Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1, background: "#F8FAFC", borderTop: "1px solid #E2E8F0" }}>
            <Button onClick={() => setQuoteModal(false)} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
            <Button variant="contained"
              onClick={async () => {
                if (!quoteForm.subject?.trim()) { show("Subject required", "error"); return; }
                const subTotal = quoteProducts.reduce((s, r) => s + Number(r.total || 0), 0);
                const discountAmt = Number(quoteTotals.discount || 0);
                const taxAmt = Number(quoteTotals.tax || 0);
                const adjustmentAmt = Number(quoteTotals.adjustment || 0);
                const grandTotal = subTotal - discountAmt + taxAmt + adjustmentAmt;
                const payload = { subject: quoteForm.subject, quoteStage: quoteForm.quote_stage, validUntil: quoteForm.valid_until, contactName: quoteForm.contact_name, companyName: quoteForm.company_name, termsAndConditions: quoteForm.terms_and_conditions, productsJson: JSON.stringify(quoteProducts), subTotal, discount: discountAmt, taxAmount: taxAmt, adjustment: adjustmentAmt, grandTotal, dealId: selected.id, currencyCode: quoteForm.currencyCode || quoteForm.currency || selected.currency || "INR" };
                try {
                  if (quoteEditId) {
                    const r = await api.put(`/deals/${selected.id}/quotes/${quoteEditId}`, payload);
                    setQuotes(p => p.map(q => (q.id === quoteEditId ? { ...q, ...payload, ...(r.data || {}) } : q)));
                  } else {
                    const r = await api.post(`/deals/${selected.id}/quotes`, payload);
                    setQuotes(p => [r.data || { ...payload, id: Date.now() }, ...p]);
                  }
                  setTimeout(() => loadTimeline(selected.id), 300);
                } catch {
                  if (quoteEditId) {
                    setQuotes(p => p.map(q => (q.id === quoteEditId ? { ...q, ...payload } : q)));
                  } else {
                    setQuotes(p => [{ ...payload, id: Date.now() }, ...p]);
                  }
                }
                setQuoteModal(false); show(quoteEditId ? "Quote updated!" : "Quote saved!");
              }}
              sx={{ textTransform: "none", borderRadius: "10px", background: "#5B21B6", "&:hover": { background: "#4C1D95" }, px: 3, fontWeight: 700 }}>
              Save
            </Button>
          </DialogActions>
        </Dialog>

        {/* Invoice Modal */}
        <Dialog open={invoiceModal} onClose={() => setInvoiceModal(false)} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: "16px", maxHeight: "92vh" } }}>
          <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#9A3412,#EA580C)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#fff" }}>{invoiceEditId ? "Edit Invoice" : "Generate Invoice"}</Typography>
            <IconButton onClick={() => setInvoiceModal(false)} sx={{ color: "rgba(255,255,255,.8)" }}><CloseIcon /></IconButton>
          </Box>
          <DialogContent sx={{ px: 3, py: 2.5, background: "#F8FAFC" }}>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#9A3412", mb: 2, textTransform: "uppercase" }}>Invoice Information</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Invoice Name</Typography><TextField size="small" fullWidth value={invoiceForm.subject} onChange={e => setInvoiceForm(p => ({ ...p, subject: e.target.value }))} sx={inputSx} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Status</Typography><FormControl size="small" fullWidth><Select value={invoiceForm.invoice_status} onChange={e => setInvoiceForm(p => ({ ...p, invoice_status: e.target.value }))} sx={selSx} MenuProps={menuProps}>{DOC_STATUSES_LOOKUP.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Invoice Date</Typography><TextField size="small" fullWidth type="date" value={invoiceForm.invoice_date} onChange={e => setInvoiceForm(p => ({ ...p, invoice_date: e.target.value }))} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Due Date</Typography><TextField size="small" fullWidth type="date" value={invoiceForm.due_date} onChange={e => setInvoiceForm(p => ({ ...p, due_date: e.target.value }))} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Contact Name</Typography><TextField size="small" fullWidth value={invoiceForm.contact_name} onChange={e => setInvoiceForm(p => ({ ...p, contact_name: e.target.value }))} sx={inputSx} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Company Name</Typography><TextField size="small" fullWidth value={invoiceForm.company_name} onChange={e => setInvoiceForm(p => ({ ...p, company_name: e.target.value }))} sx={inputSx} /></Box>
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#9A3412", mb: 2, textTransform: "uppercase" }}>Line Items</Typography>
              <Table size="small">
                <TableHead><TableRow sx={{ "& th": { fontSize: "11px", fontWeight: 700, color: C.textSub, py: 1.5, background: "#FAFAFA", textTransform: "uppercase" } }}><TableCell>S.NO</TableCell><TableCell sx={{ minWidth: 160 }}>Product</TableCell><TableCell>Qty</TableCell><TableCell>List Price(₹)</TableCell><TableCell>Discount%</TableCell><TableCell>Tax(₹)</TableCell><TableCell>Total(₹)</TableCell><TableCell></TableCell></TableRow></TableHead>
                <TableBody>
                  {invoiceProducts.map((row, i) => (
                    <TableRow key={i} sx={{ "& td": { py: 1, px: 1 } }}>
                      <TableCell sx={{ color: C.textSub, fontWeight: 600, pl: 2 }}>{i + 1}</TableCell>
                      <TableCell><TextField size="small" value={row.product_name} onChange={e => { const p = [...invoiceProducts]; p[i].product_name = e.target.value; setInvoiceProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 150 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.quantity} onChange={e => { const p = [...invoiceProducts]; p[i].quantity = e.target.value; p[i].total = ((Number(p[i].list_price || 0) * Number(e.target.value)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); setInvoiceProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 65 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.list_price} onChange={e => { const p = [...invoiceProducts]; p[i].list_price = e.target.value; p[i].total = ((Number(e.target.value) * Number(p[i].quantity || 1)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); setInvoiceProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 90 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.discount} onChange={e => { const p = [...invoiceProducts]; p[i].discount = e.target.value; p[i].total = ((Number(p[i].list_price || 0) * Number(p[i].quantity || 1)) * (1 - Number(e.target.value) / 100)).toFixed(2); setInvoiceProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 70 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.tax} onChange={e => { const p = [...invoiceProducts]; p[i].tax = e.target.value; setInvoiceProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 70 }} /></TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#065F46" }}>{row.total ? "₹" + row.total : "—"}</TableCell>
                      <TableCell><IconButton size="small" onClick={() => setInvoiceProducts(p => p.filter((_, j) => j !== i))} sx={{ color: C.textMuted, "&:hover": { color: C.danger }, p: .3 }}><CloseIcon sx={{ fontSize: 13 }} /></IconButton></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Button size="small" onClick={() => setInvoiceProducts(p => [...p, { product_name: "", quantity: "", list_price: "", discount: "", tax: "", total: "" }])} sx={{ mt: 1.5, textTransform: "none", fontSize: "12.5px", color: "#9A3412", border: "1px dashed #FED7AA", borderRadius: "8px", px: 2, "&:hover": { background: "#FFF7ED" } }}>+ Add row</Button>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                <Box sx={{ minWidth: 220 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", py: .5, borderBottom: "1px solid #F3F4F6" }}><Typography sx={{ fontSize: "12.5px", color: C.textSub }}>Sub Total</Typography><Typography sx={{ fontSize: "12.5px", fontWeight: 700 }}>₹{invoiceProducts.reduce((s, r) => s + Number(r.total || 0), 0).toFixed(2)}</Typography></Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", py: .5, borderBottom: "1px solid #F3F4F6" }}><Typography sx={{ fontSize: "12.5px", color: C.textSub }}>Tax</Typography><Typography sx={{ fontSize: "12.5px", fontWeight: 700 }}>₹{invoiceProducts.reduce((s, r) => s + Number(r.tax || 0), 0).toFixed(2)}</Typography></Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", py: .5 }}><Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#9A3412" }}>Grand Total</Typography><Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#9A3412" }}>₹{(invoiceProducts.reduce((s, r) => s + Number(r.total || 0), 0) + invoiceProducts.reduce((s, r) => s + Number(r.tax || 0), 0)).toFixed(2)}</Typography></Box>
                </Box>
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#9A3412", mb: 2, textTransform: "uppercase" }}>Terms &amp; Notes</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Terms and Conditions</Typography><TextField size="small" fullWidth multiline rows={3} value={invoiceForm.terms_and_conditions} onChange={e => setInvoiceForm(p => ({ ...p, terms_and_conditions: e.target.value }))} sx={inputSx} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Description</Typography><TextField size="small" fullWidth multiline rows={3} value={invoiceForm.description} onChange={e => setInvoiceForm(p => ({ ...p, description: e.target.value }))} sx={inputSx} /></Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1, background: "#F8FAFC", borderTop: "1px solid #E2E8F0" }}>
            <Button onClick={() => setInvoiceModal(false)} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
            <Button variant="outlined" onClick={() => window.print()} sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#9A3412", color: "#9A3412", px: 3 }}>🖨 Print</Button>
            <Button variant="contained"
              onClick={async () => {
                if (!invoiceForm.subject?.trim()) { show("Invoice name required", "error"); return; }
                const gt = invoiceProducts.reduce((s, r) => s + Number(r.total || 0), 0) + invoiceProducts.reduce((s, r) => s + Number(r.tax || 0), 0);
                const payload = { subject: invoiceForm.subject, invoiceStatus: invoiceForm.invoice_status, invoiceDate: invoiceForm.invoice_date, dueDate: invoiceForm.due_date, contactName: invoiceForm.contact_name, companyName: invoiceForm.company_name, termsAndConditions: invoiceForm.terms_and_conditions, description: invoiceForm.description, productsJson: JSON.stringify(invoiceProducts), subTotal: invoiceProducts.reduce((s, r) => s + Number(r.total || 0), 0), grandTotal: gt };

                // ── Step 1: Save to Deal invoices ──────────────────────────────
                let savedInvoice = null;
                try {
                  if (invoiceEditId) {
                    const r = await api.put(`/deals/${selected.id}/invoices/${invoiceEditId}`, payload);
                    setInvoices(p => p.map(inv => (inv.id === invoiceEditId ? { ...inv, ...payload, ...(r.data || {}) } : inv)));
                    savedInvoice = r.data || { ...payload, id: invoiceEditId };
                  } else {
                    const r = await api.post(`/deals/${selected.id}/invoices`, payload);
                    setInvoices(p => [r.data, ...p]);
                    savedInvoice = r.data;
                  }
                  setTimeout(() => loadTimeline(selected.id), 300);
                } catch {
                  if (invoiceEditId) {
                    setInvoices(p => p.map(inv => (inv.id === invoiceEditId ? { ...inv, ...payload } : inv)));
                    savedInvoice = { ...payload, id: invoiceEditId };
                  } else {
                    const localInv = { ...payload, id: Date.now() };
                    setInvoices(p => [localInv, ...p]);
                    savedInvoice = localInv;
                  }
                }

                // ── Step 2: Also save to Receivable Invoice (AR) module ────────
                if (!invoiceEditId) {
                  // AccountsReceivable uses /ar/invoice/add with { invoice, items } format
                  // Map deal invoice products → AR line items
                  const arItems = invoiceProducts.map(p => {
                    const unitPrice = Number(p.list_price || 0);
                    const quantity = Number(p.quantity || 1);
                    const discountPct = Number(p.discount || 0);
                    const taxPct = Number(p.tax || 0);
                    return {
                      description: p.product_name || "",
                      quantity,
                      unitPrice,
                      discountPct,
                      taxPct,
                      lineTotal: Number(p.total || 0),
                    };
                  });

                  const arInvoiceForm = {
                    invoiceDate: invoiceForm.invoice_date || new Date().toISOString().split("T")[0],
                    dueDate: invoiceForm.due_date || "",
                    invoiceType: "PRODUCT",
                    customerName: invoiceForm.contact_name || selected.contact_name || "",
                    customerCode: selected.sap_customer_code || "",
                    billToAddress: [selected.address_street1, selected.address_city, selected.address_state, selected.address_country].filter(Boolean).join(", "),
                    shipToAddress: "",
                    contactNumber: selected.contact_phone || "",
                    email: selected.contact_email || "",
                    purchaseOrderNumber: "",
                    currency: selected.currency || "INR",
                    paymentTerms: "Net 30",
                    paymentMethod: "",
                    paymentInstructions: "",
                    lateFeeTerms: "",
                    discountAmount: 0,
                    freightAmount: 0,
                    notes: invoiceForm.terms_and_conditions || invoiceForm.description || "",
                    status: invoiceForm.invoice_status === "Draft" ? "DRAFT" : (invoiceForm.invoice_status || "DRAFT"),
                  };

                  let receivableSaved = false;
                  try {
                    await api.post("/ar/invoice/add", { invoice: arInvoiceForm, items: arItems });
                    receivableSaved = true;
                  } catch { /* AR sync is non-blocking */ }

                  setInvoiceModal(false);
                  show(receivableSaved
                    ? "Invoice saved to Deal & Receivable Invoice! ✅"
                    : "Invoice created! (Receivable Invoice sync pending)");
                } else {
                  setInvoiceModal(false);
                  show("Invoice updated!");
                }
              }}
              sx={{ textTransform: "none", borderRadius: "10px", background: "#9A3412", "&:hover": { background: "#7C2D12" }, px: 3, fontWeight: 700 }}>
              {invoiceEditId ? "Update Invoice" : "Save Invoice"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Sales Order Modal */}
        <Dialog open={soModal} onClose={() => setSoModal(false)} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: "16px", maxHeight: "92vh" } }}>
          <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#065F46,#059669)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#fff" }}>{soEditId ? "Edit Sales Order" : "Create Sales Order"}</Typography>
            <IconButton onClick={() => setSoModal(false)} sx={{ color: "rgba(255,255,255,.8)" }}><CloseIcon /></IconButton>
          </Box>
          <DialogContent sx={{ px: 3, py: 2.5, background: "#F8FAFC" }}>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#065F46", mb: 2, textTransform: "uppercase" }}>Sales Order Information</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Subject *</Typography><TextField size="small" fullWidth value={soForm.subject} onChange={e => setSoForm(p => ({ ...p, subject: e.target.value }))} sx={inputSx} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Status / Stage</Typography><FormControl size="small" fullWidth><Select value={soForm.status} onChange={e => setSoForm(p => ({ ...p, status: e.target.value }))} sx={selSx} MenuProps={menuProps}>{SO_STAGES_LOOKUP.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>SO Creation Date</Typography><TextField size="small" fullWidth type="date" value={soForm.so_creation_date} onChange={e => setSoForm(p => ({ ...p, so_creation_date: e.target.value }))} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Due Date</Typography><TextField size="small" fullWidth type="date" value={soForm.due_date} onChange={e => setSoForm(p => ({ ...p, due_date: e.target.value }))} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Contact Name</Typography><TextField size="small" fullWidth value={soForm.contact_name} onChange={e => setSoForm(p => ({ ...p, contact_name: e.target.value }))} sx={inputSx} /></Box>
                <Box><Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, mb: .5, textTransform: "uppercase" }}>Company Name</Typography><TextField size="small" fullWidth value={soForm.company_name} onChange={e => setSoForm(p => ({ ...p, company_name: e.target.value }))} sx={inputSx} /></Box>
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5, mb: 2 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#065F46", mb: 2, textTransform: "uppercase" }}>Products</Typography>
              <Table size="small">
                <TableHead><TableRow sx={{ "& th": { fontSize: "11px", fontWeight: 700, color: C.textSub, py: 1.5, background: "#FAFAFA", textTransform: "uppercase" } }}><TableCell>S.NO</TableCell><TableCell sx={{ minWidth: 160 }}>Product</TableCell><TableCell>Qty</TableCell><TableCell>List Price(₹)</TableCell><TableCell>Discount%</TableCell><TableCell>Total(₹)</TableCell><TableCell></TableCell></TableRow></TableHead>
                <TableBody>
                  {soProducts.map((row, i) => (
                    <TableRow key={i} sx={{ "& td": { py: 1, px: 1 } }}>
                      <TableCell sx={{ color: C.textSub, fontWeight: 600, pl: 2 }}>{i + 1}</TableCell>
                      <TableCell><FormControl size="small" sx={{ minWidth: 150 }}><Select value={row.product_name || ""} onChange={e => { const p = [...soProducts]; const prod = productList.find(x => (x.product_name || x.productName) === e.target.value); p[i].product_name = e.target.value; if (prod?.price) { p[i].list_price = prod.price; p[i].total = ((Number(prod.price) * Number(p[i].quantity || 1)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); } setSoProducts(p); }} displayEmpty sx={{ fontSize: "12.5px", borderRadius: "6px", "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CFD8DC" } }} MenuProps={menuProps}><MenuItem value="" sx={{ fontSize: "12.5px", color: C.textMuted }}>Select…</MenuItem>{productList.map(p => <MenuItem key={p.id} value={p.product_name || p.productName} sx={{ fontSize: "12.5px" }}>{p.product_name || p.productName}</MenuItem>)}</Select></FormControl></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.quantity} onChange={e => { const p = [...soProducts]; p[i].quantity = e.target.value; p[i].total = ((Number(p[i].list_price || 0) * Number(e.target.value)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); setSoProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 65 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.list_price} onChange={e => { const p = [...soProducts]; p[i].list_price = e.target.value; p[i].total = ((Number(e.target.value) * Number(p[i].quantity || 1)) * (1 - Number(p[i].discount || 0) / 100)).toFixed(2); setSoProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 90 }} /></TableCell>
                      <TableCell><TextField size="small" type="number" value={row.discount} onChange={e => { const p = [...soProducts]; p[i].discount = e.target.value; p[i].total = ((Number(p[i].list_price || 0) * Number(p[i].quantity || 1)) * (1 - Number(e.target.value) / 100)).toFixed(2); setSoProducts(p); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12.5px" }, width: 70 }} /></TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#065F46" }}>{row.total ? "₹" + row.total : "—"}</TableCell>
                      <TableCell><IconButton size="small" onClick={() => setSoProducts(p => p.filter((_, j) => j !== i))} sx={{ color: C.textMuted, "&:hover": { color: C.danger }, p: .3 }}><CloseIcon sx={{ fontSize: 13 }} /></IconButton></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Button size="small" onClick={() => setSoProducts(p => [...p, { product_name: "", quantity: "", list_price: "", discount: "", total: "" }])} sx={{ mt: 1.5, textTransform: "none", fontSize: "12.5px", color: "#065F46", border: "1px dashed #6EE7B7", borderRadius: "8px", px: 2, "&:hover": { background: "#ECFDF5" } }}>+ Add row</Button>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                <Box sx={{ minWidth: 200 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", py: .5, borderBottom: "1px solid #F3F4F6" }}><Typography sx={{ fontSize: "12.5px", color: C.textSub }}>Sub Total</Typography><Typography sx={{ fontSize: "12.5px", fontWeight: 700 }}>₹{soProducts.reduce((s, r) => s + Number(r.total || 0), 0).toFixed(2)}</Typography></Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", py: .5 }}><Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#065F46" }}>Grand Total</Typography><Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#065F46" }}>₹{soProducts.reduce((s, r) => s + Number(r.total || 0), 0).toFixed(2)}</Typography></Box>
                </Box>
              </Box>
            </Box>
            <Box sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 2.5 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#065F46", mb: 2, textTransform: "uppercase" }}>Terms</Typography>
              <TextField size="small" fullWidth multiline rows={3} label="Terms and Conditions" value={soForm.terms_and_conditions} onChange={e => setSoForm(p => ({ ...p, terms_and_conditions: e.target.value }))} sx={inputSx} />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1, background: "#F8FAFC", borderTop: "1px solid #E2E8F0" }}>
            <Button onClick={() => setSoModal(false)} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
            <Button variant="contained"
              onClick={async () => {
                if (!soForm.subject?.trim()) { show("Subject required", "error"); return; }
                const payload = { subject: soForm.subject, status: soForm.status, soCreationDate: soForm.so_creation_date, dueDate: soForm.due_date, contactName: soForm.contact_name, companyName: soForm.company_name, termsAndConditions: soForm.terms_and_conditions, productsJson: JSON.stringify(soProducts), subTotal: soProducts.reduce((s, r) => s + Number(r.total || 0), 0), grandTotal: soProducts.reduce((s, r) => s + Number(r.total || 0), 0), dealId: selected.id, currency: selected.currency || "INR" };
                try {
                  if (soEditId) {
                    const r = await api.put(`/deals/${selected.id}/salesorders/${soEditId}`, payload);
                    setSalesOrders(p => p.map(so => (so.id === soEditId ? { ...so, ...payload, ...(r.data || {}) } : so)));
                  } else {
                    const r = await api.post(`/deals/${selected.id}/salesorders`, payload); setSalesOrders(p => [r.data, ...p]);
                  }
                  setTimeout(() => loadTimeline(selected.id), 300);
                }
                catch {
                  if (soEditId) {
                    setSalesOrders(p => p.map(so => (so.id === soEditId ? { ...so, ...payload } : so)));
                  } else {
                    setSalesOrders(p => [{ ...payload, id: Date.now() }, ...p]);
                  }
                }
                setSoModal(false); show(soEditId ? "Sales Order updated!" : "Sales Order created!");
              }}
              sx={{ textTransform: "none", borderRadius: "10px", background: "#065F46", "&:hover": { background: "#064E3B" }, px: 3, fontWeight: 700 }}>
              {soEditId ? "Update Sales Order" : "Save Sales Order"}
            </Button>
          </DialogActions>
        </Dialog>

        <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
      </Box>
    );
  }

  // ─── CREATE / EDIT VIEW ────────────────────────────────────────────────────
  if (view === "create") {
    const TF = (name, ph, type) => <TextField name={name} value={form[name] || ""} onChange={ch} fullWidth placeholder={ph || ""} size="small" type={type || "text"} sx={inputSx} InputLabelProps={type === "date" ? { shrink: true } : {}} />;
    const Sel = (key, options) => (
      <FormControl fullWidth size="small">
        <Select value={form[key] || ""} onChange={e => csl(key, e.target.value)} displayEmpty sx={selSx} MenuProps={menuProps}>
          {options.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
        </Select>
      </FormControl>
    );

    return (
      <Box sx={{ background: C.bg, minHeight: "calc(100vh - 64px)", fontFamily: "Google Sans, Roboto, sans-serif" }}>
        <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", px: 3, py: 1.8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <IconButton size="small" onClick={() => setView("list")} sx={{ border: "1.5px solid rgba(255,255,255,.4)", borderRadius: "8px", p: .5, color: "#fff", "&:hover": { background: "rgba(255,255,255,.15)" } }}><ArrowBackIcon sx={{ fontSize: 16 }} /></IconButton>
            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>
              {editMode ? "Edit Deal" : "Create Deal"}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Button onClick={() => setView("list")} sx={{ color: "rgba(255,255,255,.85)", textTransform: "none", borderRadius: "8px", border: "1px solid rgba(255,255,255,.35)", px: 2.5 }}>Cancel</Button>
            {dealShowExtension && (
              <Button
                onClick={() => setTimeout(() => document.getElementById("ext-section-DEALS")?.scrollIntoView({ behavior: "smooth" }), 100)}
                startIcon={<TuneIcon sx={{ fontSize: 15 }} />}
                sx={{ color: "rgba(255,255,255,.9)", textTransform: "none", borderRadius: "8px", fontSize: "13.5px", border: "1px solid rgba(255,255,255,.5)", background: "rgba(255,255,255,.12)", "&:hover": { background: "rgba(255,255,255,.22)" }, fontWeight: 700 }}
              >
                Studio Extensions
              </Button>
            )}
            <Button variant="contained" onClick={save} sx={{ background: "#fff", textTransform: "none", borderRadius: "8px", fontWeight: 800, px: 3, color: "#065F46", "&:hover": { background: "#F0FFF4" } }}>Save</Button>
          </Box>
        </Box>
        <Box sx={{ px: 4, py: 3, maxWidth: 1000, mx: "auto" }}>
          <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "14px", p: 3.5, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
            <SectionHead title="Deal / Opportunity Information" />
            <TwoCol><FField label="Deal Name" required>{TF("deal_name", "Enter deal name")}</FField><FField label="Deal Owner"><DealOwnerDropdown value={form.deal_owner || ""} onChange={v => setForm(p => ({ ...p, deal_owner: v }))} owners={owners} onAddOwner={addOwner} isAdmin={dealIsAdminUser} /></FField></TwoCol>
            <TwoCol>
              <FField label="Sequence No">
                <TextField size="small" fullWidth
                  value={form.sequenceNo || (editMode ? "—" : "(Auto-assigned on save)")}
                  disabled
                  sx={{ "& .MuiInputBase-root": { background: "#F0FDF4" }, "& .MuiInputBase-input": { color: "#059669", fontWeight: 700, fontSize: "13.5px" } }}
                />
              </FField>
              <FField label="Company">
                {editMode && form.company_name ? (
                  <TextField
                    value={form.company_name}
                    disabled
                    size="small" fullWidth
                    sx={{ "& .MuiInputBase-root": { background: "#F8FAFC" }, "& .MuiInputBase-input.Mui-disabled": { WebkitTextFillColor: "#374151", fontWeight: 600 } }}
                    helperText={<span style={{ fontSize: "11px", color: "#94A3B8" }}>Company not editable · set from lead</span>}
                  />
                ) : (
                  <FormControl fullWidth size="small">
                    <Select value={form.company_name || ""} onChange={e => { csl("company_name", e.target.value); csl("contact_name", ""); loadContactsForCompany(e.target.value); }} displayEmpty sx={selSx} MenuProps={menuProps}>
                      <MenuItem value="" sx={{ fontSize: "13.5px", color: C.textMuted }}>Select company…</MenuItem>
                      {companiesList.map(c => <MenuItem key={c.id} value={c.company_name} sx={{ fontSize: "13.5px" }}>{c.company_name}</MenuItem>)}
                    </Select>
                  </FormControl>
                )}
              </FField>
            </TwoCol>
            <TwoCol><FField label="Stage">{Sel("stage", DEAL_STAGES)}</FField><FField label="Contact">
              <FormControl fullWidth size="small">
                <Select
                  value={form.contact_name || ""}
                  onChange={e => csl("contact_name", e.target.value)}
                  displayEmpty
                  disabled={!form.company_name || contactsLoading}
                  sx={{
                    ...selSx,
                    ...((!form.company_name || contactsLoading) && {
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0", borderStyle: "dashed" },
                      background: "#F8FAFC",
                    }),
                  }}
                  MenuProps={menuProps}
                >
                  {!form.company_name ? (
                    <MenuItem value="" disabled sx={{ fontSize: "12px", color: C.textMuted, fontStyle: "italic" }}>
                      Select a company first
                    </MenuItem>
                  ) : contactsLoading ? (
                    <MenuItem value="" disabled sx={{ fontSize: "12px", color: C.textMuted }}>
                      Loading contacts…
                    </MenuItem>
                  ) : companyContacts.length > 0 ? (
                    [
                      <MenuItem key="_placeholder" value="" sx={{ fontSize: "13.5px", color: C.textMuted }}>
                        Select contact…
                      </MenuItem>,
                      ...companyContacts.map(c => {
                        const name = [c.first_name, c.last_name].filter(Boolean).join(" ") || c.contact_name || "";
                        return (
                          <MenuItem key={c.id} value={name} sx={{ fontSize: "13.5px" }}>
                            {name}{c.title ? ` — ${c.title}` : ""}{c.designation ? ` (${c.designation})` : ""}
                          </MenuItem>
                        );
                      }),
                    ]
                  ) : form.contact_name ? (
                    [
                      <MenuItem key="cur" value={form.contact_name} sx={{ fontSize: "13.5px" }}>
                        {form.contact_name}
                      </MenuItem>,
                      <MenuItem key="_none" disabled sx={{ fontSize: "11.5px", color: C.textMuted, fontStyle: "italic" }}>
                        No other contacts for this company
                      </MenuItem>,
                    ]
                  ) : (
                    <MenuItem value="" disabled sx={{ fontSize: "12px", color: C.textMuted, fontStyle: "italic" }}>
                      No contacts found for this company
                    </MenuItem>
                  )}
                </Select>
              </FormControl>
            </FField></TwoCol>
            <TwoCol>
              <FField label="Opportunity From">
                <FormControl fullWidth size="small">
                  <Select value={form.opportunity_from || ""} onChange={e => csl("opportunity_from", e.target.value)} displayEmpty sx={selSx} MenuProps={menuProps}>
                    <MenuItem value="" sx={{ fontSize: "13.5px", color: C.textMuted }}>Select…</MenuItem>
                    {OPPORTUNITY_FROMS.map(o => <MenuItem key={o} value={o} sx={{ fontSize: "13.5px" }}>{o}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
              <FField label="Opportunity Type">
                <FormControl fullWidth size="small">
                  <Select value={form.opportunity_type || ""} onChange={e => csl("opportunity_type", e.target.value)} displayEmpty sx={selSx} MenuProps={menuProps}>
                    <MenuItem value="" sx={{ fontSize: "13.5px", color: C.textMuted }}>Select…</MenuItem>
                    {OPPORTUNITY_TYPES.map(o => <MenuItem key={o} value={o} sx={{ fontSize: "13.5px" }}>{o}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
            </TwoCol>
            <TwoCol>
              <FField label="Prospect">{TF("prospect_name", "Prospect / Company name")}</FField>
              <FField label="Source">{Sel("lead_source", LEAD_SOURCES)}</FField>
            </TwoCol>
            <TwoCol>
              <FField label="Closing Date">{TF("closing_date", "", "date")}</FField>
              <FField label="Expected Closing Date">{TF("expected_closing_date", "", "date")}</FField>
            </TwoCol>
            <TwoCol>
              <FField label="Probability (%)">
                <TextField name="probability" value={form.probability || ""} onChange={ch}
                  fullWidth placeholder="e.g. 75" size="small" type="number" sx={inputSx}
                  inputProps={{ min: 0, max: 100 }}
                />
              </FField>
              <FField label="BU (Business Unit)">
                <FormControl fullWidth size="small">
                  <Select value={form.bu || form.pipline || ""} onChange={e => { csl("bu", e.target.value); csl("pipline", e.target.value); }} displayEmpty sx={selSx} MenuProps={menuProps}>
                    <MenuItem value="" sx={{ fontSize: "13.5px", color: C.textMuted }}>Select BU…</MenuItem>
                    {buList.length > 0
                      ? buList.map(b => (
                          <MenuItem key={b.id} value={b.buCode || b.buName} sx={{ fontSize: "13.5px" }}>
                            <Box sx={{ display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
                              <span>{b.buName}</span>
                              {b.buCode && <span style={{ fontSize: "10px", color: "#94A3B8", fontFamily: "monospace" }}>{b.buCode}</span>}
                            </Box>
                          </MenuItem>
                        ))
                      : PIPELINES_LOOKUP.map(p => <MenuItem key={p} value={p} sx={{ fontSize: "13.5px" }}>{p}</MenuItem>)
                    }
                  </Select>
                </FormControl>
              </FField>
            </TwoCol>
            <TwoCol><FField label="Lead Scale">{Sel("lead_scale", LEAD_SCALES_LOOKUP)}</FField><FField label="Manager">{TF("manager", "Manager name")}</FField></TwoCol>
            <TwoCol><FField label="Organization">{TF("priority", " ")}</FField></TwoCol>
            <Box sx={{ mb: 1.5 }}>
              <CurrencyField
                currency={form.currency || "INR"}
                exchangeRate={parseFloat(form.exchange_rate) || 1}
                source={form.currency_source || "DEFAULT"}
                currencies={currencyList}
                baseCurrency={baseCurrency}
                onChange={(code, rate, source) => {
                  csl("currency", code);
                  csl("exchange_rate", rate);
                  csl("currency_source", source);
                }}
              />
            </Box>

            <SectionHead title="Contact Information" />
            <TwoCol><FField label="Contact Name">{TF("contact_name", "Contact person")}</FField><FField label="Designation">{TF("designation", "e.g. Manager, Director…")}</FField></TwoCol>
            <TwoCol><FField label="Email">{TF("contact_email", "contact@company.com", "email")}</FField><FField label="Phone">{TF("contact_phone", "+91 …")}</FField></TwoCol>
            <TwoCol><FField label="WhatsApp">{TF("whatsapp", "WhatsApp number")}</FField><Box /></TwoCol>

            <SectionHead title="Address Information" />
            <GeographySelector geo={geo} label="Geography" gridProps={{ xs: 12, sm: 6, md: 3 }} />

            <SectionHead title="Organisation" />
            <TwoCol>
              <FField label="No of Employees">
                <FormControl fullWidth size="small">
                  <Select value={form.no_of_employees || ""} onChange={e => csl("no_of_employees", e.target.value)} displayEmpty sx={selSx} MenuProps={menuProps}>
                    {EMPLOYEE_RANGES.map(o => <MenuItem key={o} value={o} sx={{ fontSize: "13.5px" }}>{o}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
              <FField label="Industry">{TF("industry", "e.g. Technology, Healthcare")}</FField>
            </TwoCol>
            <TwoCol>
              <FField label="Market Segment">{TF("market_segment", "e.g. SMB / Enterprise")}</FField>
              <FField label="City">{TF("city", "City")}</FField>
            </TwoCol>
            <TwoCol>
              <FField label="Annual Revenue">{TF("annual_revenue", "e.g. 5000000")}</FField>
              <FField label="Fax">{TF("fax", "Fax number")}</FField>
            </TwoCol>

            <SectionHead title="Opportunity Value" />
            <TwoCol>
              <FField label="Opportunity Amount (USD)">
                <TextField name="opportunity_amount" value={form.opportunity_amount || ""} onChange={ch}
                  fullWidth placeholder="0.00" size="small" sx={inputSx}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Typography sx={{ fontSize: "13px", color: C.textSub, fontWeight: 600 }}>$</Typography></InputAdornment> }}
                />
              </FField>
              <FField label="Amount (Base Currency)">
                <TextField name="amount" value={form.amount || ""} onChange={ch}
                  fullWidth placeholder="0.00" size="small" sx={inputSx}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Typography sx={{ fontSize: "13px", color: C.textSub, fontWeight: 600 }}>₹</Typography></InputAdornment> }}
                />
              </FField>
            </TwoCol>

            <SectionHead title="Product & Amount" />
            <TwoCol>
              <FField label="Amount (₹)">
                <TextField name="amount" value={form.amount || ""} onChange={ch} fullWidth placeholder="0.00" size="small" sx={inputSx} InputProps={{ startAdornment: <InputAdornment position="start"><Typography sx={{ fontSize: "13px", color: C.textSub, fontWeight: 600 }}>₹</Typography></InputAdornment> }} />
              </FField>
              <FField label="Product">
                <FormControl fullWidth size="small">
                  <Select value={form.product || ""} onChange={e => csl("product", e.target.value)} displayEmpty sx={selSx} MenuProps={menuProps}>
                    <MenuItem value="" sx={{ fontSize: "13.5px", color: C.textMuted }}>Select product…</MenuItem>
                    {productList.map(p => <MenuItem key={p.id} value={p.product_name || p.productName} sx={{ fontSize: "13.5px" }}>{p.product_name || p.productName}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
            </TwoCol>
            <TwoCol><FField label="Quantity">{TF("quantity", "0")}</FField><FField label="Unit Cost">{TF("per_unit_cost", "0.00")}</FField></TwoCol>
            <TwoCol><FField label="Campaign Source">{TF("campaign_source", "Campaign name")}</FField><FField label="Dealer Assigned">
              <FormControl fullWidth size="small">
                <Select
                  value={form.dealer_assigned || ""}
                  onChange={e => csl("dealer_assigned", e.target.value)}
                  displayEmpty
                  disabled={dealerLoading}
                  sx={selSx}
                  MenuProps={menuProps}
                >
                  <MenuItem value="" sx={{ fontSize: "13.5px", color: C.textMuted }}>
                    {dealerLoading ? "Loading dealers…" : "Select dealer…"}
                  </MenuItem>
                  {dealerList.map(d => {
                    const name = d.dealer_name || d.name || d.dealerName || "";
                    return <MenuItem key={d.id} value={name} sx={{ fontSize: "13.5px" }}>{name}</MenuItem>;
                  })}
                  {!dealerLoading && dealerList.length === 0 && form.dealer_assigned && (
                    <MenuItem value={form.dealer_assigned} sx={{ fontSize: "13.5px" }}>{form.dealer_assigned}</MenuItem>
                  )}
                </Select>
              </FormControl>
            </FField></TwoCol>

            <SectionHead title="Additional Info" />
            <TwoCol><FField label="SAP Customer Code">{TF("sap_customer_code", "SAP code")}</FField><FField label="Secondary Contacts">{TF("secondary_contacts", "Secondary contact")}</FField></TwoCol>
            <TwoCol><FField label="Reason for Lost">{TF("reason_for_lost", "Reason if lost")}</FField><Box /></TwoCol>
            <Box sx={{ mb: 2 }}><FField label="Description"><TextField name="description" value={form.description || ""} onChange={ch} multiline rows={3} fullWidth placeholder="Add description…" size="small" sx={inputSx} /></FField></Box>
          {/* ── Studio Extensions (Admin + Setup Mode only) ── */}
          {dealShowExtension && <DealStudioExtension recordId={form?.id || null} />}
          </Box>
        </Box>

        <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
        <BulkUploadDialog
          open={bulkUploadOpen}
          onClose={() => setBulkUploadOpen(false)}
          onParsed={async (rows, file) => {
            setBulkUploadOpen(false);
            let successCount = 0, failCount = 0;
            for (const deal of rows) {
              try {
                await api.post("/deals/save", toBackendPayload(deal));
                successCount++;
              } catch {
                failCount++;
              }
            }
            try {
              const formData = new FormData();
              formData.append("moduleName", "Deals");
              formData.append("file", file);
              await api.post("/api/upload-management/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
              });
            } catch {
              // non-blocking
            }
            setView("list");
            load();
            setNotify({ open: true, msg: `Bulk upload done: ${successCount} saved${failCount > 0 ? `, ${failCount} failed` : ""}`, sev: failCount > 0 ? "warning" : "success" });
          }}
        />


      </Box>
    );
  }

  // ─── LIST VIEW ─────────────────────────────────────────────────────────────
  const dealsCSS = `
    .dv-wrap { font-family: 'Google Sans', Roboto, sans-serif; background: #EEF2F7; min-height: calc(100vh - 64px); padding: 24px; display: flex; flex-direction: column; }

    /* ── HEADER BANNER ── */
    .dv-banner {
      background: linear-gradient(135deg, #065F46 0%, #059669 50%, #0891B2 100%);
      border-radius: 16px; padding: 24px 28px;
      display: flex; align-items: center; justify-content: space-between;
      position: relative; overflow: hidden; margin-bottom: 20px;
      box-shadow: 0 8px 32px rgba(5,150,105,0.28);
    }
    .dv-banner::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,.06); pointer-events:none; }
    .dv-banner::after  { content:''; position:absolute; bottom:-40px; right:120px; width:140px; height:140px; border-radius:50%; background:rgba(255,255,255,.04); pointer-events:none; }
    .dv-banner-left { display:flex; align-items:center; gap:14px; }
    .dv-banner-icon { width:50px; height:50px; background:rgba(255,255,255,.15); border-radius:14px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,.2); backdrop-filter:blur(8px); }
    .dv-banner-title { font-size:20px; font-weight:800; color:#fff; letter-spacing:-0.3px; line-height:1.2; }
    .dv-banner-sub { font-size:12px; color:rgba(255,255,255,.65); margin-top:3px; }
    .dv-banner-actions { display:flex; gap:10px; align-items:center; position:relative; z-index:1; }
    .dv-btn-new { background:#fff; color:#065F46; font-family:inherit; font-size:13px; font-weight:700; padding:9px 18px; border-radius:10px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; box-shadow:0 2px 8px rgba(0,0,0,.12); transition:all .18s; }
    .dv-btn-new:hover { transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,.16); }
    .dv-btn-upload { background:rgba(255,255,255,.15); color:#fff; font-family:inherit; font-size:12px; font-weight:700; padding:9px 16px; border-radius:10px; border:1px solid rgba(255,255,255,.35); cursor:pointer; display:flex; align-items:center; gap:6px; transition:all .18s; }
    .dv-btn-upload:hover { background:rgba(255,255,255,.25); }

    /* ── TABS ── */
    .dv-tabs { display:flex; margin-bottom:20px; gap:4px; flex-wrap:wrap; }
    .dv-tab { padding:7px 14px; border-radius:10px; cursor:pointer; font-size:12.5px; font-weight:500; color:#64748B; background:#fff; border:1.5px solid #E2E8F0; transition:all .15s; white-space:nowrap; display:flex; align-items:center; gap:6px; font-family:inherit; }
    .dv-tab.active { background:#059669; color:#fff; border-color:#059669; font-weight:700; box-shadow:0 2px 8px rgba(5,150,105,.3); }
    .dv-tab:hover:not(.active) { border-color:#CBD5E1; background:#F8FAFC; }
    .dv-tab-count { font-size:10px; font-weight:700; padding:1px 6px; border-radius:10px; background:rgba(255,255,255,.25); }
    .dv-tab:not(.active) .dv-tab-count { background:#F1F5F9; color:#64748B; }

    /* ── STAGE FILTER PILL ── */
    .dv-stage-banner { display:flex; align-items:center; gap:10px; background:#ECFDF5; border:1px solid #86EFAC; border-radius:10px; padding:8px 14px; margin-bottom:16px; }
    .dv-stage-pill { background:#059669; color:#fff; font-size:11px; font-weight:700; padding:3px 10px; border-radius:20px; }
    .dv-clear-link { font-size:11.5px; color:#DC2626; font-weight:600; cursor:pointer; margin-left:auto; display:flex; align-items:center; gap:4px; }

    /* ── LAYOUT ── */
    .dv-layout { display:flex; gap:16px; flex:1; align-items:stretch; }

    /* ── SIDEBAR ── */
    .dv-sidebar { width:252px; flex-shrink:0; background:#fff; border-radius:14px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,.05); overflow:hidden; display:flex; flex-direction:column; }
    .dv-sidebar-section { padding:12px 14px; border-bottom:1px solid #F1F5F9; }
    .dv-sidebar-section:last-child { border-bottom:none; }
    .dv-search-box { display:flex; align-items:center; gap:8px; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:7px 11px; transition:all .15s; }
    .dv-search-box:focus-within { border-color:#059669; background:#fff; box-shadow:0 0 0 3px rgba(5,150,105,.1); }
    .dv-search-box input { border:none; outline:none; background:transparent; font-family:inherit; font-size:13px; color:#0F172A; width:100%; }
    .dv-search-icon { color:#94A3B8; display:flex; flex-shrink:0; }
    .dv-sidebar-title { font-size:11px; font-weight:800; color:#0F172A; text-transform:uppercase; letter-spacing:.06em; margin-bottom:8px; display:flex; align-items:center; justify-content:space-between; cursor:pointer; }
    .dv-sidebar-title-right { font-size:10.5px; color:#059669; font-weight:600; cursor:pointer; }
    .dv-stage-item { display:flex; align-items:center; justify-content:space-between; padding:6px 8px; border-radius:8px; cursor:pointer; margin-bottom:2px; transition:all .15s; border:1.5px solid transparent; }
    .dv-stage-item:hover { background:#F0FDF4; }
    .dv-stage-item.active { border-color: var(--sc); background: color-mix(in srgb, var(--sc) 12%, transparent); }
    .dv-stage-dot { width:9px; height:9px; border-radius:50%; flex-shrink:0; }
    .dv-stage-label { font-size:12px; color:#64748B; font-weight:400; }
    .dv-stage-label.active { font-weight:700; }
    .dv-stage-count { font-size:10.5px; color:#fff; font-weight:700; padding:1px 8px; border-radius:10px; min-width:22px; text-align:center; }
    .dv-filter-divider { height:1px; background:#F1F5F9; margin:8px 0; }
    .dv-filter-item { display:flex; align-items:center; justify-content:space-between; padding:5px 6px; border-radius:7px; cursor:pointer; transition:background .12s; margin-bottom:2px; }
    .dv-filter-item:hover { background:#F0FDF4; }
    .dv-filter-item.active { background:#D1FAE5; }
    .dv-filter-label { font-size:12px; color:#475569; font-weight:500; }
    .dv-filter-label.active { color:#059669; font-weight:700; }
    .dv-filter-count { font-size:10px; font-weight:700; color:#fff; background:#059669; padding:1px 7px; border-radius:10px; min-width:22px; text-align:center; }
    .dv-check-item { display:flex; align-items:center; gap:8px; padding:5px 6px; border-radius:7px; cursor:pointer; transition:background .12s; margin-bottom:2px; }
    .dv-check-item:hover { background:#F8FAFC; }
    .dv-check-item.checked { background:#F0FDF4; }
    .dv-checkbox { width:14px; height:14px; border-radius:3px; border:1.5px solid #CBD5E1; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:#fff; }
    .dv-checkbox.checked { background:#059669; border-color:#059669; }
    .dv-sidebar-scroll { flex:1; overflow-y:auto; padding:12px 14px; }

    /* ── VIEW TOGGLE ── */
    .dv-view-row { display:flex; align-items:center; justify-content:space-between; }
    .dv-view-toggle { display:flex; gap:4px; }
    .dv-view-btn { background:none; border:1.5px solid #E2E8F0; border-radius:7px; padding:5px 8px; cursor:pointer; color:#94A3B8; display:flex; align-items:center; transition:all .12s; font-family:inherit; }
    .dv-view-btn.active { background:#059669; border-color:#059669; color:#fff; }

    /* ── MAIN CONTENT ── */
    .dv-main { flex:1; min-width:0; display:flex; flex-direction:column; gap:0; }
    .dv-card { background:#fff; border-radius:14px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,.05); overflow:hidden; }
    .dv-card-toolbar { padding:11px 16px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; }
    .dv-toolbar-left { display:flex; align-items:center; gap:8px; }
    .dv-toolbar-title { font-size:13.5px; font-weight:700; color:#0F172A; }
    .dv-count-badge { background:#D1FAE5; color:#059669; font-size:10px; font-weight:700; padding:2px 8px; border-radius:20px; }
    .dv-sel-badge { font-size:12px; color:#7C3AED; font-weight:600; background:#EDE9FE; padding:3px 10px; border-radius:8px; }

    /* ── TABLE ── */
    .dv-tbl-wrap { overflow-x:auto; }
    .dv-tbl { width:100%; border-collapse:collapse; }
    .dv-tbl thead { background:#F8FAFC; }
    .dv-tbl th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
    .dv-tbl th:first-child { padding-left:18px; }
    .dv-tbl th.center { text-align:center; }
    .dv-tbl td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
    .dv-tbl td:first-child { padding-left:18px; }
    .dv-tbl tr:last-child td { border-bottom:none; }
    .dv-tbl tr:hover td { background:#F0FDF4; cursor:pointer; }
    .dv-td-center { text-align:center; }
    .dv-mono { font-family:monospace; font-size:12px; color:#059669; font-weight:700; }
    .dv-id-text { font-family:monospace; font-size:12px; color:#94A3B8; font-weight:600; }

    /* ── CELLS ── */
    .dv-owner-cell { display:flex; align-items:center; gap:10px; }
    .dv-avatar { width:34px; height:34px; border-radius:50%; font-size:13px; font-weight:700; color:#fff; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .dv-avatar-sm { width:28px; height:28px; border-radius:50%; font-size:11px; font-weight:700; color:#fff; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .dv-deal-name { font-size:13px; font-weight:600; color:#059669; }
    .dv-text-muted { font-size:13px; color:#64748B; }
    .dv-stage-chip { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 10px; border-radius:20px; color:#fff; white-space:nowrap; }
    .dv-amount-chip { display:inline-flex; background:#D1FAE5; color:#065F46; padding:3px 10px; border-radius:6px; font-size:12.5px; font-weight:700; }

    /* ── ACTIONS ── */
    .dv-actions { display:flex; gap:3px; justify-content:center; }
    .dv-btn-icon { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:6px; transition:background .12s; }
    .dv-btn-icon:hover { background:#F1F5F9; }
    .dv-btn-icon.edit:hover { background:#D1FAE5; }
    .dv-btn-icon.del:hover { background:#FEF2F2; }

    /* ── PAGINATION ── */
    .dv-pagination { padding:11px 16px; border-top:1px solid #F1F5F9; display:flex; align-items:center; gap:10px; font-size:12px; color:#64748B; }
    .dv-page-info { flex:1; }
    .dv-page-controls { display:flex; align-items:center; gap:5px; }
    .dv-page-btn { background:none; border:1px solid #E2E8F0; color:#475569; font-family:inherit; font-size:12px; font-weight:600; padding:4px 10px; border-radius:6px; cursor:pointer; transition:all .12s; }
    .dv-page-btn:hover:not(:disabled) { background:#F1F5F9; border-color:#CBD5E1; }
    .dv-page-btn:disabled { opacity:.4; cursor:not-allowed; }
    .dv-page-btn.active { background:#059669; color:#fff; border-color:#059669; }

    /* ── GRID ── */
    .dv-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px; padding:16px; }
    .dv-grid-card { background:#fff; border:1px solid #E2E8F0; border-radius:14px; overflow:hidden; cursor:pointer; transition:all .22s; box-shadow:0 2px 8px rgba(0,0,0,.06); }
    .dv-grid-card:hover { box-shadow:0 8px 28px rgba(0,0,0,.12); transform:translateY(-3px); }
    .dv-grid-card-stripe { height:4px; }
    .dv-grid-card-body { padding:18px; }
    .dv-grid-card-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:12px; }
    .dv-grid-info-row { display:flex; align-items:center; gap:8px; margin-bottom:5px; font-size:12.5px; color:#64748B; }
    .dv-grid-info-icon { color:#059669; display:flex; flex-shrink:0; }
    .dv-grid-card-footer { display:flex; gap:8px; margin-top:12px; padding-top:10px; border-top:1px solid #F1F5F9; }
    .dv-grid-btn { flex:1; padding:6px 10px; border-radius:8px; font-family:inherit; font-size:12px; font-weight:700; cursor:pointer; border:none; transition:all .15s; }
    .dv-grid-btn.edit { background:#D1FAE5; color:#065F46; }
    .dv-grid-btn.del  { background:#FEF2F2; color:#DC2626; padding:6px 10px; }

    /* ── EMPTY / SPINNER ── */
    .dv-empty { text-align:center; padding:60px 20px; color:#94A3B8; }
    .dv-empty-icon { font-size:40px; margin-bottom:12px; }
    .dv-empty-text { font-size:13px; }
    .dv-spinner { display:flex; align-items:center; justify-content:center; padding:48px; }
    .dv-spin { width:28px; height:28px; border:3px solid #E2E8F0; border-top-color:#059669; border-radius:50%; animation:dv-rotate .7s linear infinite; }
    @keyframes dv-rotate { to { transform:rotate(360deg); } }

    @media (max-width:900px) {
      .dv-layout { flex-direction:column; }
      .dv-sidebar { width:100%; max-height:none; }
    }
  `;

  const totalPages = Math.ceil(filtered.length / ROWS) || 1;

  return (
    <div className="dv-wrap">
      <style>{dealsCSS}</style>

      {/* ── Header Banner ── */}
      <div className="dv-banner">
        <div className="dv-banner-left">
          <div className="dv-banner-icon">💰</div>
          <div>
            <div className="dv-banner-title">Deals</div>
            <div className="dv-banner-sub">Manage &amp; track all CRM deals</div>
          </div>
        </div>
        <div className="dv-banner-actions">
          <button className="dv-btn-upload" onClick={() => setBulkUploadOpen(true)}>⬆ Bulk Upload</button>
          <button className="dv-btn-new" onClick={doAdd}>+ Create Deal</button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="dv-tabs">
        {TABS.map((t, i) => (
          <button key={t.label} className={`dv-tab${tab === i ? " active" : ""}`} onClick={() => setTab(i)}>
            {t.label}
            <span className="dv-tab-count">{deals.filter(d => t.filter(d, currentUser)).length}</span>
          </button>
        ))}
      </div>

      {/* ── Stage Filter Active Banner ── */}
      {stageFilter && (
        <div className="dv-stage-banner">
          <span style={{ fontSize: "12px", color: "#065F46", fontWeight: 500 }}>Filtered by stage:</span>
          <span className="dv-stage-pill">{stageFilter}</span>
          <span className="dv-clear-link" onClick={() => setStageFilter(null)}>
            <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Clear filter
          </span>
        </div>
      )}

      {/* ── Layout: Sidebar + Main ── */}
      <div className="dv-layout">

        {/* Sidebar */}
        <div className="dv-sidebar">
          {/* Search */}
          <div className="dv-sidebar-section">
            <div className="dv-search-box">
              <span className="dv-search-icon">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deals…" />
              {search && (
                <span style={{ cursor: "pointer", color: "#94A3B8", display: "flex" }} onClick={() => setSearch("")}>
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </span>
              )}
            </div>
          </div>

          {/* View toggle */}
          <div className="dv-sidebar-section">
            <div className="dv-view-row">
              <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748B" }}>View</span>
              <div className="dv-view-toggle">
                <button className={`dv-view-btn${viewMode === "table" ? " active" : ""}`} onClick={() => setViewMode("table")} title="Table">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                </button>
                <button className={`dv-view-btn${viewMode === "grid" ? " active" : ""}`} onClick={() => setViewMode("grid")} title="Grid">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="4"/><rect x="3" y="10" width="18" height="4"/><rect x="3" y="17" width="18" height="4"/></svg>
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable sidebar content */}
          <div className="dv-sidebar-scroll">
            {/* Pipeline Stages */}
            <div className="dv-sidebar-title">
              <span>Pipeline Stages</span>
              {stageFilter && <span className="dv-sidebar-title-right" onClick={() => setStageFilter(null)}>Clear ×</span>}
            </div>

            {/* Stage search */}
            <div className="dv-search-box" style={{ marginBottom: 10 }}>
              <span className="dv-search-icon">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input value={sidebarSearch} onChange={e => setSidebarSearch(e.target.value)} placeholder="Search stages…" style={{ fontSize: "12px" }} />
              {sidebarSearch && (
                <span style={{ cursor: "pointer", color: "#94A3B8", display: "flex" }} onClick={() => setSidebarSearch("")}>
                  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </span>
              )}
            </div>

            {filteredPipelineStages.length === 0 && DEAL_STAGES.length === 0
              ? [1,2,3,4,5].map(i => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 6px", marginBottom: 3 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#E2E8F0" }} />
                      <div style={{ width: 60 + i * 10, height: 10, borderRadius: 4, background: "#F1F5F9" }} />
                    </div>
                    <div style={{ width: 22, height: 16, borderRadius: 6, background: "#F1F5F9" }} />
                  </div>
                ))
              : filteredPipelineStages.length === 0
              ? <div style={{ fontSize: "11.5px", color: "#94A3B8", textAlign: "center", padding: "10px 0" }}>No stages found</div>
              : filteredPipelineStages.map(s => {
                  const sm = getSM(s);
                  const count = deals.filter(d => d.stage === s).length;
                  const isActive = stageFilter === s;
                  return (
                    <div
                      key={s}
                      className={`dv-stage-item${isActive ? " active" : ""}`}
                      style={{ "--sc": sm.bg }}
                      onClick={() => setStageFilter(prev => prev === s ? null : s)}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div className="dv-stage-dot" style={{ background: sm.bg, boxShadow: isActive ? `0 0 0 3px ${sm.bg}30` : "none" }} />
                        <span className={`dv-stage-label${isActive ? " active" : ""}`} style={{ color: isActive ? sm.bg : "#64748B" }}>{s}</span>
                      </div>
                      <span className="dv-stage-count" style={{ background: isActive ? sm.bg : sm.bg + "99", boxShadow: isActive ? `0 2px 6px ${sm.glow}` : "none" }}>{count}</span>
                    </div>
                  );
                })
            }

            <div className="dv-filter-divider" />

            {/* Saved Filters: per-user API filters + TABS */}
            <div className="dv-sidebar-title" onClick={() => setSavedOpen(p => !p)}>
              <span>Saved Filters</span>
              <span style={{ fontSize: "12px", color: "#94A3B8" }}>{savedOpen ? "▲" : "▼"}</span>
            </div>
            {savedOpen && (
              <>
                {/* Per-user saved filters from API */}
                {dealSavedFiltersLoading
                  ? <div style={{ display: "flex", justifyContent: "center", padding: "12px" }}><div style={{ width: 18, height: 18, border: "3px solid #E2E8F0", borderTopColor: "#059669", borderRadius: "50%", animation: "dv-rotate 0.7s linear infinite" }} /></div>
                  : dealSavedFilters.length > 0 && dealSavedFilters.map(sf => {
                    const isActive = activeDealSavedFilter?.id === sf.id;
                    return (
                      <div key={sf.id} className={`dv-filter-item${isActive ? " active" : ""}`} style={{ position: "relative" }}>
                        <span className={`dv-filter-label${isActive ? " active" : ""}`} style={{ flex: 1, cursor: "pointer" }}
                          onClick={() => isActive ? applyDealSavedFilterFromSidebar(null) : applyDealSavedFilterFromSidebar(sf)}>
                          {sf.name}
                        </span>
                        <button title="Delete" onClick={async (e) => {
                          e.stopPropagation();
                          try { await api.delete(`/deals/saved-filters/${sf.id}`); setDealSavedFilters(prev => prev.filter(x => x.id !== sf.id)); if (isActive) applyDealSavedFilterFromSidebar(null); } catch {}
                        }} style={{ background: "none", border: "none", cursor: "pointer", color: "#CBD5E1", padding: "0 2px", display: "flex", alignItems: "center" }}>
                          <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /></svg>
                        </button>
                      </div>
                    );
                  })
                }
                {activeDealSavedFilter && (
                  <div className="dv-clear-link" onClick={() => applyDealSavedFilterFromSidebar(null)} style={{ fontSize: 11, color: "#94A3B8", cursor: "pointer", padding: "4px 6px", display: "flex", alignItems: "center", gap: 4 }}>
                    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>Clear saved filter
                  </div>
                )}
                {dealSavedFilters.length > 0 && <div className="dv-filter-divider" style={{ margin: "6px 0" }} />}
                {/* Built-in tab filters */}
                {TABS.map((t, i) => (
                  <div key={t.label} className={`dv-filter-item${tab === i && !activeDealSavedFilter ? " active" : ""}`} onClick={() => { setTab(i); setActiveDealSavedFilter(null); setAdvancedFilterActive(false); }}>
                    <span className={`dv-filter-label${tab === i && !activeDealSavedFilter ? " active" : ""}`}>{t.label}</span>
                    <span className="dv-filter-count">{deals.filter(d => t.filter(d, currentUser)).length}</span>
                  </div>
                ))}
              </>
            )}

            <div className="dv-filter-divider" />

            {/* System Filters */}
            <div className="dv-sidebar-title" onClick={() => setSysOpen(p => !p)}>
              <span>System Filters</span>
              <span style={{ fontSize: "12px", color: "#94A3B8" }}>{sysOpen ? "▲" : "▼"}</span>
            </div>
            {sysOpen && SYS_FILTERS.map(f => {
              const checked = !!sysFilters[f];
              return (
                <div key={f} className={`dv-check-item${checked ? " checked" : ""}`} onClick={() => setSysFilters(p => ({ ...p, [f]: !p[f] }))}>
                  <div className={`dv-checkbox${checked ? " checked" : ""}`}>
                    {checked && <svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                  <span style={{ fontSize: "12px", color: checked ? "#059669" : "#64748B", fontWeight: checked ? 700 : 400 }}>{f}</span>
                </div>
              );
            })}

            <div className="dv-filter-divider" />

            {/* ── Zoho-style Advanced Filter ── */}
            <ZohoFilter
              module="DEAL"
              fields={DEAL_FIELDS}
              api={api}
              apiFilterUrl="/deals/filter"
              savedFiltersUrl="/deals/saved-filters"
              onFilter={(results) => {
                setAdvancedFilterResults(results);
                setAdvancedFilterActive(true);
                setStageFilter(null);
                setActiveDealSavedFilter(null);
              }}
              onClear={() => {
                setAdvancedFilterActive(false);
                setAdvancedFilterResults([]);
              }}
              onSaved={(newFilter) => {
                setDealSavedFilters(prev => {
                  const exists = prev.some(f => f.id === newFilter.id);
                  return exists ? prev : [...prev, newFilter];
                });
              }}
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="dv-main">
          <div className="dv-card">
            {/* Toolbar */}
            <div className="dv-card-toolbar">
              <div className="dv-toolbar-left">
                <span style={{ fontSize: "16px" }}>💰</span>
                <span className="dv-toolbar-title">{TABS[tab]?.label}</span>
                <span className="dv-count-badge">{filtered.length}</span>
                {stageFilter && <span style={{ fontSize: "11px", color: "#059669", background: "#D1FAE5", padding: "2px 8px", borderRadius: "8px", fontWeight: 600 }}>Stage: {stageFilter}</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {selRows.length > 0 && (
                  <>
                    <span className="dv-sel-badge">{selRows.length} selected</span>
                    {hasAiAccess && (
                      <button
                        onClick={() => setSummarizerOpen(true)}
                        style={{
                          display: "flex", alignItems: "center", gap: "6px",
                          background: "linear-gradient(135deg, #059669, #0891B2)",
                          color: "#fff", border: "none", borderRadius: "8px",
                          padding: "6px 14px", fontSize: "12.5px", fontWeight: 700,
                          cursor: "pointer", fontFamily: "inherit",
                          boxShadow: "0 2px 8px rgba(5,150,105,0.4)", transition: "all 0.18s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                        onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
                      >✨Selected Deal Summarize</button>
                    )}
                    <button
                      onClick={() => setSelRows([])}
                      style={{
                        background: "none", border: "1px solid #E2E8F0", borderRadius: "6px",
                        padding: "5px 8px", cursor: "pointer", color: "#94A3B8",
                        fontSize: "11px", fontFamily: "inherit",
                      }}
                    >✕ Clear</button>
                  </>
                )}
              </div>
            </div>

            {/* TABLE VIEW */}
            {viewMode === "table" && (
              <div className="dv-tbl-wrap">
                <table className="dv-tbl">
                  <thead>
                    <tr>
                      <th style={{ width: 42 }}>
                        <input type="checkbox" checked={allSel} onChange={toggleAll} style={{ cursor: "pointer", accentColor: "#059669" }} />
                      </th>
                      <th>ID</th>
                      <th>Deal Name</th>
                      <th>Deal Owner</th>
                      <th>Stage</th>
                      <th>Company</th>
                      <th>Contact</th>
                      <th>Seq No</th>
                      <th>Amount</th>
                      <th>Closing Date</th>
                      <th className="center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr><td colSpan={11}>
                        <div className="dv-empty">
                          <div className="dv-empty-icon">💰</div>
                          <div className="dv-empty-text">{stageFilter ? `No deals in stage "${stageFilter}"` : "No deals found."}</div>
                        </div>
                      </td></tr>
                    ) : paginated.map(d => (
                      <tr key={d.id}>
                        <td onClick={e => { e.stopPropagation(); setSelRows(s => s.includes(d.id) ? s.filter(x => x !== d.id) : [...s, d.id]); }}>
                          <input type="checkbox" checked={selRows.includes(d.id)} onChange={() => {}} style={{ cursor: "pointer", accentColor: "#059669" }} />
                        </td>
                        <td onClick={() => doDetail(d)} className="dv-id-text">#{d.id}</td>
                        <td onClick={() => doDetail(d)}>
                          <div className="dv-owner-cell">
                            <div className="dv-avatar-sm" style={{ background: avColor(d.deal_name || "?") }}>
                              {d.deal_name?.charAt(0)?.toUpperCase() || "?"}
                            </div>
                            <span className="dv-deal-name">{d.deal_name || "—"}</span>
                          </div>
                        </td>
                        <td onClick={() => doDetail(d)}>
                          <div className="dv-owner-cell">
                            <div className="dv-avatar" style={{ background: avColor(d.deal_owner || "P") }}>
                              {(d.deal_owner || "P").charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontSize: "13px", fontWeight: 500 }}>{d.deal_owner || "Pre-Sales"}</span>
                          </div>
                        </td>
                        <td onClick={() => doDetail(d)}>
                          <span className="dv-stage-chip" style={{ background: getSM(d.stage).bg }}>{d.stage || "—"}</span>
                        </td>
                        <td onClick={() => doDetail(d)} className="dv-text-muted">{d.company_name || "—"}</td>
                        <td onClick={() => doDetail(d)} className="dv-text-muted">{d.contact_name || "—"}</td>
                        <td onClick={() => doDetail(d)} className="dv-mono">{d.sequenceNo || "—"}</td>
                        <td onClick={() => doDetail(d)}>
                          <span className="dv-amount-chip">₹{Number(d.amount || 0).toLocaleString()}</span>
                        </td>
                        <td onClick={() => doDetail(d)} className="dv-text-muted">{d.closing_date || "—"}</td>
                        <td className="dv-td-center">
                          <div className="dv-actions">
                            <button className="dv-btn-icon edit" title="Edit" onClick={e => { e.stopPropagation(); doEdit(d); }} style={{ color: "#059669" }}>
                              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button className="dv-btn-icon del" title="Delete" onClick={e => { e.stopPropagation(); doDel(d.id); }} style={{ color: "#DC2626" }}>
                              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                            </button>
                            <AuditWhoButton icon={FingerprintIcon} iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(d)} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* GRID VIEW */}
            {viewMode === "grid" && (
              <div className="dv-grid">
                {paginated.length === 0
                  ? <div className="dv-empty" style={{ gridColumn: "1/-1" }}>
                      <div className="dv-empty-icon">💰</div>
                      <div className="dv-empty-text">{stageFilter ? `No deals in stage "${stageFilter}"` : "No deals found."}</div>
                    </div>
                  : paginated.map(d => {
                    const sm = getSM(d.stage);
                    const isSelected = selRows.includes(d.id);
                    return (
                      <div key={d.id} className="dv-grid-card" onClick={() => doDetail(d)}
                        style={{ outline: isSelected ? "2px solid #059669" : "none", outlineOffset: "2px" }}>
                        <div className="dv-grid-card-stripe" style={{ background: `linear-gradient(90deg, ${sm.bg}, ${sm.bg}99)` }} />
                        <div className="dv-grid-card-body">
                          <div className="dv-grid-card-header">
                            <div className="dv-owner-cell">
                              <div className="dv-avatar" style={{ background: avColor(d.deal_name || "?"), width: 42, height: 42, fontSize: 16 }}>
                                {d.deal_name?.charAt(0)?.toUpperCase() || "?"}
                              </div>
                              <div>
                                <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: 600, letterSpacing: ".04em", marginBottom: 2 }}>#{d.id}</div>
                                <div style={{ fontSize: "14px", fontWeight: 800, color: "#0F172A", lineHeight: 1.2 }}>{d.deal_name}</div>
                                <div style={{ fontSize: "11.5px", color: "#64748B" }}>{d.deal_owner || "Pre-Sales"}</div>
                              </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
                              <span className="dv-stage-chip" style={{ background: sm.bg, fontSize: "10px" }}>{d.stage || "—"}</span>
                              <div
                                onClick={e => { e.stopPropagation(); setSelRows(s => s.includes(d.id) ? s.filter(x => x !== d.id) : [...s, d.id]); }}
                                style={{
                                  width: 18, height: 18, borderRadius: "4px", cursor: "pointer",
                                  border: isSelected ? "2px solid #059669" : "2px solid #CBD5E1",
                                  background: isSelected ? "#059669" : "#fff",
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  transition: "all 0.15s",
                                }}
                              >
                                {isSelected && <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                              </div>
                            </div>
                          </div>
                          <div style={{ height: 1, background: "#F1F5F9", marginBottom: 10 }} />
                          {d.company_name && <div className="dv-grid-info-row"><span className="dv-grid-info-icon">🏢</span>{d.company_name}</div>}
                          <div className="dv-grid-info-row"><span className="dv-grid-info-icon">💰</span><span style={{ color: "#059669", fontWeight: 700 }}>₹{Number(d.amount || 0).toLocaleString()}</span></div>
                          {d.closing_date && <div className="dv-grid-info-row"><span className="dv-grid-info-icon">📅</span>{d.closing_date}</div>}
                          <div className="dv-grid-card-footer">
                            <button className="dv-grid-btn edit" onClick={e => { e.stopPropagation(); doEdit(d); }}>✏️ Edit</button>
                            <AuditWhoButton icon={FingerprintIcon} iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(d)} />
                            <button className="dv-grid-btn del" onClick={e => { e.stopPropagation(); doDel(d.id); }}>🗑️</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Pagination */}
            <div className="dv-pagination">
              <div className="dv-page-info">
                Showing {filtered.length === 0 ? "0" : `${(page - 1) * ROWS + 1}–${Math.min(page * ROWS, filtered.length)}`} of {filtered.length} deals
              </div>
              <div className="dv-page-controls">
                <button className="dv-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .slice(Math.max(0, page - 2), page + 3)
                  .map(n => (
                    <button key={n} className={`dv-page-btn${n === page ? " active" : ""}`} onClick={() => setPage(n)}>{n}</button>
                  ))}
                <button className="dv-page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Dialog — keep MUI intact */}
      <Dialog open={deleteConfirm.open} onClose={() => setDeleteConfirm({ open: false, id: null })} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "14px" } }}>
        <Box sx={{ px: 3, py: 2.5, textAlign: "center" }}>
          <Typography sx={{ fontSize: 40, mb: 1 }}>🗑️</Typography>
          <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#1E293B", mb: 1 }}>Delete Deal?</Typography>
          <Typography sx={{ fontSize: "13.5px", color: "#64748B", mb: 3 }}>This action cannot be undone.</Typography>
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
            <Button onClick={() => setDeleteConfirm({ open: false, id: null })} sx={{ textTransform: "none", borderRadius: "10px", border: "1px solid #E2E8F0", color: "#64748B", px: 3, fontWeight: 600 }}>Cancel</Button>
            <Button variant="contained" onClick={doDelConfirmed} sx={{ textTransform: "none", borderRadius: "10px", background: "#C62828", "&:hover": { background: "#B71C1C" }, px: 3, fontWeight: 700 }}>Delete</Button>
          </Box>
        </Box>
      </Dialog>

      {hasAiAccess && (
        <SelectedDealsSummarizer
          open={summarizerOpen}
          onClose={() => setSummarizerOpen(false)}
          selectedIds={selRows}
          allDeals={deals}
        />
      )}

      <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
      <BulkUploadDialog
        open={bulkUploadOpen}
        onClose={() => setBulkUploadOpen(false)}
        onParsed={async (rows, file) => {
          setBulkUploadOpen(false);
          let successCount = 0, failCount = 0;
          for (const deal of rows) {
            try {
              await api.post("/deals/save", toBackendPayload(deal));
              successCount++;
            } catch {
              failCount++;
            }
          }
          try {
            const formData = new FormData();
            formData.append("moduleName", "Deals");
            formData.append("file", file);
            await api.post("/api/upload-management/upload", formData, {
              headers: { "Content-Type": "multipart/form-data" },
            });
          } catch {
           
          }
          load();
          setNotify({ open: true, msg: `Bulk upload done: ${successCount} saved${failCount > 0 ? `, ${failCount} failed` : ""}`, sev: failCount > 0 ? "warning" : "success" });
        }}
      />

      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </div>
  );
}