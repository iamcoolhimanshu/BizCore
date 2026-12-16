import React, { useState, useEffect, useCallback } from "react";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ReplayIcon from "@mui/icons-material/Replay";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CloseIcon from "@mui/icons-material/Close";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import SearchIcon from "@mui/icons-material/Search";
import MapIcon from "@mui/icons-material/Map";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import QueryStatsIcon from "@mui/icons-material/QueryStats";
import LockClockIcon from "@mui/icons-material/LockClock";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import ThermostatIcon from "@mui/icons-material/Thermostat";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import RuleIcon from "@mui/icons-material/Rule";
import ScienceIcon from "@mui/icons-material/Science";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import HistoryIcon from "@mui/icons-material/History";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import EventRepeatIcon from "@mui/icons-material/EventRepeat";
import ShieldIcon from "@mui/icons-material/Shield";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PersonSearchIcon from "@mui/icons-material/PersonSearch";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ApiIcon from "@mui/icons-material/Api";
import VisibilityIcon from "@mui/icons-material/Visibility";
import StorefrontIcon from "@mui/icons-material/Storefront";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DownloadIcon from "@mui/icons-material/Download";
import DocumentScannerIcon from "@mui/icons-material/DocumentScanner";
import ExtensionIcon from "@mui/icons-material/Extension";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";
import databankApi from "../databank/databankApi";

