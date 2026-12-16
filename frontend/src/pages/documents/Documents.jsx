import React, { useEffect, useState, useRef } from "react";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import {
  Snackbar, Alert, Dialog, DialogContent, DialogActions,
  TextField, IconButton, LinearProgress,
  InputAdornment, TablePagination
} from "@mui/material";
import UploadFileIcon      from "@mui/icons-material/UploadFile";
import DeleteIcon          from "@mui/icons-material/Delete";
import DownloadIcon        from "@mui/icons-material/Download";
import AddIcon             from "@mui/icons-material/Add";
import EditIcon            from "@mui/icons-material/Edit";
import DescriptionIcon     from "@mui/icons-material/Description";
import ImageIcon           from "@mui/icons-material/Image";
import PictureAsPdfIcon    from "@mui/icons-material/PictureAsPdf";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import FolderIcon          from "@mui/icons-material/Folder";
import CloseIcon           from "@mui/icons-material/Close";
import SearchIcon          from "@mui/icons-material/Search";
import api from "../../api/api";

/* ─── MUI form helpers ─────────────────────────────────────────────────── */
const H = "38px", R = "8px", BC = "#CBD5E1", BCH = "#94A3B8", BCF = "#6366F1", FS = "13px", TC = "#1E293B", PLC = "#94A3B8";
const TX = {
  width: "100%",
  "& .MuiOutlinedInput-root": { height: H, borderRadius: R, background: "#fff", fontSize: FS, "& fieldset": { borderColor: BC, borderWidth: "1.5px" }, "&:hover fieldset": { borderColor: BCH }, "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "2px" } },
  "& .MuiInputBase-input": { height: H, padding: "0 12px", boxSizing: "border-box", fontSize: FS, color: TC, "&::placeholder": { color: PLC, opacity: 1 } },
  "& .MuiInputBase-adornedStart .MuiInputBase-input": { paddingLeft: "4px" },
};
const TX_TA = {
  width: "100%",
  "& .MuiOutlinedInput-root": { borderRadius: R, background: "#fff", fontSize: FS, "& fieldset": { borderColor: BC, borderWidth: "1.5px" }, "&:hover fieldset": { borderColor: BCH }, "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "2px" } },
  "& .MuiInputBase-input": { fontSize: FS, color: TC, "&::placeholder": { color: PLC, opacity: 1 } },
};
const TX_DATE = { ...TX, "& .MuiInputBase-input": { ...TX["& .MuiInputBase-input"], padding: "0 12px" } };
const Lbl = ({ children, req }) => (
  <label style={{ fontSize: "10.5px", fontWeight: 700, color: "#64748B", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 5, display: "block" }}>
    {children}{req && <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>}
  </label>
);
const FF = ({ label, req, children }) => (
  <div style={{ display: "flex", flexDirection: "column", width: "100%", minWidth: 0 }}>
    <Lbl req={req}>{label}</Lbl>
    {children}
  </div>
);

/* ─── file icon helper ─────────────────────────────────────────────────── */
const fileIcon = (name, size = 20) => {
  const ext = (name || "").split(".").pop().toLowerCase();
  if (["jpg","jpeg","png","gif","webp"].includes(ext)) return <ImageIcon sx={{ color: "#059669", fontSize: size }}/>;
  if (ext === "pdf") return <PictureAsPdfIcon sx={{ color: "#DC2626", fontSize: size }}/>;
  if (["doc","docx"].includes(ext)) return <DescriptionIcon sx={{ color: "#2563EB", fontSize: size }}/>;
  return <InsertDriveFileIcon sx={{ color: "#6B7280", fontSize: size }}/>;
};

const folderColors = { Reports: "#2563EB", Contracts: "#7C3AED", Finance: "#059669", HR: "#D97706", default: "#6B7280" };
const gfc = f => folderColors[f] || folderColors.default;

/* ─── Spinner SVG ─────────────────────────────────────────────────────── */
const Spin = ({ color = "#fff", size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5"
    style={{ animation: "docSpin 0.8s linear infinite", flexShrink: 0 }}>
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
  </svg>
);

/* ─── CSS ──────────────────────────────────────────────────────────────── */
const css = `
  @keyframes docSpin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes docFadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes dcPop { from{opacity:0;transform:scale(0.92) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
  @keyframes slideDown { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }

  .doc-wrap { font-family:'Google Sans',Roboto,sans-serif; background:#EEF2F7; min-height:calc(100vh - 64px); padding:28px; }

  /* BANNER */
  .doc-banner { background:linear-gradient(135deg,#312E81 0%,#4F46E5 50%,#6366F1 80%,#0891B2 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; margin-bottom:22px; box-shadow:0 8px 32px rgba(79,70,229,0.28); }
  .doc-banner::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .doc-banner::after  { content:''; position:absolute; bottom:-40px; right:160px; width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .doc-banner-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .doc-banner-icon  { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .doc-banner-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; }
  .doc-banner-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }
  .doc-btn-new { background:#fff; color:#312E81; font-family:inherit; font-size:13px; font-weight:700; padding:9px 18px; border-radius:10px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; box-shadow:0 2px 8px rgba(0,0,0,.12); transition:all .18s; position:relative; z-index:1; }
  .doc-btn-new:hover { transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,.16); }

  /* KPI */
  .doc-kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:22px; }
  .doc-kpi { border-radius:13px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform 0.18s,box-shadow 0.18s; }
  .doc-kpi:hover { transform:translateY(-2px); }
  .doc-kpi::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .doc-kpi.indigo { background:linear-gradient(135deg,#312E81,#4F46E5); box-shadow:0 4px 16px rgba(79,70,229,.30); }
  .doc-kpi.red    { background:linear-gradient(135deg,#991B1B,#DC2626); box-shadow:0 4px 16px rgba(220,38,38,.28); }
  .doc-kpi.green  { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 16px rgba(5,150,105,.28); }
  .doc-kpi.teal   { background:linear-gradient(135deg,#0E7490,#0891B2); box-shadow:0 4px 16px rgba(8,145,178,.28); }
  .doc-kpi-icon  { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .doc-kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .doc-kpi-value { font-size:28px; font-weight:800; color:#fff; line-height:1; }
  .doc-kpi-sub   { font-size:10px; color:rgba(255,255,255,.58); margin-top:4px; }

  /* MAIN CARD */
  .doc-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,.05); overflow:hidden; }
  .doc-card-toolbar { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .doc-toolbar-left  { display:flex; align-items:center; gap:8px; }
  .doc-toolbar-title { font-size:13px; font-weight:600; color:#0F172A; }
  .doc-count-badge   { background:#EDE9FE; color:#6366F1; font-size:10px; font-weight:700; padding:2px 8px; border-radius:20px; }

  /* SEARCH */
  .doc-search-wrap { position:relative; }
  .doc-search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .doc-search-input { font-family:inherit; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:8px 12px 8px 34px; outline:none; width:240px; transition:all 0.15s; }
  .doc-search-input:focus { background:#fff; border-color:#6366F1; box-shadow:0 0 0 3px rgba(99,102,241,0.10); }

  /* TABLE */
  .doc-tbl-wrap { overflow-x:auto; }
  .doc-tbl { width:100%; border-collapse:collapse; }
  .doc-tbl thead { background:#F8FAFC; }
  .doc-tbl th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; cursor:pointer; user-select:none; }
  .doc-tbl th:first-child { padding-left:20px; }
  .doc-tbl th.right { text-align:right; padding-right:20px; }
  .doc-tbl th:hover { color:#6366F1; }
  .doc-tbl th.sorted { color:#6366F1; }
  .doc-tbl td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  .doc-tbl td:first-child { padding-left:20px; }
  .doc-tbl tr:last-child td { border-bottom:none; }
  .doc-tbl tr:hover td { background:#F5F3FF; }

  /* CELLS */
  .doc-file-cell { display:flex; align-items:center; gap:10px; }
  .doc-file-icon-wrap { width:34px; height:34px; border-radius:9px; background:#F1F5F9; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .doc-file-name { font-weight:600; font-size:13px; color:#0F172A; }
  .doc-file-sub  { font-size:11px; color:#94A3B8; margin-top:1px; }
  .doc-folder-chip { display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:700; padding:2px 9px; border-radius:6px; }
  .doc-text-muted { font-size:13px; color:#64748B; }

  /* ACTIONS */
  .doc-actions { display:flex; gap:3px; justify-content:flex-end; }
  .doc-btn-icon { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:6px; transition:all 0.12s; color:#94A3B8; }
  .doc-btn-icon.download:hover { background:#D1FAE5; color:#059669; }
  .doc-btn-icon.email:hover    { background:#EFF6FF; color:#2563EB; }
  .doc-btn-icon.share:hover    { background:#FEF9C3; color:#D97706; }
  .doc-btn-icon.edit:hover     { background:#EFF6FF; color:#2563EB; }
  .doc-btn-icon.del:hover      { background:#FEF2F2; color:#DC2626; }

  /* EMPTY */
  .doc-empty { text-align:center; padding:52px 20px; color:#94A3B8; }
  .doc-empty-icon { font-size:38px; margin-bottom:10px; }
  .doc-empty-text { font-size:13px; }

  /* MODAL SECTION */
  .doc-modal-section { font-size:10px; font-weight:800; color:#6366F1; text-transform:uppercase; letter-spacing:.08em; margin-bottom:6px; }
  .doc-modal-divider { height:1px; background:#E2E8F0; margin-bottom:16px; }

  /* PUBLIC URL BADGE */
  .pub-url-box { background:#F0FDF4; border:1.5px solid #86EFAC; border-radius:10px; padding:10px 14px; font-size:12px; color:#15803D; font-weight:600; display:flex; align-items:center; gap:8px; word-break:break-all; margin-top:8px; animation:docFadeIn 0.25s ease; }
  .pub-url-copy { background:#16A34A; color:#fff; border:none; border-radius:7px; padding:4px 10px; font-size:11px; font-weight:700; cursor:pointer; flex-shrink:0; transition:all 0.15s; }
  .pub-url-copy:hover { background:#15803D; }

  /* EMAIL ATTACH SUGGESTION */
  .attach-suggestion-box { background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:10px; overflow:hidden; animation:slideDown 0.2s ease; }
  .attach-suggestion-header { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; padding:8px 12px; background:#F1F5F9; border-bottom:1px solid #E2E8F0; }
  .attach-doc-item { display:flex; align-items:center; gap:10px; padding:8px 12px; cursor:pointer; transition:background 0.12s; border-bottom:1px solid #F1F5F9; }
  .attach-doc-item:last-child { border-bottom:none; }
  .attach-doc-item:hover { background:#EDE9FE; }
  .attach-doc-item.selected { background:#EDE9FE; }
  .attach-doc-check { width:16px; height:16px; border-radius:4px; border:2px solid #CBD5E1; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:all 0.12s; }
  .attach-doc-check.checked { background:#6366F1; border-color:#6366F1; }
  .attach-doc-name { font-size:12px; font-weight:600; color:#0F172A; }
  .attach-doc-meta { font-size:11px; color:#94A3B8; }

  /* CHIPS */
  .attached-chip { display:inline-flex; align-items:center; gap:5px; background:#EDE9FE; color:#6366F1; font-size:11px; font-weight:700; padding:3px 8px; border-radius:20px; }
  .attached-chip button { background:none; border:none; cursor:pointer; color:#6366F1; padding:0; display:flex; line-height:1; }

  /* VIEW MODE TOGGLE */
  .view-toggle { display:flex; background:#F1F5F9; border-radius:8px; padding:3px; gap:2px; }
  .view-toggle-btn { flex:1; padding:5px 12px; font-size:11px; font-weight:700; border:none; border-radius:6px; cursor:pointer; font-family:inherit; transition:all 0.15s; color:#64748B; background:none; }
  .view-toggle-btn.active { background:#fff; color:#6366F1; box-shadow:0 1px 4px rgba(0,0,0,0.10); }

  /* TAG INPUT */
  .tag-input-wrap { display:flex; flex-wrap:wrap; gap:5px; padding:6px 10px; background:#fff; border:1.5px solid #CBD5E1; border-radius:8px; cursor:text; min-height:38px; align-items:center; transition:all 0.15s; }
  .tag-input-wrap:focus-within { border-color:#6366F1; box-shadow:0 0 0 3px rgba(99,102,241,0.10); }
  .tag-chip { display:inline-flex; align-items:center; gap:4px; background:#EDE9FE; color:#6366F1; font-size:11px; font-weight:700; padding:2px 7px; border-radius:20px; }
  .tag-chip button { background:none; border:none; cursor:pointer; color:#6366F1; padding:0; font-size:13px; line-height:1; }
  .tag-input { border:none; outline:none; font-family:inherit; font-size:13px; color:#0F172A; background:transparent; min-width:80px; flex:1; padding:0; }

  /* PREVIEW MODAL */
  @keyframes previewIn { from{opacity:0;transform:scale(0.95) translateY(16px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .prev-overlay { position:fixed; inset:0; background:rgba(8,14,31,0.72); z-index:999999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(6px); font-family:'Google Sans',Roboto,sans-serif; }
  .prev-shell   { background:#fff; border-radius:24px; width:min(780px,96vw); max-height:92vh; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 32px 80px rgba(0,0,0,0.36),0 0 0 1px rgba(255,255,255,0.08); animation:previewIn 0.26s cubic-bezier(0.34,1.4,0.64,1); }
  .prev-header  { background:linear-gradient(135deg,#0F172A 0%,#1E293B 60%,#1e3a5f 100%); padding:20px 24px 18px; display:flex; align-items:flex-start; justify-content:space-between; gap:12; position:relative; overflow:hidden; }
  .prev-header::before { content:''; position:absolute; top:-40px; right:-40px; width:180px; height:180px; border-radius:50%; background:radial-gradient(circle,rgba(99,102,241,0.25) 0%,transparent 70%); pointer-events:none; }
  .prev-header::after  { content:''; position:absolute; bottom:-30px; left:60px; width:120px; height:120px; border-radius:50%; background:radial-gradient(circle,rgba(59,130,246,0.18) 0%,transparent 70%); pointer-events:none; }
  .prev-hdr-icon { width:52px; height:52px; background:rgba(255,255,255,0.10); border:1px solid rgba(255,255,255,0.18); border-radius:15px; display:flex; align-items:center; justify-content:center; flex-shrink:0; position:relative; z-index:1; }
  .prev-hdr-text { flex:1; min-width:0; position:relative; z-index:1; }
  .prev-hdr-name { font-size:17px; font-weight:800; color:#fff; line-height:1.25; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .prev-hdr-file { font-size:11.5px; color:rgba(255,255,255,0.55); margin-top:4px; display:flex; align-items:center; gap:6px; }
  .prev-hdr-close { width:34px; height:34px; background:rgba(255,255,255,0.10); border:1px solid rgba(255,255,255,0.18); border-radius:9px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:rgba(255,255,255,0.7); transition:all 0.15s; flex-shrink:0; position:relative; z-index:1; }
  .prev-hdr-close:hover { background:rgba(255,255,255,0.22); color:#fff; }
  .prev-body     { display:grid; grid-template-columns:1fr 220px; flex:1; overflow:hidden; }
  .prev-main     { padding:24px; overflow-y:auto; border-right:1px solid #F1F5F9; }
  .prev-sidebar  { padding:20px 18px; background:#FAFBFF; overflow-y:auto; }
  .prev-section-label { font-size:9.5px; font-weight:800; color:#94A3B8; text-transform:uppercase; letter-spacing:0.09em; margin-bottom:10px; }
  .prev-desc-box { background:#F8FAFC; border:1px solid #E8EDF5; border-radius:12px; padding:14px 16px; font-size:13px; color:#334155; line-height:1.65; min-height:60px; }
  .prev-tag-row  { display:flex; flex-wrap:wrap; gap:5px; }
  .prev-tag      { background:linear-gradient(135deg,#EDE9FE,#E0E7FF); color:#5B21B6; font-size:10.5px; font-weight:700; padding:3px 10px; border-radius:20px; letter-spacing:0.02em; }
  .prev-meta-row { display:flex; align-items:flex-start; gap:8px; margin-bottom:14px; }
  .prev-meta-icon { width:30px; height:30px; border-radius:8px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .prev-meta-label { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.06em; }
  .prev-meta-value { font-size:12.5px; font-weight:600; color:#0F172A; margin-top:1px; }
  .prev-type-badge { display:inline-flex; align-items:center; gap:5px; border-radius:8px; padding:4px 10px; font-size:11px; font-weight:700; }
  .prev-folder-badge { display:inline-flex; align-items:center; gap:5px; padding:3px 10px; border-radius:8px; font-size:11.5px; font-weight:700; }
  .prev-footer   { padding:14px 20px; border-top:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; background:#fff; flex-wrap:wrap; }
  .prev-action-btn { display:flex; align-items:center; gap:7px; font-family:inherit; font-size:13px; font-weight:700; padding:9px 18px; border-radius:10px; border:none; cursor:pointer; transition:all 0.18s; }
  .prev-action-btn:hover { transform:translateY(-1px); }
  .prev-action-btn.download { background:linear-gradient(135deg,#065F46,#059669); color:#fff; box-shadow:0 3px 12px rgba(5,150,105,.30); }
  .prev-action-btn.email    { background:linear-gradient(135deg,#1D4ED8,#2563EB); color:#fff; box-shadow:0 3px 12px rgba(37,99,235,.28); }
  .prev-action-btn.share    { background:linear-gradient(135deg,#92400E,#D97706); color:#fff; box-shadow:0 3px 12px rgba(217,119,6,.28); }
  .prev-action-btn.edit     { background:#F1F5F9; color:#475569; border:1.5px solid #E2E8F0; }
  .prev-action-btn.edit:hover { background:#E2E8F0; }
  .prev-name-link { cursor:pointer; }
  .prev-name-link:hover .doc-file-name { color:#6366F1; text-decoration:underline; text-underline-offset:2px; }

  @media(max-width:900px) { .doc-kpi-row { grid-template-columns:repeat(2,1fr); } .prev-body { grid-template-columns:1fr; } .prev-sidebar { border-top:1px solid #F1F5F9; border-right:none; } }
  @media(max-width:700px) { .doc-kpi-row { grid-template-columns:1fr; } .doc-search-input { width:160px; } }
`;

/* ════════════════════════════════════════════════════════════════════════ */
export default function Documents() {
  const [documents,      setDocuments]      = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [file,           setFile]           = useState(null);
  const [openForm,       setOpenForm]       = useState(false);
  const [editId,         setEditId]         = useState(null);
  const [search,         setSearch]         = useState("");
  const [page,           setPage]           = useState(0);
  const [rowsPerPage,    setRowsPerPage]    = useState(10);
  const [order,          setOrder]          = useState("asc");
  const [orderBy,        setOrderBy]        = useState("name");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form,           setForm]           = useState({ name: "", author: "", folder: "", time_created: "", description: "", tags: [] });
  const [tagInput,       setTagInput]       = useState("");
  const [showNewFolder,  setShowNewFolder]  = useState(false);
  const [notify,         setNotify]         = useState({ open: false, msg: "", type: "success" });
  const [deleteConfirm,  setDeleteConfirm]  = useState(null);
  const [submitting,     setSubmitting]     = useState(false);

  // Email share modal
  const [emailModal,     setEmailModal]     = useState(null); // doc
  const [emailForm,      setEmailForm]      = useState({ to: "", cc: "", subject: "", body: "" });
  const [emailSending,   setEmailSending]   = useState(false);
  const [attachedDocs,   setAttachedDocs]   = useState([]);   // extra doc ids to attach
  const [showDocSuggest, setShowDocSuggest] = useState(false);
  const [suggestSearch,  setSuggestSearch]  = useState("");

  // Preview modal
  const [previewDoc,     setPreviewDoc]     = useState(null);

  // Public URL modal
  const [pubModal,       setPubModal]       = useState(null); // doc
  const [pubViewMode,    setPubViewMode]    = useState("View & Download");
  const [pubEnabled,     setPubEnabled]     = useState(true);
  const [pubResult,      setPubResult]      = useState(null); // { token, publicUrl }
  const [pubGenerating,  setPubGenerating]  = useState(false);
  const [copied,         setCopied]         = useState(false);

  const tagInputRef = useRef();
  const show = (msg, type = "success") => setNotify({ open: true, msg, type });

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") setPreviewDoc(null); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const load = async () => { const r = await api.get("/Documents"); setDocuments(r.data); };
  const hc   = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const loggedInAuthor = localStorage.getItem("fullname") || localStorage.getItem("email") || "Admin";

  const resetForm = () => {
    setForm({ name: "", author: loggedInAuthor, folder: "", time_created: "", description: "", tags: [] });
    setTagInput(""); setFile(null); setEditId(null); setUploadProgress(0); setSubmitting(false); setShowNewFolder(false);
  };
  const openAdd  = () => { resetForm(); setOpenForm(true); };
  const openEdit = doc => {
    setForm({
      name: doc.name||"", author: doc.author||loggedInAuthor, folder: doc.folder||"",
      time_created: doc.time_created||"", description: doc.description||"",
      tags: doc.tags ? doc.tags.split(",").map(t=>t.trim()).filter(Boolean) : []
    });
    setEditId(doc.id); setOpenForm(true);
  };

  /* ── Tag helpers ── */
  const addTag = (val) => {
    const t = val.trim();
    if (t && !form.tags.includes(t)) setForm(f => ({ ...f, tags: [...f.tags, t] }));
    setTagInput("");
  };
  const removeTag = (t) => setForm(f => ({ ...f, tags: f.tags.filter(x => x !== t) }));

  /* ── Submit Upload / Edit ── */
  const submit = async () => {
    if (!form.name?.trim()) { show("Document name is required", "error"); return; }
    if (!form.author?.trim()) { show("Author is required", "error"); return; }
    if (!form.folder?.trim()) { show("Folder is required", "error"); return; }
    if (!form.time_created?.trim()) { show("Date is required", "error"); return; }
    if (!editId && !file) { show("File is required", "error"); return; }
    if (file) {
      const ALLOWED = ["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","image/jpeg","image/png","image/gif","text/plain","text/csv"];
      if (!ALLOWED.includes(file.type)) { show("Invalid file format", "error"); return; }
      if (file.size > 10 * 1024 * 1024) { show("File exceeds 10 MB", "error"); return; }
    }
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("name", form.name); data.append("author", form.author);
      data.append("folder", form.folder); data.append("time_created", form.time_created);
      if (form.description) data.append("description", form.description);
      if (form.tags.length) data.append("tags", form.tags.join(","));
      if (file) data.append("file", file);
      const cfg = { headers: { "Content-Type": "multipart/form-data" }, onUploadProgress: e => setUploadProgress(Math.round(e.loaded * 100 / e.total)) };
      editId ? await api.put(`/Documents/${editId}`, data, cfg) : await api.post("/Documents", data, cfg);
      show(editId ? "Document updated" : "Document uploaded");
      setOpenForm(false); resetForm(); load();
    } catch { show("Upload failed", "error"); setSubmitting(false); }
  };

  /* ── Delete ── */
  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try { await api.delete(`/Documents/${deleteConfirm.id}`); show("Document deleted", "warning"); load(); }
    catch { show("Failed to delete", "error"); }
    finally { setDeleteConfirm(null); }
  };

  /* ── Download ── */
  const download = async d => {
    try {
      if (!d.file_name) { show("No file attached", "error"); return; }
      const r = await api.get(`/Documents/download/${encodeURIComponent(d.file_name)}`, { responseType: "blob" });
      if (r.status === 404 || r.data?.size === 0) { show("File not found on server", "error"); return; }
      const url = window.URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement("a"); a.href = url; a.download = d.file_original_name || d.file_name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      show(`Downloaded "${d.file_original_name || d.file_name}"`, "success");
    } catch (err) {
      show(err?.response?.status === 404 ? "File not found on server" : "Download failed", "error");
    }
  };

  /* ── Email Share ── */
  const openEmailModal = (doc) => {
    setEmailModal(doc);
    setEmailForm({ to: "", cc: "", subject: `Document Shared: ${doc.name || doc.file_original_name}`, body: `Hi,\n\nPlease find the document "${doc.name || doc.file_original_name}" attached.\n\nRegards` });
    setAttachedDocs([]);
    setSuggestSearch(""); setShowDocSuggest(false);
  };
  const toggleAttachDoc = (id) => {
    setAttachedDocs(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };
  const sendEmail = async () => {
    if (!emailForm.to.trim()) { show("Recipient email is required", "error"); return; }
    setEmailSending(true);
    try {
      const payload = { to: emailForm.to, cc: emailForm.cc, subject: emailForm.subject, body: emailForm.body, attachDocumentIds: attachedDocs };
      const r = await api.post(`/Documents/${emailModal.id}/share-email`, payload);
      if (r.data?.status === "not_configured") {
        show("Email not configured on server (spring.mail missing in backend)", "warning");
      } else {
        show("Email sent successfully! 📧", "success");
        setEmailModal(null);
      }
    } catch { show("Email send failed", "error"); }
    finally { setEmailSending(false); }
  };

  /* ── Public URL ── */
  const openPubModal = (doc) => {
    setPubModal(doc); setPubViewMode("View & Download"); setPubEnabled(true); setPubResult(null); setCopied(false);
  };
  const generatePublicUrl = async () => {
    setPubGenerating(true);
    try {
      const r = await api.post(`/Documents/${pubModal.id}/public-url`, { viewMode: pubViewMode, allowPublicUrl: pubEnabled });
      setPubResult(r.data);
      show("Public URL generated!", "success");
    } catch { show("Failed to generate URL", "error"); }
    finally { setPubGenerating(false); }
  };
  const copyUrl = () => {
    if (pubResult?.publicUrl) {
      navigator.clipboard.writeText(pubResult.publicUrl).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
    }
  };

  /* ── Sort / filter ── */
  const handleSort = p => { setOrder(orderBy === p && order === "asc" ? "desc" : "asc"); setOrderBy(p); };
  const sorted = [...documents]
    .filter(d => (d.name||d.file_name||"").toLowerCase().includes(search.toLowerCase()) || (d.author||"").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => { const va = a[orderBy]||"", vb = b[orderBy]||""; return order === "asc" ? va.localeCompare(vb) : vb.localeCompare(va); });
  const paged = sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const SortArrow = ({ col }) => (
    <span style={{ marginLeft: 3, opacity: orderBy === col ? 1 : 0.3, fontSize: 10 }}>
      {orderBy === col ? (order === "asc" ? "▲" : "▼") : "▲"}
    </span>
  );

  const TF = (name, placeholder, type = "text") => (
    <TextField name={name} value={form[name] || ""} onChange={hc} fullWidth placeholder={placeholder}
      type={type} InputLabelProps={type === "date" ? { shrink: true } : undefined}
      sx={type === "date" ? TX_DATE : TX} />
  );

  /* ── Suggest filtered docs (for email attachment suggestions) ── */
  const suggestFiltered = documents.filter(d =>
    d.id !== emailModal?.id &&
    ((d.name||d.file_original_name||"").toLowerCase().includes(suggestSearch.toLowerCase()))
  ).slice(0, 8);

  /* ════════════════════ RENDER ═══════════════════════════════════════════ */
  return (
    <div className="doc-wrap">
      <style>{css}</style>

      {/* ── Banner ── */}
      <div className="doc-banner">
        <div className="doc-banner-left">
          <div className="doc-banner-icon">📁</div>
          <div>
            <div className="doc-banner-title">Documents</div>
            <div className="doc-banner-sub">Upload, share and manage all your files</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center", position: "relative", zIndex: 1 }}>
          
          <button className="doc-btn-new" onClick={openAdd}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Upload Document
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="doc-kpi-row">
        {[
          { label:"Total Documents", value:documents.length,                                                                                    sub:"All files",     cls:"indigo", icon:"📄" },
          { label:"PDFs",            value:documents.filter(d=>(d.file_name||"").endsWith(".pdf")).length,                                       sub:"PDF documents", cls:"red",    icon:"📕" },
          { label:"Images",          value:documents.filter(d=>["jpg","jpeg","png"].some(e=>(d.file_name||"").endsWith(e))).length,              sub:"Image files",   cls:"green",  icon:"🖼️" },
          { label:"Shared via Email",value:documents.filter(d=>d.is_shared).length,                                                             sub:"Sent to emails",cls:"teal",  icon:"📧" },
        ].map((k,i)=>(
          <div key={i} className={`doc-kpi ${k.cls}`}>
            <div>
              <div className="doc-kpi-label">{k.label}</div>
              <div className="doc-kpi-value">{k.value}</div>
              <div className="doc-kpi-sub">{k.sub}</div>
            </div>
            <div className="doc-kpi-icon">{k.icon}</div>
          </div>
        ))}
      </div>

      {/* ── Main Card ── */}
      <div className="doc-card">
        <div className="doc-card-toolbar">
          <div className="doc-toolbar-left">
            <span style={{fontSize:16}}>📁</span>
            <span className="doc-toolbar-title">All Documents</span>
            <span className="doc-count-badge">{sorted.length}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div className="doc-search-wrap">
              <span className="doc-search-icon">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input className="doc-search-input" placeholder="Search by name or author…" value={search} onChange={e=>{ setSearch(e.target.value); setPage(0); }} />
            </div>
          </div>
        </div>

        <div className="doc-tbl-wrap">
          <table className="doc-tbl">
            <thead>
              <tr>
                <th className={orderBy==="name"?"sorted":""} onClick={()=>handleSort("name")}>Document <SortArrow col="name"/></th>
                <th className={orderBy==="author"?"sorted":""} onClick={()=>handleSort("author")}>Author <SortArrow col="author"/></th>
                <th className={orderBy==="folder"?"sorted":""} onClick={()=>handleSort("folder")}>Folder <SortArrow col="folder"/></th>
                <th className={orderBy==="time_created"?"sorted":""} onClick={()=>handleSort("time_created")}>Date <SortArrow col="time_created"/></th>
                <th>Tags</th>
                <th className="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={6}>
                  <div className="doc-empty">
                    <div className="doc-empty-icon">📁</div>
                    <div className="doc-empty-text">No documents uploaded yet.</div>
                  </div>
                </td></tr>
              ) : paged.map(d => (
                <tr key={d.id}>
                  <td>
                    <div className="doc-file-cell prev-name-link" onClick={()=>setPreviewDoc(d)} title="Click to preview">
                      <div className="doc-file-icon-wrap">{fileIcon(d.file_original_name||d.file_name)}</div>
                      <div>
                        <div className="doc-file-name">{d.name||d.file_original_name||d.file_name}</div>
                        <div className="doc-file-sub">{d.file_original_name||d.file_name}</div>
                        {d.file_size && <div className="doc-file-sub">{d.file_size}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="doc-text-muted">{d.author}</td>
                  <td>
                    {d.folder && (
                      <span className="doc-folder-chip" style={{background:gfc(d.folder)+"22",color:gfc(d.folder)}}>
                        <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>
                        {d.folder}
                      </span>
                    )}
                  </td>
                  <td className="doc-text-muted">{d.upload_date||d.time_created}</td>
                  <td>
                    {d.tags && d.tags.split(",").filter(Boolean).map(t => (
                      <span key={t} style={{display:"inline-block",marginRight:4,marginBottom:2,background:"#EDE9FE",color:"#6366F1",fontSize:10,fontWeight:700,padding:"1px 7px",borderRadius:20}}>{t.trim()}</span>
                    ))}
                  </td>
                  <td>
                    <div className="doc-actions">
                      <button className="doc-btn-icon download" title="Download" onClick={()=>download(d)} style={{color:"#059669"}}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      </button>
                      <button className="doc-btn-icon email" title="Share via Email" onClick={()=>openEmailModal(d)} style={{color:"#2563EB"}}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>
                      </button>
                      <button className="doc-btn-icon share" title="Generate Public URL" onClick={()=>openPubModal(d)} style={{color:"#D97706"}}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                      </button>
                      <AuditWhoButton iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(d)} />
                      <button className="doc-btn-icon edit" title="Edit" onClick={()=>openEdit(d)} style={{color:"#2563EB"}}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="doc-btn-icon del" title="Delete" onClick={()=>setDeleteConfirm(d)} style={{color:"#DC2626"}}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <TablePagination
          rowsPerPageOptions={[5,10,20]} component="div" count={sorted.length}
          rowsPerPage={rowsPerPage} page={page}
          onPageChange={(_,np)=>setPage(np)}
          onRowsPerPageChange={e=>{setRowsPerPage(parseInt(e.target.value,10));setPage(0);}}
          sx={{ borderTop:"1px solid #F1F5F9", fontSize:"12px", "& .MuiTablePagination-toolbar":{fontFamily:"inherit",fontSize:"12px"}, "& .MuiTablePagination-select":{fontFamily:"inherit"} }}
        />
      </div>

      {/* ══════════════ DOCUMENT PREVIEW POPUP ══════════════════════════════ */}
      {previewDoc && (() => {
        const d = previewDoc;
        const ext = (d.file_original_name||d.file_name||"").split(".").pop().toLowerCase();
        const isImg = ["jpg","jpeg","png","gif","webp"].includes(ext);
        const isPdf = ext === "pdf";
        const isDoc = ["doc","docx"].includes(ext);
        const typeColor   = isPdf ? { bg:"#FEF2F2", color:"#DC2626" } : isImg ? { bg:"#F0FDF4", color:"#16A34A" } : isDoc ? { bg:"#EFF6FF", color:"#2563EB" } : { bg:"#F8FAFC", color:"#64748B" };
        const typeLabel   = isPdf ? "PDF" : isImg ? ext.toUpperCase() : isDoc ? "Word" : ext.toUpperCase() || "File";
        const folderColor = gfc(d.folder);
        const tags = d.tags ? d.tags.split(",").filter(Boolean).map(t=>t.trim()) : [];
        const formatSize  = s => { const n = parseInt(s); if (!n) return s||"—"; return n > 1048576 ? (n/1048576).toFixed(1)+" MB" : n > 1024 ? (n/1024).toFixed(0)+" KB" : n+" B"; };
        return (
          <div className="prev-overlay" onClick={()=>setPreviewDoc(null)}>
            <div className="prev-shell" onClick={e=>e.stopPropagation()}>

              {/* ── Header ── */}
              <div className="prev-header">
                <div style={{display:"flex",alignItems:"flex-start",gap:14,flex:1,minWidth:0}}>
                  <div className="prev-hdr-icon">{fileIcon(d.file_original_name||d.file_name, 26)}</div>
                  <div className="prev-hdr-text">
                    <div className="prev-hdr-name">{d.name||d.file_original_name||d.file_name}</div>
                    <div className="prev-hdr-file">
                      <span style={{background:"rgba(255,255,255,0.10)",borderRadius:5,padding:"1px 7px",fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.85)",textTransform:"uppercase",letterSpacing:"0.06em"}}>{typeLabel}</span>
                      <span>·</span>
                      <span>{formatSize(d.file_size)}</span>
                      {d.folder && <><span>·</span><span>📁 {d.folder}</span></>}
                    </div>
                    {/* Quick status chips */}
                    <div style={{display:"flex",gap:6,marginTop:10,flexWrap:"wrap"}}>
                      {d.is_shared && <span style={{background:"rgba(16,185,129,0.18)",color:"#6EE7B7",fontSize:10,fontWeight:700,padding:"2px 9px",borderRadius:20,border:"1px solid rgba(110,231,183,0.25)"}}>✓ Shared</span>}
                      {d.publicUrl && <span style={{background:"rgba(99,102,241,0.18)",color:"#A5B4FC",fontSize:10,fontWeight:700,padding:"2px 9px",borderRadius:20,border:"1px solid rgba(165,180,252,0.25)"}}>🔗 Public URL</span>}
                      {d.author && <span style={{background:"rgba(255,255,255,0.08)",color:"rgba(255,255,255,0.65)",fontSize:10,fontWeight:600,padding:"2px 9px",borderRadius:20}}>👤 {d.author}</span>}
                    </div>
                  </div>
                </div>
                <button className="prev-hdr-close" onClick={()=>setPreviewDoc(null)}>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>

              {/* ── Body ── */}
              <div className="prev-body">

                {/* Main content */}
                <div className="prev-main">

                  {/* Description */}
                  <div style={{marginBottom:22}}>
                    <div className="prev-section-label">Description</div>
                    <div className="prev-desc-box">
                      {d.description || <span style={{color:"#CBD5E1",fontStyle:"italic"}}>No description provided.</span>}
                    </div>
                  </div>

                  {/* Tags */}
                  {tags.length > 0 && (
                    <div style={{marginBottom:22}}>
                      <div className="prev-section-label">Tags</div>
                      <div className="prev-tag-row">
                        {tags.map(t=><span key={t} className="prev-tag">{t}</span>)}
                      </div>
                    </div>
                  )}

                  {/* File preview area */}
                  <div style={{marginBottom:4}}>
                    <div className="prev-section-label">File Preview</div>
                    <div style={{background:"#F8FAFC",border:"1.5px solid #E2E8F0",borderRadius:14,overflow:"hidden",minHeight:160,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      {isImg && d.file_name ? (
                        <img src={`/api/Documents/image/${encodeURIComponent(d.file_name)}`} alt={d.name}
                          style={{maxWidth:"100%",maxHeight:280,objectFit:"contain",display:"block"}}
                          onError={e=>{e.target.style.display="none";e.target.nextSibling.style.display="flex";}}
                        />
                      ) : null}
                      <div style={{display:isImg?"none":"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,gap:10}}>
                        <div style={{width:56,height:56,background:typeColor.bg,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center"}}>
                          {fileIcon(d.file_original_name||d.file_name, 28)}
                        </div>
                        <div style={{fontSize:13,fontWeight:600,color:"#64748B",textAlign:"center"}}>{d.file_original_name||d.file_name||"No file attached"}</div>
                        <div style={{fontSize:11,color:"#94A3B8"}}>
                          {isPdf ? "Download to view PDF" : isDoc ? "Download to view document" : "Preview not available"}
                        </div>
                        {d.file_name && (
                          <button onClick={()=>{setPreviewDoc(null);download(d);}}
                            style={{marginTop:4,background:"linear-gradient(135deg,#312E81,#4F46E5)",color:"#fff",border:"none",borderRadius:9,padding:"8px 20px",fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:6,fontFamily:"inherit"}}>
                            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            Download to view
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sidebar */}
                <div className="prev-sidebar">
                  <div className="prev-section-label">File Details</div>

                  {/* Type */}
                  <div className="prev-meta-row">
                    <div className="prev-meta-icon" style={{background:typeColor.bg}}>
                      {fileIcon(d.file_original_name||d.file_name, 16)}
                    </div>
                    <div>
                      <div className="prev-meta-label">Type</div>
                      <span className="prev-type-badge" style={{background:typeColor.bg,color:typeColor.color,marginTop:2}}>{typeLabel}</span>
                    </div>
                  </div>

                  {/* Size */}
                  <div className="prev-meta-row">
                    <div className="prev-meta-icon" style={{background:"#F0F9FF"}}>
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#0EA5E9" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="15" x2="12" y2="15"/></svg>
                    </div>
                    <div>
                      <div className="prev-meta-label">Size</div>
                      <div className="prev-meta-value">{formatSize(d.file_size)||"—"}</div>
                    </div>
                  </div>

                  {/* Author */}
                  <div className="prev-meta-row">
                    <div className="prev-meta-icon" style={{background:"#FEF3C7"}}>
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#D97706" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                    <div>
                      <div className="prev-meta-label">Author</div>
                      <div className="prev-meta-value">{d.author||"—"}</div>
                    </div>
                  </div>

                  {/* Folder */}
                  <div className="prev-meta-row">
                    <div className="prev-meta-icon" style={{background:folderColor+"22"}}>
                      <svg viewBox="0 0 24 24" width="15" height="15" fill={folderColor}><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>
                    </div>
                    <div>
                      <div className="prev-meta-label">Folder</div>
                      {d.folder
                        ? <span className="prev-folder-badge" style={{background:folderColor+"22",color:folderColor,marginTop:2}}>{d.folder}</span>
                        : <div className="prev-meta-value">—</div>
                      }
                    </div>
                  </div>

                  {/* Date */}
                  <div className="prev-meta-row">
                    <div className="prev-meta-icon" style={{background:"#F0FDF4"}}>
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#16A34A" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    </div>
                    <div>
                      <div className="prev-meta-label">Date</div>
                      <div className="prev-meta-value">{d.upload_date||d.time_created||"—"}</div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div style={{height:1,background:"#E8EDF5",margin:"6px 0 14px"}}/>
                  <div className="prev-section-label">Quick Actions</div>

                  {/* Sidebar quick actions */}
                  {[
                    { label:"Download", icon:<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>, color:"#059669", bg:"#F0FDF4", hbg:"#DCFCE7", action:()=>{setPreviewDoc(null);download(d);} },
                    { label:"Share Email", icon:<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>, color:"#2563EB", bg:"#EFF6FF", hbg:"#DBEAFE", action:()=>{setPreviewDoc(null);openEmailModal(d);} },
                    { label:"Public URL", icon:<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>, color:"#D97706", bg:"#FEF9C3", hbg:"#FDE68A", action:()=>{setPreviewDoc(null);openPubModal(d);} },
                    { label:"Edit Details", icon:<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>, color:"#6366F1", bg:"#EDE9FE", hbg:"#DDD6FE", action:()=>{setPreviewDoc(null);openEdit(d);} },
                  ].map(btn => (
                    <button key={btn.label} onClick={btn.action}
                      style={{width:"100%",display:"flex",alignItems:"center",gap:8,background:btn.bg,border:"none",borderRadius:9,padding:"8px 11px",fontSize:12,fontWeight:700,color:btn.color,cursor:"pointer",fontFamily:"inherit",marginBottom:7,transition:"background 0.14s",textAlign:"left"}}
                      onMouseEnter={e=>e.currentTarget.style.background=btn.hbg}
                      onMouseLeave={e=>e.currentTarget.style.background=btn.bg}>
                      {btn.icon}{btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* ── Footer ── */}
              <div className="prev-footer">
                <div style={{fontSize:11.5,color:"#94A3B8"}}>Click outside or press Esc to close</div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <button className="prev-action-btn download" onClick={()=>{setPreviewDoc(null);download(d);}}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Download
                  </button>
                  <button className="prev-action-btn email" onClick={()=>{setPreviewDoc(null);openEmailModal(d);}}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>
                    Share
                  </button>
                  <button className="prev-action-btn edit" onClick={()=>{setPreviewDoc(null);openEdit(d);}}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Edit
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══════════════ UPLOAD / EDIT MODAL ══════════════════════════════════ */}
      <Dialog open={openForm} onClose={()=>!submitting&&setOpenForm(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx:{borderRadius:"16px",overflow:"hidden",m:2} }}>
        <div style={{background:"linear-gradient(135deg,#312E81,#4F46E5,#6366F1)",padding:"18px 24px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:38,height:38,background:"rgba(255,255,255,.18)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>📁</div>
            <div>
              <div style={{fontSize:14,fontWeight:700,color:"#fff",lineHeight:1.3}}>{editId?"Edit Document":"Upload Document"}</div>
              <div style={{fontSize:10.5,color:"rgba(255,255,255,.65)",marginTop:2}}>{editId?"Update document details":"Upload and register a new document"}</div>
            </div>
          </div>
          <IconButton onClick={()=>{if(!submitting)setOpenForm(false);}} sx={{color:"rgba(255,255,255,.75)",p:0.5,borderRadius:"8px","&:hover":{background:"rgba(255,255,255,.15)",color:"#fff"}}}>
            <CloseIcon sx={{fontSize:16}}/>
          </IconButton>
        </div>

        <DialogContent sx={{background:"#F8FAFC",px:3,py:2.5,overflowY:"auto"}}>
          <div className="doc-modal-section">Document Details</div>
          <div className="doc-modal-divider"/>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
            <FF label="Document Name" req>{TF("name","Document name")}</FF>
            <FF label="Author" req>
              <div style={{height:"38px",display:"flex",alignItems:"center",padding:"0 12px",background:"#F1F5F9",border:"1.5px solid #E2E8F0",borderRadius:"8px",fontSize:"13px",color:"#475569",fontWeight:600,gap:8}}>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#94A3B8" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{form.author}</span>
                <span style={{fontSize:"10px",color:"#94A3B8",fontWeight:500,background:"#E2E8F0",borderRadius:4,padding:"1px 6px",flexShrink:0}}>Auto</span>
              </div>
            </FF>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
            <FF label="Folder" req>
              <div>
                <div style={{position:"relative"}}>
                  <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",display:"flex",zIndex:1}}>
                    <FolderIcon sx={{fontSize:16,color:PLC,flexShrink:0}}/>
                  </span>
                  <select
                    value={showNewFolder ? "__new__" : (form.folder || "")}
                    onChange={e => {
                      if (e.target.value === "__new__") { setShowNewFolder(true); setForm(f=>({...f,folder:""})); }
                      else { setShowNewFolder(false); setForm(f=>({...f,folder:e.target.value})); }
                    }}
                    style={{width:"100%",height:"38px",padding:"0 12px 0 32px",border:"1.5px solid #CBD5E1",borderRadius:"8px",fontSize:"13px",color:form.folder&&!showNewFolder?"#1E293B":"#94A3B8",background:"#fff",outline:"none",appearance:"none",cursor:"pointer",fontFamily:"inherit"}}
                    onFocus={e=>{e.target.style.borderColor="#6366F1";e.target.style.boxShadow="0 0 0 3px rgba(99,102,241,0.10)";}}
                    onBlur={e=>{e.target.style.borderColor="#CBD5E1";e.target.style.boxShadow="none";}}
                  >
                    <option value="" disabled>Select folder…</option>
                    {[...new Set(documents.map(d => d.folder).filter(Boolean))].map(f=>(
                      <option key={f} value={f}>{f}</option>
                    ))}
                    <option value="__new__">＋ Create new folder…</option>
                  </select>
                  <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#94A3B8"}}>
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                  </span>
                </div>
                {showNewFolder && (
                  <div style={{marginTop:8,display:"flex",gap:6,alignItems:"center"}}>
                    <input
                      autoFocus
                      value={form.folder}
                      onChange={e=>setForm(f=>({...f,folder:e.target.value}))}
                      placeholder="New folder name…"
                      style={{flex:1,height:"34px",padding:"0 10px",border:"1.5px solid #6366F1",borderRadius:"7px",fontSize:"13px",fontFamily:"inherit",outline:"none",color:"#1E293B",boxShadow:"0 0 0 3px rgba(99,102,241,0.10)"}}
                    />
                    <button type="button" onClick={()=>{ setShowNewFolder(false); setForm(f=>({...f,folder:""})); }}
                      style={{height:"34px",padding:"0 10px",border:"1.5px solid #E2E8F0",borderRadius:"7px",fontSize:"12px",fontWeight:600,color:"#64748B",background:"#F1F5F9",cursor:"pointer",fontFamily:"inherit"}}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </FF>
            <FF label="Date">{TF("time_created","","date")}</FF>
          </div>

          <div style={{marginBottom:16}}>
            <FF label="Description">
              <TextField name="description" value={form.description} onChange={hc} fullWidth placeholder="Optional description…" multiline rows={2} sx={TX_TA}/>
            </FF>
          </div>

          <div style={{marginBottom:16}}>
            <FF label="Tags">
              <div className="tag-input-wrap" onClick={()=>tagInputRef.current?.focus()}>
                {form.tags.map(t=>(
                  <span key={t} className="tag-chip">
                    {t}
                    <button onClick={()=>removeTag(t)}>×</button>
                  </span>
                ))}
                <input ref={tagInputRef} className="tag-input" value={tagInput} placeholder={form.tags.length===0?"Add tags (press Enter)":""} onChange={e=>setTagInput(e.target.value)}
                  onKeyDown={e=>{
                    if(e.key==="Enter"||e.key===","){e.preventDefault();addTag(tagInput);}
                    if(e.key==="Backspace"&&tagInput===""&&form.tags.length>0)removeTag(form.tags[form.tags.length-1]);
                  }}/>
              </div>
            </FF>
          </div>

          <div style={{marginBottom:uploadProgress>0&&uploadProgress<100?12:0}}>
            <FF label={editId?"Replace File (optional)":"File"} req={!editId}>
              <label style={{display:"block",width:"100%",cursor:"pointer"}}>
                <div style={{height:44,border:"1.5px dashed #CBD5E1",borderRadius:8,display:"flex",alignItems:"center",gap:8,fontSize:13,color:"#475569",fontWeight:600,background:"#fff",transition:"all .15s",cursor:"pointer",padding:"0 14px"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor="#6366F1";e.currentTarget.style.color="#6366F1";e.currentTarget.style.background="#EEF2FF";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="#CBD5E1";e.currentTarget.style.color="#475569";e.currentTarget.style.background="#fff";}}>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  <span style={{flex:1}}>{file ? file.name : "Click to select file"}</span>
                  {file && <span style={{fontSize:11,color:"#94A3B8"}}>{(file.size/1024/1024).toFixed(1)} MB</span>}
                </div>
                <input hidden type="file" onChange={e=>setFile(e.target.files[0])}/>
              </label>
            </FF>
          </div>

          {uploadProgress>0&&uploadProgress<100&&(
            <div style={{marginTop:10}}>
              <div style={{fontSize:12,color:"#6366F1",fontWeight:600,marginBottom:4}}>{uploadProgress}% uploaded</div>
              <LinearProgress variant="determinate" value={uploadProgress}
                sx={{borderRadius:4,height:5,"& .MuiLinearProgress-bar":{background:"linear-gradient(90deg,#6366F1,#8B5CF6)"}}}/>
            </div>
          )}
        </DialogContent>

        <DialogActions sx={{px:3,py:2,background:"#fff",borderTop:"1px solid #E2E8F0",gap:1.5}}>
          <button onClick={()=>{if(!submitting)setOpenForm(false);}} disabled={submitting}
            style={{background:"none",border:"1.5px solid #CBD5E1",color:submitting?"#CBD5E1":"#475569",fontFamily:"inherit",fontSize:13,fontWeight:500,padding:"8px 18px",borderRadius:8,cursor:submitting?"not-allowed":"pointer",transition:"all .15s",opacity:submitting?0.5:1}}>
            Cancel
          </button>
          <button onClick={submit} disabled={submitting}
            style={{background:submitting?"#6366F1":"linear-gradient(135deg,#312E81,#4F46E5)",color:"#fff",fontFamily:"inherit",fontSize:13,fontWeight:700,padding:"9px 22px",borderRadius:8,border:"none",cursor:submitting?"not-allowed":"pointer",transition:"all .15s",boxShadow:submitting?"none":"0 2px 8px rgba(79,70,229,.35)",opacity:submitting?0.85:1,display:"flex",alignItems:"center",gap:8,minWidth:100,justifyContent:"center"}}>
            {submitting ? <><Spin/>{editId?"Saving…":"Uploading…"}</> : <>{editId?"Update":"Upload"}</>}
          </button>
        </DialogActions>
      </Dialog>

      {/* ══════════════ EMAIL SHARE MODAL ═══════════════════════════════════ */}
      {emailModal && (
        <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.60)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)",fontFamily:"'Google Sans',Roboto,sans-serif",animation:"dcPop 0.18s ease"}}>
          <div style={{background:"#fff",borderRadius:20,width:"min(560px,95vw)",maxHeight:"90vh",display:"flex",flexDirection:"column",boxShadow:"0 24px 64px rgba(0,0,0,0.22)",overflow:"hidden",animation:"dcPop 0.22s cubic-bezier(0.34,1.56,0.64,1)"}}>
            {/* Header */}
            <div style={{background:"linear-gradient(135deg,#1D4ED8,#2563EB,#3B82F6)",padding:"18px 24px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:38,height:38,background:"rgba(255,255,255,.18)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>📧</div>
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:"#fff"}}>Share via Email</div>
                  <div style={{fontSize:11,color:"rgba(255,255,255,.65)",marginTop:1}}>{emailModal.name||emailModal.file_original_name}</div>
                </div>
              </div>
              <button onClick={()=>setEmailModal(null)} style={{background:"rgba(255,255,255,.15)",border:"none",borderRadius:8,padding:"6px 8px",cursor:"pointer",color:"#fff",display:"flex"}}>
                <CloseIcon sx={{fontSize:16}}/>
              </button>
            </div>

            {/* Body */}
            <div style={{flex:1,overflowY:"auto",padding:"20px 24px",background:"#F8FAFC"}}>
              {/* To / CC */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
                <FF label="To" req>
                  <input value={emailForm.to} onChange={e=>setEmailForm(f=>({...f,to:e.target.value}))} placeholder="recipient@example.com"
                    style={{height:38,border:"1.5px solid #CBD5E1",borderRadius:8,padding:"0 12px",fontSize:13,fontFamily:"inherit",color:"#0F172A",outline:"none",background:"#fff",width:"100%",boxSizing:"border-box"}}
                    onFocus={e=>e.target.style.borderColor="#6366F1"} onBlur={e=>e.target.style.borderColor="#CBD5E1"}/>
                </FF>
                <FF label="CC (optional)">
                  <input value={emailForm.cc} onChange={e=>setEmailForm(f=>({...f,cc:e.target.value}))} placeholder="cc@example.com"
                    style={{height:38,border:"1.5px solid #CBD5E1",borderRadius:8,padding:"0 12px",fontSize:13,fontFamily:"inherit",color:"#0F172A",outline:"none",background:"#fff",width:"100%",boxSizing:"border-box"}}
                    onFocus={e=>e.target.style.borderColor="#6366F1"} onBlur={e=>e.target.style.borderColor="#CBD5E1"}/>
                </FF>
              </div>

              <div style={{marginBottom:14}}>
                <FF label="Subject">
                  <input value={emailForm.subject} onChange={e=>setEmailForm(f=>({...f,subject:e.target.value}))}
                    style={{height:38,border:"1.5px solid #CBD5E1",borderRadius:8,padding:"0 12px",fontSize:13,fontFamily:"inherit",color:"#0F172A",outline:"none",background:"#fff",width:"100%",boxSizing:"border-box"}}
                    onFocus={e=>e.target.style.borderColor="#6366F1"} onBlur={e=>e.target.style.borderColor="#CBD5E1"}/>
                </FF>
              </div>

              <div style={{marginBottom:16}}>
                <FF label="Message">
                  <textarea value={emailForm.body} onChange={e=>setEmailForm(f=>({...f,body:e.target.value}))} rows={4}
                    style={{border:"1.5px solid #CBD5E1",borderRadius:8,padding:"10px 12px",fontSize:13,fontFamily:"inherit",color:"#0F172A",outline:"none",background:"#fff",width:"100%",boxSizing:"border-box",resize:"vertical"}}
                    onFocus={e=>e.target.style.borderColor="#6366F1"} onBlur={e=>e.target.style.borderColor="#CBD5E1"}/>
                </FF>
              </div>

              {/* Attachment — current doc + suggestions like Gmail */}
              <div style={{marginBottom:4}}>
                <div style={{fontSize:"10.5px",fontWeight:700,color:"#64748B",letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:8}}>Attachments</div>

                {/* Current doc chip */}
                <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
                  <span className="attached-chip">
                    {fileIcon(emailModal.file_original_name||emailModal.file_name, 13)}
                    <span style={{fontSize:12}}>{emailModal.file_original_name||emailModal.name}</span>
                  </span>
                  {attachedDocs.map(id => {
                    const d = documents.find(x=>x.id===id);
                    if (!d) return null;
                    return (
                      <span key={id} className="attached-chip">
                        {fileIcon(d.file_original_name||d.file_name, 13)}
                        <span style={{fontSize:12}}>{d.file_original_name||d.name}</span>
                        <button onClick={()=>toggleAttachDoc(id)}>×</button>
                      </span>
                    );
                  })}
                </div>

                {/* + Attach more button — Gmail-style suggestion trigger */}
                <button
                  onClick={()=>setShowDocSuggest(s=>!s)}
                  style={{display:"flex",alignItems:"center",gap:6,background:showDocSuggest?"#EDE9FE":"#F1F5F9",border:"1.5px solid",borderColor:showDocSuggest?"#6366F1":"#E2E8F0",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:600,color:showDocSuggest?"#6366F1":"#475569",cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",marginBottom:showDocSuggest?10:0}}>
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Attach more documents
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" style={{transform:showDocSuggest?"rotate(180deg)":"none",transition:"transform 0.15s"}}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>

                {showDocSuggest && (
                  <div className="attach-suggestion-box">
                    <div className="attach-suggestion-header">
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}>
                        <span>Choose documents to attach</span>
                        <input value={suggestSearch} onChange={e=>setSuggestSearch(e.target.value)} placeholder="Search…"
                          style={{border:"1.5px solid #E2E8F0",borderRadius:6,padding:"2px 8px",fontSize:11,fontFamily:"inherit",outline:"none",background:"#fff",width:140}}
                          onFocus={e=>e.target.style.borderColor="#6366F1"} onBlur={e=>e.target.style.borderColor="#E2E8F0"}/>
                      </div>
                    </div>
                    {suggestFiltered.length === 0 ? (
                      <div style={{padding:"14px 12px",fontSize:12,color:"#94A3B8",textAlign:"center"}}>No other documents found</div>
                    ) : suggestFiltered.map(d => (
                      <div key={d.id} className={`attach-doc-item${attachedDocs.includes(d.id)?" selected":""}`} onClick={()=>toggleAttachDoc(d.id)}>
                        <div className={`attach-doc-check${attachedDocs.includes(d.id)?" checked":""}`}>
                          {attachedDocs.includes(d.id) && <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="#fff" strokeWidth="2"><polyline points="2,6 5,9 10,3"/></svg>}
                        </div>
                        <div style={{width:28,height:28,borderRadius:7,background:"#F1F5F9",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                          {fileIcon(d.file_original_name||d.file_name, 16)}
                        </div>
                        <div>
                          <div className="attach-doc-name">{d.name||d.file_original_name}</div>
                          <div className="attach-doc-meta">{d.folder && `${d.folder} · `}{d.file_size||""}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div style={{padding:"12px 24px",background:"#fff",borderTop:"1px solid #E2E8F0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{fontSize:11,color:"#94A3B8"}}>
                {1 + attachedDocs.length} file{1+attachedDocs.length>1?"s":""} attached
              </div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setEmailModal(null)} style={{background:"none",border:"1.5px solid #E2E8F0",borderRadius:8,padding:"8px 16px",fontSize:13,fontWeight:500,color:"#475569",cursor:"pointer",fontFamily:"inherit"}}>Cancel</button>
                <button onClick={sendEmail} disabled={emailSending}
                  style={{background:emailSending?"#2563EB":"linear-gradient(135deg,#1D4ED8,#2563EB)",color:"#fff",border:"none",borderRadius:8,padding:"8px 20px",fontSize:13,fontWeight:700,cursor:emailSending?"not-allowed":"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:7,boxShadow:"0 2px 8px rgba(37,99,235,.35)",transition:"all .15s"}}>
                  {emailSending ? <><Spin/>Sending…</> : <>
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    Send Email
                  </>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ PUBLIC URL MODAL ═════════════════════════════════════ */}
      {pubModal && (
        <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.60)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)",fontFamily:"'Google Sans',Roboto,sans-serif"}}>
          <div style={{background:"#fff",borderRadius:20,width:"min(480px,95vw)",boxShadow:"0 24px 64px rgba(0,0,0,0.22)",overflow:"hidden",animation:"dcPop 0.22s cubic-bezier(0.34,1.56,0.64,1)"}}>
            {/* Header */}
            <div style={{background:"linear-gradient(135deg,#92400E,#D97706,#F59E0B)",padding:"18px 24px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:38,height:38,background:"rgba(255,255,255,.18)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🔗</div>
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:"#fff"}}>Generate Public URL</div>
                  <div style={{fontSize:11,color:"rgba(255,255,255,.65)",marginTop:1}}>{pubModal.name||pubModal.file_original_name}</div>
                </div>
              </div>
              <button onClick={()=>setPubModal(null)} style={{background:"rgba(255,255,255,.15)",border:"none",borderRadius:8,padding:"6px 8px",cursor:"pointer",color:"#fff",display:"flex"}}>
                <CloseIcon sx={{fontSize:16}}/>
              </button>
            </div>

            <div style={{padding:"24px"}}>
              {/* Doc info */}
              <div style={{display:"flex",alignItems:"center",gap:10,background:"#F8FAFC",border:"1px solid #E2E8F0",borderRadius:10,padding:"10px 14px",marginBottom:20}}>
                <div style={{width:36,height:36,background:"#F1F5F9",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  {fileIcon(pubModal.file_original_name||pubModal.file_name, 20)}
                </div>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:"#0F172A"}}>{pubModal.name||pubModal.file_original_name}</div>
                  <div style={{fontSize:11,color:"#94A3B8"}}>{pubModal.file_size||""} · {pubModal.folder||""}</div>
                </div>
              </div>

              {/* View mode toggle */}
              <div style={{marginBottom:18}}>
                <div style={{fontSize:"10.5px",fontWeight:700,color:"#64748B",letterSpacing:"0.06em",textTransform:"uppercase",marginBottom:8}}>Access Mode</div>
                <div className="view-toggle">
                  {["View Only","View & Download"].map(mode=>(
                    <button key={mode} className={`view-toggle-btn${pubViewMode===mode?" active":""}`} onClick={()=>setPubViewMode(mode)}>{mode}</button>
                  ))}
                </div>
                <div style={{fontSize:11,color:"#94A3B8",marginTop:6}}>
                  {pubViewMode==="View Only" ? "Recipients can only view document metadata, not download it." : "Recipients can view and download the document."}
                </div>
              </div>

              {/* Enable toggle */}
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:"#F8FAFC",border:"1px solid #E2E8F0",borderRadius:10,padding:"12px 14px",marginBottom:20}}>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:"#0F172A"}}>Enable Public Access</div>
                  <div style={{fontSize:11,color:"#94A3B8",marginTop:2}}>Turn off to disable the link without deleting it</div>
                </div>
                <div onClick={()=>setPubEnabled(e=>!e)} style={{width:44,height:24,borderRadius:12,background:pubEnabled?"#6366F1":"#CBD5E1",cursor:"pointer",transition:"background 0.2s",position:"relative",flexShrink:0}}>
                  <div style={{position:"absolute",top:3,left:pubEnabled?22:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left 0.2s",boxShadow:"0 1px 4px rgba(0,0,0,0.18)"}}/>
                </div>
              </div>

              {/* Generated URL */}
              {pubResult && (
                <div className="pub-url-box">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" style={{flexShrink:0}}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                  <span style={{flex:1,fontSize:11}}>{pubResult.publicUrl}</span>
                  <button className="pub-url-copy" onClick={copyUrl}>{copied?"Copied!":"Copy"}</button>
                </div>
              )}

              {/* Actions */}
              <div style={{display:"flex",gap:10,marginTop:16}}>
                <button onClick={()=>setPubModal(null)} style={{flex:1,padding:"10px",borderRadius:9,border:"1.5px solid #E2E8F0",background:"#fff",color:"#475569",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>Cancel</button>
                <button onClick={generatePublicUrl} disabled={pubGenerating}
                  style={{flex:2,padding:"10px",borderRadius:9,border:"none",background:pubGenerating?"#D97706":"linear-gradient(135deg,#92400E,#D97706)",color:"#fff",fontWeight:700,fontSize:13,cursor:pubGenerating?"not-allowed":"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8,boxShadow:"0 2px 8px rgba(217,119,6,.35)"}}>
                  {pubGenerating ? <><Spin/>Generating…</> : <>
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                    {pubResult?"Regenerate URL":"Generate Public URL"}
                  </>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ DELETE CONFIRMATION ═════════════════════════════════ */}
      {deleteConfirm && (
        <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.60)",zIndex:99999,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)",fontFamily:"'Google Sans',Roboto,sans-serif"}}>
          <div style={{background:"#fff",borderRadius:20,width:"min(420px,92vw)",boxShadow:"0 24px 64px rgba(0,0,0,0.22)",overflow:"hidden",animation:"dcPop 0.22s cubic-bezier(0.34,1.56,0.64,1)"}}>
            <div style={{height:5,background:"linear-gradient(90deg,#EF4444,#F87171)"}}/>
            <div style={{padding:"32px 32px 20px",textAlign:"center"}}>
              <div style={{width:64,height:64,background:"#FEF2F2",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px",border:"4px solid #FECACA"}}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="#EF4444"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
              </div>
              <div style={{fontSize:19,fontWeight:800,color:"#0F172A",marginBottom:8}}>Delete Document?</div>
              <div style={{fontSize:13,color:"#64748B",lineHeight:1.6}}>You are about to permanently delete</div>
              <div style={{display:"inline-block",background:"#F1F5F9",border:"1px solid #E2E8F0",borderRadius:8,padding:"6px 16px",fontSize:13,fontWeight:700,color:"#EF4444",margin:"8px 0 16px",maxWidth:"100%",wordBreak:"break-all"}}>
                {deleteConfirm.name||deleteConfirm.file_original_name||"this document"}
              </div>
              <div style={{fontSize:12,color:"#94A3B8"}}>This action cannot be undone.</div>
            </div>
            <div style={{padding:"12px 32px 28px",display:"flex",gap:12,justifyContent:"center"}}>
              <button onClick={()=>setDeleteConfirm(null)} style={{flex:1,padding:"11px 20px",borderRadius:10,border:"1.5px solid #E2E8F0",background:"#fff",color:"#475569",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}
                onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"} onMouseLeave={e=>e.currentTarget.style.background="#fff"}>Cancel</button>
              <button onClick={confirmDelete} style={{flex:1,padding:"11px 20px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#EF4444,#DC2626)",color:"#fff",fontWeight:700,fontSize:13,cursor:"pointer",boxShadow:"0 4px 14px rgba(239,68,68,0.35)",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow="0 6px 20px rgba(239,68,68,0.5)";}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 4px 14px rgba(239,68,68,0.35)";}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{vertical:"top",horizontal:"right"}} onClose={()=>setNotify(n=>({...n,open:false}))}>
        <Alert severity={notify.type} variant="filled" sx={{borderRadius:"10px",fontWeight:600}}>{notify.msg}</Alert>
      </Snackbar>

      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </div>
  );
}