import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useNavigation } from "../../context/NavigationContext";
import { useMenuAccess } from "../../context/MenuAccessContext";
import Filter from "../../components/Filter";
import ZohoFilter from "../../components/Filter";
import { getDropdownValues, getStatesByCountry } from "../../data/dropdownService";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
  TextField, IconButton, Snackbar, Alert,
  InputAdornment, Chip, Avatar, Tooltip,
  Select, MenuItem, FormControl, Checkbox, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Slider, CircularProgress, Drawer, Popover, Switch,
} from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import leadCollaborationApi from "../../api/leadCollaborationApi";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import ViewListIcon from "@mui/icons-material/ViewList";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EmailIcon from "@mui/icons-material/Email";
import SortIcon from "@mui/icons-material/Sort";
import CloseIcon from "@mui/icons-material/Close";
import BusinessIcon from "@mui/icons-material/Business";
import PhoneIcon from "@mui/icons-material/Phone";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CheckIcon from "@mui/icons-material/Check";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AddIcon from "@mui/icons-material/Add";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DownloadIcon from "@mui/icons-material/Download";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import SendIcon from "@mui/icons-material/Send";
import ScheduleIcon from "@mui/icons-material/Schedule";
import TemplateIcon from "@mui/icons-material/Description";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import VisibilityIcon from "@mui/icons-material/Visibility";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import api from "../../api/api";
import pmLeadApi from "../../api/pmLeadApi";
import { useCurrencyList } from "../../api/useCurrency";
import CurrencyField from "../../components/CurrencyField";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

import LeadsForm from "./LeadsForm";
import LeadAISummarizer from "./LeadAISummarizer";
import SelectedLeadsSummarizer from "./SelectedLeadsSummarizer";
import LeadScoring from "../leadscore/Leadscoring";
import AttachProjectTemplateModal from "./AttachProjectTemplateModal";
import TemplatePreviewModal from "../projectManagement/TemplatePreviewModal";
import pmManufacturingApi from "../../api/pmManufacturingApi";
import { useGeography } from "../../hooks/useGeography";

const ANIM_STYLE = `
@keyframes fadeSlideIn {
  from { opacity:0; transform:translateY(10px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes pulse { 0%,100%{transform:scale(1);} 50%{transform:scale(1.05);} }
`;
if (typeof document !== "undefined" && !document.getElementById("crm-anim")) {
  const s = document.createElement("style"); s.id = "crm-anim"; s.textContent = ANIM_STYLE; document.head.appendChild(s);
}

const C = {
  primary: "#1A73E8", primaryDark: "#1557B0", primaryLight: "#E8F0FE",
  success: "#137333", successBg: "#E6F4EA", danger: "#C62828", dangerBg: "#FDECEA",
  warning: "#B45309", warningBg: "#FEF3C7", border: "#DADCE0", bg: "#F1F5F9",
  white: "#FFFFFF", text: "#202124", textSub: "#5F6368", textMuted: "#80868B",
  hdrGrad: "linear-gradient(135deg, #1976D2 0%, #1A73E8 60%, #1E88E5 100%)",
};

const STATUS_MAP = {
  "Not Contacted": { color: "#FFF", bg: "#607D8B", glow: "rgba(96,125,139,.35)" },
  "Not Responding": { color: "#FFF", bg: "#2E7D32", glow: "rgba(46,125,50,.4)" },
  "Contacted": { color: "#FFF", bg: "#1565C0", glow: "rgba(21,101,192,.4)" },
  "Qualified": { color: "#FFF", bg: "#E65100", glow: "rgba(230,81,0,.4)" },
  "New": { color: "#FFF", bg: "#6A1B9A", glow: "rgba(106,27,154,.4)" },
  "Lost": { color: "#FFF", bg: "#C62828", glow: "rgba(198,40,40,.4)" },
};
const getSM = s => STATUS_MAP[s] || { color: "#FFF", bg: "#546E7A", glow: "rgba(0,0,0,.2)" };

const SUB_PRODUCTS = ["-None-", "Basic", "Standard", "Premium", "Enterprise"];
const LEAD_SCALES = ["Not Entered", "Straight Fit", "Minor Customization", "Major Customization", "Not Fit"];
const PIPELINES = ["Key Account", "Standard", "Partner"];
const DEFAULT_OWNERS = ["Pre-Sales", "Sales", "Support", "Marketing", "Management"];
const SYS_FILTER_CONFIG = {
  "Activities": l => l._hasActivities,
  "Cadences": l => !!l.cadence,
  "Campaigns": l => !!l.campaign,
  "Latest Email Status": l => !!l.last_email_status,
  "Locked": l => l.status === "Locked" || !!l.locked,
  "Record Action": l => !!l.record_action,
};
const SYS_FILTERS = Object.keys(SYS_FILTER_CONFIG);
const MEETING_TYPES = ["In-Person", "Online", "Call"];

const LEAD_FIELDS = [
  { key: "lead_name", label: "Lead Name", type: "text" },
  { key: "first_name", label: "First Name", type: "text" },
  { key: "last_name", label: "Last Name", type: "text" },
  { key: "email", label: "Email", type: "text" },
  { key: "phone", label: "Phone", type: "text" },
  { key: "mobile", label: "Mobile", type: "text" },
  { key: "company", label: "Company", type: "text" },
  { key: "job_title", label: "Job Title", type: "text" },
  { key: "website", label: "Website", type: "text" },
  { key: "country", label: "Country", type: "text" },
  { key: "state", label: "State", type: "text" },
  { key: "address", label: "City", type: "text" },
  { key: "zip_code", label: "Zip Code", type: "text" },
  { key: "street", label: "Street", type: "text" },
  { key: "industry", label: "Industry", type: "text" },
  { key: "description_", label: "Description", type: "text" },
  { key: "secondary_email", label: "Secondary Email", type: "text" },
  {
    key: "status", label: "Lead Status", type: "enum",
    options: ["Not Contacted", "Contacted", "Qualified", "Converted", "Junk", "In Review", "Locked", "Lost", "New", "Potential Dealer"],
  },
  { key: "lead_owner", label: "Lead Owner", type: "text" },
  {
    key: "lead_source", label: "Lead Source", type: "enum",
    options: ["-None-", "Cold Call", "Web", "Email", "Advertisement", "Referral", "Other"],
  },
  {
    key: "lead_scale", label: "Lead Scale", type: "enum",
    options: ["Not Entered", "Straight Fit", "Minor Customization", "Major Customization", "Not Fit"],
  },
  { key: "products", label: "Products", type: "text" },
  {
    key: "sub_products", label: "Sub Products", type: "enum",
    options: ["-None-", "Basic", "Standard", "Premium", "Enterprise"],
  },
  {
    key: "currency", label: "Currency", type: "enum",
    options: ["INR", "USD", "EUR", "GBP", "AED", "SGD"],
  },
  { key: "b2c_lead_source", label: "B2C Lead Source", type: "text" },
  {
    key: "intent_type", label: "Intent Type", type: "enum",
    options: ["Browsing", "Purchase-Ready", "Comparison", "Research"],
  },
  { key: "walk_in_flag", label: "Walk-in", type: "enum", options: ["Yes", "No"] },
  {
    key: "conversion_target", label: "Conversion Target", type: "enum",
    options: ["Customer", "Deal", "Quote", "Walk-in Sale"],
  },
];

const BANT_CONFIG = {
  budget: {
    label: "BUDGET", icon: "💰",
    color: { bg: "#F0FDF4", border: "#86EFAC", header: "#DCFCE7", accent: "#059669", iconBg: "#D1FAE5" },
    fields: [
      { key: "budget_confirmed", label: "Budget Confirmed?", type: "select", options: ["Not Set", "Yes", "No", "Under Discussion"] },
      { key: "budget_amount", label: "Approved Budget (₹)", type: "number", placeholder: "e.g. 500000" },
      { key: "budget_range", label: "Budget Range", type: "select", options: ["Not Set", "< ₹1L", "₹1L – ₹5L", "₹5L – ₹25L", "₹25L – ₹1Cr", "> ₹1Cr"] },
      { key: "budget_source", label: "Budget Source", type: "select", options: ["Not Set", "Opex", "Capex", "Project Fund", "Government Grant", "Other"] },
      { key: "budget_notes", label: "Budget Notes", type: "textarea", placeholder: "Any additional budget context…" },
    ],
  },
  authority: {
    label: "AUTHORITY", icon: "👤",
    color: { bg: "#EFF6FF", border: "#BFDBFE", header: "#DBEAFE", accent: "#1D4ED8", iconBg: "#DBEAFE" },
    fields: [
      { key: "decision_maker", label: "Decision Maker Name", type: "text", placeholder: "Full name" },
      { key: "decision_maker_title", label: "Title / Designation", type: "text", placeholder: "e.g. CTO, Purchase Manager" },
      { key: "authority_level", label: "Authority Level", type: "select", options: ["Not Set", "Final Decision Maker", "Strong Influencer", "Recommender", "End User", "Gatekeeper"] },
      { key: "authority_engaged", label: "Decision Maker Engaged?", type: "select", options: ["Not Set", "Yes – Direct", "Yes – Via Champion", "No – Not Yet", "Blocked"] },
      { key: "authority_notes", label: "Authority Notes", type: "textarea", placeholder: "Notes on stakeholder dynamics…" },
    ],
  },
  need: {
    label: "NEED", icon: "✅",
    color: { bg: "#F5F3FF", border: "#C4B5FD", header: "#EDE9FE", accent: "#7C3AED", iconBg: "#EDE9FE" },
    fields: [
      { key: "pain_point", label: "Primary Pain Point", type: "text", placeholder: "What problem are they solving?" },
      { key: "need_urgency", label: "Urgency", type: "select", options: ["Not Set", "Critical – Immediate", "High – This Quarter", "Medium – This Year", "Low – Exploratory"] },
      { key: "need_fit", label: "Solution Fit", type: "select", options: ["Not Set", "Excellent Fit", "Good Fit", "Partial Fit", "Poor Fit"] },
      { key: "need_score", label: "Need Strength (1–10)", type: "slider", min: 1, max: 10 },
      { key: "need_notes", label: "Need Details", type: "textarea", placeholder: "Describe the business need in detail…" },
    ],
  },
  timeline: {
    label: "TIMELINE", icon: "📅",
    color: { bg: "#FFF7ED", border: "#FED7AA", header: "#FFEDD5", accent: "#EA580C", iconBg: "#FFEDD5" },
    fields: [
      { key: "expected_close", label: "Expected Close Date", type: "date" },
      { key: "purchase_timeline", label: "Purchase Timeline", type: "select", options: ["Not Set", "Immediate (< 1 month)", "Short (1–3 months)", "Medium (3–6 months)", "Long (6–12 months)", "Unknown"] },
      { key: "implementation_date", label: "Target Implementation Date", type: "date" },
      { key: "timeline_risk", label: "Timeline Risk", type: "select", options: ["Not Set", "Low – On Track", "Medium – Minor Delays", "High – At Risk", "Critical – Stalled"] },
      { key: "timeline_notes", label: "Timeline Notes", type: "textarea", placeholder: "Any key milestones or blockers…" },
    ],
  },
};

const TIMELINE_EVENT_CONFIG = {
  lead_created: { emoji: "🟢", color: "#1E8E3E", label: "Lead Created" },
  lead_updated: { emoji: "✏️", color: "#1A73E8", label: "Lead Updated" },
  status_changed: { emoji: "🔵", color: "#1565C0", label: "Status Changed" },
  task_added: { emoji: "⚡", color: "#3B82F6", label: "Task Added" },
  task_removed: { emoji: "🗑️", color: "#94A3B8", label: "Task Removed" },
  call_added: { emoji: "📞", color: "#16A34A", label: "Call Logged" },
  call_removed: { emoji: "🗑️", color: "#94A3B8", label: "Call Removed" },
  meeting_added: { emoji: "📅", color: "#7C3AED", label: "Meeting Scheduled" },
  meeting_removed: { emoji: "🗑️", color: "#94A3B8", label: "Meeting Removed" },
  note_added: { emoji: "📝", color: "#854D0E", label: "Note Added" },
  note_removed: { emoji: "🗑️", color: "#94A3B8", label: "Note Removed" },
  bant_updated: { emoji: "🎯", color: "#EA580C", label: "BANT Updated" },
  product_added: { emoji: "📦", color: "#9A3412", label: "Product Added" },
  product_removed: { emoji: "🗑️", color: "#94A3B8", label: "Product Removed" },
  campaign_linked: { emoji: "📣", color: "#7E22CE", label: "Campaign Linked" },
  campaign_removed: { emoji: "🗑️", color: "#94A3B8", label: "Campaign Removed" },
  attachment_added: { emoji: "📎", color: "#0369A1", label: "File Uploaded" },
  attachment_removed: { emoji: "🗑️", color: "#94A3B8", label: "File Removed" },
  email_sent: { emoji: "📧", color: "#0369A1", label: "Email Sent" },
  lead_converted: { emoji: "🔄", color: "#059669", label: "Lead Converted" },
  template_attached: { emoji: "🏗️", color: "#2563EB", label: "Project Template Attached" },
};

const AV_COLORS = ["#1A73E8", "#E8710A", "#1E8E3E", "#7B1FA2", "#D93025", "#00ACC1", "#F4511E", "#0288D1"];
const avColor = n => AV_COLORS[(n?.charCodeAt(0) || 0) % AV_COLORS.length];

// Returns a fresh empty lead pre-filled with the logged-in user as lead owner
const makeEmptyForm = () => {
  const loggedInName = localStorage.getItem("fullname") || localStorage.getItem("shortName") || "Pre-Sales";
  return {
    id: null, lead_name: "", email: "", phone: "", company: "", job_title: "",
    first_name: "", middle_name: "", last_name: "", salutation: "-None-",
    mobile: "", phone1: "", website: "", secondary_email: "",
    lead_owner: loggedInName, lead_scale: "Not Entered",
    lead_source: "-None-", products: "-None-", sub_products: "-None-",
    currency: "INR", exchange_rate: 1, currency_source: "DEFAULT",
    status: "New", country: "", state: "",
    zip_code: "", address: "", street: "", source_name: "", bant: "", status_mod_date: "",
    b2c_lead_source: "", intent_type: "", walk_in_flag: "",
    identified_at_pos: "", conversion_target: "", sequenceNo: "",
    // Existing fields
    gender: "", lead_type: "", request_type: "", whatsapp: "", phone_ext: "",
    annual_revenue: "", no_of_employees: "1-10", industry: "",
    market_segment: "", fax: "",
    qualification_status: "Unqualified", qualified_by: "", qualified_on: "",
    // Geography master IDs (Country→State→Region→District→City→Area→Territory→Route)
    geo_country_id: null, geo_country_name: "",
    geo_state_id: null, geo_state_name: "",
    geo_region_id: null, geo_region_name: "",
    geo_district_id: null, geo_district_name: "",
    geo_city_id: null, geo_city_name: "",
    geo_area_id: null, geo_area_name: "",
    geo_territory_id: null, geo_territory_name: "",
    geo_route_id: null, geo_route_name: "",
    // ── Enhancement 1: Lead Category (B2B/B2C/Partner/Reseller/Distributor)
    lead_category: "",
    // ── Enhancement 2: B2B Company Information
    parent_company: "", company_size: "", number_of_locations: "",
    company_website: "", gst_tax_id: "", linkedin_company_page: "",
    headquarters_location: "", business_type: "",
    // ── Enhancement 3: Decision Maker
    primary_contact_name: "", primary_contact_designation: "",
    primary_contact_mobile: "", primary_contact_email: "",
    decision_maker_name: "", decision_maker_role: "", decision_maker_influence: "",
    // ── Enhancement 4: Buying Committee (JSON string)
    buying_committee: "[]",
    // ── Enhancement 5: BANT Enhancement
    bant_budget_status: "", bant_authority: "", bant_need: "", bant_timeline: "",
    // ── Enhancement 6: Account-Based Selling
    existing_customer: "", existing_vendor: "", competitor_in_use: "",
    current_solution: "", contract_renewal_date: "", account_owner: "", strategic_account: "",
    // ── Enhancement 7: Marketing Attribution
    marketing_source: "", marketing_campaign: "", marketing_medium: "",
    utm_source: "", utm_campaign: "", referral_partner: "", event_name: "",
    // ── Enhancement 8: Product Interest
    interested_product: "", product_quantity: "", estimated_deal_value: "",
    expected_users: "", use_case: "", product_priority: "",
    // ── Enhancement 9: Lead Score (read-only, auto-calculated)
    lead_score: null, lead_score_label: "",
    // ── Enhancement 10: Enterprise B2B Fields
    tender_number: "", rfp_rfq_number: "", procurement_stage: "",
    compliance_requirement: "", sla_requirement: "", implementation_timeline: "",
    // ── Enhancement 12: Sales Intelligence
    competitor: "", pain_points: "", business_challenges: "",
    proposed_solution: "", intel_notes: "",
    // ── Enhancement 13: Missing CRM Features
    lead_priority: "", lead_rating: "", follow_up_date: "",
    next_action: "", last_contact_date: "", expected_close_date: "", sales_region: "",
  };
};

const EMPTY = makeEmptyForm();

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px", background: "#fff", fontSize: "13.5px",
    "& fieldset": { borderColor: "#CFD8DC" },
    "&:hover fieldset": { borderColor: "#90CAF9" },
    "&.Mui-focused fieldset": { borderColor: C.primary, borderWidth: "2px" },
    "& input": { padding: "8px 12px", fontSize: "13.5px", color: C.text },
  },
};
const selSx = {
  fontSize: "13.5px", borderRadius: "8px", background: "#fff",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CFD8DC" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#90CAF9" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.primary, borderWidth: "2px" },
  "& .MuiSelect-select": { padding: "8px 12px", fontSize: "13.5px", color: C.text },
};
const menuProps = {
  PaperProps: { sx: { borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,.16)", border: `1px solid ${C.border}`, "& .MuiMenuItem-root": { fontSize: "13.5px", py: 1, borderRadius: "6px", mx: 0.5, my: "1px", "&:hover": { background: C.primaryLight, color: C.primary } } } },
};

const Lbl = ({ children, required }) => (
  <Typography sx={{ fontSize: "11.5px", color: C.textSub, fontWeight: 600, mb: "4px", letterSpacing: ".02em", textTransform: "uppercase" }}>
    {children}{required && <span style={{ color: "#D93025", marginLeft: 2 }}>*</span>}
  </Typography>
);
const FField = ({ label, required, children }) => (
  <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}><Lbl required={required}>{label}</Lbl>{children}</Box>
);
const TwoCol = ({ children }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: "18px" }}>{children}</Box>
);
const StatusChip = ({ status }) => {
  const sm = getSM(status);
  return <Chip label={status || "—"} size="small" sx={{ background: sm.bg, color: "#fff", fontWeight: 700, fontSize: "11.5px", borderRadius: "20px", height: 24, boxShadow: `0 2px 8px ${sm.glow}`, "& .MuiChip-label": { px: "11px" } }} />;
};