export const leadScrapingApi = {
  configs: {
    getAll: () => API.get("/leadscraping/configs/getAll"),
    getActive: () => API.get("/leadscraping/configs/active"),
    create: (data) => API.post("/leadscraping/configs/add", data),
    update: (id, data) => API.put(`/leadscraping/configs/update/${id}`, data),
    activate: (id) => API.put(`/leadscraping/configs/activate/${id}`),
    deactivate: (id) => API.put(`/leadscraping/configs/deactivate/${id}`),
    delete: (id) => API.delete(`/leadscraping/configs/delete/${id}`),
  },
  jobs: {
    getAll: () => API.get("/leadscraping/jobs/getAll"),
    byConfig: (configId) => API.get(`/leadscraping/jobs/byConfig/${configId}`),
    start: (configId, triggeredBy) => API.post(`/leadscraping/jobs/start/${configId}`, { triggeredBy }),
    retry: (id) => API.post(`/leadscraping/jobs/${id}/retry`),
    complete: (id, data) => API.put(`/leadscraping/jobs/${id}/complete`, data),
  },
  rawLeads: {
    getAll: () => API.get("/leadscraping/raw-leads/getAll"),
    byStatus: (status) => API.get(`/leadscraping/raw-leads/status/${status}`),
    manual: (data) => API.post("/leadscraping/raw-leads/manual", data),
    validate: (id) => API.post(`/leadscraping/raw-leads/${id}/validate`),
    checkDuplicate: (id) => API.post(`/leadscraping/raw-leads/${id}/check-duplicate`),
    score: (id) => API.post(`/leadscraping/raw-leads/${id}/score`),
    convert: (id) => API.post(`/leadscraping/raw-leads/${id}/convert`),
    reject: (id, reason) => API.post(`/leadscraping/raw-leads/${id}/reject`, { reason }),
    notDuplicate: (id) => API.post(`/leadscraping/raw-leads/${id}/not-duplicate`),
    bulkImport: (batchId, records) => API.post(`/leadscraping/raw-leads/fromImport/${batchId}`, records),
  },
  formKeys: {
    getAll: () => API.get("/leadscraping/form-keys/getAll"),
    create: (data) => API.post("/leadscraping/form-keys/add", data),
    revoke: (id) => API.put(`/leadscraping/form-keys/${id}/revoke`),
    reactivate: (id) => API.put(`/leadscraping/form-keys/${id}/reactivate`),
  },
  /* ───── Business Card OCR (lead scraping method: OCR) ───── */
  businessCard: {
    status: () => API.get("/leadscraping/business-card/status"),
    scan: (formData) => API.post("/leadscraping/business-card/scan", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  },
  /* ───── Browser Extension (lead scraping method: Extension) ───── */
  extension: {
    capture: (data) => API.post("/leadscraping/extension/capture", data),
  },
  /* ───── new: Google-Maps/Directory + LinkedIn keyword/city/event collection engine ───── */
  collectionJobs: {
    getAll: () => API.get("/leadscraping/collection-jobs/getAll"),
    bySource: (sourceType) => API.get(`/leadscraping/collection-jobs/source/${sourceType}`),
    byStatus: (status) => API.get(`/leadscraping/collection-jobs/status/${status}`),
    startDirectory: (data) => API.post("/leadscraping/collection-jobs/start-directory-job", data),
    startApollo: (data) => API.post("/leadscraping/collection-jobs/start-directory-job", { ...data, sourceType: "APOLLO" }),
    startLinkedIn: (data) => API.post("/leadscraping/collection-jobs/start-linkedin-job", data),
    markRunning: (id) => API.put(`/leadscraping/collection-jobs/${id}/running`),
    markCaptchaRequired: (id) => API.put(`/leadscraping/collection-jobs/${id}/captcha-required`),
    resumeAfterCaptcha: (id) => API.put(`/leadscraping/collection-jobs/${id}/resume-after-captcha`),
    complete: (id) => API.put(`/leadscraping/collection-jobs/${id}/complete`),
    fail: (id, error) => API.put(`/leadscraping/collection-jobs/${id}/fail`, { error }),
    retry: (id) => API.post(`/leadscraping/collection-jobs/${id}/retry`),
  },
  analytics: {
    dashboard: () => API.get("/leadscraping/analytics/dashboard"),
  },
  duplicateRules: {
    getAll: () => API.get("/leadscraping/duplicate-rules/getAll"),
    create: (data) => API.post("/leadscraping/duplicate-rules/add", data),
    update: (id, data) => API.put(`/leadscraping/duplicate-rules/update/${id}`, data),
    delete: (id) => API.delete(`/leadscraping/duplicate-rules/delete/${id}`),
  },
  leadMaster: {
    getAll: () => API.get("/leadscraping/lead-master/getAll"),
    getById: (id) => API.get(`/leadscraping/lead-master/get/${id}`),
  },
  enrichment: {
    history: (leadMasterId) => API.get(`/leadscraping/enrichment/history/${leadMasterId}`),
    runAll: (leadMasterId) => API.post(`/leadscraping/enrichment/${leadMasterId}/run`),
    runProvider: (leadMasterId, provider) => API.post(`/leadscraping/enrichment/${leadMasterId}/run/${provider}`),
  },
  exportCenter: {
    csv: (params) => API.get("/leadscraping/export/csv", { params, responseType: "blob" }),
    excel: (params) => API.get("/leadscraping/export/excel", { params, responseType: "blob" }),
    json: (params) => API.get("/leadscraping/export/json", { params, responseType: "blob" }),
    history: () => API.get("/leadscraping/export/history"),
  },
  auditLogs: {
    getAll: () => API.get("/leadscraping/audit-logs/getAll"),
    byLead: (leadId) => API.get(`/leadscraping/audit-logs/lead/${leadId}`),
    byAction: (action) => API.get(`/leadscraping/audit-logs/action/${action}`),
  },
  leadAssignment: {
    getAll: () => API.get("/leadscraping/lead-assignment/getAll"),
    byLead: (leadId) => API.get(`/leadscraping/lead-assignment/byLead/${leadId}`),
    assign: (data) => API.post("/leadscraping/lead-assignment/assign", data),
    reassign: (data) => API.post("/leadscraping/lead-assignment/reassign", data),
  },
  leadActivity: {
    getAll: () => API.get("/leadscraping/lead-activity/getAll"),
    byLead: (leadId) => API.get(`/leadscraping/lead-activity/byLead/${leadId}`),
    add: (data) => API.post("/leadscraping/lead-activity/add", data),
  },
  leadAddress: {
    byLead: (leadId) => API.get(`/leadscraping/lead-address/byLead/${leadId}`),
    create: (data) => API.post("/leadscraping/lead-address/add", data),
  },
  emailCampaigns: {
    getAll: () => API.get("/leadscraping/email-campaigns/getAll"),
    create: (data) => API.post("/leadscraping/email-campaigns/add", data),
    addRecipients: (id, leadIds) => API.post(`/leadscraping/email-campaigns/${id}/recipients`, { leadIds }),
    send: (id) => API.post(`/leadscraping/email-campaigns/${id}/send`, {}),
    pause: (id) => API.put(`/leadscraping/email-campaigns/${id}/pause`),
  },
};

const PARSER_TYPES = ["HTML", "JSON_API", "CSV", "RSS"];
const TABS = [
  { key: "collect", label: "All Leads", icon: <MapIcon sx={{ fontSize: 16 }} />, desc: "Keyword + city Google Maps style, or LinkedIn event/engagement style" },
  { key: "sources", label: "Approved Sources", icon: <TravelExploreIcon sx={{ fontSize: 16 }} />, desc: "Domains & configs allowed to be scraped" },
  { key: "jobs", label: "Scraper Jobs", icon: <WorkHistoryIcon sx={{ fontSize: 16 }} />, desc: "Each run of a source, with counts" },
  { key: "pipeline", label: "Raw Lead Pipeline", icon: <Inventory2Icon sx={{ fontSize: 16 }} />, desc: "Capture → validate → dedupe → score → convert" },
  { key: "scheduler", label: "Scheduler", icon: <EventRepeatIcon sx={{ fontSize: 16 }} />, desc: "Recurring collection jobs by cron expression" },
  { key: "duplicates", label: "Duplicate Rules", icon: <RuleIcon sx={{ fontSize: 16 }} />, desc: "EMAIL / PHONE / WEBSITE / COMPANY_NAME matching rules" },
  { key: "export", label: "Export Center", icon: <FileDownloadIcon sx={{ fontSize: 16 }} />, desc: "CSV / Excel / JSON export + download history" },
];

const DIRECTORY_SOURCES = ["GOOGLE_MAPS", "INDIAMART", "JUSTDIAL", "YELLOW_PAGES", "COMPANY_WEBSITE", "APOLLO"];
/* Section 2 (Source Selection) + Section 3 (Dynamic Collection Form) of the remaining-tasks doc:
   a single pill row that switches which collection form is shown. */
const COLLECT_SOURCES = [
  { key: "GOOGLE_MAPS", label: "Google Maps", icon: <MapIcon sx={{ fontSize: 15 }} />, group: "directory" },
  { key: "LINKEDIN", label: "LinkedIn", icon: <LinkedInIcon sx={{ fontSize: 15 }} />, group: "linkedin" },
  { key: "INDIAMART", label: "IndiaMART", icon: <StorefrontIcon sx={{ fontSize: 15 }} />, group: "directory" },
  { key: "JUSTDIAL", label: "JustDial", icon: <StorefrontIcon sx={{ fontSize: 15 }} />, group: "directory" },
  { key: "CSV", label: "CSV / Excel Import", icon: <UploadFileIcon sx={{ fontSize: 15 }} />, group: "csv" },
  { key: "API", label: "API Import", icon: <ApiIcon sx={{ fontSize: 15 }} />, group: "api" },
];
const RAW_LEAD_PAGE_SIZE = 10;
const LINKEDIN_MODES = [
  { value: "EVENT_ATTENDEES", label: "Event attendees" },
  { value: "POST_ENGAGEMENT", label: "Post engagement (comments / likes)" },
  { value: "PROFILE_SEARCH", label: "Keyword / search-based profiles" },
];
const ENGAGEMENT_TYPES = ["ATTENDEES", "COMMENTS", "LIKES", "CONNECTIONS"];

const COLLECTION_STATUS_COLORS = {
  QUEUED: { bg: "#EFF6FF", color: "#1D4ED8" },
  RUNNING: { bg: "#FFF7ED", color: "#D97706" },
  CAPTCHA_REQUIRED: { bg: "#FEF2F2", color: "#DC2626" },
  COMPLETED: { bg: "#F0FDF4", color: "#059669" },
  FAILED: { bg: "#FEF2F2", color: "#DC2626" },
  CANCELLED: { bg: "#F1F5F9", color: "#64748B" },
};
const CollectionBadge = ({ text }) => {
  const s = COLLECTION_STATUS_COLORS[text] || { bg: "#F1F5F9", color: "#475569" };
  return <span className="badge" style={{ background: s.bg, color: s.color }}>{text || "—"}</span>;
};

const STATUS_COLORS = {
  CAPTURED: { bg: "#EFF6FF", color: "#1D4ED8" },
  VALIDATED: { bg: "#F0FDF4", color: "#059669" },
  INVALID: { bg: "#FEF2F2", color: "#DC2626" },
  DUPLICATE_REVIEW: { bg: "#FFF7ED", color: "#D97706" },
  REJECTED: { bg: "#F1F5F9", color: "#64748B" },
  CONVERTED: { bg: "#FAF5FF", color: "#7C3AED" },
  QUEUED: { bg: "#EFF6FF", color: "#1D4ED8" },
  RUNNING: { bg: "#FFF7ED", color: "#D97706" },
  COMPLETED: { bg: "#F0FDF4", color: "#059669" },
  FAILED: { bg: "#FEF2F2", color: "#DC2626" },
};
const Badge = ({ text }) => {
  const s = STATUS_COLORS[text] || { bg: "#F1F5F9", color: "#475569" };
  return <span className="badge" style={{ background: s.bg, color: s.color }}>{text || "—"}</span>;
};

const QUALITY_COLORS = { HOT: "#DC2626", WARM: "#D97706", COLD: "#2563EB" };

const EMPTY_CONFIG = { sourceName: "", allowedDomains: "", parserType: "HTML", selectors: "", schedule: "", rateLimit: 30, notes: "" };
const EMPTY_RAW = {
  extractedName: "", extractedEmail: "", extractedPhone: "", extractedCompany: "",
  extractedJobTitle: "", extractedWebsite: "", extractedIndustry: "", extractedCity: "",
  extractedState: "", extractedCountry: "", sourceName: "", sourceUrl: "", leadSourceCode: "MANUAL_ENTRY",
  consentEmail: false, consentPhone: false,
};
/* Fields a CSV / API import row can map onto (mirrors RawLeadCapture). */
const IMPORT_FIELDS = [
  { key: "extractedName", label: "Full name", required: true },
  { key: "extractedEmail", label: "Email" },
  { key: "extractedPhone", label: "Phone" },
  { key: "extractedCompany", label: "Company" },
  { key: "extractedJobTitle", label: "Job title" },
  { key: "extractedWebsite", label: "Website" },
  { key: "extractedIndustry", label: "Industry" },
  { key: "extractedCity", label: "City" },
  { key: "extractedState", label: "State" },
  { key: "extractedCountry", label: "Country" },
];
const EMPTY_DIRECTORY_JOB = { sourceType: "GOOGLE_MAPS", keyword: "", category: "", city: "", state: "", country: "India", numberOfLeads: 100, scheduleCron: "" };
const EMPTY_APOLLO_JOB = { sourceType: "APOLLO", keyword: "", category: "", city: "", state: "", country: "United States", numberOfLeads: 50, scheduleCron: "" };
const EMPTY_LINKEDIN_JOB = { collectionMode: "EVENT_ATTENDEES", targetUrl: "", engagementType: "ATTENDEES", keyword: "", numberOfLeads: 50, scheduleCron: "" };

/* ───────────────────── Missing-features constants ───────────────────── */
const RULE_TYPES = ["EMAIL", "PHONE", "WEBSITE", "COMPANY_NAME"];
const MATCH_TYPES = ["EXACT", "FUZZY"];
const EMPTY_RULE = { ruleName: "", ruleType: "EMAIL", priority: 100, enabled: true, matchType: "EXACT", description: "" };
const ENRICHMENT_PROVIDERS = [
  { value: "APOLLO", label: "Apollo" },
  { value: "CLEARBIT", label: "Clearbit" },
  { value: "HUNTER", label: "Hunter" },
  { value: "ZOOMINFO", label: "ZoomInfo" },
];
const EXPORT_FORMATS = [
  { value: "csv", label: "CSV", icon: "📄" },
  { value: "excel", label: "Excel", icon: "📊" },
  { value: "json", label: "JSON", icon: "🧾" },
];

/* ───────────────────── small UI helpers ───────────────────── */
const Field = ({ label, children, wide, req }) => (
  <div className={`form-group ${wide ? "wide" : ""}`}>
    <label className="form-label">{label}{req && <span className="req">*</span>}</label>
    {children}
  </div>
);

const BtnSpinner = () => <span className="btn-spinner" />;

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

/* ───────────────────── lightweight inline SVG charts (no external deps) ───────────────────── */
const PIE_COLORS = ["#DC2626", "#D97706", "#2563EB", "#059669", "#7C3AED", "#0EA5E9", "#EC4899"];
const PieChart = ({ data, size = 160 }) => {
  const entries = Object.entries(data).filter(([, v]) => v > 0);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (!total) return <div className="sub-text" style={{ padding: "12px 0" }}>No data yet</div>;
  let angle = 0;
  const r = size / 2;
  const slices = entries.map(([label, value], i) => {
    const frac = value / total;
    const start = angle;
    angle += frac * 360;
    const end = angle;
    const large = end - start > 180 ? 1 : 0;
    const toXY = (deg) => [r + r * Math.cos((Math.PI * (deg - 90)) / 180), r + r * Math.sin((Math.PI * (deg - 90)) / 180)];
    const [x1, y1] = toXY(start);
    const [x2, y2] = toXY(end);
    return { d: `M${r},${r} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`, color: PIE_COLORS[i % PIE_COLORS.length], label, value, pct: Math.round(frac * 100) };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((s) => <path key={s.label} d={s.d} fill={s.color} stroke="#fff" strokeWidth="1.5" />)}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {slices.map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
            <span style={{ color: "#334155" }}>{s.label}</span>
            <span style={{ fontWeight: 700, color: "#0F172A" }}>{s.value} ({s.pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
};
const BarChart = ({ data, height = 160, color = "#2563EB" }) => {
  const entries = Object.entries(data);
  if (!entries.length) return <div className="sub-text" style={{ padding: "12px 0" }}>No data yet</div>;
  const max = Math.max(...entries.map(([, v]) => v), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height, padding: "8px 4px" }}>
      {entries.map(([label, value]) => (
        <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>{value}</div>
          <div style={{ width: "70%", height: `${Math.max(4, (value / max) * (height - 40))}px`, background: `linear-gradient(180deg,${color},${color}CC)`, borderRadius: "5px 5px 0 0" }} />
          <div style={{ fontSize: 10, color: "#64748B", marginTop: 6, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%" }}>{label}</div>
        </div>
      ))}
    </div>
  );
};
const LineChart = ({ points, height = 140, color = "#059669" }) => {
  if (!points.length) return <div className="sub-text" style={{ padding: "12px 0" }}>No data yet</div>;
  const w = 480;
  const max = Math.max(...points.map((p) => p.value), 1);
  const stepX = points.length > 1 ? w / (points.length - 1) : 0;
  const coords = points.map((p, i) => [i * stepX, height - (p.value / max) * (height - 20) - 10]);
  const path = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none">
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" />
      {coords.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill={color} />)}
    </svg>
  );
};

export default function LeadScraping() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("collect");
  const [configs, setConfigs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [rawLeads, setRawLeads] = useState([]);
  const [collectionJobs, setCollectionJobs] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(null); // key of the in-flight save action

  const [configForm, setConfigForm] = useState(EMPTY_CONFIG);
  const [showConfigForm, setShowConfigForm] = useState(false);
  const [sourceSearch, setSourceSearch] = useState("");

  const [rawForm, setRawForm] = useState(EMPTY_RAW);
  const [showRawForm, setShowRawForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [pipelineSearch, setPipelineSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("ALL"); // ALL | TODAY | TOMORROW | CUSTOM
  const [customDateFrom, setCustomDateFrom] = useState("");
  const [customDateTo, setCustomDateTo] = useState("");

  const [jobSearch, setJobSearch] = useState("");

  const [directoryForm, setDirectoryForm] = useState(EMPTY_DIRECTORY_JOB);
  const [linkedinForm, setLinkedinForm] = useState(EMPTY_LINKEDIN_JOB);
  const [savingToDataBank, setSavingToDataBank] = useState(false);
  const [collectSearch, setCollectSearch] = useState("");
  const [jobLogs, setJobLogs] = useState({}); // { [jobId]: string[] }
  const [expandedJob, setExpandedJob] = useState(null);

  /* ---- Source Selector (Collect Leads tab) ---- */
  const [collectSource, setCollectSource] = useState("GOOGLE_MAPS");

  /* ---- Apollo / OCR / Extension are scraping *tools* used against whatever is
     currently open (e.g. the Google Maps results), not their own tabs — they open
     as popups from a button row above the source pills. ---- */
  const [showApolloModal, setShowApolloModal] = useState(false);
  const [showOcrModal, setShowOcrModal] = useState(false);
  const [showExtensionModal, setShowExtensionModal] = useState(false);

  // Keep the hidden directoryForm.sourceType in step with whichever directory-style
  // tab (Google Maps / IndiaMART / JustDial) is active — the tab bar itself is the
  // source selector now, so there's no separate "Source" dropdown inside the form.
  useEffect(() => {
    if (["GOOGLE_MAPS", "INDIAMART", "JUSTDIAL"].includes(collectSource)) {
      setDirectoryForm((prev) => (prev.sourceType === collectSource ? prev : { ...prev, sourceType: collectSource }));
    }
  }, [collectSource]);

  /* ---- Apollo People Search ---- */
  const [apolloForm, setApolloForm] = useState(EMPTY_APOLLO_JOB);

  /* ---- Business Card OCR ---- */
  const [ocrFiles, setOcrFiles] = useState([]); // File[]
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrResult, setOcrResult] = useState(null); // completed job returned by /business-card/scan

  /* ---- Browser Extension ---- */
  const [extensionCaptures, setExtensionCaptures] = useState([]); // recent EXTENSION raw leads, loaded on demand

  /* ---- CSV Import ---- */
  const [csvFileName, setCsvFileName] = useState("");
  const [csvHeaders, setCsvHeaders] = useState([]);
  const [csvRows, setCsvRows] = useState([]); // array of objects keyed by header
  const [csvMapping, setCsvMapping] = useState({}); // rawLeadField -> csvHeader
  const [csvImporting, setCsvImporting] = useState(false);
  const [csvError, setCsvError] = useState("");

  /* ---- API Import ---- */
  const [apiImportMode, setApiImportMode] = useState("paste"); // "paste" | "url"
  const [apiImportUrl, setApiImportUrl] = useState("");
  const [apiImportJson, setApiImportJson] = useState("");
  const [apiImporting, setApiImporting] = useState(false);
  const [apiImportError, setApiImportError] = useState("");
  const [apiImportPreviewCount, setApiImportPreviewCount] = useState(null);

  /* ---- Lead Table Improvements (Raw Lead Pipeline tab): bulk select, pagination, view modal ---- */
  const [selectedRawIds, setSelectedRawIds] = useState(new Set());
  const [rawPage, setRawPage] = useState(1);
  const [sourceTypeFilter, setSourceTypeFilter] = useState("ALL");
  const [viewRaw, setViewRaw] = useState(null);
  const [bulkActing, setBulkActing] = useState(false);

  /* ---- Missing-features tabs state ---- */
  const [duplicateRules, setDuplicateRules] = useState([]);
  const [ruleForm, setRuleForm] = useState(EMPTY_RULE);
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [showRuleForm, setShowRuleForm] = useState(false);

  const [leadMasters, setLeadMasters] = useState([]);
  const [enrichSearch, setEnrichSearch] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [enrichmentHistory, setEnrichmentHistory] = useState([]);
  const [enrichLoading, setEnrichLoading] = useState(false);

  const [exportHistory, setExportHistory] = useState([]);
  const [exportStatusFilter, setExportStatusFilter] = useState("ALL");
  const [exporting, setExporting] = useState(null);

  const [auditLogs, setAuditLogs] = useState([]);
  const [auditActionFilter, setAuditActionFilter] = useState("ALL");
  const [auditSearch, setAuditSearch] = useState("");

  const notify = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [c, j, r, cj, dash] = await Promise.all([
        leadScrapingApi.configs.getAll(),
        leadScrapingApi.jobs.getAll(),
        leadScrapingApi.rawLeads.getAll(),
        leadScrapingApi.collectionJobs.getAll(),
        leadScrapingApi.analytics.dashboard(),
      ]);
      setConfigs(c.data || []);
      setJobs(j.data || []);
      setRawLeads(r.data || []);
      setCollectionJobs(cj.data || []);
      setDashboard(dash.data || null);
    } catch (e) {
      notify("Failed to load lead scraping data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  /* ---- Real-Time Job Progress: poll while any collection job is active (section 11) ---- */
  useEffect(() => {
    const hasActive = collectionJobs.some((j) => j.status === "RUNNING" || j.status === "QUEUED");
    if (!hasActive) return undefined;
    const t = setInterval(async () => {
      try {
        const cj = await leadScrapingApi.collectionJobs.getAll();
        setCollectionJobs(cj.data || []);
      } catch { /* silent poll failure */ }
    }, 4000);
    return () => clearInterval(t);
  }, [collectionJobs]);

  /* ---- Live Logs: derive a readable trail whenever a job's counters/status change ---- */
  useEffect(() => {
    setJobLogs((prev) => {
      const next = { ...prev };
      collectionJobs.forEach((j) => {
        const line = `[${new Date().toLocaleTimeString()}] status=${j.status} found=${j.recordsFound ?? 0} created=${j.recordsCreated ?? 0} failed=${j.recordsFailed ?? 0}`;
        const list = next[j.id] || [];
        if (list[list.length - 1] !== line) {
          next[j.id] = [...list.slice(-49), line];
        }
      });
      return next;
    });
  }, [collectionJobs]);

  /* ---- Duplicate Rules ---- */
  const loadRules = useCallback(async () => {
    try { const r = await leadScrapingApi.duplicateRules.getAll(); setDuplicateRules(r.data || []); }
    catch { notify("Failed to load duplicate rules", "error"); }
  }, []);
  const saveRule = async () => {
    if (!ruleForm.ruleName?.trim()) return notify("Rule name is required", "error");
    setSaving("rule");
    try {
      if (editingRuleId) await leadScrapingApi.duplicateRules.update(editingRuleId, ruleForm);
      else await leadScrapingApi.duplicateRules.create(ruleForm);
      notify(editingRuleId ? "Rule updated" : "Rule created");
      setShowRuleForm(false); setEditingRuleId(null); setRuleForm(EMPTY_RULE);
      loadRules();
    } catch (e) { notify(e?.response?.data?.message || "Could not save rule", "error"); }
    finally { setSaving(null); }
  };
  const editRule = (r) => { setRuleForm({ ruleName: r.ruleName, ruleType: r.ruleType, priority: r.priority, enabled: r.enabled, matchType: r.matchType, description: r.description || "" }); setEditingRuleId(r.id); setShowRuleForm(true); };
  const toggleRuleEnabled = async (r) => {
    try { await leadScrapingApi.duplicateRules.update(r.id, { ...r, enabled: !r.enabled }); loadRules(); }
    catch { notify("Could not toggle rule", "error"); }
  };
  const removeRule = async (id) => {
    if (!window.confirm("Delete this duplicate rule?")) return;
    try { await leadScrapingApi.duplicateRules.delete(id); loadRules(); } catch { notify("Delete failed", "error"); }
  };

  /* ---- Lead Enrichment ---- */
  const loadLeadMasters = useCallback(async () => {
    try { const r = await leadScrapingApi.leadMaster.getAll(); setLeadMasters(r.data || []); }
    catch { notify("Failed to load leads", "error"); }
  }, []);
  const openEnrichment = async (leadId) => {
    setSelectedLeadId(leadId);
    setEnrichLoading(true);
    try { const r = await leadScrapingApi.enrichment.history(leadId); setEnrichmentHistory(r.data || []); }
    catch { notify("Failed to load enrichment history", "error"); }
    finally { setEnrichLoading(false); }
  };
  const runEnrichAll = async (leadId) => {
    try { await leadScrapingApi.enrichment.runAll(leadId); notify("Enrichment run started across all configured providers"); openEnrichment(leadId); }
    catch (e) { notify(e?.response?.data?.message || "Enrichment failed", "error"); }
  };
  const runEnrichProvider = async (leadId, provider) => {
    try { await leadScrapingApi.enrichment.runProvider(leadId, provider); notify(`${provider} enrichment complete`); openEnrichment(leadId); }
    catch (e) { notify(e?.response?.data?.message || `${provider} enrichment failed`, "error"); }
  };

  /* ---- Export Center ---- */
  const loadExportHistory = useCallback(async () => {
    try { const r = await leadScrapingApi.exportCenter.history(); setExportHistory(r.data || []); }
    catch { notify("Failed to load export history", "error"); }
  }, []);
  const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    window.URL.revokeObjectURL(url);
  };
  const runExport = async (format) => {
    setExporting(format);
    try {
      const params = exportStatusFilter !== "ALL" ? { status: exportStatusFilter } : {};
      const res = await leadScrapingApi.exportCenter[format](params);
      const ext = format === "excel" ? "xlsx" : format;
      downloadBlob(res.data, `leads-export.${ext}`);
      notify(`${format.toUpperCase()} export downloaded`);
      loadExportHistory();
    } catch (e) { notify(e?.response?.data?.message || "Export failed", "error"); }
    finally { setExporting(null); }
  };

  /* ---- Audit Logs ---- */
  const loadAuditLogs = useCallback(async () => {
    try {
      const r = auditActionFilter === "ALL" ? await leadScrapingApi.auditLogs.getAll() : await leadScrapingApi.auditLogs.byAction(auditActionFilter);
      setAuditLogs(r.data || []);
    } catch { notify("Failed to load audit logs", "error"); }
  }, [auditActionFilter]);

  useEffect(() => { setRawPage(1); }, [statusFilter, sourceTypeFilter, pipelineSearch, dateFilter, customDateFrom, customDateTo]);

  useEffect(() => {
    if (tab === "duplicates") loadRules();
    if (tab === "export") loadExportHistory();
  }, [tab, loadRules, loadExportHistory]);

  /* ---- Sources ---- */
  const saveConfig = async () => {
    if (!configForm.sourceName?.trim()) return notify("Source name is required", "error");
    setSaving("config");
    try {
      await leadScrapingApi.configs.create(configForm);
      notify("Source saved. Activate it before running a job.");
      setShowConfigForm(false);
      setConfigForm(EMPTY_CONFIG);
      loadAll();
    } catch (e) {
      notify(e?.response?.data?.message || "Could not save source", "error");
    } finally { setSaving(null); }
  };
  const toggleActive = async (cfg) => {
    try {
      if (cfg.activeFlag) await leadScrapingApi.configs.deactivate(cfg.id);
      else await leadScrapingApi.configs.activate(cfg.id);
      loadAll();
    } catch { notify("Could not update status", "error"); }
  };
  const removeConfig = async (id) => {
    if (!window.confirm("Delete this source configuration?")) return;
    try { await leadScrapingApi.configs.delete(id); loadAll(); } catch { notify("Delete failed", "error"); }
  };

  /* ---- Jobs ---- */
  const startJob = async (configId) => {
    try {
      await leadScrapingApi.jobs.start(configId, "manual");
      notify("Job queued. Push scraped records to it via the raw-leads API.");
      loadAll();
    } catch (e) {
      notify(e?.response?.data?.message || "Could not start job (source may not be active)", "error");
    }
  };
  const retryJob = async (id) => {
    try { await leadScrapingApi.jobs.retry(id); notify("Retry job queued"); loadAll(); }
    catch { notify("Retry failed", "error"); }
  };

  /* ---- Collection Jobs (Google Maps / LinkedIn style) ---- */
  const startDirectoryJob = async () => {
    if (!directoryForm.keyword?.trim()) return notify("Keyword is required", "error");
    setSaving("directory");
    try {
      await leadScrapingApi.collectionJobs.startDirectory(directoryForm);
      notify("✅ Collection job queued! Worker will run in background.");
      setDirectoryForm(EMPTY_DIRECTORY_JOB);
      loadAll();
    } catch (e) { notify(e?.response?.data?.message || "Could not start collection job", "error"); }
    finally { setSaving(null); }
  };
  const startLinkedInJob = async () => {
    const mode = linkedinForm.collectionMode;
    if ((mode === "EVENT_ATTENDEES" || mode === "POST_ENGAGEMENT") && !linkedinForm.targetUrl?.trim())
      return notify("Target URL is required for this LinkedIn mode", "error");
    if (mode === "PROFILE_SEARCH" && !linkedinForm.keyword?.trim())
      return notify("Keyword is required for profile search", "error");
    setSaving("linkedin");
    try {
      await leadScrapingApi.collectionJobs.startLinkedIn(linkedinForm);
      notify("✅ LinkedIn collection job queued!");
      setLinkedinForm(EMPTY_LINKEDIN_JOB);
      loadAll();
    } catch (e) { notify(e?.response?.data?.message || "Could not start LinkedIn job", "error"); }
    finally { setSaving(null); }
  };

  /* ---- Apollo People Search ---- */
  const startApolloJob = async () => {
    if (!apolloForm.keyword?.trim()) return notify("Job title(s) to search is required", "error");
    setSaving("apollo");
    try {
      await leadScrapingApi.collectionJobs.startApollo(apolloForm);
      notify("✅ Apollo collection job queued! Worker will run in background.");
      setApolloForm(EMPTY_APOLLO_JOB);
      loadAll();
    } catch (e) { notify(e?.response?.data?.message || "Could not start Apollo job", "error"); }
    finally { setSaving(null); }
  };

  /* ---- Business Card OCR ---- */
  const handleOcrFiles = (fileList) => {
    const files = Array.from(fileList || []);
    setOcrFiles(files);
    setOcrResult(null);
  };
  const runOcrScan = async () => {
    if (!ocrFiles.length) return notify("Choose at least one business card photo", "error");
    setOcrScanning(true);
    try {
      const formData = new FormData();
      ocrFiles.forEach((f) => formData.append("images", f));
      const res = await leadScrapingApi.businessCard.scan(formData);
      setOcrResult(res.data);
      notify(`✅ Scanned ${ocrFiles.length} card(s) — ${res.data.recordsCreated || 0} lead(s) added`);
      setOcrFiles([]);
      loadAll();
    } catch (e) { notify(e?.response?.data?.message || "Business card scan failed", "error"); }
    finally { setOcrScanning(false); }
  };

  /* ---- Browser Extension ---- */
  const loadExtensionCaptures = useCallback(async () => {
    try {
      const res = await leadScrapingApi.rawLeads.getAll();
      setExtensionCaptures((res.data || []).filter((r) => r.capturedByMethod === "EXTENSION").slice(0, 20));
    } catch { /* non-fatal */ }
  }, []);

  /* ---- DataBank sync: same filters used here open the real site and land the
     resulting company list in DataBank (Places-API based, not raw screen-scraping),
     where "Scrape All" then pulls full contact details for every record. ---- */
  const openGoogleMapsForFilter = () => {
    const q = [directoryForm.keyword, directoryForm.category, directoryForm.city].filter(Boolean).join(" ");
    if (!q.trim()) return notify("Enter a keyword or city first", "error");
    window.open(`https://www.google.com/maps/search/${encodeURIComponent(q)}`, "_blank");
  };

  const saveDirectoryToDataBank = async () => {
    if (!directoryForm.keyword?.trim()) return notify("Keyword is required", "error");
    setSavingToDataBank(true);
    try {
      const res = await databankApi.create({
        source: directoryForm.sourceType || "GOOGLE_MAPS",
        keyword: directoryForm.keyword,
        category: directoryForm.category,
        city: directoryForm.city,
        state: directoryForm.state,
        country: directoryForm.country,
        numberOfLeads: directoryForm.numberOfLeads,
      });
      notify(`✅ Saved to DataBank "${res.data.databankName}" — ${res.data.totalRecords || 0} companies found`);
      navigate(`/databank/${res.data.id}`);
    } catch (e) {
      notify(e?.response?.data?.message || "Could not save to DataBank", "error");
    } finally {
      setSavingToDataBank(false);
    }
  };

  const openLinkedInForFilter = () => {
    const mode = linkedinForm.collectionMode;
    if ((mode === "EVENT_ATTENDEES" || mode === "POST_ENGAGEMENT") && linkedinForm.targetUrl?.trim()) {
      window.open(linkedinForm.targetUrl.trim(), "_blank");
      return;
    }
    if (mode === "PROFILE_SEARCH" && linkedinForm.keyword?.trim()) {
      window.open(`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(linkedinForm.keyword.trim())}`, "_blank");
      return;
    }
    window.open("https://www.linkedin.com/", "_blank");
  };
  const resumeCaptcha = async (id) => {
    try { await leadScrapingApi.collectionJobs.resumeAfterCaptcha(id); notify("CAPTCHA resolved — job resumed"); loadAll(); }
    catch { notify("Resume failed", "error"); }
  };
  const retryCollectionJob = async (id) => {
    try { await leadScrapingApi.collectionJobs.retry(id); notify("Retry job queued"); loadAll(); }
    catch { notify("Retry failed", "error"); }
  };

  /* ---- CSV / XLSX Import (Section 2/3: file import as a collection source) ---- */
  const parseCsvText = (text) => {
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; }
          else { inQuotes = false; }
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell); cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.some((c) => c.trim() !== "")) rows.push(row);
        row = [];
      } else {
        cell += ch;
      }
    }
    if (cell !== "" || row.length) { row.push(cell); if (row.some((c) => c.trim() !== "")) rows.push(row); }
    if (!rows.length) return { headers: [], rows: [] };
    const headers = rows[0].map((h) => h.trim());
    const dataRows = rows.slice(1).map((cells) => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = (cells[i] ?? "").trim(); });
      return obj;
    });
    return { headers, rows: dataRows };
  };
  const guessMapping = (headers) => {
    const map = {};
    IMPORT_FIELDS.forEach((f) => {
      const bare = f.key.replace("extracted", "").toLowerCase();
      const hit = headers.find((h) => h.toLowerCase().replace(/[^a-z]/g, "") === bare || h.toLowerCase().includes(bare));
      if (hit) map[f.key] = hit;
    });
    return map;
  };
  const isXlsxFile = (file) => /\.xlsx?$/i.test(file.name) ||
    file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel";
  const handleCsvFile = (file) => {
    if (!file) return;
    setCsvError("");
    setCsvFileName(file.name);

    if (isXlsxFile(file)) {
      import("xlsx").then((XLSX) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const wb = XLSX.read(e.target.result, { type: "array" });
            const sheet = wb.Sheets[wb.SheetNames[0]];
            const json = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
            if (!json.length) { setCsvError("Could not find any rows in this Excel file."); return; }
            const headers = Object.keys(json[0]);
            const rows = json.map((r) => {
              const obj = {};
              headers.forEach((h) => { obj[h] = String(r[h] ?? "").trim(); });
              return obj;
            });
            setCsvHeaders(headers);
            setCsvRows(rows);
            setCsvMapping(guessMapping(headers));
          } catch { setCsvError("Could not parse this file as Excel (.xlsx/.xls)."); }
        };
        reader.onerror = () => setCsvError("Could not read this file.");
        reader.readAsArrayBuffer(file);
      }).catch(() => setCsvError("Excel import is unavailable — the xlsx library failed to load."));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const { headers, rows } = parseCsvText(String(e.target.result || ""));
        if (!headers.length || !rows.length) { setCsvError("Could not find any rows in this CSV."); return; }
        setCsvHeaders(headers);
        setCsvRows(rows);
        setCsvMapping(guessMapping(headers));
      } catch { setCsvError("Could not parse this file as CSV."); }
    };
    reader.onerror = () => setCsvError("Could not read this file.");
    reader.readAsText(file);
  };
  const resetCsvImport = () => { setCsvFileName(""); setCsvHeaders([]); setCsvRows([]); setCsvMapping({}); setCsvError(""); };
  const importCsvRows = async () => {
    if (!csvRows.length) return notify("Choose a CSV or Excel file first", "error");
    if (!csvMapping.extractedName) return notify("Map a column to Full name before importing", "error");
    setCsvImporting(true);
    try {
      const records = csvRows.map((row) => {
        const rec = { leadSourceCode: "CSV_IMPORT", sourceName: csvFileName || "File Import" };
        IMPORT_FIELDS.forEach((f) => { if (csvMapping[f.key]) rec[f.key] = row[csvMapping[f.key]]; });
        return rec;
      }).filter((r) => r.extractedName?.trim());
      const batchId = `csv-${Date.now()}`;
      const res = await leadScrapingApi.rawLeads.bulkImport(batchId, records);
      const results = Array.isArray(res?.data) ? res.data : [];
      const succeeded = results.filter((r) => r.success).length;
      const failed = results.length - succeeded;
      if (failed === 0) {
        notify(`✅ Imported ${succeeded} row(s) — running through validate → dedupe → score.`);
      } else if (succeeded === 0) {
        notify(`❌ All ${failed} row(s) failed to import (likely duplicate email/phone/website).`, "error");
      } else {
        notify(`⚠️ Imported ${succeeded} row(s), ${failed} skipped as duplicates/conflicts.`, "warning");
      }
      resetCsvImport();
      loadAll();
    } catch (e) { notify(e?.response?.data?.message || "Import failed", "error"); }
    finally { setCsvImporting(false); }
  };

  /* ---- API Import (Section 2/3: pull leads from an external API / paste JSON) ---- */
  const runApiImport = async () => {
    setApiImportError(""); setApiImportPreviewCount(null);
    let payload = [];
    try {
      if (apiImportMode === "url") {
        if (!apiImportUrl.trim()) return notify("Enter an API endpoint URL", "error");
        setApiImporting(true);
        const res = await fetch(apiImportUrl.trim());
        const json = await res.json();
        payload = Array.isArray(json) ? json : json?.data || json?.results || json?.leads || [];
      } else {
        if (!apiImportJson.trim()) return notify("Paste a JSON array of leads", "error");
        payload = JSON.parse(apiImportJson);
      }
      if (!Array.isArray(payload)) throw new Error("not an array");
    } catch (e) {
      setApiImportError("Could not read that as a JSON array of lead objects.");
      setApiImporting(false);
      return;
    }
    if (!payload.length) { setApiImportError("No records found."); setApiImporting(false); return; }
    setApiImportPreviewCount(payload.length);
    try {
      const records = payload.map((item) => ({
        leadSourceCode: "API_IMPORT",
        sourceName: apiImportMode === "url" ? apiImportUrl : "API Import",
        extractedName: item.extractedName || item.name || item.fullName || `${item.firstName || ""} ${item.lastName || ""}`.trim(),
        extractedEmail: item.extractedEmail || item.email,
        extractedPhone: item.extractedPhone || item.phone,
        extractedCompany: item.extractedCompany || item.company || item.companyName,
        extractedJobTitle: item.extractedJobTitle || item.jobTitle || item.title,
        extractedWebsite: item.extractedWebsite || item.website,
        extractedIndustry: item.extractedIndustry || item.industry,
        extractedCity: item.extractedCity || item.city,
        extractedState: item.extractedState || item.state,
        extractedCountry: item.extractedCountry || item.country,
      })).filter((r) => r.extractedName?.trim());
      if (!records.length) { setApiImportError("None of the records had a usable name field."); return; }
      const batchId = `api-${Date.now()}`;
      const res = await leadScrapingApi.rawLeads.bulkImport(batchId, records);
      const results = Array.isArray(res?.data) ? res.data : [];
      const succeeded = results.filter((r) => r.success).length;
      const failed = results.length - succeeded;
      if (failed === 0) {
        notify(`✅ Imported ${succeeded} lead(s) via API — running through validate → dedupe → score.`);
      } else if (succeeded === 0) {
        notify(`❌ All ${failed} record(s) failed to import (likely duplicate email/phone/website).`, "error");
      } else {
        notify(`⚠️ Imported ${succeeded} lead(s), ${failed} skipped as duplicates/conflicts.`, "warning");
      }
      setApiImportUrl(""); setApiImportJson(""); setApiImportPreviewCount(null);
      loadAll();
    } catch (e) { notify(e?.response?.data?.message || "API import failed", "error"); }
    finally { setApiImporting(false); }
  };

  /* ---- Lead Table Improvements: bulk select / bulk actions ---- */
  const toggleRawSelected = (id) => {
    setSelectedRawIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const clearRawSelection = () => setSelectedRawIds(new Set());
  const bulkConvert = async () => {
    if (!selectedRawIds.size) return;
    if (!window.confirm(`Convert ${selectedRawIds.size} selected lead(s) to Leads?`)) return;
    setBulkActing(true);
    try {
      const ids = [...selectedRawIds];
      const outcomes = await Promise.allSettled(ids.map((id) => leadScrapingApi.rawLeads.convert(id)));
      const succeeded = outcomes.filter((o) => o.status === "fulfilled").length;
      const failed = outcomes.length - succeeded;
      if (failed === 0) {
        notify(`✅ Converted ${succeeded} lead(s) to Leads`);
      } else if (succeeded === 0) {
        notify(`❌ Conversion failed for all ${failed} lead(s) — resolve duplicates/validation first`, "error");
      } else {
        notify(`⚠️ Converted ${succeeded} lead(s), ${failed} skipped (duplicate/not validated)`, "warning");
      }
      clearRawSelection();
      loadAll();
    } catch { notify("Bulk conversion failed", "error"); }
    finally { setBulkActing(false); }
  };
  const bulkReject = async () => {
    if (!selectedRawIds.size) return;
    if (!window.confirm(`Reject ${selectedRawIds.size} selected lead(s)?`)) return;
    setBulkActing(true);
    try {
      await Promise.all([...selectedRawIds].map((id) => leadScrapingApi.rawLeads.reject(id, "Bulk rejected")));
      notify(`Rejected ${selectedRawIds.size} lead(s)`);
      clearRawSelection();
      loadAll();
    } catch { notify("Some rejections failed", "error"); }
    finally { setBulkActing(false); }
  };
  const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const exportRawLeadsToCsv = (rows, filename) => {
    const cols = ["extractedName", "extractedEmail", "extractedPhone", "extractedCompany", "sourceName", "leadScore", "processingStatus", "isDuplicate", "createdAt"];
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => csvEscape(r[c])).join(","))].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv" }), filename);
  };
  const bulkExportSelected = () => {
    if (!selectedRawIds.size) return;
    const rows = rawLeads.filter((r) => selectedRawIds.has(r.id));
    exportRawLeadsToCsv(rows, `selected-leads-${Date.now()}.csv`);
    notify(`Exported ${rows.length} selected lead(s) to CSV`);
  };

  /* ---- Raw leads / pipeline ---- */
  const saveRaw = async () => {
    if (!rawForm.extractedName?.trim() || (!rawForm.extractedEmail && !rawForm.extractedPhone)) {
      return notify("Name and at least one of email/phone are required", "error");
    }
    setSaving("raw");
    try {
      await leadScrapingApi.rawLeads.manual(rawForm);
      notify("Captured and run through validate → dedupe → score automatically");
      setShowRawForm(false);
      setRawForm(EMPTY_RAW);
      loadAll();
    } catch (e) {
      notify(e?.response?.data?.message || "Capture failed", "error");
    } finally { setSaving(null); }
  };
  const doConvert = async (id) => {
    try {
      const res = await leadScrapingApi.rawLeads.convert(id);
      notify(`Converted to Lead #${res.data?.id ?? ""}`);
      loadAll();
    } catch (e) {
      notify(e?.response?.data?.message || "Conversion blocked — resolve duplicate/validation first", "error");
    }
  };
  const doReject = async (id) => {
    const reason = window.prompt("Reason for rejecting this raw lead?") || "Rejected by user";
    try { await leadScrapingApi.rawLeads.reject(id, reason); loadAll(); } catch { notify("Reject failed", "error"); }
  };
  const doNotDuplicate = async (id) => {
    try { await leadScrapingApi.rawLeads.notDuplicate(id); notify("Marked as not a duplicate"); loadAll(); }
    catch { notify("Action failed", "error"); }
  };

  const filteredConfigs = configs.filter((c) =>
    !sourceSearch.trim() || (c.sourceName || "").toLowerCase().includes(sourceSearch.toLowerCase())
  );
  const filteredJobs = jobs.filter((j) =>
    !jobSearch.trim() || (j.sourceName || "").toLowerCase().includes(jobSearch.toLowerCase()) || String(j.id).includes(jobSearch)
  );
  const isSameLocalDay = (d1, d2) =>
    d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
  const matchesDateFilter = (r) => {
    if (dateFilter === "ALL") return true;
    if (!r.createdAt) return false;
    const created = new Date(r.createdAt);
    if (Number.isNaN(created.getTime())) return false;
    if (dateFilter === "TODAY") return isSameLocalDay(created, new Date());
    if (dateFilter === "TOMORROW") {
      const tmr = new Date();
      tmr.setDate(tmr.getDate() + 1);
      return isSameLocalDay(created, tmr);
    }
    if (dateFilter === "CUSTOM") {
      if (!customDateFrom && !customDateTo) return true;
      const from = customDateFrom ? new Date(customDateFrom + "T00:00:00") : null;
      const to = customDateTo ? new Date(customDateTo + "T23:59:59") : null;
      if (from && created < from) return false;
      if (to && created > to) return false;
      return true;
    }
    return true;
  };
  const filteredRaw = rawLeads
    .filter((r) => statusFilter === "ALL" || r.processingStatus === statusFilter)
    .filter((r) => sourceTypeFilter === "ALL" || (r.leadSourceCode || r.sourceName || "") === sourceTypeFilter)
    .filter(matchesDateFilter)
    .filter((r) =>
      !pipelineSearch.trim() ||
      (r.extractedName || "").toLowerCase().includes(pipelineSearch.toLowerCase()) ||
      (r.extractedCompany || "").toLowerCase().includes(pipelineSearch.toLowerCase()) ||
      (r.extractedEmail || "").toLowerCase().includes(pipelineSearch.toLowerCase())
    );
  const rawSourceOptions = Array.from(new Set(rawLeads.map((r) => r.leadSourceCode || r.sourceName).filter(Boolean)));
  const rawTotalPages = Math.max(1, Math.ceil(filteredRaw.length / RAW_LEAD_PAGE_SIZE));
  const rawPageClamped = Math.min(rawPage, rawTotalPages);
  const pagedRaw = filteredRaw.slice((rawPageClamped - 1) * RAW_LEAD_PAGE_SIZE, rawPageClamped * RAW_LEAD_PAGE_SIZE);
  const allPageSelected = pagedRaw.length > 0 && pagedRaw.every((r) => selectedRawIds.has(r.id));
  const toggleSelectAllOnPage = () => {
    setSelectedRawIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) pagedRaw.forEach((r) => next.delete(r.id));
      else pagedRaw.forEach((r) => next.add(r.id));
      return next;
    });
  };
  const filteredCollectionJobs = collectionJobs.filter((j) =>
    !collectSearch.trim() ||
    (j.keyword || "").toLowerCase().includes(collectSearch.toLowerCase()) ||
    (j.city || "").toLowerCase().includes(collectSearch.toLowerCase()) ||
    (j.sourceType || "").toLowerCase().includes(collectSearch.toLowerCase())
  );

  const fmt = (d) => (d ? new Date(d).toLocaleString() : "—");

  // KPI numbers
  const activeSources = configs.filter((c) => c.activeFlag).length;
  const runningJobs = jobs.filter((j) => j.status === "RUNNING" || j.status === "QUEUED").length;
  const pendingPipeline = rawLeads.filter((r) => !["CONVERTED", "REJECTED"].includes(r.processingStatus)).length;
  const convertedCount = dashboard?.convertedCount ?? rawLeads.filter((r) => r.processingStatus === "CONVERTED").length;
  const totalLeads = dashboard?.totalLeads ?? 0;
  const hotLeads = dashboard?.hotLeads ?? 0;
  const warmLeads = dashboard?.warmLeads ?? 0;
  const coldLeads = dashboard?.coldLeads ?? 0;
  const conversionRate = dashboard?.conversionRatePercent ?? 0;
  const sourcePerformance = dashboard?.sourcePerformance ?? {};
  const cityReport = dashboard?.cityWiseReport ?? {};
  const industryReport = dashboard?.industryWiseReport ?? {};

  return (
    <div className="ls-app">
      <style>{CSS}</style>

      {/* Header */}
      <div className="ls-header">
        <div className="hdr-left">
          <div className="hdr-icon"><TravelExploreIcon sx={{ fontSize: 22 }} /></div>
          <div>
            <div className="hdr-title">Lead Generation &amp; Scraping</div>
            <div className="hdr-sub">Approved sources → raw capture → validate → dedupe → score → convert to Lead</div>
          </div>
        </div>
      </div>

      {/* KPI row */}
      <div className="kpi-row">
        <div className="kpi-card kpi-emerald">
          <div><div className="kpi-label">Total Leads</div><div className="kpi-value">{totalLeads}</div></div>
          <div className="kpi-icon"><TravelExploreIcon sx={{ fontSize: 18 }} /></div>
        </div>
        <div className="kpi-card kpi-red">
          <div><div className="kpi-label">🔥 Hot</div><div className="kpi-value">{hotLeads}</div></div>
          <div className="kpi-icon"><LocalFireDepartmentIcon sx={{ fontSize: 18 }} /></div>
        </div>
        <div className="kpi-card kpi-amber">
          <div><div className="kpi-label">♨️ Warm</div><div className="kpi-value">{warmLeads}</div></div>
          <div className="kpi-icon"><ThermostatIcon sx={{ fontSize: 18 }} /></div>
        </div>
        <div className="kpi-card kpi-blue">
          <div><div className="kpi-label">❄️ Cold</div><div className="kpi-value">{coldLeads}</div></div>
          <div className="kpi-icon"><AcUnitIcon sx={{ fontSize: 18 }} /></div>
        </div>
        <div className="kpi-card kpi-green">
          <div><div className="kpi-label">Converted</div><div className="kpi-value">{convertedCount}</div></div>
          <div className="kpi-icon"><CheckCircleIcon sx={{ fontSize: 18 }} /></div>
        </div>
        <div className="kpi-card kpi-purple">
          <div><div className="kpi-label">Conversion %</div><div className="kpi-value">{conversionRate}%</div></div>
          <div className="kpi-icon"><QueryStatsIcon sx={{ fontSize: 18 }} /></div>
        </div>
        <div className="kpi-card kpi-emerald">
          <div><div className="kpi-label">Active Sources</div><div className="kpi-value">{activeSources}</div></div>
          <div className="kpi-icon"><TravelExploreIcon sx={{ fontSize: 18 }} /></div>
        </div>
        <div className="kpi-card kpi-indigo">
          <div><div className="kpi-label">Pipeline Pending</div><div className="kpi-value">{pendingPipeline}</div></div>
          <div className="kpi-icon"><Inventory2Icon sx={{ fontSize: 18 }} /></div>
        </div>
      </div>

      <div className="main-card">
        {/* Tabs */}
        <div className="tab-bar">
          {TABS.map((t) => (
            <button key={t.key} className={`tab-btn ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {loading && <div className="spinner-wrap"><div className="spinner" /></div>}

        {/* ---------------- SOURCES TAB ---------------- */}
        {tab === "sources" && !loading && (
          <>
            <div className="toolbar">
              <div className="search-wrap">
                <span className="search-icon"><SearchIcon sx={{ fontSize: 16 }} /></span>
                <input className="search-input" placeholder="Search sources…" value={sourceSearch} onChange={(e) => setSourceSearch(e.target.value)} />
              </div>
              <div className="toolbar-right">
                <button className="btn-primary btn-emerald" onClick={() => setShowConfigForm((v) => !v)}><AddIcon sx={{ fontSize: 16 }} />New Source</button>
              </div>
            </div>

            {showConfigForm && (
              <div className="inline-form-panel">
                <div className="inline-form-hdr">
                  <div className="inline-form-hdr-left">
                    <div className="inline-form-icon icon-emerald"><TravelExploreIcon sx={{ fontSize: 18 }} /></div>
                    <div>
                      <div className="inline-form-title">New Source</div>
                      <div className="inline-form-sub">Define a domain/config approved to be scraped</div>
                    </div>
                  </div>
                  <button className="inline-form-close" onClick={() => { setShowConfigForm(false); setConfigForm(EMPTY_CONFIG); }}><CloseIcon sx={{ fontSize: 18 }} /></button>
                </div>
                <div className="inline-form-body">
                  <div className="sec-block">
                    <div className="sec-divider green">Source Info<span /></div>
                    <div className="form-grid-2">
                      <Field label="Source name" req><input className="form-input" value={configForm.sourceName} onChange={(e) => setConfigForm({ ...configForm, sourceName: e.target.value })} placeholder="e.g. IndustryDirectory.com" /></Field>
                      <Field label="Parser type">
                        <select className="form-select" value={configForm.parserType} onChange={(e) => setConfigForm({ ...configForm, parserType: e.target.value })}>
                          {PARSER_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </Field>
                    </div>
                    <div className="form-grid-2">
                      <Field label="Allowed domains"><input className="form-input" value={configForm.allowedDomains} onChange={(e) => setConfigForm({ ...configForm, allowedDomains: e.target.value })} placeholder="example.com, directory.example" /></Field>
                      <Field label="Schedule (cron)"><input className="form-input" value={configForm.schedule} onChange={(e) => setConfigForm({ ...configForm, schedule: e.target.value })} placeholder="0 6 * * *" /></Field>
                    </div>
                    <div className="form-grid-2">
                      <Field label="Rate limit (req/min)"><input className="form-input" type="number" value={configForm.rateLimit} onChange={(e) => setConfigForm({ ...configForm, rateLimit: Number(e.target.value) })} /></Field>
                      <div />
                    </div>
                  </div>
                  <div className="sec-block">
                    <div className="sec-divider green">Mapping &amp; Compliance<span /></div>
                    <Field label="Selectors / mapping"><textarea className="form-textarea" rows={2} value={configForm.selectors} onChange={(e) => setConfigForm({ ...configForm, selectors: e.target.value })} placeholder="CSS selectors or JSON field mapping" /></Field>
                    <div style={{ marginTop: 10 }}>
                      <Field label="Notes / compliance basis"><textarea className="form-textarea" rows={2} value={configForm.notes} onChange={(e) => setConfigForm({ ...configForm, notes: e.target.value })} placeholder="Why this source is approved (ToS reviewed, public directory, consented partner feed...)" /></Field>
                    </div>
                  </div>
                </div>
                <div className="inline-form-footer">
                  <button className="btn-outline" onClick={() => { setShowConfigForm(false); setConfigForm(EMPTY_CONFIG); }}>Cancel</button>
                  <button className="btn-primary btn-emerald" disabled={saving === "config"} onClick={saveConfig}>{saving === "config" ? <BtnSpinner /> : "Save Source"}</button>
                </div>
              </div>
            )}

            {!showConfigForm && (
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>Source</th><th>Parser</th><th>Domains</th><th>Rate limit</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filteredConfigs.length === 0 && (
                      <tr><td colSpan={6}><div className="empty-state"><div className="empty-icon">🌐</div>No sources yet. Add one and activate it before running any job.</div></td></tr>
                    )}
                    {filteredConfigs.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="ls-avatar">{initials(c.sourceName)}</div>
                            <div>
                              <strong>{c.sourceName}</strong>
                              {c.notes && <div className="sub-text">{c.notes}</div>}
                            </div>
                          </div>
                        </td>
                        <td>{c.parserType || "—"}</td>
                        <td className="sub-text">{c.allowedDomains || "—"}</td>
                        <td>{c.rateLimit}/min</td>
                        <td><span className={`pill ${c.activeFlag ? "on" : "off"}`}>{c.activeFlag ? "Active" : "Inactive"}</span></td>
                        <td>
                          <div className="act-btns">
                            <button className="act-btn go" title="Run job now" onClick={() => startJob(c.id)} disabled={!c.activeFlag}><PlayArrowIcon sx={{ fontSize: 16 }} /></button>
                            <button className="act-btn edit" title={c.activeFlag ? "Deactivate" : "Activate"} onClick={() => toggleActive(c)}>{c.activeFlag ? <CancelIcon sx={{ fontSize: 16 }} /> : <CheckCircleIcon sx={{ fontSize: 16 }} />}</button>
                            <button className="act-btn del" title="Delete" onClick={() => removeConfig(c.id)}><CloseIcon sx={{ fontSize: 16 }} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ---------------- JOBS TAB ---------------- */}
        {tab === "jobs" && !loading && (
          <>
            <div className="toolbar">
              <div className="search-wrap">
                <span className="search-icon"><SearchIcon sx={{ fontSize: 16 }} /></span>
                <input className="search-input" placeholder="Search jobs…" value={jobSearch} onChange={(e) => setJobSearch(e.target.value)} />
              </div>
            </div>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Job</th><th>Source</th><th>Status</th><th>Found</th><th>Created</th><th>Failed</th><th>Started</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredJobs.length === 0 && (
                    <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">🗂️</div>No jobs yet. Start one from the Approved Sources tab.</div></td></tr>
                  )}
                  {filteredJobs.map((j) => (
                    <tr key={j.id}>
                      <td className="mono">#{j.id}</td>
                      <td>{j.sourceName}</td>
                      <td><Badge text={j.status} /></td>
                      <td>{j.recordsFound ?? 0}</td>
                      <td>{j.recordsCreated ?? 0}</td>
                      <td>{j.recordsFailed ?? 0}</td>
                      <td className="sub-text">{fmt(j.startTime || j.createdAt)}</td>
                      <td>
                        <div className="act-btns">
                          {j.status === "FAILED" && (
                            <button className="act-btn edit" title="Retry" onClick={() => retryJob(j.id)}><ReplayIcon sx={{ fontSize: 16 }} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ---------------- PIPELINE TAB ---------------- */}
        {tab === "pipeline" && !loading && (
          <>
            <div className="toolbar">
              <div className="search-wrap">
                <span className="search-icon"><SearchIcon sx={{ fontSize: 16 }} /></span>
                <input className="search-input" placeholder="Search name / company / email…" value={pipelineSearch} onChange={(e) => setPipelineSearch(e.target.value)} />
              </div>
              <select className="form-select" style={{ maxWidth: 170 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">All statuses</option>
                {Object.keys(STATUS_COLORS).filter((s) => ["CAPTURED", "VALIDATED", "INVALID", "DUPLICATE_REVIEW", "REJECTED", "CONVERTED"].includes(s)).map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                ))}
              </select>
              {rawSourceOptions.length > 0 && (
                <select className="form-select" style={{ maxWidth: 170 }} value={sourceTypeFilter} onChange={(e) => setSourceTypeFilter(e.target.value)}>
                  <option value="ALL">All sources</option>
                  {rawSourceOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              )}
              <select className="form-select" style={{ maxWidth: 150 }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
                <option value="ALL">All dates</option>
                <option value="TODAY">Today</option>
                <option value="TOMORROW">Tomorrow</option>
                <option value="CUSTOM">Custom range…</option>
              </select>
              {dateFilter === "CUSTOM" && (
                <>
                  <input type="date" className="form-input" style={{ maxWidth: 150 }} value={customDateFrom} onChange={(e) => setCustomDateFrom(e.target.value)} />
                  <span className="sub-text">to</span>
                  <input type="date" className="form-input" style={{ maxWidth: 150 }} value={customDateTo} onChange={(e) => setCustomDateTo(e.target.value)} />
                </>
              )}
              <div className="toolbar-right">
                <button className="btn-primary btn-emerald" onClick={() => setShowRawForm((v) => !v)}><AddIcon sx={{ fontSize: 16 }} />Manual Capture</button>
              </div>
            </div>

            {selectedRawIds.size > 0 && (
              <div className="bulk-bar">
                <span>{selectedRawIds.size} selected</span>
                <button className="btn-primary btn-blue" disabled={bulkActing} onClick={bulkConvert}>{bulkActing ? <BtnSpinner /> : <><CheckCircleIcon sx={{ fontSize: 15 }} />Convert to Leads</>}</button>
                <button className="btn-outline" onClick={bulkExportSelected}><DownloadIcon sx={{ fontSize: 15 }} />Export selected</button>
                <button className="btn-outline" disabled={bulkActing} onClick={bulkReject}>{bulkActing ? <BtnSpinner /> : <><CancelIcon sx={{ fontSize: 15 }} />Reject selected</>}</button>
                <button className="btn-outline" onClick={clearRawSelection}>Clear</button>
              </div>
            )}

            {showRawForm && (
              <div className="inline-form-panel">
                <div className="inline-form-hdr">
                  <div className="inline-form-hdr-left">
                    <div className="inline-form-icon icon-blue"><Inventory2Icon sx={{ fontSize: 18 }} /></div>
                    <div>
                      <div className="inline-form-title">Manual Capture</div>
                      <div className="inline-form-sub">Goes through validate → dedupe → score automatically</div>
                    </div>
                  </div>
                  <button className="inline-form-close" onClick={() => { setShowRawForm(false); setRawForm(EMPTY_RAW); }}><CloseIcon sx={{ fontSize: 18 }} /></button>
                </div>
                <div className="inline-form-body">
                  <div className="sec-block">
                    <div className="sec-divider blue">Contact<span /></div>
                    <div className="form-grid-2">
                      <Field label="Full name" req><input className="form-input" value={rawForm.extractedName} onChange={(e) => setRawForm({ ...rawForm, extractedName: e.target.value })} /></Field>
                      <Field label="Job title"><input className="form-input" value={rawForm.extractedJobTitle} onChange={(e) => setRawForm({ ...rawForm, extractedJobTitle: e.target.value })} /></Field>
                    </div>
                    <div className="form-grid-2">
                      <Field label="Email"><input className="form-input" value={rawForm.extractedEmail} onChange={(e) => setRawForm({ ...rawForm, extractedEmail: e.target.value })} /></Field>
                      <Field label="Phone"><input className="form-input" value={rawForm.extractedPhone} onChange={(e) => setRawForm({ ...rawForm, extractedPhone: e.target.value })} /></Field>
                    </div>
                  </div>
                  <div className="sec-block">
                    <div className="sec-divider blue">Company &amp; Location<span /></div>
                    <div className="form-grid-2">
                      <Field label="Company"><input className="form-input" value={rawForm.extractedCompany} onChange={(e) => setRawForm({ ...rawForm, extractedCompany: e.target.value })} /></Field>
                      <Field label="Website"><input className="form-input" value={rawForm.extractedWebsite} onChange={(e) => setRawForm({ ...rawForm, extractedWebsite: e.target.value })} /></Field>
                    </div>
                    <div className="form-grid-2">
                      <Field label="City"><input className="form-input" value={rawForm.extractedCity} onChange={(e) => setRawForm({ ...rawForm, extractedCity: e.target.value })} /></Field>
                      <Field label="State"><input className="form-input" value={rawForm.extractedState} onChange={(e) => setRawForm({ ...rawForm, extractedState: e.target.value })} /></Field>
                    </div>
                    <div className="form-grid-2">
                      <Field label="Country"><input className="form-input" value={rawForm.extractedCountry} onChange={(e) => setRawForm({ ...rawForm, extractedCountry: e.target.value })} /></Field>
                      <div />
                    </div>
                  </div>
                  <div className="sec-block">
                    <div className="sec-divider blue">Source &amp; Consent<span /></div>
                    <div className="form-grid-2">
                      <Field label="Source name"><input className="form-input" value={rawForm.sourceName} onChange={(e) => setRawForm({ ...rawForm, sourceName: e.target.value })} /></Field>
                      <Field label="Source URL"><input className="form-input" value={rawForm.sourceUrl} onChange={(e) => setRawForm({ ...rawForm, sourceUrl: e.target.value })} /></Field>
                    </div>
                    <div style={{ display: "flex", gap: 18, marginTop: 4 }}>
                      <label className="check-row"><input type="checkbox" checked={rawForm.consentEmail} onChange={(e) => setRawForm({ ...rawForm, consentEmail: e.target.checked })} />Email opt-in</label>
                      <label className="check-row"><input type="checkbox" checked={rawForm.consentPhone} onChange={(e) => setRawForm({ ...rawForm, consentPhone: e.target.checked })} />Phone opt-in</label>
                    </div>
                  </div>
                </div>
                <div className="inline-form-footer">
                  <button className="btn-outline" onClick={() => { setShowRawForm(false); setRawForm(EMPTY_RAW); }}>Cancel</button>
                  <button className="btn-primary btn-blue" disabled={saving === "raw"} onClick={saveRaw}>{saving === "raw" ? <BtnSpinner /> : <>Capture &amp; Process</>}</button>
                </div>
              </div>
            )}

            {!showRawForm && (
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: 34 }}><input type="checkbox" checked={allPageSelected} onChange={toggleSelectAllOnPage} /></th>
                      <th>Company / Name</th>
                      <th>Contact</th>
                      <th>Source</th>
                      <th>Score</th>
                      <th>Duplicate Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedRaw.length === 0 && (
                      <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">📭</div>No raw captures match this filter.</div></td></tr>
                    )}
                    {pagedRaw.map((r) => (
                      <tr key={r.id}>
                        <td><input type="checkbox" checked={selectedRawIds.has(r.id)} onChange={() => toggleRawSelected(r.id)} /></td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="ls-avatar">{initials(r.extractedName)}</div>
                            <div>
                              <strong>{r.extractedCompany || r.extractedName || "—"}</strong>
                              <div className="sub-text">{r.extractedName}</div>
                              {r.validationErrors && <div className="error-text">{r.validationErrors}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="sub-text">{r.extractedEmail || ""}{r.extractedEmail && r.extractedPhone ? " · " : ""}{r.extractedPhone || ""}</td>
                        <td><span className="method-chip">{r.leadSourceCode || r.sourceName || r.capturedByMethod || "—"}</span></td>
                        <td>
                          {r.leadScore ?? "—"}
                          {r.leadQuality && <div style={{ color: QUALITY_COLORS[r.leadQuality], fontWeight: 700, fontSize: 10.5 }}>{r.leadQuality}</div>}
                        </td>
                        <td>
                          <Badge text={r.processingStatus} />
                          {r.isDuplicate && <div className="dup-note">possible dup of Lead #{r.duplicateOfLeadId}</div>}
                        </td>
                        <td className="sub-text">{fmt(r.createdAt)}</td>
                        <td>
                          <div className="act-btns">
                            <button className="act-btn edit" title="View" onClick={() => setViewRaw(r)}><VisibilityIcon sx={{ fontSize: 16 }} /></button>
                            {r.processingStatus === "DUPLICATE_REVIEW" && (
                              <button className="act-btn edit" title="Not a duplicate" onClick={() => doNotDuplicate(r.id)}><ContentCopyIcon sx={{ fontSize: 16 }} /></button>
                            )}
                            {r.processingStatus === "VALIDATED" && !r.isDuplicate && (
                              <button className="act-btn go" title="Convert to Lead" onClick={() => doConvert(r.id)}><CheckCircleIcon sx={{ fontSize: 16 }} /></button>
                            )}
                            <button className="act-btn go" title="Export this row" onClick={() => exportRawLeadsToCsv([r], `lead-${r.id}.csv`)}><DownloadIcon sx={{ fontSize: 16 }} /></button>
                            {!["CONVERTED", "REJECTED"].includes(r.processingStatus) && (
                              <button className="act-btn del" title="Reject" onClick={() => doReject(r.id)}><CancelIcon sx={{ fontSize: 16 }} /></button>
                            )}
                            {r.processingStatus === "CONVERTED" && <span className="sub-text">Lead #{r.convertedLeadId}</span>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!showRawForm && filteredRaw.length > 0 && (
              <div className="pager">
                <span className="sub-text">{filteredRaw.length} lead{filteredRaw.length === 1 ? "" : "s"} · page {rawPageClamped} of {rawTotalPages}</span>
                <div className="pager-btns">
                  <button className="act-btn edit" disabled={rawPageClamped <= 1} onClick={() => setRawPage((p) => Math.max(1, p - 1))}><ChevronLeftIcon sx={{ fontSize: 18 }} /></button>
                  <button className="act-btn edit" disabled={rawPageClamped >= rawTotalPages} onClick={() => setRawPage((p) => Math.min(rawTotalPages, p + 1))}><ChevronRightIcon sx={{ fontSize: 18 }} /></button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ═══════════════ COLLECT LEADS TAB ═══════════════ */}
        {tab === "collect" && !loading && (
          <div style={{ padding: "20px" }}>
            {/* Scraping tools: used against whatever is currently open (e.g. the Google
                Maps results below) to pull structured leads out of it. Each opens as a popup. */}
            <div className="quick-tools-row" style={{ justifyContent: "space-between", display: "flex", flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="quick-tool-btn" onClick={() => setShowApolloModal(true)}>
                  <PersonSearchIcon sx={{ fontSize: 16 }} /> Apollo
                </button>
                <button className="quick-tool-btn" onClick={() => setShowOcrModal(true)}>
                  <DocumentScannerIcon sx={{ fontSize: 16 }} /> Business Card OCR
                </button>
                <button className="quick-tool-btn" onClick={() => { setShowExtensionModal(true); loadExtensionCaptures(); }}>
                  <ExtensionIcon sx={{ fontSize: 16 }} /> Browser Extension
                </button>
              </div>
              <a
                href={`${API.defaults?.baseURL || ""}/downloads/surecrm-extension.zip`}
                download
                className="quick-tool-btn download-extension-btn"
                title="Works for all roles — Superadmin, Admin, and Users"
              >
                <ExtensionIcon sx={{ fontSize: 16 }} /> Download Extension
              </a>
            </div>

            {/* Section 2 (Source Selection): pill row that switches the active collection form below */}
            <div className="source-pill-row">
              {COLLECT_SOURCES.map((s) => (
                <button
                  key={s.key}
                  className={`source-pill ${collectSource === s.key ? "active" : ""}`}
                  onClick={() => {
                    setCollectSource(s.key);
                    if (s.group === "directory") setDirectoryForm((f) => ({ ...f, sourceType: s.key }));
                  }}
                >
                  {s.icon}{s.label}
                </button>
              ))}
            </div>

            {/* ── Google Maps / IndiaMART / JustDial style ── */}
            {["GOOGLE_MAPS", "INDIAMART", "JUSTDIAL"].includes(collectSource) && (
              <div className="collect-section">
                <div className="collect-section-hdr">
                  <div className="collect-section-icon icon-emerald"><MapIcon sx={{ fontSize: 20 }} /></div>
                  <div>
                    <div className="collect-section-title">{COLLECT_SOURCES.find((s) => s.key === collectSource)?.label}</div>
                    <div className="collect-section-sub">
                      {collectSource === "GOOGLE_MAPS"
                        ? "Enter keyword + city → Open Google Maps to see the area, then Save to DataBank to pull the matching company list (official Places API — name, address, phone, website)"
                        : "Enter keyword + city → submit → worker collects business name, phone, address, email, website automatically"}
                    </div>
                  </div>
                </div>
                <div className="form-grid-3">
                  <Field label="Keyword" req>
                    <input className="form-input" placeholder="e.g. wedding event planner" value={directoryForm.keyword} onChange={(e) => setDirectoryForm({ ...directoryForm, keyword: e.target.value })} />
                  </Field>
                  <Field label="Category">
                    <input className="form-input" placeholder="e.g. Event Services" value={directoryForm.category} onChange={(e) => setDirectoryForm({ ...directoryForm, category: e.target.value })} />
                  </Field>
                  <Field label="City">
                    <input className="form-input" placeholder="e.g. Lucknow" value={directoryForm.city} onChange={(e) => setDirectoryForm({ ...directoryForm, city: e.target.value })} />
                  </Field>
                  <Field label="State">
                    <input className="form-input" placeholder="e.g. Uttar Pradesh" value={directoryForm.state} onChange={(e) => setDirectoryForm({ ...directoryForm, state: e.target.value })} />
                  </Field>
                  <Field label="Country">
                    <input className="form-input" value={directoryForm.country} onChange={(e) => setDirectoryForm({ ...directoryForm, country: e.target.value })} />
                  </Field>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4, flexWrap: "wrap" }}>
                  <div style={{ width: 180 }}>
                    <Field label={collectSource === "GOOGLE_MAPS" ? "Number of records" : "Number of leads"}>
                      <input className="form-input" type="number" min={1} max={5000} value={directoryForm.numberOfLeads} onChange={(e) => setDirectoryForm({ ...directoryForm, numberOfLeads: Number(e.target.value) })} />
                    </Field>
                  </div>
                  {collectSource === "GOOGLE_MAPS" ? (
                    <>
                      <button className="btn-primary btn-outline" style={{ marginTop: 18 }} onClick={openGoogleMapsForFilter}>
                        <MapIcon sx={{ fontSize: 16 }} /> Open Google Maps
                      </button>
                      <button className="btn-primary btn-emerald" style={{ marginTop: 18 }} disabled={savingToDataBank} onClick={saveDirectoryToDataBank}>
                        {savingToDataBank ? <BtnSpinner /> : <><Inventory2Icon sx={{ fontSize: 16 }} /> Save to DataBank</>}
                      </button>
                    </>
                  ) : (
                    <button className="btn-primary btn-emerald" style={{ marginTop: 18 }} disabled={saving === "directory"} onClick={startDirectoryJob}>
                      {saving === "directory" ? <BtnSpinner /> : <><PlayArrowIcon sx={{ fontSize: 16 }} /> Start Collection Job</>}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ── Apollo People Search (popup) ── */}
            {showApolloModal && (
              <div className="ls-modal-overlay" onClick={() => setShowApolloModal(false)}>
              <div className="ls-modal" onClick={(e) => e.stopPropagation()}>
              <div className="inline-form-hdr">
                <div className="inline-form-hdr-left">
                  <div className="inline-form-icon icon-blue"><PersonSearchIcon sx={{ fontSize: 18 }} /></div>
                  <div>
                    <div className="inline-form-title">Apollo People Search</div>
                    <div className="inline-form-sub">Scrape whatever you've pulled up (or search directly) — verified emails, phones, LinkedIn URLs from Apollo's database</div>
                  </div>
                </div>
                <button className="inline-form-close" onClick={() => setShowApolloModal(false)}><CloseIcon sx={{ fontSize: 18 }} /></button>
              </div>
              <div className="ls-modal-body">
                <div className="form-grid-3">
                  <Field label="Job title(s)" req>
                    <input className="form-input" placeholder="e.g. VP Sales, Sales Director" value={apolloForm.keyword} onChange={(e) => setApolloForm({ ...apolloForm, keyword: e.target.value })} />
                  </Field>
                  <Field label="Industry / keyword">
                    <input className="form-input" placeholder="e.g. SaaS, Fintech" value={apolloForm.category} onChange={(e) => setApolloForm({ ...apolloForm, category: e.target.value })} />
                  </Field>
                  <Field label="City">
                    <input className="form-input" placeholder="e.g. San Francisco" value={apolloForm.city} onChange={(e) => setApolloForm({ ...apolloForm, city: e.target.value })} />
                  </Field>
                  <Field label="State">
                    <input className="form-input" value={apolloForm.state} onChange={(e) => setApolloForm({ ...apolloForm, state: e.target.value })} />
                  </Field>
                  <Field label="Country">
                    <input className="form-input" value={apolloForm.country} onChange={(e) => setApolloForm({ ...apolloForm, country: e.target.value })} />
                  </Field>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4, flexWrap: "wrap" }}>
                  <div style={{ width: 180 }}>
                    <Field label="Number of leads">
                      <input className="form-input" type="number" min={1} max={1000} value={apolloForm.numberOfLeads} onChange={(e) => setApolloForm({ ...apolloForm, numberOfLeads: Number(e.target.value) })} />
                    </Field>
                  </div>
                  <button className="btn-primary btn-blue" style={{ marginTop: 18 }} disabled={saving === "apollo"} onClick={async () => { await startApolloJob(); setShowApolloModal(false); }}>
                    {saving === "apollo" ? <BtnSpinner /> : <><PlayArrowIcon sx={{ fontSize: 16 }} /> Scrape &amp; Save to DataBank</>}
                  </button>
                </div>
              </div>
              </div>
              </div>
            )}

            {/* ── LinkedIn style ── */}
            {collectSource === "LINKEDIN" && (
              <div className="collect-section">
                <div className="collect-section-hdr">
                  <div className="collect-section-icon icon-linkedin"><LinkedInIcon sx={{ fontSize: 20 }} /></div>
                  <div>
                    <div className="collect-section-title">LinkedIn Style</div>
                    <div className="collect-section-sub">Extract event attendees, post comments/likes, connections, or keyword-based profile search (via PhantomBuster / browser automation)</div>
                  </div>
                </div>
                <div className="form-grid-3">
                  <Field label="Collection mode" req>
                    <select className="form-select" value={linkedinForm.collectionMode} onChange={(e) => setLinkedinForm({ ...linkedinForm, collectionMode: e.target.value })}>
                      {LINKEDIN_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                  </Field>
                  {linkedinForm.collectionMode === "POST_ENGAGEMENT" && (
                    <Field label="Engagement type">
                      <select className="form-select" value={linkedinForm.engagementType} onChange={(e) => setLinkedinForm({ ...linkedinForm, engagementType: e.target.value })}>
                        {ENGAGEMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </Field>
                  )}
                  {linkedinForm.collectionMode === "PROFILE_SEARCH" && (
                    <Field label="Keyword" req>
                      <input className="form-input" placeholder="e.g. marketing manager" value={linkedinForm.keyword} onChange={(e) => setLinkedinForm({ ...linkedinForm, keyword: e.target.value })} />
                    </Field>
                  )}
                  {(linkedinForm.collectionMode === "EVENT_ATTENDEES" || linkedinForm.collectionMode === "POST_ENGAGEMENT") && (
                    <Field label="LinkedIn URL" req>
                      <input className="form-input" placeholder="https://www.linkedin.com/events/..." value={linkedinForm.targetUrl} onChange={(e) => setLinkedinForm({ ...linkedinForm, targetUrl: e.target.value })} />
                    </Field>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4, flexWrap: "wrap" }}>
                  <div style={{ width: 180 }}>
                    <Field label="Number of leads">
                      <input className="form-input" type="number" min={1} max={2000} value={linkedinForm.numberOfLeads} onChange={(e) => setLinkedinForm({ ...linkedinForm, numberOfLeads: Number(e.target.value) })} />
                    </Field>
                  </div>
                  <button className="btn-primary btn-outline" style={{ marginTop: 18 }} onClick={openLinkedInForFilter}>
                    <LinkedInIcon sx={{ fontSize: 16 }} /> Open LinkedIn
                  </button>
                  <button className="btn-primary btn-linkedin" style={{ marginTop: 18 }} disabled={saving === "linkedin"} onClick={startLinkedInJob}>
                    {saving === "linkedin" ? <BtnSpinner /> : <><LinkedInIcon sx={{ fontSize: 16 }} /> Start LinkedIn Job</>}
                  </button>
                </div>
              </div>
            )}

            {/* ── CSV Import style ── */}
            {collectSource === "CSV" && (
              <div className="collect-section">
                <div className="collect-section-hdr">
                  <div className="collect-section-icon icon-blue"><UploadFileIcon sx={{ fontSize: 20 }} /></div>
                  <div>
                    <div className="collect-section-title">CSV / Excel Import</div>
                    <div className="collect-section-sub">Upload a CSV or Excel (.xlsx/.xls) export from another tool → map columns to lead fields → each row runs through validate → dedupe → score, same as scraped leads</div>
                  </div>
                </div>

                {!csvRows.length ? (
                  <label className="csv-drop">
                    <UploadFileIcon sx={{ fontSize: 26, color: "#94A3B8" }} />
                    <div style={{ fontWeight: 600, marginTop: 6 }}>Click to choose a .csv or .xlsx file</div>
                    <div className="sub-text">First row must be the header row</div>
                    <input type="file" accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" style={{ display: "none" }} onChange={(e) => handleCsvFile(e.target.files?.[0])} />
                  </label>
                ) : (
                  <>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                      <div className="sub-text"><strong>{csvFileName}</strong> · {csvRows.length} row{csvRows.length === 1 ? "" : "s"} detected</div>
                      <button className="btn-outline" onClick={resetCsvImport}>Choose different file</button>
                    </div>
                    <div className="sec-divider blue">Map columns<span /></div>
                    <div className="form-grid-3">
                      {IMPORT_FIELDS.map((f) => (
                        <Field key={f.key} label={f.label} req={f.required}>
                          <select className="form-select" value={csvMapping[f.key] || ""} onChange={(e) => setCsvMapping({ ...csvMapping, [f.key]: e.target.value })}>
                            <option value="">— not mapped —</option>
                            {csvHeaders.map((h) => <option key={h} value={h}>{h}</option>)}
                          </select>
                        </Field>
                      ))}
                    </div>
                    <div className="tbl-wrap" style={{ border: "1px solid #E2E8F0", borderRadius: 12, marginTop: 6, maxHeight: 420, overflowY: "auto" }}>
                      <table>
                        <thead><tr>{csvHeaders.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                          {csvRows.map((row, i) => (
                            <tr key={i}>{csvHeaders.map((h) => <td key={h}>{row[h]}</td>)}</tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <button className="btn-primary btn-blue" style={{ marginTop: 14 }} disabled={csvImporting} onClick={importCsvRows}>
                      {csvImporting ? <BtnSpinner /> : <><UploadFileIcon sx={{ fontSize: 16 }} /> Import {csvRows.length} lead{csvRows.length === 1 ? "" : "s"}</>}
                    </button>
                  </>
                )}
                {csvError && <div className="error-text" style={{ marginTop: 8 }}>{csvError}</div>}
              </div>
            )}

            {/* ── API Import style ── */}
            {collectSource === "API" && (
              <div className="collect-section">
                <div className="collect-section-hdr">
                  <div className="collect-section-icon icon-blue"><ApiIcon sx={{ fontSize: 20 }} /></div>
                  <div>
                    <div className="collect-section-title">API Import</div>
                    <div className="collect-section-sub">Pull a JSON array of leads from an external API endpoint, or paste JSON directly</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 18, marginBottom: 12 }}>
                  <label className="check-row"><input type="radio" checked={apiImportMode === "paste"} onChange={() => setApiImportMode("paste")} />Paste JSON</label>
                  <label className="check-row"><input type="radio" checked={apiImportMode === "url"} onChange={() => setApiImportMode("url")} />Fetch from URL</label>
                </div>
                {apiImportMode === "url" ? (
                  <Field label="API endpoint (returns a JSON array of leads)" req>
                    <input className="form-input" placeholder="https://example.com/api/leads" value={apiImportUrl} onChange={(e) => setApiImportUrl(e.target.value)} />
                  </Field>
                ) : (
                  <Field label="Paste JSON array" req>
                    <textarea className="form-textarea" rows={6} placeholder='[{"name":"Jane Doe","email":"jane@acme.com","company":"Acme"}]' value={apiImportJson} onChange={(e) => setApiImportJson(e.target.value)} />
                  </Field>
                )}
                <button className="btn-primary btn-blue" style={{ marginTop: 10 }} disabled={apiImporting} onClick={runApiImport}>
                  {apiImporting ? <BtnSpinner /> : <><ApiIcon sx={{ fontSize: 16 }} /> Fetch &amp; Import</>}
                </button>
                {apiImportPreviewCount != null && <div className="sub-text" style={{ marginTop: 8 }}>Found {apiImportPreviewCount} record(s) in the response.</div>}
                {apiImportError && <div className="error-text" style={{ marginTop: 8 }}>{apiImportError}</div>}
              </div>
            )}

            {/* ── Business Card OCR (popup) ── */}
            {showOcrModal && (
              <div className="ls-modal-overlay" onClick={() => setShowOcrModal(false)}>
              <div className="ls-modal" onClick={(e) => e.stopPropagation()}>
              <div className="inline-form-hdr">
                <div className="inline-form-hdr-left">
                  <div className="inline-form-icon icon-blue"><DocumentScannerIcon sx={{ fontSize: 18 }} /></div>
                  <div>
                    <div className="inline-form-title">Business Card OCR</div>
                    <div className="inline-form-sub">Photograph business cards → OCR reads name, title, company, email, phone, website → each card runs through validate/dedupe/score</div>
                  </div>
                </div>
                <button className="inline-form-close" onClick={() => setShowOcrModal(false)}><CloseIcon sx={{ fontSize: 18 }} /></button>
              </div>
              <div className="ls-modal-body">
                {!ocrFiles.length ? (
                  <label className="csv-drop">
                    <DocumentScannerIcon sx={{ fontSize: 26, color: "#94A3B8" }} />
                    <div style={{ fontWeight: 600, marginTop: 6 }}>Click to choose business card photo(s)</div>
                    <div className="sub-text">JPG / PNG — select multiple to scan a whole stack at once</div>
                    <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={(e) => handleOcrFiles(e.target.files)} />
                  </label>
                ) : (
                  <>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                      <div className="sub-text"><strong>{ocrFiles.length}</strong> card photo{ocrFiles.length === 1 ? "" : "s"} selected</div>
                      <button className="btn-outline" onClick={() => { setOcrFiles([]); setOcrResult(null); }}>Choose different photos</button>
                    </div>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
                      {ocrFiles.map((f, i) => (
                        <div key={i} style={{ fontSize: 12, background: "#F1F5F9", padding: "4px 10px", borderRadius: 8, color: "#475569" }}>{f.name}</div>
                      ))}
                    </div>
                    <button className="btn-primary btn-blue" disabled={ocrScanning} onClick={runOcrScan}>
                      {ocrScanning ? <BtnSpinner /> : <><DocumentScannerIcon sx={{ fontSize: 16 }} /> Scan, Save to DataBank &amp; Add {ocrFiles.length} Lead{ocrFiles.length === 1 ? "" : "s"}</>}
                    </button>
                  </>
                )}

                {ocrResult && (
                  <div className="sub-text" style={{ marginTop: 14 }}>
                    Job #{ocrResult.id} · {ocrResult.recordsCreated || 0} lead(s) created, {ocrResult.recordsFailed || 0} failed
                    {ocrResult.errorMessage && <div className="error-text" style={{ marginTop: 6 }}>{ocrResult.errorMessage}</div>}
                  </div>
                )}
              </div>
              </div>
              </div>
            )}

            {/* ── Browser Extension (popup) ── */}
            {showExtensionModal && (
              <div className="ls-modal-overlay" onClick={() => setShowExtensionModal(false)}>
              <div className="ls-modal" onClick={(e) => e.stopPropagation()}>
              <div className="inline-form-hdr">
                <div className="inline-form-hdr-left">
                  <div className="inline-form-icon icon-blue"><ExtensionIcon sx={{ fontSize: 18 }} /></div>
                  <div>
                    <div className="inline-form-title">Browser Extension</div>
                    <div className="inline-form-sub">Install, sign in, then click it on any open page (LinkedIn profile, company site, directory listing) to capture a lead in one click</div>
                  </div>
                </div>
                <button className="inline-form-close" onClick={() => setShowExtensionModal(false)}><CloseIcon sx={{ fontSize: 18 }} /></button>
              </div>
              <div className="ls-modal-body">
                <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 18 }}>
                  <div style={{ flex: "1 1 260px", background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>1. Install</div>
                    <div className="sub-text">Add the extension from your browser's store, then sign in with your usual account — captures are pushed to POST /leadscraping/extension/capture using that session.</div>
                  </div>
                  <div style={{ flex: "1 1 260px", background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>2. Browse &amp; capture</div>
                    <div className="sub-text">On any page with contact info (LinkedIn profile, company "About" page, directory listing), click the extension icon to pull name, email, phone, company automatically.</div>
                  </div>
                  <div style={{ flex: "1 1 260px", background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: 12, padding: 16 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>3. Review</div>
                    <div className="sub-text">Every capture is saved to DataBank and lands in Raw Lead Pipeline with "Captured by: EXTENSION" — validate, dedupe-check, and convert exactly like scraped leads.</div>
                  </div>
                </div>
                <div className="sec-divider blue">Recent captures<span /></div>
                {extensionCaptures.length === 0 ? (
                  <div className="empty-state" style={{ padding: 20 }}>No leads captured from the browser extension yet.</div>
                ) : (
                  <div className="tbl-wrap" style={{ border: "1px solid #E2E8F0", borderRadius: 12 }}>
                    <table>
                      <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Page</th></tr></thead>
                      <tbody>
                        {extensionCaptures.map((r) => (
                          <tr key={r.id}>
                            <td>{r.extractedName || "—"}</td>
                            <td>{r.extractedCompany || "—"}</td>
                            <td>{r.extractedEmail || "—"}</td>
                            <td>{r.sourceUrl ? <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer">{r.sourcePageTitle || r.sourceUrl}</a> : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              </div>
              </div>
            )}
          </div>
        )}
        {/* ═══════════════ SCHEDULER TAB ═══════════════ */}
        {tab === "scheduler" && !loading && (
          <div style={{ padding: "20px" }}>
            <div className="collect-section">
              <div className="collect-section-hdr">
                <div className="collect-section-icon icon-emerald"><EventRepeatIcon sx={{ fontSize: 20 }} /></div>
                <div>
                  <div className="collect-section-title">New Recurring Directory Job</div>
                  <div className="collect-section-sub">Same Google Maps / directory form, plus a cron expression picked up automatically by the backend scheduler</div>
                </div>
              </div>
              <div className="form-grid-3">
                <Field label="Source" req>
                  <select className="form-select" value={directoryForm.sourceType} onChange={(e) => setDirectoryForm({ ...directoryForm, sourceType: e.target.value })}>
                    {DIRECTORY_SOURCES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
                  </select>
                </Field>
                <Field label="Keyword" req>
                  <input className="form-input" value={directoryForm.keyword} onChange={(e) => setDirectoryForm({ ...directoryForm, keyword: e.target.value })} />
                </Field>
                <Field label="City">
                  <input className="form-input" value={directoryForm.city} onChange={(e) => setDirectoryForm({ ...directoryForm, city: e.target.value })} />
                </Field>
                <Field label="Cron expression" req>
                  <input className="form-input mono" placeholder="0 0 6 * * *" value={directoryForm.scheduleCron} onChange={(e) => setDirectoryForm({ ...directoryForm, scheduleCron: e.target.value })} />
                </Field>
                <Field label="Number of leads">
                  <input className="form-input" type="number" min={1} value={directoryForm.numberOfLeads} onChange={(e) => setDirectoryForm({ ...directoryForm, numberOfLeads: Number(e.target.value) })} />
                </Field>
                <div style={{ display: "flex", alignItems: "flex-end" }}>
                  <button className="btn-primary btn-emerald" style={{ width: "100%", justifyContent: "center" }} disabled={saving === "directory"} onClick={() => {
                    if (!directoryForm.scheduleCron?.trim()) return notify("Cron expression is required to schedule", "error");
                    startDirectoryJob();
                  }}>
                    {saving === "directory" ? <BtnSpinner /> : <><EventRepeatIcon sx={{ fontSize: 16 }} /> Schedule Job</>}
                  </button>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 20, fontWeight: 700, fontSize: 14, color: "#0F172A" }}>Recurring Jobs</div>
            <div className="tbl-wrap" style={{ border: "1px solid #E2E8F0", borderRadius: 12, marginTop: 10 }}>
              <table>
                <thead><tr><th>Job</th><th>Source</th><th>Cron Expression</th><th>Last Run</th><th>Next Retry</th><th>Retry Count</th><th>Execution Time</th></tr></thead>
                <tbody>
                  {collectionJobs.filter((j) => j.isRecurring).length === 0 && (
                    <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">🕒</div>No recurring jobs configured yet.</div></td></tr>
                  )}
                  {collectionJobs.filter((j) => j.isRecurring).map((j) => (
                    <tr key={j.id}>
                      <td className="mono">#{j.id}</td>
                      <td><span className={`source-chip src-${(j.sourceType || "").toLowerCase()}`}>{j.sourceType}</span></td>
                      <td className="mono">{j.scheduleCron}</td>
                      <td className="sub-text">{fmt(j.lastTriggeredAt)}</td>
                      <td className="sub-text">{fmt(j.nextRetryTime)}</td>
                      <td>{j.retryCount ?? 0}/{j.maxRetries ?? 3}</td>
                      <td className="sub-text">{j.executionDuration ? `${j.executionDuration} ms` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* ═══════════════ DUPLICATE RULES TAB ═══════════════ */}
        {tab === "duplicates" && !loading && (
          <>
            <div className="toolbar">
              <div style={{ fontSize: 12.5, color: "#64748B" }}>Rules run in priority order (lowest first) during dedupe.</div>
              <div className="toolbar-right">
                <button className="btn-primary btn-emerald" onClick={() => { setShowRuleForm((v) => !v); setEditingRuleId(null); setRuleForm(EMPTY_RULE); }}>
                  <AddIcon sx={{ fontSize: 16 }} />New Rule
                </button>
              </div>
            </div>

            {showRuleForm && (
              <div className="inline-form-panel">
                <div className="inline-form-hdr">
                  <div className="inline-form-hdr-left">
                    <div className="inline-form-icon icon-emerald"><RuleIcon sx={{ fontSize: 18 }} /></div>
                    <div>
                      <div className="inline-form-title">{editingRuleId ? "Edit Rule" : "New Duplicate Rule"}</div>
                      <div className="inline-form-sub">EMAIL / PHONE / WEBSITE / COMPANY_NAME matching</div>
                    </div>
                  </div>
                  <button className="inline-form-close" onClick={() => { setShowRuleForm(false); setEditingRuleId(null); setRuleForm(EMPTY_RULE); }}><CloseIcon sx={{ fontSize: 18 }} /></button>
                </div>
                <div className="inline-form-body">
                  <div className="form-grid-2">
                    <Field label="Rule name" req><input className="form-input" value={ruleForm.ruleName} onChange={(e) => setRuleForm({ ...ruleForm, ruleName: e.target.value })} placeholder="e.g. Exact email match" /></Field>
                    <Field label="Rule type" req>
                      <select className="form-select" value={ruleForm.ruleType} onChange={(e) => setRuleForm({ ...ruleForm, ruleType: e.target.value })}>
                        {RULE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div className="form-grid-2">
                    <Field label="Match type">
                      <select className="form-select" value={ruleForm.matchType} onChange={(e) => setRuleForm({ ...ruleForm, matchType: e.target.value })}>
                        {MATCH_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </Field>
                    <Field label="Priority (lower runs first)"><input className="form-input" type="number" value={ruleForm.priority} onChange={(e) => setRuleForm({ ...ruleForm, priority: Number(e.target.value) })} /></Field>
                  </div>
                  <Field label="Description" wide><textarea className="form-textarea" rows={2} value={ruleForm.description} onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })} /></Field>
                  <div style={{ marginTop: 10 }}>
                    <label className="check-row"><input type="checkbox" checked={ruleForm.enabled} onChange={(e) => setRuleForm({ ...ruleForm, enabled: e.target.checked })} />Enabled</label>
                  </div>
                </div>
                <div className="inline-form-footer">
                  <button className="btn-outline" onClick={() => { setShowRuleForm(false); setEditingRuleId(null); setRuleForm(EMPTY_RULE); }}>Cancel</button>
                  <button className="btn-primary btn-emerald" disabled={saving === "rule"} onClick={saveRule}>{saving === "rule" ? <BtnSpinner /> : (editingRuleId ? "Update Rule" : "Save Rule")}</button>
                </div>
              </div>
            )}

            {!showRuleForm && (
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>Rule</th><th>Type</th><th>Match</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {duplicateRules.length === 0 && (
                      <tr><td colSpan={6}><div className="empty-state"><div className="empty-icon">🧩</div>No duplicate rules yet.</div></td></tr>
                    )}
                    {duplicateRules.sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0)).map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.ruleName}</strong>{r.description && <div className="sub-text">{r.description}</div>}</td>
                        <td><span className="method-chip">{r.ruleType}</span></td>
                        <td className="sub-text">{r.matchType}</td>
                        <td style={{ fontWeight: 700 }}>{r.priority}</td>
                        <td><span className={`pill ${r.enabled ? "on" : "off"}`}>{r.enabled ? "Enabled" : "Disabled"}</span></td>
                        <td>
                          <div className="act-btns">
                            <button className="act-btn edit" title="Edit" onClick={() => editRule(r)}><RuleIcon sx={{ fontSize: 16 }} /></button>
                            <button className="act-btn edit" title={r.enabled ? "Disable" : "Enable"} onClick={() => toggleRuleEnabled(r)}>{r.enabled ? <CancelIcon sx={{ fontSize: 16 }} /> : <CheckCircleIcon sx={{ fontSize: 16 }} />}</button>
                            <button className="act-btn del" title="Delete" onClick={() => removeRule(r.id)}><DeleteOutlineIcon sx={{ fontSize: 16 }} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
        {/* ═══════════════ EXPORT CENTER TAB ═══════════════ */}
        {tab === "export" && !loading && (
          <div style={{ padding: "20px" }}>
            <div className="collect-section">
              <div className="collect-section-hdr">
                <div className="collect-section-icon icon-emerald"><FileDownloadIcon sx={{ fontSize: 20 }} /></div>
                <div>
                  <div className="collect-section-title">Export Leads</div>
                  <div className="collect-section-sub">Export all leads, or filter by status first</div>
                </div>
              </div>
              <div className="form-grid-3">
                <Field label="Status filter">
                  <select className="form-select" value={exportStatusFilter} onChange={(e) => setExportStatusFilter(e.target.value)}>
                    <option value="ALL">ALL</option>
                    <option value="NEW">NEW</option>
                    <option value="HOT">HOT</option>
                    <option value="WARM">WARM</option>
                    <option value="COLD">COLD</option>
                    <option value="CONVERTED">CONVERTED</option>
                  </select>
                </Field>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 4, flexWrap: "wrap" }}>
                {EXPORT_FORMATS.map((f) => (
                  <button key={f.value} className="btn-primary btn-emerald" disabled={exporting === f.value} onClick={() => runExport(f.value)}>
                    <FileDownloadIcon sx={{ fontSize: 15 }} />{exporting === f.value ? "Exporting…" : `Export ${f.label}`}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 20, fontWeight: 700, fontSize: 14, color: "#0F172A" }}>Download History</div>
            <div className="tbl-wrap" style={{ border: "1px solid #E2E8F0", borderRadius: 12, marginTop: 10 }}>
              <table>
                <thead><tr><th>Type</th><th>Records</th><th>Status</th><th>Filter</th><th>Export Date</th></tr></thead>
                <tbody>
                  {exportHistory.length === 0 && (
                    <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon">📦</div>No exports yet.</div></td></tr>
                  )}
                  {exportHistory.map((h) => (
                    <tr key={h.id}>
                      <td><span className="method-chip">{h.exportType}</span></td>
                      <td style={{ fontWeight: 700 }}>{h.recordCount}</td>
                      <td><Badge text={h.status} /></td>
                      <td className="sub-text">{h.filterStatus || "ALL"}</td>
                      <td className="sub-text">{fmt(h.exportedAt || h.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Lead Table Improvements: "View" action detail modal */}
      {viewRaw && (
        <div className="ls-modal-overlay" onClick={() => setViewRaw(null)}>
          <div className="ls-modal" onClick={(e) => e.stopPropagation()}>
            <div className="inline-form-hdr">
              <div className="inline-form-hdr-left">
                <div className="inline-form-icon icon-blue"><VisibilityIcon sx={{ fontSize: 18 }} /></div>
                <div>
                  <div className="inline-form-title">{viewRaw.extractedCompany || viewRaw.extractedName || `Lead #${viewRaw.id}`}</div>
                  <div className="inline-form-sub">Raw capture #{viewRaw.id}</div>
                </div>
              </div>
              <button className="inline-form-close" onClick={() => setViewRaw(null)}><CloseIcon sx={{ fontSize: 18 }} /></button>
            </div>
            <div className="ls-modal-body">
              <div className="modal-grid">
                <div><div className="form-label">Name</div><div>{viewRaw.extractedName || "—"}</div></div>
                <div><div className="form-label">Job title</div><div>{viewRaw.extractedJobTitle || "—"}</div></div>
                <div><div className="form-label">Email</div><div>{viewRaw.extractedEmail || "—"}</div></div>
                <div><div className="form-label">Phone</div><div>{viewRaw.extractedPhone || "—"}</div></div>
                <div><div className="form-label">Company</div><div>{viewRaw.extractedCompany || "—"}</div></div>
                <div><div className="form-label">Website</div><div>{viewRaw.extractedWebsite || "—"}</div></div>
                <div><div className="form-label">City / State</div><div>{[viewRaw.extractedCity, viewRaw.extractedState].filter(Boolean).join(", ") || "—"}</div></div>
                <div><div className="form-label">Country</div><div>{viewRaw.extractedCountry || "—"}</div></div>
                <div><div className="form-label">Source</div><div>{viewRaw.leadSourceCode || viewRaw.sourceName || "—"}</div></div>
                <div><div className="form-label">Captured by</div><div>{viewRaw.capturedByMethod || "—"}</div></div>
                <div><div className="form-label">Status</div><div><Badge text={viewRaw.processingStatus} /></div></div>
                <div><div className="form-label">Duplicate</div><div>{viewRaw.isDuplicate ? `Possible dup of Lead #${viewRaw.duplicateOfLeadId}` : "No"}</div></div>
                <div><div className="form-label">Score / Quality</div><div>{viewRaw.leadScore ?? "—"} {viewRaw.leadQuality ? `(${viewRaw.leadQuality})` : ""}</div></div>
                <div><div className="form-label">Created</div><div>{fmt(viewRaw.createdAt)}</div></div>
              </div>
              {viewRaw.validationErrors && <div className="error-text" style={{ marginTop: 10 }}>{viewRaw.validationErrors}</div>}
            </div>
            <div className="inline-form-footer">
              <button className="btn-outline" onClick={() => exportRawLeadsToCsv([viewRaw], `lead-${viewRaw.id}.csv`)}><DownloadIcon sx={{ fontSize: 15 }} />Export</button>
              {!["CONVERTED", "REJECTED"].includes(viewRaw.processingStatus) && (
                <button className="btn-outline" onClick={() => { doReject(viewRaw.id); setViewRaw(null); }}>Reject</button>
              )}
              {viewRaw.processingStatus === "VALIDATED" && !viewRaw.isDuplicate && (
                <button className="btn-primary btn-emerald" onClick={() => { doConvert(viewRaw.id); setViewRaw(null); }}>Convert to Lead</button>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`ls-toast ${toast.type === "error" ? "toast-error" : "toast-success"}`}>
          {toast.type === "error" ? <CancelIcon sx={{ fontSize: 16 }} /> : <CheckCircleIcon sx={{ fontSize: 16 }} />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  .ls-app *,.ls-app *::before,.ls-app *::after{box-sizing:border-box}
  .ls-app{padding:28px;width:100%;font-family:'DM Sans',sans-serif;color:#0F172A;background:#EEF2F7;min-height:100vh}

  .ls-header{background:linear-gradient(135deg,#0A1628 0%,#0D3260 35%,#1A73E8 70%,#1557B0 100%);border-radius:16px;padding:22px 28px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;margin-bottom:22px;box-shadow:0 8px 32px rgba(10,22,40,.32)}
  .ls-header::before{content:'';position:absolute;top:-60px;right:-60px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.06)}
  .hdr-left{display:flex;align-items:center;gap:14px;position:relative;z-index:1}
  .hdr-icon{width:46px;height:46px;background:rgba(255,255,255,.16);border-radius:13px;display:flex;align-items:center;justify-content:center;color:#fff;border:1px solid rgba(255,255,255,.24)}
  .hdr-title{font-size:20px;font-weight:800;color:#fff;line-height:1.2}
  .hdr-sub{font-size:12px;color:rgba(255,255,255,.68);margin-top:3px}
  .hdr-refresh{background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.28);border-radius:9px;padding:8px 16px;font-size:12px;font-weight:700;color:#fff;cursor:pointer;display:flex;align-items:center;gap:6px;position:relative;z-index:1;font-family:inherit}
  .hdr-refresh:hover{background:rgba(255,255,255,.22)}

  .kpi-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
  .kpi-card{border-radius:13px;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;transition:transform .18s}
  .kpi-card:hover{transform:translateY(-2px)}
  .kpi-card::after{content:'';position:absolute;right:-16px;bottom:-16px;width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.08)}
  .kpi-emerald{background:linear-gradient(135deg,#064E3B,#059669);box-shadow:0 4px 16px rgba(5,150,105,.3)}
  .kpi-green{background:linear-gradient(135deg,#14532D,#22C55E);box-shadow:0 4px 16px rgba(34,197,94,.28)}
  .kpi-blue{background:linear-gradient(135deg,#1E3A8A,#2563EB);box-shadow:0 4px 16px rgba(37,99,235,.28)}
  .kpi-amber{background:linear-gradient(135deg,#92400E,#D97706);box-shadow:0 4px 16px rgba(217,119,6,.28)}
  .kpi-red{background:linear-gradient(135deg,#7F1D1D,#DC2626);box-shadow:0 4px 16px rgba(220,38,38,.28)}
  .kpi-purple{background:linear-gradient(135deg,#4C1D95,#7C3AED);box-shadow:0 4px 16px rgba(124,58,237,.28)}
  .kpi-indigo{background:linear-gradient(135deg,#312E81,#4F46E5);box-shadow:0 4px 16px rgba(79,70,229,.28)}
  .kpi-icon{width:40px;height:40px;background:rgba(255,255,255,.16);border-radius:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;z-index:1;border:1px solid rgba(255,255,255,.2);color:#fff}
  .kpi-label{font-size:9px;font-weight:700;color:rgba(255,255,255,.72);text-transform:uppercase;letter-spacing:.07em;margin-bottom:5px}
  .kpi-value{font-size:28px;font-weight:800;color:#fff;line-height:1}

  .main-card{background:#fff;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 2px 8px rgba(0,0,0,.05);overflow:hidden}
  .tab-bar{display:flex;border-bottom:1px solid #E8EDF5;padding:0 4px;background:#FAFBFD;flex-wrap:wrap}
  .tab-btn{padding:12px 16px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;color:#64748B;background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s;margin-bottom:-1px;white-space:nowrap}
  .tab-btn:hover{color:#1A73E8}
  .tab-btn.active{color:#1A73E8;border-bottom-color:#1A73E8}

  .toolbar{padding:14px 20px;border-bottom:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  .toolbar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .search-wrap{position:relative}
  .search-icon{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;display:flex}
  .search-input{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:9px;padding:8px 12px 8px 34px;outline:none;width:240px;transition:all .15s}
  .search-input:focus{background:#fff;border-color:#1A73E8;box-shadow:0 0 0 3px rgba(26,115,232,.1)}
  .status-filter{width:auto;padding:8px 30px 8px 12px}

  .tbl-wrap{overflow-x:auto}
  table{width:100%;border-collapse:collapse}
  thead{background:#F8FAFC}
  th{font-size:10px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.07em;padding:10px 14px;text-align:left;border-bottom:1px solid #E8EDF5;white-space:nowrap}
  td{font-size:13px;color:#1E293B;padding:11px 14px;border-bottom:1px solid #F1F5F9;vertical-align:middle}
  tr:last-child td{border-bottom:none}
  tr:hover td{background:#F0F6FF}
  .mono{font-family:'DM Mono',monospace;font-size:11.5px}
  .ls-avatar{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#1A73E8,#0D3260);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0}
  .sub-text{font-size:11.5px;color:#64748B;margin-top:2px}
  .error-text{font-size:11px;color:#DC2626;margin-top:2px}
  .dup-note{font-size:10.5px;color:#D97706;margin-top:2px}
  .method-chip{font-size:11px;background:#F1F5F9;color:#475569;padding:2px 8px;border-radius:6px;font-weight:600}

  .badge{display:inline-flex;align-items:center;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:6px;white-space:nowrap}
  .pill{font-size:10.5px;font-weight:700;padding:3px 10px;border-radius:20px}
  .pill.on{background:#F0FDF4;color:#059669}
  .pill.off{background:#F1F5F9;color:#64748B}

  .act-btns{display:flex;gap:3px}
  .act-btn{background:none;border:none;cursor:pointer;padding:5px;border-radius:6px;display:flex;align-items:center;transition:all .12s;color:#94A3B8}
  .act-btn.edit{color:#2563EB}.act-btn.edit:hover{background:#EFF6FF}
  .act-btn.del{color:#DC2626}.act-btn.del:hover{background:#FEF2F2}
  .act-btn.go{color:#059669}.act-btn.go:hover{background:#ECFDF5}
  .act-btn:disabled{opacity:.4;cursor:not-allowed}

  .spinner-wrap{display:flex;align-items:center;justify-content:center;padding:52px}
  .spinner{width:26px;height:26px;border:3px solid #E2E8F0;border-top-color:#1A73E8;border-radius:50%;animation:spin .7s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .empty-state{text-align:center;padding:52px 20px;color:#94A3B8;font-size:13px}
  .empty-icon{font-size:38px;margin-bottom:10px}

  .ls-toast{position:fixed;bottom:24px;right:24px;z-index:3000;padding:12px 18px;border-radius:10px;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.15);display:flex;align-items:center;gap:8px;animation:toastIn .2s ease}
  .toast-success{background:#059669;color:#fff}.toast-error{background:#DC2626;color:#fff}
  @keyframes toastIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}

  .inline-form-panel{margin:0 0 16px;border-bottom:1px solid #F1F5F9;background:#F8FAFC;animation:panelIn .2s ease}
  @keyframes panelIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
  .inline-form-hdr{padding:16px 20px;display:flex;align-items:center;justify-content:space-between}
  .inline-form-hdr-left{display:flex;align-items:center;gap:12px}
  .inline-form-icon{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff}
  .icon-emerald{background:linear-gradient(135deg,#059669,#047857)}
  .icon-blue{background:linear-gradient(135deg,#2563EB,#1D4ED8)}
  .inline-form-title{font-size:15px;font-weight:700;color:#0F172A}
  .inline-form-sub{font-size:11.5px;color:#64748B;margin-top:2px}
  .inline-form-close{background:none;border:none;cursor:pointer;color:#94A3B8;display:flex;padding:6px;border-radius:7px;transition:all .12s}
  .inline-form-close:hover{background:#E2E8F0;color:#334155}
  .inline-form-body{padding:4px 20px 4px}
  .inline-form-footer{padding:14px 20px;display:flex;justify-content:flex-end;gap:10px;border-top:1px solid #E8EDF5}
  .hdr-emerald{background:linear-gradient(135deg,#064E3B 0%,#059669 45%,#22C55E 100%)}
  .hdr-blue{background:linear-gradient(135deg,#1E3A8A 0%,#2563EB 100%)}

  .sec-divider{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-bottom:12px;display:flex;align-items:center;gap:8px}
  .sec-divider.green{color:#059669}.sec-divider.blue{color:#2563EB}
  .sec-divider::after{content:'';flex:1;height:1px;background:#E2E8F0}
  .sec-block{margin-bottom:18px}
  .form-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
  .form-group{display:flex;flex-direction:column;gap:5px}
  .form-group.wide{grid-column:span 2}
  .form-label{font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.06em}
  .form-label .req{color:#EF4444;margin-left:3px}
  .form-input,.form-select,.form-textarea{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#fff;border:1.5px solid #E2E8F0;border-radius:9px;padding:10px 13px;width:100%;outline:none;transition:border .15s,box-shadow .15s}
  .form-input:focus,.form-select:focus,.form-textarea:focus{border-color:#1A73E8;box-shadow:0 0 0 3px rgba(26,115,232,.1)}
  .form-textarea{resize:vertical;min-height:60px}
  select.form-select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:30px}
  .check-row{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#334155}

  .btn-primary{color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 18px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s}
  .btn-primary:hover{filter:brightness(.92);transform:translateY(-1px)}
  .btn-primary:disabled{opacity:.7;cursor:not-allowed;transform:none}
  .btn-spinner{width:14px;height:14px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;display:inline-block;animation:spin .7s linear infinite}
  .btn-emerald{background:linear-gradient(135deg,#059669,#047857)}
  .btn-blue{background:linear-gradient(135deg,#2563EB,#1D4ED8)}
  .btn-outline{background:#fff;color:#475569;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;padding:8px 16px;border-radius:8px;border:1.5px solid #CBD5E1;cursor:pointer;transition:all .15s}
  .btn-outline:hover{border-color:#94A3B8;background:#F8FAFC}

  @media (max-width:700px){.kpi-row{grid-template-columns:1fr 1fr}.form-grid-2,.form-grid-3{grid-template-columns:1fr}}

  .job-progress-wrap{display:flex;align-items:center;gap:8px}
  .job-progress-bar{flex:1;height:7px;background:#E2E8F0;border-radius:4px;overflow:hidden}
  .job-progress-fill{height:100%;background:linear-gradient(90deg,#059669,#22C55E);border-radius:4px;transition:width .3s ease}
  .job-progress-pct{font-size:11px;font-weight:700;color:#059669;min-width:32px;text-align:right}

  .live-logs{max-height:180px;overflow-y:auto;padding:12px 16px;font-family:'DM Mono',monospace}
  .live-log-line{font-size:11px;color:#A7F3D0;line-height:1.7;white-space:pre-wrap}

  .captcha-card{display:flex;align-items:center;justify-content:space-between;gap:16px;background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;padding:18px 20px;margin-bottom:14px;box-shadow:0 2px 8px rgba(0,0,0,.04)}
  .captcha-card-left{display:flex;align-items:flex-start;gap:14px}

  .form-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:14px}

  .collect-section{background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:14px;padding:20px}
  .collect-section-hdr{display:flex;align-items:flex-start;gap:14px;margin-bottom:18px}
  .collect-section-icon{width:42px;height:42px;border-radius:11px;display:flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0}
  .collect-section-title{font-size:15px;font-weight:700;color:#0F172A}
  .collect-section-sub{font-size:12px;color:#64748B;margin-top:3px}
  .icon-linkedin{background:linear-gradient(135deg,#0A66C2,#004182)}
  .btn-linkedin{background:linear-gradient(135deg,#0A66C2,#004182)}

  .source-chip{display:inline-block;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:6px;letter-spacing:.04em}
  .src-google_maps{background:#E8F5E9;color:#2E7D32}
  .src-indiamart{background:#FFF3E0;color:#E65100}
  .src-justdial{background:#E3F2FD;color:#1565C0}
  .src-yellow_pages{background:#FFFDE7;color:#F57F17}
  .src-linkedin{background:#E3F2FD;color:#0A66C2}
  .src-company_website{background:#EDE7F6;color:#4527A0}
  .src-apollo{background:#EDE9FE;color:#6D28D9}
  .src-ocr{background:#FEF3C7;color:#B45309}
  .src-extension{background:#DBEAFE;color:#1D4ED8}

  .analytics-card{background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;padding:20px;display:flex;align-items:center;gap:16px;box-shadow:0 2px 8px rgba(0,0,0,.04)}
  .analytics-hot{border-left:4px solid #DC2626}
  .analytics-warm{border-left:4px solid #D97706}
  .analytics-cold{border-left:4px solid #2563EB}
  .analytics-card-icon{font-size:32px;line-height:1}
  .analytics-card-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#64748B;margin-bottom:4px}
  .analytics-card-value{font-size:32px;font-weight:800;color:#0F172A;line-height:1}
  .analytics-card-sub{font-size:11px;color:#94A3B8;margin-top:4px}
  .analytics-panel{background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;padding:18px;box-shadow:0 2px 8px rgba(0,0,0,.04)}
  .analytics-panel-title{font-size:12px;font-weight:700;color:#334155;margin-bottom:14px;text-transform:uppercase;letter-spacing:.06em}

  /* Source selector pills (Section 2) */
  .quick-tools-row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}
  .quick-tool-btn{display:flex;align-items:center;gap:7px;font-family:'DM Sans',sans-serif;font-size:12.5px;font-weight:700;color:#fff;background:linear-gradient(135deg,#1A73E8,#0D3260);border:none;border-radius:10px;padding:9px 16px;cursor:pointer;transition:opacity .15s;text-decoration:none}
  .quick-tool-btn:hover{opacity:.9}
  .download-extension-btn{background:linear-gradient(135deg,#12E29B,#0E9F5C);box-shadow:0 4px 14px rgba(18,226,155,.35)}
  .source-pill-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
  .source-pill{display:flex;align-items:center;gap:6px;font-family:'DM Sans',sans-serif;font-size:12.5px;font-weight:600;color:#475569;background:#fff;border:1.5px solid #E2E8F0;border-radius:20px;padding:8px 15px;cursor:pointer;transition:all .15s}
  .source-pill:hover{border-color:#94A3B8;background:#F8FAFC}
  .source-pill.active{background:linear-gradient(135deg,#1A73E8,#0D3260);border-color:transparent;color:#fff}

  /* CSV Import drop zone */
  .csv-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:2px dashed #CBD5E1;border-radius:12px;padding:36px 20px;cursor:pointer;background:#fff;transition:all .15s}
  .csv-drop:hover{border-color:#1A73E8;background:#F0F6FF}

  /* Lead Table Improvements: bulk action bar + pagination */
  .bulk-bar{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#EFF6FF;border-bottom:1px solid #DBEAFE;font-size:12.5px;font-weight:600;color:#1D4ED8}
  .bulk-bar .btn-outline{padding:6px 12px;font-size:12px;display:flex;align-items:center;gap:5px}
  .pager{display:flex;align-items:center;justify-content:space-between;padding:14px 4px 4px}
  .pager-btns{display:flex;gap:6px}
  .pager-btns .act-btn{border:1.5px solid #E2E8F0;border-radius:7px}

  /* View-details modal */
  .ls-modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;z-index:4000;padding:20px}
  .ls-modal{background:#fff;border-radius:14px;max-width:640px;width:100%;max-height:86vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)}
  .ls-modal-body{padding:16px 20px}
  .modal-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .modal-grid .form-label{margin-bottom:3px}
  @media (max-width:640px){.modal-grid{grid-template-columns:1fr}}
`;