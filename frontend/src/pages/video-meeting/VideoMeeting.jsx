import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogContent, DialogActions,
  TextField, IconButton, Grid, Snackbar, Alert,
  Avatar, Chip, Divider, Tooltip, InputAdornment, Select, MenuItem, FormControl,
  Tabs, Tab, Badge, CircularProgress, Collapse
} from "@mui/material";
import AddIcon            from "@mui/icons-material/Add";
import EditIcon           from "@mui/icons-material/Edit";
import DeleteIcon         from "@mui/icons-material/Delete";
import VideoCallIcon      from "@mui/icons-material/VideoCall";
import CloseIcon          from "@mui/icons-material/Close";
import SearchIcon         from "@mui/icons-material/Search";
import LinkIcon           from "@mui/icons-material/Link";
import EmailIcon          from "@mui/icons-material/Email";
import ContentCopyIcon    from "@mui/icons-material/ContentCopy";
import PeopleIcon         from "@mui/icons-material/People";
import TaskAltIcon        from "@mui/icons-material/TaskAlt";
import NoteIcon           from "@mui/icons-material/Note";
import HistoryIcon        from "@mui/icons-material/History";
import CheckCircleIcon    from "@mui/icons-material/CheckCircle";
import CancelIcon         from "@mui/icons-material/Cancel";
import WarningAmberIcon   from "@mui/icons-material/WarningAmber";
import OpenInNewIcon      from "@mui/icons-material/OpenInNew";
import FilterListIcon     from "@mui/icons-material/FilterList";
import ExpandMoreIcon     from "@mui/icons-material/ExpandMore";
import ExpandLessIcon     from "@mui/icons-material/ExpandLess";
import EventRepeatIcon    from "@mui/icons-material/EventRepeat";
import DashboardIcon      from "@mui/icons-material/Dashboard";
import api from "../../api/api";
import CRM from "../../components/crmTheme";

// ── Safe clipboard copy ────────────────────────────────────────────────────
const copyToClipboard = async (text, showFn) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const el = document.createElement("textarea");
      el.value = text; el.style.position = "fixed"; el.style.opacity = "0";
      document.body.appendChild(el); el.focus(); el.select();
      document.execCommand("copy"); document.body.removeChild(el);
    }
    showFn && showFn("Link copied to clipboard!", "success");
  } catch { showFn && showFn("Could not copy — please copy manually", "warning"); }
};