/* ── Inline Status Changer — click the chip to change status without edit mode ── */
const STATUSES_LIST = Object.keys(STATUS_MAP);
function InlineStatusChip({ status, leadId, onUpdated }) {
  const [anchor, setAnchor] = React.useState(null);
  const [saving, setSaving] = React.useState(false);

  const handleSelect = async (newStatus) => {
    if (newStatus === status) { setAnchor(null); return; }
    setSaving(true);
    try {
      await api.patch(`/Leads/${leadId}`, { status: newStatus });
    } catch {
      try { await api.put(`/Leads/${leadId}`, { status: newStatus }); } catch {}
    }
    setSaving(false);
    setAnchor(null);
    onUpdated && onUpdated(newStatus);
  };

  const sm = getSM(status);
  return (
    <>
      <Chip
        label={saving ? "Saving…" : (status || "—")}
        size="small"
        onClick={(e) => setAnchor(e.currentTarget)}
        deleteIcon={<span style={{ fontSize: 10, marginRight: 4, opacity: 0.85 }}>▼</span>}
        onDelete={(e) => setAnchor(e.currentTarget)}
        sx={{
          background: sm.bg, color: "#fff", fontWeight: 700, fontSize: "11.5px",
          borderRadius: "20px", height: 24, cursor: "pointer",
          boxShadow: `0 2px 8px ${sm.glow}`,
          transition: "all 0.15s",
          "&:hover": { opacity: 0.88, transform: "scale(1.04)", boxShadow: `0 4px 14px ${sm.glow}` },
          "& .MuiChip-label": { px: "10px" },
          "& .MuiChip-deleteIcon": { color: "rgba(255,255,255,0.8)", margin: "0 4px 0 -4px" },
        }}
      />
      <Popover
        open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{ sx: { borderRadius: "14px", boxShadow: "0 8px 32px rgba(0,0,0,0.16)", p: 0.8, minWidth: 180, mt: 0.5 } }}
      >
        <Typography sx={{ fontSize: "10px", fontWeight: 800, color: "#94A3B8", textTransform: "uppercase", letterSpacing: ".07em", px: 1.2, py: 0.8 }}>Change Status</Typography>
        {STATUSES_LIST.map((s) => {
          const csm = getSM(s);
          const isActive = s === status;
          return (
            <Box
              key={s} onClick={() => handleSelect(s)}
              sx={{
                display: "flex", alignItems: "center", gap: 1.2, px: 1.2, py: 0.9,
                borderRadius: "9px", cursor: "pointer", mb: 0.3,
                background: isActive ? `${csm.bg}18` : "transparent",
                border: isActive ? `1.5px solid ${csm.bg}55` : "1.5px solid transparent",
                "&:hover": { background: `${csm.bg}22` },
                transition: "all 0.12s",
              }}
            >
              <Box sx={{ width: 10, height: 10, borderRadius: "50%", background: csm.bg, flexShrink: 0, boxShadow: `0 0 0 2px ${csm.bg}30` }} />
              <Typography sx={{ fontSize: "13px", fontWeight: isActive ? 700 : 500, color: isActive ? csm.bg : "#334155", flex: 1 }}>{s}</Typography>
              {isActive && <Typography sx={{ fontSize: "12px" }}>✓</Typography>}
            </Box>
          );
        })}
      </Popover>
    </>
  );
}
const SectionHead = ({ title, icon }) => (
  <Box sx={{ mt: 2.5, mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
    {icon && <Box sx={{ color: C.primary, display: "flex" }}>{icon}</Box>}
    <Typography sx={{ fontSize: "11px", fontWeight: 800, color: C.primary, letterSpacing: ".08em", textTransform: "uppercase" }}>{title}</Typography>
    <Box sx={{ flex: 1, height: "1px", background: `linear-gradient(to right, ${C.primaryLight}, transparent)`, ml: 1 }} />
  </Box>
);

// ── Overview tab: read-only field + section card ────────────────────────────
const DetailField = ({ label, value, full }) => (
  <Box sx={{ gridColumn: full ? "1 / -1" : "auto" }}>
    <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".04em", mb: 0.3 }}>{label}</Typography>
    <Typography sx={{ fontSize: "13px", color: C.text, fontWeight: 500, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{(value === 0 || value === "0") ? value : (value || "—")}</Typography>
  </Box>
);

const DetailCard = ({ title, emoji, color, gradient, onEdit, children }) => (
  <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "12px", mb: 2, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
    <Box sx={{ px: 2.5, py: 1.5, background: gradient, borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Typography sx={{ fontSize: "13px", fontWeight: 800, color }}>{emoji} {title}</Typography>
      {onEdit && <Button size="small" onClick={onEdit} sx={{ textTransform: "none", fontSize: "12px", color, borderRadius: "8px" }}>Edit</Button>}
    </Box>
    <Box sx={{ p: 2.5, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 16px" }}>
      {children}
    </Box>
  </Box>
);

// ── Email Compose Modal ───────────────────────────────────────────────────────
function EmailComposeModal({ open, onClose, defaultTo, defaultToName, leadId, onSent, leadOwner }) {
  const [to, setTo]               = useState([]);
  const [toInput, setToInput]     = useState("");
  const [cc, setCc]               = useState([]);
  const [ccInput, setCcInput]     = useState("");
  const [bcc, setBcc]             = useState([]);
  const [bccInput, setBccInput]   = useState("");
  const [showCc, setShowCc]       = useState(false);
  const [showBcc, setShowBcc]     = useState(false);
  const [subject, setSubject]     = useState("");
  const [body, setBody]           = useState("");
  const [attachments, setAttachments] = useState([]);
  const [sending, setSending]     = useState(false);
  const [status, setStatus]       = useState(null); // null | "ok" | "err"
  const [templates, setTemplates] = useState([]);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [scheduled, setScheduled] = useState("");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const bodyRef = React.useRef(null);

  // ── Init when modal opens ──────────────────────────────────────────────────
  React.useEffect(() => {
    if (!open) return;
    setTo(defaultTo ? [defaultTo] : []);
    setToInput(""); setCc([]); setCcInput(""); setBcc([]); setBccInput("");
    setShowCc(false); setShowBcc(false);
    setSubject(""); setBody("");
    setAttachments([]); setSending(false); setStatus(null);
    setScheduled(""); setScheduleOpen(false); setTemplateOpen(false);
    // load templates
    api.get("/Templates?module=Leads").then(r => setTemplates(r.data || [])).catch(() => {});
  }, [open, defaultTo]);

  // ── Rich text helpers ──────────────────────────────────────────────────────
  const execCmd = (cmd, val) => {
    const el = bodyRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(cmd, false, val || null);
    setBody(el.innerHTML);
  };

  const handleBodyInput = () => {
    if (bodyRef.current) setBody(bodyRef.current.innerHTML);
  };

  // ── Tag input (To / CC / BCC) ─────────────────────────────────────────────
  const addTag = (list, setList, input, setInput) => {
    const val = input.trim();
    if (!val) return;
    if (!list.includes(val)) setList(p => [...p, val]);
    setInput("");
  };
  const removeTag = (list, setList, tag) => setList(p => p.filter(t => t !== tag));
  const handleTagKey = (e, list, setList, input, setInput) => {
    if (["Enter", ",", "Tab"].includes(e.key)) {
      e.preventDefault();
      addTag(list, setList, input, setInput);
    } else if (e.key === "Backspace" && !input && list.length) {
      setList(p => p.slice(0, -1));
    }
  };

  // ── Attachments ────────────────────────────────────────────────────────────
  const handleFileAdd = (e) => {
    const files = Array.from(e.target.files);
    setAttachments(prev => {
      const existing = new Set(prev.map(f => f.name));
      return [...prev, ...files.filter(f => !existing.has(f.name))];
    });
    e.target.value = "";
  };
  const removeAttachment = (name) => setAttachments(p => p.filter(f => f.name !== name));

  const sizeFmt = (bytes) => bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;

  // ── Template insert ────────────────────────────────────────────────────────
  const applyTemplate = (tpl) => {
    setSubject(tpl.subject || "");
    let htmlBody = tpl.body || "";
    // replace {{lead_name}}, {{lead_owner}} placeholders
    htmlBody = htmlBody.replace(/\{\{lead_name\}\}/gi, defaultToName || "");
    htmlBody = htmlBody.replace(/\{\{lead_owner\}\}/gi, leadOwner || "");
    if (bodyRef.current) {
      bodyRef.current.innerHTML = htmlBody;
      setBody(htmlBody);
    }
    if (tpl.emailCc) setCc(tpl.emailCc.split(",").map(s => s.trim()).filter(Boolean));
    if (tpl.emailBcc) setBcc(tpl.emailBcc.split(",").map(s => s.trim()).filter(Boolean));
    api.post(`/Templates/${tpl.id}/use`).catch(() => {});
    setTemplateOpen(false);
  };

  // ── Send ───────────────────────────────────────────────────────────────────
  const handleSend = async () => {
    if (!to.length) { setStatus("err-to"); return; }
    setSending(true); setStatus(null);
    try {
      const fd = new FormData();
      fd.append("to", to.join(","));
      if (cc.length) fd.append("cc", cc.join(","));
      if (bcc.length) fd.append("bcc", bcc.join(","));
      fd.append("subject", subject);
      fd.append("body", body);
      fd.append("leadId", leadId || "");
      fd.append("performedBy", leadOwner || "System");
      if (scheduled) fd.append("scheduledAt", scheduled);
      attachments.forEach(f => fd.append("attachments", f));
      await api.post("/Leads/send-email", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setStatus("ok");
      if (onSent) onSent();
      setTimeout(() => onClose(), 1200);
    } catch { setStatus("err"); }
    finally { setSending(false); }
  };

  // ── Styles ─────────────────────────────────────────────────────────────────
  const tagSx = { background: "#EFF6FF", color: "#1E40AF", border: "1px solid #BFDBFE", borderRadius: "6px", fontSize: "12px", fontWeight: 600, height: 24, px: 0.8 };
  const rowSx = { display: "flex", alignItems: "center", borderBottom: "1px solid #F1F5F9", px: 2, py: 0.8, minHeight: 44 };
  const labelSx = { fontSize: "12px", color: "#64748B", fontWeight: 600, width: 50, flexShrink: 0, textTransform: "uppercase", letterSpacing: ".05em" };

  return (
    <Dialog open={open} onClose={onClose} maxWidth={false}
      PaperProps={{ sx: { width: 680, maxWidth: "96vw", borderRadius: "14px", boxShadow: "0 24px 64px rgba(0,0,0,.22)", display: "flex", flexDirection: "column", fontFamily: "Google Sans, Roboto, sans-serif", overflow: "hidden" } }}>

      {/* Header */}
      <Box sx={{ background: "linear-gradient(135deg,#3B3F8C 0%,#4F46E5 100%)", px: 2.5, py: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#fff", letterSpacing: ".02em" }}>New Message</Typography>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          {[{ icon: "─", title: "Minimize" }, { icon: "⤢", title: "Expand" }].map((b, i) => (
            <Tooltip key={i} title={b.title}>
              <IconButton size="small" sx={{ color: "rgba(255,255,255,.75)", fontSize: 13, p: 0.5, borderRadius: "5px", "&:hover": { background: "rgba(255,255,255,.15)" } }}>{b.icon}</IconButton>
            </Tooltip>
          ))}
          <Tooltip title="Close">
            <IconButton size="small" onClick={onClose} sx={{ color: "rgba(255,255,255,.75)", p: 0.5, borderRadius: "5px", "&:hover": { background: "rgba(255,255,255,.15)", color: "#fff" } }}>
              <CloseIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Sender row */}
      <Box sx={{ ...rowSx, background: "#FAFBFF" }}>
        <Avatar sx={{ width: 28, height: 28, background: "#4F46E5", fontSize: 12, fontWeight: 700, mr: 1.5 }}>
          {(leadOwner || "P").charAt(0).toUpperCase()}
        </Avatar>
        <Typography sx={{ fontSize: "12.5px", color: "#1E293B", fontWeight: 500 }}>{leadOwner || "Pre Sales"} &lt;presales@tor.ai&gt;</Typography>
        <Box sx={{ ml: "auto" }}>
          {/* Insert Template */}
          <Button size="small" variant="outlined" startIcon={<TemplateIcon sx={{ fontSize: 13 }} />}
            onClick={() => setTemplateOpen(p => !p)}
            sx={{ textTransform: "none", fontSize: "11.5px", fontWeight: 600, borderColor: "#C7D2FE", color: "#4338CA", borderRadius: "8px", mr: 1, "&:hover": { background: "#EEF2FF" } }}>
            Insert Template
          </Button>
          <Box sx={{ display: "inline-flex", border: "1px solid #C7D2FE", borderRadius: "8px", overflow: "hidden" }}>
            <Button size="small" onClick={() => setTemplateOpen(p => !p)} sx={{ minWidth: 0, px: 0.8, py: 0.3, borderRadius: 0, color: "#4338CA", "&:hover": { background: "#EEF2FF" } }}>▼</Button>
          </Box>
        </Box>
      </Box>

      {/* Template picker */}
      {templateOpen && (
        <Box sx={{ borderBottom: "1px solid #E2E8F0", background: "#F8FAFF", px: 2, py: 1.5, maxHeight: 180, overflowY: "auto" }}>
          {templates.length === 0
            ? <Typography sx={{ fontSize: "12px", color: "#94A3B8", textAlign: "center", py: 1 }}>No templates found for Leads module</Typography>
            : templates.map(tpl => (
              <Box key={tpl.id} onClick={() => applyTemplate(tpl)} sx={{ px: 1.5, py: 1, borderRadius: "8px", mb: 0.5, cursor: "pointer", "&:hover": { background: "#EEF2FF" }, display: "flex", alignItems: "center", gap: 1.5 }}>
                <TemplateIcon sx={{ fontSize: 16, color: "#4F46E5" }} />
                <Box>
                  <Typography sx={{ fontSize: "12.5px", fontWeight: 600, color: "#1E293B" }}>{tpl.templateName}</Typography>
                  {tpl.subject && <Typography sx={{ fontSize: "11px", color: "#64748B" }}>{tpl.subject}</Typography>}
                </Box>
                {tpl.isFavorite && <Chip label="★" size="small" sx={{ ml: "auto", background: "#FEF3C7", color: "#B45309", height: 18, fontSize: 10 }} />}
              </Box>
            ))}
        </Box>
      )}

      {/* To */}
      <Box sx={rowSx}>
        <Typography sx={labelSx}>To</Typography>
        <Box sx={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 0.5, alignItems: "center" }}>
          {to.map(t => (
            <Chip key={t} label={t} size="small" sx={tagSx} avatar={<Avatar sx={{ width: 18, height: 18, fontSize: 9, background: "#4F46E5" }}>{t.charAt(0).toUpperCase()}</Avatar>}
              onDelete={() => removeTag(to, setTo, t)} deleteIcon={<CloseIcon sx={{ fontSize: 12 }} />} />
          ))}
          <input value={toInput} onChange={e => setToInput(e.target.value)}
            onKeyDown={e => handleTagKey(e, to, setTo, toInput, setToInput)}
            onBlur={() => addTag(to, setTo, toInput, setToInput)}
            placeholder={to.length ? "" : "Enter email address"}
            style={{ border: "none", outline: "none", fontSize: 13, flex: 1, minWidth: 180, fontFamily: "inherit", color: "#1E293B", background: "transparent" }} />
        </Box>
        <Box sx={{ display: "flex", gap: 1, ml: 1 }}>
          {!showCc && <Box onClick={() => setShowCc(true)} sx={{ fontSize: "11.5px", color: "#4F46E5", cursor: "pointer", fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>Bcc</Box>}
          {!showBcc && <Box onClick={() => setShowBcc(true)} sx={{ fontSize: "11.5px", color: "#4F46E5", cursor: "pointer", fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>Cc</Box>}
        </Box>
      </Box>

      {/* CC */}
      {showCc && (
        <Box sx={rowSx}>
          <Typography sx={labelSx}>Cc</Typography>
          <Box sx={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 0.5, alignItems: "center" }}>
            {cc.map(t => <Chip key={t} label={t} size="small" sx={tagSx} onDelete={() => removeTag(cc, setCc, t)} deleteIcon={<CloseIcon sx={{ fontSize: 12 }} />} />)}
            <input value={ccInput} onChange={e => setCcInput(e.target.value)}
              onKeyDown={e => handleTagKey(e, cc, setCc, ccInput, setCcInput)}
              onBlur={() => addTag(cc, setCc, ccInput, setCcInput)}
              placeholder={cc.length ? "" : "Add Cc"}
              style={{ border: "none", outline: "none", fontSize: 13, flex: 1, minWidth: 120, fontFamily: "inherit", color: "#1E293B", background: "transparent" }} />
          </Box>
          <IconButton size="small" onClick={() => { setShowCc(false); setCc([]); }} sx={{ p: 0.3 }}><CloseIcon sx={{ fontSize: 14, color: "#94A3B8" }} /></IconButton>
        </Box>
      )}

      {/* BCC */}
      {showBcc && (
        <Box sx={rowSx}>
          <Typography sx={labelSx}>Bcc</Typography>
          <Box sx={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 0.5, alignItems: "center" }}>
            {bcc.map(t => <Chip key={t} label={t} size="small" sx={tagSx} onDelete={() => removeTag(bcc, setBcc, t)} deleteIcon={<CloseIcon sx={{ fontSize: 12 }} />} />)}
            <input value={bccInput} onChange={e => setBccInput(e.target.value)}
              onKeyDown={e => handleTagKey(e, bcc, setBcc, bccInput, setBccInput)}
              onBlur={() => addTag(bcc, setBcc, bccInput, setBccInput)}
              placeholder={bcc.length ? "" : "Add Bcc"}
              style={{ border: "none", outline: "none", fontSize: 13, flex: 1, minWidth: 120, fontFamily: "inherit", color: "#1E293B", background: "transparent" }} />
          </Box>
          <IconButton size="small" onClick={() => { setShowBcc(false); setBcc([]); }} sx={{ p: 0.3 }}><CloseIcon sx={{ fontSize: 14, color: "#94A3B8" }} /></IconButton>
        </Box>
      )}

      {/* Subject */}
      <Box sx={rowSx}>
        <Typography sx={labelSx}>Subj</Typography>
        <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject"
          style={{ border: "none", outline: "none", fontSize: 13, flex: 1, fontFamily: "inherit", color: "#1E293B", background: "transparent" }} />
      </Box>

      {/* Toolbar */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, px: 1.5, py: 0.8, borderBottom: "1px solid #F1F5F9", borderTop: "1px solid #F1F5F9", background: "#FAFBFF", flexWrap: "wrap" }}>
        {[
          { icon: <FormatBoldIcon sx={{ fontSize: 16 }} />, cmd: "bold", title: "Bold" },
          { icon: <FormatItalicIcon sx={{ fontSize: 16 }} />, cmd: "italic", title: "Italic" },
          { icon: <FormatUnderlinedIcon sx={{ fontSize: 16 }} />, cmd: "underline", title: "Underline" },
        ].map(b => (
          <Tooltip key={b.cmd} title={b.title}>
            <IconButton size="small" onClick={() => execCmd(b.cmd)} onMouseDown={e => e.preventDefault()} sx={{ p: 0.6, borderRadius: "6px", color: "#475569", "&:hover": { background: "#EEF2FF", color: "#4F46E5" } }}>{b.icon}</IconButton>
          </Tooltip>
        ))}
        <Box sx={{ width: 1, height: 18, background: "#E2E8F0", mx: 0.5 }} />
        <Tooltip title="Bulleted List">
          <IconButton size="small" onClick={() => execCmd("insertUnorderedList")} onMouseDown={e => e.preventDefault()} sx={{ p: 0.6, borderRadius: "6px", color: "#475569", "&:hover": { background: "#EEF2FF", color: "#4F46E5" } }}>
            <FormatListBulletedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Box sx={{ flex: 1 }} />
        <Typography sx={{ fontSize: "11px", color: "#94A3B8", fontWeight: 500 }}>Plain text</Typography>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, px: 2.5, py: 1.5, minHeight: 220, maxHeight: 320, overflowY: "auto" }}>
        <div
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleBodyInput}
          style={{ minHeight: 200, outline: "none", fontSize: 13.5, color: "#1E293B", lineHeight: 1.6, fontFamily: "Google Sans, Roboto, sans-serif", whiteSpace: "pre-wrap" }}
          data-placeholder="Write your message here…"
        />
        {/* placeholder via CSS */}
        <style>{`[contenteditable]:empty:before { content: attr(data-placeholder); color: #94A3B8; pointer-events: none; }`}</style>
      </Box>

      {/* Attachments list */}
      {attachments.length > 0 && (
        <Box sx={{ px: 2.5, pb: 1, display: "flex", flexWrap: "wrap", gap: 0.8 }}>
          {attachments.map(f => (
            <Chip key={f.name} label={`📎 ${f.name} (${sizeFmt(f.size)})`} size="small"
              sx={{ fontSize: "11px", background: "#F0F9FF", border: "1px solid #BAE6FD", color: "#0369A1", fontWeight: 600, maxWidth: 220 }}
              onDelete={() => removeAttachment(f.name)} deleteIcon={<CloseIcon sx={{ fontSize: 12 }} />} />
          ))}
        </Box>
      )}

      {/* Status messages */}
      {status === "ok" && (
        <Box sx={{ px: 2.5, pb: 1 }}>
          <Typography sx={{ fontSize: "12.5px", color: "#059669", fontWeight: 600 }}>✓ Email sent successfully!</Typography>
        </Box>
      )}
      {status === "err" && (
        <Box sx={{ px: 2.5, pb: 1 }}>
          <Typography sx={{ fontSize: "12.5px", color: "#DC2626", fontWeight: 600 }}>✗ Failed to send email. Please check config.</Typography>
        </Box>
      )}
      {status === "err-to" && (
        <Box sx={{ px: 2.5, pb: 1 }}>
          <Typography sx={{ fontSize: "12.5px", color: "#DC2626", fontWeight: 600 }}>✗ Please add at least one recipient in the To field.</Typography>
        </Box>
      )}

      {/* Schedule picker */}
      {scheduleOpen && (
        <Box sx={{ px: 2.5, pb: 1, display: "flex", alignItems: "center", gap: 2 }}>
          <Typography sx={{ fontSize: "12px", color: "#475569", fontWeight: 600 }}>Schedule Send:</Typography>
          <input type="datetime-local" value={scheduled} onChange={e => setScheduled(e.target.value)}
            style={{ border: "1.5px solid #C7D2FE", borderRadius: 8, padding: "4px 10px", fontSize: 12, color: "#1E293B", outline: "none", fontFamily: "inherit" }} />
          {scheduled && <Button size="small" onClick={() => { setScheduled(""); setScheduleOpen(false); }} sx={{ textTransform: "none", fontSize: "11px", color: "#DC2626" }}>Clear</Button>}
        </Box>
      )}

      {/* Footer */}
      <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center", gap: 1, borderTop: "1px solid #F1F5F9", background: "#FAFBFF" }}>
        <Button variant="contained" onClick={handleSend} disabled={sending}
          startIcon={<SendIcon sx={{ fontSize: 15 }} />}
          sx={{ background: "linear-gradient(135deg,#4338CA,#4F46E5)", textTransform: "none", borderRadius: "10px", fontWeight: 700, fontSize: "13.5px", px: 3, py: 1, boxShadow: "0 4px 14px rgba(79,70,229,.4)", "&:hover": { background: "linear-gradient(135deg,#3730A3,#4338CA)" } }}>
          {sending ? "Sending…" : (scheduled ? `Schedule Send` : "Send")}
        </Button>

        {/* Schedule */}
        <Tooltip title="Schedule Send">
          <IconButton size="small" onClick={() => setScheduleOpen(p => !p)} sx={{ p: 0.8, borderRadius: "8px", color: scheduleOpen ? "#4F46E5" : "#475569", background: scheduleOpen ? "#EEF2FF" : "transparent", "&:hover": { background: "#EEF2FF" } }}>
            <ScheduleIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>

        {/* Attach file */}
        <Tooltip title="Attach File">
          <IconButton size="small" component="label" sx={{ p: 0.8, borderRadius: "8px", color: "#475569", "&:hover": { background: "#EEF2FF", color: "#4F46E5" } }}>
            <AttachFileIcon sx={{ fontSize: 18 }} />
            <input type="file" hidden multiple onChange={handleFileAdd} />
          </IconButton>
        </Tooltip>

        <Box sx={{ flex: 1 }} />
        <Tooltip title="Discard"><IconButton size="small" onClick={onClose} sx={{ p: 0.8, borderRadius: "8px", color: "#DC2626", "&:hover": { background: "#FEE2E2" } }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton></Tooltip>
      </Box>
    </Dialog>
  );
}

function Snack({ notify, onClose }) {
  return (
    <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical: "top", horizontal: "right" }} onClose={onClose}>
      <Alert severity={notify.type} variant="filled" sx={{ borderRadius: "10px", fontWeight: 700 }}>{notify.msg}</Alert>
    </Snackbar>
  );
}
function PaginationBar({ page, setPage, filtered, ROWS }) {
  const total = Math.ceil(filtered.length / ROWS) || 1;
  return (
    <Box sx={{ px: 2.5, py: 1.5, background: "#fff", borderTop: `1px solid #F3F4F6`, display: "flex", alignItems: "center", justifyContent: "space-between", mt: 1, borderRadius: "0 0 12px 12px" }}>
      <Typography sx={{ fontSize: "12.5px", color: C.textSub, fontWeight: 500 }}>Total Records <strong>{filtered.length}</strong></Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography sx={{ fontSize: "12.5px", color: C.textSub }}>{filtered.length === 0 ? "0" : `${(page - 1) * ROWS + 1} to ${Math.min(page * ROWS, filtered.length)}`}</Typography>
        <IconButton size="small" disabled={page === 1} onClick={() => setPage(p => p - 1)} sx={{ color: page === 1 ? C.textMuted : C.primary, border: `1.5px solid ${page === 1 ? C.border : C.primary}`, borderRadius: "6px", p: 0.4 }}>{"<"}</IconButton>
        <IconButton size="small" disabled={page === total} onClick={() => setPage(p => p + 1)} sx={{ color: page === total ? C.textMuted : C.primary, border: `1.5px solid ${page === total ? C.border : C.primary}`, borderRadius: "6px", p: 0.4 }}>{">"}</IconButton>
      </Box>
    </Box>
  );
}

/* ══════════════════════════════════════════════════════════
   DELETE CONFIRMATION DIALOG
══════════════════════════════════════════════════════════ */
function DeleteConfirmDialog({ open, onClose, onConfirm }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "16px", overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" } }}>
      <Box sx={{ px: 3, py: 2.5, background: "linear-gradient(135deg,#FEF2F2,#FECDD3)", borderBottom: "1px solid #FECACA", display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{ width: 42, height: 42, borderRadius: "12px", background: "#FEE2E2", border: "1.5px solid #FECACA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🗑️</Box>
        <Box>
          <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#DC2626", letterSpacing: "0.08em", textTransform: "uppercase" }}>Confirm Action</Typography>
          <Typography sx={{ fontSize: "16px", fontWeight: 900, color: "#7F1D1D" }}>Delete Lead</Typography>
        </Box>
      </Box>
      <DialogContent sx={{ px: 3, py: 3, background: "#FAFBFC" }}>
        <Typography sx={{ fontSize: "14px", color: "#374151", lineHeight: 1.7 }}>
          Are you sure you want to delete this lead? This action <strong style={{ color: "#DC2626" }}>cannot be undone</strong> and all associated data will be permanently removed.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 1.5, gap: 1.5, background: "#fff", borderTop: "1px solid #F1F5F9" }}>
        <Button onClick={onClose} variant="outlined" sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#E2E8F0", color: "#64748B", fontWeight: 600, px: 3, py: 1, "&:hover": { borderColor: "#CBD5E1", background: "#F8FAFC" } }}>Cancel</Button>
        <Button variant="contained" onClick={onConfirm} sx={{ textTransform: "none", borderRadius: "10px", background: "#DC2626", "&:hover": { background: "#B91C1C" }, fontWeight: 800, px: 4, py: 1, boxShadow: "0 4px 14px rgba(220,38,38,0.35)" }}>Yes, Delete</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════
   BANT EDIT DIALOG
══════════════════════════════════════════════════════════ */
function BantEditDialog({ open, bantKey, bantData, onClose, onSave }) {
  const [form, setForm] = useState({});
  const cfg = BANT_CONFIG[bantKey];
  useEffect(() => { if (open) setForm(bantData ? { ...bantData } : {}); }, [open, bantData, bantKey]);
  if (!open || !cfg) return null;
  const ch = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const renderField = (field) => {
    const fieldSx = { "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: "13.5px", "& fieldset": { borderColor: cfg.color.border }, "&:hover fieldset": { borderColor: cfg.color.accent }, "&.Mui-focused fieldset": { borderColor: cfg.color.accent, borderWidth: "2px" } } };
    switch (field.type) {
      case "select": return (<FormControl fullWidth size="small"><Select value={form[field.key] || "Not Set"} onChange={e => ch(field.key, e.target.value)} sx={{ borderRadius: "10px", fontSize: "13.5px", "& .MuiOutlinedInput-notchedOutline": { borderColor: cfg.color.border }, "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: cfg.color.accent }, "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: cfg.color.accent } }} MenuProps={{ PaperProps: { sx: { borderRadius: "12px", boxShadow: "0 8px 30px rgba(0,0,0,0.14)", "& .MuiMenuItem-root": { fontSize: "13.5px", borderRadius: "6px", mx: 0.5, my: "1px" } } } }}>{field.options.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl>);
      case "number": return <TextField fullWidth size="small" type="number" value={form[field.key] || ""} onChange={e => ch(field.key, e.target.value)} placeholder={field.placeholder} InputProps={{ startAdornment: <InputAdornment position="start"><Typography sx={{ fontSize: "13px", color: "#64748B" }}>₹</Typography></InputAdornment> }} sx={fieldSx} />;
      case "date": return <TextField fullWidth size="small" type="date" value={form[field.key] || ""} onChange={e => ch(field.key, e.target.value)} sx={fieldSx} InputLabelProps={{ shrink: true }} />;
      case "textarea": return <TextField fullWidth multiline rows={3} value={form[field.key] || ""} onChange={e => ch(field.key, e.target.value)} placeholder={field.placeholder} sx={fieldSx} />;
      case "slider": return (<Box sx={{ px: 1, pt: 1 }}><Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}><Typography sx={{ fontSize: "12px", color: "#64748B" }}>Weak</Typography><Chip label={`${form[field.key] || field.min} / ${field.max}`} size="small" sx={{ background: cfg.color.header, color: cfg.color.accent, fontWeight: 700, fontSize: "12px", height: 22 }} /><Typography sx={{ fontSize: "12px", color: "#64748B" }}>Strong</Typography></Box><Slider value={Number(form[field.key]) || field.min} min={field.min} max={field.max} step={1} onChange={(_, v) => ch(field.key, v)} sx={{ color: cfg.color.accent }} /></Box>);
      default: return <TextField fullWidth size="small" value={form[field.key] || ""} onChange={e => ch(field.key, e.target.value)} placeholder={field.placeholder} sx={fieldSx} />;
    }
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "20px", overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" } }}>
      <DialogTitle sx={{ p: 0 }}>
        <Box sx={{ background: `linear-gradient(135deg, ${cfg.color.header}, ${cfg.color.bg})`, borderBottom: `2px solid ${cfg.color.border}`, px: 3, py: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ width: 46, height: 46, borderRadius: "14px", background: cfg.color.iconBg, border: `1.5px solid ${cfg.color.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{cfg.icon}</Box>
            <Box>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: cfg.color.accent, letterSpacing: "0.1em", textTransform: "uppercase" }}>BANT Qualification</Typography>
              <Typography sx={{ fontSize: "18px", fontWeight: 900, color: "#0F172A" }}>Edit {cfg.label.charAt(0) + cfg.label.slice(1).toLowerCase()}</Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} sx={{ color: "#64748B", border: `1px solid ${cfg.color.border}`, borderRadius: "10px", p: 0.7 }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ px: 3, py: 3, background: "#FAFBFC" }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {cfg.fields.map(field => (<Box key={field.key}><Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#475569", mb: 0.8, letterSpacing: "0.04em", textTransform: "uppercase" }}>{field.label}</Typography>{renderField(field)}</Box>))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 1.5, gap: 1.5, background: "#fff", borderTop: "1px solid #F1F5F9" }}>
        <Button onClick={onClose} variant="outlined" sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#E2E8F0", color: "#64748B", fontWeight: 600, px: 3, py: 1 }}>Cancel</Button>
        <Button variant="contained" onClick={() => { onSave(bantKey, form); onClose(); }} sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 800, px: 4, py: 1, background: cfg.color.accent, boxShadow: `0 4px 16px ${cfg.color.accent}40`, "&:hover": { filter: "brightness(1.08)" } }}>
          <CheckIcon sx={{ fontSize: 16, mr: 0.5 }} /> Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════
   TASK MODAL
══════════════════════════════════════════════════════════ */
function TaskModal({ open, onClose, onSave }) {
  const [form, setForm] = useState({ subject: "", due_date: "", priority: "High", owner: "Pre-Sales", status: "Not Started", description: "" });
  const ch = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "16px" } }}>
      <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", borderBottom: "1px solid #BFDBFE", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#1E40AF" }}>⚡ Create Task</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: "#64748B" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
      </Box>
      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Subject *</Typography><TextField fullWidth size="small" value={form.subject} onChange={e => ch("subject", e.target.value)} placeholder="Task subject" sx={inputSx} /></Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Due Date</Typography><TextField fullWidth size="small" type="date" value={form.due_date} onChange={e => ch("due_date", e.target.value)} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Priority</Typography><FormControl fullWidth size="small"><Select value={form.priority} onChange={e => ch("priority", e.target.value)} sx={selSx} MenuProps={menuProps}>{["Low", "Medium", "High", "Critical"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Owner</Typography><FormControl fullWidth size="small"><Select value={form.owner} onChange={e => ch("owner", e.target.value)} sx={selSx} MenuProps={menuProps}>{DEFAULT_OWNERS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Status</Typography><FormControl fullWidth size="small"><Select value={form.status} onChange={e => ch("status", e.target.value)} sx={selSx} MenuProps={menuProps}>{["Not Started", "In Progress", "Completed", "Deferred"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
          </Box>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Description</Typography><TextField fullWidth multiline rows={2} value={form.description} onChange={e => ch("description", e.target.value)} placeholder="Task description…" sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#CFD8DC" }, "&.Mui-focused fieldset": { borderColor: C.primary } } }} /></Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
        <Button variant="contained" disabled={!form.subject.trim()} onClick={() => { onSave(form); onClose(); setForm({ subject: "", due_date: "", priority: "High", owner: "Pre-Sales", status: "Not Started", description: "" }); }} sx={{ textTransform: "none", borderRadius: "10px", background: "#3B82F6", "&:hover": { background: "#2563EB" }, px: 3, fontWeight: 700 }}>Save Task</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════
   CALL MODAL
══════════════════════════════════════════════════════════ */
function CallModal({ open, onClose, onSave, contactName }) {
  const [form, setForm] = useState({ subject: "", call_type: "Outbound", status: "Scheduled", start_time: "", duration_min: "0", agenda: "", owner: "Pre-Sales" });
  const ch = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "16px" } }}>
      <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#F0FDF4,#DCFCE7)", borderBottom: "1px solid #86EFAC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#166534" }}>📞 Log a Call</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: "#64748B" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
      </Box>
      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Subject *</Typography><TextField fullWidth size="small" value={form.subject} onChange={e => ch("subject", e.target.value)} placeholder="Call subject" sx={inputSx} /></Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Call Type</Typography><FormControl fullWidth size="small"><Select value={form.call_type} onChange={e => ch("call_type", e.target.value)} sx={selSx} MenuProps={menuProps}>{["Outbound", "Inbound", "Missed"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Status</Typography><FormControl fullWidth size="small"><Select value={form.status} onChange={e => ch("status", e.target.value)} sx={selSx} MenuProps={menuProps}>{["Scheduled", "Completed", "No Answer", "Cancelled", "Left Voicemail"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Date & Time</Typography><TextField fullWidth size="small" type="datetime-local" value={form.start_time} onChange={e => ch("start_time", e.target.value)} sx={inputSx} /></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Duration (min)</Typography><TextField fullWidth size="small" type="number" value={form.duration_min} onChange={e => ch("duration_min", e.target.value)} sx={inputSx} /></Box>
          </Box>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Agenda / Notes</Typography><TextField fullWidth multiline rows={2} value={form.agenda} onChange={e => ch("agenda", e.target.value)} placeholder="Call agenda or notes…" sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#CFD8DC" }, "&.Mui-focused fieldset": { borderColor: C.primary } } }} /></Box>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Contact</Typography><TextField fullWidth size="small" value={contactName || ""} disabled sx={inputSx} /></Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
        <Button variant="contained" disabled={!form.subject.trim()} onClick={() => { onSave(form); onClose(); setForm({ subject: "", call_type: "Outbound", status: "Scheduled", start_time: "", duration_min: "0", agenda: "", owner: "Pre-Sales" }); }} sx={{ textTransform: "none", borderRadius: "10px", background: "#16A34A", "&:hover": { background: "#15803D" }, px: 3, fontWeight: 700 }}>Save Call</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════
   MEETING MODAL
══════════════════════════════════════════════════════════ */
function MeetingModal({ open, onClose, onSave, contactName }) {
  const [form, setForm] = useState({ title: "", meeting_type: "In-Person", start_time: "", end_time: "", location: "", agenda: "", owner: "Pre-Sales" });
  const ch = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "16px" } }}>
      <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#FDF4FF,#F3E8FF)", borderBottom: "1px solid #C4B5FD", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#7E22CE" }}>📅 Schedule Meeting</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: "#64748B" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
      </Box>
      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Meeting Title *</Typography><TextField fullWidth size="small" value={form.title} onChange={e => ch("title", e.target.value)} placeholder="Meeting title" sx={inputSx} /></Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Type</Typography><FormControl fullWidth size="small"><Select value={form.meeting_type} onChange={e => ch("meeting_type", e.target.value)} sx={selSx} MenuProps={menuProps}>{MEETING_TYPES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Owner</Typography><FormControl fullWidth size="small"><Select value={form.owner} onChange={e => ch("owner", e.target.value)} sx={selSx} MenuProps={menuProps}>{DEFAULT_OWNERS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Start Time</Typography><TextField fullWidth size="small" type="datetime-local" value={form.start_time} onChange={e => ch("start_time", e.target.value)} sx={inputSx} /></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>End Time</Typography><TextField fullWidth size="small" type="datetime-local" value={form.end_time} onChange={e => ch("end_time", e.target.value)} sx={inputSx} /></Box>
          </Box>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Location / Link</Typography><TextField fullWidth size="small" value={form.location} onChange={e => ch("location", e.target.value)} placeholder="Office / Zoom link…" sx={inputSx} /></Box>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Agenda</Typography><TextField fullWidth multiline rows={2} value={form.agenda} onChange={e => ch("agenda", e.target.value)} placeholder="Meeting agenda…" sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#CFD8DC" }, "&.Mui-focused fieldset": { borderColor: C.primary } } }} /></Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
        <Button variant="contained" disabled={!form.title.trim()} onClick={() => { onSave(form); onClose(); setForm({ title: "", meeting_type: "In-Person", start_time: "", end_time: "", location: "", agenda: "", owner: "Pre-Sales" }); }} sx={{ textTransform: "none", borderRadius: "10px", background: "#7C3AED", "&:hover": { background: "#6D28D9" }, px: 3, fontWeight: 700 }}>Save Meeting</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════
   PRODUCT MODAL
══════════════════════════════════════════════════════════ */
function ProductModal({ open, onClose, onSave, productList }) {
  const [form, setForm] = useState({ product_name: "-None-", sub_product: "-None-", quantity: "", list_price: "", discount: "", description: "" });
  const ch = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const total = form.list_price && form.quantity ? (Number(form.list_price) * Number(form.quantity) * (1 - Number(form.discount || 0) / 100)).toFixed(2) : "";
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "16px" } }}>
      <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#FFF7ED,#FFEDD5)", borderBottom: "1px solid #FCD9AC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#9A3412" }}>📦 Add Product</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: "#64748B" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
      </Box>
      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Product *</Typography><FormControl fullWidth size="small"><Select value={form.product_name} onChange={e => ch("product_name", e.target.value)} sx={selSx} MenuProps={menuProps}>{productList.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Sub Product</Typography><FormControl fullWidth size="small"><Select value={form.sub_product} onChange={e => ch("sub_product", e.target.value)} sx={selSx} MenuProps={menuProps}>{SUB_PRODUCTS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Quantity</Typography><TextField fullWidth size="small" type="number" value={form.quantity} onChange={e => ch("quantity", e.target.value)} placeholder="0" sx={inputSx} /></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>List Price (₹)</Typography><TextField fullWidth size="small" type="number" value={form.list_price} onChange={e => ch("list_price", e.target.value)} placeholder="0.00" sx={inputSx} /></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Discount %</Typography><TextField fullWidth size="small" type="number" value={form.discount} onChange={e => ch("discount", e.target.value)} placeholder="0" sx={inputSx} /></Box>
          </Box>
          {total && (<Box sx={{ background: "#F0FDF4", border: "1px solid #86EFAC", borderRadius: "10px", p: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}><Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#064E3B" }}>Total Amount</Typography><Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#059669" }}>₹{Number(total).toLocaleString()}</Typography></Box>)}
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Description</Typography><TextField fullWidth multiline rows={2} value={form.description} onChange={e => ch("description", e.target.value)} placeholder="Product notes…" sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#CFD8DC" }, "&.Mui-focused fieldset": { borderColor: C.primary } } }} /></Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
        <Button variant="contained" disabled={form.product_name === "-None-"} onClick={() => { onSave({ ...form, total }); onClose(); setForm({ product_name: "-None-", sub_product: "-None-", quantity: "", list_price: "", discount: "", description: "" }); }} sx={{ textTransform: "none", borderRadius: "10px", background: "#EA580C", "&:hover": { background: "#C2410C" }, px: 3, fontWeight: 700 }}>Add Product</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════
   CAMPAIGN MODAL
══════════════════════════════════════════════════════════ */
function CampaignModal({ open, onClose, onSave, campaignTypes, campaignStatuses }) {
  const [form, setForm] = useState({ campaign_name: "", type: "Email", status: "Planning", start_date: "", end_date: "", description: "" });
  const ch = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "16px" } }}>
      <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#FDF4FF,#F3E8FF)", borderBottom: "1px solid #E9D5FF", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#7E22CE" }}>📣 Link Campaign</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: "#64748B" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
      </Box>
      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Campaign Name *</Typography><TextField fullWidth size="small" value={form.campaign_name} onChange={e => ch("campaign_name", e.target.value)} placeholder="Campaign name" sx={inputSx} /></Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Type</Typography><FormControl fullWidth size="small"><Select value={form.type} onChange={e => ch("type", e.target.value)} sx={selSx} MenuProps={menuProps}>{(campaignTypes || []).map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Status</Typography><FormControl fullWidth size="small"><Select value={form.status} onChange={e => ch("status", e.target.value)} sx={selSx} MenuProps={menuProps}>{(campaignStatuses || []).map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}</Select></FormControl></Box>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>Start Date</Typography><TextField fullWidth size="small" type="date" value={form.start_date} onChange={e => ch("start_date", e.target.value)} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
            <Box><Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: C.textSub, mb: 0.5, textTransform: "uppercase" }}>End Date</Typography><TextField fullWidth size="small" type="date" value={form.end_date} onChange={e => ch("end_date", e.target.value)} sx={inputSx} InputLabelProps={{ shrink: true }} /></Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3 }}>Cancel</Button>
        <Button variant="contained" disabled={!form.campaign_name.trim()} onClick={() => { onSave(form); onClose(); setForm({ campaign_name: "", type: "Email", status: "Planning", start_date: "", end_date: "", description: "" }); }} sx={{ textTransform: "none", borderRadius: "10px", background: "#7C3AED", "&:hover": { background: "#6D28D9" }, px: 3, fontWeight: 700 }}>Link Campaign</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ══════════════════════════════════════════════════════════
   LEAD OWNER DROPDOWN
══════════════════════════════════════════════════════════ */
function OwnerDropdown({ value, onChange, owners, onAddOwner, isAdmin }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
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
  return (
    <Box sx={{ position: "relative" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <Box onClick={() => setOpen(p => !p)} sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", border: `1.5px solid ${open ? "#4F46E5" : "#E2E8F0"}`, boxShadow: open ? "0 0 0 3px rgba(79,70,229,0.12)" : "none", borderRadius: "10px", px: 1.5, py: "8px", cursor: "pointer", background: open ? "#fff" : "#F8FAFC", transition: "all .15s" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {value && (<Avatar sx={{ width: 22, height: 22, fontSize: 10, fontWeight: 700, background: avColor(value) }}>{value.charAt(0).toUpperCase()}</Avatar>)}
            <Typography sx={{ fontSize: "13px", fontWeight: value ? 600 : 400, color: value ? "#0F172A" : "#94A3B8" }}>{value || "Select owner"}</Typography>
          </Box>
          {open ? <ExpandLessIcon sx={{ fontSize: 17, color: "#4F46E5" }} /> : <ExpandMoreIcon sx={{ fontSize: 17, color: "#64748B" }} />}
        </Box>
        {value && !isAdmin && (
          <IconButton size="small" onClick={() => onChange("")} title="Remove owner" sx={{ width: 30, height: 30, border: "1.5px solid #FECDD3", background: "#FFF1F2", color: "#E11D48", borderRadius: "9px", flexShrink: 0, "&:hover": { background: "#FFE4E6", borderColor: "#E11D48" } }}>
            <CloseIcon sx={{ fontSize: 13 }} />
          </IconButton>
        )}
      </Box>
      {open && (
        <Box sx={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 1400, background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", boxShadow: "0 12px 32px rgba(15,23,42,.14)", animation: "fadeSlideIn .15s ease", overflow: "hidden" }}>
          <Box sx={{ p: 1, borderBottom: "1px solid #F1F5F9" }}>
            <TextField autoFocus size="small" fullWidth value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && noMatch) handleAdd(); if (e.key === "Escape") { setOpen(false); setSearch(""); } }} placeholder="Search or type new name…" InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: "#94A3B8" }} /></InputAdornment> }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", background: "#F8FAFC", fontSize: "13px", "& fieldset": { borderColor: "#E2E8F0" }, "&.Mui-focused fieldset": { borderColor: "#4F46E5" } } }} />
          </Box>
          <Box sx={{ maxHeight: 210, overflowY: "auto", py: 0.5 }}>
            {filtered.length === 0 && !noMatch && (<Typography sx={{ fontSize: "12.5px", color: "#94A3B8", px: 2, py: 1.5, textAlign: "center" }}>No owners found</Typography>)}
            {filtered.map(o => (
              <Box key={o} onClick={() => { onChange(o); setOpen(false); setSearch(""); }} sx={{ px: 1.5, py: 0.9, cursor: "pointer", fontSize: "13px", color: value === o ? "#4F46E5" : "#1E293B", fontWeight: value === o ? 700 : 500, mx: 0.75, my: "2px", borderRadius: "8px", background: value === o ? "#EEF2FF" : "transparent", "&:hover": { background: "#F1F5F9", color: "#4F46E5" }, display: "flex", alignItems: "center", gap: 1.5 }}>
                <Avatar sx={{ width: 24, height: 24, fontSize: 11, fontWeight: 700, background: avColor(o) }}>{o.charAt(0).toUpperCase()}</Avatar>
                <Typography sx={{ fontSize: "13px", fontWeight: "inherit" }}>{o}</Typography>
                {value === o && <CheckIcon sx={{ fontSize: 15, color: "#4F46E5", ml: "auto" }} />}
              </Box>
            ))}
          </Box>
          {noMatch && (
            <>
              <Divider sx={{ mx: 1 }} />
              <Box onClick={handleAdd} sx={{ px: 1.5, py: 1.1, cursor: "pointer", mx: 0.75, my: 0.75, borderRadius: "8px", display: "flex", alignItems: "center", gap: 1.5, background: "#EEF2FF", "&:hover": { background: "#E0E7FF" }, transition: "background .15s" }}>
                <Box sx={{ width: 28, height: 28, borderRadius: "8px", background: "#4F46E5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><AddIcon sx={{ fontSize: 16, color: "#fff" }} /></Box>
                <Box>
                  <Typography sx={{ fontSize: "11px", color: "#64748B", lineHeight: 1.2 }}>Create owner</Typography>
                  <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#4F46E5", lineHeight: 1.3 }}>"{search.trim()}"</Typography>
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

/* ══════════════════════════════════════════════════════════
   BULK UPLOAD DIALOG
══════════════════════════════════════════════════════════ */
function BulkUploadDialog({ open, onClose, onParsed }) {
  const [file, setBulkFile] = useState(null);
  const [dragging, setBulkDragging] = useState(false);
  const [parsing, setBulkParsing] = useState(false);
  const [error, setBulkError] = useState("");
  const [progress, setProgress] = useState({ current: 0, total: 0, ok: 0, fail: 0, stage: "idle" });
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    if (!open) {
      setBulkFile(null);
      setBulkDragging(false);
      setBulkParsing(false);
      setBulkError("");
      setProgress({ current: 0, total: 0, ok: 0, fail: 0, stage: "idle" });
    }
  }, [open]);

  const validateAndSetFile = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx"].includes(ext)) { setBulkError("Only .csv or .xlsx files are supported."); return; }
    setBulkFile(f); setBulkError("");
  };
  const handleDrop = (e) => { e.preventDefault(); setBulkDragging(false); validateAndSetFile(e.dataTransfer.files[0]); };
  const parseCSVText = (text) => {
    const raw = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const lines = raw.trim().split("\n");
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, "").toLowerCase());
    return lines.slice(1).filter(l => l.trim()).map(line => {
      const vals = []; let cur = "", inQ = false;
      for (let c of line) { if (c === '"') { inQ = !inQ; } else if (c === "," && !inQ) { vals.push(cur.trim()); cur = ""; } else { cur += c; } }
      vals.push(cur.trim());
      const obj = {}; headers.forEach((h, i) => { obj[h] = vals[i] !== undefined ? vals[i] : ""; }); return obj;
    });
  };
  const loadSheetJS = () => new Promise((resolve, reject) => {
    if (window.XLSX) { resolve(); return; }
    const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload = resolve; s.onerror = () => reject(new Error("Failed to load XLSX library.")); document.head.appendChild(s);
  });
  const parseXLSXFile = async (f) => {
    await loadSheetJS();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => { try { const wb = window.XLSX.read(e.target.result, { type: "binary" }); const ws = wb.Sheets[wb.SheetNames[0]]; const rows = window.XLSX.utils.sheet_to_json(ws, { defval: "" }); resolve(rows.map(row => { const obj = {}; Object.keys(row).forEach(k => { obj[k.toLowerCase().trim()] = String(row[k] ?? ""); }); return obj; })); } catch (err) { reject(err); } };
      reader.onerror = () => reject(new Error("Failed to read file.")); reader.readAsBinaryString(f);
    });
  };
  const rowToFormData = (row) => ({
    id: null, lead_name: (row.lead_name || "").trim(), first_name: row.first_name || "",
    middle_name: row.middle_name || "", last_name: row.last_name || "",
    salutation: row.salutation || "-None-", email: row.email || "",
    secondary_email: row.secondary_email || "", phone: row.phone || "",
    mobile: row.mobile || "", phone1: row.phone1 || "", company: row.company || "",
    job_title: row.job_title || "", website: row.website || "",
    lead_owner: row.lead_owner || "Pre-Sales",
    status: (row.lead_status || row.status || "Not Contacted").trim(),
    lead_source: row.lead_source || "-None-", source_name: row.source_name || "",
    lead_scale: row.lead_scale || "Not Entered", products: row.products || "-None-",
    sub_products: row.sub_products || "-None-", industry: row.industry || "",
    dealer_assigned: row.dealer_assigned || "",
    email_opt_out: row.email_opt_out === "true" || row.email_opt_out === "1" || row.email_opt_out === "yes",
    title: row.title || "", description_: row.description_ || row.description || "",
    country: row.country || "", state: row.state || "", zip_code: row.zip_code || "",
    street: row.street || "", address: row.address || "", currency: row.currency || "INR",
    exchange_rate: parseFloat(row.exchange_rate) || 1, currency_source: row.currency_source || "DEFAULT",
    b2c_lead_source: row.b2c_lead_source || "", intent_type: row.intent_type || "",
    walk_in_flag: row.walk_in_flag || "", identified_at_pos: row.identified_at_pos || "",
    conversion_target: row.conversion_target || "", bant: row.bant || "",
    status_mod_date: row.status_mod_date || "", sequenceNo: "",
    gender: row.gender || "", lead_type: row.lead_type || "",
    request_type: row.request_type || "", whatsapp: row.whatsapp || "",
    phone_ext: row.phone_ext || "", annual_revenue: row.annual_revenue || "",
    no_of_employees: row.no_of_employees || "", market_segment: row.market_segment || "",
    territory: row.territory || "", fax: row.fax || "",
    qualification_status: row.qualification_status || "Unqualified",
    qualified_by: row.qualified_by || "", qualified_on: row.qualified_on || "",
  });

  const handleParse = async () => {
    if (!file || parsing) return;
    setBulkParsing(true); setBulkError("");
    setProgress({ current: 0, total: 0, ok: 0, fail: 0, stage: "parsing" });
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      let rows = ext === "csv" ? parseCSVText(await file.text()) : await parseXLSXFile(file);
      if (rows.length === 0) { setBulkError("No data rows found."); setBulkParsing(false); setProgress({ current: 0, total: 0, ok: 0, fail: 0, stage: "idle" }); return; }
      if (rows.length > 500) { setBulkError(`Maximum 500 rows allowed. Your file has ${rows.length} rows.`); setBulkParsing(false); setProgress({ current: 0, total: 0, ok: 0, fail: 0, stage: "idle" }); return; }
      const invalidRows = rows.filter(r => !(r.lead_name || "").trim());
      if (invalidRows.length === rows.length) { setBulkError("No valid rows found. 'lead_name' column is required."); setBulkParsing(false); setProgress({ current: 0, total: 0, ok: 0, fail: 0, stage: "idle" }); return; }
      const validForms = rows.filter(r => (r.lead_name || "").trim()).map(rowToFormData);
      let successCount = 0, failCount = 0;
      setProgress({ current: 0, total: validForms.length, ok: 0, fail: 0, stage: "uploading" });
      for (let idx = 0; idx < validForms.length; idx++) {
        try { await api.post("/Leads", validForms[idx]); successCount++; } catch { failCount++; }
        setProgress({ current: idx + 1, total: validForms.length, ok: successCount, fail: failCount, stage: "uploading" });
      }
      try {
        const formData = new FormData(); formData.append("moduleName", "Leads"); formData.append("file", file);
        await api.post("/api/upload-management/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
      } catch { }
      setProgress({ current: validForms.length, total: validForms.length, ok: successCount, fail: failCount, stage: "done" });
      setTimeout(() => {
        onParsed(validForms, successCount, failCount);
        onClose();
      }, 950);
      return;
    } catch (err) {
      setBulkError("Could not parse file: " + err.message);
      setProgress({ current: 0, total: 0, ok: 0, fail: 0, stage: "idle" });
    }
    setBulkParsing(false);
  };

  const pctDone = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <Dialog open={open} onClose={parsing ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "16px", boxShadow: "0 24px 64px rgba(15,23,42,.24)", overflow: "hidden" } }}>
      <style>{`
        @keyframes buFloat { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
        @keyframes buSpin { to { transform: rotate(360deg); } }
        @keyframes buPop { 0% { transform: scale(0.5); opacity: 0; } 70% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes buSweep { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>
      <Box sx={{ background: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 55%, #0284C7 100%)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <UploadFileIcon sx={{ color: "#fff", fontSize: 22 }} />
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#fff" }}>Bulk Upload Leads</Typography>
        </Box>
        {!parsing && <IconButton onClick={onClose} size="small" sx={{ color: "rgba(255,255,255,.85)" }}><CloseIcon fontSize="small" /></IconButton>}
      </Box>
      <DialogContent sx={{ p: 3, pt: 2.5 }}>
        <Box sx={{ mb: 2.5, p: 2, background: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: "12px" }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#9A3412" }}>ℹ️ How it works</Typography>
          <Typography sx={{ fontSize: 12, color: "#78350F", mt: 0.5, lineHeight: 1.6 }}>Upload your CSV/XLSX file. All leads will be validated and saved automatically.</Typography>
        </Box>

        {progress.stage === "idle" ? (
          <Box
            onDragOver={(e) => { e.preventDefault(); setBulkDragging(true); }}
            onDragLeave={() => setBulkDragging(false)}
            onDrop={handleDrop}
            onClick={() => !parsing && fileInputRef.current?.click()}
            sx={{
              border: `2px dashed ${dragging ? "#4F46E5" : file ? "#10B981" : "#CBD5E1"}`,
              borderRadius: "14px", p: 4, textAlign: "center",
              cursor: parsing ? "not-allowed" : "pointer",
              background: dragging ? "#EEF2FF" : file ? "#ECFDF5" : "#F8FAFC",
              transition: "all 0.2s ease",
              "&:hover": !parsing ? { borderColor: "#4F46E5", background: "#EEF2FF" } : {},
            }}
          >
            <input ref={fileInputRef} type="file" accept=".csv,.xlsx" style={{ display: "none" }} onChange={(e) => { if (e.target.files[0]) validateAndSetFile(e.target.files[0]); e.target.value = ""; }} />
            {file ? (
              <Box sx={{ animation: "buPop 0.3s ease both" }}>
                <CheckCircleIcon sx={{ fontSize: 40, color: "#10B981", mb: 0.8 }} />
                <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#065F46" }}>{file.name}</Typography>
                <Typography sx={{ fontSize: 11.5, color: "#047857", mt: 0.4 }}>
                  {(file.size / 1024).toFixed(1)} KB · Click to choose another file
                </Typography>
              </Box>
            ) : (
              <Box>
                <UploadFileIcon sx={{ fontSize: 44, color: dragging ? "#4F46E5" : "#94A3B8", mb: 1, animation: "buFloat 2.4s ease-in-out infinite" }} />
                <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>Drag &amp; drop your CSV or XLSX here</Typography>
                <Typography sx={{ fontSize: 12, color: "#94A3B8", mt: 0.4 }}>or click to browse from your computer</Typography>
              </Box>
            )}
          </Box>
        ) : (
          <Box sx={{
            borderRadius: "14px", p: 3.5, textAlign: "center",
            background: progress.stage === "done" ? "#ECFDF5" : "#F8FAFF",
            border: `1.5px solid ${progress.stage === "done" ? "#6EE7B7" : "#C7D2FE"}`,
            transition: "all 0.25s ease",
          }}>
            {progress.stage === "done" ? (
              <Box sx={{ animation: "buPop 0.35s ease both" }}>
                <CheckCircleIcon sx={{ fontSize: 46, color: "#059669", mb: 1 }} />
                <Typography sx={{ fontSize: 15.5, fontWeight: 800, color: "#065F46" }}>
                  {progress.ok} {progress.ok === 1 ? "Lead" : "Leads"} Uploaded!
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#047857", mt: 0.5 }}>
                  {progress.fail > 0 ? `${progress.fail} row(s) skipped due to errors` : "All records saved cleanly"}
                </Typography>
              </Box>
            ) : (
              <Box>
                <Box sx={{ position: "relative", width: 56, height: 56, mx: "auto", mb: 1.5, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Box sx={{ position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid #E0E7FF", borderTopColor: "#4F46E5", animation: "buSpin 0.85s linear infinite" }} />
                  <UploadFileIcon sx={{ fontSize: 24, color: "#4F46E5", animation: "buFloat 1.6s ease-in-out infinite" }} />
                </Box>
                <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#1E1B4B" }}>
                  {progress.stage === "parsing" ? "Reading spreadsheet…" : `Uploading lead ${progress.current} of ${progress.total}…`}
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.4, mb: 2 }}>
                  {file?.name} · {pctDone}% complete
                </Typography>
                <Box sx={{ height: 9, borderRadius: 99, background: "#E2E8F0", overflow: "hidden", mb: 1.5 }}>
                  <Box sx={{
                    height: "100%",
                    width: `${Math.max(pctDone, progress.stage === "parsing" ? 15 : 4)}%`,
                    borderRadius: 99,
                    background: "linear-gradient(90deg, #4F46E5, #06B6D4, #10B981, #4F46E5)",
                    backgroundSize: "200% 100%",
                    animation: "buSweep 1.4s linear infinite",
                    transition: "width 0.25s ease",
                  }} />
                </Box>
                <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5 }}>
                  <Chip size="small" label={`Saved: ${progress.ok}`} sx={{ fontWeight: 700, fontSize: 11, background: "#DCFCE7", color: "#166534" }} />
                  {progress.fail > 0 && <Chip size="small" label={`Failed: ${progress.fail}`} sx={{ fontWeight: 700, fontSize: 11, background: "#FEE2E2", color: "#991B1B" }} />}
                </Box>
              </Box>
            )}
          </Box>
        )}

        {error && (<Typography sx={{ fontSize: 12.5, color: "#DC2626", mt: 1.5, background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "8px", p: 1.5 }}>⚠️ {error}</Typography>)}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 1.5, gap: 1.5, borderTop: "1px solid #F1F5F9" }}>
        <Button onClick={onClose} disabled={parsing} variant="outlined" sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#E2E8F0", color: "#64748B", fontWeight: 600, px: 3 }}>Cancel</Button>
        <Button disabled={parsing} onClick={() => {
          const headers = ["lead_name", "first_name", "middle_name", "last_name", "salutation", "email", "secondary_email", "phone", "mobile", "phone1", "company", "job_title", "website", "lead_status", "lead_source", "lead_owner", "lead_scale", "products", "sub_products", "industry", "gender", "lead_type", "request_type", "whatsapp", "phone_ext", "annual_revenue", "no_of_employees", "market_segment", "fax", "country", "state", "zip_code", "street", "address", "currency", "qualification_status", "qualified_by", "qualified_on"];
          const csv = headers.join(",") + "\nSample Lead,John,,Doe,-None-,john@example.com,,9876543210,,,Acme Corp,Manager,acme.com,Not Contacted,Website,Pre-Sales,Not Entered,-None-,-None-,,Male,Client,Demo,,,,1-10,,,India,UP,226001,123 Street,,INR,Unqualified,,";
          const blob = new Blob([csv], { type: "text/csv" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "leads_template.csv"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
        }} startIcon={<DownloadIcon />} variant="outlined" sx={{ textTransform: "none", borderRadius: "10px", borderColor: "#4F46E5", color: "#4F46E5", fontWeight: 700, px: 2.5, ml: "auto" }}>Download Template</Button>
        <Button onClick={handleParse} disabled={!file || parsing} variant="contained" startIcon={parsing ? <CircularProgress size={15} color="inherit" /> : <UploadFileIcon />} sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 800, px: 3, background: "linear-gradient(135deg, #4F46E5, #0284C7)", "&:hover": { background: "linear-gradient(135deg, #4338CA, #0369A1)" }, "&.Mui-disabled": { background: "#E2E8F0" } }}>{parsing ? `Uploading ${pctDone}%` : "Upload Leads"}</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function Leads() {
  const { canUseAi } = useMenuAccess();
  const hasAiAccess = canUseAi("/leads", "Leads");
  const LEAD_STATUSES = getDropdownValues("LEAD_STATUS");
  const LEAD_SOURCES = getDropdownValues("LEAD_SOURCE");
  const DEAL_STAGES = getDropdownValues("DEAL_STAGE");
  const CALL_TYPES = getDropdownValues("CALL_TYPE");
  const CALL_STATUSES = getDropdownValues("CALL_OUTCOME");
  const TASK_PRIORITIES = getDropdownValues("TASK_PRIORITY");
  const CAMPAIGN_TYPES = getDropdownValues("CAMPAIGN_TYPE");
  const CAMPAIGN_STATUSES = getDropdownValues("CAMPAIGN_STATUS");
  const COUNTRIES = getDropdownValues("COUNTRY");

  // ── Logged-in user (available throughout the component) ──────────────────
  const loggedInName = localStorage.getItem("fullname") || localStorage.getItem("shortName") || "Admin";

  // ── FIX 1: "leadscore" → "lead-scoring" ──────────────────────────────────
  const { navigate } = useNavigation();
  const location = useLocation();

  const { currencies } = useCurrencyList();
  const baseCurrency = currencies.find(c => c.isBase)?.code || "INR";

  const [leads, setLeads] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [productList, setProductList] = useState(["-None-"]);
  const [owners, setOwners] = useState(() => {
    try { const stored = localStorage.getItem("crm_owners"); const base = stored ? JSON.parse(stored) : []; const ln = localStorage.getItem("fullname") || localStorage.getItem("shortName") || ""; return ln && !base.includes(ln) ? [ln, ...base] : base.length ? base : (ln ? [ln] : []); } catch { const ln = localStorage.getItem("fullname") || localStorage.getItem("shortName") || ""; return ln ? [ln] : []; }
  });
  const [form, setForm] = useState(() => makeEmptyForm());
  const [view, setView] = useState("list");
  const [editMode, setEditMode] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [bulkQueue, setBulkQueue] = useState([]);
  const [bulkQueueIndex, setBulkQueueIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [leadCollabWs, setLeadCollabWs] = useState(null);
  const [togglingCollab, setTogglingCollab] = useState(false);
  const togglingCollabRef = useRef(false);
  const [convertedProject, setConvertedProject] = useState(null);
  const [orgUsers, setOrgUsers] = useState([]);

  const fetchRealOrgUsers = useCallback(async () => {
    try {
      const accountId = localStorage.getItem("accountId") || "";
      const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
      let list = [];
      try {
        const endpoint = (isSuperAdmin || !accountId)
          ? `/api/manage-users/my-org?_t=${Date.now()}`
          : `/api/manage-users/${accountId}?_t=${Date.now()}`;
        const res = await api.get(endpoint);
        list = Array.isArray(res.data) ? res.data : (res.data?.users || res.data?.content || []);
      } catch {}

      if (!list || list.length === 0) {
        try {
          const res2 = await api.get("/api/manage-users");
          list = Array.isArray(res2.data) ? res2.data : (res2.data?.users || res2.data?.content || []);
        } catch {}
      }

      if (!list || list.length === 0) {
        try {
          const res3 = await api.get("/api/users");
          list = Array.isArray(res3.data) ? res3.data : (res3.data?.users || res3.data?.content || []);
        } catch {}
      }

      if (list && list.length > 0) {
        const names = list.map(u => {
          if (!u) return null;
          if (typeof u === "string") return u.trim();
          const first = u.firstName || u.first_name || "";
          const last = u.lastName || u.last_name || "";
          const full = (first + " " + last).trim();
          return full || u.fullName || u.fullname || u.name || u.username || u.email || null;
        }).filter(Boolean);

        if (names.length > 0) {
          setOrgUsers(Array.from(new Set(names)));
        }
      }
    } catch (err) {
      console.warn("Could not load real users for project manager dropdown", err);
    }
  }, []);

  useEffect(() => {
    fetchRealOrgUsers();
  }, [fetchRealOrgUsers]);

  const loadConvertedProject = useCallback(async (leadId) => {
    if (!leadId) {
      setConvertedProject(null);
      return;
    }
    try {
      const res = await pmManufacturingApi.getAllProjects();
      const list = res.data || [];
      const found = list.find(p => Number(p.leadId) === Number(leadId) || p.leadNumber === `LEAD-${leadId}`);
      setConvertedProject(found || null);
    } catch (err) {
      console.warn("Could not load converted project for lead", err);
      setConvertedProject(null);
    }
  }, []);

  useEffect(() => {
    if (selected?.id) {
      leadCollaborationApi.getWorkspaceByLeadId(selected.id)
        .then(ws => setLeadCollabWs(ws))
        .catch(err => {
          console.error("Failed to fetch lead collab status", err);
        });
      loadConvertedProject(selected.id);
    } else {
      setLeadCollabWs(null);
      setConvertedProject(null);
    }
  }, [selected?.id, loadConvertedProject]);

  const handleToggleCollab = async (e) => {
    if (e) {
      if (e.stopPropagation) e.stopPropagation();
      if (e.preventDefault) e.preventDefault();
    }
    if (togglingCollabRef.current || togglingCollab || !selected?.id) return;
    try {
      togglingCollabRef.current = true;
      setTogglingCollab(true);
      const updated = await leadCollaborationApi.toggleLeadCollaboration(selected.id, {
        leadTitle: selected.lead_name || selected.company || `Lead #${selected.id}`,
        customerName: [selected.salutation, selected.first_name, selected.last_name].filter(Boolean).join(" ") || selected.lead_name || "Customer",
        companyName: selected.company || "Enterprise Client",
        accountManagerName: selected.lead_owner || "Sales Rep",
        accountManagerEmail: selected.email || "",
        accountManagerPhone: selected.mobile || selected.phone || ""
      });
      setLeadCollabWs(updated);
      setNotify({
        open: true,
        msg: updated.status === "Active" ? "Customer Collaboration Enabled for this lead!" : "Customer Collaboration Disabled for this lead.",
        type: "success"
      });
    } catch (err) {
      console.error("Failed to toggle collaboration", err);
      setNotify({
        open: true,
        msg: "Failed to update collaboration status: " + (err.response?.data?.message || err.message),
        type: "error"
      });
    } finally {
      togglingCollabRef.current = false;
      setTogglingCollab(false);
    }
  };
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState(1);
  const [viewMode, setViewMode] = useState("table");
  const [detailTab, setDetailTab] = useState("overview");
  const [savedOpen, setSavedOpen] = useState(true);
  const [sysOpen, setSysOpen] = useState(true);
  const [selRows, setSelRows] = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [showBulkSummarizer, setShowBulkSummarizer] = useState(false);
  const [sysFilters, setSysFilters] = useState({});
  const [savedFilters, setSavedFilters] = useState([]);
  const [savedFiltersLoading, setSavedFiltersLoading] = useState(false);
  const [activeSavedFilter, setActiveSavedFilter] = useState(null);
  const [advancedFilterActive, setAdvancedFilterActive] = useState(false);
  const [advancedFilterResults, setAdvancedFilterResults] = useState([]);
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });
  const [page, setPage] = useState(1);
  const [converting, setConverting] = useState(false);
  const [converted, setConverted] = useState(false);
  const [convResult, setConvResult] = useState(null);
  const [convertDeal, setConvertDeal] = useState({ create_deal: true, amount: "", deal_name: "", closing_date: "", pipeline: "Key Account", product_line: "", business_unit: "", currency: "INR", exchange_rate: 1, currency_source: "DEFAULT", contact_name: "", contact_email: "", contact_phone: "", whatsapp: "", designation: "", company_name: "", address_street1: "", address_street2: "", address_city: "", address_state: "", address_country: "", address_pincode: "", description: "", lead_scale: "Not Entered", probability: "20" });
  const [convertingContact, setConvertingContact] = useState(false);
  const [convertedContact, setConvertedContact] = useState(false);
  const [convContactResult, setConvContactResult] = useState(null);
  const [convertContact, setConvertContact] = useState({ first_name: "", last_name: "", email: "", phone: "", mobile: "", company_name: "", title: "", contact_owner: "" });
  const [convertProjectModalOpen, setConvertProjectModalOpen] = useState(false);
  const [convertingProject, setConvertingProject] = useState(false);
  const [convertProjectData, setConvertProjectData] = useState({
    projectName: "",
    priority: "HIGH",
    notes: "",
  });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, leadId: null });
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [noteColor, setNoteColor] = useState("#FEF9C3");
  const NOTE_COLORS = ["#FEF9C3", "#DCFCE7", "#DBEAFE", "#FCE7F3", "#EDE9FE", "#FED7AA"];
  const NOTE_TEXT_COLORS = ["#854D0E", "#166534", "#1E40AF", "#9D174D", "#5B21B6", "#9A3412"];
  const [activities, setActivities] = useState([]);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [actDetailItem, setActDetailItem] = useState(null);
  const [actDetailOpen, setActDetailOpen] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [attachUploading, setAttachUploading] = useState(false);
  const [products, setProducts] = useState([]);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [bantData, setBantData] = useState({});
  const [bantDialogKey, setBantDialogKey] = useState(null);
  const [stateOptions, setStateOptions] = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);

  // ── Geography master hook — cascading selects for the full hierarchy ──────
  const geo = useGeography();
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [leadScoringOpen, setLeadScoringOpen] = useState(false);

  // ── Send Email compose modal ─────────────────────────────────────────────
  const [emailModal, setEmailModal] = useState(false);

  // ── Approve Lead ─────────────────────────────────────────────────────────
  const [approveConfirmOpen, setApproveConfirmOpen] = useState(false);
  const [approveLoading, setApproveLoading] = useState(false);

  // ── Project Management Template State ─────────────────────────────────────
  const [leadPmEligibility, setLeadPmEligibility] = useState(null);
  const [leadPmAttachment, setLeadPmAttachment] = useState(null);
  const [attachTemplateModalOpen, setAttachTemplateModalOpen] = useState(false);
  const [previewTemplateModalData, setPreviewTemplateModalData] = useState(null);

  const loadPmAttachment = useCallback(async (leadId) => {
    if (!leadId) {
      setLeadPmEligibility(null);
      setLeadPmAttachment(null);
      return;
    }
    try {
      const [eligRes, attRes] = await Promise.allSettled([
        pmLeadApi.checkLeadEligibility(leadId),
        pmLeadApi.getLeadAttachment(leadId),
      ]);
      if (eligRes.status === "fulfilled") {
        setLeadPmEligibility(eligRes.value);
      } else {
        setLeadPmEligibility(null);
      }
      if (attRes.status === "fulfilled") {
        setLeadPmAttachment(attRes.value);
      } else {
        setLeadPmAttachment(null);
      }
    } catch (e) {
      console.warn("Could not load PM eligibility/attachment for lead", leadId, e);
    }
  }, []);

  const handleViewAttachedTemplate = async () => {
    if (!leadPmAttachment?.attachment?.templateId) return;
    try {
      const res = await api.get(`/api/pm/templates/${leadPmAttachment.attachment.templateId}`);
      setPreviewTemplateModalData(res.data);
    } catch (err) {
      show("Could not load template details for preview.", "error");
    }
  };

  const handlePmTemplateAttached = (att) => {
    setLeadPmAttachment({ attached: true, attachment: att });
    show("Project Management Template attached successfully!", "success");
    if (selected?.id) {
      loadTimeline(selected.id);
      loadPmAttachment(selected.id);
    }
  };

  const getStorageUserList = () => {
    const list = new Set();
    const currentName = localStorage.getItem("fullname") || localStorage.getItem("fullName") || localStorage.getItem("shortName") || localStorage.getItem("username");
    if (currentName) list.add(currentName);

    if (Array.isArray(orgUsers) && orgUsers.length > 0) {
      orgUsers.forEach(u => u && list.add(u));
    }

    try {
      const stored = localStorage.getItem("crm_owners");
      if (stored) {
        JSON.parse(stored).forEach(u => u && list.add(u));
      }
    } catch {}

    try {
      const storedUsers = localStorage.getItem("users") || localStorage.getItem("all_users");
      if (storedUsers) {
        const parsed = JSON.parse(storedUsers);
        if (Array.isArray(parsed)) {
          parsed.forEach(u => {
            const name = typeof u === "string" ? u : (u.fullName || u.fullname || u.name || u.username);
            if (name) list.add(name);
          });
        }
      }
    } catch {}

    if (Array.isArray(owners)) {
      owners.forEach(o => o && list.add(o));
    }

    const finalArr = Array.from(list).filter(Boolean);
    if (finalArr.length === 0) {
      return [currentName || "Admin"];
    }
    return finalArr;
  };

  const handleOpenConvertProjectModal = () => {
    if (!selected?.id) return;
    fetchRealOrgUsers();
    const currentLoggedInUser = localStorage.getItem("fullname") || localStorage.getItem("fullName") || localStorage.getItem("shortName") || localStorage.getItem("username") || "";
    const defaultPm = currentLoggedInUser || (orgUsers.length > 0 ? orgUsers[0] : "Admin");
    setConvertProjectData({
      projectName: selected.company
        ? `${selected.company} - Project Execution`
        : (selected.lead_name ? `${selected.lead_name} - Manufacturing Project` : `Lead #${selected.id} Project`),
      projectManagerName: defaultPm,
      priority: "HIGH",
      notes: `Initialized from Lead #${selected.id} (${selected.lead_name || selected.company || "Pre-Sales Lead"}) with attached Pre-Sales Blueprint.`,
    });
    setConvertProjectModalOpen(true);
  };

  const handleExecuteConvertToProject = async () => {
    if (!selected?.id) return;
    setConvertingProject(true);
    const currentLoggedInUser = localStorage.getItem("fullname") || localStorage.getItem("fullName") || localStorage.getItem("shortName") || localStorage.getItem("username") || "Admin";
    try {
      const res = await pmManufacturingApi.convertFromLead(selected.id, {
        projectName: convertProjectData.projectName || (selected.company ? `${selected.company} - Project Execution` : `Lead #${selected.id} Project`),
        projectManagerName: convertProjectData.projectManagerName || currentLoggedInUser,
        priority: convertProjectData.priority || "HIGH",
        notes: convertProjectData.notes,
        executionTemplateId: leadPmAttachment?.attachment?.templateId || null,
      });
      setConvertProjectModalOpen(false);
      setConvertedProject(res.data);
      show(`Successfully converted to Project ${res.data.projectNumber || `#${res.data.id}`}!`, "success");
      navigate(`/project-manufacturing/workspace/${res.data.id}`);
    } catch (err) {
      show(err.response?.data?.message || err.message || "Failed to convert Lead to Project Workspace", "error");
    } finally {
      setConvertingProject(false);
    }
  };

  const openEmailModal = (lead) => {
    setSelected(lead);
    setEmailModal(true);
  };
  const handleEmailSent = () => {
    show("Email sent successfully!", "success");
    if (selected?.id) loadTimeline(selected.id);
  };

  // ── Approve Lead handler ──────────────────────────────────────────────────
  const handleApproveLead = async () => {
    if (!selected?.id) return;
    setApproveLoading(true);
    try {
      const res = await api.patch(`/Leads/${selected.id}/approve`, {
        approvedBy: loggedInName || "Admin",
      });
      const data = res.data;
      if (data?.success) {
        setSelected(prev => ({
          ...prev,
          qualification_status: "Approved",
          qualified_by: data.qualified_by,
          qualified_on: data.qualified_on,
        }));
        setLeads(prev =>
          prev.map(l =>
            l.id === selected.id ? { ...l, qualification_status: "Approved" } : l
          )
        );
        show("Lead approved successfully!", "success");
        if (selected.id) loadTimeline(selected.id);
      } else {
        show(data?.error || "Approval failed.", "error");
      }
    } catch (err) {
      show("Approval failed: " + (err?.message || "Network error"), "error");
    } finally {
      setApproveLoading(false);
      setApproveConfirmOpen(false);
    }
  };

  const ROWS = 50;
  const show = (msg, type = "success") => setNotify({ open: true, msg, type });
  const TABS = ["All Locked Leads", "All Leads", "Converted Leads", "Junk Leads", "Leads in Review"];

  const addOwner = (name) => {
    setOwners(prev => {
      if (prev.includes(name)) return prev;
      const next = [...prev, name];
      try { localStorage.setItem("crm_owners", JSON.stringify(next)); } catch { }
      return next;
    });
  };

  const loadLeadDetail = useCallback(async (leadId) => {
    setDetailLoading(true);
    try {
      const [notesRes, tasksRes, callsRes, meetingsRes, productsRes, campaignsRes, bantRes] = await Promise.allSettled([
        api.get(`/Leads/${leadId}/notes`), api.get(`/Tasks/by-lead/${leadId}`),
        api.get(`/Calls/by-lead/${leadId}`), api.get(`/Meetings/by-lead/${leadId}`),
        api.get(`/Leads/${leadId}/products`), api.get(`/Campaign/by-lead/${leadId}`),
        api.get(`/Leads/${leadId}/bant`),
      ]);
      setNotes(notesRes.status === "fulfilled" ? notesRes.value.data : []);
      const tasks = tasksRes.status === "fulfilled" ? tasksRes.value.data.map(t => ({ ...t, _type: "task" })) : [];
      const calls = callsRes.status === "fulfilled" ? callsRes.value.data.map(c => ({ ...c, _type: "call" })) : [];
      const meetings = meetingsRes.status === "fulfilled" ? meetingsRes.value.data.map(m => ({ ...m, _type: "meeting" })) : [];
      setActivities([...tasks, ...calls, ...meetings].sort((a, b) => b.id - a.id));
      setProducts(productsRes.status === "fulfilled" ? productsRes.value.data : []);
      setCampaigns(campaignsRes.status === "fulfilled" ? campaignsRes.value.data : []);
      if (bantRes.status === "fulfilled") {
        const bMap = {}; (bantRes.value.data || []).forEach(b => { bMap[b.bantKey || b.bant_key] = b; }); setBantData(bMap);
      } else { setBantData({}); }
    } catch (e) { console.error("loadLeadDetail error", e); }
    finally { setDetailLoading(false); }
  }, []);

  const loadTimeline = useCallback(async (leadId) => {
    setTimelineLoading(true);
    try { const res = await api.get(`/Leads/${leadId}/timeline`); const events = Array.isArray(res.data) ? res.data : []; setTimelineEvents([...events].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))); }
    catch { setTimelineEvents([]); }
    finally { setTimelineLoading(false); }
  }, []);

  useEffect(() => { load(); loadProducts(); loadSavedFilters(); }, []);

  // Auto-open a specific lead when navigated here from Calendar (or elsewhere) with openLeadId
  useEffect(() => {
    const openLeadId = location.state?.openLeadId;
    if (!openLeadId) return;
    // Wait until leads are loaded, then find and open the matching lead
    const tryOpen = (leadList) => {
      const found = leadList.find(l => l.id === openLeadId || l.id === Number(openLeadId));
      if (found) {
        doDetail(found);
        // Clear the state so refreshing doesn't re-open
        window.history.replaceState({}, "");
      }
    };
    if (leads.length > 0) {
      tryOpen(leads);
    } else {
      // leads not loaded yet — fetch and open
      api.get("/Leads").then(r => {
        const sorted = [...(r.data || [])].sort((a, b) => (b.id || 0) - (a.id || 0));
        setLeads(sorted); setFiltered(sorted);
        tryOpen(sorted);
      }).catch(() => {});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state?.openLeadId]);

  const load = async () => {
    try {
      const r = await api.get("/Leads");
      // Sort newest first (highest id first)
      const sorted = [...(r.data || [])].sort((a, b) => (b.id || 0) - (a.id || 0));
      setLeads(sorted); setFiltered(sorted);
      const savedLeadId = sessionStorage.getItem("last_selected_lead_id");
      if (savedLeadId) {
        const found = sorted.find(l => String(l.id) === String(savedLeadId));
        if (found) {
          doDetail(found);
        }
      }
    }
    catch { setLeads([]); setFiltered([]); }
  };

  const loadSavedFilters = async () => {
    setSavedFiltersLoading(true);
    try {
      const r = await api.get("/Leads/saved-filters");
      if (Array.isArray(r.data) && r.data.length > 0) { setSavedFilters(r.data); localStorage.setItem("crm_saved_filters", JSON.stringify(r.data)); } else { throw new Error("empty"); }
    } catch {
      try { const stored = localStorage.getItem("crm_saved_filters"); if (stored) { setSavedFilters(JSON.parse(stored)); return; } } catch { }
      setSavedFilters([]);
    } finally { setSavedFiltersLoading(false); }
  };

  const loadProducts = async () => {
    try { const r = await api.get("/Product"); const names = ["-None-", ...(r.data || []).map(p => p.product_name || p.productName).filter(Boolean)]; setProductList(names); }
    catch { setProductList(["-None-"]); }
  };

  // Apply a saved filter from the sidebar (runs server-side filter via criteria JSON)
  const applySavedFilterFromSidebar = async (sf) => {
    if (!sf) { setActiveSavedFilter(null); setAdvancedFilterActive(false); setAdvancedFilterResults([]); return; }
    setActiveSavedFilter(sf);
    // If filter has criteria JSON (from ZohoFilter save), run it server-side
    if (sf.criteria && typeof sf.criteria === "string") {
      try {
        const criteria = JSON.parse(sf.criteria);
        const r = await api.post("/Leads/filter", criteria);
        setAdvancedFilterResults(r.data);
        setAdvancedFilterActive(true);
        setSysFilters({});
      } catch (e) {
        // fallback: just set the filter
      }
    }
  };

  useEffect(() => {
    let result = advancedFilterActive ? [...advancedFilterResults] : [...leads];
    if (!advancedFilterActive) {
      if (tab === 0) result = result.filter(l => l.status === "Locked" || !!l.locked);
      else if (tab === 2) result = result.filter(l => l.status === "Converted");
      else if (tab === 3) result = result.filter(l => l.status === "Junk" || l.status === "junk");
      else if (tab === 4) result = result.filter(l => l.status === "In Review" || l.status === "in_review");
      if (activeSavedFilter) {
        const f = activeSavedFilter;
        // Simple preset filters (auto-generated fallbacks)
        if (f.filter_type === "status" && f.filter_value) result = result.filter(l => l.status === f.filter_value);
        else if (f.filter_type === "owner" && f.filter_value) result = result.filter(l => l.lead_owner === f.filter_value);
        // API saved filter with criteria JSON — use advancedFilterResults if active
        else if (f.criteria && typeof f.criteria === "string") { /* handled by applySavedFilterFromSidebar */ }
        else if (f.criteria && Array.isArray(f.criteria)) f.criteria.forEach(c => { if (c.field && c.value) result = result.filter(l => l[c.field] === c.value); });
      }
      const activeSys = Object.entries(sysFilters).filter(([, v]) => v).map(([k]) => k);
      if (activeSys.length > 0) result = result.filter(l => activeSys.some(key => SYS_FILTER_CONFIG[key]?.(l)));
    }
    const q = search.trim().toLowerCase();
    if (q) result = result.filter(l => [l.lead_name, l.email, l.company, l.lead_owner, l.status, l.phone].some(v => v?.toLowerCase().includes(q)));
    setFiltered(result); setPage(1);
  }, [search, leads, tab, sysFilters, activeSavedFilter, advancedFilterActive, advancedFilterResults]);

  const handleCountryChange = async (newVal) => {
    const countryVal = newVal?.value || newVal?.label || (typeof newVal === "string" ? newVal : "");
    setForm(p => ({ ...p, country: countryVal, state: "" }));
    if (!countryVal) { setStateOptions([]); return; }
    setStatesLoading(false);
    const states = getStatesByCountry(newVal || countryVal);
    setStateOptions(states.map(s => ({ label: s, value: s, code: s.toLowerCase().replace(/\s+/g, "_") })));
  };

  const save = async () => {
    if (!form.lead_name?.trim()) { show("Lead Name is required", "error"); return; }
    if (form.email && form.email.trim()) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { show("Please enter a valid email address", "error"); return; } }
    if (form.secondary_email && form.secondary_email.trim()) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.secondary_email.trim())) { show("Please enter a valid secondary email address", "error"); return; } }
    if (form.mobile && form.mobile.trim()) { if (!/^\d{10}$/.test(form.mobile.replace(/\s+/g, ""))) { show("Mobile number must be exactly 10 digits", "error"); return; } }
    if (form.phone && form.phone.trim()) { if (!/^\d{7,15}$/.test(form.phone.replace(/[\s\-+()\u00A0]/g, ""))) { show("Phone number must be 7–15 digits", "error"); return; } }

    const geoPayload = geo.buildGeoPayload("geo");
    const payload = { ...form, ...geoPayload };

    // ── Extract extension fields (ext_ prefix wale) ──
    const extData = {};
    Object.keys(form).forEach(k => {
      if (k.startsWith("ext_")) extData[k] = form[k];
    });

    try {
      let savedId = form.id;
      if (editMode) {
        await api.put(`/Leads/${form.id}`, payload);
      } else {
        const r = await api.post("/Leads", payload);
        savedId = r.data?.id;
      }
      if (savedId && Object.keys(extData).length > 0) {
        try {
          await api.post("/extension/data/save", {
            moduleName: "LEADS",
            recordId: savedId,
            fieldValues: extData,
          });
        } catch (e) {
          console.error("Extension data save failed:", e);
        }
      }

      show(editMode ? "Lead updated successfully!" : "Lead created successfully!");
      if (!editMode && bulkQueue.length > 0) {
        const nextIndex = bulkQueueIndex + 1;
        if (nextIndex < bulkQueue.length) { setBulkQueueIndex(nextIndex); setForm({ ...makeEmptyForm(), ...bulkQueue[nextIndex] }); geo.reset(); setEditMode(false); load(); return; }
        else { setBulkQueue([]); setBulkQueueIndex(0); show(`All ${bulkQueue.length} leads saved!`, "success"); setView("list"); load(); return; }
      }
      geo.reset();
      setView("list"); load();
    } catch { show("Error saving lead", "error"); }
  };

  const doEdit = l => {
    setEditMode(true);
    setForm({ ...EMPTY, ...l });
    // Restore geography hierarchy selectors from saved IDs
    geo.seed({
      country: l.geo_country_id,
      state: l.geo_state_id,
      district: l.geo_district_id,
      city: l.geo_city_id,
    });
    setView("create");
  };
  const doAdd = () => { setEditMode(false); setForm(makeEmptyForm()); geo.reset(); setView("create"); };
  const loadAttachments = async (leadId) => {
    try { const r = await api.get(`/Leads/${leadId}/attachments`); setAttachments(r.data || []); }
    catch { setAttachments([]); }
  };
  const doDetail = l => {
    setSelected(l);
    setDetailTab("overview");
    setView("detail");
    sessionStorage.setItem("last_selected_lead_id", String(l.id));
    loadLeadDetail(l.id);
    loadAttachments(l.id);
    loadTimeline(l.id);
    loadPmAttachment(l.id);
    loadConvertedProject(l.id);
    leadCollaborationApi.getWorkspaceByLeadId(l.id)
      .then(ws => setLeadCollabWs(ws))
      .catch(err => console.error("Failed to fetch lead collab status", err));
  };
  const doConvert = l => {
    setSelected(l);
    // Auto deal name: LeadName_CompanyName
    const autoName = [l.lead_name, l.company].filter(Boolean).join("_");
    setConvertDeal(p => ({
      ...p,
      deal_name: autoName || l.lead_name || "",
      currency: l.currency || "INR",
      exchange_rate: l.exchange_rate || 1,
      currency_source: "LEAD",
      // Pre-fill products & BU from lead
      product_line: l.products || "",
      business_unit: l.business_unit || "",
      // ── Contact info from lead (auto-filled, user can edit) ──
      contact_name: [l.first_name, l.last_name].filter(Boolean).join(" ") || l.lead_name || "",
      contact_email: l.email || "",
      contact_phone: l.phone || l.mobile || "",
      whatsapp: l.whatsapp || l.mobile || "",
      designation: l.job_title || "",
      company_name: l.company || "",
      // ── Address from lead ──
      address_street1: l.street || "",
      address_street2: "",
      address_city: l.address || l.geo_city_name || "",
      address_state: l.state || l.geo_state_name || "",
      address_country: l.country || l.geo_country_name || "",
      address_pincode: l.zip_code || "",
      // ── Description from lead ──
      description: l.description_ || "",
      // ── Lead scale carry-over ──
      lead_scale: l.lead_scale || "Not Entered",
      // ── Probability default 20% ──
      probability: "20",
    }));
    setConverted(false); setConvResult(null); setConverting(false); setView("convert");
  };
  const doConvertContact = l => {
    setSelected(l);
    setConvertContact({
      first_name: l.first_name || "",
      last_name: l.last_name || "",
      email: l.email || "",
      phone: l.phone || "",
      mobile: l.mobile || "",
      company_name: l.company || "",
      title: l.job_title || "",
      contact_owner: l.lead_owner || "",
    });
    setConvertedContact(false); setConvContactResult(null); setConvertingContact(false); setView("convertContact");
  };
  const doDel = (id) => setDeleteConfirm({ open: true, leadId: id });
  const confirmDelete = async () => {
    const id = deleteConfirm.leadId;
    setDeleteConfirm({ open: false, leadId: null });
    try { await api.delete(`/Leads/${id}`); show("Lead deleted", "warning"); load(); }
    catch { show("Delete failed", "error"); }
  };

  const handleDetailTabChange = (t) => { setDetailTab(t); if (t === "timeline" && selected) loadTimeline(selected.id); };
  const addNote = async () => {
    if (!noteText.trim() || !selected) return;
    try { const res = await api.post(`/Leads/${selected.id}/notes`, { text: noteText, color: noteColor }); setNotes(prev => [res.data, ...prev]); setNoteText(""); show("Note saved!", "success"); if (detailTab === "timeline") loadTimeline(selected.id); }
    catch { show("Failed to save note", "error"); }
  };
  const removeNote = async (noteId) => {
    try { await api.delete(`/Leads/${selected.id}/notes/${noteId}`); setNotes(prev => prev.filter(n => n.id !== noteId)); if (detailTab === "timeline") loadTimeline(selected.id); }
    catch { show("Failed to delete note", "error"); }
  };

  const addActivity = async (formData, type) => {
    try {
      let res;
      if (type === "task") {
        res = await api.post("/Tasks", { subject: formData.subject, due_date: formData.due_date, priority: formData.priority, task_owner: formData.owner, status: formData.status, description: formData.description, lead_id: selected.id });
        setActivities(prev => [{ ...res.data, _type: "task" }, ...prev]);
        try { await api.post(`/Leads/${selected.id}/timeline-event`, { event_type: "task_added", description: `Task "${formData.subject}" was added.`, performed_by: formData.owner }); } catch { }
      } else if (type === "call") {
        res = await api.post("/Calls", { subject: formData.subject, call_type: formData.call_type, status: formData.status, call_date: formData.start_time, notes: formData.agenda, contact_name: selected.lead_name, call_owner: formData.owner, lead_id: selected.id });
        setActivities(prev => [{ ...res.data, _type: "call" }, ...prev]);
        try { await api.post(`/Leads/${selected.id}/timeline-event`, { event_type: "call_added", description: `Call "${formData.subject}" was logged.`, performed_by: formData.owner }); } catch { }
      } else if (type === "meeting") {
        res = await api.post("/Meetings", { title: formData.title, meeting_type: formData.meeting_type, meeting_date: formData.start_time, location: formData.location, notes: formData.agenda, contact: selected.lead_name, presales: formData.owner, lead_id: selected.id });
        setActivities(prev => [{ ...res.data, _type: "meeting" }, ...prev]);
        try { await api.post(`/Leads/${selected.id}/timeline-event`, { event_type: "meeting_added", description: `Meeting "${formData.title}" was scheduled.`, performed_by: formData.owner }); } catch { }
      }
      show(`${type.charAt(0).toUpperCase() + type.slice(1)} saved!`, "success");
      if (detailTab === "timeline") loadTimeline(selected.id);
    } catch { show(`Failed to save ${type}`, "error"); }
  };

  const removeActivity = async (act) => {
    const endpoint = act._type === "task" ? "/Tasks" : act._type === "call" ? "/Calls" : "/Meetings";
    try {
      await api.delete(`${endpoint}/${act.id}`);
      setActivities(prev => prev.filter(a => a.id !== act.id || a._type !== act._type));
      const label = act.subject || act.title || "";
      try { await api.post(`/Leads/${selected.id}/timeline-event`, { event_type: `${act._type}_removed`, description: `${act._type.charAt(0).toUpperCase() + act._type.slice(1)} "${label}" was removed.`, performed_by: act.task_owner || act.call_owner || act.presales || selected.lead_owner }); } catch { }
      if (detailTab === "timeline") loadTimeline(selected.id);
    }
    catch { show("Failed to delete activity", "error"); }
  };

  const addProduct = async (formData) => {
    try { const res = await api.post(`/Leads/${selected.id}/products`, { ...formData, lead_id: selected.id }); setProducts(prev => [...prev, res.data]); show("Product added!", "success"); if (detailTab === "timeline") loadTimeline(selected.id); }
    catch { show("Failed to add product", "error"); }
  };
  const removeProduct = async (productId) => {
    try { await api.delete(`/Leads/${selected.id}/products/${productId}`); setProducts(prev => prev.filter(p => p.id !== productId)); if (detailTab === "timeline") loadTimeline(selected.id); }
    catch { show("Failed to delete product", "error"); }
  };

  const addCampaign = async (formData) => {
    try {
      const res = await api.post("/Campaign", { ...formData, lead_id: selected.id }); setCampaigns(prev => [...prev, res.data]); show("Campaign linked!", "success");
      try { await api.post(`/Leads/${selected.id}/timeline-event`, { event_type: "campaign_linked", description: `Campaign "${formData.campaign_name}" was linked.`, performed_by: selected.lead_owner }); } catch { }
      if (detailTab === "timeline") loadTimeline(selected.id);
    } catch { show("Failed to link campaign", "error"); }
  };
  const removeCampaign = async (campaignId) => {
    const camp = campaigns.find(c => c.id === campaignId);
    try {
      await api.delete(`/Campaign/${campaignId}`);
      setCampaigns(prev => prev.filter(c => c.id !== campaignId));
      try { await api.post(`/Leads/${selected.id}/timeline-event`, { event_type: "campaign_removed", description: `Campaign "${camp?.campaign_name || ""}" was unlinked.`, performed_by: selected.lead_owner }); } catch { }
      if (detailTab === "timeline") loadTimeline(selected.id);
    }
    catch { show("Failed to remove campaign", "error"); }
  };

  const saveBant = async (key, data) => {
    try { const res = await api.post(`/Leads/${selected.id}/bant/${key}`, data); setBantData(prev => ({ ...prev, [key]: res.data })); show("BANT updated!", "success"); if (detailTab === "timeline") loadTimeline(selected.id); }
    catch { show("Failed to save BANT", "error"); }
  };

  const getBantSummary = (key) => {
    const data = bantData[key]; if (!data) return "Not Set";
    const primary = { budget: "budget_range", authority: "authority_level", need: "need_urgency", timeline: "purchase_timeline" };
    const val = data[primary[key]]; return val && val !== "Not Set" ? val : "Not Set";
  };

  const handleFileAttach = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => { const reader = new FileReader(); reader.onload = (ev) => { setAttachments(prev => [{ id: Date.now() + Math.random(), name: file.name, size: file.size, type: file.type, url: ev.target.result, time: new Date().toLocaleString() }, ...prev]); }; reader.readAsDataURL(file); });
    e.target.value = "";
  };
  const removeAttachment = (id) => setAttachments(prev => prev.filter(a => a.id !== id));

  const paginated = useMemo(() => filtered.slice((page - 1) * ROWS, page * ROWS), [filtered, page]);
  const allSel = paginated.length > 0 && paginated.every(r => selRows.includes(r.id));
  const toggleAll = () => allSel ? setSelRows([]) : setSelRows(paginated.map(r => r.id));

  /* ══════════════════════════════════════════════════════
     CREATE / EDIT VIEW  →  delegated to LeadsForm
  ══════════════════════════════════════════════════════ */
  if (view === "create") {
    return (
      <LeadsForm
        form={form}
        setForm={setForm}
        editMode={editMode}
        bulkQueue={bulkQueue}
        bulkQueueIndex={bulkQueueIndex}
        setBulkQueueIndex={setBulkQueueIndex}
        setBulkQueue={setBulkQueue}
        productList={productList}
        owners={owners}
        onSave={save}
        onCancel={() => setView("list")}
        onAddOwner={addOwner}
        geo={geo}
        // shared UI components
        OwnerDropdown={OwnerDropdown}
        DeleteConfirmDialog={DeleteConfirmDialog}
        Snack={Snack}
        deleteConfirm={deleteConfirm}
        setDeleteConfirm={setDeleteConfirm}
        confirmDelete={confirmDelete}
        notify={notify}
        setNotify={setNotify}
      />
    );
  }

  /* ══════════════════════════════════════════════════════
     CONVERT VIEW
  ══════════════════════════════════════════════════════ */
  if (view === "convert" && selected) {
    const doConvertSubmit = async () => {
      setConverting(true);
      try { const res = await api.post(`/Leads/${selected.id}/convert`, convertDeal); setConvResult(res.data); setConverted(true); show("Lead converted successfully!", "success"); load(); }
      catch (e) { show(e?.response?.data?.message || "Conversion failed", "error"); }
      finally { setConverting(false); }
    };

    if (converted && convResult) {
      return (
        <Box sx={{ background: C.bg, minHeight: "calc(100vh - 64px)", fontFamily: "Google Sans, Roboto, sans-serif", display: "flex", flexDirection: "column" }}>
          <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>✅ Conversion Successful</Typography>
            <Button onClick={() => setView("list")} sx={{ color: "rgba(255,255,255,.85)", textTransform: "none", border: "1px solid rgba(255,255,255,.4)", borderRadius: "8px", fontSize: "13px" }}>← Back to Leads</Button>
          </Box>
          <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: 4 }}>
            <Box sx={{ maxWidth: 680, width: "100%" }}>
              <Box sx={{ background: "linear-gradient(135deg,#ECFDF5,#D1FAE5)", border: "2px solid #6EE7B7", borderRadius: "16px", p: 4, textAlign: "center", mb: 3 }}>
                <Typography sx={{ fontSize: 56, mb: 1 }}>🎉</Typography>
                <Typography sx={{ fontSize: "22px", fontWeight: 800, color: "#065F46", mb: 0.5 }}>Lead Successfully Converted!</Typography>
                <Typography sx={{ fontSize: "14px", color: "#047857" }}><strong>{selected.lead_name}</strong> has been converted.</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
                <Button variant="contained" onClick={() => setView("list")} sx={{ background: "linear-gradient(135deg,#059669,#065F46)", textTransform: "none", borderRadius: "10px", px: 4, fontSize: "14px", fontWeight: 700 }}>← Back to Leads</Button>
                <Button variant="outlined" onClick={() => navigate("deals")} sx={{ borderColor: "#059669", color: "#059669", textTransform: "none", borderRadius: "10px", px: 4, fontSize: "14px", fontWeight: 700 }}>View Deals →</Button>
              </Box>
            </Box>
          </Box>
          <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
        </Box>
      );
    }

    return (
      <Box sx={{ background: C.bg, minHeight: "calc(100vh - 64px)", fontFamily: "Google Sans, Roboto, sans-serif", animation: "fadeSlideIn .3s ease" }}>
        <Box sx={{ background: "linear-gradient(135deg,#1565C0,#1A73E8,#42A5F5)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: "rgba(255,255,255,.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🔄</Box>
            <Box>
              <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>Convert Lead to Deal</Typography>
              <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)" }}>{selected.lead_name}{selected.company ? ` — ${selected.company}` : ""}</Typography>
            </Box>
          </Box>
          <Button onClick={() => setView(selected ? "detail" : "list")} sx={{ color: "rgba(255,255,255,.85)", textTransform: "none", border: "1px solid rgba(255,255,255,.4)", borderRadius: "8px", fontSize: "13px" }}>← Cancel</Button>
        </Box>
        <Box sx={{ px: 4, py: 3, maxWidth: 960, mx: "auto" }}>
          <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
            <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#FFF7ED,#FED7AA)", borderBottom: "1px solid #FCD9AC", display: "flex", alignItems: "center", gap: 2 }}>
              <Checkbox checked={convertDeal.create_deal} onChange={e => setConvertDeal(p => ({ ...p, create_deal: e.target.checked }))} sx={{ p: 0, color: "#D97706", "&.Mui-checked": { color: "#D97706" } }} />
              <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#92400E" }}>💰 Create a New Deal</Typography>
            </Box>
            {convertDeal.create_deal && (
              <Box sx={{ p: 3 }}>
                {/* ── Deal Info ── */}
                <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#D97706", textTransform: "uppercase", letterSpacing: ".08em", mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>💰 Deal Details</Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Deal Name" required>
                    <TextField
                      value={convertDeal.deal_name}
                      onChange={e => setConvertDeal(p => ({ ...p, deal_name: e.target.value }))}
                      size="small" fullWidth sx={inputSx}
                      helperText={<span style={{ fontSize: "11px", color: "#94A3B8" }}>Auto: LeadName_CompanyName</span>}
                    />
                  </FField>
                  <FField label="Amount (₹)">
                    <TextField value={convertDeal.amount} onChange={e => setConvertDeal(p => ({ ...p, amount: e.target.value }))} size="small" fullWidth sx={inputSx}
                      InputProps={{ startAdornment: <InputAdornment position="start"><Typography sx={{ fontSize: "14px", fontWeight: 600, color: C.textSub }}>₹</Typography></InputAdornment> }} />
                  </FField>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Probability (%)">
                    <TextField value={convertDeal.probability} onChange={e => setConvertDeal(p => ({ ...p, probability: e.target.value }))} size="small" fullWidth sx={inputSx} type="number" inputProps={{ min: 0, max: 100 }}
                      helperText={<span style={{ fontSize: "11px", color: "#94A3B8" }}>Default 20%</span>} />
                  </FField>
                  <FField label="Lead Scale">
                    <FormControl fullWidth size="small">
                      <Select value={convertDeal.lead_scale || "Not Entered"} onChange={e => setConvertDeal(p => ({ ...p, lead_scale: e.target.value }))} sx={selSx} MenuProps={menuProps}>
                        {["Not Entered", "Straight Fit", "Minor Customization", "Major Customization", "Not Fit"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </FField>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Products">
                    <TextField value={convertDeal.product_line} onChange={e => setConvertDeal(p => ({ ...p, product_line: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="From lead" helperText={<span style={{ fontSize: "11px", color: "#94A3B8" }}>Pre-filled from lead · editable</span>} />
                  </FField>
                  <FField label="Business Unit (BU)">
                    <TextField value={convertDeal.business_unit} onChange={e => setConvertDeal(p => ({ ...p, business_unit: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="From lead" helperText={<span style={{ fontSize: "11px", color: "#94A3B8" }}>Pre-filled from lead · editable</span>} />
                  </FField>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Pipeline">
                    <FormControl fullWidth size="small">
                      <Select value={convertDeal.pipeline} onChange={e => setConvertDeal(p => ({ ...p, pipeline: e.target.value }))} sx={selSx} MenuProps={menuProps}>
                        {PIPELINES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </FField>
                  <FField label="Closing Date">
                    <TextField value={convertDeal.closing_date || ""} onChange={e => setConvertDeal(p => ({ ...p, closing_date: e.target.value }))} size="small" fullWidth sx={inputSx} type="date" InputLabelProps={{ shrink: true }} />
                  </FField>
                </Box>

                {/* ── Contact Info (from lead, editable) ── */}
                <Box sx={{ mt: 2.5, mb: 1.5, pt: 2, borderTop: "1px solid #F0F4F8" }}>
                  <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1A73E8", textTransform: "uppercase", letterSpacing: ".08em", mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
                    👤 Contact Info <span style={{ fontSize: "11px", fontWeight: 500, color: "#94A3B8", textTransform: "none", letterSpacing: 0 }}>— from lead · editable</span>
                  </Typography>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Company">
                    <TextField value={convertDeal.company_name} onChange={e => setConvertDeal(p => ({ ...p, company_name: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Company name" />
                  </FField>
                  <FField label="Contact Name">
                    <TextField value={convertDeal.contact_name} onChange={e => setConvertDeal(p => ({ ...p, contact_name: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Contact person" />
                  </FField>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Email">
                    <TextField value={convertDeal.contact_email} onChange={e => setConvertDeal(p => ({ ...p, contact_email: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="email@company.com" />
                  </FField>
                  <FField label="Phone">
                    <TextField value={convertDeal.contact_phone} onChange={e => setConvertDeal(p => ({ ...p, contact_phone: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Phone number" />
                  </FField>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="WhatsApp">
                    <TextField value={convertDeal.whatsapp} onChange={e => setConvertDeal(p => ({ ...p, whatsapp: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="WhatsApp number" />
                  </FField>
                  <FField label="Designation">
                    <TextField value={convertDeal.designation} onChange={e => setConvertDeal(p => ({ ...p, designation: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="e.g. Manager, CTO" />
                  </FField>
                </Box>

                {/* ── Address (from lead, editable) ── */}
                <Box sx={{ mt: 2.5, mb: 1.5, pt: 2, borderTop: "1px solid #F0F4F8" }}>
                  <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#7C3AED", textTransform: "uppercase", letterSpacing: ".08em", mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
                    📍 Address <span style={{ fontSize: "11px", fontWeight: 500, color: "#94A3B8", textTransform: "none", letterSpacing: 0 }}>— from lead · editable</span>
                  </Typography>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Street 1">
                    <TextField value={convertDeal.address_street1} onChange={e => setConvertDeal(p => ({ ...p, address_street1: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Street line 1" />
                  </FField>
                  <FField label="Street 2">
                    <TextField value={convertDeal.address_street2} onChange={e => setConvertDeal(p => ({ ...p, address_street2: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Street line 2" />
                  </FField>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="City">
                    <TextField value={convertDeal.address_city} onChange={e => setConvertDeal(p => ({ ...p, address_city: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="City" />
                  </FField>
                  <FField label="State">
                    <TextField value={convertDeal.address_state} onChange={e => setConvertDeal(p => ({ ...p, address_state: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="State" />
                  </FField>
                  <FField label="Country">
                    <TextField value={convertDeal.address_country} onChange={e => setConvertDeal(p => ({ ...p, address_country: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Country" />
                  </FField>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                  <FField label="Pin Code">
                    <TextField value={convertDeal.address_pincode} onChange={e => setConvertDeal(p => ({ ...p, address_pincode: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Pin / ZIP" />
                  </FField>
                  <Box />
                </Box>

                {/* ── Description (from lead, editable) ── */}
                <Box sx={{ mt: 2.5, mb: 1.5, pt: 2, borderTop: "1px solid #F0F4F8" }}>
                  <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: ".08em", mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
                    📝 Description <span style={{ fontSize: "11px", fontWeight: 500, color: "#94A3B8", textTransform: "none", letterSpacing: 0 }}>— from lead · editable</span>
                  </Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <TextField value={convertDeal.description} onChange={e => setConvertDeal(p => ({ ...p, description: e.target.value }))} multiline rows={3} fullWidth placeholder="Description from lead…" size="small" sx={inputSx} />
                </Box>

                {/* Currency */}
                <Box sx={{ mt: 1 }}>
                  <CurrencyField currency={convertDeal.currency || baseCurrency} exchangeRate={parseFloat(convertDeal.exchange_rate) || 1} source={convertDeal.currency_source || "LEAD"} currencies={currencies} baseCurrency={baseCurrency} onChange={(code, rate, source) => setConvertDeal(p => ({ ...p, currency: code, exchange_rate: rate, currency_source: source }))} />
                </Box>
              </Box>
            )}
            <Box sx={{ px: 3, py: 2, background: "#F8FAFC", borderTop: "1px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1.5 }}>
              <Button onClick={() => setView("list")} sx={{ color: C.textSub, textTransform: "none", borderRadius: "8px", border: "1.5px solid #DADCE0" }}>Cancel</Button>
              <Button variant="contained" onClick={doConvertSubmit} disabled={converting} sx={{ background: "linear-gradient(135deg,#059669,#065F46)", textTransform: "none", borderRadius: "10px", px: 4, fontSize: "14px", fontWeight: 800, minWidth: 160 }}>
                {converting ? "⏳ Converting…" : "🔄 Convert deal"}
              </Button>
            </Box>
          </Box>
        </Box>
        <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
        <DeleteConfirmDialog open={deleteConfirm.open} onClose={() => setDeleteConfirm({ open: false, leadId: null })} onConfirm={confirmDelete} />
      </Box>
    );
  }

  /* ══════════════════════════════════════════════════════
     CONVERT TO CONTACT VIEW
  ══════════════════════════════════════════════════════ */
  if (view === "convertContact" && selected) {
    const doConvertContactSubmit = async () => {
      setConvertingContact(true);
      try {
        const res = await api.post(`/Leads/${selected.id}/convert-to-contact`, convertContact);
        setConvContactResult(res.data);
        setConvertedContact(true);
        show("Lead converted to Contact successfully!", "success");
        load();
      } catch (e) {
        show(e?.response?.data?.message || "Conversion failed", "error");
      } finally {
        setConvertingContact(false);
      }
    };

    if (convertedContact && convContactResult) {
      return (
        <Box sx={{ background: C.bg, minHeight: "calc(100vh - 64px)", fontFamily: "Google Sans, Roboto, sans-serif", display: "flex", flexDirection: "column" }}>
          <Box sx={{ background: "linear-gradient(135deg,#4C1D95,#7C3AED,#8B5CF6)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>✅ Conversion Successful</Typography>
            <Button onClick={() => setView("list")} sx={{ color: "rgba(255,255,255,.85)", textTransform: "none", border: "1px solid rgba(255,255,255,.4)", borderRadius: "8px", fontSize: "13px" }}>← Back to Leads</Button>
          </Box>
          <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: 4 }}>
            <Box sx={{ maxWidth: 680, width: "100%" }}>
              <Box sx={{ background: "linear-gradient(135deg,#F5F3FF,#EDE9FE)", border: "2px solid #C4B5FD", borderRadius: "16px", p: 4, textAlign: "center", mb: 3 }}>
                <Typography sx={{ fontSize: 56, mb: 1 }}>🎉</Typography>
                <Typography sx={{ fontSize: "22px", fontWeight: 800, color: "#4C1D95", mb: 0.5 }}>Lead Successfully Converted to Contact!</Typography>
                <Typography sx={{ fontSize: "14px", color: "#6D28D9" }}><strong>{selected.lead_name}</strong> has been saved as a Contact.</Typography>
                {convContactResult.contact_id && (
                  <Box sx={{ mt: 2, background: "#fff", borderRadius: "10px", p: 1.5, display: "inline-block" }}>
                    <Typography sx={{ fontSize: "12px", color: "#64748B" }}>Contact ID: <strong style={{ color: "#7C3AED" }}>#{convContactResult.contact_id}</strong></Typography>
                  </Box>
                )}
              </Box>
              <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
                <Button variant="contained" onClick={() => setView("list")} sx={{ background: "linear-gradient(135deg,#7C3AED,#4C1D95)", textTransform: "none", borderRadius: "10px", px: 4, fontSize: "14px", fontWeight: 700 }}>← Back to Leads</Button>
                <Button variant="outlined" onClick={() => navigate("contact")} sx={{ borderColor: "#7C3AED", color: "#7C3AED", textTransform: "none", borderRadius: "10px", px: 4, fontSize: "14px", fontWeight: 700 }}>View Contacts →</Button>
              </Box>
            </Box>
          </Box>
          <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
        </Box>
      );
    }

    return (
      <Box sx={{ background: C.bg, minHeight: "calc(100vh - 64px)", fontFamily: "Google Sans, Roboto, sans-serif", animation: "fadeSlideIn .3s ease" }}>
        <Box sx={{ background: "linear-gradient(135deg,#4C1D95,#7C3AED,#8B5CF6)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: "rgba(255,255,255,.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>👤</Box>
            <Box>
              <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>Convert Lead to Contact</Typography>
              <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)" }}>{selected.lead_name}{selected.company ? ` — ${selected.company}` : ""}</Typography>
            </Box>
          </Box>
          <Button onClick={() => setView(selected ? "detail" : "list")} sx={{ color: "rgba(255,255,255,.85)", textTransform: "none", border: "1px solid rgba(255,255,255,.4)", borderRadius: "8px", fontSize: "13px" }}>← Cancel</Button>
        </Box>
        <Box sx={{ px: 4, py: 3, maxWidth: 960, mx: "auto" }}>
          <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
            <Box sx={{ px: 3, py: 2, background: "linear-gradient(135deg,#F5F3FF,#EDE9FE)", borderBottom: "1px solid #C4B5FD", display: "flex", alignItems: "center", gap: 2 }}>
              <Typography sx={{ fontSize: "16px" }}>👤</Typography>
              <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#4C1D95" }}>Contact Information</Typography>
              <Typography sx={{ fontSize: "12px", color: "#7C3AED", ml: 1 }}>Pre-filled from lead · You can edit before saving</Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              {/* Row 1: First Name + Last Name */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                <FField label="First Name">
                  <TextField value={convertContact.first_name} onChange={e => setConvertContact(p => ({ ...p, first_name: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="First name" />
                </FField>
                <FField label="Last Name">
                  <TextField value={convertContact.last_name} onChange={e => setConvertContact(p => ({ ...p, last_name: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Last name" />
                </FField>
              </Box>
              {/* Row 2: Email + Phone */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                <FField label="Email">
                  <TextField value={convertContact.email} onChange={e => setConvertContact(p => ({ ...p, email: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="email@example.com" />
                </FField>
                <FField label="Phone">
                  <TextField value={convertContact.phone} onChange={e => setConvertContact(p => ({ ...p, phone: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Phone number" />
                </FField>
              </Box>
              {/* Row 3: Mobile + Company */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                <FField label="Mobile">
                  <TextField value={convertContact.mobile} onChange={e => setConvertContact(p => ({ ...p, mobile: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Mobile number" />
                </FField>
                <FField label="Company Name">
                  <TextField value={convertContact.company_name} onChange={e => setConvertContact(p => ({ ...p, company_name: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Company" />
                </FField>
              </Box>
              {/* Row 4: Title + Contact Owner */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>
                <FField label="Job Title">
                  <TextField value={convertContact.title} onChange={e => setConvertContact(p => ({ ...p, title: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="e.g. Manager, CTO" />
                </FField>
                <FField label="Contact Owner">
                  <TextField value={convertContact.contact_owner} onChange={e => setConvertContact(p => ({ ...p, contact_owner: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="Owner name" />
                </FField>
              </Box>
            </Box>
            <Box sx={{ px: 3, py: 2, background: "#F8FAFC", borderTop: "1px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1.5 }}>
              <Button onClick={() => setView("list")} sx={{ color: C.textSub, textTransform: "none", borderRadius: "8px", border: "1.5px solid #DADCE0" }}>Cancel</Button>
              <Button variant="contained" onClick={doConvertContactSubmit} disabled={convertingContact} sx={{ background: "linear-gradient(135deg,#7C3AED,#4C1D95)", textTransform: "none", borderRadius: "10px", px: 4, fontSize: "14px", fontWeight: 800, minWidth: 180 }}>
                {convertingContact ? "⏳ Converting…" : "👤 Convert to Contact"}
              </Button>
            </Box>
          </Box>
        </Box>
        <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
        <DeleteConfirmDialog open={deleteConfirm.open} onClose={() => setDeleteConfirm({ open: false, leadId: null })} onConfirm={confirmDelete} />
      </Box>
    );
  }

  /* ══════════════════════════════════════════════════════
     DETAIL VIEW
  ══════════════════════════════════════════════════════ */
  if (view === "detail" && selected) {
    const isB2B = ["Direct", "Referral Partner", "Channel Partner"].includes(selected.lead_category);
    const buyingCommittee = (() => { try { return JSON.parse(selected.buying_committee || "[]"); } catch { return []; } })();
    const BANT_BOXES = [
      { key: "budget", label: "BUDGET", icon: "💵", color: "#065F46", bg: "#DCFCE7", borderColor: "#86EFAC" },
      { key: "authority", label: "AUTHORITY", icon: "👤", color: "#1E40AF", bg: "#DBEAFE", borderColor: "#93C5FD" },
      { key: "need", label: "NEED", icon: "✅", color: "#5B21B6", bg: "#EDE9FE", borderColor: "#C4B5FD" },
      { key: "timeline", label: "TIMELINE", icon: "📅", color: "#9A3412", bg: "#FED7AA", borderColor: "#FDBA74" },
    ];

    return (
      <Box sx={{ background: C.bg, minHeight: "calc(100vh - 64px)", fontFamily: "Google Sans, Roboto, sans-serif", animation: "fadeSlideIn .3s ease" }}>
        {/* Header */}
        <Box sx={{ background: "linear-gradient(135deg, #42A5F5 0%, #1E88E5 60%, #1976D2 100%)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
          <Box sx={{ position: "absolute", right: -40, top: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,.06)", pointerEvents: "none" }} />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <IconButton size="small" onClick={() => { sessionStorage.removeItem("last_selected_lead_id"); setSelected(null); setView("list"); }} sx={{ border: "1.5px solid rgba(255,255,255,.4)", borderRadius: "8px", p: 0.5, color: "#fff" }}><ArrowBackIcon sx={{ fontSize: 16 }} /></IconButton>
            <Avatar sx={{ width: 40, height: 40, fontWeight: 800, fontSize: 16, background: avColor(selected.lead_name || "?"), border: "2px solid rgba(255,255,255,.5)" }}>{selected.lead_name?.charAt(0)?.toUpperCase()}</Avatar>
            <Box>
              <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>{selected.lead_name}</Typography>
              {selected.company && <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)" }}>— {selected.company}</Typography>}
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button variant="contained" startIcon={<EmailIcon sx={{ fontSize: 14 }} />} onClick={() => setEmailModal(true)} sx={{ background: "rgba(255,255,255,.18)", border: "1.5px solid rgba(255,255,255,.45)", textTransform: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 700, px: 2, boxShadow: "none", color: "#fff" }}>Send Email</Button>
            <Button variant="contained" onClick={() => doConvert(selected)} sx={{ background: "#fff", textTransform: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 700, px: 2, color: C.primary, boxShadow: "0 4px 12px rgba(0,0,0,.2)" }}>Convert to Deal</Button>
            <Button variant="contained" onClick={() => doConvertContact(selected)} sx={{ background: "rgba(255,255,255,.18)", border: "1.5px solid rgba(255,255,255,.45)", textTransform: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 700, px: 2, color: "#fff", boxShadow: "none" }}>Convert to Contact</Button>
            {/* ── Approve Lead Button ── */}
            {selected?.qualification_status === "Approved" ? (
              <Button
                variant="contained"
                startIcon={<CheckCircleIcon sx={{ fontSize: 14 }} />}
                disabled
                sx={{
                  background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                  border: "1.5px solid #6EE7B7",
                  textTransform: "none", borderRadius: "8px", fontSize: "13px",
                  fontWeight: 700, px: 2, boxShadow: "none", color: "#fff",
                  "&.Mui-disabled": { background: "linear-gradient(135deg,#059669,#047857)", color: "#fff", border: "1.5px solid #6EE7B7", opacity: 0.9 },
                }}
              >
                Approved ✓
              </Button>
            ) : (
              <Button
                variant="contained"
                startIcon={approveLoading
                  ? <CircularProgress size={13} sx={{ color: "#fff" }} />
                  : <ThumbUpAltOutlinedIcon sx={{ fontSize: 14 }} />}
                disabled={approveLoading}
                onClick={() => setApproveConfirmOpen(true)}
                sx={{
                  background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                  border: "1.5px solid #4ADE80",
                  "&:hover": { background: "linear-gradient(135deg, #15803d 0%, #166534 100%)", transform: "translateY(-1px)", boxShadow: "0 6px 20px rgba(22,163,74,0.45)" },
                  "&.Mui-disabled": { background: "rgba(255,255,255,.12)", color: "rgba(255,255,255,.6)", border: "1.5px solid rgba(255,255,255,.2)" },
                  textTransform: "none", borderRadius: "8px", fontSize: "13px",
                  fontWeight: 700, px: 2, boxShadow: "none", color: "#fff",
                  transition: "all 0.2s ease",
                }}
              >
                {approveLoading ? "Approving…" : "Approve Lead"}
              </Button>
            )}

            {/* ── Attach Project Template / PM Action Button ── */}
            {leadPmEligibility?.eligible && (
              <Button
                variant="contained"
                startIcon={<AccountTreeIcon sx={{ fontSize: 14 }} />}
                onClick={() => setAttachTemplateModalOpen(true)}
                sx={{
                  background: leadPmAttachment?.attached
                    ? "linear-gradient(135deg, #0F766E 0%, #0D9488 100%)"
                    : "linear-gradient(135deg, #4338CA 0%, #6366F1 100%)",
                  border: leadPmAttachment?.attached ? "1.5px solid #5EEAD4" : "1.5px solid #A5B4FC",
                  textTransform: "none",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: 700,
                  px: 2,
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(0,0,0,.15)",
                  "&:hover": {
                    transform: "translateY(-1px)",
                    boxShadow: "0 6px 18px rgba(0,0,0,.25)",
                  },
                  transition: "all 0.18s ease",
                }}
              >
                {leadPmAttachment?.attached ? "Project Template Attached ✓" : "Attach Project Template"}
              </Button>
            )}

            <Button variant="contained" onClick={() => doEdit(selected)} sx={{ background: "rgba(255,255,255,.18)", border: "1.5px solid rgba(255,255,255,.45)", textTransform: "none", borderRadius: "8px", fontSize: "13px", color: "#fff", boxShadow: "none" }}>Edit</Button>
          </Box>
        </Box>

        <Box sx={{ display: "flex", height: "calc(100vh - 90px)", overflow: "hidden" }}>
          <Box sx={{ flex: 1, overflowY: "auto", p: 2.5 }}>
            {/* Tabs */}
            <Box sx={{ display: "flex", borderBottom: `2px solid ${C.border}`, mb: 2.5 }}>
              {((leadPmEligibility?.eligible || leadPmAttachment?.attached)
                ? ["overview", "timeline", "project-management"]
                : ["overview", "timeline"]
              ).map(t => (
                <Box
                  key={t}
                  onClick={() => handleDetailTabChange(t)}
                  sx={{
                    px: 2.5,
                    py: 1,
                    cursor: "pointer",
                    fontSize: "13.5px",
                    fontWeight: detailTab === t ? 800 : 400,
                    color: detailTab === t ? C.primary : C.textSub,
                    borderBottom: detailTab === t ? `2.5px solid ${C.primary}` : "2.5px solid transparent",
                    mb: "-2px",
                    textTransform: t === "project-management" ? "none" : "capitalize",
                    display: "flex",
                    alignItems: "center",
                    gap: 0.8,
                  }}
                >
                  {t === "project-management" ? (
                    <>
                      <AccountTreeIcon sx={{ fontSize: 16 }} />
                      Project Management
                      {leadPmAttachment?.attached && (
                        <Chip
                          label="Attached"
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: 10,
                            fontWeight: 800,
                            background: "#DCFCE7",
                            color: "#15803D",
                          }}
                        />
                      )}
                    </>
                  ) : (
                    t.charAt(0).toUpperCase() + t.slice(1)
                  )}
                </Box>
              ))}
            </Box>

            {detailLoading && <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress size={32} /></Box>}

            {!detailLoading && detailTab === "overview" && (
              <Box sx={{ animation: "fadeSlideIn .25s ease" }}>
                {/* Customer Collaboration Activity & Buying Intelligence Banner with Toggle */}
                <Box
                  sx={{
                    background: leadCollabWs && leadCollabWs.status === "Active"
                      ? "linear-gradient(135deg, #0F2942 0%, #1652CC 100%)"
                      : "linear-gradient(135deg, #334155 0%, #475569 100%)",
                    color: "#FFFFFF",
                    borderRadius: "14px",
                    p: 2,
                    mb: 2.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    boxShadow: leadCollabWs && leadCollabWs.status === "Active"
                      ? "0 4px 14px rgba(22,82,204,0.22)"
                      : "0 2px 8px rgba(0,0,0,0.08)",
                    gap: 2,
                    flexWrap: "wrap",
                    transition: "all 0.3s ease"
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Box sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "11px",
                      background: "rgba(255,255,255,0.18)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 22,
                      flexShrink: 0
                    }}>
                      {leadCollabWs && leadCollabWs.status === "Active" ? "⚡" : "🏢"}
                    </Box>
                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#FFFFFF" }}>
                          Customer Collaboration & Activity Intelligence
                        </Typography>
                        <Chip
                          label={leadCollabWs && leadCollabWs.status === "Active" ? "Active" : "Disabled"}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: "10px",
                            fontWeight: 800,
                            background: leadCollabWs && leadCollabWs.status === "Active" ? "#10B981" : "rgba(255,255,255,0.25)",
                            color: "#fff"
                          }}
                        />
                      </Box>
                      <Typography sx={{ fontSize: "11.5px", color: "rgba(255,255,255,0.85)", mt: 0.3 }}>
                        {leadCollabWs && leadCollabWs.status === "Active"
                          ? "Collaboration enabled for this lead. Customer portal, shared documents & live buying signals are active."
                          : "Enable collaboration to activate customer portal, shared documents & live buying signals for this lead."}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    {/* Toggle Switch */}
                    <Box
                      onClick={(e) => {
                        if (e.target.tagName === "INPUT") return;
                        handleToggleCollab(e);
                      }}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        background: "rgba(255,255,255,0.16)",
                        px: 1.5,
                        py: 0.5,
                        borderRadius: "10px",
                        cursor: togglingCollab ? "wait" : "pointer",
                        border: "1px solid rgba(255,255,255,0.28)",
                        transition: "background 0.15s ease",
                        "&:hover": { background: "rgba(255,255,255,0.24)" }
                      }}
                    >
                      <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#FFFFFF", textTransform: "uppercase" }}>
                        Collaboration:
                      </Typography>
                      <Switch
                        checked={Boolean(leadCollabWs && leadCollabWs.status === "Active")}
                        onChange={(e) => handleToggleCollab(e)}
                        size="small"
                        disabled={togglingCollab}
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": {
                            color: "#10B981",
                            "& + .MuiSwitch-track": {
                              backgroundColor: "#10B981",
                              opacity: 0.9,
                            },
                          },
                        }}
                      />
                      <Typography sx={{ fontSize: "12px", fontWeight: 800, color: leadCollabWs && leadCollabWs.status === "Active" ? "#34D399" : "rgba(255,255,255,0.7)" }}>
                        {togglingCollab ? "Updating..." : (leadCollabWs && leadCollabWs.status === "Active" ? "Enabled" : "Disabled")}
                      </Typography>
                    </Box>

                    {leadCollabWs && leadCollabWs.status === "Active" && (
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => navigate("lead-collaboration")}
                        sx={{
                          background: "#FFFFFF",
                          color: "#1652CC",
                          fontWeight: 800,
                          fontSize: "12px",
                          textTransform: "none",
                          borderRadius: "8px",
                          px: 2,
                          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                          "&:hover": { background: "#F1F5F9" }
                        }}
                      >
                        Open Collaboration Hub →
                      </Button>
                    )}
                  </Box>
                </Box>

                {/* AI Lead Summarizer */}
                {hasAiAccess && (
                  <LeadAISummarizer
                    lead={selected}
                    activities={activities}
                    notes={notes}
                    bantData={bantData}
                    products={products}
                    campaigns={campaigns}
                  />
                )}
                {/* Lead Information */}
                <DetailCard title="Lead Information" emoji="📋" color={C.primary} gradient="linear-gradient(135deg,#EEF2FF,#E8F0FE)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Lead Owner" value={selected.lead_owner || "Pre-Sales"} />
                  <DetailField label="Company" value={selected.company} />
                  <Box>
                    <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".04em", mb: 0.3 }}>Lead Status</Typography>
                    <InlineStatusChip
                      status={selected.status}
                      leadId={selected?.id}
                      onUpdated={(newStatus) => {
                        const updated = { ...selected, status: newStatus };
                        setSelected(updated);
                        setLeads(prev => prev.map(l => l.id === selected.id ? { ...l, status: newStatus, lead_status: newStatus } : l));
                        setFiltered(prev => prev.map(l => l.id === selected.id ? { ...l, status: newStatus, lead_status: newStatus } : l));
                      }}
                    />
                  </Box>
                  <DetailField label="Job Title" value={selected.job_title} />
                  <DetailField label="Lead Type" value={selected.lead_category} />
                  <DetailField label="Gender" value={selected.gender} />
                  <DetailField label="Salutation" value={selected.salutation} />
                  <DetailField label="First Name" value={selected.first_name} />
                  <DetailField label="Middle Name" value={selected.middle_name} />
                  <DetailField label="Last Name" value={selected.last_name} />
                  <DetailField label="Lead Name" value={selected.lead_name} full />
                </DetailCard>

                {/* Contact Information */}
                <DetailCard title="Contact Information" emoji="📞" color="#0369A1" gradient="linear-gradient(135deg,#F0F9FF,#E0F2FE)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Phone" value={selected.phone} />
                  <DetailField label="Mobile" value={selected.mobile} />
                  <DetailField label="Phone 2" value={selected.phone2} />
                  <DetailField label="Phone Ext" value={selected.phone_ext} />
                  <DetailField label="WhatsApp" value={selected.whatsapp_same_as_phone ? selected.phone : selected.whatsapp} />
                  <DetailField label="Email" value={selected.email} />
                  <DetailField label="Secondary Email" value={selected.secondary_email} />
                  <DetailField label="Website" value={selected.website} />
                </DetailCard>

                {/* Business & Source */}
                <DetailCard title="Business & Source" emoji="🏷️" color="#7C2D12" gradient="linear-gradient(135deg,#FFF7ED,#FFEDD5)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Business Unit" value={selected.business_unit} />
                  <DetailField label="Sequence No" value={selected.sequenceNo} />
                  <DetailField label="Lead Source" value={selected.lead_source} />
                  <DetailField label="Source Name" value={selected.source_name} />
                  <DetailField label="Lead Scale" value={selected.lead_scale} />
                  <DetailField label="Status Modification Date" value={selected.status_mod_date} />
                  <DetailField label="Products" value={selected.products} />
                  <DetailField label="Sub Products" value={selected.sub_products} />
                  <DetailField label="Currency" value={selected.currency ? `${selected.currency}${selected.exchange_rate ? ` (Rate: ${selected.exchange_rate})` : ""}` : null} />
                </DetailCard>

                {/* Address Information */}
                <DetailCard title="Address Information" emoji="📍" color="#0369A1" gradient="linear-gradient(135deg,#F0F9FF,#E0F2FE)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Country" value={selected.country} />
                  <DetailField label="State" value={selected.state} />
                  <DetailField label="District" value={selected.district} />
                  <DetailField label="City" value={selected.city} />
                  <DetailField label="ZIP Code" value={selected.zip_code} />
                  <DetailField label="Street" value={selected.street} />
                  <DetailField label="Full Address" value={selected.address} full />
                </DetailCard>

                {/* Organisation */}
                <DetailCard title="Organisation" emoji="🏢" color="#1A73E8" gradient="linear-gradient(135deg,#EEF2FF,#E8F0FE)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Annual Revenue" value={selected.annual_revenue} />
                  <DetailField label="Industry" value={selected.industry} />
                  <DetailField label="No of Employees" value={selected.no_of_employees} />
                  <DetailField label="Market Segment" value={selected.market_segment} />
                  <DetailField label="Fax" value={selected.fax} />
                </DetailCard>

                {/* B2B Company Information */}
                {isB2B && (
                  <DetailCard title="B2B Company Information" emoji="🏬" color="#0F766E" gradient="linear-gradient(135deg,#F0FDFA,#CCFBF1)" onEdit={() => doEdit(selected)}>
                    <DetailField label="Parent Company" value={selected.parent_company} />
                    <DetailField label="Company Size" value={selected.company_size} />
                    <DetailField label="Number of Locations" value={selected.number_of_locations} />
                    <DetailField label="Company Website" value={selected.company_website} />
                    <DetailField label="GST / Tax ID" value={selected.gst_tax_id} />
                    <DetailField label="LinkedIn Company Page" value={selected.linkedin_company_page} />
                    <DetailField label="Headquarters Location" value={selected.headquarters_location} />
                    <DetailField label="Business Type" value={selected.business_type} />
                  </DetailCard>
                )}

                {/* Decision Maker Details */}
                {isB2B && (
                  <DetailCard title="Decision Maker Details" emoji="👥" color="#7C3AED" gradient="linear-gradient(135deg,#F5F3FF,#EDE9FE)" onEdit={() => doEdit(selected)}>
                    <DetailField label="Primary Contact Name" value={selected.primary_contact_name} />
                    <DetailField label="Primary Contact Designation" value={selected.primary_contact_designation} />
                    <DetailField label="Primary Contact Mobile" value={selected.primary_contact_mobile} />
                    <DetailField label="Primary Contact Email" value={selected.primary_contact_email} />
                    <DetailField label="Decision Maker Name" value={selected.decision_maker_name} />
                    <DetailField label="Decision Maker Role" value={selected.decision_maker_role} />
                    <DetailField label="Decision Maker Influence" value={selected.decision_maker_influence} />
                  </DetailCard>
                )}

                {/* Buying Committee */}
                {isB2B && (
                  <DetailCard title="Buying Committee" emoji="👨‍👩‍👧‍👦" color="#EA580C" gradient="linear-gradient(135deg,#FFF7ED,#FFEDD5)">
                    {buyingCommittee.length > 0 ? (
                      <Box sx={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 1 }}>
                        {buyingCommittee.map((m, i) => (
                          <Box key={i} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", border: "1px solid #FED7AA", borderRadius: "8px", px: 1.5, py: 1, background: "#FFF7ED" }}>
                            <Typography sx={{ fontSize: "13px", color: C.text, fontWeight: 600 }}>{m.name}</Typography>
                            <Chip label={m.role || "—"} size="small" sx={{ fontSize: "11px", height: 20, background: "#FFEDD5", color: "#9A3412", fontWeight: 600 }} />
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Box sx={{ gridColumn: "1 / -1" }}><Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 1 }}>No buying committee members added</Typography></Box>
                    )}
                  </DetailCard>
                )}

                {/* Account-Based Selling */}
                <DetailCard title="Account-Based Selling" emoji="🌳" color="#B45309" gradient="linear-gradient(135deg,#FFFBEB,#FEF3C7)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Existing Customer?" value={selected.existing_customer} />
                  <DetailField label="Existing Vendor?" value={selected.existing_vendor} />
                  <DetailField label="Competitor in Use" value={selected.competitor_in_use} />
                  <DetailField label="Contract Renewal Date" value={selected.contract_renewal_date} />
                  <DetailField label="Account Owner" value={selected.account_owner} />
                  <DetailField label="Strategic Account?" value={selected.strategic_account} />
                  <DetailField label="Current Solution" value={selected.current_solution} full />
                </DetailCard>

                {/* Marketing Attribution */}
                <DetailCard title="Marketing Attribution" emoji="📣" color="#BE185D" gradient="linear-gradient(135deg,#FDF2F8,#FCE7F3)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Source" value={selected.marketing_source} />
                  <DetailField label="Campaign" value={selected.marketing_campaign} />
                  <DetailField label="Medium" value={selected.marketing_medium} />
                  <DetailField label="UTM Source" value={selected.utm_source} />
                  <DetailField label="UTM Campaign" value={selected.utm_campaign} />
                  <DetailField label="Referral Partner" value={selected.referral_partner} />
                  <DetailField label="Event Name" value={selected.event_name} />
                </DetailCard>

                {/* Product Interest */}
                <DetailCard title="Product Interest" emoji="📦" color="#0369A1" gradient="linear-gradient(135deg,#F0F9FF,#E0F2FE)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Interested Product" value={selected.interested_product} />
                  <DetailField label="Quantity" value={selected.product_quantity} />
                  <DetailField label="Estimated Deal Value" value={selected.estimated_deal_value} />
                  <DetailField label="Expected Users" value={selected.expected_users} />
                  <DetailField label="Priority" value={selected.product_priority} />
                  <DetailField label="Use Case" value={selected.use_case} full />
                </DetailCard>

                {/* Enterprise B2B Fields */}
                {isB2B && (
                  <DetailCard title="Enterprise B2B Fields" emoji="📑" color="#1E40AF" gradient="linear-gradient(135deg,#EFF6FF,#DBEAFE)" onEdit={() => doEdit(selected)}>
                    <DetailField label="Tender Number" value={selected.tender_number} />
                    <DetailField label="RFP / RFQ Number" value={selected.rfp_rfq_number} />
                    <DetailField label="Procurement Stage" value={selected.procurement_stage} />
                    <DetailField label="Implementation Timeline" value={selected.implementation_timeline} />
                    <DetailField label="Compliance Requirement" value={selected.compliance_requirement} full />
                    <DetailField label="SLA Requirement" value={selected.sla_requirement} full />
                  </DetailCard>
                )}

                {/* Sales Intelligence */}
                <DetailCard title="Sales Intelligence" emoji="🧠" color="#6D28D9" gradient="linear-gradient(135deg,#F5F3FF,#EDE9FE)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Competitor" value={selected.competitor} />
                  <Box />
                  <DetailField label="Pain Points" value={selected.pain_points} />
                  <DetailField label="Business Challenges" value={selected.business_challenges} />
                  <DetailField label="Proposed Solution" value={selected.proposed_solution} />
                  <DetailField label="Notes" value={selected.intel_notes} />
                </DetailCard>

                {/* CRM Tracking */}
                <DetailCard title="CRM Tracking" emoji="🗓️" color="#0F766E" gradient="linear-gradient(135deg,#F0FDFA,#CCFBF1)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Lead Priority" value={selected.lead_priority} />
                  <DetailField label="Lead Rating" value={selected.lead_rating} />
                  <DetailField label="Follow-up Date" value={selected.follow_up_date} />
                  <DetailField label="Expected Close Date" value={selected.expected_close_date} />
                  <DetailField label="Last Contact Date" value={selected.last_contact_date} />
                  <DetailField label="Sales Region" value={selected.sales_region} />
                  <DetailField label="Next Action" value={selected.next_action} full />
                </DetailCard>

                {/* Qualification */}
                <DetailCard title="Qualification" emoji="✅" color="#1A73E8" gradient="linear-gradient(135deg,#EEF2FF,#E8F0FE)" onEdit={() => doEdit(selected)}>
                  <DetailField label="Qualification Status" value={selected.qualification_status} />
                  <DetailField label="Qualified By" value={selected.qualified_by} />
                  <DetailField label="Qualified On" value={selected.qualified_on} />
                </DetailCard>

                {/* Notes */}
                <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "12px", mb: 2, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
                  <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#FEFCE8,#FEF9C3)", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#854D0E" }}>📝 Notes {notes.length > 0 && <Chip label={notes.length} size="small" sx={{ ml: 1, background: "#854D0E", color: "#fff", fontSize: "10px", height: 18 }} />}</Typography>
                    <Box sx={{ display: "flex", gap: 0.8, alignItems: "center" }}>
                      <Typography sx={{ fontSize: "11px", color: "#854D0E", mr: 0.5 }}>Color:</Typography>
                      {NOTE_COLORS.map((nc, i) => (<Box key={i} onClick={() => setNoteColor(nc)} sx={{ width: 18, height: 18, borderRadius: "50%", background: nc, border: noteColor === nc ? "2.5px solid #1A73E8" : "2px solid rgba(0,0,0,.12)", cursor: "pointer", transition: "all .15s", "&:hover": { transform: "scale(1.2)" } }} />))}
                    </Box>
                  </Box>
                  <Box sx={{ p: 2.5 }}>
                    <Box sx={{ display: "flex", gap: 1.5, mb: 2 }}>
                      <TextField fullWidth multiline rows={2} value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Type your note here…" sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: "13.5px", background: noteColor, "& fieldset": { borderColor: "transparent" }, "&:hover fieldset": { borderColor: C.border }, "&.Mui-focused fieldset": { borderColor: C.primary } } }} />
                      <Button variant="contained" onClick={addNote} disabled={!noteText.trim()} sx={{ background: C.primary, textTransform: "none", borderRadius: "10px", fontSize: "13px", fontWeight: 700, px: 3, alignSelf: "flex-end" }}>Save</Button>
                    </Box>
                    {notes.length === 0
                      ? <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 1 }}>No notes yet</Typography>
                      : <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                        {notes.map((n) => (
                          <Box key={n.id} sx={{ background: n.color || "#FEF9C3", borderRadius: "10px", p: 2, boxShadow: "0 2px 8px rgba(0,0,0,.07)" }}>
                            <Typography sx={{ fontSize: "13px", color: NOTE_TEXT_COLORS[NOTE_COLORS.indexOf(n.color)] || "#374151", fontWeight: 500, whiteSpace: "pre-wrap" }}>{n.text}</Typography>
                            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
                              <Typography sx={{ fontSize: "11px", color: C.textMuted }}>{n.created_at}</Typography>
                              <IconButton size="small" onClick={() => removeNote(n.id)} sx={{ p: 0.3, color: C.textMuted, "&:hover": { color: C.danger } }}><CloseIcon sx={{ fontSize: 13 }} /></IconButton>
                            </Box>
                          </Box>
                        ))}
                      </Box>}
                  </Box>
                </Box>

                {/* Open Activities */}
                <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "12px", mb: 2, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
                  <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#1E40AF" }}>⚡ Open Activities {activities.length > 0 && <Chip label={activities.length} size="small" sx={{ ml: 1, background: "#1E40AF", color: "#fff", fontSize: "10px", height: 18 }} />}</Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button size="small" variant="outlined" onClick={() => setTaskModalOpen(true)} sx={{ textTransform: "none", fontSize: "11.5px", borderColor: "#BFDBFE", color: "#1E40AF", borderRadius: "8px" }}>+ Task</Button>
                      <Button size="small" variant="outlined" onClick={() => setCallModalOpen(true)} sx={{ textTransform: "none", fontSize: "11.5px", borderColor: "#BFDBFE", color: "#1E40AF", borderRadius: "8px" }}>+ Call</Button>
                      <Button size="small" variant="outlined" onClick={() => setMeetingModalOpen(true)} sx={{ textTransform: "none", fontSize: "11.5px", borderColor: "#BFDBFE", color: "#1E40AF", borderRadius: "8px" }}>+ Meeting</Button>
                    </Box>
                  </Box>
                  <Box sx={{ p: 2 }}>
                    {activities.length === 0
                      ? <Typography sx={{ fontSize: "12.5px", color: C.textMuted, textAlign: "center", py: 2 }}>No open activities</Typography>
                      : <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {activities.map((act) => {
                          const t = act._type;
                          return (
                            <Box key={`${t}-${act.id}`} onClick={() => { setActDetailItem(act); setActDetailOpen(true); }} sx={{ display: "flex", alignItems: "flex-start", gap: 2, p: 1.5, borderRadius: "10px", background: t === "task" ? "#EFF6FF" : t === "call" ? "#F0FDF4" : "#FDF4FF", border: `1px solid ${t === "task" ? "#BFDBFE" : t === "call" ? "#86EFAC" : "#E9D5FF"}`, cursor: "pointer", transition: "all 0.15s", "&:hover": { boxShadow: "0 3px 12px rgba(0,0,0,0.1)", transform: "translateY(-1px)", borderColor: t === "task" ? "#93C5FD" : t === "call" ? "#4ADE80" : "#C084FC" } }}>
                              <Typography sx={{ fontSize: 20, mt: 0.2 }}>{t === "task" ? "⚡" : t === "call" ? "📞" : "📅"}</Typography>
                              <Box sx={{ flex: 1 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.3 }}>
                                  <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#0F172A" }}>{act.subject || act.title}</Typography>
                                  <Chip label={t} size="small" sx={{ height: 18, fontSize: "10px", background: t === "task" ? "#DBEAFE" : t === "call" ? "#DCFCE7" : "#EDE9FE", color: t === "task" ? "#1E40AF" : t === "call" ? "#166534" : "#7C3AED", fontWeight: 700 }} />
                                </Box>
                                <Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>
                                  {act.due_date && `Due: ${act.due_date} · `}
                                  {act.task_owner || act.call_owner || act.presales || ""}
                                </Typography>
                              </Box>
                              <IconButton size="small" onClick={(e) => { e.stopPropagation(); removeActivity(act); }} sx={{ color: C.textMuted, "&:hover": { color: C.danger }, p: 0.5 }}><CloseIcon sx={{ fontSize: 13 }} /></IconButton>
                            </Box>
                          );
                        })}
                      </Box>}
                  </Box>
                </Box>

                {/* BANT */}
                <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "12px", mb: 2, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
                  <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#FFF7ED,#FFEDD5)", borderBottom: `1px solid ${C.border}` }}>
                    <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#9A3412" }}>🎯 BANT</Typography>
                  </Box>
                  <Box sx={{ p: 2, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    {BANT_BOXES.map((item) => {
                      const summary = getBantSummary(item.key);
                      const isSet = summary !== "Not Set";
                      return (
                        <Box key={item.key} sx={{ background: item.bg, border: `1.5px solid ${isSet ? item.borderColor : "#E2E8F0"}`, borderRadius: "12px", p: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, transition: "all .2s", "&:hover": { boxShadow: `0 4px 16px ${item.borderColor}80`, transform: "translateY(-1px)" } }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <Typography sx={{ fontSize: 22 }}>{item.icon}</Typography>
                            <Box>
                              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: item.color, textTransform: "uppercase", letterSpacing: ".04em" }}>{item.label}</Typography>
                              <Typography sx={{ fontSize: "13px", color: isSet ? "#0F172A" : "#94A3B8", fontWeight: isSet ? 700 : 400, mt: 0.2 }}>{summary}</Typography>
                            </Box>
                          </Box>
                          <Button size="small" onClick={() => setBantDialogKey(item.key)} sx={{ textTransform: "none", fontSize: "11.5px", fontWeight: 700, color: item.color, borderRadius: "8px", border: `1px solid ${item.borderColor}`, px: 1.5, py: 0.5, minWidth: 0, background: "rgba(255,255,255,0.6)" }}>Edit</Button>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>

                {/* Attachments */}
                <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "12px", mb: 2, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
                  <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#F0F9FF,#E0F2FE)", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#0369A1" }}>
                      📎 Attachments
                      {attachments.length > 0 && <Chip label={attachments.length} size="small" sx={{ ml: 1, background: "#0369A1", color: "#fff", fontSize: "10px", height: 18 }} />}
                    </Typography>
                    <Button
                      component="label"
                      size="small"
                      disabled={attachUploading}
                      sx={{ textTransform: "none", fontSize: "12px", fontWeight: 700, color: "#0369A1", border: "1px solid #BAE6FD", borderRadius: "8px", px: 1.5, background: "rgba(255,255,255,0.7)", "&:hover": { background: "#E0F2FE" } }}
                    >
                      {attachUploading ? "Uploading…" : "+ Upload File"}
                      <input type="file" hidden onChange={async (e) => {
                        const file = e.target.files[0]; if (!file) return;
                        setAttachUploading(true);
                        try {
                          const fd = new FormData(); fd.append("file", file); fd.append("uploadedBy", "User");
                          await api.post(`/Leads/${selected.id}/attachments`, fd, { headers: { "Content-Type": "multipart/form-data" } });
                          await loadAttachments(selected.id);
                          if (detailTab === "timeline") loadTimeline(selected.id);
                          show("File uploaded!", "success");
                        } catch { show("Upload failed", "error"); }
                        setAttachUploading(false);
                        e.target.value = "";
                      }} />
                    </Button>
                  </Box>
                  <Box sx={{ p: 2 }}>
                    {attachments.length === 0 ? (
                      <Box sx={{ textAlign: "center", py: 4 }}>
                        <Typography sx={{ fontSize: 32, mb: 1 }}>📂</Typography>
                        <Typography sx={{ fontSize: "13px", color: C.textMuted }}>No attachments yet. Click "+ Upload File" to add one.</Typography>
                      </Box>
                    ) : (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {attachments.map((att) => {
                          const isImage = att.fileType && att.fileType.startsWith("image/");
                          const isPdf = att.fileType === "application/pdf";
                          const icon = isImage ? "🖼️" : isPdf ? "📄" : att.fileType?.includes("word") ? "📝" : att.fileType?.includes("sheet") || att.fileType?.includes("excel") ? "📊" : att.fileType?.includes("zip") ? "🗜️" : "📎";
                          const sizeFmt = att.fileSize ? (att.fileSize > 1048576 ? `${(att.fileSize / 1048576).toFixed(1)} MB` : `${(att.fileSize / 1024).toFixed(0)} KB`) : "";
                          const dateStr = att.uploadedAt ? new Date(att.uploadedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";
                          return (
                            <Box key={att.id} sx={{ display: "flex", alignItems: "center", gap: 1.5, p: "10px 14px", borderRadius: "10px", border: "1px solid #E2E8F0", background: "#F8FAFC", "&:hover": { background: "#EFF6FF", borderColor: "#93C5FD" }, transition: "all 0.15s" }}>
                              <Typography sx={{ fontSize: 22, flexShrink: 0 }}>{icon}</Typography>
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.fileOriginalName}</Typography>
                                <Typography sx={{ fontSize: "11px", color: C.textMuted }}>{[sizeFmt, dateStr, att.uploadedBy ? `By ${att.uploadedBy}` : null].filter(Boolean).join(" · ")}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", gap: 0.5, flexShrink: 0 }}>
                                <Tooltip title="Download">
                                  <IconButton size="small" component="a" href={`${api.defaults?.baseURL || ""}/Leads/attachments/download/${att.fileName}`} download={att.fileOriginalName} sx={{ color: "#0369A1", "&:hover": { background: "#DBEAFE" }, borderRadius: "8px", p: 0.7 }}>
                                    <span style={{ fontSize: 16 }}>⬇️</span>
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete">
                                  <IconButton size="small" onClick={async () => {
                                    if (!window.confirm(`Delete "${att.fileOriginalName}"?`)) return;
                                    try { await api.delete(`/Leads/${selected.id}/attachments/${att.id}`); await loadAttachments(selected.id); if (detailTab === "timeline") loadTimeline(selected.id); show("Attachment deleted", "warning"); }
                                    catch { show("Delete failed", "error"); }
                                  }} sx={{ color: C.danger, "&:hover": { background: "#FEE2E2" }, borderRadius: "8px", p: 0.7 }}>
                                    <span style={{ fontSize: 16 }}>🗑️</span>
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            )}

            {detailTab === "timeline" && (
              <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "12px", p: 3, animation: "fadeSlideIn .25s ease" }}>
                <Typography sx={{ fontSize: "14px", fontWeight: 800, color: C.text, mb: 2.5 }}>Activity Timeline</Typography>
                {timelineLoading && <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress size={32} /></Box>}
                {!timelineLoading && timelineEvents.length === 0 && (
                  <Box sx={{ textAlign: "center", py: 8 }}>
                    <Typography sx={{ fontSize: 40, mb: 1 }}>📋</Typography>
                    <Typography sx={{ fontSize: "14px", color: C.textMuted }}>No timeline events yet</Typography>
                  </Box>
                )}
                {!timelineLoading && timelineEvents.length > 0 && (
                  <Box>
                    {timelineEvents.map((event, i) => {
                      const cfg = TIMELINE_EVENT_CONFIG[event.event_type] || { emoji: "📌", color: "#64748B", label: event.event_type };
                      const isLast = i === timelineEvents.length - 1;
                      return (
                        <Box key={event.id} sx={{ display: "flex", gap: 2, mb: isLast ? 0 : 0 }}>
                          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", width: 40, flexShrink: 0 }}>
                            <Box sx={{ width: 38, height: 38, borderRadius: "50%", background: `${cfg.color}15`, border: `2px solid ${cfg.color}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px", flexShrink: 0, zIndex: 1 }}>{cfg.emoji}</Box>
                            {!isLast && <Box sx={{ width: "2px", flex: 1, minHeight: 24, background: `linear-gradient(to bottom, ${cfg.color}30, #E2E8F0)`, mt: 0.5 }} />}
                          </Box>
                          <Box sx={{ flex: 1, pb: isLast ? 0 : 3 }}>
                            <Box sx={{ background: `${cfg.color}08`, border: `1px solid ${cfg.color}20`, borderRadius: "12px", px: 2, py: 1.5 }}>
                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 0.5 }}>
                                <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#0F172A" }}>{cfg.label}</Typography>
                                <Typography sx={{ fontSize: "11.5px", color: C.textMuted, whiteSpace: "nowrap", ml: 1 }}>{event.created_at || "—"}</Typography>
                              </Box>
                              <Typography sx={{ fontSize: "12.5px", color: "#475569", lineHeight: 1.5 }}>{event.description}</Typography>
                              {event.performed_by && (
                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mt: 0.8 }}>
                                  <Avatar sx={{ width: 18, height: 18, fontSize: 9, fontWeight: 700, background: avColor(event.performed_by) }}>{event.performed_by.charAt(0).toUpperCase()}</Avatar>
                                  <Typography sx={{ fontSize: "11.5px", color: C.textMuted }}>By {event.performed_by}</Typography>
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            )}

            {detailTab === "project-management" && (
              <Box sx={{ animation: "fadeSlideIn .25s ease" }}>
                {leadPmAttachment?.attached ? (
                  <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "16px", overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,.05)" }}>
                    {/* Header Banner */}
                    <Box sx={{ background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)", p: 3, color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box sx={{ width: 48, height: 48, borderRadius: "12px", background: "rgba(59,130,246,0.25)", border: "1px solid rgba(147,197,253,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <AccountTreeIcon sx={{ color: "#93C5FD", fontSize: 26 }} />
                        </Box>
                        <Box>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>
                              {leadPmAttachment.attachment?.templateName}
                            </Typography>
                            <Chip label={`v${leadPmAttachment.attachment?.templateVersion || "1.0"}`} size="small" sx={{ background: "#3B82F6", color: "#fff", fontWeight: 700, fontSize: 11, height: 22 }} />
                            <Chip label={leadPmAttachment.attachment?.status || "Attached"} size="small" sx={{ background: "#10B981", color: "#fff", fontWeight: 800, fontSize: 11, height: 22 }} />
                          </Box>
                          <Typography sx={{ fontSize: "12.5px", color: "rgba(255,255,255,0.75)", mt: 0.5 }}>
                            Pre-Sales / Lead Management Template Flow &bull; Associated with Lead #{selected?.id}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: "flex", gap: 1.5 }}>
                        <Button
                          variant="contained"
                          startIcon={<VisibilityIcon sx={{ fontSize: 15 }} />}
                          onClick={handleViewAttachedTemplate}
                          sx={{ background: "#fff", color: "#1E3A8A", textTransform: "none", fontWeight: 800, fontSize: "13px", borderRadius: "8px", px: 2.5, "&:hover": { background: "#F1F5F9" } }}
                        >
                          View Template &amp; WBS
                        </Button>
                        <Button
                          variant="outlined"
                          onClick={() => setAttachTemplateModalOpen(true)}
                          sx={{ borderColor: "rgba(255,255,255,0.4)", color: "#fff", textTransform: "none", fontWeight: 700, fontSize: "13px", borderRadius: "8px", px: 2, "&:hover": { background: "rgba(255,255,255,0.1)", borderColor: "#fff" } }}
                        >
                          Change / Replace
                        </Button>
                        {convertedProject ? (
                          <Button
                            variant="contained"
                            onClick={() => navigate(`/project-manufacturing/workspace/${convertedProject.id}`)}
                            startIcon={<RocketLaunchIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
                              color: "#fff",
                              textTransform: "none",
                              fontWeight: 800,
                              fontSize: "13px",
                              borderRadius: "8px",
                              px: 2.5,
                              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.4)",
                              "&:hover": {
                                background: "linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%)",
                                boxShadow: "0 6px 16px rgba(37, 99, 235, 0.5)"
                              }
                            }}
                          >
                            Add to Project &rarr;
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            onClick={handleOpenConvertProjectModal}
                            startIcon={<RocketLaunchIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                              color: "#fff",
                              textTransform: "none",
                              fontWeight: 800,
                              fontSize: "13px",
                              borderRadius: "8px",
                              px: 2.5,
                              boxShadow: "0 4px 12px rgba(16, 185, 129, 0.4)",
                              "&:hover": {
                                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                                boxShadow: "0 6px 16px rgba(16, 185, 129, 0.5)"
                              }
                            }}
                          >
                            Convert to Project &rarr;
                          </Button>
                        )}
                      </Box>
                    </Box>

                    {/* Content Body */}
                    <Box sx={{ p: 3 }}>
                      {/* Metrics Grid */}
                      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(5, 1fr)" }, gap: 2, mb: 3 }}>
                        <Box sx={{ p: 2, borderRadius: "12px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Stages / Activities</Typography>
                          <Typography sx={{ fontSize: 22, fontWeight: 800, color: "#1E293B", mt: 0.5 }}>
                            {leadPmAttachment.attachment?.totalActivities || 0}
                          </Typography>
                        </Box>
                        <Box sx={{ p: 2, borderRadius: "12px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>WBS Tasks</Typography>
                          <Typography sx={{ fontSize: 22, fontWeight: 800, color: "#2563EB", mt: 0.5 }}>
                            {leadPmAttachment.attachment?.totalTasks || 0}
                          </Typography>
                        </Box>
                        <Box sx={{ p: 2, borderRadius: "12px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Est. Total Days</Typography>
                          <Typography sx={{ fontSize: 22, fontWeight: 800, color: "#D97706", mt: 0.5 }}>
                            ~{leadPmAttachment.attachment?.estimatedTotalDays || 0}
                          </Typography>
                        </Box>
                        <Box sx={{ p: 2, borderRadius: "12px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Attached By</Typography>
                          <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A", mt: 1 }}>
                            {leadPmAttachment.attachment?.attachedByName || "System"}
                          </Typography>
                        </Box>
                        <Box sx={{ p: 2, borderRadius: "12px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                          <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Attached Date</Typography>
                          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0F172A", mt: 1 }}>
                            {leadPmAttachment.attachment?.attachedDate ? new Date(leadPmAttachment.attachment.attachedDate).toLocaleDateString() : "—"}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Protection Notice */}
                      <Box sx={{ p: 2, borderRadius: "10px", background: "#EFF6FF", border: "1px solid #BFDBFE", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Typography sx={{ fontSize: 20 }}>🛡️</Typography>
                          <Box>
                            <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E40AF" }}>
                              Template Reference Instance Protected
                            </Typography>
                            <Typography sx={{ fontSize: 12, color: "#3B82F6" }}>
                              This Lead maintains its own dedicated reference to version {leadPmAttachment.attachment?.templateVersion || "1.0"}. Future modifications to master templates will not alter this Lead's workflow snapshot.
                            </Typography>
                          </Box>
                        </Box>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            if (convertedProject?.id) {
                              navigate(`/project-manufacturing/workspace/${convertedProject.id}`);
                            } else {
                              navigate("/project-manufacturing");
                            }
                          }}
                          sx={{ textTransform: "none", fontSize: 12, fontWeight: 700, borderColor: "#3B82F6", color: "#1D4ED8", borderRadius: "8px", px: 2, whiteSpace: "nowrap" }}
                        >
                          Open Project Workspace &rarr;
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  /* If eligible but not attached yet */
                  <Box sx={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: "16px", p: 4, textAlign: "center", boxShadow: "0 4px 20px rgba(0,0,0,.04)" }}>
                    <Box sx={{ width: 60, height: 60, borderRadius: "16px", background: "#EFF6FF", border: "1px solid #BFDBFE", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
                      <AccountTreeIcon sx={{ color: "#2563EB", fontSize: 32 }} />
                    </Box>
                    <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0F172A" }}>
                      Project Management Template Available
                    </Typography>
                    <Typography sx={{ fontSize: 13.5, color: "#64748B", maxWidth: 540, mx: "auto", mt: 1, lineHeight: 1.6 }}>
                      This Lead belongs to a <strong>Project Manufacturing (PROJECT)</strong> organization. You can attach a standard Pre-Sales / Lead Management template to manage stages, WBS work packages, and timeline execution.
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AccountTreeIcon sx={{ fontSize: 16 }} />}
                      onClick={() => setAttachTemplateModalOpen(true)}
                      sx={{
                        mt: 3,
                        background: "linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)",
                        textTransform: "none",
                        borderRadius: "10px",
                        fontSize: "14px",
                        fontWeight: 800,
                        px: 3.5,
                        py: 1.2,
                        boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
                        "&:hover": { background: "linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 100%)" }
                      }}
                    >
                      Attach Project Management Template
                    </Button>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>

        <TaskModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} onSave={(f) => addActivity(f, "task")} />
        <CallModal open={callModalOpen} onClose={() => setCallModalOpen(false)} onSave={(f) => addActivity(f, "call")} contactName={selected?.lead_name} />
        <MeetingModal open={meetingModalOpen} onClose={() => setMeetingModalOpen(false)} onSave={(f) => addActivity(f, "meeting")} contactName={selected?.lead_name} />
        <ProductModal open={productModalOpen} onClose={() => setProductModalOpen(false)} onSave={addProduct} productList={productList} />
        <CampaignModal open={campaignModalOpen} onClose={() => setCampaignModalOpen(false)} onSave={addCampaign} campaignTypes={CAMPAIGN_TYPES} campaignStatuses={CAMPAIGN_STATUSES} />
        {bantDialogKey && <BantEditDialog open={!!bantDialogKey} bantKey={bantDialogKey} bantData={bantData[bantDialogKey] || {}} onClose={() => setBantDialogKey(null)} onSave={saveBant} />}
        <DeleteConfirmDialog open={deleteConfirm.open} onClose={() => setDeleteConfirm({ open: false, leadId: null })} onConfirm={confirmDelete} />

        {/* ── Approve Lead Confirmation Dialog ── */}
        <Dialog
          open={approveConfirmOpen}
          onClose={() => !approveLoading && setApproveConfirmOpen(false)}
          maxWidth="xs" fullWidth
          PaperProps={{ sx: { borderRadius: "16px", overflow: "hidden", boxShadow: "0 24px 64px rgba(0,0,0,.18)" } }}
        >
          <Box sx={{ background: "linear-gradient(135deg,#ECFDF5,#D1FAE5)", px: 3, py: 2.2, borderBottom: "1px solid #A7F3D0", display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg,#059669,#10B981)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <ThumbUpAltOutlinedIcon sx={{ color: "#fff", fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#065F46", lineHeight: 1.2 }}>Approve Lead</Typography>
              <Typography sx={{ fontSize: "11.5px", color: "#059669", mt: 0.2 }}>Confirm qualification approval</Typography>
            </Box>
          </Box>
          <Box sx={{ px: 3, py: 2.5 }}>
            <Typography sx={{ fontSize: "13.5px", color: "#374151", lineHeight: 1.65, mb: 1.5 }}>
              Are you sure you want to approve{" "}
              <strong style={{ color: "#111827" }}>{selected?.lead_name || "this lead"}</strong>?
              <br />
              The qualification status will be set to <strong style={{ color: "#059669" }}>Approved</strong> and logged in the timeline.
            </Typography>
            {selected?.qualification_status && selected.qualification_status !== "Approved" && (
              <Box sx={{ px: 1.5, py: 1, borderRadius: "8px", background: "#FEF9C3", border: "1px solid #FCD34D", display: "flex", alignItems: "center", gap: 1 }}>
                <Typography sx={{ fontSize: "13px" }}>⚠️</Typography>
                <Typography sx={{ fontSize: "12px", color: "#92400E" }}>
                  Current status: <strong>{selected.qualification_status}</strong>
                </Typography>
              </Box>
            )}
          </Box>
          <Box sx={{ px: 3, pb: 2.5, display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
            <Button
              onClick={() => setApproveConfirmOpen(false)}
              disabled={approveLoading}
              sx={{ textTransform: "none", borderRadius: "9px", fontSize: "13px", color: "#6B7280", border: "1px solid #E5E7EB", px: 2.5, fontWeight: 600, "&:hover": { background: "#F9FAFB" } }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleApproveLead}
              disabled={approveLoading}
              startIcon={approveLoading
                ? <CircularProgress size={13} sx={{ color: "#fff" }} />
                : <CheckCircleIcon sx={{ fontSize: 15 }} />}
              sx={{
                textTransform: "none", borderRadius: "9px", fontSize: "13px", fontWeight: 700, px: 3,
                background: "linear-gradient(135deg,#16a34a,#15803d)",
                "&:hover": { background: "linear-gradient(135deg,#15803d,#166534)", boxShadow: "0 4px 14px rgba(22,163,74,0.4)" },
                "&.Mui-disabled": { background: "#9CA3AF", color: "#fff" },
                boxShadow: "0 2px 8px rgba(22,163,74,0.3)", color: "#fff",
              }}
            >
              {approveLoading ? "Approving…" : "Yes, Approve"}
            </Button>
          </Box>
        </Dialog>

        {/* ── Attach Project Management Template Modal ── */}
        <AttachProjectTemplateModal
          open={attachTemplateModalOpen}
          onClose={() => setAttachTemplateModalOpen(false)}
          lead={selected}
          currentAttachment={leadPmAttachment?.attachment}
          onAttached={handlePmTemplateAttached}
          onOpenPreview={(tpl) => setPreviewTemplateModalData(tpl)}
        />

        {/* ── Convert to Project Manufacturing Workspace Modal ── */}
        <Dialog
          open={convertProjectModalOpen}
          onClose={() => !convertingProject && setConvertProjectModalOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.35)",
            }
          }}
        >
          {/* Header */}
          <Box
            sx={{
              background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 60%, #2563EB 100%)",
              px: 3,
              py: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: "#fff",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.8 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 14px rgba(16, 185, 129, 0.4)",
                  flexShrink: 0,
                }}
              >
                <RocketLaunchIcon sx={{ color: "#fff", fontSize: 24 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>
                  Convert to Project Manufacturing Workspace
                </Typography>
                <Typography sx={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.8)", mt: 0.3 }}>
                  Launch full Engineering, BOM, Routing &amp; Execution Workspace
                </Typography>
              </Box>
            </Box>
            <IconButton
              size="small"
              disabled={convertingProject}
              onClick={() => setConvertProjectModalOpen(false)}
              sx={{ color: "rgba(255, 255, 255, 0.7)", "&:hover": { color: "#fff", background: "rgba(255, 255, 255, 0.1)" } }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Content */}
          <DialogContent sx={{ p: 3, background: "#FAFBFD" }}>
            {/* Lead Snapshot Box */}
            <Box
              sx={{
                p: 2.2,
                borderRadius: "14px",
                background: "#fff",
                border: "1px solid #E2E8F0",
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                mb: 2.5,
              }}
            >
              <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", mb: 1.2 }}>
                Source Lead &amp; Attached Pre-Sales Blueprint
              </Typography>

              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                <Box>
                  <Typography sx={{ fontSize: "11px", color: "#94A3B8" }}>Lead Name / Customer</Typography>
                  <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#1E293B" }}>
                    {selected?.lead_name || "N/A"}
                  </Typography>
                </Box>
                <Box>
                  <Typography sx={{ fontSize: "11px", color: "#94A3B8" }}>Company</Typography>
                  <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#1E293B" }}>
                    {selected?.company || "N/A"}
                  </Typography>
                </Box>
                <Box sx={{ gridColumn: "span 2", pt: 1, borderTop: "1px dashed #E2E8F0" }}>
                  <Typography sx={{ fontSize: "11px", color: "#94A3B8", mb: 0.5 }}>Pre-Sales Template Flow</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <Chip
                      size="small"
                      label={leadPmAttachment?.attachment?.templateName || "CD Power Standard Flow"}
                      sx={{ background: "#EFF6FF", color: "#1E40AF", fontWeight: 700, fontSize: "11.5px", border: "1px solid #BFDBFE" }}
                    />
                    <Chip
                      size="small"
                      label={`${leadPmAttachment?.attachment?.totalActivities || 20} Stages`}
                      sx={{ background: "#F1F5F9", color: "#475569", fontWeight: 600, fontSize: "11px" }}
                    />
                    <Chip
                      size="small"
                      label={`${leadPmAttachment?.attachment?.totalTasks || 53} WBS Tasks`}
                      sx={{ background: "#F1F5F9", color: "#475569", fontWeight: 600, fontSize: "11px" }}
                    />
                    <Chip
                      size="small"
                      label={`~${leadPmAttachment?.attachment?.estTotalDays || 67} Days`}
                      sx={{ background: "#ECFDF5", color: "#065F46", fontWeight: 600, fontSize: "11px" }}
                    />
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Form Inputs */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {/* Project Name (Point 1) */}
              <TextField
                fullWidth
                size="small"
                label="Project Name"
                value={convertProjectData.projectName}
                onChange={(e) => setConvertProjectData({ ...convertProjectData, projectName: e.target.value })}
                disabled={convertingProject}
                placeholder="e.g. TCS - Project Execution"
                InputProps={{
                  sx: { borderRadius: "10px", fontSize: "13.5px", background: "#fff" }
                }}
              />

              {/* Project Manager Name & Priority (Point 2) */}
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                <FormControl fullWidth size="small">
                  <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#475569", mb: 0.5 }}>
                    Project Manager Name
                  </Typography>
                  <Select
                    value={
                      convertProjectData.projectManagerName ||
                      localStorage.getItem("fullname") ||
                      localStorage.getItem("fullName") ||
                      localStorage.getItem("shortName") ||
                      localStorage.getItem("username") ||
                      (orgUsers.length > 0 ? orgUsers[0] : "Admin")
                    }
                    onChange={(e) => setConvertProjectData({ ...convertProjectData, projectManagerName: e.target.value })}
                    disabled={convertingProject}
                    sx={{ borderRadius: "10px", fontSize: "13.5px", background: "#fff" }}
                  >
                    {getStorageUserList().map((u) => (
                      <MenuItem key={u} value={u} sx={{ fontSize: "13px", fontWeight: 600 }}>
                        {u}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth size="small">
                  <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#475569", mb: 0.5 }}>
                    Priority
                  </Typography>
                  <Select
                    value={convertProjectData.priority}
                    onChange={(e) => setConvertProjectData({ ...convertProjectData, priority: e.target.value })}
                    disabled={convertingProject}
                    sx={{ borderRadius: "10px", fontSize: "13.5px", background: "#fff" }}
                  >
                    <MenuItem value="LOW">🟢 Low</MenuItem>
                    <MenuItem value="MEDIUM">🟡 Medium</MenuItem>
                    <MenuItem value="HIGH">🟠 High (Default)</MenuItem>
                    <MenuItem value="CRITICAL">🔴 Critical / Urgent</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#475569", mb: 0.5 }}>
                    Target Kickoff
                  </Typography>
                  <Box
                    sx={{
                      height: "40px",
                      display: "flex",
                      alignItems: "center",
                      px: 1.5,
                      borderRadius: "10px",
                      background: "#F1F5F9",
                      border: "1px solid #CBD5E1",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#334155",
                    }}
                  >
                    ⚡ Immediate / Ready
                  </Box>
                </Box>
              </Box>

              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Project Scope &amp; Execution Notes"
                value={convertProjectData.notes}
                onChange={(e) => setConvertProjectData({ ...convertProjectData, notes: e.target.value })}
                disabled={convertingProject}
                placeholder="Add project specifications or handover notes..."
                InputProps={{
                  sx: { borderRadius: "10px", fontSize: "13px", background: "#fff" }
                }}
              />
            </Box>

            {/* Automated Workspace Provisions */}
            <Box
              sx={{
                mt: 2.5,
                p: 1.8,
                borderRadius: "12px",
                background: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)",
                border: "1px solid #86EFAC",
                display: "flex",
                flexDirection: "column",
                gap: 0.8,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CheckCircleIcon sx={{ fontSize: 16, color: "#16A34A" }} />
                <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#166534" }}>
                  Automated Workspace Provisions
                </Typography>
              </Box>
              <Typography sx={{ fontSize: "11.5px", color: "#14532D", lineHeight: 1.5, pl: 3 }}>
                • WBS Activities &amp; Tasks cloned from Pre-Sales blueprint<br />
                • Multi-Level Engineering BOM, Routing &amp; Drawings Vault linked<br />
                • Direct transition into Live Execution, Shop Floor &amp; Real-time Costing
              </Typography>
            </Box>
          </DialogContent>

          {/* Actions */}
          <DialogActions
            sx={{
              px: 3,
              py: 2,
              background: "#fff",
              borderTop: "1px solid #E2E8F0",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <Button
              onClick={() => setConvertProjectModalOpen(false)}
              disabled={convertingProject}
              sx={{
                textTransform: "none",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 600,
                color: "#64748B",
                px: 2.5,
                "&:hover": { background: "#F1F5F9" }
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleExecuteConvertToProject}
              disabled={convertingProject}
              startIcon={convertingProject ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : <RocketLaunchIcon sx={{ fontSize: 17 }} />}
              sx={{
                textTransform: "none",
                borderRadius: "10px",
                fontSize: "13.5px",
                fontWeight: 800,
                px: 3,
                py: 1,
                background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                boxShadow: "0 4px 14px rgba(16, 185, 129, 0.35)",
                "&:hover": {
                  background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                  boxShadow: "0 6px 20px rgba(16, 185, 129, 0.45)",
                },
                "&.Mui-disabled": {
                  background: "#94A3B8",
                  color: "#fff",
                }
              }}
            >
              {convertingProject ? "Creating Workspace & Cloning WBS..." : "Launch Project Workspace →"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ── Project Management Template Preview Modal ── */}
        {previewTemplateModalData && (
          <TemplatePreviewModal
            template={previewTemplateModalData}
            onClose={() => setPreviewTemplateModalData(null)}
          />
        )}

        <EmailComposeModal
          open={emailModal}
          onClose={() => setEmailModal(false)}
          defaultTo={selected?.email || ""}
          defaultToName={selected?.lead_name || ""}
          leadId={selected?.id}
          leadOwner={selected?.lead_owner || "Pre Sales"}
          onSent={handleEmailSent}
        />
        <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />

        {/* Activity Detail Popup */}
        <Dialog open={actDetailOpen} onClose={() => setActDetailOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "18px", overflow: "hidden" } }}>
          {actDetailItem && (() => {
            const d = actDetailItem;
            const t = d._type;
            const isCall = t === "call";
            const isTask = t === "task";
            const isMtg = t === "meeting";
            const accent = isCall ? "#16A34A" : isTask ? "#1E40AF" : "#7C3AED";
            const bgGrad = isCall ? "linear-gradient(135deg,#F0FDF4,#DCFCE7)" : isTask ? "linear-gradient(135deg,#EFF6FF,#DBEAFE)" : "linear-gradient(135deg,#FDF4FF,#F3E8FF)";
            const borderC = isCall ? "#86EFAC" : isTask ? "#BFDBFE" : "#C4B5FD";
            const icon = isCall ? "📞" : isTask ? "⚡" : "📅";
            const titleText = isCall ? (d.subject || d.contact_name || "Call Details") : isTask ? (d.subject || "Task Details") : (d.title || "Meeting Details");

            const DRow = ({ label, value }) => value ? (
              <Box sx={{ display: "flex", gap: 1.5, py: 0.9, borderBottom: "1px solid #F1F5F9", "&:last-child": { borderBottom: "none" } }}>
                <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em", minWidth: 95, flexShrink: 0, pt: 0.2 }}>{label}</Typography>
                <Typography sx={{ fontSize: "13px", color: "#1E293B", fontWeight: 500, flex: 1, wordBreak: "break-word" }}>{value}</Typography>
              </Box>
            ) : null;

            return (
              <>
                <Box sx={{ px: 2.5, py: 2, background: bgGrad, borderBottom: `1px solid ${borderC}`, display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Typography sx={{ fontSize: 24 }}>{icon}</Typography>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: "15px", fontWeight: 800, color: accent, lineHeight: 1.2 }}>{titleText}</Typography>
                    <Typography sx={{ fontSize: "11px", color: "#64748B", mt: 0.3, textTransform: "capitalize" }}>{t} Details</Typography>
                  </Box>
                  <IconButton size="small" onClick={() => setActDetailOpen(false)} sx={{ color: "#94A3B8", "&:hover": { color: "#1E293B" } }}><CloseIcon sx={{ fontSize: 17 }} /></IconButton>
                </Box>
                <DialogContent sx={{ px: 2.5, py: 2 }}>
                  {isCall && (
                    <Box>
                      <DRow label="Subject" value={d.subject} />
                      <DRow label="Contact" value={d.contact_name} />
                      <DRow label="Call Type" value={d.call_type} />
                      <DRow label="Status" value={d.status} />
                      <DRow label="Date & Time" value={d.call_date ? new Date(d.call_date).toLocaleString() : null} />
                      <DRow label="Duration" value={d.duration_min ? `${d.duration_min} min` : null} />
                      <DRow label="Owner" value={d.call_owner || d.owner} />
                      <DRow label="Notes" value={d.notes || d.agenda} />
                    </Box>
                  )}
                  {isTask && (
                    <Box>
                      <DRow label="Subject" value={d.subject} />
                      <DRow label="Status" value={d.status} />
                      <DRow label="Priority" value={d.priority} />
                      <DRow label="Due Date" value={d.due_date} />
                      <DRow label="Owner" value={d.task_owner || d.owner} />
                      <DRow label="Description" value={d.description} />
                    </Box>
                  )}
                  {isMtg && (
                    <Box>
                      <DRow label="Title" value={d.title} />
                      <DRow label="Type" value={d.meeting_type} />
                      <DRow label="Status" value={d.status} />
                      <DRow label="Date" value={d.meeting_date ? new Date(d.meeting_date).toLocaleString() : null} />
                      <DRow label="Location" value={d.location} />
                      <DRow label="Owner" value={d.presales || d.owner} />
                      <DRow label="Contact" value={d.contact} />
                      <DRow label="Agenda" value={d.notes || d.agenda} />
                    </Box>
                  )}
                </DialogContent>
                <DialogActions sx={{ px: 2.5, pb: 2 }}>
                  <Button onClick={() => setActDetailOpen(false)} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B", border: "1px solid #E2E8F0", px: 3, fontSize: "13px" }}>Close</Button>
                </DialogActions>
              </>
            );
          })()}
        </Dialog>
      </Box>
    );
  }

  /* ══════════════════════════════════════════════════════
     LIST VIEW
  ══════════════════════════════════════════════════════ */
  const leadsCSS = `
    .lv-wrap { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: linear-gradient(180deg, #F3F6FD 0%, #F7F9FC 100%); min-height: calc(100vh - 64px); padding: 20px 24px 32px; }
    .lv-banner { background: linear-gradient(135deg, #1E1B4B 0%, #4338CA 52%, #0284C7 100%); border-radius: 16px; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; position: relative; overflow: hidden; margin-bottom: 16px; box-shadow: 0 10px 28px rgba(67,56,202,0.22); }
    .lv-banner::before { content:''; position:absolute; top:-55px; right:-45px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,.07); }
    .lv-banner-left { display:flex; align-items:center; gap:14px; }
    .lv-banner-icon { width:46px; height:46px; background:rgba(255,255,255,.15); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:21px; border:1px solid rgba(255,255,255,.22); }
    .lv-banner-title { font-size:20px; font-weight:800; color:#fff; letter-spacing:-0.02em; }
    .lv-banner-sub { font-size:12px; color:rgba(255,255,255,.72); margin-top:2px; }
    .lv-banner-actions { display:flex; gap:10px; align-items:center; position:relative; z-index:1; }
    .lv-btn-new { background:#fff; color:#4338CA; font-family:inherit; font-size:12.5px; font-weight:700; padding:8px 16px; border-radius:9px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; box-shadow:0 2px 8px rgba(15,23,42,.12); transition:all .16s; }
    .lv-btn-new:hover { transform:translateY(-1px); box-shadow:0 4px 14px rgba(15,23,42,.18); }
    .lv-btn-upload { background:rgba(255,255,255,.14); color:#fff; font-family:inherit; font-size:12px; font-weight:600; padding:8px 14px; border-radius:9px; border:1px solid rgba(255,255,255,.32); cursor:pointer; display:flex; align-items:center; gap:6px; transition:all .16s; }
    .lv-btn-upload:hover { background:rgba(255,255,255,.24); }
    .lv-tabs { display:inline-flex; background:#fff; border:1px solid #E5E7EB; border-radius:11px; padding:3px; margin-bottom:16px; gap:3px; }
    .lv-tab { padding:6px 14px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600; color:#64748B; background:transparent; border:none; transition:all .15s; white-space:nowrap; font-family:inherit; }
    .lv-tab:hover:not(.active) { color:#0F172A; background:#F8FAFC; }
    .lv-tab.active { background:linear-gradient(135deg,#4F46E5,#6366F1); color:#fff; box-shadow:0 2px 6px rgba(79,70,229,.28); }
    .lv-kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:16px; }
    .lv-kpi { background:#fff; border:1px solid #E5E7EB; border-radius:13px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; box-shadow:0 1px 3px rgba(15,23,42,.04); transition:transform .16s, box-shadow .16s; }
    .lv-kpi:hover { transform:translateY(-2px); box-shadow:0 6px 18px rgba(15,23,42,.07); }
    .lv-kpi.blue   { border-top:3px solid #4F46E5; }
    .lv-kpi.green  { border-top:3px solid #059669; }
    .lv-kpi.purple { border-top:3px solid #7C3AED; }
    .lv-kpi.amber  { border-top:3px solid #D97706; }
    .lv-kpi-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:.05em; }
    .lv-kpi-value { font-size:24px; font-weight:800; color:#0F172A; line-height:1.1; margin:5px 0 3px; font-variant-numeric:tabular-nums; }
    .lv-kpi-sub   { font-size:11px; color:#94A3B8; font-weight:500; }
    .lv-kpi-icon  { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:17px; flex-shrink:0; }
    .lv-kpi.blue .lv-kpi-icon   { background:#EEF2FF; }
    .lv-kpi.green .lv-kpi-icon  { background:#ECFDF5; }
    .lv-kpi.purple .lv-kpi-icon { background:#F5F3FF; }
    .lv-kpi.amber .lv-kpi-icon  { background:#FFFBEB; }
    .lv-layout { display:flex; gap:16px; }
    .lv-sidebar { width:256px; flex-shrink:0; background:#fff; border-radius:14px; border:1px solid #E5E7EB; box-shadow:0 1px 3px rgba(15,23,42,.04); overflow:hidden; display:flex; flex-direction:column; }
    .lv-sidebar-section { padding:14px 16px; border-bottom:1px solid #F1F5F9; }
    .lv-sidebar-section:last-child { border-bottom:none; }
    .lv-search-box { display:flex; align-items:center; gap:8px; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:8px 12px; transition:all .15s; }
    .lv-search-box:focus-within { border-color:#4F46E5; background:#fff; box-shadow:0 0 0 3px rgba(79,70,229,.1); }
    .lv-search-box input { border:none; outline:none; background:transparent; font-family:inherit; font-size:13px; color:#0F172A; width:100%; }
    .lv-search-icon { color:#94A3B8; display:flex; flex-shrink:0; }
    .lv-sidebar-title { font-size:11px; font-weight:800; color:#0F172A; text-transform:uppercase; letter-spacing:.06em; margin-bottom:10px; display:flex; align-items:center; justify-content:space-between; cursor:pointer; }
    .lv-filter-item { display:flex; align-items:center; justify-content:space-between; padding:6px 8px; border-radius:7px; cursor:pointer; transition:background .12s; margin-bottom:2px; }
    .lv-filter-item:hover { background:#EEF2FF; }
    .lv-filter-item.active { background:#EEF2FF; }
    .lv-filter-label { font-size:12px; color:#475569; font-weight:500; }
    .lv-filter-label.active { color:#4F46E5; font-weight:700; }
    .lv-filter-count { font-size:10px; font-weight:700; color:#fff; background:#4F46E5; padding:1px 7px; border-radius:10px; min-width:22px; text-align:center; }
    .lv-filter-divider { height:1px; background:#F1F5F9; margin:8px 0; }
    .lv-view-toggle { display:flex; gap:4px; }
    .lv-view-btn { background:none; border:1.5px solid #E2E8F0; border-radius:7px; padding:5px 8px; cursor:pointer; color:#94A3B8; display:flex; align-items:center; transition:all .12s; }
    .lv-view-btn.active { background:#4F46E5; border-color:#4F46E5; color:#fff; }
    .lv-check-item { display:flex; align-items:center; gap:8px; padding:5px 8px; border-radius:7px; cursor:pointer; transition:background .12s; margin-bottom:2px; }
    .lv-check-item:hover { background:#F8FAFC; }
    .lv-check-item.checked { background:#EEF2FF; }
    .lv-checkbox { width:14px; height:14px; border-radius:3px; border:1.5px solid #CBD5E1; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:#fff; }
    .lv-checkbox.checked { background:#4F46E5; border-color:#4F46E5; }
    .lv-clear-link { font-size:11px; color:#DC2626; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:4px; margin-top:6px; }
    .lv-main { flex:1; min-width:0; display:flex; flex-direction:column; }
    .lv-card { background:#fff; border-radius:14px; border:1px solid #E5E7EB; box-shadow:0 1px 3px rgba(15,23,42,.04); overflow:hidden; flex:1; }
    .lv-card-toolbar { padding:12px 18px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; }
    .lv-toolbar-left { display:flex; align-items:center; gap:8px; }
    .lv-toolbar-title { font-size:13.5px; font-weight:700; color:#0F172A; }
    .lv-count-badge { background:#EEF2FF; color:#4F46E5; font-size:10.5px; font-weight:700; padding:2px 8px; border-radius:20px; }
    .lv-tbl-wrap { overflow-x:auto; }
    .lv-tbl { width:100%; border-collapse:collapse; }
    .lv-tbl thead { background:#FAFBFD; }
    .lv-tbl th { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:.06em; padding:10px 14px; text-align:left; border-bottom:1px solid #E5E7EB; white-space:nowrap; }
    .lv-tbl th.center { text-align:center; }
    .lv-tbl td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
    .lv-tbl tr:last-child td { border-bottom:none; }
    .lv-tbl tr:hover td { background:#F8FAFF; cursor:pointer; }
    .lv-tbl th:first-child, .lv-tbl td:first-child { padding-left:18px; }
    .lv-td-center { text-align:center; }
    .lv-mono { font-family:monospace; font-size:12px; color:#059669; font-weight:700; }
    .lv-owner-cell { display:flex; align-items:center; gap:10px; }
    .lv-avatar { width:34px; height:34px; border-radius:50%; font-size:13px; font-weight:700; color:#fff; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .lv-avatar-sm { width:28px; height:28px; border-radius:50%; font-size:11px; font-weight:700; color:#fff; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .lv-lead-name { font-weight:600; font-size:13px; color:#4F46E5; }
    .lv-email-text { font-size:13px; color:#2563EB; }
    .lv-text-muted { font-size:13px; color:#64748B; }
    .lv-status-chip { display:inline-flex; align-items:center; font-size:11px; font-weight:700; padding:3px 10px; border-radius:20px; color:#fff; white-space:nowrap; }
    .lv-actions { display:flex; gap:3px; justify-content:center; }
    .lv-btn-icon { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:6px; transition:background .12s; }
    .lv-btn-icon:hover { background:#F1F5F9; }
    .lv-btn-icon.edit:hover { background:#EEF2FF; }
    .lv-btn-icon.convert:hover { background:#ECFDF5; }
    .lv-btn-icon.del:hover { background:#FEF2F2; }
    .lv-btn-icon.score:hover { background:#F5F3FF; }
    .lv-pagination { padding:12px 18px; border-top:1px solid #F1F5F9; display:flex; align-items:center; gap:10px; font-size:12px; color:#64748B; }
    .lv-page-info { flex:1; }
    .lv-page-controls { display:flex; align-items:center; gap:5px; }
    .lv-page-btn { background:none; border:1px solid #E2E8F0; color:#475569; font-family:inherit; font-size:12px; font-weight:600; padding:4px 10px; border-radius:6px; cursor:pointer; transition:all .12s; }
    .lv-page-btn:hover:not(:disabled) { background:#F1F5F9; border-color:#CBD5E1; }
    .lv-page-btn:disabled { opacity:.4; cursor:not-allowed; }
    .lv-page-btn.active { background:#4F46E5; color:#fff; border-color:#4F46E5; }
    .lv-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px; padding:16px; }
    .lv-grid-card { background:#fff; border:1px solid #E5E7EB; border-radius:14px; overflow:hidden; cursor:pointer; transition:all .2s; box-shadow:0 1px 4px rgba(15,23,42,.05); }
    .lv-grid-card:hover { box-shadow:0 10px 24px rgba(15,23,42,.1); transform:translateY(-2px); }
    .lv-grid-card-stripe { height:4px; }
    .lv-grid-card-body { padding:18px; }
    .lv-grid-card-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:14px; }
    .lv-grid-info-row { display:flex; align-items:center; gap:8px; margin-bottom:6px; font-size:12.5px; color:#64748B; }
    .lv-grid-info-icon { color:#4F46E5; display:flex; flex-shrink:0; }
    .lv-grid-card-footer { display:flex; gap:8px; margin-top:14px; padding-top:12px; border-top:1px solid #F1F5F9; }
    .lv-grid-btn { flex:1; padding:6px 10px; border-radius:8px; font-family:inherit; font-size:12px; font-weight:700; cursor:pointer; border:none; transition:all .15s; }
    .lv-grid-btn.edit    { background:#EEF2FF; color:#4F46E5; }
    .lv-grid-btn.convert { background:#ECFDF5; color:#059669; }
    .lv-grid-btn.del     { background:#FEF2F2; color:#DC2626; border-radius:8px; padding:6px 10px; }
    .lv-grid-btn.score   { background:#F5F3FF; color:#7C3AED; border-radius:8px; padding:6px 10px; }
    .lv-empty { text-align:center; padding:60px 20px; color:#94A3B8; }
    .lv-empty-icon { font-size:40px; margin-bottom:12px; }
    .lv-empty-text { font-size:13px; }
  `;

  const totalLeads = leads.length;
  const convertedCount = leads.filter(l => l.status === "Converted").length;
  const newCount = leads.filter(l => l.status === "New" || l.status === "Not Contacted").length;
  const filteredCount = filtered.length;
  const totalPages = Math.ceil(filtered.length / ROWS) || 1;
  const statusColors = { "Not Contacted": "#607D8B", "Potential Dealer": "#2E7D32", "Contacted": "#1565C0", "Qualified": "#E65100", "New": "#6A1B9A", "Lost": "#C62828", "Converted": "#00796B" };
  const getStatusColor = (s) => statusColors[s] || "#546E7A";

  return (
    <div className="lv-wrap">
      <style>{leadsCSS}</style>

      <div className="lv-banner">
        <div className="lv-banner-left">
          <div className="lv-banner-icon">📊</div>
          <div>
            <div className="lv-banner-title">Leads</div>
            <div className="lv-banner-sub">Manage &amp; track all CRM leads</div>
          </div>
        </div>
        <div className="lv-banner-actions">
          <button className="lv-btn-upload" onClick={() => setBulkUploadOpen(true)}>⬆ Bulk Upload</button>
          <button className="lv-btn-new" onClick={doAdd}>+ Create Lead</button>
        </div>
      </div>

      <div className="lv-tabs" style={{ overflowX: "auto" }}>
        {TABS.map((t, i) => (<button key={t} className={`lv-tab${tab === i ? " active" : ""}`} onClick={() => setTab(i)}>{t}</button>))}
      </div>

      <div className="lv-kpi-row">
        <div className="lv-kpi blue"><div><div className="lv-kpi-label">Total Leads</div><div className="lv-kpi-value">{totalLeads}</div><div className="lv-kpi-sub">All records</div></div><div className="lv-kpi-icon">📋</div></div>
        <div className="lv-kpi green"><div><div className="lv-kpi-label">Converted</div><div className="lv-kpi-value">{convertedCount}</div><div className="lv-kpi-sub">Successfully closed</div></div><div className="lv-kpi-icon">✅</div></div>
        <div className="lv-kpi purple"><div><div className="lv-kpi-label">New / Uncontacted</div><div className="lv-kpi-value">{newCount}</div><div className="lv-kpi-sub">Needs follow-up</div></div><div className="lv-kpi-icon">🆕</div></div>
        <div className="lv-kpi amber"><div><div className="lv-kpi-label">Filtered Results</div><div className="lv-kpi-value">{filteredCount}</div><div className="lv-kpi-sub">Matching current view</div></div><div className="lv-kpi-icon">🔍</div></div>
      </div>

      <div className="lv-layout">
        <div className="lv-sidebar">
          <div className="lv-sidebar-section">
            <div className="lv-search-box">
              <span className="lv-search-icon">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              </span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads…" />
              {search && (<span style={{ cursor: "pointer", color: "#94A3B8", display: "flex" }} onClick={() => setSearch("")}><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></span>)}
            </div>
          </div>

          <div className="lv-sidebar-section" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748B" }}>View</span>
            <div className="lv-view-toggle">
              <button className={`lv-view-btn${viewMode === "table" ? " active" : ""}`} onClick={() => setViewMode("table")} title="Table"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg></button>
              <button className={`lv-view-btn${viewMode === "grid" ? " active" : ""}`} onClick={() => setViewMode("grid")} title="Grid"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="4" /><rect x="3" y="10" width="18" height="4" /><rect x="3" y="17" width="18" height="4" /></svg></button>
            </div>
          </div>

          <div className="lv-sidebar-section" style={{ flex: 1, overflowY: "auto" }}>
            <div className="lv-sidebar-title" onClick={() => setSavedOpen(p => !p)}>
              Saved Filters <span style={{ fontSize: "12px", color: "#94A3B8" }}>{savedOpen ? "▲" : "▼"}</span>
            </div>
            {savedOpen && (
              savedFiltersLoading
                ? <div style={{ display: "flex", justifyContent: "center", padding: "16px" }}><div style={{ width: 20, height: 20, border: "3px solid #E2E8F0", borderTopColor: "#2563EB", borderRadius: "50%", animation: "lv-rotate .7s linear infinite" }} /></div>
                : (() => {
                  if (savedFilters.length > 0) {
                    return (<>
                      {savedFilters.map(f => {
                        const label = f.label || f.name;
                        const isActive = activeSavedFilter?.id === f.id || (!f.id && activeSavedFilter?.label === label);
                        return (
                          <div key={f.id || label} className={`lv-filter-item${isActive ? " active" : ""}`} style={{ position: "relative" }}>
                            <span className={`lv-filter-label${isActive ? " active" : ""}`} style={{ flex: 1, cursor: "pointer" }}
                              onClick={() => isActive ? applySavedFilterFromSidebar(null) : applySavedFilterFromSidebar(f)}>{label}</span>
                            {f.id && <button title="Delete" onClick={async (e) => {
                              e.stopPropagation();
                              try { await api.delete(`/Leads/saved-filters/${f.id}`); setSavedFilters(prev => prev.filter(x => x.id !== f.id)); if (isActive) setActiveSavedFilter(null); } catch {}
                            }} style={{ background: "none", border: "none", cursor: "pointer", color: "#CBD5E1", padding: "0 2px", display: "flex", alignItems: "center" }}>
                              <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /></svg>
                            </button>}
                          </div>
                        );
                      })}
                      {activeSavedFilter && (<div className="lv-clear-link" onClick={() => setActiveSavedFilter(null)}><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>Clear filter</div>)}
                    </>);
                  }
                  // Fallback: auto-generated filters from data
                  const sg = leads.reduce((a, l) => { if (l.status) a[l.status] = (a[l.status] || 0) + 1; return a; }, {});
                  const og = leads.reduce((a, l) => { if (l.lead_owner) a[l.lead_owner] = (a[l.lead_owner] || 0) + 1; return a; }, {});
                  const fallback = [...Object.entries(sg).slice(0, 3).map(([s, c]) => ({ label: `Status: ${s}`, count: c, filter_type: "status", filter_value: s })), ...Object.entries(og).slice(0, 3).map(([o, c]) => ({ label: `Owner: ${o}`, count: c, filter_type: "owner", filter_value: o }))];
                  return (<>
                    {fallback.map(f => { const isActive = activeSavedFilter?.label === f.label; return (<div key={f.label} className={`lv-filter-item${isActive ? " active" : ""}`} onClick={() => setActiveSavedFilter(isActive ? null : f)}><span className={`lv-filter-label${isActive ? " active" : ""}`}>{f.label}</span><span className="lv-filter-count">{f.count ?? "—"}</span></div>); })}
                    {activeSavedFilter && (<div className="lv-clear-link" onClick={() => setActiveSavedFilter(null)}><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>Clear filter</div>)}
                  </>);
                })()
            )}

            <div className="lv-filter-divider" />

            <div className="lv-sidebar-title" onClick={() => setSysOpen(p => !p)}>
              System Filters <span style={{ fontSize: "12px", color: "#94A3B8" }}>{sysOpen ? "▲" : "▼"}</span>
            </div>
            {sysOpen && (
              <>
                {SYS_FILTERS.map(f => { const checked = !!sysFilters[f]; return (<div key={f} className={`lv-check-item${checked ? " checked" : ""}`} onClick={() => setSysFilters(p => ({ ...p, [f]: !p[f] }))}><div className={`lv-checkbox${checked ? " checked" : ""}`}>{checked && <svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>}</div><span style={{ fontSize: "12px", color: checked ? "#2563EB" : "#64748B", fontWeight: checked ? 700 : 400 }}>{f}</span></div>); })}
                {Object.values(sysFilters).some(Boolean) && (<div className="lv-clear-link" onClick={() => setSysFilters({})}><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>Clear all</div>)}
              </>
            )}

            <div className="lv-filter-divider" />

            <ZohoFilter
              module="LEAD"
              fields={LEAD_FIELDS}
              api={api}
              apiFilterUrl="/Leads/filter"
              savedFiltersUrl="/Leads/saved-filters"
              onFilter={(results) => { setAdvancedFilterResults(results); setAdvancedFilterActive(true); setActiveSavedFilter(null); setSysFilters({}); }}
              onClear={() => { setAdvancedFilterActive(false); setAdvancedFilterResults([]); }}
              onSaved={(newFilter) => {
                // When a filter is saved from the "Filter by Fields" section,
                // it automatically appears in the "Saved Filters" sidebar section
                setSavedFilters(prev => {
                  const exists = prev.some(f => f.id === newFilter.id);
                  return exists ? prev : [...prev, newFilter];
                });
              }}
            />
          </div>
        </div>

        <div className="lv-main">
          <div className="lv-card">
            <div className="lv-card-toolbar">
              <div className="lv-toolbar-left">
                <span style={{ fontSize: "16px" }}>📋</span>
                <span className="lv-toolbar-title">{TABS[tab]}</span>
                <span className="lv-count-badge">{filtered.length}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {selRows.length > 0 && (<span style={{ fontSize: "12px", color: "#7C3AED", fontWeight: 600, background: "#EDE9FE", padding: "4px 10px", borderRadius: "8px" }}>{selRows.length} selected</span>)}
                {hasAiAccess && selRows.length > 0 && (
                  <button
                    onClick={() => setShowBulkSummarizer(true)}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                      color: "#fff", border: "none", borderRadius: "8px",
                      padding: "5px 14px", fontSize: "12px", fontWeight: 700,
                      cursor: "pointer", boxShadow: "0 2px 8px rgba(99,102,241,0.4)",
                    }}
                  >
                    ✨ Selected Lead Summarise
                  </button>
                )}
              </div>
            </div>

            {viewMode === "table" && (
              <div className="lv-tbl-wrap">
                <table className="lv-tbl">
                  <thead>
                    <tr>
                      <th style={{ width: 42 }}><input type="checkbox" checked={allSel} onChange={toggleAll} style={{ cursor: "pointer", accentColor: "#2563EB" }} /></th>
                      <th>Lead Name</th><th>Lead Owner</th><th>Status</th><th>Company</th><th>Job Title</th>
                      <th>Seq No</th><th>Phone</th><th>Email</th>
                      <th className="center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0
                      ? (<tr><td colSpan={10}><div className="lv-empty"><div className="lv-empty-icon">📋</div><div className="lv-empty-text">No leads found</div></div></td></tr>)
                      : paginated.map(l => (
                        <tr key={l.id}>
                          <td onClick={e => { e.stopPropagation(); setSelRows(s => s.includes(l.id) ? s.filter(x => x !== l.id) : [...s, l.id]); }}>
                            <input type="checkbox" checked={selRows.includes(l.id)} onChange={() => { }} style={{ cursor: "pointer", accentColor: "#2563EB" }} />
                          </td>
                          <td onClick={() => doDetail(l)}><div className="lv-owner-cell"><div className="lv-avatar-sm" style={{ background: avColor(l.lead_name || "?") }}>{l.lead_name?.charAt(0)?.toUpperCase() || "?"}</div><span className="lv-lead-name">{l.lead_name || "—"}</span></div></td>
                          <td onClick={() => doDetail(l)}><div className="lv-owner-cell"><div className="lv-avatar" style={{ background: avColor(l.lead_owner || "P") }}>{(l.lead_owner || "P").charAt(0).toUpperCase()}</div><span style={{ fontSize: "13px", fontWeight: 500 }}>{l.lead_owner || "Pre-Sales"}</span></div></td>
                          <td onClick={() => doDetail(l)}><span className="lv-status-chip" style={{ background: getStatusColor(l.status) }}>{l.status || "—"}</span></td>
                          <td onClick={() => doDetail(l)} className="lv-text-muted">{l.company || "—"}</td>
                          <td onClick={() => doDetail(l)} className="lv-text-muted">{l.job_title || "—"}</td>
                          <td onClick={() => doDetail(l)} className="lv-mono">{l.sequenceNo || "—"}</td>
                          <td onClick={() => doDetail(l)} className="lv-text-muted">{l.phone || "—"}</td>
                          <td onClick={() => doDetail(l)} className="lv-email-text">{l.email || "—"}</td>
                          <td className="lv-td-center">
                            <div className="lv-actions">
                              <button className="lv-btn-icon edit" title="Edit" onClick={e => { e.stopPropagation(); doEdit(l); }} style={{ color: "#2563EB" }}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                              </button>
                              <button className="lv-btn-icon convert" title="Convert to Deal" onClick={e => { e.stopPropagation(); doConvert(l); }} style={{ color: "#16A34A" }}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>
                              </button>
                              <button className="lv-btn-icon" title="Convert to Contact" onClick={e => { e.stopPropagation(); doConvertContact(l); }} style={{ color: "#7C3AED" }}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                              </button>
                              {/* ── FIX 1: setLeadScoringOpen(true) — was "leadscore" ── */}
                              <button className="lv-btn-icon score" title="Lead Score" onClick={e => { e.stopPropagation(); setLeadScoringOpen(true); }} style={{ color: "#7C3AED" }}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>
                              </button>
                              <AuditWhoButton icon={FingerprintIcon} iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(l)} />
                              <button className="lv-btn-icon del" title="Delete" onClick={e => { e.stopPropagation(); doDel(l.id); }} style={{ color: "#DC2626" }}>
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /></svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {viewMode === "grid" && (
              <div className="lv-grid">
                {paginated.length === 0
                  ? <div className="lv-empty" style={{ gridColumn: "1/-1" }}><div className="lv-empty-icon">📋</div><div className="lv-empty-text">No leads found</div></div>
                  : paginated.map(l => {
                    const sc = getStatusColor(l.status);
                    return (
                      <div key={l.id} className="lv-grid-card" onClick={() => doDetail(l)}>
                        <div className="lv-grid-card-stripe" style={{ background: `linear-gradient(90deg, ${sc}, ${sc}99)` }} />
                        <div className="lv-grid-card-body">
                          <div className="lv-grid-card-header">
                            <div className="lv-owner-cell">
                              <div className="lv-avatar" style={{ background: avColor(l.lead_name || "?"), width: 42, height: 42, fontSize: 16 }}>{l.lead_name?.charAt(0)?.toUpperCase() || "?"}</div>
                              <div>
                                <div style={{ fontSize: "14px", fontWeight: 800, color: "#0F172A", lineHeight: 1.2 }}>{l.lead_name}</div>
                                <div style={{ fontSize: "11.5px", color: "#64748B" }}>{l.job_title || l.lead_owner || "Pre-Sales"}</div>
                              </div>
                            </div>
                            <span className="lv-status-chip" style={{ background: sc, fontSize: "10.5px" }}>{l.status || "—"}</span>
                          </div>
                          <div style={{ height: 1, background: "#F1F5F9", marginBottom: 12 }} />
                          {l.company && <div className="lv-grid-info-row"><span className="lv-grid-info-icon">🏢</span>{l.company}</div>}
                          {l.email && <div className="lv-grid-info-row"><span className="lv-grid-info-icon">✉️</span>{l.email}</div>}
                          {(l.phone || l.mobile) && <div className="lv-grid-info-row"><span className="lv-grid-info-icon">📞</span>{l.phone || l.mobile}</div>}
                          <div className="lv-grid-card-footer">
                            <button className="lv-grid-btn edit" onClick={e => { e.stopPropagation(); doEdit(l); }}>✏️ Edit</button>
                            <button className="lv-grid-btn convert" onClick={e => { e.stopPropagation(); doConvert(l); }}>🔄 Convert to Deal</button>
                            <button className="lv-grid-btn" onClick={e => { e.stopPropagation(); doConvertContact(l); }} style={{ background: "#EDE9FE", color: "#7C3AED", flex: 1, padding: "6px 10px", borderRadius: "8px", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer", border: "none" }}>👤 Convert to Contact</button>
                            {/* ── FIX 1: setLeadScoringOpen(true) ── */}
                            <button className="lv-grid-btn score" onClick={e => { e.stopPropagation(); setLeadScoringOpen(true); }} title="Lead Score">📊</button>
                            <AuditWhoButton icon={FingerprintIcon} iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(l)} />
                            <button className="lv-grid-btn del" onClick={e => { e.stopPropagation(); doDel(l.id); }}>🗑️</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            <div className="lv-pagination">
              <div className="lv-page-info">Showing {filtered.length === 0 ? "0" : `${(page - 1) * ROWS + 1}–${Math.min(page * ROWS, filtered.length)}`} of {filtered.length} leads</div>
              <div className="lv-page-controls">
                <button className="lv-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).slice(Math.max(0, page - 2), page + 3).map(n => (<button key={n} className={`lv-page-btn${n === page ? " active" : ""}`} onClick={() => setPage(n)}>{n}</button>))}
                <button className="lv-page-btn" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Lead Scoring Drawer (slides in from right) ──────────── */}
      <Drawer
        anchor="right"
        open={leadScoringOpen}
        onClose={() => setLeadScoringOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100vw", sm: "72vw", md: "62vw", lg: "55vw" },
            maxWidth: 900,
            background: "#EEF2F7",
            display: "flex",
            flexDirection: "column",
            boxShadow: "-8px 0 40px rgba(0,0,0,0.18)",
          }
        }}
      >
        {/* Drawer top bar */}
        <Box sx={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          px: 2.5, py: 1.2,
          background: "#fff",
          borderBottom: "1px solid #E2E8F0",
          flexShrink: 0,
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box sx={{ fontSize: 18 }}>📊</Box>
            <Typography sx={{ fontSize: "14px", fontWeight: 800, color: "#0F172A" }}>
              Lead Scoring Engine
            </Typography>
          </Box>
          <IconButton
            onClick={() => setLeadScoringOpen(false)}
            size="small"
            sx={{
              color: "#64748B",
              border: "1.5px solid #E2E8F0",
              borderRadius: "8px",
              p: 0.6,
              "&:hover": { background: "#F1F5F9", borderColor: "#CBD5E1" }
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        {/* Scrollable content */}
        <Box sx={{ flex: 1, overflowY: "auto" }}>
          <LeadScoring />
        </Box>
      </Drawer>

      <DeleteConfirmDialog open={deleteConfirm.open} onClose={() => setDeleteConfirm({ open: false, leadId: null })} onConfirm={confirmDelete} />
      <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
      <BulkUploadDialog
        open={bulkUploadOpen}
        onClose={() => setBulkUploadOpen(false)}
        onParsed={(_rows, successCount, failCount) => {
          load();
          show(`${successCount} lead(s) saved${failCount > 0 ? `, ${failCount} failed` : ""}!`, successCount > 0 ? "success" : "error");
        }}
      />
      {hasAiAccess && (
        <SelectedLeadsSummarizer
          open={showBulkSummarizer}
          onClose={() => setShowBulkSummarizer(false)}
          selectedIds={selRows}
          allLeads={paginated}
        />
      )}

      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </div>
  );
}