// ── Injected CSS (WhatsApp-style design system) ────────────────────────────
const VM_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  .vm-app *,.vm-app *::before,.vm-app *::after{box-sizing:border-box}
  .vm-app{font-family:'DM Sans',sans-serif;padding:24px 28px;width:100%;background:#EEF2F7;min-height:100vh}

  /* ── KPI CARDS ── */
  .vm-kpi-row{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-bottom:20px}
  .vm-kpi{border-radius:14px;padding:18px 20px;position:relative;overflow:hidden;cursor:default;transition:transform .18s,box-shadow .18s}
  .vm-kpi:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,0,0,.18)}
  .vm-kpi::after{content:'';position:absolute;right:-18px;bottom:-18px;width:80px;height:80px;border-radius:50%;background:rgba(255,255,255,.08)}
  .vm-kpi-icon{width:42px;height:42px;background:rgba(255,255,255,.16);border-radius:12px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.2);margin-bottom:10px;position:relative;z-index:1}
  .vm-kpi-label{font-size:9.5px;font-weight:700;color:rgba(255,255,255,.72);text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px}
  .vm-kpi-value{font-size:30px;font-weight:800;color:#fff;line-height:1;position:relative;z-index:1}
  .kpi-navy{background:linear-gradient(135deg,#0F172A,#1E40AF);box-shadow:0 4px 18px rgba(30,64,175,.32)}
  .kpi-teal{background:linear-gradient(135deg,#0E4F5F,#0891B2);box-shadow:0 4px 18px rgba(8,145,178,.28)}
  .kpi-blue{background:linear-gradient(135deg,#1D4ED8,#3B82F6);box-shadow:0 4px 18px rgba(59,130,246,.28)}
  .kpi-green{background:linear-gradient(135deg,#065F46,#059669);box-shadow:0 4px 18px rgba(5,150,105,.28)}
  .kpi-amber{background:linear-gradient(135deg,#92400E,#D97706);box-shadow:0 4px 18px rgba(217,119,6,.28)}

  /* ── GOOGLE BANNER ── */
  .vm-banner{border-radius:12px;padding:12px 18px;display:flex;align-items:center;gap:12px;margin-bottom:18px;font-family:'DM Sans',sans-serif}
  .vm-banner-warn{background:#FEF9C3;border:1px solid #FDE047}
  .vm-banner-error{background:#FEF3C7;border:1px solid #FDE68A}
  .vm-banner-ok{background:#D1FAE5;border:1px solid #6EE7B7}
  .vm-banner-info{background:#EFF6FF;border:1px solid #BFDBFE}
  .vm-banner-txt{font-size:12px;font-weight:600;flex:1}
  .vm-banner-txt.green{color:#065F46}.vm-banner-txt.blue{color:#1E40AF}.vm-banner-txt.amber{color:#92400E}
  .vm-banner-btn{font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;padding:7px 16px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s;color:#fff}
  .vm-banner-btn:hover{filter:brightness(.9);transform:translateY(-1px)}
  .vm-banner-btn:disabled{opacity:.6;pointer-events:none}
  .vm-banner-btn.green-btn{background:linear-gradient(135deg,#059669,#047857)}
  .vm-banner-btn.red-btn{background:none;color:#DC2626;border:1px solid #FCA5A5;padding:6px 12px}
  .vm-banner-btn.red-btn:hover{background:#FEE2E2;transform:none}

  /* ── PAGE HEADER ── */
  .vm-header{background:linear-gradient(135deg,#0F172A 0%,#1E40AF 50%,#3B82F6 100%);border-radius:16px;padding:20px 28px;display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;position:relative;overflow:hidden;box-shadow:0 8px 32px rgba(15,23,42,.28)}
  .vm-header::before{content:'';position:absolute;top:-60px;right:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.05)}
  .vm-header::after{content:'';position:absolute;bottom:-80px;right:120px;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.04)}
  .vm-hdr-left{display:flex;align-items:center;gap:14px;position:relative;z-index:1}
  .vm-hdr-icon{width:46px;height:46px;background:rgba(255,255,255,.16);border-radius:13px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.22);font-size:22px}
  .vm-hdr-title{font-size:19px;font-weight:800;color:#fff;line-height:1.2;font-family:'DM Sans',sans-serif}
  .vm-hdr-sub{font-size:11.5px;color:rgba(255,255,255,.62);margin-top:3px;font-family:'DM Sans',sans-serif}
  .vm-hdr-right{display:flex;gap:10px;align-items:center;position:relative;z-index:1}
  .vm-btn-outline{font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;padding:8px 16px;border-radius:9px;border:1.5px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:6px}
  .vm-btn-outline:hover{background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.6)}
  .vm-btn-add{font-family:'DM Sans',sans-serif;font-size:12px;font-weight:700;padding:9px 18px;border-radius:9px;border:none;background:rgba(255,255,255,.95);color:#1E40AF;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(0,0,0,.12)}
  .vm-btn-add:hover{background:#fff;transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,.18)}

  /* ── TOOLBAR / SEARCH ── */
  .vm-toolbar{display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap}
  .vm-search-wrap{position:relative}
  .vm-search-icon{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;font-size:14px}
  .vm-search{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#fff;border:1.5px solid #E2E8F0;border-radius:10px;padding:9px 13px 9px 34px;outline:none;width:260px;transition:all .15s}
  .vm-search:focus{border-color:#3B82F6;box-shadow:0 0 0 3px rgba(59,130,246,.12)}
  .vm-filter-btn{font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;padding:8px 14px;border-radius:9px;border:1.5px solid #E2E8F0;background:#fff;color:#475569;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s}
  .vm-filter-btn:hover{border-color:#94A3B8;background:#F8FAFC}
  .vm-clear-btn{font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;color:#DC2626;background:none;border:none;cursor:pointer;padding:4px 8px;border-radius:6px;transition:all .12s}
  .vm-clear-btn:hover{background:#FEE2E2}
  .vm-count{font-family:'DM Sans',sans-serif;font-size:12px;color:#94A3B8;margin-left:auto}

  /* ── FILTER ROW ── */
  .vm-filter-row{display:flex;gap:12px;margin-bottom:14px;flex-wrap:wrap;padding:14px 16px;background:#fff;border-radius:12px;border:1px solid #E2E8F0;animation:fadeIn .15s ease}
  @keyframes fadeIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}

  /* ── MAIN CARD / TABLE ── */
  .vm-card{background:#fff;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 2px 10px rgba(0,0,0,.05);overflow:hidden}
  .vm-tbl-wrap{overflow-x:auto}
  .vm-tbl{width:100%;border-collapse:collapse;font-family:'DM Sans',sans-serif}
  .vm-tbl thead{background:#F8FAFC}
  .vm-tbl th{font-size:10px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.07em;padding:11px 16px;text-align:left;border-bottom:1px solid #E8EDF5;white-space:nowrap}
  .vm-tbl td{font-size:13px;color:#1E293B;padding:12px 16px;border-bottom:1px solid #F1F5F9;vertical-align:middle}
  .vm-tbl tr:last-child td{border-bottom:none}
  .vm-tbl tbody tr:hover td{background:#F0F6FF}
  .vm-tbl-empty{text-align:center;padding:56px 20px;color:#94A3B8;font-size:13px}
  .vm-tbl-empty-icon{font-size:40px;margin-bottom:10px}

  /* ── MEETING AVATAR ── */
  .vm-avatar{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;flex-shrink:0}
  .vm-avatar-gm{background:linear-gradient(135deg,#14532D,#1E8E3E)}
  .vm-avatar-other{background:linear-gradient(135deg,#0F172A,#1E40AF)}

  /* ── CHIPS / BADGES ── */
  .vm-chip{display:inline-flex;align-items:center;font-family:'DM Sans',sans-serif;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:6px;white-space:nowrap;line-height:1.4}
  .vm-type-chip{font-size:9.5px;padding:2px 7px;border-radius:5px;background:#EFF6FF;color:#1E40AF;font-family:'DM Sans',sans-serif;font-weight:700}
  .vm-num{font-family:'DM Mono',monospace;font-size:10.5px;color:#94A3B8}

  /* ── JOIN MEET BUTTON ── */
  .vm-join-btn{font-family:'DM Sans',sans-serif;font-size:10.5px;font-weight:700;padding:5px 12px;border-radius:7px;border:none;background:#1E8E3E;color:#fff;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all .15s}
  .vm-join-btn:hover{background:#166534;transform:translateY(-1px)}
  .vm-create-link-btn{font-family:'DM Sans',sans-serif;font-size:10.5px;font-weight:600;padding:5px 11px;border-radius:7px;border:1.5px solid #93C5FD;background:#EFF6FF;color:#1E40AF;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all .15s}
  .vm-create-link-btn:hover{background:#DBEAFE;border-color:#3B82F6}
  .vm-create-link-btn:disabled{opacity:.6;pointer-events:none}
  .vm-link-icon-btn{background:none;border:none;cursor:pointer;padding:4px;border-radius:6px;display:inline-flex;align-items:center;color:#059669;transition:all .12s}
  .vm-link-icon-btn:hover{background:#ECFDF5}
  .vm-open-btn{background:none;border:none;cursor:pointer;padding:4px;border-radius:6px;display:inline-flex;align-items:center;color:#1E40AF;transition:all .12s}
  .vm-open-btn:hover{background:#EFF6FF}

  /* ── ACTION BUTTONS ── */
  .vm-act-btns{display:flex;gap:4px;justify-content:flex-end}
  .vm-act{background:none;border:none;cursor:pointer;padding:6px;border-radius:8px;display:flex;align-items:center;transition:all .12s}
  .vm-act.view{color:#1E40AF}.vm-act.view:hover{background:#EFF6FF}
  .vm-act.edit{color:#1E40AF}.vm-act.edit:hover{background:#DBEAFE}
  .vm-act.status{color:#7C3AED}.vm-act.status:hover{background:#EDE9FE}
  .vm-act.reschedule{color:#D97706}.vm-act.reschedule:hover{background:#FEF3C7}
  .vm-act.del{color:#DC2626}.vm-act.del:hover{background:#FEE2E2}

  /* ── SPINNER ── */
  .vm-spinner-wrap{display:flex;align-items:center;justify-content:center;padding:56px}
  .vm-spinner{width:28px;height:28px;border:3px solid #E2E8F0;border-top-color:#3B82F6;border-radius:50%;animation:vmSpin .7s linear infinite}
  .vm-btn-spinner{width:12px;height:12px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:vmSpin .6s linear infinite;display:inline-block}
  @keyframes vmSpin{to{transform:rotate(360deg)}}

  /* ── DASH CARDS ── */
  .vm-dash-card{background:#fff;border-radius:13px;border:1px solid #E2E8F0;box-shadow:0 2px 8px rgba(0,0,0,.04);padding:18px}
  .vm-dash-title{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#64748B;margin-bottom:14px;font-family:'DM Sans',sans-serif}
  .vm-dash-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;cursor:pointer;padding:5px 8px;border-radius:7px;transition:background .12s}
  .vm-dash-row:hover{background:#F8FAFC}
  .vm-dash-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
  .vm-dash-txt{font-family:'DM Sans',sans-serif;font-size:12px;color:#1E293B}
  .vm-dash-count{font-family:'DM Sans',sans-serif;font-size:12px;font-weight:700}
  .vm-today-item{padding:10px 12px;border-radius:9px;background:#F8FAFC;border:1px solid #E2E8F0;margin-bottom:8px}
  .vm-today-title{font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;color:#0F172A;margin-bottom:4px}

  /* ── INLINE PAGE FORM (Deals-style) ── */
  .vm-form-page{width:100%;animation:vmFadeIn .15s ease}
  @keyframes vmFadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  .vm-form-topbar{background:linear-gradient(135deg,#0F172A 0%,#1E40AF 55%,#3B82F6 100%);padding:14px 24px;display:flex;align-items:center;justify-content:space-between;border-radius:14px;margin-bottom:16px;position:relative;overflow:hidden;box-shadow:0 4px 18px rgba(15,23,42,.22)}
  .vm-form-topbar::before{content:'';position:absolute;top:-50px;right:-50px;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.05)}
  .vm-form-topbar-left{display:flex;align-items:center;gap:12px;position:relative;z-index:1}
  .vm-form-topbar-icon{width:38px;height:38px;background:rgba(255,255,255,.15);border-radius:10px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.2);font-size:18px}
  .vm-form-topbar-title{font-size:15px;font-weight:800;color:#fff;font-family:'DM Sans',sans-serif}
  .vm-form-topbar-sub{font-size:11px;color:rgba(255,255,255,.62);margin-top:2px;font-family:'DM Sans',sans-serif}
  .vm-form-topbar-right{display:flex;gap:8px;position:relative;z-index:1}
  .vm-form-cancel-btn{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:8px 20px;border-radius:9px;border:1.5px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff;cursor:pointer;transition:all .15s}
  .vm-form-cancel-btn:hover{background:rgba(255,255,255,.2)}
  .vm-form-save-btn{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;padding:8px 22px;border-radius:9px;border:none;background:#fff;color:#1E40AF;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(0,0,0,.1)}
  .vm-form-save-btn:hover{background:#F0F7FF;transform:translateY(-1px)}
  .vm-form-save-btn:disabled{opacity:.6;pointer-events:none}
  .vm-form-card{background:#fff;border-radius:14px;border:1px solid #E2E8F0;box-shadow:0 2px 8px rgba(0,0,0,.04);overflow:hidden;margin-bottom:16px}
  .vm-form-banner-inner{border-radius:8px;padding:10px 14px;display:flex;align-items:center;gap:8px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;margin:12px 20px}
  .vm-form-banner-warn{background:#FEF3C7;border:1px solid #FDE68A;color:#92400E}
  .vm-form-banner-ok{background:#D1FAE5;border:1px solid #6EE7B7;color:#065F46}
  .vm-form-tabs{display:flex;border-bottom:1px solid #E2E8F0;background:#FAFBFD;padding:0 4px;overflow-x:auto}
  .vm-form-tab{font-family:'DM Sans',sans-serif;font-size:12.5px;font-weight:600;color:#64748B;background:none;border:none;border-bottom:2px solid transparent;padding:12px 18px;cursor:pointer;white-space:nowrap;margin-bottom:-1px;transition:all .15s}
  .vm-form-tab:hover{color:#1E40AF}
  .vm-form-tab.active{color:#1E40AF;border-bottom-color:#1E40AF}
  .vm-form-body{padding:24px;background:#F8FAFC}
  .vm-form-sec-title{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#1E40AF;margin-bottom:4px;font-family:'DM Sans',sans-serif}
  .vm-form-divider{height:1px;background:#E2E8F0;margin-bottom:18px}
  .vm-form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}
  .vm-form-row-1{margin-bottom:16px}
  .vm-form-group{display:flex;flex-direction:column;gap:5px}
  .vm-form-label{font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.06em;font-family:'DM Sans',sans-serif}
  .vm-form-label .req{color:#EF4444;margin-left:2px}
  .vm-form-sec-green{color:#059669!important}
  .vm-form-check-row{display:flex;gap:24px;align-items:center;margin-top:4px}
  .vm-form-check{display:flex;align-items:center;gap:8px;cursor:pointer}
  .vm-form-check-box{width:16px;height:16px;border-radius:4px;border:1.5px solid #CBD5E1;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .12s}
  .vm-form-check-box.checked{background:#2563EB;border-color:#2563EB}
  .vm-form-check-lbl{font-family:'DM Sans',sans-serif;font-size:12px;color:#1E293B}
  .vm-form-autocreate{border-radius:9px;padding:12px 14px;margin-bottom:16px}
  .vm-form-autocreate.connected{background:#D1FAE5;border:1px solid #6EE7B7}
  .vm-form-autocreate.disconnected{background:#F1F5F9;border:1px solid #E2E8F0}
  .vm-form-footer{padding:14px 24px;border-top:1px solid #E2E8F0;display:flex;justify-content:space-between;align-items:center;background:#fff}
  .vm-form-footer-left{display:flex;gap:8px}
  .vm-form-footer-right{display:flex;gap:8px}
  .vm-footer-btn-back{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 18px;border-radius:9px;border:1.5px solid #CBD5E1;background:#fff;color:#475569;cursor:pointer;transition:all .15s}
  .vm-footer-btn-back:hover{border-color:#94A3B8;background:#F8FAFC}
  .vm-footer-btn-cancel{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 18px;border-radius:9px;border:1.5px solid #CBD5E1;background:#fff;color:#475569;cursor:pointer;transition:all .15s}
  .vm-footer-btn-cancel:hover{border-color:#94A3B8}
  .vm-footer-btn-next{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;padding:9px 20px;border-radius:9px;border:none;background:linear-gradient(135deg,#1E40AF,#3B82F6);color:#fff;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:6px}
  .vm-footer-btn-next:hover{filter:brightness(.92);transform:translateY(-1px)}
  .vm-footer-btn-save{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;padding:9px 20px;border-radius:9px;border:none;background:linear-gradient(135deg,#059669,#1E40AF);color:#fff;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:6px}
  .vm-footer-btn-save:hover{filter:brightness(.92);transform:translateY(-1px)}
  .vm-footer-btn-save:disabled{opacity:.6;pointer-events:none}
  @media(max-width:700px){.vm-kpi-row{grid-template-columns:1fr 1fr}.vm-form-row{grid-template-columns:1fr}}
`;

// ── Design tokens ──────────────────────────────────────────────────────────
const H = "38px", R = "8px", BC = "#CBD5E1", BCH = "#94A3B8", BCF = "#3B82F6";
const FS = "13px", TC = "#1E293B", PLC = "#94A3B8";
const BRAND = "linear-gradient(135deg,#0F172A,#1E40AF,#3B82F6)";
const BRAND_SOLID = "#1E40AF";
const GOOGLE_GREEN = "#1E8E3E";

const TX = {
  width: "100%",
  "& .MuiOutlinedInput-root": { height: H, borderRadius: R, background: "#fff", fontSize: FS, "& fieldset": { borderColor: BC, borderWidth: "1.5px" }, "&:hover fieldset": { borderColor: BCH }, "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "2px" } },
  "& .MuiInputBase-input": { height: H, padding: "0 12px", boxSizing: "border-box", fontSize: FS, color: TC, "&::placeholder": { color: PLC, opacity: 1 } },
};
const TX_MULTI = { ...TX, "& .MuiOutlinedInput-root": { ...TX["& .MuiOutlinedInput-root"], height: "auto", padding: "8px 12px" }, "& .MuiInputBase-input": { height: "auto", padding: 0, fontSize: FS, color: TC, "&::placeholder": { color: PLC, opacity: 1 } } };
const SEL_ROOT = {
  width: "100%", height: H, borderRadius: R, background: "#fff", fontSize: FS,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: BC, borderWidth: "1.5px" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: BCH },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: BCF, borderWidth: "2px" },
  "& .MuiSelect-select": { height: `${H} !important`, minHeight: "unset !important", padding: "0 12px !important", display: "flex", alignItems: "center", boxSizing: "border-box", fontSize: FS, color: TC },
  "& .MuiSelect-icon": { color: "#64748B" },
};
const FC_WRAP = { width: "100%", height: H, "& .MuiInputBase-root": { height: H } };
const MP = { PaperProps: { sx: { borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", border: "1px solid #E2E8F0", mt: 0.5, "& .MuiMenuItem-root": { fontSize: FS, color: TC, px: 2, py: 1, mx: 0.5, my: 0.1, borderRadius: "7px", "&:hover": { background: "#EFF6FF", color: "#2563EB" }, "&.Mui-selected": { background: "#DBEAFE", color: "#1D4ED8", fontWeight: 600 } } } }, MenuListProps: { sx: { p: 0.5 } } };

const SL  = ({ c = "#3B82F6", children }) => <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: c }}>{children}</Typography>;
const Lbl = ({ children, req }) => <Typography component="label" sx={{ fontSize: "10.5px", fontWeight: 700, color: "#64748B", letterSpacing: "0.06em", textTransform: "uppercase", mb: "5px", display: "block" }}>{children}{req && <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>}</Typography>;
const FF  = ({ label, req, children }) => <Box sx={{ display: "flex", flexDirection: "column", width: "100%", minWidth: 0 }}><Lbl req={req}>{label}</Lbl>{children}</Box>;
const ROW = { display: "flex", gap: "16px", width: "100%", mb: 2 };
const COL = { flex: "1 1 0%", minWidth: 0 };

const MEETING_TYPES      = ["Discovery","Demo","Support","Review","Internal","Onboarding","Negotiation","Other"];
const MEETING_CATEGORIES = ["Sales","Support","Success","Operations","Management"];
const PLATFORMS          = ["Google Meet","Jitsi Meet","Zoom","Microsoft Teams","Webex","Custom"];
const PRIORITIES         = ["Low","Medium","High","Urgent"];
const STATUSES           = ["Draft","Planned","Scheduled","Invitation Sent","Confirmed","In Progress","Completed","Rescheduled","Cancelled","No Show","Follow-up Pending","Closed"];
const OUTCOMES           = ["Positive","Neutral","Negative","Escalated","Follow-up Needed"];
const MEETING_RESULTS    = ["Qualified","Demo Done","Issue Resolved","Proposal Needed","Next Meeting Planned","Lost","Won"];
const PARTICIPANT_ROLES  = ["Decision Maker","User","Manager","Technical","Internal","Other"];
const PARTICIPANT_TYPES  = ["Lead","Contact","Account","Internal"];
const ATTEND_STATUSES    = ["Invited","Accepted","Declined","Attended","No Show"];
const ACTION_STATUSES    = ["Pending","In Progress","Completed","Cancelled"];
const NOTE_TYPES         = ["Pre-meeting","During","Post-meeting","Internal"];

const STATUS_COLORS = {
  "Draft":             { c:"#64748B", bg:"#F1F5F9" },
  "Planned":           { c:"#7C3AED", bg:"#EDE9FE" },
  "Scheduled":         { c:"#0891B2", bg:"#E0F2FE" },
  "Invitation Sent":   { c:"#D97706", bg:"#FEF3C7" },
  "Confirmed":         { c:"#059669", bg:"#D1FAE5" },
  "In Progress":       { c:"#2563EB", bg:"#DBEAFE" },
  "Completed":         { c:"#16A34A", bg:"#DCFCE7" },
  "Rescheduled":       { c:"#9333EA", bg:"#F3E8FF" },
  "Cancelled":         { c:"#DC2626", bg:"#FEE2E2" },
  "No Show":           { c:"#EA580C", bg:"#FFF7ED" },
  "Follow-up Pending": { c:"#B45309", bg:"#FEF9C3" },
  "Closed":            { c:"#475569", bg:"#F8FAFC" },
};
const getSC = s => STATUS_COLORS[s] || { c:"#64748B", bg:"#F1F5F9" };

const PRIORITY_COLORS = {
  "Low":    { c:"#059669", bg:"#D1FAE5" },
  "Medium": { c:"#D97706", bg:"#FEF3C7" },
  "High":   { c:"#DC2626", bg:"#FEE2E2" },
  "Urgent": { c:"#7C3AED", bg:"#EDE9FE" },
};
const getPC = p => PRIORITY_COLORS[p] || { c:"#64748B", bg:"#F1F5F9" };

const PLATFORM_ICONS = {
  "Google Meet":      "🟢",
  "Jitsi Meet":       "🟠",
  "Zoom":             "🎥",
  "Microsoft Teams":  "🟣",
  "Webex":            "🔵",
  "Custom":           "📹",
};

const emptyMeeting = () => ({
  meetingTitle:"", meetingType:"", meetingCategory:"", purpose:"", description:"",
  priority:"Medium", status:"Planned", source:"Manual",
  meetingDate:"", startTime:"", endTime:"", plannedDurationMinutes:"", timeZone:"Asia/Kolkata",
  reminderMinutes:30, followUpDueDate:"",
  leadId:"", contactId:"", accountIdRef:"", dealId:"", ticketId:"",
  primaryParticipantName:"", primaryParticipantEmail:"", participantPhone:"",
  platform:"Jitsi Meet", meetingLink:"", passcode:"", dialInNumber:"",
  recordingEnabled:false, waitingRoomEnabled:false, autoCreateMeeting:true,
  agenda:"", preMeetingNotes:"",
  discussionSummary:"", outcome:"", meetingResult:"", nextAction:"",
  nextMeetingRequired:false, nextMeetingDate:"", closureReason:"",
  recordingUrl:"", meetingRating:"",
  organizerEmail:"", organizerName:"",
});

const emptyParticipant = () => ({ participantName:"", participantEmail:"", participantPhone:"", participantRole:"", participantEntityType:"", attendanceStatus:"Invited", speakingRole:"Participant" });
const emptyAction      = () => ({ actionTitle:"", actionDescription:"", assignedToName:"", dueDate:"", priority:"Medium", status:"Pending", notes:"" });
const emptyNote        = () => ({ noteType:"Pre-meeting", noteText:"", isInternal:false });

const StatusChip = ({ s }) => {
  const { c, bg } = getSC(s);
  return <Chip label={s||"—"} size="small" sx={{ fontWeight:700, fontSize:10, borderRadius:"6px", height:20, background:bg, color:c }}/>;
};

// ─────────────────────────────────────────────────────────────────────────
// PLATFORM BANNER — shows Google + Jitsi status
// ─────────────────────────────────────────────────────────────────────────
function GoogleConnectBanner({ onStatusChange }) {
  const [status, setStatus]         = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [jitsiReady, setJitsiReady] = useState(false);
  const popupRef = useRef(null);

  const fetchStatus = useCallback(async () => {
    try {
      const [gRes, jRes] = await Promise.all([
        api.get("/video-meeting/google/status").catch(() => ({ data: { connected: false, clientIdConfigured: false } })),
        api.get("/video-meeting/jitsi/info").catch(() => null),
      ]);
      setStatus(gRes.data);
      setJitsiReady(!!jRes);
    } catch {
      setStatus({ connected: false, clientIdConfigured: false });
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const handler = (e) => {
      if (e.data?.type === "GOOGLE_CONNECTED") {
        setConnecting(false);
        fetchStatus().then(() => onStatusChange && onStatusChange());
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [fetchStatus, onStatusChange]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const r = await api.get("/video-meeting/google/auth-url");
      const popup = window.open(r.data.authUrl, "google-oauth", "width=600,height=700,scrollbars=yes");
      popupRef.current = popup;
      const timer = setInterval(() => {
        if (popup?.closed) { clearInterval(timer); setConnecting(false); fetchStatus(); }
      }, 1000);
    } catch { setConnecting(false); }
  };

  const handleDisconnect = async () => {
    try {
      await api.delete("/video-meeting/google/disconnect");
      setStatus(s => ({ ...s, connected: false }));
      onStatusChange && onStatusChange();
    } catch {}
  };

  if (!status) return null;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:18 }}>
      {/* Jitsi Banner */}
      <div className="vm-banner vm-banner-ok" style={{ background:"#FFF7ED", borderColor:"#FED7AA" }}>
        <span style={{fontSize:16}}>🟠</span>
        <span className="vm-banner-txt" style={{color:"#9A3412"}}>
          <strong>Jitsi Meet Ready</strong> — Free instant video meetings. Select "Jitsi Meet" as platform to auto-generate a meeting link. No login required for participants.
        </span>
      </div>

      {/* Google Banner */}
      {!status.clientIdConfigured ? (
        <div className="vm-banner vm-banner-error">
          <span className="vm-banner-txt amber">
            ⚠️ Google Meet: Add <code>google.client.id</code> + <code>google.client.secret</code> in <code>application.properties</code> to enable.
          </span>
        </div>
      ) : status.connected ? (
        <div className="vm-banner vm-banner-ok">
          <span style={{fontSize:16}}>🟢</span>
          <span className="vm-banner-txt green">Google Calendar connected — Google Meet meetings will auto-create a real Meet link</span>
          <button className="vm-banner-btn red-btn" onClick={handleDisconnect}>Disconnect</button>
        </div>
      ) : (
        <div className="vm-banner vm-banner-info">
          <span className="vm-banner-txt blue">Connect Google Calendar to auto-generate real Google Meet links</span>
          <button className="vm-banner-btn green-btn" onClick={handleConnect} disabled={connecting}>
            {connecting ? <><span className="vm-btn-spinner"/> Opening…</> : <>🟢 Connect Google</>}
          </button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// MEET LINK DISPLAY CARD — supports Google Meet + Jitsi Meet
// ─────────────────────────────────────────────────────────────────────────
function MeetLinkCard({ meeting, onCreateGoogleLink, onCreateJitsiLink, creating }) {
  const isGoogle = meeting.platform === "Google Meet";
  const isJitsi  = meeting.platform === "Jitsi Meet";

  // Jitsi with link
  if (isJitsi && meeting.meetingLink) return (
    <Box sx={{ p:1.5, borderRadius:"8px", background:"#FFF7ED", border:"1px solid #FED7AA" }}>
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Typography sx={{ fontSize:12 }}>🟠</Typography>
        <Typography sx={{ fontSize:11, fontWeight:700, color:"#9A3412" }}>Jitsi Meet Ready</Typography>
      </Box>
      <Typography sx={{ fontSize:10, color:"#C2410C", mb:1, wordBreak:"break-all" }}>{meeting.meetingLink}</Typography>
      <Box display="flex" gap={1}>
        <Button size="small" variant="contained" fullWidth startIcon={<VideoCallIcon sx={{ fontSize:13 }}/>}
          onClick={() => window.open(meeting.meetingLink, "_blank")}
          sx={{ fontSize:11, textTransform:"none", background:"#EA580C", "&:hover":{ background:"#C2410C" }, borderRadius:"6px" }}>
          Join Now
        </Button>
        <Tooltip title="Copy link">
          <IconButton size="small" sx={{ background:"#fff", border:"1px solid #FDBA74", borderRadius:"6px" }}
            onClick={() => copyToClipboard(meeting.meetingLink, null)}>
            <ContentCopyIcon sx={{ fontSize:13, color:"#EA580C" }}/>
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  // Jitsi without link
  if (isJitsi && !meeting.meetingLink) return (
    <Box sx={{ p:1.5, borderRadius:"8px", background:"#FFF7ED", border:"1px dashed #FED7AA" }}>
      <Typography sx={{ fontSize:11, color:"#9A3412", mb:1 }}>No Jitsi link yet</Typography>
      <Button size="small" fullWidth variant="outlined" onClick={onCreateJitsiLink} disabled={creating}
        startIcon={creating ? <CircularProgress size={11} color="inherit"/> : <Typography sx={{ fontSize:13 }}>🟠</Typography>}
        sx={{ fontSize:11, textTransform:"none", borderColor:"#FED7AA", color:"#9A3412", borderRadius:"6px" }}>
        {creating ? "Creating..." : "Create Jitsi Link (Free)"}
      </Button>
    </Box>
  );

  // Google Meet with link
  if (isGoogle && meeting.meetingLink) return (
    <Box sx={{ p:1.5, borderRadius:"8px", background:"#D1FAE5", border:"1px solid #6EE7B7" }}>
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Typography sx={{ fontSize:12 }}>🟢</Typography>
        <Typography sx={{ fontSize:11, fontWeight:700, color:"#065F46" }}>Google Meet Ready</Typography>
      </Box>
      <Typography sx={{ fontSize:10, color:"#047857", mb:1, wordBreak:"break-all" }}>{meeting.meetingLink}</Typography>
      <Box display="flex" gap={1}>
        <Button size="small" variant="contained" fullWidth startIcon={<VideoCallIcon sx={{ fontSize:13 }}/>}
          onClick={() => window.open(meeting.meetingLink, "_blank")}
          sx={{ fontSize:11, textTransform:"none", background:"#1E8E3E", "&:hover":{ background:"#166534" }, borderRadius:"6px" }}>
          Join Now
        </Button>
        <Tooltip title="Copy link">
          <IconButton size="small" sx={{ background:"#fff", border:"1px solid #A7F3D0", borderRadius:"6px" }}
            onClick={() => copyToClipboard(meeting.meetingLink, null)}>
            <ContentCopyIcon sx={{ fontSize:13, color:"#059669" }}/>
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  // Google Meet without link
  if (isGoogle && !meeting.meetingLink) return (
    <Box sx={{ p:1.5, borderRadius:"8px", background:"#EFF6FF", border:"1px dashed #93C5FD" }}>
      <Typography sx={{ fontSize:11, color:"#1E40AF", mb:1 }}>No Google Meet link yet</Typography>
      <Button size="small" fullWidth variant="outlined" onClick={onCreateGoogleLink} disabled={creating}
        startIcon={creating ? <CircularProgress size={11} color="inherit"/> : <Typography sx={{ fontSize:13 }}>🟢</Typography>}
        sx={{ fontSize:11, textTransform:"none", borderColor:"#3B82F6", color:"#1E40AF", borderRadius:"6px" }}>
        {creating ? "Creating..." : "Create Google Meet Link"}
      </Button>
    </Box>
  );

  // Other platform with link
  if (!isGoogle && !isJitsi && meeting.meetingLink) return (
    <Box sx={{ p:1.5, borderRadius:"8px", background:"#F8FAFC", border:"1px solid #E2E8F0" }}>
      <Button size="small" fullWidth startIcon={<OpenInNewIcon sx={{ fontSize:13 }}/>}
        onClick={() => window.open(meeting.meetingLink, "_blank")}
        sx={{ fontSize:12, textTransform:"none", color:"#1E40AF" }}>
        Join Meeting
      </Button>
    </Box>
  );

  return null;
}

// ─────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────
function DashboardPanel({ onFilterStatus }) {
  const [dash, setDash]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/video-meeting/dashboard")
      .then(r => { setDash(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Box display="flex" justifyContent="center" py={6}><CircularProgress size={32}/></Box>;
  if (!dash)   return null;

  const byStatus   = dash.byStatus   || {};
  const byPlatform = dash.byPlatform || {};
  const today      = dash.todaysMeetings || [];

  const kpis = [
    { l:"Follow-up Pending", v: dash.followUpPendingCount||0, g:"linear-gradient(135deg,#B45309,#D97706)", icon:"⏳", click:() => onFilterStatus("Follow-up Pending") },
    { l:"Overdue",           v: dash.overdueFollowUpCount||0, g:"linear-gradient(135deg,#DC2626,#EF4444)", icon:"🔴", click:null },
    { l:"Avg Duration",      v: dash.avgActualDurationMinutes ? `${Math.round(dash.avgActualDurationMinutes)}m`:"—", g:"linear-gradient(135deg,#0F766E,#14B8A6)", icon:"⏱", click:null },
    { l:"Today",             v: today.length, g:"linear-gradient(135deg,#1E40AF,#3B82F6)", icon:"📅", click:null },
  ];

  return (
    <Box>
      <div className="vm-kpi-row" style={{gridTemplateColumns:"repeat(4,1fr)"}}>
        {kpis.map((k,i) => (
          <div key={i} className="vm-kpi" style={{background:k.g,boxShadow:"0 4px 18px rgba(0,0,0,.18)",cursor:k.click?"pointer":"default"}} onClick={k.click||undefined}>
            <div style={{fontSize:22,marginBottom:8}}>{k.icon}</div>
            <div className="vm-kpi-value">{k.v}</div>
            <div className="vm-kpi-label" style={{marginTop:6}}>{k.l}</div>
          </div>
        ))}
      </div>
      <Grid container spacing={2} mb={2.5}>
        <Grid item xs={12} md={4}>
          <div className="vm-dash-card" style={{height:"100%"}}>
            <div className="vm-dash-title">By Status</div>
            {Object.entries(byStatus).sort((a,b)=>b[1]-a[1]).map(([s,c]) => (
              <div key={s} className="vm-dash-row" onClick={()=>onFilterStatus(s)}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div className="vm-dash-dot" style={{background:getSC(s).c}}/>
                  <span className="vm-dash-txt">{s}</span>
                </div>
                <span className="vm-chip" style={{background:getSC(s).bg,color:getSC(s).c,fontSize:10}}>{c}</span>
              </div>
            ))}
          </div>
        </Grid>
        <Grid item xs={12} md={4}>
          <div className="vm-dash-card" style={{height:"100%"}}>
            <div className="vm-dash-title">By Platform</div>
            {Object.entries(byPlatform).map(([p,c]) => (
              <div key={p} className="vm-dash-row" style={{cursor:"default"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:16}}>{PLATFORM_ICONS[p]||"📹"}</span>
                  <span className="vm-dash-txt">{p}</span>
                </div>
                <span className="vm-dash-count" style={{color:"#1E40AF"}}>{c}</span>
              </div>
            ))}
            {!Object.keys(byPlatform).length && <span className="vm-dash-txt" style={{color:"#94A3B8"}}>No data yet</span>}
          </div>
        </Grid>
        <Grid item xs={12} md={4}>
          <div className="vm-dash-card" style={{height:"100%",maxHeight:260,overflow:"auto"}}>
            <div className="vm-dash-title">Today ({today.length})</div>
            {today.length === 0
              ? <span className="vm-dash-txt" style={{color:"#94A3B8"}}>No meetings today</span>
              : today.map(m => (
                <div key={m.id} className="vm-today-item">
                  <div className="vm-today-title">{m.meetingTitle}</div>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <span style={{fontSize:11,color:"#64748B",fontFamily:"DM Mono,monospace"}}>
                      {m.startTime ? new Date(m.startTime).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : ""}
                    </span>
                    <StatusChip s={m.status}/>
                    {m.meetingLink && m.platform==="Google Meet" && (
                      <Tooltip title="Join Google Meet">
                        <button className="vm-link-icon-btn" style={{fontSize:13}} onClick={() => window.open(m.meetingLink,"_blank")}>🟢</button>
                      </Tooltip>
                    )}
                    {m.meetingLink && m.platform==="Jitsi Meet" && (
                      <Tooltip title="Join Jitsi Meet">
                        <button className="vm-link-icon-btn" style={{fontSize:13, color:"#EA580C"}} onClick={() => window.open(m.meetingLink,"_blank")}>🟠</button>
                      </Tooltip>
                    )}
                  </div>
                </div>
              ))
            }
          </div>
        </Grid>
      </Grid>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// PARTICIPANTS TAB
// ─────────────────────────────────────────────────────────────────────────
function ParticipantsTab({ meetingId, show }) {
  const [list, setList]     = useState([]);
  const [open, setOpen]     = useState(false);
  const [form, setForm]     = useState(emptyParticipant());
  const [editId, setEditId] = useState(null);

  const load = useCallback(() => {
    if (!meetingId) return;
    api.get(`/video-meeting/${meetingId}/participants`).then(r => setList(r.data||[])).catch(()=>{});
  }, [meetingId]);

  useEffect(() => { load(); }, [load]);

  const hc  = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k,v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.participantName?.trim()) { show("Name required","error"); return; }
    if (!form.participantEmail?.trim()) { show("Email required","error"); return; }
    try {
      editId
        ? await api.put(`/video-meeting/participants/${editId}`, form)
        : await api.post(`/video-meeting/${meetingId}/participants`, form);
      show(editId ? "Participant updated" : "Participant added");
      setOpen(false); load();
    } catch { show("Error saving participant","error"); }
  };

  const del = async id => {
    try { await api.delete(`/video-meeting/participants/${id}`); show("Removed","warning"); load(); }
    catch { show("Error","error"); }
  };

  const TF  = (name, ph) => <TextField name={name} value={form[name]||""} onChange={hc} fullWidth placeholder={ph} sx={TX}/>;
  const SEL = (key, opts, ph) => (
    <FormControl sx={FC_WRAP}>
      <Select value={form[key]||""} onChange={e=>csl(key,e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
        <MenuItem value=""><Typography sx={{ color:PLC, fontSize:FS }}>{ph}</Typography></MenuItem>
        {opts.map(o=><MenuItem key={o} value={o}>{o}</MenuItem>)}
      </Select>
    </FormControl>
  );

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button startIcon={<AddIcon/>} size="small" variant="contained"
          onClick={() => { setEditId(null); setForm(emptyParticipant()); setOpen(true); }}
          sx={{ ...CRM.btnPrimary, fontSize:12, py:0.7, px:2 }}>Add Participant</Button>
      </Box>
      <TableContainer component={Paper} sx={{ ...CRM.tbl, boxShadow:"none" }}>
        <Table size="small">
          <TableHead sx={CRM.tblHead}>
            <TableRow>{["Name","Email","Role","Entity","Attendance","Actions"].map(h=><TableCell key={h} sx={CRM.tblHeadCell}>{h}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {list.length===0
              ? <TableRow><TableCell colSpan={6} align="center" sx={{ py:4, color:"#94A3B8", fontSize:12 }}>No participants yet.</TableCell></TableRow>
              : list.map(p => {
                  const { c, bg } = getSC(p.attendanceStatus) || { c:"#64748B", bg:"#F1F5F9" };
                  return (
                    <TableRow key={p.id} sx={CRM.tblRow}>
                      <TableCell sx={CRM.tblCell}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Avatar sx={{ width:28, height:28, bgcolor:"#1E40AF", fontSize:11 }}>{(p.participantName||"?")[0]}</Avatar>
                          <Typography sx={{ fontSize:12, fontWeight:600 }}>{p.participantName}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ ...CRM.tblCell, fontSize:12, color:"#64748B" }}>{p.participantEmail}</TableCell>
                      <TableCell sx={CRM.tblCell}><Chip label={p.participantRole||"—"} size="small" sx={{ fontSize:10, height:18, background:"#EFF6FF", color:"#1E40AF" }}/></TableCell>
                      <TableCell sx={{ ...CRM.tblCell, fontSize:12 }}>{p.participantEntityType||"—"}</TableCell>
                      <TableCell sx={CRM.tblCell}><Chip label={p.attendanceStatus||"—"} size="small" sx={{ fontSize:10, height:18, background:bg, color:c }}/></TableCell>
                      <TableCell sx={CRM.tblCell}>
                        <Tooltip title="Edit"><IconButton sx={CRM.editBtn} size="small" onClick={() => { setEditId(p.id); setForm(p); setOpen(true); }}><EditIcon sx={{ fontSize:13 }}/></IconButton></Tooltip>
                        <Tooltip title="Remove"><IconButton sx={CRM.delBtn} size="small" onClick={() => del(p.id)}><DeleteIcon sx={{ fontSize:13 }}/></IconButton></Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ borderRadius:"14px", overflow:"hidden" } }}>
        <Box sx={{ background:BRAND, color:"#fff", px:3, py:1.8, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <Typography sx={{ fontWeight:700, fontSize:14 }}>{editId?"Edit Participant":"Add Participant"}</Typography>
          <IconButton onClick={()=>setOpen(false)} sx={{ color:"#fff", opacity:0.7, p:0.5 }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
        </Box>
        <DialogContent sx={{ background:"#F8FAFC", px:3, py:2.5 }}>
          <Box sx={ROW}><Box sx={COL}><FF label="Name" req>{TF("participantName","Full name")}</FF></Box><Box sx={COL}><FF label="Email" req>{TF("participantEmail","email@domain.com")}</FF></Box></Box>
          <Box sx={ROW}><Box sx={COL}><FF label="Phone">{TF("participantPhone","+91...")}</FF></Box><Box sx={COL}><FF label="Role">{SEL("participantRole",PARTICIPANT_ROLES,"Select role")}</FF></Box></Box>
          <Box sx={ROW}><Box sx={COL}><FF label="Entity Type">{SEL("participantEntityType",PARTICIPANT_TYPES,"Select type")}</FF></Box><Box sx={COL}><FF label="Attendance">{SEL("attendanceStatus",ATTEND_STATUSES,"Select status")}</FF></Box></Box>
        </DialogContent>
        <DialogActions sx={{ ...CRM.dlgActions }}>
          <Button onClick={()=>setOpen(false)} sx={CRM.btnS}>Cancel</Button>
          <Button variant="contained" onClick={save} sx={{ ...CRM.btnP, background:BRAND }}>{editId?"Update":"Add"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// ACTIONS TAB
// ─────────────────────────────────────────────────────────────────────────
function ActionsTab({ meetingId, show }) {
  const [list, setList]     = useState([]);
  const [open, setOpen]     = useState(false);
  const [form, setForm]     = useState(emptyAction());
  const [editId, setEditId] = useState(null);

  const load = useCallback(() => {
    if (!meetingId) return;
    api.get(`/video-meeting/${meetingId}/actions`).then(r => setList(r.data||[])).catch(()=>{});
  }, [meetingId]);

  useEffect(() => { load(); }, [load]);

  const hc  = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k,v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.actionTitle?.trim()) { show("Action title required","error"); return; }
    try {
      editId
        ? await api.put(`/video-meeting/actions/${editId}`, form)
        : await api.post(`/video-meeting/${meetingId}/actions`, form);
      show(editId ? "Action updated" : "Action added");
      setOpen(false); load();
    } catch { show("Error","error"); }
  };

  const del = async id => {
    try { await api.delete(`/video-meeting/actions/${id}`); show("Deleted","warning"); load(); } catch {}
  };

  const TF  = (name, ph, type="text") => <TextField name={name} value={form[name]||""} onChange={hc} fullWidth placeholder={ph} type={type} sx={TX}/>;
  const SEL = (key, opts, ph) => (
    <FormControl sx={FC_WRAP}><Select value={form[key]||""} onChange={e=>csl(key,e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
      <MenuItem value=""><Typography sx={{ color:PLC, fontSize:FS }}>{ph}</Typography></MenuItem>
      {opts.map(o=><MenuItem key={o} value={o}>{o}</MenuItem>)}
    </Select></FormControl>
  );

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button startIcon={<AddIcon/>} size="small" variant="contained"
          onClick={() => { setEditId(null); setForm(emptyAction()); setOpen(true); }}
          sx={{ ...CRM.btnPrimary, fontSize:12, py:0.7, px:2 }}>Add Action</Button>
      </Box>
      <TableContainer component={Paper} sx={{ ...CRM.tbl, boxShadow:"none" }}>
        <Table size="small">
          <TableHead sx={CRM.tblHead}>
            <TableRow>{["Action","Assigned To","Due Date","Priority","Status","Actions"].map(h=><TableCell key={h} sx={CRM.tblHeadCell}>{h}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {list.length===0
              ? <TableRow><TableCell colSpan={6} align="center" sx={{ py:4, color:"#94A3B8", fontSize:12 }}>No action items.</TableCell></TableRow>
              : list.map(a => {
                  const pc = getPC(a.priority);
                  const sc = a.status==="Completed" ? { c:"#16A34A",bg:"#DCFCE7" } : a.status==="Cancelled" ? { c:"#DC2626",bg:"#FEE2E2" } : { c:"#D97706",bg:"#FEF3C7" };
                  return (
                    <TableRow key={a.id} sx={CRM.tblRow}>
                      <TableCell sx={CRM.tblCell}><Typography sx={{ fontSize:12, fontWeight:600 }}>{a.actionTitle}</Typography></TableCell>
                      <TableCell sx={{ ...CRM.tblCell, fontSize:12 }}>{a.assignedToName||"—"}</TableCell>
                      <TableCell sx={{ ...CRM.tblCell, fontSize:12, color:"#64748B" }}>{a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "—"}</TableCell>
                      <TableCell sx={CRM.tblCell}><Chip label={a.priority||"—"} size="small" sx={{ fontSize:10, height:18, background:pc.bg, color:pc.c }}/></TableCell>
                      <TableCell sx={CRM.tblCell}><Chip label={a.status||"—"} size="small" sx={{ fontSize:10, height:18, background:sc.bg, color:sc.c }}/></TableCell>
                      <TableCell sx={CRM.tblCell}>
                        <Tooltip title="Edit"><IconButton sx={CRM.editBtn} size="small" onClick={() => { setEditId(a.id); setForm(a); setOpen(true); }}><EditIcon sx={{ fontSize:13 }}/></IconButton></Tooltip>
                        <Tooltip title="Delete"><IconButton sx={CRM.delBtn} size="small" onClick={() => del(a.id)}><DeleteIcon sx={{ fontSize:13 }}/></IconButton></Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ borderRadius:"14px", overflow:"hidden" } }}>
        <Box sx={{ background:BRAND, color:"#fff", px:3, py:1.8, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <Typography sx={{ fontWeight:700, fontSize:14 }}>{editId?"Edit Action":"Add Action Item"}</Typography>
          <IconButton onClick={()=>setOpen(false)} sx={{ color:"#fff", opacity:0.7, p:0.5 }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
        </Box>
        <DialogContent sx={{ background:"#F8FAFC", px:3, py:2.5 }}>
          <Box sx={{ ...ROW, mb:2 }}><Box sx={{ width:"100%" }}><FF label="Action Title" req>{TF("actionTitle","e.g. Send proposal")}</FF></Box></Box>
          <Box sx={ROW}><Box sx={COL}><FF label="Assigned To">{TF("assignedToName","Name")}</FF></Box><Box sx={COL}><FF label="Due Date">{TF("dueDate","","date")}</FF></Box></Box>
          <Box sx={ROW}><Box sx={COL}><FF label="Priority">{SEL("priority",PRIORITIES,"Select priority")}</FF></Box><Box sx={COL}><FF label="Status">{SEL("status",ACTION_STATUSES,"Select status")}</FF></Box></Box>
          <Box sx={{ ...ROW, mb:0 }}><Box sx={{ width:"100%" }}><FF label="Notes"><TextField name="notes" value={form.notes||""} onChange={hc} multiline rows={2} fullWidth placeholder="Notes…" sx={TX_MULTI}/></FF></Box></Box>
        </DialogContent>
        <DialogActions sx={CRM.dlgActions}>
          <Button onClick={()=>setOpen(false)} sx={CRM.btnS}>Cancel</Button>
          <Button variant="contained" onClick={save} sx={{ ...CRM.btnP, background:BRAND }}>{editId?"Update":"Add"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// NOTES TAB
// ─────────────────────────────────────────────────────────────────────────
function NotesTab({ meetingId, show }) {
  const [list, setList]     = useState([]);
  const [open, setOpen]     = useState(false);
  const [form, setForm]     = useState(emptyNote());
  const [editId, setEditId] = useState(null);

  const load = useCallback(() => {
    if (!meetingId) return;
    api.get(`/video-meeting/${meetingId}/notes`).then(r => setList(r.data||[])).catch(()=>{});
  }, [meetingId]);

  useEffect(() => { load(); }, [load]);

  const hc  = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k,v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.noteText?.trim()) { show("Note text required","error"); return; }
    try {
      editId
        ? await api.put(`/video-meeting/notes/${editId}`, form)
        : await api.post(`/video-meeting/${meetingId}/notes`, form);
      show("Note saved"); setOpen(false); load();
    } catch { show("Error","error"); }
  };

  const del = async id => {
    try { await api.delete(`/video-meeting/notes/${id}`); show("Deleted","warning"); load(); } catch {}
  };

  const NOTE_TYPE_COLORS = {
    "Pre-meeting":  { c:"#7C3AED", bg:"#EDE9FE" },
    "During":       { c:"#0891B2", bg:"#E0F2FE" },
    "Post-meeting": { c:"#059669", bg:"#D1FAE5" },
    "Internal":     { c:"#64748B", bg:"#F1F5F9" },
  };

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button startIcon={<AddIcon/>} size="small" variant="contained"
          onClick={() => { setEditId(null); setForm(emptyNote()); setOpen(true); }}
          sx={{ ...CRM.btnPrimary, fontSize:12, py:0.7, px:2 }}>Add Note</Button>
      </Box>
      {list.length===0
        ? <Box textAlign="center" py={4}><Typography sx={{ fontSize:12, color:"#94A3B8" }}>No notes yet.</Typography></Box>
        : list.map(n => {
            const ntc = NOTE_TYPE_COLORS[n.noteType] || { c:"#64748B", bg:"#F1F5F9" };
            return (
              <Paper key={n.id} sx={{ p:2, mb:1.5, borderRadius:"10px", border:"1px solid #E2E8F0" }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box display="flex" gap={1} alignItems="center" mb={0.8}>
                    <Chip label={n.noteType} size="small" sx={{ fontSize:10, height:18, background:ntc.bg, color:ntc.c }}/>
                    {n.isInternal && <Chip label="Internal" size="small" sx={{ fontSize:10, height:18, background:"#FEF3C7", color:"#D97706" }}/>}
                    <Typography sx={{ fontSize:11, color:"#94A3B8" }}>{n.addedByName} · {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ""}</Typography>
                  </Box>
                  <Box>
                    <Tooltip title="Edit"><IconButton sx={CRM.editBtn} size="small" onClick={() => { setEditId(n.id); setForm(n); setOpen(true); }}><EditIcon sx={{ fontSize:13 }}/></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton sx={CRM.delBtn} size="small" onClick={() => del(n.id)}><DeleteIcon sx={{ fontSize:13 }}/></IconButton></Tooltip>
                  </Box>
                </Box>
                <Typography sx={{ fontSize:13, color:TC, lineHeight:1.6 }}>{n.noteText}</Typography>
              </Paper>
            );
          })
      }
      <Dialog open={open} onClose={()=>setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx:{ borderRadius:"14px", overflow:"hidden" } }}>
        <Box sx={{ background:BRAND, color:"#fff", px:3, py:1.8, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <Typography sx={{ fontWeight:700, fontSize:14 }}>{editId?"Edit Note":"Add Note"}</Typography>
          <IconButton onClick={()=>setOpen(false)} sx={{ color:"#fff", opacity:0.7, p:0.5 }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
        </Box>
        <DialogContent sx={{ background:"#F8FAFC", px:3, py:2.5 }}>
          <Box sx={ROW}>
            <Box sx={COL}><FF label="Note Type">
              <FormControl sx={FC_WRAP}><Select value={form.noteType||""} onChange={e=>csl("noteType",e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
                {NOTE_TYPES.map(o=><MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FF></Box>
            <Box sx={COL}><FF label="Visibility">
              <FormControl sx={FC_WRAP}><Select value={form.isInternal?"Internal":"Public"} onChange={e=>csl("isInternal",e.target.value==="Internal")} sx={SEL_ROOT} MenuProps={MP}>
                <MenuItem value="Public">Public</MenuItem>
                <MenuItem value="Internal">Internal Only</MenuItem>
              </Select></FormControl>
            </FF></Box>
          </Box>
          <Box sx={{ ...ROW, mb:0 }}><Box sx={{ width:"100%" }}><FF label="Note" req>
            <TextField name="noteText" value={form.noteText||""} onChange={hc} multiline rows={4} fullWidth placeholder="Enter your notes…" sx={TX_MULTI}/>
          </FF></Box></Box>
        </DialogContent>
        <DialogActions sx={CRM.dlgActions}>
          <Button onClick={()=>setOpen(false)} sx={CRM.btnS}>Cancel</Button>
          <Button variant="contained" onClick={save} sx={{ ...CRM.btnP, background:BRAND }}>{editId?"Update":"Save Note"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// AUDIT LOG TAB
// ─────────────────────────────────────────────────────────────────────────
function AuditLogTab({ meetingId }) {
  const [list, setList] = useState([]);

  useEffect(() => {
    if (!meetingId) return;
    api.get(`/video-meeting/${meetingId}/audit-log`).then(r => setList(r.data||[])).catch(()=>{});
  }, [meetingId]);

  const ACTION_COLORS = { CREATED:"#059669", UPDATED:"#2563EB", STATUS_CHANGED:"#7C3AED", CANCELLED:"#DC2626", RESCHEDULED:"#D97706", COMPLETED:"#16A34A" };

  return (
    <Box>
      {list.length===0
        ? <Box textAlign="center" py={4}><Typography sx={{ fontSize:12, color:"#94A3B8" }}>No audit history yet.</Typography></Box>
        : list.map(l => (
            <Box key={l.id} display="flex" gap={2} mb={1.5}>
              <Box sx={{ width:8, height:8, borderRadius:"50%", background: ACTION_COLORS[l.action]||"#64748B", mt:"6px", flexShrink:0 }}/>
              <Box flex={1}>
                <Box display="flex" gap={1} alignItems="center">
                  <Chip label={l.action} size="small" sx={{ fontSize:9, height:16, background:"#F1F5F9", color: ACTION_COLORS[l.action]||"#64748B", fontWeight:700 }}/>
                  {l.fieldChanged && <Typography sx={{ fontSize:11, color:"#64748B" }}>· {l.fieldChanged}</Typography>}
                </Box>
                {l.remarks && <Typography sx={{ fontSize:12, color:TC, mt:0.3 }}>{l.remarks}</Typography>}
                {l.oldValue && l.newValue && (
                  <Typography sx={{ fontSize:11, color:"#94A3B8", mt:0.2 }}>
                    <span style={{ textDecoration:"line-through" }}>{l.oldValue}</span> → <strong>{l.newValue}</strong>
                  </Typography>
                )}
                <Typography sx={{ fontSize:10, color:"#94A3B8", mt:0.3 }}>{l.performedByName} · {l.createdAt ? new Date(l.createdAt).toLocaleString() : ""}</Typography>
              </Box>
            </Box>
          ))
      }
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// DETAIL DIALOG
// ─────────────────────────────────────────────────────────────────────────
function MeetingDetailDialog({ meeting, open, onClose, onEdit, show, onMeetingUpdated }) {
  const [tab, setTab]           = useState(0);
  const [creatingLink, setCreatingLink] = useState(false);

  if (!meeting) return null;

  const handleCreateGoogleLink = async () => {
    setCreatingLink(true);
    try {
      const r = await api.post(`/video-meeting/${meeting.id}/create-google-meet`);
      show("Google Meet link created!");
      onMeetingUpdated && onMeetingUpdated(r.data);
    } catch (e) {
      const msg = e?.response?.data?.error || "Failed to create Google Meet";
      show(msg, "error");
    } finally { setCreatingLink(false); }
  };

  const handleCreateJitsiLink = async () => {
    setCreatingLink(true);
    try {
      const r = await api.post(`/video-meeting/${meeting.id}/create-jitsi-meet`);
      show("Jitsi Meet link created!");
      onMeetingUpdated && onMeetingUpdated(r.data);
    } catch (e) {
      const msg = e?.response?.data?.error || "Failed to create Jitsi link";
      show(msg, "error");
    } finally { setCreatingLink(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth sx={CRM.dlg}>
      {/* Header */}
      <Box sx={{ background:BRAND, color:"#fff", px:3, py:2, display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
        <Box>
          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <Typography sx={{ fontSize:11, opacity:0.7, fontWeight:600 }}>{meeting.meetingNumber}</Typography>
            <Chip label={meeting.status} size="small" sx={{ fontSize:9, height:16, background:"rgba(255,255,255,0.2)", color:"#fff", fontWeight:700 }}/>
            {meeting.platform === "Google Meet" && (
              <Chip label="🟢 Google Meet" size="small" sx={{ fontSize:9, height:16, background:"rgba(30,142,62,0.3)", color:"#fff", fontWeight:700 }}/>
            )}
            {meeting.platform === "Jitsi Meet" && (
              <Chip label="🟠 Jitsi Meet" size="small" sx={{ fontSize:9, height:16, background:"rgba(234,88,12,0.3)", color:"#fff", fontWeight:700 }}/>
            )}
          </Box>
          <Typography sx={{ fontSize:16, fontWeight:800, lineHeight:1.3 }}>{meeting.meetingTitle}</Typography>
          <Box display="flex" gap={1.5} mt={0.5} flexWrap="wrap">
            {meeting.meetingType && <Typography sx={{ fontSize:11, opacity:0.75 }}>· {meeting.meetingType}</Typography>}
            {meeting.meetingDate && <Typography sx={{ fontSize:11, opacity:0.75 }}>· {new Date(meeting.meetingDate).toLocaleDateString()}</Typography>}
          </Box>
        </Box>
        <Box display="flex" gap={1}>
          <Tooltip title="Edit"><IconButton sx={{ color:"#fff", opacity:0.8, p:0.75 }} onClick={onEdit}><EditIcon sx={{ fontSize:16 }}/></IconButton></Tooltip>
          <IconButton onClick={onClose} sx={{ color:"#fff", opacity:0.7, p:0.75 }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom:"1px solid #E2E8F0", background:"#fff" }}>
        <Tabs value={tab} onChange={(_,v)=>setTab(v)} sx={{ "& .MuiTab-root":{ fontSize:12, fontWeight:600, textTransform:"none", minWidth:0, px:2, py:1.5 }, "& .MuiTabs-indicator":{ background:BRAND_SOLID } }}>
          <Tab label="Overview"/>
          <Tab label={<Box display="flex" alignItems="center" gap={0.5}><PeopleIcon sx={{ fontSize:13 }}/>Participants</Box>}/>
          <Tab label={<Box display="flex" alignItems="center" gap={0.5}><TaskAltIcon sx={{ fontSize:13 }}/>Actions</Box>}/>
          <Tab label={<Box display="flex" alignItems="center" gap={0.5}><NoteIcon sx={{ fontSize:13 }}/>Notes</Box>}/>
          <Tab label={<Box display="flex" alignItems="center" gap={0.5}><HistoryIcon sx={{ fontSize:13 }}/>Audit</Box>}/>
        </Tabs>
      </Box>

      <DialogContent sx={{ ...CRM.dlgContent, p:0 }}>
        {tab===0 && (
          <Box p={3}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                {meeting.agenda && (
                  <Box mb={2}>
                    <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.5 }}>Agenda</Typography>
                    <Typography sx={{ fontSize:13, color:TC, background:"#F8FAFC", p:1.5, borderRadius:"8px", border:"1px solid #E2E8F0", lineHeight:1.7 }}>{meeting.agenda}</Typography>
                  </Box>
                )}
                {meeting.discussionSummary && (
                  <Box mb={2}>
                    <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.5 }}>Discussion Summary</Typography>
                    <Typography sx={{ fontSize:13, color:TC, background:"#F0FDF4", p:1.5, borderRadius:"8px", border:"1px solid #BBF7D0", lineHeight:1.7 }}>{meeting.discussionSummary}</Typography>
                  </Box>
                )}
                {meeting.nextAction && (
                  <Box mb={2}>
                    <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.5 }}>Next Action</Typography>
                    <Typography sx={{ fontSize:13, color:TC, background:"#FFFBEB", p:1.5, borderRadius:"8px", border:"1px solid #FDE68A", lineHeight:1.7 }}>{meeting.nextAction}</Typography>
                  </Box>
                )}
              </Grid>
              <Grid item xs={12} md={4}>
                {/* Meet link card */}
                <Box mb={2}>
                  <MeetLinkCard meeting={meeting} onCreateGoogleLink={handleCreateGoogleLink} onCreateJitsiLink={handleCreateJitsiLink} creating={creatingLink}/>
                </Box>
                <Paper sx={{ p:2, borderRadius:"10px", border:"1px solid #E2E8F0" }}>
                  {[
                    ["Status",   <StatusChip s={meeting.status}/>],
                    ["Priority", meeting.priority ? <Chip label={meeting.priority} size="small" sx={{ fontSize:10, height:18, ...getPC(meeting.priority) }}/> : "—"],
                    ["Platform", `${PLATFORM_ICONS[meeting.platform]||""} ${meeting.platform||"—"}`],
                    ["Date",     meeting.meetingDate ? new Date(meeting.meetingDate).toLocaleDateString() : "—"],
                    ["Start",    meeting.startTime ? new Date(meeting.startTime).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : "—"],
                    ["Duration", meeting.plannedDurationMinutes ? `${meeting.plannedDurationMinutes} min` : "—"],
                    ["Outcome",  meeting.outcome||"—"],
                    ["Result",   meeting.meetingResult||"—"],
                  ].map(([lbl,val])=>(
                    <Box key={lbl} display="flex" justifyContent="space-between" alignItems="center" py={0.7} sx={{ borderBottom:"1px solid #F1F5F9", "&:last-child":{ borderBottom:"none" } }}>
                      <Typography sx={{ fontSize:11, color:"#64748B", fontWeight:600 }}>{lbl}</Typography>
                      {typeof val === "string" || typeof val === "number"
                        ? <Typography sx={{ fontSize:12, color:TC, fontWeight:500 }}>{val}</Typography>
                        : val}
                    </Box>
                  ))}
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )}
        {tab===1 && <Box p={3}><ParticipantsTab meetingId={meeting.id} show={show}/></Box>}
        {tab===2 && <Box p={3}><ActionsTab meetingId={meeting.id} show={show}/></Box>}
        {tab===3 && <Box p={3}><NotesTab meetingId={meeting.id} show={show}/></Box>}
        {tab===4 && <Box p={3}><AuditLogTab meetingId={meeting.id}/></Box>}
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// RESCHEDULE DIALOG
// ─────────────────────────────────────────────────────────────────────────
function RescheduleDialog({ meetingId, open, onClose, onDone, show }) {
  const [form, setForm] = useState({ newDate:"", newStartTime:"", newEndTime:"", reason:"" });
  const hc = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const save = async () => {
    if (!form.newDate) { show("New date required","error"); return; }
    try {
      await api.post(`/video-meeting/${meetingId}/reschedule`, {
        newDate: form.newDate,
        newStartTime: form.newStartTime ? `${form.newDate}T${form.newStartTime}:00` : null,
        newEndTime:   form.newEndTime   ? `${form.newDate}T${form.newEndTime}:00`   : null,
        reason: form.reason,
      });
      show("Meeting rescheduled — Google Calendar updated"); onClose(); onDone();
    } catch { show("Error rescheduling","error"); }
  };

  const TF = (name, ph, type="text") => <TextField name={name} value={form[name]||""} onChange={hc} fullWidth placeholder={ph} type={type} sx={TX}/>;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx:{ borderRadius:"14px", overflow:"hidden" } }}>
      <Box sx={{ background:"linear-gradient(135deg,#7C3AED,#9333EA)", color:"#fff", px:3, py:1.8, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <Box display="flex" alignItems="center" gap={1}>
          <EventRepeatIcon sx={{ fontSize:16 }}/>
          <Typography sx={{ fontWeight:700, fontSize:14 }}>Reschedule Meeting</Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color:"#fff", opacity:0.7, p:0.5 }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
      </Box>
      <DialogContent sx={{ background:"#F8FAFC", px:3, py:2.5 }}>
        <Box sx={ROW}><Box sx={{ width:"100%" }}><FF label="New Date" req>{TF("newDate","","date")}</FF></Box></Box>
        <Box sx={ROW}><Box sx={COL}><FF label="Start Time">{TF("newStartTime","","time")}</FF></Box><Box sx={COL}><FF label="End Time">{TF("newEndTime","","time")}</FF></Box></Box>
        <Box sx={{ ...ROW, mb:0 }}><Box sx={{ width:"100%" }}><FF label="Reason">
          <TextField name="reason" value={form.reason||""} onChange={hc} multiline rows={2} fullWidth placeholder="Reason…" sx={TX_MULTI}/>
        </FF></Box></Box>
      </DialogContent>
      <DialogActions sx={CRM.dlgActions}>
        <Button onClick={onClose} sx={CRM.btnS}>Cancel</Button>
        <Button variant="contained" onClick={save} sx={{ ...CRM.btnP, background:"linear-gradient(135deg,#7C3AED,#9333EA)" }}>Reschedule</Button>
      </DialogActions>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// STATUS DIALOG
// ─────────────────────────────────────────────────────────────────────────
function StatusDialog({ meetingId, currentStatus, open, onClose, onDone, show }) {
  const [status, setStatus]   = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => { if (open) { setStatus(currentStatus||""); setRemarks(""); } }, [open, currentStatus]);

  const save = async () => {
    try {
      await api.patch(`/video-meeting/${meetingId}/status`, { status, remarks });
      show(`Status updated to ${status}`); onClose(); onDone();
    } catch { show("Error updating status","error"); }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx:{ borderRadius:"14px", overflow:"hidden" } }}>
      <Box sx={{ background:BRAND, color:"#fff", px:3, py:1.8, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <Typography sx={{ fontWeight:700, fontSize:14 }}>Update Status</Typography>
        <IconButton onClick={onClose} sx={{ color:"#fff", opacity:0.7, p:0.5 }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
      </Box>
      <DialogContent sx={{ background:"#F8FAFC", px:3, py:2.5 }}>
        <Box mb={2}><FF label="New Status">
          <FormControl sx={FC_WRAP}>
            <Select value={status} onChange={e=>setStatus(e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
              {STATUSES.map(s=><MenuItem key={s} value={s}><Box display="flex" alignItems="center" gap={1}><Box sx={{ width:8, height:8, borderRadius:"50%", background:getSC(s).c }}/>{s}</Box></MenuItem>)}
            </Select>
          </FormControl>
        </FF></Box>
        <FF label="Remarks (optional)">
          <TextField value={remarks} onChange={e=>setRemarks(e.target.value)} multiline rows={2} fullWidth placeholder="e.g. Cancellation reason…" sx={TX_MULTI}/>
        </FF>
      </DialogContent>
      <DialogActions sx={CRM.dlgActions}>
        <Button onClick={onClose} sx={CRM.btnS}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={!status} sx={{ ...CRM.btnP, background:BRAND }}>Update</Button>
      </DialogActions>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// MEETING FORM DIALOG
// ─────────────────────────────────────────────────────────────────────────
function MeetingFormDialog({ open, onClose, editData, onSaved, show, googleConnected }) {
  const [form, setForm]       = useState(emptyMeeting());
  const [section, setSection] = useState(0);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    if (open) setForm(editData ? { ...emptyMeeting(), ...editData } : emptyMeeting());
    setSection(0);
  }, [open, editData]);

  const hc  = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k,v) => setForm(p => ({ ...p, [k]: v }));
  const isEdit = !!editData?.id;

  const validate = () => {
    if (!form.meetingTitle?.trim())            { show("Meeting title is required","error"); return false; }
    if (!form.meetingType?.trim())             { show("Meeting type is required","error"); return false; }
    if (!form.platform?.trim())                { show("Platform is required","error"); return false; }
    if (!form.agenda?.trim())                  { show("Agenda is required","error"); return false; }
    if (!form.primaryParticipantName?.trim())  { show("Primary participant name required","error"); return false; }
    if (!form.primaryParticipantEmail?.trim()) { show("Primary participant email required","error"); return false; }
    return true;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      isEdit
        ? await api.put(`/video-meeting/${form.id}`, form)
        : await api.post("/video-meeting", form);
      const action = isEdit ? "Meeting updated" : "Meeting scheduled";
      const extra  = (!isEdit && form.platform === "Google Meet" && form.autoCreateMeeting && googleConnected)
        ? " — Google Meet link created automatically"
        : (!isEdit && form.platform === "Jitsi Meet" && form.autoCreateMeeting)
        ? " — Jitsi Meet link created automatically"
        : "";
      show(action + extra);
      onClose(); onSaved();
    } catch { show("Error saving meeting","error"); }
    finally { setSaving(false); }
  };

  const TF  = (name, ph, type="text") => <TextField name={name} value={form[name]||""} onChange={hc} fullWidth placeholder={ph} type={type} InputLabelProps={type==="date"||type==="datetime-local"?{shrink:true}:undefined} sx={TX}/>;
  const SEL = (key, opts, ph) => (
    <FormControl sx={FC_WRAP}><Select value={form[key]||""} onChange={e=>csl(key,e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
      <MenuItem value=""><Typography sx={{ color:PLC, fontSize:FS }}>{ph}</Typography></MenuItem>
      {opts.map(o=><MenuItem key={o} value={o}>{o}</MenuItem>)}
    </Select></FormControl>
  );

  const SECTIONS = ["Basic Info","Date & Time","CRM Links","Platform","Agenda","Outcome"];

  const isGoogleMeet = form.platform === "Google Meet";
  const isJitsiMeet  = form.platform === "Jitsi Meet";

  if (!open) return null;

  return (
    <div className="vm-form-page">

      {/* Top bar */}
      <div className="vm-form-topbar">
        <div className="vm-form-topbar-left">
          <div className="vm-form-topbar-icon">🎬</div>
          <div>
            <div className="vm-form-topbar-title">{isEdit ? "Edit Meeting" : "Schedule New Meeting"}</div>
            <div className="vm-form-topbar-sub">{isEdit ? "Update meeting details" : "Fill in the details to schedule"}</div>
          </div>
        </div>
        <div className="vm-form-topbar-right">
          <button className="vm-form-cancel-btn" onClick={onClose}>Cancel</button>
          <button className="vm-form-save-btn" onClick={save} disabled={saving}>
            {saving ? <><span className="vm-btn-spinner"/>{isEdit ? "Updating…" : "Scheduling…"}</> : isEdit ? "Update Meeting" : "Schedule Meeting"}
          </button>
        </div>
      </div>

      <div className="vm-form-card">

        {/* Platform banner */}
        {!isEdit && isJitsiMeet && (
          <div className="vm-form-banner-inner vm-form-banner-ok" style={{ background:"#FFF7ED", borderColor:"#FED7AA", color:"#9A3412" }}>
            🟠 <strong>Jitsi Meet selected</strong> — A free instant video meeting link will be auto-created when you save. No participant login required.
          </div>
        )}
        {!isEdit && isGoogleMeet && (
          <div className={`vm-form-banner-inner ${googleConnected?"vm-form-banner-ok":"vm-form-banner-warn"}`}>
              {googleConnected ? <>🟢 A real Google Meet link will be auto-created when you save this meeting</>
                               : <>⚠️ Google not connected — meeting will be saved without a Meet link. You can add a Jitsi or Google link later.</>}
          </div>
        )}

        {/* Section Tabs */}
        <div className="vm-form-tabs">
          {SECTIONS.map((s,i) => (
            <button key={s} className={`vm-form-tab ${section===i?"active":""}`} onClick={()=>setSection(i)}>{s}</button>
          ))}
        </div>

        {/* Body */}
        <div className="vm-form-body">

          {/* SECTION 0: Basic Info */}
          {section===0 && (
            <div>
              <div className="vm-form-sec-title">Meeting Information</div>
              <div className="vm-form-divider"/>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Meeting Title <span className="req">*</span></label>{TF("meetingTitle","e.g. Q3 Sales Discovery Call")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Meeting Type <span className="req">*</span></label>{SEL("meetingType",MEETING_TYPES,"Select type")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Category</label>{SEL("meetingCategory",MEETING_CATEGORIES,"Select category")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Priority</label>{SEL("priority",PRIORITIES,"Select priority")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Status</label>{SEL("status",STATUSES,"Select status")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Source</label>{SEL("source",["Manual","Workflow","API","Calendar Sync","Portal"],"Select source")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Purpose</label>
                  <TextField name="purpose" value={form.purpose||""} onChange={hc} multiline rows={2} fullWidth placeholder="Purpose of the meeting…" sx={TX_MULTI}/>
                </div>
                <div className="vm-form-group"><label className="vm-form-label">Description</label>
                  <TextField name="description" value={form.description||""} onChange={hc} multiline rows={2} fullWidth placeholder="Additional description…" sx={TX_MULTI}/>
                </div>
              </div>
              <div className="vm-form-sec-title" style={{marginTop:8}}>Primary Participant</div>
              <div className="vm-form-divider"/>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Name <span className="req">*</span></label>{TF("primaryParticipantName","Full name")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Email <span className="req">*</span></label>{TF("primaryParticipantEmail","email@domain.com")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Phone</label>{TF("participantPhone","+91...")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Organizer Email</label>{TF("organizerEmail","organizer@company.com")}</div>
              </div>
            </div>
          )}

          {/* SECTION 1: Date & Time */}
          {section===1 && (
            <div>
              <div className="vm-form-sec-title">Date & Time</div>
              <div className="vm-form-divider"/>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Meeting Date</label>{TF("meetingDate","","date")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Timezone</label>{TF("timeZone","e.g. Asia/Kolkata")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Start Time</label>{TF("startTime","","datetime-local")}</div>
                <div className="vm-form-group"><label className="vm-form-label">End Time</label>{TF("endTime","","datetime-local")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Planned Duration (min)</label>{TF("plannedDurationMinutes","60")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Reminder (min before)</label>{TF("reminderMinutes","30")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Follow-up Due Date</label>{TF("followUpDueDate","","date")}</div>
                <div/>
              </div>
              {isEdit && (
                <>
                  <div className="vm-form-sec-title vm-form-sec-green">Actual Times (post-meeting)</div>
                  <div className="vm-form-divider"/>
                  <div className="vm-form-row">
                    <div className="vm-form-group"><label className="vm-form-label">Actual Start</label>{TF("actualStartTime","","datetime-local")}</div>
                    <div className="vm-form-group"><label className="vm-form-label">Actual End</label>{TF("actualEndTime","","datetime-local")}</div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* SECTION 2: CRM Links */}
          {section===2 && (
            <div>
              <div className="vm-form-sec-title">CRM Linkage</div>
              <div className="vm-form-divider"/>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Lead ID</label>{TF("leadId","Lead ID")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Contact ID</label>{TF("contactId","Contact ID")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Account ID</label>{TF("accountIdRef","Account ID")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Deal ID</label>{TF("dealId","Deal ID")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Ticket ID</label>{TF("ticketId","Ticket ID")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Team / Dept</label>{TF("teamDepartment","e.g. Sales")}</div>
              </div>
            </div>
          )}

          {/* SECTION 3: Platform */}
          {section===3 && (
            <div>
              <div className="vm-form-sec-title">Platform & Meeting Link</div>
              <div className="vm-form-divider"/>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Platform <span className="req">*</span></label>{SEL("platform",PLATFORMS,"Select platform")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Platform Meeting ID</label>{TF("platformMeetingId","Auto-filled for Google Meet")}</div>
              </div>

              {isGoogleMeet && !isEdit && (
                <div className={`vm-form-autocreate ${googleConnected?"connected":"disconnected"}`}>
                  <div className="vm-form-check" onClick={()=>csl("autoCreateMeeting",!form.autoCreateMeeting)}>
                    <div className={`vm-form-check-box ${form.autoCreateMeeting?"checked":""}`}>
                      {form.autoCreateMeeting && <span style={{fontSize:10,color:"#fff",lineHeight:1}}>✓</span>}
                    </div>
                    <div>
                      <div style={{fontFamily:"DM Sans,sans-serif",fontSize:12,fontWeight:700,color:googleConnected?"#065F46":"#1E293B"}}>
                        Auto-create Google Meet link on save
                      </div>
                      <div style={{fontFamily:"DM Sans,sans-serif",fontSize:11,color:"#64748B",marginTop:2}}>
                        {googleConnected ? "A real Meet link will be generated via Google Calendar API" : "Connect Google first to enable auto-creation"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isJitsiMeet && !isEdit && (
                <div className="vm-form-autocreate connected" style={{ background:"#FFF7ED", borderColor:"#FED7AA" }}>
                  <div className="vm-form-check" onClick={()=>csl("autoCreateMeeting",!form.autoCreateMeeting)}>
                    <div className={`vm-form-check-box ${form.autoCreateMeeting?"checked":""}`} style={form.autoCreateMeeting?{background:"#EA580C",borderColor:"#EA580C"}:{}}>
                      {form.autoCreateMeeting && <span style={{fontSize:10,color:"#fff",lineHeight:1}}>✓</span>}
                    </div>
                    <div>
                      <div style={{fontFamily:"DM Sans,sans-serif",fontSize:12,fontWeight:700,color:"#9A3412"}}>
                        🟠 Auto-create Jitsi Meet link on save (Free — No account needed)
                      </div>
                      <div style={{fontFamily:"DM Sans,sans-serif",fontSize:11,color:"#64748B",marginTop:2}}>
                        A unique meet.jit.si room will be instantly created. Participants join directly with no login.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Meeting Link (Participant)</label>{TF("meetingLink","Auto-generated for Google Meet or paste manually")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Host Link</label>{TF("hostLink","https://...")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Passcode</label>{TF("passcode","Passcode")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Dial-in Number</label>{TF("dialInNumber","+1 xxx-xxx-xxxx")}</div>
              </div>
              <div className="vm-form-check-row">
                {[["recordingEnabled","Enable Recording"],["waitingRoomEnabled","Waiting Room"]].map(([k,lbl])=>(
                  <div key={k} className="vm-form-check" onClick={()=>csl(k,!form[k])}>
                    <div className={`vm-form-check-box ${form[k]?"checked":""}`}>
                      {form[k] && <span style={{fontSize:10,color:"#fff",lineHeight:1}}>✓</span>}
                    </div>
                    <span className="vm-form-check-lbl">{lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: Agenda */}
          {section===4 && (
            <div>
              <div className="vm-form-sec-title">Agenda & Discussion</div>
              <div className="vm-form-divider"/>
              <div className="vm-form-row-1">
                <div className="vm-form-group"><label className="vm-form-label">Agenda <span className="req">*</span></label>
                  <TextField name="agenda" value={form.agenda||""} onChange={hc} multiline rows={3} fullWidth placeholder="Meeting agenda items…" sx={TX_MULTI}/>
                </div>
              </div>
              <div className="vm-form-row-1">
                <div className="vm-form-group"><label className="vm-form-label">Pre-meeting Notes</label>
                  <TextField name="preMeetingNotes" value={form.preMeetingNotes||""} onChange={hc} multiline rows={2} fullWidth placeholder="Notes before the meeting…" sx={TX_MULTI}/>
                </div>
              </div>
              {isEdit && (
                <>
                  <div className="vm-form-sec-title vm-form-sec-green" style={{marginTop:8}}>Post-meeting</div>
                  <div className="vm-form-divider"/>
                  <div className="vm-form-row-1">
                    <div className="vm-form-group"><label className="vm-form-label">Discussion Summary</label>
                      <TextField name="discussionSummary" value={form.discussionSummary||""} onChange={hc} multiline rows={3} fullWidth placeholder="Summary of discussion…" sx={TX_MULTI}/>
                    </div>
                  </div>
                  <div className="vm-form-row-1">
                    <div className="vm-form-group"><label className="vm-form-label">Next Action</label>
                      <TextField name="nextAction" value={form.nextAction||""} onChange={hc} multiline rows={2} fullWidth placeholder="What happens next…" sx={TX_MULTI}/>
                    </div>
                  </div>
                  <div className="vm-form-row">
                    <div className="vm-form-group"><label className="vm-form-label">Next Meeting Date</label>{TF("nextMeetingDate","","date")}</div>
                    <div className="vm-form-group"><label className="vm-form-label">Recording URL</label>{TF("recordingUrl","https://...")}</div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* SECTION 5: Outcome */}
          {section===5 && (
            <div>
              <div className="vm-form-sec-title">Outcome & Result</div>
              <div className="vm-form-divider"/>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Outcome</label>{SEL("outcome",OUTCOMES,"Select outcome")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Meeting Result</label>{SEL("meetingResult",MEETING_RESULTS,"Select result")}</div>
              </div>
              <div className="vm-form-row">
                <div className="vm-form-group"><label className="vm-form-label">Attendance Status</label>{SEL("attendanceStatus",["Attended","Partial","No Show","Cancelled"],"Select")}</div>
                <div className="vm-form-group"><label className="vm-form-label">Rating (1-5)</label>{TF("meetingRating","e.g. 4")}</div>
              </div>
              <div className="vm-form-row-1" style={{marginTop:8}}>
                <div className="vm-form-group"><label className="vm-form-label">Closure Reason</label>
                  <TextField name="closureReason" value={form.closureReason||""} onChange={hc} multiline rows={2} fullWidth placeholder="Reason for closure or loss…" sx={TX_MULTI}/>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="vm-form-footer">
          <div className="vm-form-footer-left">
            {section > 0 && <button className="vm-footer-btn-back" onClick={()=>setSection(s=>s-1)}>← Back</button>}
          </div>
          <div className="vm-form-footer-right">
            <button className="vm-footer-btn-cancel" onClick={onClose}>Cancel</button>
            {section < SECTIONS.length-1
              ? <button className="vm-footer-btn-next" onClick={()=>setSection(s=>s+1)}>Next →</button>
              : <button className="vm-footer-btn-save" onClick={save} disabled={saving}>
                  {saving ? <><span className="vm-btn-spinner"/>{isEdit?"Updating…":"Creating Meet…"}</> : isEdit ? "Update Meeting" : "Schedule Meeting"}
                </button>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// EMAIL MEETING DIALOG
// ─────────────────────────────────────────────────────────────────────────
function EmailMeetingDialog({ meeting, open, onClose, show }) {
  const [form, setForm] = useState({ to:"", subject:"", body:"", emailType:"invite" });
  const [sending,     setSending]     = useState(false);
  const [attachments, setAttachments] = useState([]);   // [{file, name, size, id}]
  const fileInputRef = useRef(null);

  const EMAIL_TYPES = [
    { key:"invite",   label:"📅 Meeting Invitation",       desc:"Invite participants to join the meeting" },
    { key:"reminder", label:"🔔 Meeting Reminder",         desc:"Remind participants about upcoming meeting" },
    { key:"won",      label:"🏆 Deal Won — Thank You",     desc:"Celebratory email when deal is won" },
    { key:"followup", label:"📋 Follow-up / Next Steps",   desc:"Post-meeting follow-up with action items" },
    { key:"cancel",   label:"❌ Meeting Cancellation",     desc:"Notify participants of cancellation" },
    { key:"custom",   label:"✍️ Custom Message",           desc:"Write a custom email" },
  ];

  const buildBody = (type) => {
    const t  = meeting?.meetingTitle || "our meeting";
    const dt = meeting?.meetingDate  ? new Date(meeting.meetingDate).toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}) : "the scheduled date";
    const tm = meeting?.startTime   ? new Date(meeting.startTime).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : "";
    const link = meeting?.meetingLink || "";
    const pf   = meeting?.platform  || "Video";
    if (type==="invite")   return `Dear Participant,\n\nYou are cordially invited to "${t}".\n\n📅 Date: ${dt}${tm?"\n⏰ Time: "+tm:""}\n💻 Platform: ${pf}${link?"\n🔗 Join Link: "+link:""}\n\nPlease confirm your attendance. Looking forward to connecting with you.\n\nBest regards`;
    if (type==="reminder") return `Dear Participant,\n\nThis is a friendly reminder about "${t}" scheduled for ${dt}${tm?" at "+tm:""}.\n${link?"\n🔗 Join Link: "+link:""}\n\nPlease be ready a few minutes before the meeting.\n\nBest regards`;
    if (type==="won")      return `Dear Team,\n\nWe are thrilled to announce that the deal discussed in "${t}" has been WON! 🎉🏆\n\nThank you for your outstanding efforts and collaboration. This is a significant milestone for us.\n\nLet's keep up the great work!\n\nBest regards`;
    if (type==="followup") return `Dear Participant,\n\nThank you for attending "${t}" on ${dt}.\n\nHere are the key takeaways and next steps:\n\n• [Action Item 1]\n• [Action Item 2]\n• [Next Meeting: TBD]\n\nPlease feel free to reach out if you have any questions.\n\nBest regards`;
    if (type==="cancel")   return `Dear Participant,\n\nWe regret to inform you that "${t}" scheduled for ${dt} has been cancelled.\n\nWe apologize for any inconvenience caused. We will reach out to reschedule at the earliest.\n\nBest regards`;
    return "";
  };

  const buildSubject = (type) => {
    const t = meeting?.meetingTitle || "Meeting";
    const dt = meeting?.meetingDate ? new Date(meeting.meetingDate).toLocaleDateString() : "";
    if (type==="invite")   return `Meeting Invitation: ${t}${dt?" — "+dt:""}`;
    if (type==="reminder") return `Reminder: ${t}${dt?" on "+dt:""}`;
    if (type==="won")      return `🏆 Deal Won! — ${t}`;
    if (type==="followup") return `Follow-up: ${t}`;
    if (type==="cancel")   return `Cancellation Notice: ${t}`;
    return `Regarding: ${t}`;
  };

  useEffect(() => {
    if (open && meeting) {
      const type = form.emailType || "invite";
      setForm({ to: meeting.primaryParticipantEmail||"", subject: buildSubject(type), body: buildBody(type), emailType: type });
      setAttachments([]);
    }
  }, [open, meeting]);

  // ── Attachment handlers ──────────────────────────────────────────────
  const onFileChange = (e) => {
    const files = Array.from(e.target.files);
    const MAX_MB = 10;
    const valid = files.filter(f => {
      if (f.size > MAX_MB * 1024 * 1024) { show(`"${f.name}" exceeds ${MAX_MB}MB limit`, "warning"); return false; }
      return true;
    });
    setAttachments(prev => [
      ...prev,
      ...valid.map(f => ({ file:f, name:f.name, size:f.size, id: Date.now() + Math.random() }))
    ]);
    e.target.value = "";   // reset so same file can be added again
  };

  const removeAttachment = (id) => setAttachments(prev => prev.filter(a => a.id !== id));

  const fmtSize = (bytes) => bytes < 1024*1024
    ? `${(bytes/1024).toFixed(0)} KB`
    : `${(bytes/(1024*1024)).toFixed(1)} MB`;

  const fileIcon = (name) => {
    const ext = name.split(".").pop().toLowerCase();
    if (["pdf"].includes(ext))              return "📄";
    if (["doc","docx"].includes(ext))       return "📝";
    if (["xls","xlsx","csv"].includes(ext)) return "📊";
    if (["png","jpg","jpeg","gif","webp"].includes(ext)) return "🖼️";
    if (["zip","rar","7z"].includes(ext))   return "🗜️";
    if (["ppt","pptx"].includes(ext))       return "📑";
    return "📎";
  };

  const changeType = (type) => {
    setForm(p => ({ ...p, emailType: type, subject: buildSubject(type), body: buildBody(type) }));
  };

  const send = async () => {
    if (!form.to.trim())      { show("Recipient email required","error"); return; }
    if (!form.subject.trim()) { show("Subject required","error"); return; }
    setSending(true);
    try {
      const fd = new FormData();
      fd.append("to",        form.to);
      fd.append("subject",   form.subject);
      fd.append("body",      form.body);
      fd.append("emailType", form.emailType);
      attachments.forEach(a => fd.append("attachments", a.file));

      await api.post(`/video-meeting/${meeting.id}/send-email`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      show(`Email sent successfully! ✉️${attachments.length ? ` (${attachments.length} attachment${attachments.length>1?"s":""})` : ""}`);
      onClose();
    } catch(e) {
      // Fallback: mailto (attachments won't work via mailto — notify user)
      const mailto = `mailto:${encodeURIComponent(form.to)}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.body)}`;
      window.open(mailto, "_blank");
      show(attachments.length
        ? "Opened in email client — please attach files manually (API unavailable)"
        : "Opened in email client (API not available)", "info");
      onClose();
    } finally { setSending(false); }
  };

  if (!meeting) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx:{ borderRadius:"16px", overflow:"hidden" } }}>
      <Box sx={{ background:BRAND, color:"#fff", px:3, py:2, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <EmailIcon sx={{ fontSize:20 }}/>
          <Box>
            <Typography sx={{ fontWeight:800, fontSize:15 }}>Send Email</Typography>
            <Typography sx={{ fontSize:11, opacity:0.7 }}>{meeting.meetingTitle}</Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color:"#fff", opacity:0.7 }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
      </Box>

      <DialogContent sx={{ background:"#F8FAFC", p:3 }}>
        {/* Email type selector */}
        <Box sx={{ mb:2.5 }}>
          <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:1 }}>Email Type</Typography>
          <Box sx={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:1 }}>
            {EMAIL_TYPES.map(et => (
              <Box key={et.key} onClick={() => changeType(et.key)}
                sx={{ p:1.2, borderRadius:"10px", cursor:"pointer", border:`1.5px solid ${form.emailType===et.key?"#3B82F6":"#E2E8F0"}`,
                  background:form.emailType===et.key?"#EFF6FF":"#fff", transition:"all .15s",
                  "&:hover":{ borderColor:"#93C5FD", background:"#F0F7FF" } }}>
                <Typography sx={{ fontSize:11, fontWeight:700, color:form.emailType===et.key?"#1E40AF":"#0F172A" }}>{et.label}</Typography>
                <Typography sx={{ fontSize:10, color:"#94A3B8", mt:0.2 }}>{et.desc}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* To field */}
        <Box sx={{ mb:2 }}>
          <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>To <span style={{color:"#EF4444"}}>*</span></Typography>
          <TextField value={form.to} onChange={e=>setForm(p=>({...p,to:e.target.value}))} fullWidth placeholder="recipient@email.com" sx={TX}/>
        </Box>
        {/* Subject */}
        <Box sx={{ mb:2 }}>
          <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>Subject <span style={{color:"#EF4444"}}>*</span></Typography>
          <TextField value={form.subject} onChange={e=>setForm(p=>({...p,subject:e.target.value}))} fullWidth placeholder="Email subject" sx={TX}/>
        </Box>
        {/* Body */}
        <Box sx={{ mb:1.5 }}>
          <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>Message</Typography>
          <TextField value={form.body} onChange={e=>setForm(p=>({...p,body:e.target.value}))} fullWidth multiline rows={7} placeholder="Email body…"
            sx={{ ...TX_MULTI, "& .MuiOutlinedInput-root":{ ...TX_MULTI["& .MuiOutlinedInput-root"], fontFamily:"monospace", fontSize:12 } }}/>
        </Box>

        {/* ── Attachments ── */}
        <Box sx={{ mb:1.5 }}>
          <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", mb:0.8 }}>
            <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em" }}>
              📎 Attachments {attachments.length > 0 && <span style={{ color:"#3B82F6" }}>({attachments.length})</span>}
            </Typography>
            <Button size="small" onClick={() => fileInputRef.current?.click()}
              sx={{ textTransform:"none", fontSize:11, fontWeight:700, color:"#3B82F6", borderRadius:"7px",
                border:"1.5px dashed #93C5FD", px:1.5, py:0.4, background:"#F0F7FF",
                "&:hover":{ background:"#DBEAFE", borderColor:"#3B82F6" } }}>
              + Add File
            </Button>
            <input ref={fileInputRef} type="file" multiple hidden onChange={onFileChange}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp,.zip,.txt"/>
          </Box>

          {/* Drop zone — shown when no files */}
          {attachments.length === 0 && (
            <Box onClick={() => fileInputRef.current?.click()}
              sx={{ border:"2px dashed #CBD5E1", borderRadius:"10px", py:2.5, textAlign:"center", cursor:"pointer",
                background:"#F8FAFC", transition:"all .15s",
                "&:hover":{ borderColor:"#93C5FD", background:"#EFF6FF" } }}>
              <Typography sx={{ fontSize:13, color:"#94A3B8" }}>📎</Typography>
              <Typography sx={{ fontSize:12, color:"#94A3B8", mt:0.4 }}>Click to attach files</Typography>
              <Typography sx={{ fontSize:10.5, color:"#CBD5E1", mt:0.2 }}>PDF, Word, Excel, Images, ZIP — max 10 MB each</Typography>
            </Box>
          )}

          {/* File list */}
          {attachments.length > 0 && (
            <Box sx={{ display:"flex", flexDirection:"column", gap:0.8 }}>
              {attachments.map(a => (
                <Box key={a.id} sx={{ display:"flex", alignItems:"center", gap:1.2, p:"8px 12px",
                  borderRadius:"9px", background:"#fff", border:"1.5px solid #E2E8F0",
                  "&:hover":{ borderColor:"#93C5FD", background:"#F0F7FF" } }}>
                  <Typography sx={{ fontSize:18, lineHeight:1 }}>{fileIcon(a.name)}</Typography>
                  <Box flex={1} minWidth={0}>
                    <Typography sx={{ fontSize:12, fontWeight:600, color:"#1E293B", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{a.name}</Typography>
                    <Typography sx={{ fontSize:10.5, color:"#94A3B8" }}>{fmtSize(a.size)}</Typography>
                  </Box>
                  <Tooltip title="Remove">
                    <IconButton size="small" onClick={() => removeAttachment(a.id)}
                      sx={{ color:"#EF4444", p:0.5, borderRadius:"6px", "&:hover":{ background:"#FEE2E2" } }}>
                      <CloseIcon sx={{ fontSize:14 }}/>
                    </IconButton>
                  </Tooltip>
                </Box>
              ))}
              {/* Add more button when files exist */}
              <Button size="small" onClick={() => fileInputRef.current?.click()}
                sx={{ textTransform:"none", fontSize:11, color:"#64748B", alignSelf:"flex-start",
                  borderRadius:"7px", border:"1px dashed #CBD5E1", px:1.5, py:0.3,
                  "&:hover":{ background:"#F1F5F9" } }}>
                + Add more
              </Button>
            </Box>
          )}
        </Box>

        {meeting.meetingLink && (
          <Box sx={{ p:1.5, borderRadius:"8px", background:"#ECFDF5", border:"1px solid #A7F3D0", display:"flex", alignItems:"center", gap:1 }}>
            <Typography sx={{ fontSize:12, color:"#065F46", flex:1 }}>🔗 Meeting link will be included: <strong style={{wordBreak:"break-all"}}>{meeting.meetingLink}</strong></Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px:3, pb:2.5, pt:0, gap:1, justifyContent:"flex-end" }}>
        <Button onClick={onClose} sx={{ textTransform:"none", borderRadius:"9px", border:"1.5px solid #CBD5E1", color:"#475569", px:3 }}>Cancel</Button>
        <Button onClick={send} disabled={sending} variant="contained"
          startIcon={sending ? <CircularProgress size={14} color="inherit"/> : <EmailIcon sx={{ fontSize:15 }}/>}
          sx={{ textTransform:"none", borderRadius:"9px", background:BRAND, fontWeight:700, px:3 }}>
          {sending ? "Sending…" : `Send Email${attachments.length ? ` (+${attachments.length} file${attachments.length>1?"s":""})` : ""}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────
export default function VideoMeeting() {
  const [data,           setData]           = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [view,           setView]           = useState("list");
  const [search,         setSearch]         = useState("");
  const [filterStatus,   setFilterStatus]   = useState("");
  const [filterType,     setFilterType]     = useState("");
  const [filterPlat,     setFilterPlat]     = useState("");
  const [showFilters,    setShowFilters]    = useState(false);
  const [notify,         setNotify]         = useState({ open:false, msg:"", type:"success" });
  const [googleConnected,setGoogleConnected]= useState(false);

  // Dialogs
  const [formOpen,      setFormOpen]      = useState(false);
  const [editData,      setEditData]      = useState(null);
  const [detailOpen,    setDetailOpen]    = useState(false);
  const [detailMeeting, setDetailMeeting] = useState(null);
  const [statusOpen,    setStatusOpen]    = useState(false);
  const [statusTarget,  setStatusTarget]  = useState(null);
  const [reschedOpen,   setReschedOpen]   = useState(false);
  const [reschedId,     setReschedId]     = useState(null);
  const [creatingLinkId,setCreatingLinkId]= useState(null);
  const [emailOpen,     setEmailOpen]     = useState(false);
  const [emailMeeting,  setEmailMeeting]  = useState(null);

  const show = (msg, type="success") => setNotify({ open:true, msg, type });

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await api.get("/video-meeting"); setData(r.data||[]); }
    catch { setData([]); }
    finally { setLoading(false); }
  }, []);

  const refreshGoogleStatus = useCallback(async () => {
    try {
      const r = await api.get("/video-meeting/google/status");
      setGoogleConnected(!!r.data?.connected);
    } catch { setGoogleConnected(false); }
  }, []);

  useEffect(() => { load(); refreshGoogleStatus(); }, [load, refreshGoogleStatus]);

  const del = async id => {
    try { await api.delete(`/video-meeting/${id}`); show("Meeting cancelled","warning"); load(); }
    catch { show("Error","error"); }
  };

  const handleCreateMeetLinkInline = async (m, type="google") => {
    setCreatingLinkId(m.id);
    try {
      const endpoint = type === "jitsi"
        ? `/video-meeting/${m.id}/create-jitsi-meet`
        : `/video-meeting/${m.id}/create-google-meet`;
      const r = await api.post(endpoint);
      show(type === "jitsi" ? "Jitsi Meet link created!" : "Google Meet link created!");
      setData(prev => prev.map(x => x.id === m.id ? r.data : x));
    } catch (e) {
      const msg = e?.response?.data?.error || "Failed to create meeting link";
      show(msg, "error");
    } finally { setCreatingLinkId(null); }
  };

  const filtered = data.filter(m => {
    const q = search.toLowerCase();
    const matchQ = !search || (m.meetingTitle||"").toLowerCase().includes(q) || (m.primaryParticipantName||"").toLowerCase().includes(q) || (m.meetingNumber||"").toLowerCase().includes(q);
    const matchS  = !filterStatus || m.status === filterStatus;
    const matchT  = !filterType   || m.meetingType === filterType;
    const matchP  = !filterPlat   || m.platform === filterPlat;
    return matchQ && matchS && matchT && matchP;
  });

  const counts = {
    total:      data.length,
    scheduled:  data.filter(m=>["Scheduled","Confirmed","Invitation Sent"].includes(m.status)).length,
    completed:  data.filter(m=>m.status==="Completed").length,
    pending:    data.filter(m=>m.status==="Follow-up Pending").length,
    inProgress: data.filter(m=>m.status==="In Progress").length,
  };

  return (
    <div className="vm-app">
      <style>{VM_CSS}</style>

      {/* ── Inline Form (replaces page content when open) ── */}
      {formOpen ? (
        <MeetingFormDialog
          open={formOpen} onClose={()=>setFormOpen(false)}
          editData={editData} onSaved={load} show={show} googleConnected={googleConnected}/>
      ) : (
      <>
      {/* ── Page Header (FIRST) ── */}
      <div className="vm-header">
        <div className="vm-hdr-left">
          <div className="vm-hdr-icon">🎬</div>
          <div>
            <div className="vm-hdr-title">Video Meeting </div>
            <div className="vm-hdr-sub">Schedule, track and manage all video meetings</div>
          </div>
        </div>
        <div className="vm-hdr-right">
          <button className="vm-btn-outline" onClick={() => setView(v=>v==="dashboard"?"list":"dashboard")}>
            {view==="dashboard" ? "📋 List View" : "📊 Dashboard"}
          </button>
          <button className="vm-btn-add" onClick={() => { setEditData(null); setFormOpen(true); }}>
            ＋ Schedule Meeting
          </button>
        </div>
      </div>

      {/* ── KPI Cards (SECOND) ── */}
      <div className="vm-kpi-row">
        {[
          { l:"Total Meetings", v:counts.total,      cls:"kpi-navy",  icon:"🎥" },
          { l:"Scheduled",      v:counts.scheduled,  cls:"kpi-teal",  icon:"📅" },
          { l:"In Progress",    v:counts.inProgress, cls:"kpi-blue",  icon:"▶️" },
          { l:"Completed",      v:counts.completed,  cls:"kpi-green", icon:"✅" },
          { l:"Follow-up",      v:counts.pending,    cls:"kpi-amber", icon:"⏳" },
        ].map((k,i) => (
          <div key={i} className={`vm-kpi ${k.cls}`}>
            <div className="vm-kpi-icon">{k.icon}</div>
            <div className="vm-kpi-label">{k.l}</div>
            <div className="vm-kpi-value">{k.v}</div>
          </div>
        ))}
      </div>

      {/* ── Google Connect Banner ── */}
      <GoogleConnectBanner onStatusChange={refreshGoogleStatus}/>

      {/* ── Dashboard View ── */}
      {view==="dashboard" && (
        <DashboardPanel onFilterStatus={s => { setFilterStatus(s); setView("list"); }}/>
      )}

      {/* ── List View ── */}
      {view==="list" && (
        <>
          {/* Toolbar */}
          <div className="vm-toolbar">
            <div className="vm-search-wrap">
              <span className="vm-search-icon">🔍</span>
              <input className="vm-search" placeholder="Search by title, participant, number…"
                value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>

            <button className="vm-filter-btn" onClick={()=>setShowFilters(f=>!f)}>
              🔽 Filters {(filterStatus||filterType||filterPlat) ? `(${[filterStatus,filterType,filterPlat].filter(Boolean).length})` : ""}
              {showFilters ? " ▲" : " ▼"}
            </button>

            {(filterStatus||filterType||filterPlat) && (
              <button className="vm-clear-btn" onClick={() => { setFilterStatus(""); setFilterType(""); setFilterPlat(""); }}>
                × Clear filters
              </button>
            )}
            <span className="vm-count">{filtered.length} of {data.length} meetings</span>
          </div>

          {/* Filter Row */}
          {showFilters && (
            <div className="vm-filter-row">
              {[
                [filterStatus, setFilterStatus, STATUSES,       "All Statuses"],
                [filterType,   setFilterType,   MEETING_TYPES,  "All Types"],
                [filterPlat,   setFilterPlat,   PLATFORMS,      "All Platforms"],
              ].map(([val, setter, opts, placeholder], idx) => (
                <Box key={idx} sx={{ minWidth:160 }}>
                  <FormControl sx={{ ...FC_WRAP, width:160 }}>
                    <Select value={val} onChange={e=>setter(e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
                      <MenuItem value=""><Typography sx={{ color:PLC, fontSize:FS }}>{placeholder}</Typography></MenuItem>
                      {opts.map(o=><MenuItem key={o} value={o}>{o}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Box>
              ))}
            </div>
          )}

          {/* Table */}
          <div className="vm-card">
            <div className="vm-tbl-wrap">
              <table className="vm-tbl">
                <thead>
                  <tr>
                    {["Meeting","Participant","Platform / Meet Link","Date / Time","Status","Priority","Actions"].map((h,i) =>
                      <th key={h} style={i===6?{textAlign:"right",minWidth:160}:{}}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7}>
                      <div className="vm-spinner-wrap"><div className="vm-spinner"/></div>
                    </td></tr>
                  ) : filtered.length===0 ? (
                    <tr><td colSpan={7}>
                      <div className="vm-tbl-empty">
                        <div className="vm-tbl-empty-icon">📭</div>
                        {data.length===0 ? 'No meetings yet. Click "Schedule Meeting" to get started.' : "No meetings match your filters."}
                      </div>
                    </td></tr>
                  ) : filtered.map(m => {
                    const pc = getPC(m.priority);
                    const sc = getSC(m.status);
                    const isGM = m.platform === "Google Meet";
                    const isJitsi = m.platform === "Jitsi Meet";
                    const isCreatingThis = creatingLinkId === m.id;
                    return (
                      <tr key={m.id}>
                        {/* Meeting */}
                        <td>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <div className={`vm-avatar ${isGM?"vm-avatar-gm":"vm-avatar-other"}`}>
                              {PLATFORM_ICONS[m.platform]||"🎥"}
                            </div>
                            <div>
                              <div style={{fontWeight:600,fontSize:13,cursor:"pointer",color:"#0F172A"}}
                                onMouseEnter={e=>e.currentTarget.style.color="#1E40AF"}
                                onMouseLeave={e=>e.currentTarget.style.color="#0F172A"}
                                onClick={() => { setDetailMeeting(m); setDetailOpen(true); }}>
                                {m.meetingTitle}
                              </div>
                              <div style={{display:"flex",gap:6,alignItems:"center",marginTop:3}}>
                                <span className="vm-num">{m.meetingNumber}</span>
                                {m.meetingType && <span className="vm-type-chip">{m.meetingType}</span>}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Participant */}
                        <td>
                          <div style={{fontSize:12,fontWeight:500,color:"#0F172A"}}>{m.primaryParticipantName||"—"}</div>
                          <div style={{fontSize:11,color:"#94A3B8",marginTop:2}}>{m.primaryParticipantEmail||""}</div>
                        </td>

                        {/* Platform + Link */}
                        <td style={{minWidth:160}}>
                          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:5}}>
                            <span style={{fontSize:13}}>{PLATFORM_ICONS[m.platform]||"📹"}</span>
                            <span style={{fontSize:12,color:"#475569"}}>{m.platform||"—"}</span>
                          </div>
                          {/* Google Meet */}
                          {isGM && m.meetingLink ? (
                            <div style={{display:"flex",gap:4,alignItems:"center"}}>
                              <button className="vm-join-btn" onClick={() => window.open(m.meetingLink,"_blank")}>🎥 Join Meet</button>
                              <Tooltip title="Copy link">
                                <button className="vm-link-icon-btn" onClick={()=>copyToClipboard(m.meetingLink, show)}>
                                  <ContentCopyIcon sx={{ fontSize:13 }}/>
                                </button>
                              </Tooltip>
                            </div>
                          ) : isGM && !m.meetingLink ? (
                            <button className="vm-create-link-btn" onClick={() => handleCreateMeetLinkInline(m,"google")} disabled={isCreatingThis}>
                              {isCreatingThis ? <><span className="vm-btn-spinner"/> Creating…</> : <>🟢 Create Link</>}
                            </button>
                          ) : null}
                          {/* Jitsi Meet */}
                          {isJitsi && m.meetingLink ? (
                            <div style={{display:"flex",gap:4,alignItems:"center"}}>
                              <button className="vm-join-btn" style={{background:"#EA580C"}} onClick={() => window.open(m.meetingLink,"_blank")}>🟠 Join Jitsi</button>
                              <Tooltip title="Copy link">
                                <button className="vm-link-icon-btn" style={{color:"#EA580C"}} onClick={()=>copyToClipboard(m.meetingLink, show)}>
                                  <ContentCopyIcon sx={{ fontSize:13 }}/>
                                </button>
                              </Tooltip>
                            </div>
                          ) : isJitsi && !m.meetingLink ? (
                            <button className="vm-create-link-btn" style={{borderColor:"#FED7AA",color:"#9A3412",background:"#FFF7ED"}} onClick={() => handleCreateMeetLinkInline(m,"jitsi")} disabled={isCreatingThis}>
                              {isCreatingThis ? <><span className="vm-btn-spinner"/> Creating…</> : <>🟠 Create Jitsi Link</>}
                            </button>
                          ) : null}
                          {/* Other platform with link */}
                          {!isGM && !isJitsi && m.meetingLink ? (
                            <Tooltip title="Open link">
                              <button className="vm-open-btn" onClick={()=>window.open(m.meetingLink,"_blank")}>
                                <OpenInNewIcon sx={{ fontSize:13 }}/>
                              </button>
                            </Tooltip>
                          ) : null}
                        </td>

                        {/* Date */}
                        <td>
                          <div style={{fontSize:12,color:"#1E293B"}}>
                            {m.meetingDate ? new Date(m.meetingDate).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "—"}
                          </div>
                          {m.startTime && <div style={{fontSize:11,color:"#64748B",marginTop:2}}>
                            {new Date(m.startTime).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
                            {m.plannedDurationMinutes?` · ${m.plannedDurationMinutes}min`:""}
                          </div>}
                        </td>

                        {/* Status */}
                        <td>
                          <span className="vm-chip" style={{background:sc.bg,color:sc.c}}>{m.status||"—"}</span>
                        </td>

                        {/* Priority */}
                        <td>
                          {m.priority
                            ? <span className="vm-chip" style={{background:pc.bg,color:pc.c}}>{m.priority}</span>
                            : "—"}
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="vm-act-btns">
                            <Tooltip title="Send Email">
                              <button className="vm-act" style={{color:"#059669"}}
                                onClick={() => { setEmailMeeting(m); setEmailOpen(true); }}
                                onMouseEnter={e=>e.currentTarget.style.background="#D1FAE5"}
                                onMouseLeave={e=>e.currentTarget.style.background="none"}>
                                <EmailIcon sx={{ fontSize:14 }}/>
                              </button>
                            </Tooltip>
                            <Tooltip title="View Details">
                              <button className="vm-act view" onClick={() => { setDetailMeeting(m); setDetailOpen(true); }}>
                                <VideoCallIcon sx={{ fontSize:14 }}/>
                              </button>
                            </Tooltip>
                            <Tooltip title="Edit">
                              <button className="vm-act edit" onClick={() => { setEditData(m); setFormOpen(true); }}>
                                <EditIcon sx={{ fontSize:14 }}/>
                              </button>
                            </Tooltip>
                            <Tooltip title="Update Status">
                              <button className="vm-act status" onClick={() => { setStatusTarget(m); setStatusOpen(true); }}>
                                <CheckCircleIcon sx={{ fontSize:14 }}/>
                              </button>
                            </Tooltip>
                            <Tooltip title="Reschedule">
                              <button className="vm-act reschedule" onClick={() => { setReschedId(m.id); setReschedOpen(true); }}>
                                <EventRepeatIcon sx={{ fontSize:14 }}/>
                              </button>
                            </Tooltip>
                            <Tooltip title="Cancel Meeting">
                              <button className="vm-act del" onClick={() => del(m.id)}>
                                <DeleteIcon sx={{ fontSize:14 }}/>
                              </button>
                            </Tooltip>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      </>
      )} {/* end formOpen ternary */}

      {/* Dialogs */}
      <EmailMeetingDialog
        meeting={emailMeeting} open={emailOpen}
        onClose={()=>setEmailOpen(false)} show={show}/>

      <MeetingDetailDialog
        meeting={detailMeeting} open={detailOpen} onClose={()=>setDetailOpen(false)}
        onEdit={() => { setDetailOpen(false); setEditData(detailMeeting); setFormOpen(true); }}
        show={show}
        onMeetingUpdated={updated => {
          setDetailMeeting(updated);
          setData(prev => prev.map(x => x.id===updated.id ? updated : x));
        }}/>

      <StatusDialog
        meetingId={statusTarget?.id} currentStatus={statusTarget?.status}
        open={statusOpen} onClose={()=>setStatusOpen(false)}
        onDone={load} show={show}/>

      <RescheduleDialog
        meetingId={reschedId} open={reschedOpen}
        onClose={()=>setReschedOpen(false)} onDone={load} show={show}/>

      <Snackbar open={notify.open} autoHideDuration={4000} anchorOrigin={{ vertical:"top", horizontal:"right" }}
        onClose={() => setNotify(n=>({ ...n, open:false }))}>
        <Alert severity={notify.type} variant="filled" sx={{ borderRadius:"8px", fontWeight:600 }}>{notify.msg}</Alert>
      </Snackbar>
    </div>
  );
}