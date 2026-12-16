import React, {
  useEffect, useRef, useState, useCallback, useMemo,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../api/api";
import { environment } from "../../config/environment";
import { getDropdownValues } from "../../data/dropdownService";
import * as XLSX from "xlsx";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import { QRCodeSVG } from "qrcode.react";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PrintIcon from "@mui/icons-material/Print";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import QrCenterWorkspace from "./qr-center/QrCenterWorkspace";
import LabelPreviewCard, { printCustomLabel } from "./qr-center/LabelPreviewCard";
import { getAttachedTemplate } from "./qr-center/qrCenterStorage";
import SkuMaster from "../skumaster/SkuMaster";

const Ic = {
  box: <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>,
  tag: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>,
  category: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>,
  dollar: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  zap: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
  layers: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>,
  building: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18z" /><path d="M6 12H4a2 2 0 0 0-2 2v8h4" /><path d="M18 9h2a2 2 0 0 1 2 2v11h-4" /><line x1="10" y1="6" x2="10" y2="6" /><line x1="14" y1="6" x2="14" y2="6" /></svg>,
  plan: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  link: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>,
  warehouse: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
  chart: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
  upload: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>,
  plus: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  edit: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
  trash: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>,
  x: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  spin: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg>,
  refresh: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>,
  image: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>,
  camera: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>,
  check: <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>,
  warn: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
  chevron: <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>,
  tree: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  file: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
  download: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="8 17 12 21 16 17" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.88 18.09A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>,
  up: <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" /></svg>,
  brain: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.44-3.16Z" /><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.44-3.16Z" /></svg>,
  sparkle: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5Z" /></svg>,
  cpu: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><line x1="9" y1="2" x2="9" y2="4" /><line x1="15" y1="2" x2="15" y2="4" /><line x1="9" y1="20" x2="9" y2="22" /><line x1="15" y1="20" x2="15" y2="22" /><line x1="20" y1="9" x2="22" y2="9" /><line x1="20" y1="14" x2="22" y2="14" /><line x1="2" y1="9" x2="4" y2="9" /><line x1="2" y1="14" x2="4" y2="14" /></svg>,
  flow: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="5" cy="6" r="2" /><circle cx="19" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><path d="M5 8v2a4 4 0 0 0 4 4h2" /><path d="M15 14h2a4 4 0 0 0-4-4v0" /><line x1="19" y1="8" x2="13" y2="16" /></svg>,
  json: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h2a2 2 0 0 1 2 2v1a2 2 0 0 0 2 2 2 2 0 0 0-2 2v1a2 2 0 0 1-2 2H4" /><path d="M20 7h-2a2 2 0 0 0-2 2v1a2 2 0 0 1-2 2 2 2 0 0 1 2 2v1a2 2 0 0 0 2 2h2" /></svg>,
  magic: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" /><path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" /></svg>,
  arrowLeft: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
  grid: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /></svg>,
  list: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg>,
  eye: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
  filter: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>,
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

.prod-app{padding:20px 24px 36px;width:100%;font-family:'Inter','DM Sans',sans-serif;color:#0F172A;background:#F8FAFC;min-height:calc(100vh - 64px)}

/* Clean SaaS Header (SalesX / Landify Style) */
.prod-clean-hdr{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px;padding:14px 20px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;box-shadow:0 1px 3px rgba(15,23,42,.04)}
.prod-clean-hdr-left{display:flex;align-items:center;gap:14px}
.prod-clean-icon{width:42px;height:42px;border-radius:11px;background:#EEF2FF;color:#4F46E5;display:flex;align-items:center;justify-content:center;border:1px solid #E0E7FF;flex-shrink:0;overflow:hidden}
.prod-clean-icon svg{width:20px;height:20px;flex-shrink:0}
.prod-clean-title{font-size:20px;font-weight:800;color:#0F172A;letter-spacing:-.02em;line-height:1.2}
.prod-clean-sub{font-size:12.5px;color:#64748B;margin-top:2px;font-weight:500}
.prod-clean-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.btn-saas-primary{background:#5B4CE6;color:#fff;font-family:inherit;font-size:13px;font-weight:600;padding:9px 16px;border-radius:9px;border:none;cursor:pointer;display:inline-flex;align-items:center;gap:7px;box-shadow:0 2px 8px rgba(91,76,230,.24);transition:all .15s}
.btn-saas-primary:hover{background:#4338CA;transform:translateY(-1px)}
.btn-saas-outline{background:#FFFFFF;color:#334155;font-family:inherit;font-size:13px;font-weight:600;padding:8px 13px;border-radius:9px;border:1px solid #E2E8F0;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all .15s}
.btn-saas-outline:hover{background:#F8FAFC;border-color:#CBD5E1;color:#0F172A}

/* Mediwave + Image 2 Tinted 5-Card KPI Row */
.kpi-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-bottom:18px}
@media(max-width:1200px){.kpi-grid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:768px){.kpi-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:540px){.kpi-grid{grid-template-columns:1fr}}
.kpi{background:#FFFFFF;border-radius:14px;border:1px solid #E2E8F0;overflow:hidden;cursor:pointer;transition:transform .16s,box-shadow .16s,border-color .16s;box-shadow:0 2px 6px rgba(15,23,42,.04);display:flex;flex-direction:column}
.kpi:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(15,23,42,.08)}
.kpi-top-bar{padding:9px 14px;font-size:12px;font-weight:700;color:#FFFFFF;display:flex;align-items:center;gap:7px;letter-spacing:.01em}
.kpi.blue .kpi-top-bar{background:linear-gradient(90deg,#2563EB,#3B82F6)}
.kpi.green .kpi-top-bar{background:linear-gradient(90deg,#059669,#10B981)}
.kpi.red .kpi-top-bar{background:linear-gradient(90deg,#EF4444,#F87171)}
.kpi.indigo .kpi-top-bar{background:linear-gradient(90deg,#6366F1,#818CF8)}
.kpi.amber .kpi-top-bar{background:linear-gradient(90deg,#F59E0B,#FBBF24)}
.kpi-body{padding:14px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex:1}
.kpi.blue .kpi-body{background:linear-gradient(180deg,#FFFFFF 0%,#EFF6FF 100%)}
.kpi.green .kpi-body{background:linear-gradient(180deg,#FFFFFF 0%,#ECFDF5 100%)}
.kpi.red .kpi-body{background:linear-gradient(180deg,#FFFFFF 0%,#FEF2F2 100%)}
.kpi.indigo .kpi-body{background:linear-gradient(180deg,#FFFFFF 0%,#EEF2FF 100%)}
.kpi.amber .kpi-body{background:linear-gradient(180deg,#FFFFFF 0%,#FFFBEB 100%)}
.kpi-value{font-size:26px;font-weight:800;color:#0F172A;line-height:1.1;font-variant-numeric:tabular-nums}
.kpi-sub{font-size:11.5px;color:#64748B;margin-top:4px;font-weight:500}
.kpi-icon{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
.kpi.blue .kpi-icon {background:rgba(37,99,235,.12);color:#2563EB}
.kpi.green .kpi-icon{background:rgba(16,185,129,.14);color:#059669}
.kpi.red .kpi-icon  {background:rgba(239,68,68,.12);color:#DC2626}
.kpi.indigo .kpi-icon{background:rgba(99,102,241,.14);color:#4F46E5}
.kpi.amber .kpi-icon{background:rgba(245,158,11,.14);color:#D97706}

/* SalesX + Image 2 Left Filter Panel */
.salesx-wrap{display:flex;gap:16px;align-items:flex-start}
.salesx-filters{width:256px;min-width:256px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;box-shadow:0 2px 6px rgba(15,23,42,.04);position:sticky;top:16px}
@media(max-width:1024px){.salesx-filters{display:none}}
.salesx-filter-hdr{display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #F1F5F9;margin-bottom:14px}
.salesx-filter-title{font-size:14.5px;font-weight:800;color:#0F172A}
.salesx-clear-btn{background:none;border:none;font-size:12px;font-weight:600;color:#EF4444;cursor:pointer;padding:2px 6px;border-radius:6px}
.salesx-clear-btn:hover{background:#FEF2F2}
.salesx-filter-sec{margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #F1F5F9}
.salesx-filter-sec:last-of-type{border-bottom:none;margin-bottom:8px;padding-bottom:0}
.salesx-filter-sec-lbl{font-size:12px;font-weight:700;color:#1E293B;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between}
.salesx-chk-row{display:flex;align-items:center;justify-content:space-between;padding:4px 0;cursor:pointer;font-size:12.5px;color:#475569;user-select:none}
.salesx-chk-row:hover{color:#0F172A}
.salesx-chk-left{display:flex;align-items:center;gap:8px;min-width:0}
.salesx-chk-left input{accent-color:#6D28D9;width:14px;height:14px;cursor:pointer;flex-shrink:0}
.salesx-chk-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.salesx-chk-cnt{font-size:11.5px;color:#94A3B8;font-weight:600;flex-shrink:0}
.salesx-filter-select{width:100%;height:36px;padding:0 30px 0 10px;border:1.5px solid #E2E8F0;border-radius:9px;font-family:inherit;font-size:12.5px;color:#334155;background:#FFFFFF url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") no-repeat right 10px center;appearance:none;outline:none;cursor:pointer;transition:border-color .15s,box-shadow .15s}
.salesx-filter-select:focus{border-color:#6D28D9;box-shadow:0 0 0 3px rgba(109,40,217,.1)}
.salesx-filter-actions{display:flex;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #F1F5F9}
.salesx-apply-btn{flex:1;background:linear-gradient(135deg,#6D28D9,#5B4CE6);color:#fff;border:none;border-radius:9px;padding:8px 12px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 2px 8px rgba(109,40,217,.22);transition:all .15s}
.salesx-apply-btn:hover{filter:brightness(1.06)}
.salesx-reset-btn{background:#F8FAFC;color:#475569;border:1px solid #E2E8F0;border-radius:9px;padding:8px 12px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px}
.salesx-reset-btn:hover{background:#F1F5F9;color:#0F172A}

/* Stock & Category Pills */
.stock-pill{display:inline-flex;align-items:center;justify-content:center;min-width:40px;padding:3px 10px;border-radius:8px;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
.stock-pill.ok{background:#DCFCE7;color:#15803D}
.stock-pill.low{background:#FEF3C7;color:#B45309}
.stock-pill.out{background:#FEE2E2;color:#B91C1C}
.sku-pill{display:inline-flex;align-items:center;padding:3px 9px;border-radius:7px;background:#F1F5F9;border:1px solid #E2E8F0;color:#334155;font-family:'DM Mono',monospace;font-size:11.5px;font-weight:600}
.cat-pill{display:inline-flex;align-items:center;padding:3px 10px;border-radius:8px;background:#EEF2FF;color:#4338CA;font-size:11.5px;font-weight:600;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* Flow Forge Tabs + 3-Dot Action Menu */
.ff-tab-strip{display:flex;align-items:center;gap:4px;border-bottom:1px solid #E2E8F0;padding:0 20px;background:#FFFFFF}
.ff-tab{background:none;border:none;border-bottom:2px solid transparent;padding:12px 14px;font-family:inherit;font-size:13px;font-weight:600;color:#64748B;cursor:pointer;display:inline-flex;align-items:center;gap:7px;margin-bottom:-1px;transition:all .14s}
.ff-tab:hover{color:#0F172A}
.ff-tab.active{color:#5B4CE6;border-bottom-color:#5B4CE6}
.ff-tab-cnt{background:#F1F5F9;color:#475569;font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px}
.ff-tab.active .ff-tab-cnt{background:#EEF2FF;color:#5B4CE6}

.ff-menu-wrap{position:relative;display:inline-flex}
.ff-menu-trigger{width:30px;height:30px;border-radius:8px;border:1px solid #E2E8F0;background:#FFFFFF;color:#475569;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all .14s}
.ff-menu-trigger:hover,.ff-menu-trigger.open{background:#EEF2FF;border-color:#C7D2FE;color:#4F46E5}
.ff-menu-popover{position:absolute;right:0;top:calc(100% + 6px);width:196px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;box-shadow:0 12px 32px rgba(15,23,42,.14);padding:6px;z-index:120;animation:modalIn .12s ease}
.ff-menu-item{width:100%;display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:8px;border:none;background:none;font-family:inherit;font-size:12.5px;font-weight:600;color:#334155;cursor:pointer;text-align:left;transition:background .12s,color .12s}
.ff-menu-item:hover{background:#F5F3FF;color:#4F46E5}
.ff-menu-item.danger{color:#DC2626}
.ff-menu-item.danger:hover{background:#FEF2F2;color:#B91C1C}
.ff-menu-div{height:1px;background:#F1F5F9;margin:4px 6px}

/* Layout */
.prod-layout{flex:1;min-width:0;display:flex;gap:0;background:#fff;border-radius:14px;border:1px solid #E2E8F0;box-shadow:0 1px 4px rgba(15,23,42,.04);overflow:visible;min-height:calc(100vh - 250px)}

/* Sidebar */
.prod-sidebar{width:225px;min-width:225px;background:#fff;border-right:1px solid #E8EDF5;display:flex;flex-direction:column;overflow-y:auto}
.sidebar-header{padding:16px 14px 8px;border-bottom:1px solid #F1F5F9}
.sidebar-header-title{font-size:14.5px;font-weight:800;color:#0F172A;display:flex;align-items:center;gap:8px}
.sidebar-header-sub{font-size:11px;color:#94A3B8;margin-top:2px}
.sidebar-section{padding:9px 7px 3px}
.sidebar-section-label{font-size:9.5px;font-weight:800;color:#94A3B8;text-transform:uppercase;letter-spacing:.1em;padding:0 8px;margin-bottom:4px}
.tab-btn{width:100%;display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:8px;font-family:'DM Sans',sans-serif;font-size:12.5px;font-weight:600;color:#475569;background:none;border:none;cursor:pointer;transition:all .14s;text-align:left;margin-bottom:2px}
.tab-btn:hover{background:#F1F5F9;color:#1652CC}
.tab-btn.active{background:linear-gradient(135deg,#EEF2FF,#E0E7FF);color:#1652CC}
.tab-icon-wrap{width:26px;height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;background:#F8FAFC;flex-shrink:0;transition:all .14s}
.tab-btn.active .tab-icon-wrap{background:#1652CC;color:#fff!important}
.tab-btn:hover .tab-icon-wrap{background:#EEF2FF}
.tab-badge{background:#EEF2FF;color:#1652CC;font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;line-height:1.4;margin-left:auto;flex-shrink:0}
.tab-btn.active .tab-badge{background:#1652CC;color:#fff}
.tab-btn.b2b-tab:hover,.tab-btn.b2b-tab:hover .tab-icon-wrap{background:#FFF7ED;color:#C2410C}
.tab-btn.b2b-tab.active{background:linear-gradient(135deg,#FFF7ED,#FFEDD5);color:#C2410C}
.tab-btn.b2b-tab.active .tab-icon-wrap{background:#EA580C;color:#fff!important}
.tab-btn.b2b-tab.active .tab-badge,.tab-btn.b2b-tab:hover .tab-badge{background:#FFEDD5;color:#C2410C}
.tab-btn.b2b-tab.active .tab-badge{background:#EA580C;color:#fff}
.tab-btn.b2c-tab:hover,.tab-btn.b2c-tab:hover .tab-icon-wrap{background:#F0FDF4;color:#15803D}
.tab-btn.b2c-tab.active{background:linear-gradient(135deg,#F0FDF4,#DCFCE7);color:#15803D}
.tab-btn.b2c-tab.active .tab-icon-wrap{background:#16A34A;color:#fff!important}
.tab-btn.b2c-tab.active .tab-badge{background:#16A34A;color:#fff}
.tab-btn.bulk-tab:hover,.tab-btn.bulk-tab:hover .tab-icon-wrap{background:#FFF1F2;color:#BE123C}
.tab-btn.bulk-tab.active{background:linear-gradient(135deg,#FFF1F2,#FFE4E6);color:#BE123C}
.tab-btn.bulk-tab.active .tab-icon-wrap{background:#E11D48;color:#fff!important}
.tab-btn.bulk-tab.active .tab-badge{background:#E11D48;color:#fff}
.sidebar-divider{height:1px;background:#F1F5F9;margin:8px 12px}

/* Content */
.prod-content{flex:1;min-width:0;background:#FAFBFD;overflow-y:auto}
.prog-bar{height:2px;background:linear-gradient(90deg,#2563EB,#8B5CF6);animation:progAnim 1.2s ease-in-out infinite}
@keyframes progAnim{0%{width:0%;margin-left:0}50%{width:70%;margin-left:15%}100%{width:0%;margin-left:100%}}

/* Sec header */
.sec-hdr{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #F1F5F9;gap:12px;flex-wrap:wrap}
.sec-title{font-size:15px;font-weight:700;color:#0F172A;display:flex;align-items:center;gap:8px}
.sec-title-icon{width:30px;height:30px;background:linear-gradient(135deg,#EFF6FF,#DBEAFE);border-radius:8px;display:flex;align-items:center;justify-content:center;color:#2563EB}
.sec-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}

/* View Mode Switcher (Icon-only buttons matching user screenshot) */
.view-toggle-grp{display:inline-flex;align-items:center;gap:6px}
.view-toggle-btn{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .15s ease;border:1.5px solid #E2E8F0;background:#fff;color:#64748B;padding:0}
.view-toggle-btn:hover{border-color:#CBD5E1;background:#F8FAFC}
.view-toggle-btn.active{background:#059669;border-color:#059669;color:#fff;box-shadow:0 2px 8px rgba(5,150,105,.3)}

/* Status Pill Filters */
.status-pill-filter{display:inline-flex;align-items:center;gap:4px;background:#F1F5F9;border-radius:8px;padding:3px;border:1px solid #E2E8F0}
.status-pill-btn{border:none;background:transparent;font-size:12px;font-weight:600;color:#64748B;padding:5px 10px;border-radius:6px;cursor:pointer;transition:all .15s;display:flex;align-items:center;gap:5px}
.status-pill-btn.active{background:#fff;color:#0F172A;box-shadow:0 1px 3px rgba(0,0,0,.06);font-weight:700}

/* Search */
.search-wrap{position:relative}
.search-wrap svg{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8}
.search-input{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:9px;padding:7px 12px 7px 34px;outline:none;width:190px;transition:border .15s,width .2s}
.search-input:focus{border-color:#2563EB;background:#fff;box-shadow:0 0 0 3px rgba(37,99,235,.08);width:230px}

/* Buttons */
.btn-primary{background:#1652CC;color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:8px 16px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s;white-space:nowrap}
.btn-primary:hover{background:#1140A6;transform:translateY(-1px)}
.btn-primary:disabled{opacity:.6;cursor:not-allowed;transform:none}
.btn-outline{background:#fff;color:#475569;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;padding:7px 14px;border-radius:8px;border:1.5px solid #CBD5E1;cursor:pointer;transition:all .15s}
.btn-outline:hover{border-color:#94A3B8;background:#F8FAFC}
.btn-icon-sm{width:28px !important;height:28px !important;min-width:28px !important;border-radius:8px !important;border:1.5px solid #CBD5E1;background:#F8FAFC;cursor:pointer;display:inline-flex !important;align-items:center !important;justify-content:center !important;transition:all .15s ease-in-out;padding:0 !important;box-shadow:0 1px 2px rgba(0,0,0,0.04);box-sizing:border-box}
.btn-icon-sm:hover{background:#F1F5F9;border-color:#94A3B8;transform:translateY(-1px)}
.btn-icon-sm.edit{color:#2563EB;background:#EFF6FF;border-color:#BFDBFE}
.btn-icon-sm.edit:hover{background:#DBEAFE;border-color:#3B82F6;color:#1D4ED8}
.btn-icon-sm.qr{color:#4F46E5;background:#EEF2FF;border-color:#C7D2FE}
.btn-icon-sm.qr:hover{background:#E0E7FF;border-color:#6366F1;color:#4338CA}
.btn-icon-sm.audit{color:#475569;background:#F8FAFC;border-color:#CBD5E1}
.btn-icon-sm.audit:hover{background:#F1F5F9;border-color:#64748B;color:#0F172A}
.btn-icon-sm.del{color:#DC2626;background:#FEF2F2;border-color:#FECACA}
.btn-icon-sm.del:hover{background:#FEE2E2;border-color:#EF4444;color:#B91C1C}
.actions-cell{display:flex;gap:6px;align-items:center;justify-content:flex-end}

/* Product Cards Grid View (Nozti CRM + Happy Dashboard Inspired) */
.prod-grid-container{padding:20px;display:grid;grid-template-columns:repeat(auto-fill, minmax(290px, 1fr));gap:16px}
.prod-grid-card{background:#fff;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;transition:all .2s ease;display:flex;flex-direction:column;position:relative;box-shadow:0 1px 4px rgba(15,23,42,0.04)}
.prod-grid-card:hover{transform:translateY(-3px);border-color:#A5B4FC;box-shadow:0 12px 26px -4px rgba(79,70,229,0.12)}
.prod-card-top{height:108px;background:linear-gradient(135deg,#F8FAFF 0%,#EEF2FF 100%);position:relative;display:flex;align-items:center;justify-content:center;border-bottom:1px solid #F1F5F9}
.prod-card-status-badge{position:absolute;top:10px;right:10px;z-index:2}
.prod-card-sku-badge{position:absolute;top:10px;left:10px;z-index:2}
.prod-card-visual{width:60px;height:60px;border-radius:14px;background:#fff;border:2px solid #fff;box-shadow:0 4px 12px rgba(15,23,42,0.08);display:flex;align-items:center;justify-content:center;overflow:hidden}
.prod-card-visual img{width:100%;height:100%;object-fit:cover}
.prod-card-avatar{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:#fff}
.prod-card-body{padding:14px 16px 12px;display:flex;flex-direction:column;gap:8px;flex:1}
.prod-card-name{font-size:14.5px;font-weight:700;color:#0F172A;line-height:1.3;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.prod-card-desc{font-size:12px;color:#64748B;line-height:1.4;min-height:32px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.prod-card-meta{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;padding:10px 12px;background:#FAFBFD;border:1px solid #F1F5F9;border-radius:10px;margin-top:2px}
.prod-card-meta-lbl{font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.04em}
.prod-card-meta-val{font-size:12px;font-weight:600;color:#0F172A;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.prod-card-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px}
.prod-card-footer{padding:10px 14px;background:#FAFBFD;border-top:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;margin-top:auto}

/* Clean Streamlined Table */
.tbl-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse}
thead{background:#F8FAFC}
th{font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.07em;padding:11px 16px;text-align:left;border-bottom:1px solid #E8EDF5;white-space:nowrap}
th.sortable{cursor:pointer;user-select:none}
th.sortable:hover{color:#1652CC;background:#F0F7FF}
td{font-size:13px;color:#1E293B;padding:11px 16px;border-bottom:1px solid #F1F5F9;vertical-align:middle}
tr:last-child td{border-bottom:none}
tr:hover td{background:#FAFBFF}
tr.row-selected td{background:#EEF2FF!important}
.mono{font-family:'DM Mono',monospace;font-size:11.5px}
.actions-cell{display:flex;gap:4px;justify-content:flex-end}
.num-cell{color:#CBD5E1;font-size:11px}

/* Product cells */
.prod-name-cell{display:flex;align-items:center;gap:12px}
.prod-avatar{width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#fff;flex-shrink:0}
.prod-name{font-weight:700;font-size:13.5px;color:#0F172A;line-height:1.3}
.prod-desc{font-size:11.5px;color:#94A3B8;max-width:260px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.prod-img{width:40px;height:40px;border-radius:9px;object-fit:cover;border:1.5px solid #E2E8F0;box-shadow:0 1px 4px rgba(0,0,0,.06);display:block}
.prod-img-placeholder{width:40px;height:40px;border-radius:9px;background:#F1F5F9;border:1px dashed #CBD5E1;display:flex;align-items:center;justify-content:center;color:#CBD5E1}

/* Badges */
.badge{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:20px;white-space:nowrap}
.badge-green {background:#ECFDF5;color:#059669;border:1px solid #A7F3D0}
.badge-red   {background:#FEF2F2;color:#DC2626;border:1px solid #FECACA}
.badge-blue  {background:#EEF2FF;color:#1652CC;border:1px solid #C7D2FE}
.badge-violet{background:#F5F3FF;color:#7C3AED;border:1px solid #DDD6FE}
.badge-amber {background:#FFFBEB;color:#D97706;border:1px solid #FDE68A}
.badge-slate {background:#F1F5F9;color:#475569;border:1px solid #CBD5E1}
.badge-teal  {background:#F0FDFA;color:#0D9488;border:1px solid #99F6E4}
.badge-rose  {background:#FFF1F2;color:#BE123C;border:1px solid #FECDD3}
.badge-dot{width:5px;height:5px;border-radius:50%}
.code-tag{background:#F8FAFC;color:#64748B;font-family:'DM Mono',monospace;font-size:10.5px;padding:2px 7px;border-radius:5px;border:1px solid #E2E8F0}

/* Pagination */
.pagination{display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:#FAFBFD;border-top:1px solid #F1F5F9}
.pagination-info{font-size:12px;color:#64748B}
.pagination-btns{display:flex;align-items:center;gap:6px}
.page-btn{background:#fff;border:1.5px solid #E2E8F0;color:#475569;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;padding:5px 11px;border-radius:7px;cursor:pointer;transition:all .12s}
.page-btn:hover:not(:disabled){border-color:#6D28D9;color:#6D28D9}
.page-btn.active{background:#6D28D9;color:#fff;border-color:#6D28D9;font-weight:700}
.page-btn:disabled{opacity:.4;cursor:not-allowed}
.rows-select{font-family:'DM Sans',sans-serif;font-size:12px;color:#475569;border:1.5px solid #E2E8F0;border-radius:7px;padding:5px 8px;background:#fff;cursor:pointer;outline:none}

/* Empty / Loading */
.empty-state{text-align:center;padding:52px 20px}
.empty-icon-wrap{width:60px;height:60px;border-radius:14px;background:#F1F5F9;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;color:#CBD5E1}
.empty-title{font-size:14px;font-weight:600;color:#94A3B8;margin-bottom:4px}
.empty-desc{font-size:12px;color:#CBD5E1}
.loading-state{display:flex;align-items:center;justify-content:center;gap:8px;padding:48px 20px;color:#94A3B8;font-size:13px}
@keyframes spin{to{transform:rotate(360deg)}}
.spin{animation:spin .8s linear infinite;display:inline-flex}

/* Modal */
.modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:1200;backdrop-filter:blur(4px);padding:60px 20px 20px}
.modal-box{background:#fff;border-radius:18px;width:100%;box-shadow:0 24px 64px rgba(0,0,0,.28);overflow:hidden;animation:modalIn .18s ease;display:flex;flex-direction:column;max-height:calc(100vh - 80px)}
.modal-box.sm{max-width:480px}
.modal-box.md{max-width:640px}
.modal-box.lg{max-width:800px}

/* Enterprise Full-Page Create / Edit Product Form */
.prod-form-hdr{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px 22px;margin-bottom:18px;box-shadow:0 2px 8px rgba(15,23,42,.04);position:sticky;top:12px;z-index:40}
.prod-form-hdr-left{display:flex;align-items:center;gap:14px}
.prod-form-back{width:36px;height:36px;border-radius:10px;border:1px solid #E2E8F0;background:#F8FAFC;color:#334155;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all .15s}
.prod-form-back:hover{background:#EEF2FF;border-color:#C7D2FE;color:#4F46E5}
.prod-form-hdr-title{font-size:19px;font-weight:800;color:#0F172A;letter-spacing:-.02em;line-height:1.2}
.prod-form-hdr-sub{font-size:12.5px;color:#64748B;margin-top:2px}
.prod-form-hdr-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.prod-fullpage-body{max-width:1160px;margin:0 auto;background:transparent;padding:0;border:none;box-shadow:none}
.prod-form-footer-bar{display:flex;align-items:center;justify-content:space-between;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:14px 22px;margin-top:18px;box-shadow:0 2px 8px rgba(15,23,42,.04)}
@keyframes modalIn{from{opacity:0;transform:scale(.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
.modal-header{background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 60%,#6D28D9 100%);padding:18px 22px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.modal-hdr-left{display:flex;align-items:center;gap:12px}
.modal-hdr-icon{width:38px;height:38px;background:rgba(255,255,255,.14);border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;border:1px solid rgba(255,255,255,.2)}
.modal-hdr-title{font-size:14px;font-weight:700;color:#fff}
.modal-hdr-sub{font-size:11px;color:rgba(255,255,255,.55);margin-top:2px}
.modal-close{background:none;border:none;cursor:pointer;color:rgba(255,255,255,.6);display:flex;padding:5px;border-radius:7px;transition:all .12s}
.modal-close:hover{background:rgba(255,255,255,.12);color:#fff}
.modal-body{padding:20px 24px;overflow-y:auto;background:#F8FAFC;flex:1}
.modal-footer{padding:14px 22px;border-top:1px solid #E2E8F0;display:flex;justify-content:flex-end;gap:10px;background:#fff;flex-shrink:0}

/* Enterprise SaaS Form Inputs & Dropdowns */
.form-group{display:flex;flex-direction:column;gap:6px}
.form-label{font-size:11.5px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.04em}
.form-label span{color:#EF4444;margin-left:3px}
.form-input,.form-select,.form-textarea{font-family:'Inter','DM Sans',sans-serif;font-size:13.5px;color:#0F172A;background:#FFFFFF;border:1.5px solid #E2E8F0;border-radius:10px;padding:9px 13px;width:100%;outline:none;transition:border-color .15s,box-shadow .15s,background .15s}
.form-input,.form-select{height:40px}
.form-input:hover,.form-select:hover,.form-textarea:hover{border-color:#CBD5E1}
.form-input:focus,.form-select:focus,.form-textarea:focus{border-color:#6D28D9;background:#FFFFFF;box-shadow:0 0 0 3px rgba(109,40,217,.12)}
.form-input:disabled,.form-select:disabled{background:#F8FAFC;color:#94A3B8;cursor:not-allowed}
.form-input::placeholder,.form-textarea::placeholder{color:#94A3B8}
.form-textarea{resize:vertical;min-height:86px;line-height:1.5}
select.form-select{appearance:none;background-color:#FFFFFF;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:36px;cursor:pointer}
.form-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
.form-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:14px}
.form-full{margin-bottom:14px}
.sec-divider{font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.08em;margin-bottom:14px;display:flex;align-items:center;gap:8px}
.sec-divider::after{content:'';flex:1;height:1px;background:#E2E8F0}
.toggle-row{display:flex;gap:20px;flex-wrap:wrap;margin-bottom:14px}
.toggle-item{display:flex;align-items:center;gap:8px;font-size:13px;color:#334155;cursor:pointer}
.toggle-input{width:36px;height:20px;appearance:none;background:#CBD5E1;border-radius:20px;position:relative;cursor:pointer;transition:background .2s;outline:none;flex-shrink:0}
.toggle-input:checked{background:#1652CC}
.toggle-input::after{content:'';position:absolute;top:3px;left:3px;width:14px;height:14px;background:#fff;border-radius:50%;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.toggle-input:checked::after{transform:translateX(16px)}
.toggle-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
.toggle-card{display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:14px 16px}
.toggle-card .toggle-item{font-size:14px;font-weight:600;color:#0F172A;gap:0;cursor:default;flex-direction:row-reverse;justify-content:space-between;width:100%}
.toggle-card .toggle-input{width:40px;height:22px}
.toggle-card .toggle-input::after{width:16px;height:16px}
.toggle-card .toggle-input:checked::after{transform:translateX(18px)}
@media(max-width:600px){.toggle-grid-2{grid-template-columns:1fr}}

/* Clean Enterprise Section Cards for Create / Edit Form */
.prod-form-sec {
  background: #FFFFFF;
  border-radius: 14px;
  border: 1px solid #E2E8F0;
  padding: 22px 24px;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(15,23,42,0.04);
  transition: box-shadow .15s ease, border-color .15s ease;
}
.prod-form-sec:hover {
  border-color: #CBD5E1;
  box-shadow: 0 4px 14px rgba(15,23,42,0.06);
}
.prod-form-sec.sec-blue    { border-left: 3.5px solid #2563EB; }
.prod-form-sec.sec-purple  { border-left: 3.5px solid #7C3AED; }
.prod-form-sec.sec-indigo  { border-left: 3.5px solid #4F46E5; }
.prod-form-sec.sec-teal    { border-left: 3.5px solid #0D9488; }
.prod-form-sec.sec-emerald { border-left: 3.5px solid #059669; }
.prod-form-sec.sec-amber   { border-left: 3.5px solid #D97706; }
.prod-form-sec.sec-rose    { border-left: 3.5px solid #E11D48; }

.prod-form-sec-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #0F172A;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid #F1F5F9;
}
.prod-form-sec-title .sec-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 20px;
  margin-left: auto;
}

/* Image upload */
.img-upload-box{display:flex;align-items:center;gap:18px;background:#fff;border-radius:12px;border:1.5px solid #E2E8F0;padding:16px;margin-bottom:18px}
.img-preview-wrap{width:88px;height:88px;border-radius:12px;border:2px dashed #CBD5E1;background:#F8FAFC;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;flex-shrink:0;transition:all .18s;position:relative}
.img-preview-wrap:hover{border-color:#1652CC;background:#EFF6FF}
.img-preview-wrap img{width:100%;height:100%;object-fit:cover}
.img-preview-inner{text-align:center;color:#94A3B8}
.img-preview-inner p{font-size:10px;margin-top:4px}
.img-info-title{font-size:13px;font-weight:600;color:#0F172A;margin-bottom:3px}
.img-info-sub{font-size:11.5px;color:#94A3B8;margin-bottom:10px}
.img-btns{display:flex;gap:8px}
.img-loading-overlay{position:absolute;inset:0;background:rgba(255,255,255,.8);display:flex;align-items:center;justify-content:center}

/* Delete confirm */
.del-header{background:#FEF2F2;padding:24px;text-align:center}
.del-icon-wrap{width:52px;height:52px;border-radius:50%;background:#FEE2E2;display:flex;align-items:center;justify-content:center;margin:0 auto 12px;color:#DC2626}
.del-title{font-size:15px;font-weight:700;color:#1E293B;margin-bottom:4px}
.del-desc{font-size:13px;color:#64748B;line-height:1.5}
.del-footer{padding:14px 20px;display:flex;gap:12px;border-top:1px solid #FEE2E2}
.btn-cancel{flex:1;background:#fff;color:#64748B;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;padding:9px;border-radius:9px;border:1.5px solid #E2E8F0;cursor:pointer}
.btn-cancel:hover{background:#F8FAFC}
.btn-danger{flex:1;background:linear-gradient(135deg,#DC2626,#EF4444);color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;padding:9px;border-radius:9px;border:none;cursor:pointer}
.btn-danger:hover{background:linear-gradient(135deg,#B91C1C,#DC2626)}
.btn-danger:disabled{opacity:.65;cursor:not-allowed;background:linear-gradient(135deg,#DC2626,#EF4444)}
.btn-cancel:disabled{opacity:.5;cursor:not-allowed}

/* Toast */
.toast{position:fixed;bottom:24px;right:24px;z-index:2000;padding:12px 18px;border-radius:10px;font-size:13px;font-weight:600;font-family:'DM Sans',sans-serif;display:flex;align-items:center;gap:8px;box-shadow:0 8px 24px rgba(0,0,0,.14);animation:toastIn .2s ease}
@keyframes toastIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.toast.success{background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0}
.toast.error  {background:#FEF2F2;color:#991B1B;border:1px solid #FECACA}
.toast.warning{background:#FFFBEB;color:#92400E;border:1px solid #FDE68A}

/* Category Tree */
.cat-tree-wrap{padding:16px 20px}
.cat-tree-section{margin-bottom:20px}
.cat-tree-section-title{font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.1em;margin-bottom:10px;display:flex;align-items:center;gap:8px}
.cat-tree-section-title::after{content:'';flex:1;height:1px;background:#F1F5F9}
.cat-node{margin-bottom:4px}
.cat-node-row{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;border:1px solid transparent;cursor:pointer;transition:all .15s;position:relative}
.cat-node-row:hover{background:#F8FAFC;border-color:#E2E8F0}
.cat-node-row.selected{background:linear-gradient(135deg,#EEF2FF,#E0E7FF);border-color:#C7D2FE}
.cat-node-expand{width:18px;height:18px;display:flex;align-items:center;justify-content:center;border-radius:4px;cursor:pointer;color:#94A3B8;flex-shrink:0;transition:transform .15s}
.cat-node-expand.open{transform:rotate(90deg)}
.cat-node-icon{font-size:14px;flex-shrink:0}
.cat-node-name{flex:1;font-size:13px;font-weight:600;color:#1E293B}
.cat-node-meta{display:flex;align-items:center;gap:6px;margin-left:auto}
.cat-node-actions{display:flex;gap:3px}
.cat-children{padding-left:22px;border-left:1px dashed #E2E8F0;margin-left:14px;margin-top:4px}
.cat-level-badge{font-size:9px;font-weight:700;padding:2px 6px;border-radius:20px;text-transform:uppercase;letter-spacing:.05em}
.cat-level-1{background:#EEF2FF;color:#1652CC}
.cat-level-2{background:#ECFDF5;color:#059669}
.cat-level-3{background:#FFF7ED;color:#C2410C}
.cat-add-child{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;font-family:'DM Sans',sans-serif;font-size:11.5px;font-weight:600;color:#1652CC;background:none;border:1.5px dashed #C7D2FE;cursor:pointer;margin-top:4px;transition:all .14s;width:100%}
.cat-add-child:hover{background:#EEF2FF;border-color:#818CF8}

/* Preview panel */

.preview-header{background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 60%,#6D28D9 100%);padding:16px 18px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.preview-header-left{display:flex;align-items:center;gap:12px}
.preview-avatar-lg{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;color:#fff;flex-shrink:0;border:2px solid rgba(255,255,255,.25)}
.preview-header-name{font-size:14px;font-weight:700;color:#fff;line-height:1.3}
.preview-header-code{font-size:11px;color:rgba(255,255,255,.55);margin-top:2px;font-family:'DM Mono',monospace}
.preview-close{width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.3);color:#fff;border-radius:10px;cursor:pointer;flex-shrink:0;transition:all .15s;font-size:18px;font-weight:700;line-height:1}
.preview-close:hover{background:rgba(239,68,68,.7);border-color:rgba(239,68,68,.8);transform:scale(1.08)}
.preview-actions{display:flex;gap:8px;padding:14px 16px;border-bottom:1px solid #F1F5F9;flex-shrink:0;background:#FAFBFD}
.preview-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;padding:8px 12px;border-radius:8px;cursor:pointer;transition:all .15s;border:none}
.preview-btn.edit{background:#EEF2FF;color:#1652CC}
.preview-btn.edit:hover{background:#1652CC;color:#fff}
.preview-btn.del{background:#FEF2F2;color:#DC2626}
.preview-btn.del:hover{background:#DC2626;color:#fff}
.preview-body{flex:1;overflow-y:auto;padding:0 0 20px}

/* Full View — Product Overview (full page, not a popup) */

.preview-img-wrap{width:100%;height:160px;background:linear-gradient(135deg,#F8FAFC,#EFF6FF);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;position:relative}
.preview-img-wrap img{width:100%;height:100%;object-fit:cover}
.preview-img-placeholder{display:flex;flex-direction:column;align-items:center;gap:8px;color:#CBD5E1}
.preview-img-placeholder span{font-size:11px}
.preview-section{padding:16px 20px 0}
.preview-section-title{font-size:10px;font-weight:800;color:#94A3B8;text-transform:uppercase;letter-spacing:.1em;margin-bottom:12px;display:flex;align-items:center;gap:6px}
.preview-section-title::after{content:'';flex:1;height:1px;background:#F1F5F9}
.preview-row{display:flex;align-items:flex-start;justify-content:space-between;padding:9px 0;border-bottom:1px solid #F8FAFC;gap:12px}
.preview-row:last-child{border-bottom:none}
.preview-label{font-size:11.5px;color:#94A3B8;font-weight:500;flex-shrink:0;min-width:100px}
.preview-val{font-size:12.5px;color:#0F172A;font-weight:600;text-align:right;line-height:1.4}
.preview-val.mono{font-family:'DM Mono',monospace;font-size:11.5px;color:#475569}
.preview-tags{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}
.preview-stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:14px 20px 0}
.preview-stat{background:#F8FAFC;border-radius:10px;padding:12px;border:1px solid #F1F5F9}
.preview-stat-label{font-size:10px;color:#94A3B8;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}
.preview-stat-value{font-size:18px;font-weight:800;color:#0F172A}
.preview-stat-value.green{color:#059669}
.preview-stat-value.blue{color:#1652CC}
.preview-stat-value.amber{color:#D97706}
.preview-loading{display:flex;align-items:center;justify-content:center;gap:8px;padding:40px 20px;color:#94A3B8;font-size:13px}

/* Bulk Upload */
.upload-zone{border:2.5px dashed #C7D2FE;border-radius:14px;padding:36px 24px;text-align:center;cursor:pointer;transition:all .18s;background:#FAFBFF}
.upload-zone:hover,.upload-zone.dragging{border-color:#4F46E5;background:#EEF2FF}
.upload-zone-icon{width:56px;height:56px;background:linear-gradient(135deg,#EEF2FF,#E0E7FF);border-radius:14px;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;color:#4F46E5;font-size:24px}
.upload-zone-title{font-size:15px;font-weight:700;color:#1E293B;margin-bottom:6px}
.upload-zone-sub{font-size:12px;color:#94A3B8;margin-bottom:14px}
.upload-zone-types{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.type-chip{background:#F1F5F9;color:#475569;font-size:11px;font-weight:700;padding:4px 10px;border-radius:20px;border:1px solid #E2E8F0}
.upload-progress-bar{height:6px;background:#E2E8F0;border-radius:10px;overflow:hidden;margin-top:14px}
.upload-progress-fill{height:100%;background:linear-gradient(90deg,#1652CC,#4F46E5);border-radius:10px;transition:width .3s ease}
.job-card{background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:16px;margin-bottom:10px;display:flex;align-items:center;gap:14px}
.job-icon{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:18px}
.job-icon.excel{background:#ECFDF5;color:#059669}
.job-icon.word{background:#EEF2FF;color:#1652CC}
.job-meta{flex:1;min-width:0}
.job-name{font-size:13px;font-weight:700;color:#0F172A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.job-date{font-size:11px;color:#94A3B8;margin-top:2px}
.job-counts{display:flex;gap:10px;margin-top:6px}
.job-count{font-size:11px;font-weight:600;display:flex;align-items:center;gap:4px}
.job-count.ok{color:#059669}
.job-count.err{color:#DC2626}
.template-card{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px;margin-bottom:12px}
.template-title{font-size:13px;font-weight:700;color:#1E293B;margin-bottom:8px;display:flex;align-items:center;gap:8px}
.template-cols{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.template-col{background:#EEF2FF;color:#1652CC;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;font-family:'DM Mono',monospace}
.template-col.required{background:#FEF2F2;color:#DC2626;border:1px solid #FECACA}
.col-hint{font-size:11px;color:#94A3B8;margin-top:8px;line-height:1.6}
.analytics-chip{display:inline-flex;align-items:center;font-size:11px;font-weight:700;padding:3px 9px;border-radius:20px}
.analytics-chip.good{background:#ECFDF5;color:#059669}
.analytics-chip.bad{background:#FEF2F2;color:#DC2626}

@media(max-width:700px){.prod-layout{flex-direction:column}.prod-sidebar{width:100%;min-width:unset;border-right:none;border-bottom:1px solid #E8EDF5;flex-direction:row;overflow-x:auto;padding:8px}.sidebar-section{display:flex;flex-wrap:wrap;gap:4px}.sidebar-section-label{display:none}.sidebar-divider{display:none}.sidebar-header{display:none}}
@media(max-width:600px){.kpi-grid{grid-template-columns:1fr}.form-grid-2,.form-grid-3{grid-template-columns:1fr}.prod-app{padding:10px}}

/* ── AI ENGINE STYLES ────────────────────────────────────────────────────── */
.ai-engine-wrap{padding:0}
.ai-pipeline-header{background:linear-gradient(135deg,#0D0D1A 0%,#1A0533 40%,#2D1B69 75%,#4C1D95 100%);padding:20px 24px;position:relative;overflow:hidden}
.ai-pipeline-header::before{content:'';position:absolute;top:-40px;right:-40px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,.2),transparent 70%)}
.ai-pipeline-header::after{content:'';position:absolute;bottom:-30px;left:30%;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(99,102,241,.15),transparent 70%)}
.ai-header-title{font-size:18px;font-weight:800;color:#fff;display:flex;align-items:center;gap:10px;position:relative;z-index:1}
.ai-header-sub{font-size:12px;color:rgba(255,255,255,.55);margin-top:4px;position:relative;z-index:1}
.ai-badge{display:inline-flex;align-items:center;gap:5px;background:rgba(167,139,250,.2);border:1px solid rgba(167,139,250,.4);color:#C4B5FD;font-size:10px;font-weight:700;padding:3px 9px;border-radius:20px;letter-spacing:.06em;text-transform:uppercase}

/* Pipeline steps */
.ai-pipeline-steps{display:flex;align-items:center;gap:0;padding:16px 24px;background:#fff;border-bottom:1px solid #F1F5F9;overflow-x:auto;flex-wrap:nowrap}
.ai-step{display:flex;align-items:center;gap:8px;flex-shrink:0}
.ai-step-node{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;border:1.5px solid #E2E8F0;background:#F8FAFC;cursor:pointer;transition:all .18s;white-space:nowrap}
.ai-step-node.active{background:linear-gradient(135deg,#EDE9FE,#DDD6FE);border-color:#8B5CF6;box-shadow:0 2px 12px rgba(139,92,246,.2)}
.ai-step-node.done{background:linear-gradient(135deg,#ECFDF5,#D1FAE5);border-color:#10B981}
.ai-step-node.locked{opacity:.45;cursor:not-allowed}
.ai-step-num{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;background:#E2E8F0;color:#64748B;flex-shrink:0}
.ai-step-node.active .ai-step-num{background:#7C3AED;color:#fff}
.ai-step-node.done .ai-step-num{background:#10B981;color:#fff}
.ai-step-label{font-size:12px;font-weight:700;color:#475569}
.ai-step-node.active .ai-step-label{color:#5B21B6}
.ai-step-node.done .ai-step-label{color:#059669}
.ai-step-arrow{color:#CBD5E1;font-size:18px;margin:0 4px;flex-shrink:0}

/* Upload zone - AI */
.ai-upload-zone{border:2.5px dashed #8B5CF6;border-radius:16px;padding:40px 24px;text-align:center;cursor:pointer;transition:all .2s;background:linear-gradient(135deg,#FAFAFF,#F5F3FF);position:relative;overflow:hidden}
.ai-upload-zone:hover,.ai-upload-zone.drag{border-color:#6D28D9;background:linear-gradient(135deg,#F5F3FF,#EDE9FE);box-shadow:0 4px 24px rgba(109,40,217,.12)}
.ai-upload-zone::before{content:'';position:absolute;top:-60px;right:-60px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,.08),transparent 70%)}
.ai-upload-icon{width:64px;height:64px;background:linear-gradient(135deg,#7C3AED,#5B21B6);border-radius:18px;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;color:#fff;font-size:28px;box-shadow:0 6px 20px rgba(124,58,237,.3)}
.ai-upload-title{font-size:16px;font-weight:800;color:#1E293B;margin-bottom:6px}
.ai-upload-sub{font-size:12.5px;color:#64748B;line-height:1.6;max-width:360px;margin:0 auto}
.ai-file-types{display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap}
.ai-file-chip{background:#EDE9FE;color:#6D28D9;font-size:10.5px;font-weight:700;padding:4px 12px;border-radius:20px;border:1px solid #DDD6FE}
.ai-file-chip.selected{background:#7C3AED;color:#fff;border-color:#7C3AED}
.ai-selected-file{background:linear-gradient(135deg,#ECFDF5,#D1FAE5);border:2px solid #10B981;border-radius:12px;padding:14px 18px;display:flex;align-items:center;gap:12px;margin-top:14px}
.ai-selected-icon{width:40px;height:40px;border-radius:10px;background:#10B981;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;flex-shrink:0}
.ai-selected-name{font-size:13px;font-weight:700;color:#065F46}
.ai-selected-size{font-size:11px;color:#059669;margin-top:2px}

/* Parsing animation */
.ai-parsing-wrap{padding:32px 24px;text-align:center}
.ai-parsing-orb{width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#4F46E5);margin:0 auto 20px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:32px;animation:aiPulse 1.6s ease-in-out infinite;box-shadow:0 0 0 0 rgba(124,58,237,.4)}
@keyframes aiPulse{0%,100%{box-shadow:0 0 0 0 rgba(124,58,237,.4);transform:scale(1)}50%{box-shadow:0 0 0 18px rgba(124,58,237,0);transform:scale(1.05)}}
.ai-parsing-title{font-size:16px;font-weight:800;color:#1E293B;margin-bottom:8px}
.ai-parsing-sub{font-size:12.5px;color:#64748B;margin-bottom:20px}
.ai-progress-track{height:6px;background:#EDE9FE;border-radius:10px;overflow:hidden;width:100%;max-width:320px;margin:0 auto}
.ai-progress-fill{height:100%;background:linear-gradient(90deg,#7C3AED,#4F46E5,#A78BFA);border-radius:10px;transition:width .4s ease;animation:aiShimmer 1.5s linear infinite;background-size:200% 100%}
@keyframes aiShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
.ai-steps-list{display:flex;flex-direction:column;gap:8px;max-width:320px;margin:16px auto 0;text-align:left}
.ai-step-item{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:8px;font-size:12px;font-weight:600}
.ai-step-item.done{background:#ECFDF5;color:#059669}
.ai-step-item.running{background:#EDE9FE;color:#7C3AED;animation:aiStepPulse 1s ease-in-out infinite}
.ai-step-item.pending{background:#F8FAFC;color:#94A3B8}
@keyframes aiStepPulse{0%,100%{opacity:1}50%{opacity:.6}}

/* Schema result */
.ai-schema-wrap{padding:20px 24px}
.ai-schema-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.ai-schema-title{font-size:14px;font-weight:800;color:#0F172A;display:flex;align-items:center;gap:8px}
.ai-detected-badge{background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff;font-size:10px;font-weight:700;padding:3px 10px;border-radius:20px}

.ai-category-detect{background:linear-gradient(135deg,#EDE9FE,#DDD6FE);border:1.5px solid #C4B5FD;border-radius:12px;padding:14px 18px;margin-bottom:16px;display:flex;align-items:center;gap:14px}
.ai-cat-icon{width:42px;height:42px;background:linear-gradient(135deg,#7C3AED,#5B21B6);border-radius:12px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;flex-shrink:0}
.ai-cat-name{font-size:15px;font-weight:800;color:#4C1D95}
.ai-cat-conf{font-size:11px;color:#6D28D9;margin-top:2px}

/* Attribute cards */
.ai-attrs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-bottom:16px}
.ai-attr-card{background:#fff;border:1.5px solid #E2E8F0;border-radius:12px;padding:12px 14px;position:relative;transition:all .15s}
.ai-attr-card:hover{border-color:#8B5CF6;box-shadow:0 2px 12px rgba(139,92,246,.12)}
.ai-attr-card.ai-generated{border-color:#C4B5FD;background:linear-gradient(135deg,#FAFAFF,#F5F3FF)}
.ai-attr-name{font-size:12px;font-weight:800;color:#1E293B;margin-bottom:4px;display:flex;align-items:center;gap:6px}
.ai-attr-type{font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;background:#EDE9FE;color:#6D28D9}
.ai-attr-sample{font-size:11px;color:#64748B;font-family:'DM Mono',monospace;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ai-attr-badge{position:absolute;top:8px;right:8px;font-size:9px;font-weight:700;padding:2px 6px;border-radius:20px}
.ai-attr-badge.req{background:#FEF2F2;color:#DC2626}
.ai-attr-badge.opt{background:#F0FDF4;color:#16A34A}

/* AI enrichment section */
.ai-enrich-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}
.ai-enrich-card{background:#fff;border:1.5px solid #E2E8F0;border-radius:12px;padding:14px}
.ai-enrich-card.purple{border-color:#C4B5FD;background:linear-gradient(135deg,#FAFAFF,#F5F3FF)}
.ai-enrich-card.green{border-color:#A7F3D0;background:linear-gradient(135deg,#F0FDF4,#DCFCE7)}
.ai-enrich-card.blue{border-color:#BFDBFE;background:linear-gradient(135deg,#EFF6FF,#DBEAFE)}
.ai-enrich-card.amber{border-color:#FDE68A;background:linear-gradient(135deg,#FFFBEB,#FEF3C7)}
.ai-enrich-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#94A3B8;margin-bottom:6px;display:flex;align-items:center;gap:6px}
.ai-enrich-content{font-size:12.5px;color:#1E293B;line-height:1.55;font-weight:500}
.ai-enrich-tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:4px}
.ai-enrich-tag{background:#EDE9FE;color:#6D28D9;font-size:10.5px;font-weight:600;padding:3px 9px;border-radius:20px}

/* Dynamic form preview */
.ai-form-preview{background:#fff;border:1.5px solid #E2E8F0;border-radius:14px;overflow:hidden;margin-bottom:16px}
.ai-form-preview-header{background:linear-gradient(135deg,#F8FAFC,#F1F5F9);padding:12px 16px;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;gap:8px}
.ai-form-preview-title{font-size:12px;font-weight:700;color:#475569}
.ai-dynamic-field{display:flex;flex-direction:column;gap:4px;margin-bottom:12px}
.ai-field-label{font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.04em;display:flex;align-items:center;gap:6px}
.ai-field-input{background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:8px;padding:8px 12px;font-size:12.5px;color:#94A3B8;font-family:'DM Sans',sans-serif}
.ai-field-select{background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:8px;padding:8px 12px;font-size:12.5px;color:#94A3B8;font-family:'DM Sans',sans-serif;appearance:none}

/* Product page preview */
.ai-product-page{background:#fff;border-radius:14px;border:1.5px solid #E2E8F0;overflow:hidden;margin-bottom:16px}
.ai-product-page-banner{background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 60%,#4F46E5 100%);height:8px}
.ai-product-page-body{padding:20px}
.ai-product-page-top{display:flex;gap:16px;margin-bottom:16px}
.ai-product-image-box{width:120px;height:120px;border-radius:12px;background:linear-gradient(135deg,#EDE9FE,#DDD6FE);display:flex;align-items:center;justify-content:center;font-size:40px;flex-shrink:0;border:2px solid #C4B5FD}
.ai-product-page-info{flex:1}
.ai-product-page-name{font-size:16px;font-weight:800;color:#0F172A;margin-bottom:4px}
.ai-product-page-code{font-size:11px;color:#94A3B8;font-family:'DM Mono',monospace;margin-bottom:8px}
.ai-product-page-tags{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px}
.ai-product-page-price{font-size:20px;font-weight:800;color:#059669}
.ai-product-page-mrp{font-size:12px;color:#94A3B8;text-decoration:line-through;margin-left:6px}
.ai-spec-table{width:100%;border-collapse:collapse;margin-top:12px}
.ai-spec-table tr:nth-child(even) td{background:#F8FAFC}
.ai-spec-table td{font-size:12px;padding:7px 10px;border-bottom:1px solid #F1F5F9;vertical-align:top}
.ai-spec-table td:first-child{font-weight:700;color:#475569;width:38%;white-space:nowrap}
.ai-spec-table td:last-child{color:#1E293B}

/* Actions bar */
.ai-actions-bar{display:flex;gap:10px;padding:16px 24px;background:#F8FAFC;border-top:1px solid #F1F5F9;flex-wrap:wrap}
.btn-ai{background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;padding:10px 20px;border-radius:10px;border:none;cursor:pointer;display:flex;align-items:center;gap:8px;transition:all .15s;box-shadow:0 4px 14px rgba(124,58,237,.28)}
.btn-ai:hover{background:linear-gradient(135deg,#6D28D9,#4338CA);transform:translateY(-1px);box-shadow:0 6px 20px rgba(124,58,237,.35)}
.btn-ai:disabled{opacity:.5;cursor:not-allowed;transform:none}
.btn-ai-outline{background:#fff;color:#7C3AED;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 18px;border-radius:10px;border:2px solid #C4B5FD;cursor:pointer;display:flex;align-items:center;gap:7px;transition:all .15s}
.btn-ai-outline:hover{background:#EDE9FE;border-color:#8B5CF6}

/* JSON preview modal */
.json-view{background:#0F172A;border-radius:10px;padding:16px;font-family:'DM Mono',monospace;font-size:11.5px;color:#94A3B8;line-height:1.7;overflow-x:auto;max-height:320px;overflow-y:auto}
.json-key{color:#93C5FD}
.json-str{color:#86EFAC}
.json-num{color:#FCA5A5}
.json-bool{color:#FCD34D}
.json-null{color:#CBD5E1}

/* Variants table AI */
.ai-variant-row{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #F1F5F9;font-size:12.5px}
.ai-variant-row:last-child{border-bottom:none}
.ai-variant-swatch{width:20px;height:20px;border-radius:4px;border:1.5px solid #E2E8F0;flex-shrink:0}
.ai-seo-box{background:linear-gradient(135deg,#ECFDF5,#D1FAE5);border:1.5px solid #A7F3D0;border-radius:12px;padding:14px 16px;margin-bottom:14px}
.ai-seo-label{font-size:10px;font-weight:700;color:#059669;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}
.ai-seo-value{font-size:12.5px;color:#065F46;font-weight:600;line-height:1.5}
.ai-seo-slug{font-family:'DM Mono',monospace;font-size:11.5px;background:#D1FAE5;padding:4px 10px;border-radius:6px;color:#065F46;display:inline-block;margin-top:4px}

.tab-btn.ai-tab:hover,.tab-btn.ai-tab:hover .tab-icon-wrap{background:linear-gradient(135deg,#F5F3FF,#EDE9FE);color:#7C3AED}
.tab-btn.ai-tab.active{background:linear-gradient(135deg,#EDE9FE,#DDD6FE);color:#6D28D9}
.tab-btn.ai-tab.active .tab-icon-wrap{background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff!important}
.tab-btn.ai-tab.active .tab-badge{background:#7C3AED;color:#fff}
.ai-glow-dot{width:6px;height:6px;border-radius:50%;background:#7C3AED;animation:aiDotPulse 1.8s ease-in-out infinite}
@keyframes aiDotPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(0.7)}}
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const AC = ["#1D4ED8", "#7C3AED", "#059669", "#D97706", "#0891B2", "#DB2777"];
const gcol = n => AC[(n?.charCodeAt(0) || 0) % AC.length];

function Badge({ children, color = "slate" }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}
function Loading() {
  return <div className="loading-state"><span className="spin">{Ic.spin}</span> Loading…</div>;
}
function EmptyState({ icon, title, desc }) {
  return (
    <div className="empty-state">
      <div className="empty-icon-wrap">{icon}</div>
      <div className="empty-title">{title}</div>
      {desc && <div className="empty-desc">{desc}</div>}
    </div>
  );
}
function Toast({ msg, severity, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3400); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast ${severity}`}>{msg}</div>;
}
function useNotify() {
  const [toast, setToast] = useState(null);
  const notify = (msg, severity = "success") => setToast({ msg, severity });
  const close = () => setToast(null);
  return { toast, notify, close };
}
function useModal(def) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(def);
  const openAdd = () => { setEditing(null); setForm({ ...def }); setOpen(true); };
  const openEdit = row => { setEditing(row); setForm({ ...row }); setOpen(true); };
  const close = () => setOpen(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return { open, editing, form, openAdd, openEdit, close, set };
}

function StatusBadge({ value }) {
  return value === "Active"
    ? <Badge color="green"><span className="badge-dot" style={{ background: "#059669" }} />Active</Badge>
    : value === "Inactive"
      ? <Badge color="red"><span className="badge-dot" style={{ background: "#DC2626" }} />Inactive</Badge>
      : <Badge color="slate">{value || "—"}</Badge>;
}
function BoolBadge({ value }) {
  return value ? <Badge color="green">Yes</Badge> : <Badge color="slate">No</Badge>;
}

// ─── Form primitives (defined outside component → no remount on re-render) ────
function FG({ label, req, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span>*</span>}</label>
      {children}
    </div>
  );
}
function FormInput({ value, onChange, placeholder, type = "text", disabled }) {
  return <input className="form-input" type={type} placeholder={placeholder} value={value ?? ""} onChange={onChange} disabled={disabled} style={disabled ? { background: "#F8FAFC", color: "#64748B", cursor: "not-allowed" } : undefined} />;
}
function FormTextarea({ value, onChange, placeholder }) {
  return <textarea className="form-textarea" placeholder={placeholder} value={value ?? ""} onChange={onChange} />;
}
function FormSelect({ value, onChange, opts, ph }) {
  return (
    <select className="form-select" value={value ?? ""} onChange={onChange}>
      <option value="">{ph}</option>
      {(opts || []).map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
function FormToggle({ checked, onChange, label }) {
  return (
    <label className="toggle-item">
      <input type="checkbox" className="toggle-input" checked={!!checked} onChange={onChange} />
      {label}
    </label>
  );
}
function FkSelect({ value, onChange, list, valField, labelFn, ph }) {
  const strVal = (value == null || value === "") ? "" : String(value);
  return (
    <select className="form-select" value={strVal} onChange={onChange}>
      <option value="">{ph}</option>
      {(list || []).map(x => {
        const v = String(x[valField ?? "id"]);
        return <option key={v} value={v}>{labelFn(x)}</option>;
      })}
    </select>
  );
}
// Shorthand helpers
const inp = (m, k, ph, t = "text") => <FormInput value={m.form[k]} onChange={e => m.set(k, e.target.value)} placeholder={ph} type={t} />;
const txta = (m, k, ph) => <FormTextarea value={m.form[k]} onChange={e => m.set(k, e.target.value)} placeholder={ph} />;
const sel = (m, k, opts, ph) => <FormSelect value={m.form[k]} onChange={e => m.set(k, e.target.value)} opts={opts} ph={ph} />;
const tog = (m, k, lbl) => <FormToggle checked={Boolean(m.form[k])} onChange={e => m.set(k, e.target.checked)} label={lbl} />;
const fksel = (m, k, list, vf, lfn, ph) => <FkSelect value={m.form[k]} onChange={e => m.set(k, e.target.value)} list={list} valField={vf} labelFn={lfn} ph={ph} />;

// ─── Org Assignment section (Product Master) ──────────────────────────────
// Shows the product's home org (implicit, from Product.accountId) plus any
// extra orgs assigned via "+ Org Assignment". Once a product/SKU has 2+
// assigned orgs, it becomes eligible for Inter-Org Transfer between them.
function OrgAssignmentSection({ productId, notify }) {
  const [rows, setRows] = useState([]);
  const [allOrgs, setAllOrgs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [pickOrgId, setPickOrgId] = useState("");

  const orgName = (orgId) => {
    const o = allOrgs.find(o => String(o.account_id) === String(orgId));
    return o ? (o.companyName || o.workspace || o.name || `Org #${orgId}`) : `Org #${orgId}`;
  };

  const load = async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const [assignRes, orgRes] = await Promise.all([
        api.get(`/api/products/${productId}/org-assignments`),
        api.get("/api/organizations/switch-list"),
      ]);
      setRows(Array.isArray(assignRes.data) ? assignRes.data : []);
      setAllOrgs(Array.isArray(orgRes.data) ? orgRes.data : []);
    } catch {
      notify("Failed to load org assignments", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [productId]);

  const assignedOrgIds = new Set(rows.map(r => String(r.orgId)));
  const availableOrgs = allOrgs.filter(o => !assignedOrgIds.has(String(o.account_id)));

  const handleAssign = async () => {
    if (!pickOrgId) return;
    try {
      await api.post(`/api/products/${productId}/org-assignments`, {
        orgId: pickOrgId,
        orgName: orgName(pickOrgId),
        assignedBy: localStorage.getItem("username") || localStorage.getItem("fullName") || "",
      });
      notify("Org assigned to product");
      setAdding(false);
      setPickOrgId("");
      load();
    } catch (e) {
      notify(e?.response?.data?.message || "Failed to assign org", "error");
    }
  };

  const handleRemove = async (orgId) => {
    try {
      await api.delete(`/api/products/${productId}/org-assignments/${orgId}`);
      notify("Org assignment removed");
      load();
    } catch {
      notify("Failed to remove org assignment", "error");
    }
  };

  return (
    <>
      <div className="sec-divider">Org Assignment</div>
      <div style={{ fontSize: 12.5, color: "#64748B", margin: "-6px 0 14px" }}>
        The org this product was created in is assigned by default. Assign it to more orgs so its SKUs
        become visible there too, and it becomes eligible for Inter-Org Transfer.
      </div>

      <div style={{ border: "1.5px solid #E2E8F0", borderRadius: 12, overflow: "hidden", marginBottom: 12 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              <th style={{ textAlign: "left", padding: "9px 14px", fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>Org</th>
              <th style={{ textAlign: "left", padding: "9px 14px", fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>Type</th>
              <th style={{ textAlign: "right", padding: "9px 14px", fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} style={{ padding: 16, textAlign: "center", color: "#94A3B8" }}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={3} style={{ padding: 16, textAlign: "center", color: "#94A3B8" }}>No org assignments yet.</td></tr>
            ) : rows.map(r => (
              <tr key={r.isHomeOrg ? "home" : r.id} style={{ borderTop: "1px solid #F1F5F9" }}>
                <td style={{ padding: "9px 14px", fontWeight: 600, color: "#0F172A" }}>{orgName(r.orgId)}</td>
                <td style={{ padding: "9px 14px" }}>
                  {r.isHomeOrg
                    ? <span style={{ fontSize: 10.5, fontWeight: 700, color: "#1652CC", background: "#EEF2FF", padding: "3px 9px", borderRadius: 20 }}>Home Org</span>
                    : <span style={{ fontSize: 10.5, fontWeight: 700, color: "#15803D", background: "#DCFCE7", padding: "3px 9px", borderRadius: 20 }}>Assigned</span>}
                </td>
                <td style={{ padding: "9px 14px", textAlign: "right" }}>
                  {!r.isHomeOrg && (
                    <button
                      onClick={() => handleRemove(r.orgId)}
                      style={{ border: "none", background: "none", color: "#DC2626", cursor: "pointer", fontSize: 12.5, fontWeight: 600 }}
                    >
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adding ? (
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select className="form-select" style={{ maxWidth: 280 }} value={pickOrgId} onChange={e => setPickOrgId(e.target.value)}>
            <option value="">Select org…</option>
            {availableOrgs.map(o => (
              <option key={o.account_id} value={o.account_id}>{o.companyName || o.workspace || o.name}</option>
            ))}
          </select>
          <button className="btn-primary" style={{ fontSize: 12.5, padding: "7px 14px" }} onClick={handleAssign} disabled={!pickOrgId}>Add</button>
          <button className="btn-outline" style={{ fontSize: 12.5, padding: "7px 14px" }} onClick={() => { setAdding(false); setPickOrgId(""); }}>Cancel</button>
        </div>
      ) : (
        <button className="btn-outline" style={{ fontSize: 12.5, padding: "7px 14px" }} onClick={() => setAdding(true)}>
          {Ic.building} + Org Assignment
        </button>
      )}
    </>
  );
}

// ─── Modal wrapper ────────────────────────────────────────────────────────────
function Modal({ open, size = "md", onClose, icon, title, subtitle, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${size}`}>
        <div className="modal-header">
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">{icon}</div>
            <div>
              <div className="modal-hdr-title">{title}</div>
              {subtitle && <div className="modal-hdr-sub">{subtitle}</div>}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ic.x}</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

// ─── SimpleTab (generic CRUD table) ──────────────────────────────────────────
function SimpleTab({ title, icon, items = [], columns, getRow, onAdd, onEdit, onDel, nameKey, addLabel }) {
  const [search, setSearch] = useState("");
  const filtered = items.filter(r => String(r[nameKey] || "").toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <div className="sec-hdr">
        <div className="sec-title">
          <div className="sec-title-icon">{icon}</div>
          {title}
          <span className="tab-badge" style={{ marginLeft: 6 }}>{filtered.length}</span>
        </div>
        <div className="sec-right">
          <div className="search-wrap">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input className="search-input" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={onAdd}>{Ic.plus} {addLabel}</button>
        </div>
      </div>
      <div className="tbl-wrap">
        <table>
          <thead><tr>
            <th style={{ width: 40 }}>#</th>
            {columns.map(c => <th key={c}>{c}</th>)}
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={columns.length + 2}><EmptyState icon={icon} title={`No ${title.toLowerCase()} found`} /></td></tr>
              : filtered.map((r, i) => {
                const cells = getRow(r);
                return (
                  <tr key={r.id || i}>
                    <td className="num-cell">{i + 1}</td>
                    {cells.map((cell, j) => (
                      <td key={j}>
                        {typeof cell === "boolean"
                          ? <BoolBadge value={cell} />
                          : cell === "Active" || cell === "Inactive"
                            ? <StatusBadge value={cell} />
                            : <span>{cell ?? "—"}</span>}
                      </td>
                    ))}
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon-sm edit" onClick={() => onEdit(r)} title="Edit" style={{ color: "#1652CC" }}>{Ic.edit}</button>
                        <button className="btn-icon-sm del" onClick={() => onDel(r)} title="Delete" style={{ color: "#DC2626" }}>{Ic.trash}</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Category Tree Component ──────────────────────────────────────────────────
function CategoryTree({ categories, onAddRoot, onAddChild, onEdit, onDel }) {
  // Default: expand all nodes so subcategories are visible inline
  const initExpanded = () => {
    const m = {};
    categories.forEach(c => { m[c.id] = true; });
    return m;
  };
  const [expanded, setExpanded] = useState(initExpanded);
  const toggle = id => setExpanded(p => ({ ...p, [id]: !p[id] }));

  // Build tree: L1 roots
  const roots = categories.filter(c => !c.parentCategoryId);

  const levelLabel = (lvl) => {
    if (lvl === 1 || lvl === "1") return { text: "L1 Parent", cls: "cat-level-1" };
    if (lvl === 2 || lvl === "2") return { text: "L2 Child", cls: "cat-level-2" };
    return { text: "L3 Sub", cls: "cat-level-3" };
  };

  const renderNode = (cat, depth = 0) => {
    const children = categories.filter(c => c.parentCategoryId === cat.id || c.parentCategoryId === String(cat.id));
    const hasKids = children.length > 0;
    const isOpen = expanded[cat.id];
    const lv = levelLabel(cat.categoryLevel);

    return (
      <div key={cat.id} className="cat-node">
        <div className={`cat-node-row`} style={{ paddingLeft: depth * 16 + 8 }}>
          {/* Expand toggle */}
          <span
            className={`cat-node-expand${isOpen ? " open" : ""}`}
            onClick={() => hasKids && toggle(cat.id)}
            style={{ visibility: hasKids ? "visible" : "hidden" }}
          >{Ic.chevron}</span>

          {/* Level icon */}
          <span className="cat-node-icon">
            {cat.categoryLevel === 1 || cat.categoryLevel === "1" ? "🗂️"
              : cat.categoryLevel === 2 || cat.categoryLevel === "2" ? "📁"
                : "📄"}
          </span>

          {/* Name */}
          <span className="cat-node-name">{cat.categoryName}</span>

          {/* Meta */}
          <div className="cat-node-meta">
            <span className={`cat-level-badge ${lv.cls}`}>{lv.text}</span>
            <StatusBadge value={cat.status} />
            <div className="cat-node-actions">
              <button className="btn-icon-sm edit" onClick={() => onEdit(cat)} title="Edit" style={{ color: "#1652CC" }}>{Ic.edit}</button>
              <button className="btn-icon-sm del" onClick={() => onDel(cat)} title="Delete" style={{ color: "#DC2626" }}>{Ic.trash}</button>
            </div>
          </div>
        </div>

        {/* Children - always visible, toggle just collapses */}
        {hasKids && isOpen && (
          <div className="cat-children">
            {children.map(c => renderNode(c, depth + 1))}
          </div>
        )}

        {/* Add child button at L1 level — always visible */}
        {(cat.categoryLevel === 1 || cat.categoryLevel === "1") && (
          <div style={{ paddingLeft: (depth + 1) * 16 + 8, paddingTop: 4 }}>
            <button className="cat-add-child" onClick={() => onAddChild(cat, 2)} title="Add a child category (L2)">
              {Ic.plus} Add Sub Category
            </button>
          </div>
        )}

        {/* Add sub-child button at L2 level — always visible */}
        {(cat.categoryLevel === 2 || cat.categoryLevel === "2") && (
          <div style={{ paddingLeft: (depth + 1) * 16 + 8, paddingTop: 4 }}>
            <button className="cat-add-child" onClick={() => onAddChild(cat, 3)} title="Add a sub-category (L3)">
              {Ic.plus} Add Sub Category
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="sec-hdr">
        <div className="sec-title">
          <div className="sec-title-icon">{Ic.category}</div>
          Category Hierarchy
          <span className="tab-badge" style={{ marginLeft: 6 }}>{categories.length}</span>
        </div>
        <button className="btn-primary" onClick={onAddRoot}>{Ic.plus} Add Root Category</button>
      </div>

      <div className="cat-tree-wrap">
        {/* Legend */}
        <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
          <span className="cat-level-badge cat-level-1">L1 Parent — e.g. Fashion</span>
          <span className="cat-level-badge cat-level-2">L2 Child — e.g. Footwear</span>
          <span className="cat-level-badge cat-level-3">L3 Sub-Child — e.g. Sports Shoes</span>
        </div>

        {roots.length === 0
          ? <EmptyState icon={Ic.category} title="No categories yet" desc="Add your first root category" />
          : roots.map(r => renderNode(r, 0))
        }
      </div>
    </div>
  );
}

// ─── Bulk Upload Component ────────────────────────────────────────────────────
function BulkUpload({ jobs, onRefresh, notify }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploadType, setUploadType] = useState("excel"); // "excel"|"word"
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showTemplate, setShowTemplate] = useState(false);
  const fileRef = useRef();

  const EXCEL_COLS = [
    { name: "product_name", req: true },
    { name: "product_code", req: true },
    { name: "component_code", req: false },
    { name: "product_type", req: false },
    { name: "item_classification", req: false },
    { name: "status", req: false },
    { name: "launch_date", req: false },
    { name: "unit_of_measure", req: false },
    { name: "category_name", req: false },
    { name: "sub_category_name", req: false },
    { name: "sub_sub_category_name", req: false },
    { name: "brand_name", req: false },
    { name: "description", req: false },
    { name: "barcode", req: false },
    { name: "im_tax_rate", req: false },
    { name: "purchase_price", req: false },
    { name: "selling_price", req: false },
    { name: "min_order_qty", req: false },
    { name: "lead_time_days", req: false },
    { name: "shelf_life", req: false },
    { name: "item_weight", req: false },
    { name: "item_dimensions", req: false },
    { name: "aging_days_dead_stock", req: false },
    { name: "auto_gen_serial_format", req: false },
    { name: "hsn_code", req: false },
    { name: "gst_rate", req: false },
    { name: "country_of_origin", req: false },
    { name: "sku", req: false },
    { name: "color", req: false },
    { name: "size", req: false },
    { name: "material", req: false },
    { name: "mrp", req: false },
    { name: "sale_price", req: false },
    { name: "warehouse_id", req: false },
    { name: "qty_available", req: false },
    { name: "reorder_level", req: false },
    { name: "currency", req: false },
    { name: "is_service_product", req: false },
    { name: "batch_tracking", req: false },
    { name: "serial_tracking", req: false },
    { name: "expiry_tracking", req: false },
    { name: "sellable", req: false },
    { name: "shippable", req: false },
    { name: "web_enabled", req: false },
    { name: "pos_enabled", req: false },
  ];

  const handleFile = f => {
    if (!f) return;
    const nm = f.name.toLowerCase();
    if (uploadType === "excel" && !nm.endsWith(".xlsx") && !nm.endsWith(".xls")) {
      notify("Please upload a .xlsx or .xls file", "error"); return;
    }
    if (uploadType === "word" && !nm.endsWith(".docx")) {
      notify("Please upload a .docx file", "error"); return;
    }
    setSelectedFile(f);
  };

  const doUpload = async () => {
    if (!selectedFile) { notify("Please select a file first", "error"); return; }
    setUploading(true); setProgress(10);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const ep = uploadType === "excel" ? "/ProductBulkUpload/excel" : "/ProductBulkUpload/word";
      setProgress(40);
      const res = await api.post(ep, fd, { headers: { "Content-Type": "multipart/form-data" } });
      setProgress(100);
      const job = res.data;
      if (job.status === "COMPLETED")
        notify(`✅ Upload complete! ${job.successCount} products imported.`);
      else if (job.status === "PARTIAL")
        notify(`⚠️ Partial: ${job.successCount} ok, ${job.errorCount} errors.`, "warning");
      else
        notify(`❌ Upload failed. ${job.errorCount} errors.`, "error");
      setSelectedFile(null);
      onRefresh();
    } catch (e) {
      notify("Upload failed: " + (e?.response?.data?.message || e.message), "error");
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 1500);
    }
  };

  const statusColor = s =>
    s === "COMPLETED" ? "badge-green" : s === "FAILED" ? "badge-red" : s === "PARTIAL" ? "badge-amber" : "badge-blue";

  return (
    <div>
      <div className="sec-hdr">
        <div className="sec-title">
          <div className="sec-title-icon" style={{ background: "linear-gradient(135deg,#FFF1F2,#FFE4E6)", color: "#E11D48" }}>{Ic.upload}</div>
          Bulk Product Upload
        </div>
        <div className="sec-right">
          <button className="btn-outline" onClick={() => setShowTemplate(s => !s)}>
            {Ic.file} {showTemplate ? "Hide" : "View"} Template
          </button>
          <button className="btn-outline" onClick={onRefresh} style={{ gap: 6 }}>{Ic.refresh} Refresh</button>
        </div>
      </div>

      <div style={{ padding: "20px" }}>

        {/* Template Guide */}
        {showTemplate && (
          <div className="template-card">
            <div className="template-title">{Ic.file} Excel / Word Upload Template</div>
            <p className="col-hint">
              🔴 Required &nbsp;|&nbsp; ⬜ Optional &nbsp;|&nbsp;
              Category names are auto-created if not found. Brand name also auto-created.
              Warehouse ID must be an existing warehouse ID from the Warehouses tab.
            </p>
            <div className="template-cols">
              {EXCEL_COLS.map(c => (
                <span key={c.name} className={`template-col${c.req ? " required" : ""}`}>
                  {c.req ? "🔴 " : ""}{c.name}
                </span>
              ))}
            </div>
            <p className="col-hint" style={{ marginTop: 12 }}>
              <strong>Hierarchy example:</strong><br />
              category_name=Fashion → sub_category_name=Footwear → sub_sub_category_name=Sports Shoes<br />
              <strong>For Word (.docx):</strong> Put data in a table (first row = headers, subsequent rows = data).
            </p>
          </div>
        )}

        {/* File type selector */}
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          {[
            { k: "excel", label: "📊 Excel (.xlsx)", hint: "Bulk upload via spreadsheet" },
            { k: "word", label: "📝 Word (.docx)", hint: "Upload via Word table" },
          ].map(t => (
            <button
              key={t.k}
              onClick={() => { setUploadType(t.k); setSelectedFile(null); }}
              style={{
                flex: 1, padding: "12px 16px", borderRadius: 10, border: "2px solid", cursor: "pointer",
                fontFamily: "'DM Sans',sans-serif", textAlign: "left", transition: "all .15s",
                borderColor: uploadType === t.k ? "#1652CC" : "#E2E8F0",
                background: uploadType === t.k ? "#EEF2FF" : "#fff",
                color: uploadType === t.k ? "#1652CC" : "#475569",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 13 }}>{t.label}</div>
              <div style={{ fontSize: 11, opacity: .7, marginTop: 2 }}>{t.hint}</div>
            </button>
          ))}
        </div>

        {/* Drop zone */}
        <div
          className={`upload-zone${dragOver ? " dragging" : ""}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => fileRef.current?.click()}
        >
          <div className="upload-zone-icon">
            {uploadType === "excel" ? "📊" : "📝"}
          </div>
          <div className="upload-zone-title">
            {selectedFile
              ? <>✅ {selectedFile.name}</>
              : <>Drag & drop or click to browse</>}
          </div>
          <div className="upload-zone-sub">
            {uploadType === "excel"
              ? "Supports .xlsx and .xls files"
              : "Supports .docx files with a data table"}
          </div>
          <div className="upload-zone-types">
            <span className="type-chip">Category auto-created</span>
            <span className="type-chip">Brand auto-created</span>
            <span className="type-chip">SKU + Inventory mapped</span>
            <span className="type-chip">Pricing saved</span>
          </div>
          {progress > 0 && (
            <div className="upload-progress-bar">
              <div className="upload-progress-fill" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
        <input ref={fileRef} type="file"
          accept={uploadType === "excel" ? ".xlsx,.xls" : ".docx"}
          style={{ display: "none" }}
          onChange={e => handleFile(e.target.files?.[0])}
        />

        {/* Upload button */}
        <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
          <button className="btn-primary" style={{ padding: "10px 32px", fontSize: 14 }}
            onClick={doUpload} disabled={!selectedFile || uploading}>
            {uploading
              ? <><span className="spin">{Ic.spin}</span> Uploading…</>
              : <>{Ic.upload} Upload & Process</>}
          </button>
        </div>

        {/* Job history */}
        <div style={{ marginTop: 28 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12 }}>
            Upload History
          </div>
          {jobs.length === 0
            ? <EmptyState icon={Ic.file} title="No uploads yet" desc="Upload a file above to get started" />
            : jobs.map(j => (
              <div key={j.id} className="job-card">
                <div className={`job-icon ${j.fileType?.toLowerCase() === "excel" ? "excel" : "word"}`}>
                  {j.fileType?.toLowerCase() === "excel" ? "📊" : "📝"}
                </div>
                <div className="job-meta">
                  <div className="job-name">{j.fileName || "—"}</div>
                  <div className="job-date">
                    {j.uploadedAt ? new Date(j.uploadedAt).toLocaleString() : "—"}
                  </div>
                  <div className="job-counts">
                    {j.totalRows != null && <span className="job-count" style={{ color: "#475569" }}>📋 {j.totalRows} rows</span>}
                    {j.successCount > 0 && <span className="job-count ok">✅ {j.successCount} ok</span>}
                    {j.errorCount > 0 && <span className="job-count err">❌ {j.errorCount} errors</span>}
                  </div>
                </div>
                <Badge color={statusColor(j.status)}>{j.status}</Badge>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

// ─── Empty forms ──────────────────────────────────────────────────────────────
const E = {
  product: {
    id: null, parentProductId: "", categoryId: "", subCategoryId: "", subSubCategoryId: "", brandId: "", productCode: "", productName: "", productType: "", itemClassification: "", status: "Active", description: "", unitOfMeasure: "", isActive: true, launchDate: "", productImage: "", hsnCode: "", gstRate: "", countryOfOrigin: "", webEnabled: false, isServiceProduct: false,
    availableQuantity: "",
    // Enterprise Dynamic Tax Attributes
    isTaxApplicable: true,
    taxCategory: "STANDARD_RATED",
    taxCode: "GST-18",
    taxTreatment: "TAXABLE",
    isTaxInclusive: false,
    taxEffectiveFrom: "",
    taxEffectiveTo: "",
    taxOverrideAllowed: false,
    taxOverrideRate: "",
    // Merged from Item Master
    skuCode: "", subCategory: "", brand: "", itemType: "", imUom: "", imTaxRate: "", purchasePrice: "", sellingPrice: "", minOrderQty: "", leadTimeDays: "", shelfLife: "", batchTracking: false, serialTracking: false, expiryTracking: false, sellable: false, webshopEnabled: false, locatorEnabled: false, defaultSubinventoryId: "", defaultLocatorId: "", barcode: "", itemWeight: "", itemDimensions: "", imStatus: "ACTIVE", paywall: false
  },
  category: { id: null, parentCategoryId: "", categoryName: "", categoryLevel: "1", categoryType: "Parent", status: "Active" },
  brand: { id: null, brandName: "", status: "Active" },
  pricing: { id: null, productId: "", priceType: "", amount: "", currency: "INR", discountType: "", discountValue: "", taxPercentage: "", effectiveFrom: "", effectiveTo: "", status: "Active" },
  feature: { id: null, productId: "", featureName: "", featureCode: "", featureType: "", aiEnabled: false, automationEnabled: false, procurementRequired: false, description: "", status: "Active" },
  variant: { id: null, productId: "", sku: "", barcode: "", size: "", color: "", material: "", weight: "", mrp: "", salePrice: "", status: "Active" },
  b2b: { id: null, productId: "", businessSegment: "", industryVertical: "", deploymentType: "", tenantType: "", slaTier: "", complianceType: "", apiAccess: false, ssoEnabled: false, whiteLabelEnabled: false, userLimit: "", customPricing: false, procurementRequired: false, featureAccessConfig: "", status: "Active" },
  plan: { id: null, productId: "", planName: "", planCode: "", billingCycle: "", basePrice: "", currency: "INR", trialEnabled: false, trialDays: "", storageLimitGb: "", apiLimit: "", userLimit: "", featureAccessConfig: "", status: "Active" },
  tag: { id: null, tagName: "", tagType: "" },
  tagMap: { id: null, productId: "", tagId: "" },
  relation: { id: null, parentProductId: "", childProductId: "", relationshipType: "", dependencyRequired: false, displayOrder: "", description: "", effectiveFrom: "", effectiveTo: "" },
  warehouse: { id: null, warehouseName: "", location: "", status: "Active" },
  inventory: { id: null, productId: "", variantId: "", warehouseId: "", transactionType: "INITIAL", quantityAvailable: "", reservedQuantity: "", reorderLevel: "", transactionQty: "", transactionDirection: "+", transactionNote: "", rowLabel: "", rackLabel: "", binLabel: "", locationCode: "" },
};

// ═══════════════════════════════════════════════════════════════════════════════
// BULK UPLOAD TAB — Bulk Product Upload with format selection & history
// ═══════════════════════════════════════════════════════════════════════════════
function BulkUploadTab({ notify, bulkJobs, loadBulkJobs }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showTemplate, setShowTemplate] = useState(false);
  const fileRef = useRef();

  // ── Unified state: data files + column mapping + error reporting ──
  const [dataFile, setDataFile] = useState(null);         // .xlsx/.xls/.docx
  const [excelHeaders, setExcelHeaders] = useState([]);   // Raw headers from Excel
  const [excelRows, setExcelRows] = useState([]);         // Raw row objects from Excel
  const [colMapping, setColMapping] = useState({});       // { excelHeader: targetField }
  const [lastUploadResult, setLastUploadResult] = useState(null); // { job, errors }
  const [expandedJobErrors, setExpandedJobErrors] = useState({}); // { jobId: { open, loading, errors } }
  const [imgFiles, setImgFiles] = useState([]);           // Array of {file, productCode, preview, status}
  const [imgUploading, setImgUploading] = useState(false);
  const [imgUploadResults, setImgUploadResults] = useState(null);
  const imgFileRef = useRef();

  const TEMPLATE_COLUMNS = [
    { name: "product_name", required: true, type: "text" },
    { name: "product_code", required: true, type: "text" },
    { name: "component_code", required: false, type: "text" },
    { name: "product_type", required: false, type: "select" },
    { name: "item_classification", required: false, type: "select" },
    { name: "status", required: false, type: "select" },
    { name: "launch_date", required: false, type: "date" },
    { name: "unit_of_measure", required: false, type: "text" },
    { name: "category_name", required: false, type: "text" },
    { name: "sub_category_name", required: false, type: "text" },
    { name: "sub_sub_category_name", required: false, type: "text" },
    { name: "brand_name", required: false, type: "text" },
    { name: "description", required: false, type: "text" },
    { name: "barcode", required: false, type: "text" },
    { name: "im_tax_rate", required: false, type: "number" },
    { name: "purchase_price", required: false, type: "number" },
    { name: "selling_price", required: false, type: "number" },
    { name: "min_order_qty", required: false, type: "number" },
    { name: "lead_time_days", required: false, type: "number" },
    { name: "shelf_life", required: false, type: "number" },
    { name: "item_weight", required: false, type: "number" },
    { name: "item_dimensions", required: false, type: "text" },
    { name: "aging_days_dead_stock", required: false, type: "number" },
    { name: "auto_gen_serial_format", required: false, type: "text" },
    { name: "hsn_code", required: false, type: "text" },
    { name: "gst_rate", required: false, type: "number" },
    { name: "country_of_origin", required: false, type: "text" },
    { name: "sku", required: false, type: "text" },
    { name: "color", required: false, type: "text" },
    { name: "size", required: false, type: "text" },
    { name: "material", required: false, type: "text" },
    { name: "mrp", required: false, type: "number" },
    { name: "sale_price", required: false, type: "number" },
    { name: "warehouse_id", required: false, type: "text" },
    { name: "qty_available", required: false, type: "number" },
    { name: "reorder_level", required: false, type: "number" },
    { name: "currency", required: false, type: "select" },
    { name: "is_service_product", required: false, type: "boolean" },
    { name: "batch_tracking", required: false, type: "boolean" },
    { name: "serial_tracking", required: false, type: "boolean" },
    { name: "expiry_tracking", required: false, type: "boolean" },
    { name: "sellable", required: false, type: "boolean" },
    { name: "shippable", required: false, type: "boolean" },
    { name: "web_enabled", required: false, type: "boolean" },
    { name: "pos_enabled", required: false, type: "boolean" },
    { name: "paywall", required: false, type: "boolean" },
  ];

  // ── Download Template (Clean XLSX without image note row) ──
  const handleDownloadTemplate = () => {
    try {
      const headers = TEMPLATE_COLUMNS.map(c => c.name);
      const sampleRow = [
        "Nike Air Max", "NK-1001", "COMP-1001", "Stock Item", "Finished Good", "Active", "2026-01-01", "Pair",
        "Fashion", "Footwear", "Sports Shoes", "Nike",
        "Premium breathable mesh running shoes for athletics and training",
        "8901234567890", "18", "2500", "3999", "1", "7", "365", "0.5", "30x20x10", "90", "SN-{YYYY}-{SEQ5}",
        "64029910", "18", "India",
        "NK-1001-BK-8", "Black", "UK 8", "Mesh", "4999", "3999", "", "100", "10", "INR",
        "FALSE", "FALSE", "FALSE", "FALSE", "TRUE", "TRUE", "TRUE", "TRUE", "FALSE"
      ];

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([headers, sampleRow]);

      // Style header row width
      ws["!cols"] = headers.map(() => ({ wch: 22 }));
      XLSX.utils.book_append_sheet(wb, ws, "Products Template");
      XLSX.writeFile(wb, "product_bulk_upload_template.xlsx");
      notify("✅ Template downloaded!");
    } catch (e) {
      notify("❌ Download failed.", "error");
    }
  };

  // Auto-map Excel header to Product field
  const autoMapHeader = (rawHeader) => {
    const norm = String(rawHeader || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
    const exact = TEMPLATE_COLUMNS.find(c => c.name === norm);
    if (exact) return exact.name;
    const aliases = {
      name: "product_name",
      title: "product_name",
      item_name: "product_name",
      code: "product_code",
      item_code: "product_code",
      category: "category_name",
      sub_category: "sub_category_name",
      subcategory: "sub_category_name",
      brand: "brand_name",
      uom: "unit_of_measure",
      unit: "unit_of_measure",
      price: "selling_price",
      rate: "selling_price",
      cost: "purchase_price",
      gst: "gst_rate",
      tax: "gst_rate",
      hsn: "hsn_code",
      qty: "qty_available",
      quantity: "qty_available",
      stock: "qty_available",
      service_product: "is_service_product",
    };
    return aliases[norm] || "__CUSTOM__";
  };

  // ── Handle any dropped/selected file ──
  const handleAnyFile = async (file) => {
    if (!file) return;
    const nm = file.name.toLowerCase();
    const isImg = ["image/jpeg", "image/png", "image/webp"].includes(file.type) || /\.(jpg|jpeg|png|webp)$/.test(nm);
    const isExcel = nm.endsWith(".xlsx") || nm.endsWith(".xls");
    const isWord = nm.endsWith(".docx");
    if (isImg) {
      handleImgFiles([file]);
    } else if (isExcel) {
      setDataFile(file);
      setLastUploadResult(null);
      try {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
        if (!aoa || aoa.length < 2) {
          setExcelHeaders([]);
          setExcelRows([]);
          setColMapping({});
          notify("Excel file has no data rows.", "error");
          return;
        }
        const headers = aoa[0].map(h => String(h || "").trim()).filter(Boolean);
        const rows = [];
        for (let r = 1; r < aoa.length; r++) {
          const rowArr = aoa[r];
          if (!rowArr || rowArr.every(v => String(v ?? "").trim() === "")) continue;
          const firstCell = String(rowArr[0] ?? "").trim();
          if (firstCell.toUpperCase().startsWith("NOTE:")) continue;
          const obj = {};
          headers.forEach((h, idx) => {
            obj[h] = rowArr[idx] !== undefined && rowArr[idx] !== null ? String(rowArr[idx]).trim() : "";
          });
          rows.push(obj);
        }
        const initialMap = {};
        headers.forEach(h => { initialMap[h] = autoMapHeader(h); });
        setExcelHeaders(headers);
        setExcelRows(rows);
        setColMapping(initialMap);
        notify(`📊 Parsed ${rows.length} row(s) from ${file.name}. Review Data Mapping below and click Upload & Process.`);
      } catch (err) {
        setExcelHeaders([]);
        setExcelRows([]);
        setColMapping({});
        notify("Could not read Excel file. Please check the file format.", "error");
      }
    } else if (isWord) {
      setDataFile(file);
      setExcelHeaders([]);
      setExcelRows([]);
      setColMapping({});
      setLastUploadResult(null);
      notify(`📄 ${file.name} selected — click Upload & Process to submit.`);
    } else {
      notify("Supported: .xlsx, .xls, .docx, JPG, PNG, WebP", "error");
    }
  };

  const handleMultiDrop = (files) => {
    Array.from(files).forEach(f => handleAnyFile(f));
  };

  const toggleJobErrors = async (jobId) => {
    const cur = expandedJobErrors[jobId];
    if (cur?.open) {
      setExpandedJobErrors(prev => ({ ...prev, [jobId]: { ...cur, open: false } }));
      return;
    }
    setExpandedJobErrors(prev => ({ ...prev, [jobId]: { open: true, loading: true, errors: [] } }));
    try {
      const res = await api.get(`/ProductBulkUpload/${jobId}/errors`);
      setExpandedJobErrors(prev => ({
        ...prev,
        [jobId]: { open: true, loading: false, errors: Array.isArray(res.data) ? res.data : [] }
      }));
    } catch {
      setExpandedJobErrors(prev => ({
        ...prev,
        [jobId]: { open: true, loading: false, errors: [] }
      }));
    }
  };

  const handleUploadAll = async () => {
    let didAnything = false;
    // Upload data file first
    if (dataFile) {
      didAnything = true;
      let fileToUpload = dataFile;

      // If Excel headers were mapped client-side, validate & build mapped XLSX
      if (excelHeaders.length > 0 && excelRows.length > 0) {
        const mappedTargets = Object.values(colMapping);
        if (!mappedTargets.includes("product_name") || !mappedTargets.includes("product_code")) {
          notify("❌ Data Mapping Error: Both 'product_name' and 'product_code' must be mapped before uploading.", "error");
          return;
        }
        const activeCols = excelHeaders.filter(h => colMapping[h] && colMapping[h] !== "__SKIP__");
        const outHeaders = activeCols.map(h =>
          colMapping[h] === "__CUSTOM__" ? h.trim().toLowerCase().replace(/\s+/g, "_") : colMapping[h]
        );
        const outRows = excelRows.map(row => activeCols.map(h => row[h] ?? ""));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([outHeaders, ...outRows]);
        XLSX.utils.book_append_sheet(wb, ws, "Mapped Products");
        const wbBytes = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        const mappedName = dataFile.name.replace(/\.(xlsx|xls)$/i, "") + ".xlsx";
        fileToUpload = new File([wbBytes], mappedName, {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        });
      }

      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", fileToUpload);
        const res = await api.post("/ProductBulkUpload", formData, { headers: { "Content-Type": "multipart/form-data" } });
        const job = res.data || {};
        const st = (job.status || "").toUpperCase();
        let jobErrors = [];
        if ((st === "FAILED" || st === "PARTIAL") && job.id) {
          try {
            const errRes = await api.get(`/ProductBulkUpload/${job.id}/errors`);
            jobErrors = Array.isArray(errRes.data) ? errRes.data : [];
          } catch {}
        }
        setLastUploadResult({ job, errors: jobErrors });
        if (st === "COMPLETED") {
          notify(`✅ Successfully imported ${job.successCount ?? 0} product(s)!`);
          setDataFile(null);
          setExcelHeaders([]);
          setExcelRows([]);
          setColMapping({});
        } else if (st === "PARTIAL") {
          notify(`⚠️ Imported ${job.successCount ?? 0} product(s), ${job.errorCount ?? 0} row(s) failed. See error details below.`, "error");
        } else {
          notify("❌ Import failed. Check the user-friendly error details below.", "error");
        }
        loadBulkJobs?.();
      } catch (err) {
        const msg = err.response?.data?.error || err.response?.data?.message || err.message || "Spreadsheet upload failed.";
        setLastUploadResult({
          job: { status: "FAILED", fileName: dataFile.name, successCount: 0, errorCount: 1 },
          errors: [{ rowNumber: 1, errorMessage: msg }]
        });
        notify(`❌ ${msg}`, "error");
      } finally {
        setUploading(false);
      }
    }
    // Upload images
    const pending = imgFiles.filter(f => f.status === "pending");
    if (pending.length > 0) {
      didAnything = true;
      setImgUploading(true);
      let success = 0, failed = 0;
      const updated = [...imgFiles];
      for (let i = 0; i < updated.length; i++) {
        if (updated[i].status !== "pending") continue;
        updated[i] = { ...updated[i], status: "uploading" };
        setImgFiles([...updated]);
        try {
          const fd = new FormData();
          fd.append("images", updated[i].file);
          fd.append("productCode", updated[i].productCode);
          const res = await api.post("/ProductBulkUpload/images", fd, { headers: { "Content-Type": "multipart/form-data" } });
          updated[i] = { ...updated[i], status: "success", message: res.data?.message || "Uploaded" };
          success++;
        } catch (err) {
          updated[i] = { ...updated[i], status: "error", message: err?.response?.data?.error || "Upload failed" };
          failed++;
        }
        setImgFiles([...updated]);
      }
      setImgUploading(false);
      setImgUploadResults({ success, failed, total: pending.length });
      notify(failed === 0 ? `✅ All ${success} images uploaded!` : `⚠️ ${success} uploaded, ${failed} failed.`, failed > 0 ? "warn" : "success");
    }
    if (!didAnything) notify("Add files or images first.", "error");
  };

  // ── Image helpers ──
  const extractProductCodeFromFilename = (filename) => filename.replace(/\.[^.]+$/, "").split("_")[0];

  const handleImgFiles = (files) => {
    const valid = ["image/jpeg", "image/png", "image/webp"];
    const newEntries = Array.from(files)
      .filter(f => valid.includes(f.type))
      .map(f => ({
        file: f,
        productCode: extractProductCodeFromFilename(f.name),
        preview: URL.createObjectURL(f),
        status: "pending",
        message: "",
      }));
    if (newEntries.length === 0) { notify("Only JPG, PNG, WebP images are allowed.", "error"); return; }
    setImgFiles(prev => [...prev, ...newEntries]);
    setImgUploadResults(null);
  };

  const removeImgFile = (idx) => {
    setImgFiles(prev => { URL.revokeObjectURL(prev[idx].preview); return prev.filter((_, i) => i !== idx); });
  };

  const updateImgCode = (idx, code) => {
    setImgFiles(prev => prev.map((f, i) => i === idx ? { ...f, productCode: code } : f));
  };

  const isProcessing = uploading || imgUploading;
  const pendingImgs = imgFiles.filter(f => f.status === "pending").length;
  const hasAnything = !!dataFile || pendingImgs > 0;

  return (
    <div style={{ padding: "24px 20px", background: "#F0F4FA", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#0F172A", marginBottom: 2, display: "flex", alignItems: "center", gap: 8 }}>
            {Ic.upload} Bulk Product Upload
          </div>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>Upload spreadsheet + images together — everything processed in one go</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn-outline"
            onClick={() => setShowTemplate(!showTemplate)}
            style={{ padding: "8px 16px", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}
          >
            {showTemplate ? <>{Ic.x} Hide Template</> : <>{Ic.file} Show Template</>}
          </button>
          <button
            className="btn-outline"
            onClick={loadBulkJobs}
            style={{ padding: "8px 16px", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}
          >
            {Ic.refresh} Refresh
          </button>
        </div>
      </div>

      {/* ── Template Section ── */}
      {showTemplate && (
        <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 14, padding: "20px", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#0F172A", display: "flex", alignItems: "center", gap: 7 }}>
              {Ic.file} Excel / Word Upload Template
            </div>
            <button
              onClick={handleDownloadTemplate}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "linear-gradient(135deg,#059669,#047857)",
                color: "#fff", border: "none", borderRadius: 8,
                padding: "8px 16px", fontSize: 12, fontWeight: 700,
                cursor: "pointer", boxShadow: "0 2px 8px rgba(5,150,105,.25)"
              }}
            >
              {Ic.download} Download Template (.xlsx)
            </button>
          </div>

          <div style={{ display: "flex", gap: 12, marginBottom: 16, fontSize: 11, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#DC2626" }}>
              <span style={{ color: "#DC2626", fontWeight: 800 }}>●</span> Required
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#A78BFA" }}>
              <span style={{ color: "#A78BFA", fontWeight: 800 }}>●</span> Optional
            </div>
            <div style={{ color: "#64748B", marginLeft: "auto", maxWidth: 500, textAlign: "right" }}>
              Category names are auto-created if not found. Brand name also auto-created. Warehouse ID must be an existing warehouse ID from the Warehouses tab.
            </div>
          </div>

          <div style={{ overflowX: "auto", marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {TEMPLATE_COLUMNS.map((col) => (
                <div key={col.name} style={{
                  padding: "6px 12px", borderRadius: 6, fontSize: 11, fontWeight: 700,
                  color: col.required ? "#DC2626" : "#7C3AED",
                  background: col.required ? "#FEF2F2" : "#EDE9FE",
                  border: col.required ? "1px solid #FECACA" : "1px solid #C4B5FD",
                  fontFamily: "monospace", whiteSpace: "nowrap"
                }}>
                  {col.required && <span style={{ marginRight: 4 }}>●</span>}
                  {col.name}
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: "#F1F5F9", border: "1px solid #CBD5E1", borderRadius: 8, padding: "12px", marginBottom: 12, fontSize: 11, fontFamily: "monospace", color: "#475569" }}>
            <div style={{ fontWeight: 700, marginBottom: 6, color: "#0F172A" }}>Hierarchy example:</div>
            <div style={{ color: "#64748B", lineHeight: "1.6" }}>
              category_name=Fashion → sub_category_name=Footwear → sub_sub_category_name=Sports Shoes
            </div>
          </div>

          <div style={{ fontSize: 11, color: "#64748B", lineHeight: "1.8" }}>
            <strong style={{ color: "#0F172A" }}>For Word (.docx):</strong> Put data in a table (first row = headers, subsequent rows = data).
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          UNIFIED UPLOAD ZONE — spreadsheet + images together
      ══════════════════════════════════════════════════ */}
      <div style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 16, padding: "24px", marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#0F172A", marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
          📦 Upload Files &amp; Images
        </div>
        <div style={{ fontSize: 11, color: "#94A3B8", marginBottom: 16 }}>
          Drop everything here — spreadsheet (.xlsx / .xls / .docx) and product images (JPG, PNG, WebP) all at once
        </div>

        {/* Main drop zone */}
        <div
          style={{
            border: dragOver ? "2px solid #4F46E5" : "2px dashed #CBD5E1",
            borderRadius: 14, padding: "40px 24px", textAlign: "center",
            background: dragOver ? "#EEF2FF" : "#F8FAFC",
            cursor: "pointer", transition: "all .2s", marginBottom: 16
          }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleMultiDrop(e.dataTransfer.files); }}
          onClick={() => fileRef.current?.click()}
        >
          <div style={{ fontSize: 36, marginBottom: 10 }}>📂</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#0F172A", marginBottom: 6 }}>Drag &amp; drop or click to browse</div>
          <div style={{ fontSize: 12, color: "#94A3B8", marginBottom: 16 }}>Spreadsheets (.xlsx, .xls, .docx) + Product Images (JPG, PNG, WebP)</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            {["Category auto-created", "Brand auto-created", "SKU + Inventory mapped", "Pricing saved", "Images matched by code"].map((tag) => (
              <span key={tag} style={{ fontSize: 11, fontWeight: 700, color: "#4F46E5", background: "#EEF2FF", padding: "5px 12px", borderRadius: 20 }}>
                ✓ {tag}
              </span>
            ))}
          </div>
        </div>
        {/* Hidden inputs */}
        <input ref={fileRef} type="file" accept=".xlsx,.xls,.docx,image/jpeg,image/png,image/webp" multiple style={{ display: "none" }}
          onChange={(e) => { handleMultiDrop(e.target.files); e.target.value = ""; }} />
        <input ref={imgFileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple style={{ display: "none" }}
          onChange={(e) => { handleImgFiles(e.target.files); e.target.value = ""; }} />

        {/* Selected data file chip */}
        {dataFile && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8, background: "#EEF2FF",
            border: "1px solid #C7D2FE", borderRadius: 8, padding: "8px 14px", marginBottom: 16, fontSize: 12, fontWeight: 700, color: "#3730A3"
          }}>
            📊 {dataFile.name}
            <span style={{ fontSize: 11, fontWeight: 400, color: "#6366F1" }}>({(dataFile.size / 1024).toFixed(1)} KB · {excelRows.length} rows)</span>
            <button onClick={() => { setDataFile(null); setExcelHeaders([]); setExcelRows([]); setColMapping({}); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#DC2626", fontSize: 14, lineHeight: 1, padding: 0 }}>✕</button>
          </div>
        )}

        {/* Interactive Data / Column Mapping & Row Preview */}
        {excelHeaders.length > 0 && (
          <div style={{
            background: "#F8FAFC", border: "1.5px solid #C7D2FE", borderRadius: 12,
            padding: "16px 18px", marginBottom: 18
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: "#1E1B4B" }}>
                  🧭 Excel Column Data Mapping ({excelHeaders.length} columns · {excelRows.length} rows)
                </div>
                <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 2 }}>
                  Verify or adjust how your Excel columns map to Product fields before importing.
                </div>
              </div>
              {(!Object.values(colMapping).includes("product_name") || !Object.values(colMapping).includes("product_code")) && (
                <span style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA", padding: "5px 10px", borderRadius: 8, fontSize: 11.5, fontWeight: 700 }}>
                  ⚠ Map both product_name and product_code
                </span>
              )}
            </div>

            <div style={{
              display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 10, maxHeight: 260, overflowY: "auto", padding: "2px"
            }}>
              {excelHeaders.map((h) => {
                const mappedVal = colMapping[h] || "__CUSTOM__";
                const isReqTarget = mappedVal === "product_name" || mappedVal === "product_code";
                return (
                  <div key={h} style={{
                    background: "#FFFFFF", border: `1px solid ${isReqTarget ? "#818CF8" : "#E2E8F0"}`,
                    borderRadius: 8, padding: "8px 10px", display: "flex", flexDirection: "column", gap: 4
                  }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: "#334155", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      Excel: {h}
                    </div>
                    <select
                      value={mappedVal}
                      onChange={(e) => setColMapping(prev => ({ ...prev, [h]: e.target.value }))}
                      style={{
                        width: "100%", padding: "6px 8px", borderRadius: 6,
                        border: "1px solid #CBD5E1", fontSize: 12, fontWeight: 600,
                        color: mappedVal === "__SKIP__" ? "#94A3B8" : "#0F172A", background: "#fff"
                      }}
                    >
                      <option value="__CUSTOM__">Keep as Custom Attribute</option>
                      <option value="__SKIP__">-- Skip Column --</option>
                      {TEMPLATE_COLUMNS.map(tc => (
                        <option key={tc.name} value={tc.name}>
                          {tc.required ? `● ${tc.name} (Required)` : tc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>

            {excelRows.length > 0 && (
              <div style={{ marginTop: 12, overflowX: "auto" }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: "#475569", marginBottom: 6 }}>
                  Preview (First {Math.min(3, excelRows.length)} rows):
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5, background: "#fff", borderRadius: 8, overflow: "hidden" }}>
                  <thead>
                    <tr style={{ background: "#EEF2FF", color: "#3730A3", textAlign: "left" }}>
                      {excelHeaders.slice(0, 8).map(h => (
                        <th key={h} style={{ padding: "6px 8px", borderBottom: "1px solid #E2E8F0", whiteSpace: "nowrap" }}>
                          {colMapping[h] === "__SKIP__" ? `(${h} - skipped)` : (colMapping[h] === "__CUSTOM__" ? h : colMapping[h])}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {excelRows.slice(0, 3).map((r, ri) => (
                      <tr key={ri} style={{ borderBottom: "1px solid #F1F5F9" }}>
                        {excelHeaders.slice(0, 8).map(h => (
                          <td key={h} style={{ padding: "6px 8px", color: "#334155", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {r[h] || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* User-Friendly Upload Result & Row Error Banner */}
        {lastUploadResult && (
          <div style={{
            background: lastUploadResult.job?.status === "COMPLETED" ? "#ECFDF5" : "#FEF2F2",
            border: `1.5px solid ${lastUploadResult.job?.status === "COMPLETED" ? "#A7F3D0" : "#FECACA"}`,
            borderRadius: 12, padding: "14px 18px", marginBottom: 16
          }}>
            <div style={{
              fontSize: 13.5, fontWeight: 800,
              color: lastUploadResult.job?.status === "COMPLETED" ? "#065F46" : "#991B1B",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span>
                {lastUploadResult.job?.status === "COMPLETED"
                  ? `✅ Import Completed: ${lastUploadResult.job.successCount ?? 0} product(s) created.`
                  : `❌ Import ${lastUploadResult.job?.status || "FAILED"}: ${lastUploadResult.job?.successCount ?? 0} succeeded, ${lastUploadResult.job?.errorCount ?? 0} failed.`}
              </span>
              <button onClick={() => setLastUploadResult(null)} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 800, color: "#64748B" }}>✕</button>
            </div>
            {lastUploadResult.errors?.length > 0 && (
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6, maxHeight: 180, overflowY: "auto" }}>
                {lastUploadResult.errors.map((er, idx) => (
                  <div key={idx} style={{ background: "#FFFFFF", border: "1px solid #FECACA", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#991B1B" }}>
                    <strong>Row {er.rowNumber}:</strong> {er.errorMessage}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Image previews grid */}
        {imgFiles.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#0F172A" }}>
                🖼 {imgFiles.length} image{imgFiles.length !== 1 ? "s" : ""} selected
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => imgFileRef.current?.click()}
                  style={{ fontSize: 11, color: "#4F46E5", background: "#EEF2FF", border: "1px solid #C7D2FE", borderRadius: 6, padding: "5px 12px", cursor: "pointer", fontWeight: 700 }}
                >
                  + Add More
                </button>
                <button
                  onClick={() => { setImgFiles([]); setImgUploadResults(null); }}
                  style={{ fontSize: 11, color: "#DC2626", background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 6, padding: "5px 12px", cursor: "pointer", fontWeight: 700 }}
                >
                  Clear Images
                </button>
              </div>
            </div>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
              gap: 10, maxHeight: 380, overflowY: "auto", padding: "2px"
            }}>
              {imgFiles.map((item, idx) => (
                <div key={idx} style={{
                  background: "#F8FAFC",
                  border: item.status === "success" ? "2px solid #059669" : item.status === "error" ? "2px solid #DC2626" : "1px solid #E2E8F0",
                  borderRadius: 10, overflow: "hidden", position: "relative"
                }}>
                  {item.status !== "pending" && (
                    <div style={{
                      position: "absolute", top: 6, right: 6, zIndex: 2,
                      background: item.status === "success" ? "#059669" : item.status === "error" ? "#DC2626" : "#2563EB",
                      color: "#fff", fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 20
                    }}>
                      {item.status === "success" ? "✓ OK" : item.status === "error" ? "✗ ERR" : "⏳"}
                    </div>
                  )}
                  {item.status === "pending" && (
                    <button onClick={() => removeImgFile(idx)} style={{
                      position: "absolute", top: 6, left: 6, zIndex: 2,
                      background: "rgba(0,0,0,.5)", color: "#fff", border: "none",
                      borderRadius: "50%", width: 20, height: 20, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, padding: 0
                    }}>✕</button>
                  )}
                  <img src={item.preview} alt={item.file.name} style={{ width: "100%", height: 100, objectFit: "cover", display: "block" }} />
                  <div style={{ padding: "7px 7px 6px" }}>
                    <div style={{ fontSize: 9, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", marginBottom: 3 }}>Product Code</div>
                    <input
                      value={item.productCode}
                      onChange={(e) => updateImgCode(idx, e.target.value)}
                      disabled={item.status !== "pending"}
                      placeholder="e.g. NK-1001"
                      style={{
                        width: "100%", fontSize: 11, fontWeight: 700, color: "#0F172A",
                        background: item.status !== "pending" ? "#F1F5F9" : "#fff",
                        border: "1px solid #CBD5E1", borderRadius: 5, padding: "4px 7px",
                        fontFamily: "monospace", outline: "none", boxSizing: "border-box"
                      }}
                    />
                    {item.message && (
                      <div style={{ fontSize: 9, marginTop: 3, color: item.status === "success" ? "#059669" : "#DC2626", wordBreak: "break-all" }}>
                        {item.message}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload results banner */}
        {imgUploadResults && (
          <div style={{
            background: imgUploadResults.failed === 0 ? "#ECFDF5" : "#FFF7ED",
            border: imgUploadResults.failed === 0 ? "1px solid #A7F3D0" : "1px solid #FED7AA",
            borderRadius: 8, padding: "10px 16px", marginBottom: 14, fontSize: 12, fontWeight: 600,
            color: imgUploadResults.failed === 0 ? "#065F46" : "#92400E",
            display: "flex", alignItems: "center", gap: 8
          }}>
            {imgUploadResults.failed === 0 ? "✅" : "⚠️"}
            {imgUploadResults.success} of {imgUploadResults.total} images uploaded
            {imgUploadResults.failed > 0 && ` · ${imgUploadResults.failed} failed — check product codes above`}
          </div>
        )}

        {/* Upload & Process button */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={handleUploadAll}
            disabled={isProcessing || !hasAnything}
            style={{
              background: hasAnything ? "linear-gradient(135deg, #4F46E5, #1652CC)" : "#E2E8F0",
              color: hasAnything ? "#fff" : "#94A3B8",
              border: "none", padding: "12px 28px", borderRadius: 10, fontSize: 14, fontWeight: 700,
              cursor: (isProcessing || !hasAnything) ? "not-allowed" : "pointer",
              opacity: isProcessing ? 0.75 : 1,
              display: "inline-flex", alignItems: "center", gap: 8, transition: "all .2s"
            }}
          >
            {isProcessing
              ? <><span style={{ display: "inline-flex" }}>{Ic.spin}</span>Uploading...</>
              : <>📤 Upload &amp; Process {dataFile ? "1 file" : ""}{dataFile && pendingImgs > 0 ? " + " : ""}{pendingImgs > 0 ? `${pendingImgs} image${pendingImgs !== 1 ? "s" : ""}` : ""}</>
            }
          </button>
          {!hasAnything && (
            <div style={{ fontSize: 11, color: "#94A3B8" }}>Add a spreadsheet or images to get started</div>
          )}
        </div>
      </div>

      {/* ── Upload History ── */}
      <div style={{ background: "#fff", borderRadius: 14, padding: "24px", border: "1px solid #E2E8F0" }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 16 }}>
          📋 UPLOAD HISTORY
        </div>

        {bulkJobs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "32px 20px", color: "#94A3B8", fontSize: 12 }}>
            No uploads yet. Start by uploading a file above.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {bulkJobs.map((job, i) => {
              const st = (job.status || "").toUpperCase();
              const statusColor = st === "COMPLETED" ? "#059669" : st === "FAILED" ? "#DC2626" : st === "PARTIAL" ? "#D97706" : "#2563EB";
              const statusBg = st === "COMPLETED" ? "#ECFDF5" : st === "FAILED" ? "#FEF2F2" : st === "PARTIAL" ? "#FFFBEB" : "#EFF6FF";
              const statusLabel = st === "COMPLETED" ? "✓ COMPLETED" : st === "FAILED" ? "✗ FAILED" : st === "PARTIAL" ? "⚠ PARTIAL" : "⚡ PROCESSING";
              const ts = job.uploadedAt || job.createdAt;
              const totalRows = job.totalRows ?? job.totalItems ?? 0;
              const successCount = job.successCount ?? 0;
              const errorCount = job.errorCount ?? 0;
              const errState = expandedJobErrors[job.id];
              return (
                <div key={i} style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 10, padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
                      <div style={{ fontSize: 20 }}>📊</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{job.fileName || "upload.xlsx"}</div>
                        <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 2 }}>
                          {ts ? new Date(ts).toLocaleDateString() + " " + new Date(ts).toLocaleTimeString() : "—"}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 11, color: "#64748B" }}>
                        <span>📦 {totalRows} rows</span>
                        {st === "COMPLETED" || st === "PARTIAL" || st === "FAILED" ? (
                          <>
                            <span style={{ color: "#059669" }}>✓ {successCount}</span>
                            {errorCount > 0 && <span style={{ color: "#DC2626" }}>✗ {errorCount}</span>}
                          </>
                        ) : null}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {(st === "FAILED" || st === "PARTIAL") && job.id && (
                        <button
                          type="button"
                          onClick={() => toggleJobErrors(job.id)}
                          style={{
                            background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA",
                            borderRadius: 6, padding: "5px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer"
                          }}
                        >
                          {errState?.open ? "Hide Errors" : "View Errors"}
                        </button>
                      )}
                      <span style={{
                        background: statusBg, color: statusColor, fontSize: 11, fontWeight: 800,
                        padding: "6px 12px", borderRadius: 6, textTransform: "uppercase", whiteSpace: "nowrap"
                      }}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                  {errState?.open && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px dashed #CBD5E1" }}>
                      {errState.loading ? (
                        <div style={{ fontSize: 12, color: "#64748B" }}>Loading error details...</div>
                      ) : errState.errors.length === 0 ? (
                        <div style={{ fontSize: 12, color: "#991B1B" }}>
                          Import failed. Please ensure required columns (product_name, product_code) are present and unique.
                        </div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {errState.errors.map((er, ei) => (
                            <div key={ei} style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 6, padding: "6px 10px", fontSize: 11.5, color: "#991B1B" }}>
                              <strong>Row {er.rowNumber}:</strong> {er.errorMessage}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// AI ENGINE TAB — Full AI Product Pipeline
// Upload JSON/Excel → AI Parser → Schema Detection → Dynamic Fields → Preview
// ═══════════════════════════════════════════════════════════════════════════════
function AIEngineTab({ notify, products, categories, brands, onProductCreated }) {
  const [step, setStep] = useState(0); // 0=upload, 1=parsing, 2=schema, 3=enrich, 4=preview, 5=done
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState(null);
  const [parsedRows, setParsedRows] = useState([]); // all Excel rows for bulk save
  const [parseProgress, setParseProgress] = useState(0);
  const [parseSteps, setParseSteps] = useState([]);
  const [schema, setSchema] = useState(null);
  const [showJson, setShowJson] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveResults, setSaveResults] = useState(null); // {saved, failed, total}
  const fileRef = useRef();

  const PIPELINE_STEPS = [
    { label: "Upload File", icon: "📤" },
    { label: "AI Parsing", icon: "🧠" },
    { label: "Schema Detection", icon: "🔍" },
    { label: "AI Enrichment", icon: "✨" },
    { label: "Product Preview", icon: "📋" },
    { label: "Complete", icon: "✅" },
  ];

  // ── Read file content (XLSX → CSV text via SheetJS, JSON/CSV → plain text) ──
  const readFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      const nm = file.name.toLowerCase();

      if (nm.endsWith(".xlsx") || nm.endsWith(".xls")) {
        // Read as ArrayBuffer and parse with SheetJS
        reader.onload = async (e) => {
          try {
            const data = new Uint8Array(e.target.result);
            const wb = XLSX.read(data, { type: "array" });
            const ws = wb.Sheets[wb.SheetNames[0]];
            // Convert to array-of-objects so AI gets column names + all rows
            const rows = XLSX.utils.sheet_to_json(ws, { defval: "" });
            const csv = XLSX.utils.sheet_to_csv(ws);
            // Store structured rows separately for bulk save
            file._parsedRows = rows;
            resolve(csv);
          } catch (err) {
            reject(err);
          }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
      } else {
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
      }
    });

  const handleFile = async (f) => {
    if (!f) return;
    const nm = f.name.toLowerCase();
    const allowed = [".json", ".csv", ".xlsx", ".xls", ".txt"];
    if (!allowed.some((ext) => nm.endsWith(ext))) {
      notify("Supported formats: JSON, CSV, Excel, TXT", "error");
      return;
    }
    setSelectedFile(f);
    setParsedRows([]);
    setSaveResults(null);
    try {
      const text = await readFile(f);
      setFileContent(text);
      // After readFile, _parsedRows is set on file object by SheetJS branch
      if (f._parsedRows?.length) {
        setParsedRows(f._parsedRows);
      } else if (nm.endsWith(".json")) {
        try {
          const j = JSON.parse(text);
          setParsedRows(Array.isArray(j) ? j : [j]);
        } catch { setParsedRows([]); }
      } else if (nm.endsWith(".csv") || nm.endsWith(".txt")) {
        // parse CSV rows manually
        const lines = text.trim().split("\n").filter(Boolean);
        if (lines.length > 1) {
          const headers = lines[0].split(",").map(h => h.replace(/"/g, "").trim());
          const rows = lines.slice(1).map(line => {
            const vals = line.split(",").map(v => v.replace(/"/g, "").trim());
            return Object.fromEntries(headers.map((h, i) => [h, vals[i] || ""]));
          });
          setParsedRows(rows);
        }
      }
    } catch {
      setFileContent(`File: ${f.name} (${(f.size / 1024).toFixed(1)} KB)`);
    }
  };

  // ── Run AI Pipeline ──
  const runAIPipeline = async () => {
    if (!selectedFile) { notify("Please select a file first", "error"); return; }

    setStep(1);
    setParseProgress(0);
    setParseSteps([
      { label: "Reading file structure", status: "running" },
      { label: "Detecting product category", status: "pending" },
      { label: "Extracting attributes & schema", status: "pending" },
      { label: "Detecting variants & SKUs", status: "pending" },
      { label: "Generating AI enrichment", status: "pending" },
      { label: "Building dynamic UI schema", status: "pending" },
    ]);

    const progressTick = (pct, idx) =>
      new Promise((r) => {
        setTimeout(() => {
          setParseProgress(pct);
          setParseSteps((prev) =>
            prev.map((s, i) =>
              i < idx ? { ...s, status: "done" }
                : i === idx ? { ...s, status: "running" }
                  : s
            )
          );
          r();
        }, 600);
      });

    await progressTick(15, 0);
    await progressTick(30, 1);
    await progressTick(50, 2);
    await progressTick(65, 3);

    try {
      // ── Build accurate CSV from parsed rows (never use raw binary xlsx text) ──
      let fileSnippet;
      if (parsedRows.length > 0) {
        const headers = Object.keys(parsedRows[0]).join(",");
        const dataRows = parsedRows.map(r =>
          Object.values(r).map(v => String(v ?? "").replace(/,/g, ";")).join(",")
        ).join("\n");
        fileSnippet = `${headers}\n${dataRows}`;
      } else {
        fileSnippet = fileContent ? fileContent.substring(0, 4000) : `File: ${selectedFile.name}`;
      }

      const systemPrompt = `You are an AI Product Schema Engine. Extract ALL products from the data.

Return ONLY valid JSON (no markdown, no explanation):
{
  "detectedCategory": "Fashion",
  "categoryIcon": "👟",
  "confidence": 0.95,
  "brand": "Nike",
  "totalProducts": 5,
  "attributes": [
    {"name": "color", "label": "Color", "type": "text", "required": false, "sampleValue": "Black", "options": []},
    {"name": "size", "label": "Size", "type": "select", "required": false, "sampleValue": "9", "options": ["6","7","8","9","10","11"]},
    {"name": "material", "label": "Material", "type": "text", "required": false, "sampleValue": "Leather", "options": []},
    {"name": "weight", "label": "Weight", "type": "text", "required": false, "sampleValue": "0.9 kg", "options": []}
  ],
  "products": [
    {
      "productName": "EXACT name from data row",
      "productCode": "NK001",
      "description": "One sentence product description",
      "hsnCode": "64041190",
      "gstRate": 18,
      "countryOfOrigin": "Vietnam",
      "unitOfMeasure": "Pair",
      "status": "Active",
      "sku": "SKU001",
      "color": "White",
      "size": "9",
      "material": "Leather",
      "weight": "0.9 kg",
      "mrp": 7495,
      "salePrice": 6995,
      "currency": "INR"
    }
  ],
  "seo": {"title": "SEO title", "description": "150 char description", "slug": "collection-slug", "tags": ["tag1","tag2","tag3"]},
  "aiInsights": {"duplicateRisk": "low", "completenessScore": 90, "suggestedImprovements": ["Add product images","Verify pricing"]}
}

RULES:
1. Extract EVERY data row as a separate object in products array
2. Product names must be EXACTLY as written in the data (do not rename)
3. Map column names: product_name->productName, product_code->productCode, hsn_code->hsnCode, gst_rate->gstRate, country_of_origin->countryOfOrigin, unit_of_measure->unitOfMeasure, sale_price->salePrice`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: systemPrompt,
          messages: [
            {
              role: "user",
              content: `Extract all products from this data:\n\nFile: ${selectedFile.name} (${parsedRows.length} rows)\n\n${fileSnippet}`,
            },
          ],
        }),
      });

      const data = await response.json();
      const rawText = data.content?.find((b) => b.type === "text")?.text || "{}";

      let parsed;
      try {
        const cleaned = rawText.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = buildFallbackSchema(selectedFile.name);
      }

      await progressTick(80, 4);
      await progressTick(95, 5);

      setParseSteps((prev) => prev.map((s) => ({ ...s, status: "done" })));
      setParseProgress(100);

      setTimeout(() => {
        setSchema(parsed);
        setStep(2);
      }, 600);
    } catch (err) {
      await progressTick(80, 4);
      await progressTick(95, 5);
      setParseSteps((prev) => prev.map((s) => ({ ...s, status: "done" })));
      setParseProgress(100);
      setTimeout(() => {
        setSchema(buildFallbackSchema(selectedFile.name, parsedRows));
        setStep(2);
      }, 600);
    }
  };

  // Build fallback schema directly from parsedRows (used when AI call fails)
  const buildFallbackSchema = (filename, rows = []) => {
    const firstRow = rows[0] || {};
    const headers = Object.keys(firstRow);

    // Auto-detect attribute types from column names
    const typeMap = { mrp: "number", sale_price: "number", gst_rate: "number", qty_available: "number", reorder_level: "number", warehouse_id: "number", weight: "text", size: "select" };
    const selectOpts = { size: [...new Set(rows.map(r => String(r.size || r.Size || "")).filter(Boolean))] };

    const attributes = headers
      .filter(h => !["product_name", "product_code", "description", "status", "brand_name", "category_name", "sub_category_name", "sub_sub_category_name", "currency", "barcode", "warehouse_id", "reorder_level", "qty_available"].includes(h))
      .map(h => ({
        name: h,
        label: h.replace(/_/g, " ").replace(/\w/g, c => c.toUpperCase()),
        type: typeMap[h] || "text",
        required: ["sku", "product_name"].includes(h),
        sampleValue: String(firstRow[h] ?? ""),
        options: selectOpts[h] || [],
      }));

    // Build one product entry per row
    const products = rows.map(r => ({
      productName: String(r.product_name || r.productName || filename.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ")),
      productCode: String(r.product_code || r.productCode || `PROD-${Math.random().toString(36).slice(-4).toUpperCase()}`),
      description: String(r.description || ""),
      hsnCode: String(r.hsn_code || r.hsnCode || ""),
      gstRate: Number(r.gst_rate || r.gstRate || 18),
      countryOfOrigin: String(r.country_of_origin || "India"),
      unitOfMeasure: String(r.unit_of_measure || "Piece"),
      status: String(r.status || "Active"),
      sku: String(r.sku || ""),
      color: String(r.color || ""),
      size: String(r.size || ""),
      material: String(r.material || ""),
      weight: String(r.weight || ""),
      mrp: Number(r.mrp || 0),
      salePrice: Number(r.sale_price || r.salePrice || 0),
      currency: String(r.currency || "INR"),
    }));

    return {
      detectedCategory: "General Product",
      categoryIcon: "📦",
      confidence: 0.80,
      brand: String(firstRow.brand_name || ""),
      totalProducts: rows.length,
      attributes: attributes.length > 0 ? attributes : [
        { name: "color", label: "Color", type: "text", required: false, sampleValue: "" },
        { name: "size", label: "Size", type: "select", required: false, sampleValue: "", options: ["XS", "S", "M", "L", "XL"] },
      ],
      products,
      seo: { title: "", description: "", slug: "", tags: [] },
      aiInsights: { duplicateRisk: "low", completenessScore: rows.length > 0 ? 75 : 40, suggestedImprovements: ["Add product images", "Verify pricing"] },
    };
  };

  // ── Save ALL products from AI schema ──
  const saveFromAI = async () => {
    if (!schema) return;
    setSaving(true);
    setSaveResults(null);

    // Determine the list of products to save
    const productList = schema.products?.length > 0
      ? schema.products
      : [{ // single-product fallback
        productName: schema.productName || "AI Generated Product",
        productCode: schema.productCode || `AI-${Date.now()}`,
        description: schema.description || "",
        hsnCode: "",
        gstRate: schema.pricing?.gstRate || 18,
        countryOfOrigin: "India",
        unitOfMeasure: "",
        status: "Active",
      }];

    let saved = 0, failed = 0;
    const errors = [];

    for (const prod of productList) {
      try {
        const body = {
          productName: prod.productName || "AI Generated Product",
          productCode: prod.productCode || `AI-${Date.now().toString().slice(-5)}`,
          description: prod.description || "",
          status: prod.status || "Active",
          isActive: true,
          hsnCode: prod.hsnCode || "",
          gstRate: prod.gstRate || 18,
          countryOfOrigin: prod.countryOfOrigin || "India",
          unitOfMeasure: prod.unitOfMeasure || "",
          productType: prod.productType || "",
          itemClassification: prod.itemClassification || "",
        };
        await api.post("/Product", body);
        saved++;
      } catch (err) {
        failed++;
        errors.push(prod.productName);
      }
    }

    setSaveResults({ saved, failed, total: productList.length, errors });
    setStep(5);
    if (saved > 0) {
      notify(`✅ ${saved} of ${productList.length} products created successfully!`);
      onProductCreated?.();
    } else {
      notify(`❌ Failed to save products. Check backend.`, "error");
    }
    setSaving(false);
  };

  const resetPipeline = () => {
    setStep(0); setSelectedFile(null); setFileContent(null);
    setParseProgress(0); setParseSteps([]); setSchema(null);
    setParsedRows([]); setSaveResults(null);
  };

  // ── Color map for variants ──
  const COLOR_MAP = { black: "#1F2937", white: "#F9FAFB", red: "#EF4444", blue: "#3B82F6", green: "#22C55E", yellow: "#EAB308", purple: "#A855F7", pink: "#EC4899", orange: "#F97316", grey: "#9CA3AF", gray: "#9CA3AF" };
  const getSwatchColor = (colorName) => {
    if (!colorName) return "#E2E8F0";
    return COLOR_MAP[colorName.toLowerCase()] || "#8B5CF6";
  };

  // ── JSON syntax highlighter ──
  const highlightJson = (obj) => {
    const str = JSON.stringify(obj, null, 2);
    return str
      .replace(/("[\w]+")\s*:/g, '<span class="json-key">$1</span>:')
      .replace(/:\s*(".*?")/g, ': <span class="json-str">$1</span>')
      .replace(/:\s*(\d+\.?\d*)/g, ': <span class="json-num">$1</span>')
      .replace(/:\s*(true|false)/g, ': <span class="json-bool">$1</span>')
      .replace(/:\s*(null)/g, ': <span class="json-null">$1</span>');
  };

  return (
    <div className="ai-engine-wrap">

      {/* Pipeline header */}
      <div className="ai-pipeline-header">
        <div className="ai-header-title">
          {Ic.magic}
          AI Product Engine
          <span className="ai-badge">✦ Powered by Grok AI</span>
        </div>
        <div className="ai-header-sub">
          Upload any file → AI detects schema → Dynamic attributes → Product page generated automatically
        </div>
      </div>

      {/* Pipeline step indicator */}
      <div className="ai-pipeline-steps">
        {PIPELINE_STEPS.map((s, i) => (
          <div key={i} className="ai-step">
            <div className={`ai-step-node ${step === i ? "active" : step > i ? "done" : "locked"}`}>
              <div className="ai-step-num">
                {step > i ? "✓" : i + 1}
              </div>
              <span className="ai-step-label">{s.icon} {s.label}</span>
            </div>
            {i < PIPELINE_STEPS.length - 1 && <span className="ai-step-arrow">›</span>}
          </div>
        ))}
      </div>

      {/* ── STEP 0: Upload ── */}
      {step === 0 && (
        <div style={{ padding: "24px" }}>
          <div
            className={`ai-upload-zone${dragOver ? " drag" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => fileRef.current?.click()}
          >
            <div className="ai-upload-icon">🧠</div>
            <div className="ai-upload-title">Drop your product data file here</div>
            <div className="ai-upload-sub">
              Grok AI will automatically detect the product category, extract all attributes,
              generate variants, SEO metadata, and build a dynamic product form — no manual mapping needed.
            </div>
            <div className="ai-file-types">
              {["JSON", "CSV", "Excel (.xlsx)", "Text (.txt)"].map((t) => (
                <span key={t} className={`ai-file-chip${selectedFile && selectedFile.name.toLowerCase().includes(t.split(" ")[0].toLowerCase()) ? " selected" : ""}`}>{t}</span>
              ))}
            </div>

            {selectedFile && (
              <div className="ai-selected-file" onClick={(e) => e.stopPropagation()}>
                <div className="ai-selected-icon">
                  {selectedFile.name.endsWith(".json") ? "📋"
                    : selectedFile.name.endsWith(".csv") ? "📊"
                      : selectedFile.name.endsWith(".xlsx") || selectedFile.name.endsWith(".xls") ? "📊"
                        : "📄"}
                </div>
                <div>
                  <div className="ai-selected-name">{selectedFile.name}</div>
                  <div className="ai-selected-size">{(selectedFile.size / 1024).toFixed(1)} KB · Ready for AI analysis</div>
                </div>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept=".json,.csv,.xlsx,.xls,.txt" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files?.[0])} />

          {/* How it works */}
          <div style={{ marginTop: 24, background: "#F8FAFC", borderRadius: 12, padding: "16px 20px", border: "1px solid #E2E8F0" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12 }}>How the AI Engine Works</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 12 }}>
              {[
                { icon: "📤", label: "Upload", desc: "JSON / CSV / Excel with product data" },
                { icon: "🧠", label: "AI Parses", desc: "Grok AI detects structure, category & attributes" },
                { icon: "🔍", label: "Schema Built", desc: "Dynamic attribute engine creates form fields" },
                { icon: "✨", label: "AI Enriches", desc: "Generates SEO, tags, description, variants" },
                { icon: "📋", label: "Preview", desc: "Full product page rendered dynamically" },
                { icon: "💾", label: "Save", desc: "Product created in your database" },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 18, lineHeight: 1, marginTop: 2 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#1E293B" }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ai-actions-bar" style={{ marginTop: 16, borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <button className="btn-ai" onClick={runAIPipeline} disabled={!selectedFile}>
              {Ic.sparkle} Run AI Pipeline
            </button>
            {selectedFile && (
              <button className="btn-ai-outline" onClick={() => { setSelectedFile(null); setFileContent(null); }}>
                {Ic.x} Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── STEP 1: Parsing ── */}
      {step === 1 && (
        <div className="ai-parsing-wrap">
          <div className="ai-parsing-orb">🧠</div>
          <div className="ai-parsing-title">Grok AI is analyzing your file…</div>
          <div className="ai-parsing-sub">Detecting product category, attributes, variants, and generating enrichment data</div>
          <div className="ai-progress-track">
            <div className="ai-progress-fill" style={{ width: `${parseProgress}%`, backgroundImage: "linear-gradient(90deg, #7C3AED, #4F46E5, #A78BFA)" }} />
          </div>
          <div style={{ fontSize: 12, color: "#7C3AED", fontWeight: 700, marginTop: 8 }}>{parseProgress}%</div>
          <div className="ai-steps-list">
            {parseSteps.map((s, i) => (
              <div key={i} className={`ai-step-item ${s.status}`}>
                <span>{s.status === "done" ? "✅" : s.status === "running" ? "⚡" : "○"}</span>
                {s.label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── STEP 2: Schema Detected ── */}
      {step === 2 && schema && (
        <div className="ai-schema-wrap">
          {/* Category Detection */}
          <div className="ai-schema-header">
            <div className="ai-schema-title">
              {Ic.cpu} Schema Detected
              <span className="ai-detected-badge">AI Analyzed</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-ai-outline" style={{ fontSize: 11, padding: "5px 12px" }} onClick={() => setShowJson(!showJson)}>
                {Ic.json} {showJson ? "Hide" : "View"} JSON
              </button>
              <button className="btn-ai" style={{ fontSize: 11, padding: "6px 14px" }} onClick={() => setStep(3)}>
                {Ic.sparkle} Enrich with AI →
              </button>
            </div>
          </div>

          <div className="ai-category-detect">
            <div className="ai-cat-icon">{schema.categoryIcon || "📦"}</div>
            <div>
              <div className="ai-cat-name">Category: {schema.detectedCategory} · {schema.products?.length || 1} Products</div>
              <div className="ai-cat-conf">
                Brand: {schema.brand || "—"} · Confidence: {((schema.confidence || 0.85) * 100).toFixed(0)}% ·
                Completeness: {schema.aiInsights?.completenessScore || 75}%
              </div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <span className={`badge ${schema.aiInsights?.duplicateRisk === "high" ? "badge-red" : schema.aiInsights?.duplicateRisk === "medium" ? "badge-amber" : "badge-green"}`}>
                Duplicate Risk: {schema.aiInsights?.duplicateRisk || "low"}
              </span>
            </div>
          </div>

          {/* Detected Attributes */}
          <div style={{ marginBottom: 8, fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: ".06em" }}>
            Detected Attributes ({schema.attributes?.length || 0})
          </div>
          <div className="ai-attrs-grid">
            {(schema.attributes || []).map((attr, i) => (
              <div key={i} className={`ai-attr-card${i < 3 ? "" : " ai-generated"}`}>
                <span className={`ai-attr-badge ${attr.required ? "req" : "opt"}`}>
                  {attr.required ? "Required" : "Optional"}
                </span>
                <div className="ai-attr-name">
                  {attr.label || attr.name}
                  <span className="ai-attr-type">{attr.type}</span>
                </div>
                {attr.sampleValue && (
                  <div className="ai-attr-sample">e.g. {String(attr.sampleValue)}</div>
                )}
                {attr.options?.length > 0 && (
                  <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 4 }}>
                    Options: {attr.options.slice(0, 3).join(", ")}{attr.options.length > 3 ? "…" : ""}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* JSON Preview */}
          {showJson && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", marginBottom: 6 }}>AI-Generated Schema JSON</div>
              <div className="json-view" dangerouslySetInnerHTML={{ __html: highlightJson(schema) }} />
            </div>
          )}

          {/* AI Suggestions */}
          {schema.aiInsights?.suggestedImprovements?.length > 0 && (
            <div style={{ background: "#FFFBEB", border: "1.5px solid #FDE68A", borderRadius: 10, padding: "12px 14px", marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#92400E", marginBottom: 6 }}>💡 AI Suggestions</div>
              {schema.aiInsights.suggestedImprovements.map((s, i) => (
                <div key={i} style={{ fontSize: 12, color: "#78350F", marginBottom: 3 }}>• {s}</div>
              ))}
            </div>
          )}

          <div className="ai-actions-bar" style={{ borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <button className="btn-ai" onClick={() => setStep(3)}>{Ic.sparkle} Enrich {schema.products?.length || 1} Products →</button>
            <button className="btn-ai-outline" onClick={resetPipeline}>{Ic.refresh} Re-upload</button>
          </div>
        </div>
      )}

      {/* ── STEP 3: AI Enrichment ── */}
      {step === 3 && schema && (
        <div className="ai-schema-wrap">
          <div className="ai-schema-header">
            <div className="ai-schema-title">{Ic.sparkle} AI Enrichment</div>
            <button className="btn-ai" style={{ fontSize: 11, padding: "6px 14px" }} onClick={() => setStep(4)}>
              Preview Product Page →
            </button>
          </div>

          {/* SEO */}
          <div className="ai-seo-box">
            <div className="ai-seo-label">🔍 AI SEO Optimization</div>
            <div className="ai-seo-value" style={{ fontWeight: 800, fontSize: 14 }}>{schema.seo?.title || schema.detectedCategory + " Collection"}</div>
            <div className="ai-seo-value" style={{ marginTop: 6 }}>{schema.seo?.description || schema.products?.[0]?.description || "—"}</div>
            {schema.seo?.slug && <div className="ai-seo-slug">/{schema.seo.slug}</div>}
          </div>

          {/* Enrichment Grid */}
          <div className="ai-enrich-grid">
            {/* First product description */}
            <div className="ai-enrich-card purple">
              <div className="ai-enrich-label">{Ic.sparkle} First Product Description</div>
              <div className="ai-enrich-content">{schema.products?.[0]?.description || "—"}</div>
            </div>

            {/* Tags */}
            <div className="ai-enrich-card green">
              <div className="ai-enrich-label">🏷️ AI Tags</div>
              <div className="ai-enrich-tags">
                {(schema.seo?.tags || []).map((t, i) => (
                  <span key={i} className="ai-enrich-tag">{t}</span>
                ))}
                {(schema.seo?.tags || []).length === 0 && <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>}
              </div>
            </div>

            {/* Pricing from first product */}
            <div className="ai-enrich-card blue">
              <div className="ai-enrich-label">💰 Price Range</div>
              <div className="ai-enrich-content">
                {schema.products?.length > 1 ? (
                  <>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#059669" }}>
                      ₹{Math.min(...schema.products.map(p => Number(p.salePrice || 0)).filter(Boolean)).toLocaleString()}
                      {" – "}
                      ₹{Math.max(...schema.products.map(p => Number(p.salePrice || 0)).filter(Boolean)).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{schema.products.length} products</div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#059669" }}>
                      ₹{Number(schema.products?.[0]?.salePrice || 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>GST: {schema.products?.[0]?.gstRate || 18}%</div>
                  </>
                )}
              </div>
            </div>

            {/* Category path */}
            <div className="ai-enrich-card amber">
              <div className="ai-enrich-label">{Ic.category} Category & Brand</div>
              <div className="ai-enrich-content">
                <div style={{ fontSize: 14, fontWeight: 800 }}>{schema.categoryIcon} {schema.detectedCategory}</div>
                <div style={{ fontSize: 11, color: "#78350F", marginTop: 4 }}>
                  Brand: {schema.brand || "—"} · {schema.totalProducts || schema.products?.length || 1} products
                </div>
              </div>
            </div>
          </div>

          {/* ── ALL Detected Products Table ── */}
          {(schema.products?.length > 0) && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 8 }}>
                📦 All Detected Products ({schema.products.length})
              </div>
              <div style={{ background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: 12, overflow: "hidden" }}>
                {/* Table Header */}
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 0, padding: "8px 14px", background: "#F8FAFC", borderBottom: "1px solid #E2E8F0", fontSize: 10, fontWeight: 800, color: "#94A3B8", textTransform: "uppercase", letterSpacing: ".06em" }}>
                  <span>Product Name</span><span>Code</span><span>SKU</span><span>Color / Size</span><span>MRP</span><span>Sale Price</span>
                </div>
                {schema.products.map((p, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 0, padding: "10px 14px", borderBottom: i < schema.products.length - 1 ? "1px solid #F1F5F9" : "none", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>{p.productName}</div>
                      <div style={{ fontSize: 10.5, color: "#94A3B8" }}>{p.description?.substring(0, 40)}…</div>
                    </div>
                    <span style={{ fontSize: 11, fontFamily: "monospace", color: "#475569" }}>{p.productCode}</span>
                    <span style={{ fontSize: 11, fontFamily: "monospace", color: "#475569" }}>{p.sku || "—"}</span>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {p.color && <span className="badge badge-violet" style={{ fontSize: 9 }}>{p.color}</span>}
                      {p.size && <span className="badge badge-blue" style={{ fontSize: 9 }}>{p.size}</span>}
                    </div>
                    <span style={{ fontSize: 12, color: "#94A3B8", textDecoration: "line-through" }}>₹{Number(p.mrp || 0).toLocaleString()}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "#059669" }}>₹{Number(p.salePrice || 0).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Dynamic Form Fields — EDITABLE ── */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 8 }}>
              🔧 Dynamic Form Fields (Editable — applies to first product)
            </div>
            <div className="ai-form-preview">
              <div className="ai-form-preview-header">
                <span className="ai-detected-badge">Schema-Driven UI</span>
                <span className="ai-form-preview-title" style={{ marginLeft: 8 }}>
                  {schema.detectedCategory} · {schema.attributes?.length || 0} auto-detected fields
                </span>
              </div>
              <div style={{ padding: "14px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {(schema.attributes || []).map((attr, i) => (
                  <div key={i} className="ai-dynamic-field">
                    <label className="ai-field-label">
                      {attr.label || attr.name}
                      {attr.required && <span style={{ color: "#EF4444" }}>*</span>}
                      <span style={{ background: "#EDE9FE", color: "#7C3AED", fontSize: 9, padding: "1px 5px", borderRadius: 10 }}>{attr.type}</span>
                    </label>
                    {attr.type === "select" ? (
                      <select
                        className="form-select"
                        style={{ fontSize: 12.5, padding: "8px 12px", borderRadius: 8, border: "1.5px solid #E2E8F0", background: "#fff", fontFamily: "inherit" }}
                        defaultValue={attr.sampleValue || ""}
                        onChange={e => {
                          const updated = [...(schema.attributes)];
                          updated[i] = { ...updated[i], sampleValue: e.target.value };
                          setSchema(s => ({ ...s, attributes: updated }));
                        }}
                      >
                        {attr.options?.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : attr.type === "boolean" ? (
                      <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                        <input type="checkbox" defaultChecked={!!attr.sampleValue} style={{ width: 16, height: 16 }}
                          onChange={e => {
                            const updated = [...(schema.attributes)];
                            updated[i] = { ...updated[i], sampleValue: e.target.checked };
                            setSchema(s => ({ ...s, attributes: updated }));
                          }}
                        />
                        <span style={{ fontSize: 12, color: "#475569" }}>{attr.label}</span>
                      </label>
                    ) : attr.type === "number" ? (
                      <input
                        type="number"
                        className="form-input"
                        style={{ fontSize: 12.5, padding: "8px 12px", borderRadius: 8, border: "1.5px solid #C4B5FD", background: "#FAFAFF" }}
                        defaultValue={attr.sampleValue || ""}
                        placeholder={`Enter ${attr.label || attr.name}…`}
                        onChange={e => {
                          const updated = [...(schema.attributes)];
                          updated[i] = { ...updated[i], sampleValue: e.target.value };
                          setSchema(s => ({ ...s, attributes: updated }));
                        }}
                      />
                    ) : (
                      <input
                        type="text"
                        className="form-input"
                        style={{ fontSize: 12.5, padding: "8px 12px", borderRadius: 8, border: "1.5px solid #C4B5FD", background: "#FAFAFF" }}
                        defaultValue={attr.sampleValue || ""}
                        placeholder={`Enter ${attr.label || attr.name}…`}
                        onChange={e => {
                          const updated = [...(schema.attributes)];
                          updated[i] = { ...updated[i], sampleValue: e.target.value };
                          setSchema(s => ({ ...s, attributes: updated }));
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="ai-actions-bar" style={{ borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <button className="btn-ai" onClick={() => setStep(4)}>{Ic.flow} Preview & Save All {schema.products?.length || 1} Products →</button>
            <button className="btn-ai-outline" onClick={() => setStep(2)}>← Back to Schema</button>
          </div>
        </div>
      )}

      {/* ── STEP 4: Product Page Preview ── */}
      {step === 4 && schema && (
        <div className="ai-schema-wrap">
          <div className="ai-schema-header">
            <div className="ai-schema-title">{Ic.box} Preview — {schema.products?.length || 1} Products Ready to Save</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-ai-outline" style={{ fontSize: 11, padding: "5px 12px" }} onClick={() => setStep(3)}>← Back</button>
              <button className="btn-ai" style={{ fontSize: 12 }} onClick={saveFromAI} disabled={saving}>
                {saving
                  ? <><span className="spin">{Ic.spin}</span> Saving {schema.products?.length || 1} products…</>
                  : <>{Ic.check} Save All {schema.products?.length || 1} Products</>}
              </button>
            </div>
          </div>

          {/* Summary banner */}
          <div style={{ background: "linear-gradient(135deg,#EDE9FE,#DDD6FE)", border: "1.5px solid #C4B5FD", borderRadius: 12, padding: "14px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{schema.categoryIcon || "📦"}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#4C1D95" }}>{schema.detectedCategory} · {schema.brand || "—"}</div>
              <div style={{ fontSize: 12, color: "#6D28D9", marginTop: 2 }}>
                {schema.products?.length || 1} products detected · Confidence: {((schema.confidence || 0.85) * 100).toFixed(0)}%
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#7C3AED", textTransform: "uppercase" }}>Completeness</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#4C1D95" }}>{schema.aiInsights?.completenessScore || 80}%</div>
            </div>
          </div>

          {/* All products preview cards */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 10 }}>
              Product Preview ({schema.products?.length || 1} items)
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(schema.products || [{
                productName: schema.productName || "AI Generated Product",
                productCode: schema.productCode || "",
                description: schema.description || "",
                color: "", size: "", material: "", sku: "",
                mrp: schema.pricing?.mrp || 0, salePrice: schema.pricing?.salePrice || 0,
                countryOfOrigin: "India", hsnCode: "", gstRate: 18
              }]).map((p, i) => (
                <div key={i} className="ai-product-page" style={{ marginBottom: 0 }}>
                  <div className="ai-product-page-banner" />
                  <div className="ai-product-page-body" style={{ padding: "14px 16px" }}>
                    <div className="ai-product-page-top" style={{ gap: 12 }}>
                      <div className="ai-product-image-box" style={{ width: 64, height: 64, fontSize: 24 }}>{schema.categoryIcon || "📦"}</div>
                      <div className="ai-product-page-info">
                        <div className="ai-product-page-name" style={{ fontSize: 14 }}>{p.productName}</div>
                        <div className="ai-product-page-code">{p.productCode} {p.sku && `· SKU: ${p.sku}`}</div>
                        <div className="ai-product-page-tags">
                          <span className="badge badge-violet">{schema.detectedCategory}</span>
                          {p.color && <span className="badge badge-blue">{p.color}</span>}
                          {p.size && <span className="badge badge-slate">Size: {p.size}</span>}
                          {p.material && <span className="badge badge-amber">{p.material}</span>}
                          <span className="badge badge-green">Active</span>
                        </div>
                        <div>
                          <span className="ai-product-page-price" style={{ fontSize: 16 }}>₹{Number(p.salePrice || 0).toLocaleString()}</span>
                          {Number(p.mrp) > Number(p.salePrice) && (
                            <><span className="ai-product-page-mrp">₹{Number(p.mrp).toLocaleString()}</span>
                              <span className="badge badge-red" style={{ marginLeft: 6, fontSize: 9 }}>
                                {Math.round((1 - p.salePrice / p.mrp) * 100)}% OFF
                              </span></>
                          )}
                        </div>
                      </div>
                    </div>
                    {p.description && (
                      <div style={{ fontSize: 12, color: "#64748B", marginTop: 8, padding: "8px 10px", background: "#F8FAFC", borderRadius: 6, borderLeft: "3px solid #8B5CF6" }}>
                        {p.description}
                      </div>
                    )}
                    <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: 11, color: "#64748B", flexWrap: "wrap" }}>
                      {p.hsnCode && <span>HSN: <strong>{p.hsnCode}</strong></span>}
                      {p.gstRate && <span>GST: <strong>{p.gstRate}%</strong></span>}
                      {p.countryOfOrigin && <span>Origin: <strong>{p.countryOfOrigin}</strong></span>}
                      {p.unitOfMeasure && <span>Unit: <strong>{p.unitOfMeasure}</strong></span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SEO */}
          {schema.seo?.title && (
            <div style={{ marginBottom: 14, padding: "10px 12px", background: "#ECFDF5", borderRadius: 8, borderLeft: "3px solid #10B981" }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: "#059669", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>🔍 Collection SEO</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#065F46" }}>{schema.seo.title}</div>
              <div style={{ fontSize: 11, color: "#047857", marginTop: 2 }}>{schema.seo.description}</div>
            </div>
          )}

          <div className="ai-actions-bar" style={{ borderRadius: 12, border: "1px solid #E2E8F0" }}>
            <button className="btn-ai" onClick={saveFromAI} disabled={saving}>
              {saving
                ? <><span className="spin">{Ic.spin}</span> Saving {schema.products?.length || 1} products…</>
                : <>{Ic.check} Save All {schema.products?.length || 1} Products to Database</>}
            </button>
            <button className="btn-ai-outline" onClick={() => setStep(3)}>← Back to Enrichment</button>
            <button className="btn-ai-outline" onClick={resetPipeline}>{Ic.refresh} Start Over</button>
          </div>
        </div>
      )}

      {/* ── STEP 5: Done ── */}
      {step === 5 && (
        <div style={{ padding: "40px 24px", textAlign: "center" }}>
          {/* Success orb */}
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: saveResults?.failed === saveResults?.total ? "linear-gradient(135deg,#DC2626,#EF4444)" : "linear-gradient(135deg,#059669,#10B981)", margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, boxShadow: "0 6px 24px rgba(5,150,105,.3)" }}>
            {saveResults?.failed === saveResults?.total ? "❌" : "✅"}
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#0F172A", marginBottom: 8 }}>
            {saveResults?.saved > 0 ? `${saveResults.saved} Product${saveResults.saved > 1 ? "s" : ""} Created!` : "Save Failed"}
          </div>

          {/* Results breakdown */}
          {saveResults && (
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 20 }}>
              <div style={{ background: "#ECFDF5", border: "1.5px solid #A7F3D0", borderRadius: 12, padding: "12px 20px", minWidth: 90 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#059669" }}>{saveResults.saved}</div>
                <div style={{ fontSize: 11, color: "#059669", fontWeight: 700 }}>Saved</div>
              </div>
              {saveResults.failed > 0 && (
                <div style={{ background: "#FEF2F2", border: "1.5px solid #FECACA", borderRadius: 12, padding: "12px 20px", minWidth: 90 }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#DC2626" }}>{saveResults.failed}</div>
                  <div style={{ fontSize: 11, color: "#DC2626", fontWeight: 700 }}>Failed</div>
                </div>
              )}
              <div style={{ background: "#EDE9FE", border: "1.5px solid #C4B5FD", borderRadius: 12, padding: "12px 20px", minWidth: 90 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#7C3AED" }}>{saveResults.total}</div>
                <div style={{ fontSize: 11, color: "#7C3AED", fontWeight: 700 }}>Total</div>
              </div>
            </div>
          )}

          {/* Failed product names */}
          {saveResults?.errors?.length > 0 && (
            <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, padding: "12px 16px", marginBottom: 20, textAlign: "left", maxWidth: 400, margin: "0 auto 20px" }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#DC2626", marginBottom: 6 }}>Failed to save:</div>
              {saveResults.errors.map((e, i) => <div key={i} style={{ fontSize: 12, color: "#991B1B" }}>• {e}</div>)}
            </div>
          )}

          <div style={{ fontSize: 13, color: "#64748B", marginBottom: 24 }}>
            {saveResults?.saved > 0
              ? `${saveResults.saved} product${saveResults.saved > 1 ? "s have" : " has"} been added to your catalog via AI Engine.`
              : "Check backend connection and try again."}
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button className="btn-ai" onClick={resetPipeline}>{Ic.upload} Upload Another File</button>
            <button className="btn-ai-outline" onClick={() => setStep(4)}>← View Preview</button>
          </div>
        </div>
      )}

    </div>
  );
}

// ─── Dropdown Constants (dynamic via useLookup in component) ──────────────────
const GST_RATES = ["0", "5", "12", "18", "28"];
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "28", "30", "32", "34", "36", "38", "40", "42", "6", "7", "8", "9", "10", "11", "12"];
const COLOR_OPTIONS = ["Black", "White", "Navy Blue", "Red", "Green", "Grey", "Brown", "Yellow", "Pink", "Purple", "Orange", "Blue", "Maroon", "Beige", "Olive"];
const MATERIAL_OPTIONS = ["Cotton", "Polyester", "Leather", "Mesh", "Denim", "Linen", "Wool", "Nylon", "Silk", "Canvas", "Synthetic", "Rubber", "Foam"];
// Merged from Item Master
const ITEM_TYPES = ["RAW_MATERIAL", "SUBASSEMBLY", "FINISHED_GOOD", "TRADED_ITEM"];
const IM_UOM_OPTIONS = ["PCS", "KG", "LTR", "MTR", "BOX", "CARTON", "DOZEN", "PAIR", "SET", "PACK", "BAG", "ROLL", "SHEET", "TON", "GM", "ML", "CM", "INCH", "FEET", "UNIT"];
const IM_STATUSES = ["ACTIVE", "INACTIVE", "DISCONTINUED"];
const SEGMENT_CODES = [
  { code: "RET", name: "Retail" }, { code: "MAN", name: "Manufacturing" },
  { code: "EDU", name: "Education" }, { code: "HLT", name: "Healthcare" },
  { code: "LOG", name: "Logistics" }, { code: "FIN", name: "Finance" },
  { code: "TEC", name: "Technology" }, { code: "FMCG", name: "FMCG" },
];
const INDUSTRY_VERTICALS = {
  Retail: ["Fashion", "Electronics", "Grocery", "Furniture", "Sports", "Beauty", "Jewellery", "Automotive"],
  Manufacturing: ["Auto Parts", "Textiles", "Chemicals", "Machinery", "Packaging"],
  Education: ["K-12", "Higher Education", "EdTech", "Vocational", "Corporate Training"],
  Healthcare: ["Pharma", "Medical Devices", "Diagnostics", "Hospitals", "Wellness"],
  Logistics: ["Warehousing", "Last Mile", "Cold Chain", "Freight", "3PL"],
  Finance: ["Banking", "Insurance", "Fintech", "Wealth Management"],
  Technology: ["SaaS", "IT Services", "Hardware", "Cloud", "Cybersecurity"],
  FMCG: ["Food & Beverage", "Personal Care", "Homecare", "Baby Products"],
};
const SLA_TIERS = [
  { code: "G", name: "Gold", responseTime: "1hr", resolutionTime: "4hr" },
  { code: "S", name: "Silver", responseTime: "4hr", resolutionTime: "12hr" },
  { code: "B", name: "Bronze", responseTime: "12hr", resolutionTime: "48hr" },
];
const COMPLIANCE_TYPES = ["GST", "ISO 9001", "ISO 27001", "GDPR", "HIPAA", "SOC2", "PCI-DSS", "BIS", "FSSAI"];
const TAG_SCOPES = ["Global", "Category", "Sub Category", "Brand", "Product", "Variant"];
const OFFER_TYPES = ["Flat Discount", "Percentage Off", "Buy X Get Y", "Bundle Deal", "Cashback", "Flash Sale", "Clearance"];
const VARIANT_TYPE_OPTS = ["Size", "Color", "Material", "Weight", "Length", "Width", "Height", "Storage", "RAM", "Pattern", "Fit", "Capacity"];

export default function Product() {
  const getValues = getDropdownValues;

  const PRODUCT_STATUSES     = getValues("PRODUCT_STATUS");
  const PRODUCT_TYPES        = getValues("PRODUCT_TYPE");
  const ITEM_CLASSIFICATIONS = getValues("ITEM_CLASSIFICATION");
  const UOM_OPTIONS          = getValues("UOM");
  const PRICE_TYPES          = getValues("PRICE_TYPE");
  const FEATURE_TYPES        = getValues("FEATURE_TYPE");
  const DEPLOYMENT_TYPES     = getValues("DEPLOYMENT_TYPE");
  const TENANT_TYPES         = getValues("TENANT_TYPE");
  const BILLING_CYCLES       = getValues("BILLING_CYCLE");
  const RELATIONSHIP_TYPES   = getValues("RELATIONSHIP_TYPE");
  const TAG_TYPES            = getValues("TAG_TYPE");
  const DISCOUNT_TYPES       = getValues("DISCOUNT_TYPE");
  const CURRENCY_OPTIONS     = getValues("CURRENCY");
  const COUNTRY_OPTIONS      = getValues("COUNTRY");

  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const tabParam = searchParams.get("tab");
  const { toast, notify, close: closeToast } = useNotify();
  const [mainTab, setMainTab] = useState(() => {
    if (tabParam !== null && tabParam !== undefined) {
      const p = parseInt(tabParam, 10);
      if (!isNaN(p) && p !== 15) return p;
    }
    return 2;
  });

  useEffect(() => {
    if (tabParam !== null && tabParam !== undefined) {
      const p = parseInt(tabParam, 10);
      if (!isNaN(p)) {
        if (p === 15) setMainTab(2);
        else setMainTab(p);
      }
    }
  }, [tabParam]);

  const prodContentRef = useRef(null);
  useEffect(() => {
    if (prodContentRef.current) prodContentRef.current.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [mainTab]);

  // ── State for all entities ──
  const [products, setProducts] = useState([]);
  const [taxCodes, setTaxCodes] = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [qrModalProduct, setQrModalProduct] = useState(null);
  const [qrCopied, setQrCopied] = useState(false);
  const [scanInputVal, setScanInputVal] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
      }
    } catch {
      notify("Camera access not available. Please enter/scan code with barcode reader.", "warning");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const handleBarcodeScan = (scannedCode) => {
    const raw = (scannedCode || "").trim();
    if (!raw) return;
    const code = raw.toLowerCase();
    const found = products.find(p => {
      const s = (skuForProduct(p) || "").toLowerCase();
      const b = (p.barcode || "").toLowerCase();
      const pc = (p.productCode || "").toLowerCase();
      const pn = (p.productName || "").toLowerCase();
      const idStr = String(p.id || "").toLowerCase();
      return s === code || b === code || pc === code || idStr === code || pn.includes(code);
    });

    if (found) {
      stopCamera();
      setScannerOpen(false);
      setSearch(found.productName || found.productCode || raw);
      setPage(0);
      setMainTab(2);
      notify(`Matched Product: ${found.productName} (${found.productCode || skuForProduct(found) || ""})`, "success");
      setQrModalProduct(found);
    } else {
      notify(`No product matched code: "${raw}"`, "warning");
    }
  };

  const printProductLabel = (p) => {
    if (!p) return;
    const attachedTemplate = getAttachedTemplate(p.id, skuForProduct(p));
    if (attachedTemplate) {
      printCustomLabel({
        ...p,
        sku: skuForProduct(p),
        categoryName: catFullPath(p.categoryId, p.subCategoryId),
        brandName: brandName(p.brandId),
      }, attachedTemplate, notify);
      return;
    }
    const qrSvgElem = document.getElementById("product-qr-svg");
    const qrSvgHtml = qrSvgElem ? qrSvgElem.outerHTML : "";
    const barcodeSvgElem = document.getElementById("product-barcode-svg");
    const barcodeSvgHtml = barcodeSvgElem ? barcodeSvgElem.outerHTML : "";
    const sku = skuForProduct(p) || "—";
    const bar = p.barcode || p.productCode || sku || `PRD-${p.id}`;
    const cat = catFullPath(p.categoryId, p.subCategoryId) || brandName(p.brandId) || "Catalog Item";
    const price = Number(p.price || p.mrp || 0).toLocaleString("en-IN");

    const win = window.open("", "_blank", "width=420,height=600");
    if (!win) {
      notify("Please allow popups to print barcode labels", "warning");
      return;
    }
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Print Label - ${p.productName}</title>
  <style>
    @page {
      size: auto;
      margin: 6mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #FFFFFF;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 12px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .label-card {
      width: 290px;
      border: 2px dashed #475569;
      border-radius: 12px;
      padding: 16px 14px;
      text-align: center;
      background: #FFFFFF;
      margin: 0 auto;
    }
    .brand-tag {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #475569;
      border-bottom: 1px solid #CBD5E1;
      padding-bottom: 4px;
      margin-bottom: 12px;
    }
    .qr-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 8px;
      background: #FFFFFF;
      border: 1.5px solid #0F172A;
      border-radius: 10px;
      margin-bottom: 10px;
    }
    .qr-wrap svg {
      display: block;
      width: 140px;
      height: 140px;
    }
    .prod-title {
      font-size: 15px;
      font-weight: 800;
      color: #0F172A;
      line-height: 1.25;
      margin-bottom: 3px;
    }
    .prod-cat {
      font-size: 11px;
      color: #64748B;
      margin-bottom: 10px;
    }
    .barcode-box {
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      padding: 6px 8px;
      margin-bottom: 10px;
    }
    .barcode-box svg {
      display: block;
      margin: 0 auto;
      width: 190px;
      height: 36px;
    }
    .barcode-val {
      font-family: monospace;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: #0F172A;
      margin-top: 3px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      text-align: left;
      border-top: 1px solid #E2E8F0;
      padding-top: 8px;
    }
    .meta-item {
      background: #F1F5F9;
      border-radius: 6px;
      padding: 5px 8px;
    }
    .meta-lbl {
      font-size: 9px;
      font-weight: 700;
      color: #64748B;
      text-transform: uppercase;
    }
    .meta-val {
      font-size: 12px;
      font-weight: 800;
      color: #0F172A;
      font-family: monospace;
    }
    .meta-price {
      color: #059669;
    }
  </style>
</head>
<body>
  <div class="label-card">
    <div class="brand-tag">BIZCORE • PRODUCT LABEL</div>
    <div class="qr-wrap">
      ${qrSvgHtml}
    </div>
    <div class="prod-title">${p.productName}</div>
    <div class="prod-cat">${cat}</div>
    <div class="barcode-box">
      ${barcodeSvgHtml}
      <div class="barcode-val">${bar}</div>
    </div>
    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-lbl">SKU</div>
        <div class="meta-val">${sku}</div>
      </div>
      <div class="meta-item">
        <div class="meta-lbl">Price / MRP</div>
        <div class="meta-val meta-price">₹${price}</div>
      </div>
    </div>
  </div>
</body>
</html>`);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 350);
  };
  const [skuMasters, setSkuMasters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pricings, setPricings] = useState([]);
  const [features, setFeatures] = useState([]);
  const [variants, setVariants] = useState([]);
  const [b2bs, setB2bs] = useState([]);
  const [plans, setPlans] = useState([]);
  const [tags, setTags] = useState([]);
  const [tagMaps, setTagMaps] = useState([]);
  const [relations, setRelations] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [bulkJobs, setBulkJobs] = useState([]);
  // ── New PRD modules ──
  const [segments, setSegments] = useState([]);
  const [verticals, setVerticals] = useState([]);
  const [slaTiers, setSlaTiers] = useState([]);
  const [compliances, setCompliances] = useState([]);
  const [productFamilies, setProductFamilies] = useState([]);
  const [variantTypes, setVariantTypes] = useState([]);
  const [variantValues, setVariantValues] = useState([]);
  const [offers, setOffers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loyalty, setLoyalty] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingKey, setSavingKey] = useState(null);

  // ── Product list pagination + sort + viewMode ──
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(12);
  const [sortDir, setSortDir] = useState("newest");
  const [viewMode, setViewMode] = useState("table"); // Default is "table"
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "inactive"
  const [showLeftFilters, setShowLeftFilters] = useState(true);
  const [selectedCatIds, setSelectedCatIds] = useState([]);
  const [selectedBrandIds, setSelectedBrandIds] = useState([]);
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    if (!openMenuId) return;
    const onDocClick = () => setOpenMenuId(null);
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [openMenuId]);

  const toggleFilterVal = (setter, val) => {
    setPage(0);
    setter(prev => prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]);
  };
  const clearAllFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSelectedCatIds([]);
    setSelectedBrandIds([]);
    setSelectedFamilyId("");
    setSelectedTypes([]);
    setPage(0);
  };
  const duplicateProd = (p) => {
    prodModal.openAdd();
    prodModal.setForm({
      ...E.product,
      ...p,
      id: undefined,
      productName: `${p.productName || "Product"} (Copy)`,
      productCode: p.productCode ? `${p.productCode}-COPY` : "",
      componentCode: p.componentCode ? `${p.componentCode}-COPY` : "",
      sku: "",
      barcode: "",
    });
    setImagePreview(p.productImage ? (p.productImage.startsWith("data:") ? p.productImage : `${environment.backendUrl}${p.productImage}`) : null);
    setImageFile(null);
    notify(`Duplicated "${p.productName}" into Add Product form`);
  };

  // ── Product image ──
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imgUploading, setImgUploading] = useState(false);
  const fileRef = useRef();

  // ── Delete dialog ──
  // AFTER
  const [delState, setDelState] = useState({ target: null, name: "", onConfirm: null });
  const [deleting, setDeleting] = useState(false);
  const askDel = (target, name, onConfirm) => setDelState({
    target, name,
    onConfirm: async () => { setDeleting(true); try { await onConfirm(); } finally { setDeleting(false); } }
  });
  const closeDel = () => { setDelState({ target: null, name: "", onConfirm: null }); setDeleting(false); };

  // ── Modals ──
  const prodModal = useModal(E.product);
  const catModal = useModal(E.category);
  const brandModal = useModal(E.brand);
  const priceModal = useModal(E.pricing);
  const featModal = useModal(E.feature);
  const varModal = useModal(E.variant);
  const b2bModal = useModal(E.b2b);
  const planModal = useModal(E.plan);
  const tagModal = useModal(E.tag);
  const tmModal = useModal(E.tagMap);
  const relModal = useModal(E.relation);
  const whModal = useModal(E.warehouse);
  const invModal = useModal(E.inventory);
  // New PRD modals
  const segModal = useModal({ id: null, segmentCode: "", segmentName: "", description: "", status: "Active" });
  const vertModal = useModal({ id: null, verticalCode: "", verticalName: "", businessSegment: "", status: "Active" });
  const slaModal = useModal({ id: null, tierCode: "", tierName: "", responseTime: "", resolutionTime: "", status: "Active" });
  const compModal = useModal({ id: null, complianceName: "", description: "", status: "Active" });
  const famModal = useModal({ id: null, familyCode: "", familyName: "", categoryId: "", brandId: "", status: "Active" });
  const vtModal = useModal({ id: null, typeName: "", description: "", status: "Active" });
  const vvModal = useModal({ id: null, variantTypeId: "", valueName: "", displayOrder: "", status: "Active" });
  const offerModal = useModal({ id: null, offerCode: "", offerName: "", offerType: "", startDate: "", endDate: "", categoryId: "", brandId: "", productId: "", discountType: "", discountValue: "", status: "Active" });
  const couponModal = useModal({ id: null, couponCode: "", discountType: "", discountValue: "", maxDiscount: "", minCartValue: "", startDate: "", endDate: "", usageLimit: "", status: "Active" });
  const loyaltyModal = useModal({ id: null, brandId: "", productId: "", pointsPerUnit: "", tierName: "", status: "Active" });

  // Custom open for inventory edit — pre-populate productId from variant
  const openEditInv = (row) => {
    const v = variants.find(vv => vv.id == row.variantId);
    invModal.openEdit({ ...row, productId: v ? String(v.productId) : (row.productId || "") });
  };

  // ── Loaders ──
  const load = useCallback(async () => { try { setLoading(true); const r = await api.get("/Product"); setProducts(r.data || []); } catch { setProducts([]); } finally { setLoading(false); } }, []);
  const loadSkuMasters = useCallback(async () => { try { const r = await api.get("/sku-master"); setSkuMasters(r.data || []); } catch { setSkuMasters([]); } }, []);
  const loadCats = useCallback(async () => { try { const r = await api.get("/ProductCategory"); setCategories(r.data || []); } catch { setCategories([]); } }, []);
  const loadBrands = useCallback(async () => { try { const r = await api.get("/BrandMaster"); setBrands(r.data || []); } catch { setBrands([]); } }, []);
  const loadPricings = useCallback(async () => { try { const r = await api.get("/ProductPricing"); setPricings(r.data || []); } catch { setPricings([]); } }, []);
  const loadFeatures = useCallback(async () => { try { const r = await api.get("/ProductFeature"); setFeatures(r.data || []); } catch { setFeatures([]); } }, []);
  const loadVariants = useCallback(async () => { try { const r = await api.get("/ProductVariant"); setVariants(r.data || []); } catch { setVariants([]); } }, []);
  const loadB2bs = useCallback(async () => { try { const r = await api.get("/B2BProductConfig"); setB2bs(r.data || []); } catch { setB2bs([]); } }, []);
  const loadPlans = useCallback(async () => { try { const r = await api.get("/SubscriptionPlan"); setPlans(r.data || []); } catch { setPlans([]); } }, []);
  const loadTags = useCallback(async () => { try { const r = await api.get("/ProductTag"); setTags(r.data || []); } catch { setTags([]); } }, []);
  const loadTagMaps = useCallback(async () => { try { const r = await api.get("/ProductTagMapping"); setTagMaps(r.data || []); } catch { setTagMaps([]); } }, []);
  const loadRelations = useCallback(async () => { try { const r = await api.get("/ProductRelationship"); setRelations(r.data || []); } catch { setRelations([]); } }, []);
  const loadWarehouses = useCallback(async () => { try { const r = await api.get("/Warehouse"); setWarehouses(r.data || []); } catch { setWarehouses([]); } }, []);
  const loadInventory = useCallback(async () => { try { const r = await api.get("/ProductInventory"); setInventory(r.data || []); } catch { setInventory([]); } }, []);
  const loadAnalytics = useCallback(async () => { try { const r = await api.get("/ProductAnalytics"); setAnalytics(r.data || []); } catch { setAnalytics([]); } }, []);
  const loadBulkJobs = useCallback(async () => { try { const r = await api.get("/ProductBulkUpload"); setBulkJobs(r.data || []); } catch { setBulkJobs([]); } }, []);
  // New PRD loaders
  const loadSegments = useCallback(async () => { try { const r = await api.get("/BusinessSegment"); setSegments(r.data || []); } catch { setSegments([]); } }, []);
  const loadVerticals = useCallback(async () => { try { const r = await api.get("/IndustryVertical"); setVerticals(r.data || []); } catch { setVerticals([]); } }, []);
  const loadSlaTiers = useCallback(async () => { try { const r = await api.get("/SlaTier"); setSlaTiers(r.data || []); } catch { setSlaTiers([]); } }, []);
  const loadCompliances = useCallback(async () => { try { const r = await api.get("/ComplianceMaster"); setCompliances(r.data || []); } catch { setCompliances([]); } }, []);
  const loadFamilies = useCallback(async () => { try { const r = await api.get("/ProductFamily"); setProductFamilies(r.data || []); } catch { setProductFamilies([]); } }, []);
  const loadVarTypes = useCallback(async () => { try { const r = await api.get("/VariantTypeMaster"); setVariantTypes(r.data || []); } catch { setVariantTypes([]); } }, []);
  const loadVarValues = useCallback(async () => { try { const r = await api.get("/VariantValueMaster"); setVariantValues(r.data || []); } catch { setVariantValues([]); } }, []);
  const loadOffers = useCallback(async () => { try { const r = await api.get("/OfferMaster"); setOffers(r.data || []); } catch { setOffers([]); } }, []);
  const loadCoupons = useCallback(async () => { try { const r = await api.get("/OfferCoupon"); setCoupons(r.data || []); } catch { setCoupons([]); } }, []);
  const loadLoyalty = useCallback(async () => { try { const r = await api.get("/LoyaltyMaster"); setLoyalty(r.data || []); } catch { setLoyalty([]); } }, []);
  const loadTaxCodes = useCallback(async () => { try { const r = await api.get("/api/tax-engine/codes"); setTaxCodes(r.data || []); } catch { setTaxCodes([]); } }, []);

  useEffect(() => {
    load(); loadSkuMasters(); loadCats(); loadBrands(); loadPricings(); loadFeatures();
    loadVariants(); loadB2bs(); loadPlans(); loadTags(); loadTagMaps();
    loadRelations(); loadWarehouses(); loadInventory(); loadAnalytics(); loadBulkJobs();
    loadSegments(); loadVerticals(); loadSlaTiers(); loadCompliances(); loadFamilies();
    loadVarTypes(); loadVarValues(); loadOffers(); loadCoupons(); loadLoyalty(); loadTaxCodes();
  }, []);

  // ── Name resolvers ──
  const rName = (arr, id, f) => arr.find(x => x.id === id || x.id === Number(id))?.[f] || id || "—";
  const prodName = id => rName(products, id, "productName");
  const catName = id => rName(categories, id, "categoryName");
  const brandName = id => rName(brands, id, "brandName");
  const varName = id => rName(variants, id, "sku");
  const skuForProduct = p => skuMasters.find(s =>
    String(s.productId || "") === String(p.id)
    || (!s.productId && s.itemCode && p.productCode && s.itemCode === p.productCode)
    || (!s.productId && s.itemName && p.productName && s.itemName === p.productName)
  )?.skuCode || null;
  const whName = id => rName(warehouses, id, "warehouseName");
  const tagName = id => rName(tags, id, "tagName");

  // ── Derived category display (full path L1 > L2 > L3) ──
  const catFullPath = useCallback((catId, subCatId, subSubCatId) => {
    const parts = [];
    if (catId) parts.push(catName(catId));
    if (subCatId) parts.push(catName(subCatId));
    if (subSubCatId) parts.push(catName(subSubCatId));
    return parts.length ? parts.join(" → ") : "—";
  }, [categories]);

  // ── Filtered sub/sub-sub categories for cascading dropdowns ──
  const subCats = useMemo(() => categories.filter(c => c.parentCategoryId === Number(prodModal.form.categoryId) || c.parentCategoryId === prodModal.form.categoryId), [categories, prodModal.form.categoryId]);
  const subSubCats = useMemo(() => categories.filter(c => c.parentCategoryId === Number(prodModal.form.subCategoryId) || c.parentCategoryId === prodModal.form.subCategoryId), [categories, prodModal.form.subCategoryId]);

  // ── Image handlers ──
  const onImgSelect = e => {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { notify("Image must be under 5MB", "error"); return; }
    setImageFile(f);
    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target.result);
    reader.readAsDataURL(f);
  };
  const uploadImg = async pid => {
    if (!imageFile) return;
    setImgUploading(true);
    try {
      const fd = new FormData(); fd.append("image", imageFile);
      const res = await api.post(`/Product/${pid}/image`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      return res.data?.image_url;
    } catch { } finally { setImgUploading(false); }
  };

  const openAddProd = () => {
    prodModal.openAdd();
    prodModal.set("status", "Active");
    prodModal.set("isActive", true);
    prodModal.set("availableQuantity", "");
    prodModal.set("isTaxApplicable", true);
    prodModal.set("taxCategory", "STANDARD_RATED");
    prodModal.set("taxCode", "GST-18");
    prodModal.set("taxTreatment", "TAXABLE");
    prodModal.set("isTaxInclusive", false);
    prodModal.set("taxEffectiveFrom", "");
    prodModal.set("taxEffectiveTo", "");
    prodModal.set("taxOverrideAllowed", false);
    prodModal.set("taxOverrideRate", "");
    setImagePreview(null);
    setImageFile(null);
  };
  const openEditProd = p => {
    const isSrv = Boolean(p.isServiceProduct) || Boolean(p.serviceProduct) || String(p.isServiceProduct) === "true" || String(p.serviceProduct) === "true";
    const status = p.status || (p.isActive !== false ? "Active" : "Inactive");
    prodModal.openEdit({
      ...p,
      status,
      isActive: status === "Active",
      isServiceProduct: isSrv,
      serviceProduct: isSrv,
      availableQuantity: p.availableQuantity ?? "",
      isTaxApplicable: p.isTaxApplicable !== false,
      taxCategory: p.taxCategory || "STANDARD_RATED",
      taxCode: p.taxCode || "GST-18",
      taxTreatment: p.taxTreatment || "TAXABLE",
      isTaxInclusive: Boolean(p.isTaxInclusive),
      taxEffectiveFrom: p.taxEffectiveFrom || "",
      taxEffectiveTo: p.taxEffectiveTo || "",
      taxOverrideAllowed: Boolean(p.taxOverrideAllowed),
      taxOverrideRate: p.taxOverrideRate ?? ""
    });
    setImagePreview(p.productImage ? (p.productImage.startsWith("data:") ? p.productImage : `${environment.backendUrl}${p.productImage}`) : null);
    setImageFile(null);
  };

  // ── Save product ──
  const saveProd = async () => {
    if (!prodModal.form.productName?.trim()) { notify("Product name is required", "error"); return; }
    if (!prodModal.form.status?.trim()) { notify("Status is required", "error"); return; }
    const inputName = prodModal.form.productName.trim().toLowerCase();
    const inputCode = prodModal.form.productCode?.trim().toLowerCase();
    const currentId = prodModal.form.id;
    if (products.some(p => p.productName?.trim().toLowerCase() === inputName && p.id !== currentId)) {
      notify(`Product "${prodModal.form.productName.trim()}" already exists.`, "error"); return;
    }
    if (inputCode && products.some(p => p.productCode?.trim().toLowerCase() === inputCode && p.id !== currentId)) {
      notify(`Product with Code "${prodModal.form.productCode.trim()}" already exists.`, "error"); return;
    }
    setSaving(true);
    try {
      const body = { ...prodModal.form };
      const isSrv = Boolean(body.isServiceProduct);
      body.isServiceProduct = isSrv;
      body.serviceProduct = isSrv;
      body.isActive = body.status === "Active";
      if (body.productImage?.startsWith("data:")) delete body.productImage;
      // Convert empty strings to null for FK fields
      ["parentProductId", "categoryId", "subCategoryId", "subSubCategoryId", "brandId", "defaultSubinventoryId", "defaultLocatorId"].forEach(k => {
        if (body[k] === "") body[k] = null;
      });
      // Convert empty strings to null for numeric Item Master fields
      ["imTaxRate", "purchasePrice", "sellingPrice", "minOrderQty", "leadTimeDays", "shelfLife", "itemWeight", "availableQuantity"].forEach(k => {
        if (body[k] === "") body[k] = null;
      });
      if (!body.skuCode?.trim()) delete body.skuCode;
      if (!body.imStatus) body.imStatus = "ACTIVE";
      let pid;
      if (prodModal.editing) {
        await api.put(`/Product/${prodModal.form.id}`, body); pid = prodModal.form.id;
        if (imageFile) await uploadImg(pid);
        notify("Product updated successfully");
      } else {
        const res = await api.post("/Product", body); pid = res.data?.id;
        if (imageFile && pid) await uploadImg(pid);
        notify("Product added successfully");
        if (pid) {
          // Switch the same form into Edit mode (without closing) so
          // "Create SKU" / "Related Items Setup" become available immediately.
          prodModal.openEdit({ ...body, id: pid });
          load();
          return;
        }
      }
      prodModal.close(); load();
    } catch (err) {
      notify(err.response?.data?.message || err.message || "Error saving product", "error");
    } finally { setSaving(false); }
  };

  // ── Generic CRUD ──
  const gSave = async (ep, form, loader, modalClose, isEdit, key) => {
    setSavingKey(key || ep);
    try {
      if (isEdit) await api.put(`/${ep}/${form.id}`, form);
      else await api.post(`/${ep}`, form);
      loader(); modalClose(); notify(isEdit ? "Updated successfully" : "Saved successfully");
    } catch (err) {
      notify(err.response?.data?.message || err.message || "Error saving", "error");
    }
    finally { setSavingKey(null); }
  };
  const gDel = async (ep, target, loader, nameField) => {
    try {
      await api.delete(`/${ep}/${target.id}`);
      notify(`"${target[nameField] || "Record"}" deleted`, "warning"); loader();
    } catch { notify("Error deleting", "error"); }
    finally { closeDel(); }
  };

  // ── Category tree handlers ──
  const openAddCatRoot = () => { catModal.openAdd(); catModal.set("categoryLevel", "1"); catModal.set("categoryType", "Parent"); catModal.set("parentCategoryId", ""); };
  const openAddCatChild = (parent, level) => {
    catModal.openAdd();
    catModal.set("parentCategoryId", String(parent.id));
    catModal.set("categoryLevel", String(level));
    catModal.set("categoryType", level === 2 ? "Child" : "SubChild");
  };
  const saveCat = () => gSave("ProductCategory", catModal.form, loadCats, catModal.close, !!catModal.editing, "cat");

  // ── KPIs ──
  const totalCount = products.length;
  const activeCount = products.filter(p => p.status === "Active").length;
  const inactiveCount = products.filter(p => p.status === "Inactive").length;
  const lowInvCount = inventory.filter(i => i.quantityAvailable <= (i.reorderLevel || 0)).length;

  // ── Filtered + paginated products ──
  const filtered = products
    .filter(p => {
      const q = search.trim().toLowerCase();
      const matchSearch = !q
        || (p.productName || "").toLowerCase().includes(q)
        || (p.productCode || "").toLowerCase().includes(q)
        || (p.description || "").toLowerCase().includes(q)
        || (skuForProduct(p) || "").toLowerCase().includes(q)
        || (brandName(p.brandId) || p.brand || "").toLowerCase().includes(q)
        || (catFullPath(p.categoryId, p.subCategoryId, p.subSubCategoryId) || "").toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" ? true
        : statusFilter === "active" ? (p.status === "Active" || p.isActive === true || String(p.isActive) === "true")
          : statusFilter === "low" ? ((p.availableQuantity ?? 0) <= (p.reorderLevel || 25))
            : (p.status === "Inactive" || p.isActive === false || String(p.isActive) === "false");
      const matchCat = selectedCatIds.length === 0 || selectedCatIds.includes(String(p.categoryId || ""));
      const matchBrand = selectedBrandIds.length === 0 || selectedBrandIds.includes(String(p.brandId || ""));
      const matchFamily = !selectedFamilyId || String(p.productFamilyId || p.familyId || "") === String(selectedFamilyId);
      const matchType = selectedTypes.length === 0 || selectedTypes.includes(p.productType || "Standard");
      return matchSearch && matchStatus && matchCat && matchBrand && matchFamily && matchType;
    })
    .sort((a, b) => sortDir === "name-asc"
      ? (a.productName || "").localeCompare(b.productName || "")
      : sortDir === "name-desc"
        ? (b.productName || "").localeCompare(a.productName || "")
        : (b.id || 0) - (a.id || 0)); // default: newest product first
  const paginated = filtered.slice(page * rpp, (page + 1) * rpp);
  const totalPages = Math.ceil(filtered.length / rpp) || 1;

  // ── Tabs config ──
  const subCategoriesCount = categories.filter(c => c.categoryLevel === 2 || c.categoryLevel === "2" || c.categoryLevel === 3 || c.categoryLevel === "3").length;

  const TABS = [
    { label: "Bulk Upload", icon: Ic.upload, count: bulkJobs.length },          // 0  ← FIRST
    { label: "Dashboard", icon: Ic.chart, count: 0 },                         // 1
    { label: "Products", icon: Ic.box, count: products.length },           // 2
    { label: "Categories", icon: Ic.category, count: categories.length },         // 3
    { label: "Sub Categories", icon: Ic.layers, count: subCategoriesCount },        // 4
    { label: "Brands", icon: Ic.tag, count: brands.length },             // 5
    { label: "Product Family", icon: Ic.layers, count: productFamilies.length },    // 6
    { label: "Variants/SKU", icon: Ic.layers, count: variants.length },           // 7
    { label: "Variant Structure", icon: Ic.layers, count: variantTypes.length },       // 8
    { label: "Variant Values", icon: Ic.layers, count: variantValues.length },      // 9
    { label: "B2B Config", icon: Ic.building, count: b2bs.length },               // 10
    { label: "Business Segment", icon: Ic.building, count: segments.length },           // 11
    { label: "Industry Vertical", icon: Ic.flow, count: verticals.length },          // 12
    { label: "SLA Tier", icon: Ic.plan, count: slaTiers.length },           // 13
    { label: "Compliance", icon: Ic.check, count: compliances.length },        // 14
    { label: "Pricing", hidden: true, icon: Ic.dollar, count: 0 },           // 15
    { label: "Features", icon: Ic.zap, count: features.length },           // 16
    { label: "Plans", icon: Ic.plan, count: plans.length },              // 17
    { label: "Tags", icon: Ic.tag, count: tags.length },               // 18
    { label: "Tag Mapping", icon: Ic.link, count: tagMaps.length },            // 19
    { label: "Relationships", icon: Ic.link, count: relations.length },          // 20
    { label: "Warehouses", icon: Ic.warehouse, count: warehouses.length },         // 21
    { label: "Inventory", icon: Ic.box, count: inventory.length },          // 22
    { label: "Offers", icon: Ic.sparkle, count: offers.length },             // 23
    { label: "Coupons", icon: Ic.tag, count: coupons.length },            // 24
    { label: "Loyalty", icon: Ic.sparkle, count: loyalty.length },            // 25
    { label: "Analytics", icon: Ic.chart, count: analytics.length },          // 26
    { label: "AI Engine", icon: Ic.magic, count: 0 },                         // 27
    { label: "Hierarchy Report", icon: Ic.tree, count: 0 },                         // 28
    { label: "QR Center", icon: <QrCode2Icon style={{ fontSize: 16 }} />, count: 0 }, // 29
    { label: "SKU", icon: Ic.layers, count: skuMasters.length }, // 30
  ];

  // ══════════════════════════════════════════════════════════════════════════
  if (prodModal.open) {
    return (
      <>
        <style>{css}</style>
        <div className="prod-app">
          {/* ── Clean Enterprise SaaS Full-page Form Header ── */}
          <div className="prod-form-hdr">
            <div className="prod-form-hdr-left">
              <button type="button" className="prod-form-back" onClick={prodModal.close} title="Back to Products">
                {Ic.arrowLeft}
              </button>
              <div className="prod-clean-icon">{Ic.box}</div>
              <div>
                <div className="prod-form-hdr-title">{prodModal.editing ? "Edit Product" : "Create New Product"}</div>
                <div className="prod-form-hdr-sub">Configure enterprise catalog details, hierarchy, inventory &amp; commercial flags</div>
              </div>
            </div>
            <div className="prod-form-hdr-right">
              {prodModal.editing && (
                <button
                  type="button"
                  className="btn-saas-outline"
                  onClick={() => navigate("/related-item-setup", {
                    state: {
                      productId: prodModal.form.id,
                      productName: prodModal.form.productName,
                      productCode: prodModal.form.productCode,
                    },
                  })}
                >
                  {Ic.link} Related Items Setup
                </button>
              )}
              <button type="button" className="btn-saas-outline" onClick={prodModal.close}>Cancel</button>
              <button type="button" className="btn-saas-primary" onClick={saveProd} disabled={saving}>
                {saving ? <><span className="spin">{Ic.spin}</span> Saving…</> : (prodModal.editing ? "Update Product" : "Save Product")}
              </button>
            </div>
          </div>

          <div className="prod-fullpage-body">
            {/* Section 1: Product Image */}
            <div className="prod-form-sec sec-purple">
              <div className="prod-form-sec-title">
                <span>📸 Product Media & Visuals</span>
                <span className="sec-badge badge-violet">Optional</span>
              </div>
              <div className="img-upload-box" style={{ margin: 0 }}>
                <div className="img-preview-wrap" onClick={() => fileRef.current?.click()}>
                  {imagePreview ? <img src={imagePreview} alt="preview" /> : <div className="img-preview-inner">{Ic.camera}<p>Upload</p></div>}
                  {imgUploading && <div className="img-loading-overlay"><span className="spin">{Ic.spin}</span></div>}
                </div>
                <div>
                  <div className="img-info-title">{imagePreview ? "Image ready" : "No image uploaded"}</div>
                  <div className="img-info-sub">JPG, PNG or WebP · Max 5MB</div>
                  <div className="img-btns">
                    <button className="btn-primary" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => fileRef.current?.click()}>{Ic.camera} Browse</button>
                    {imagePreview && <button className="btn-outline" style={{ fontSize: 12 }} onClick={() => { setImagePreview(null); setImageFile(null); prodModal.set("productImage", ""); }}>Remove</button>}
                  </div>
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onImgSelect} />
              </div>
            </div>

            {/* Section 2: Basic Information */}
            <div className="prod-form-sec sec-blue">
              <div className="prod-form-sec-title">
                <span>📦 Core Product Details</span>
                <span className="sec-badge badge-blue">Required</span>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Product Code"><input className="form-input" placeholder="PROD-001" value={prodModal.form.productCode ?? ""} onChange={e => prodModal.set("productCode", e.target.value)} /></FG>
                <FG label="Component Code"><input className="form-input" placeholder="COMP-001" value={prodModal.form.componentCode ?? ""} onChange={e => prodModal.set("componentCode", e.target.value)} /></FG>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Product Name" req><input className="form-input" placeholder="e.g. Nike Air Max" value={prodModal.form.productName ?? ""} onChange={e => prodModal.set("productName", e.target.value)} /></FG>
                <FG label="Product Type">{sel(prodModal, "productType", PRODUCT_TYPES, "Select type")}</FG>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Item Classification">{sel(prodModal, "itemClassification", ITEM_CLASSIFICATIONS, "Select classification")}</FG>
                <FG label="Status" req>{sel(prodModal, "status", PRODUCT_STATUSES, "Select status")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Launch Date"><input className="form-input" type="date" value={prodModal.form.launchDate ?? ""} onChange={e => prodModal.set("launchDate", e.target.value)} /></FG>
                <FG label="Unit of Measure">{sel(prodModal, "unitOfMeasure", UOM_OPTIONS, "Select unit")}</FG>
              </div>
            </div>

            {/* Section 3: Category & Brand Hierarchy */}
            <div className="prod-form-sec sec-indigo">
              <div className="prod-form-sec-title">
                <span>🗂️ Category & Brand Hierarchy</span>
                <span className="sec-badge badge-blue">Classification</span>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="L1 Category (Parent)">
                  <select className="form-select" value={prodModal.form.categoryId ?? ""} onChange={e => { prodModal.set("categoryId", e.target.value); prodModal.set("subCategoryId", ""); prodModal.set("subSubCategoryId", ""); }}>
                    <option value="">— None —</option>
                    {categories.filter(c => !c.parentCategoryId).map(c => <option key={c.id} value={String(c.id)}>{c.categoryName}</option>)}
                  </select>
                </FG>
                <FG label="L2 Sub Category (Child)">
                  <select className="form-select" value={prodModal.form.subCategoryId ?? ""} onChange={e => { prodModal.set("subCategoryId", e.target.value); prodModal.set("subSubCategoryId", ""); }} disabled={!prodModal.form.categoryId}>
                    <option value="">— None —</option>
                    {subCats.map(c => <option key={c.id} value={String(c.id)}>{c.categoryName}</option>)}
                  </select>
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="L3 Sub-Sub Category">
                  <select className="form-select" value={prodModal.form.subSubCategoryId ?? ""} onChange={e => prodModal.set("subSubCategoryId", e.target.value)} disabled={!prodModal.form.subCategoryId}>
                    <option value="">— None —</option>
                    {subSubCats.map(c => <option key={c.id} value={String(c.id)}>{c.categoryName}</option>)}
                  </select>
                </FG>
                <FG label="Brand">{fksel(prodModal, "brandId", brands, "id", x => x.brandName, "— No Brand —")}</FG>
              </div>
            </div>

            {/* Section 4: Product Description */}
            <div className="prod-form-sec sec-teal">
              <div className="prod-form-sec-title">
                <span>📝 Product Overview & Description</span>
              </div>
              <div className="form-full">
                <FG label="Description">{txta(prodModal, "description", "Brief product description…")}</FG>
              </div>
            </div>

            {/* Section 5: Item Master & Pricing Details */}
            <div className="prod-form-sec sec-emerald">
              <div className="prod-form-sec-title">
                <span>💰 Item Master & Pricing Details</span>
                <span className="sec-badge badge-green">Inventory & Pricing</span>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Barcode / EAN"><input className="form-input" placeholder="e.g. 8901234567890" value={prodModal.form.barcode ?? ""} onChange={e => prodModal.set("barcode", e.target.value)} /></FG>
                <FG label="Item tax rate"><input className="form-input" type="number" placeholder="18" value={prodModal.form.imTaxRate ?? ""} onChange={e => prodModal.set("imTaxRate", e.target.value)} /></FG>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Purchase Price (₹)"><input className="form-input" type="number" placeholder="0.00" value={prodModal.form.purchasePrice ?? ""} onChange={e => prodModal.set("purchasePrice", e.target.value)} /></FG>
                <FG label="Selling Price (₹)"><input className="form-input" type="number" placeholder="0.00" value={prodModal.form.sellingPrice ?? ""} onChange={e => prodModal.set("sellingPrice", e.target.value)} /></FG>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Available Quantity"><input className="form-input" type="number" placeholder="0" min="0" value={prodModal.form.availableQuantity ?? ""} onChange={e => prodModal.set("availableQuantity", e.target.value)} /></FG>
                <FG label="Min Order Qty"><input className="form-input" type="number" placeholder="1" value={prodModal.form.minOrderQty ?? ""} onChange={e => prodModal.set("minOrderQty", e.target.value)} /></FG>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Lead Time (Days)"><input className="form-input" type="number" placeholder="7" value={prodModal.form.leadTimeDays ?? ""} onChange={e => prodModal.set("leadTimeDays", e.target.value)} /></FG>
                <FG label="Shelf Life (Days)"><input className="form-input" type="number" placeholder="365" value={prodModal.form.shelfLife ?? ""} onChange={e => prodModal.set("shelfLife", e.target.value)} /></FG>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Item Weight (kg)"><input className="form-input" type="number" placeholder="0.5" value={prodModal.form.itemWeight ?? ""} onChange={e => prodModal.set("itemWeight", e.target.value)} /></FG>
                <FG label="Dimensions (L×W×H cm)"><input className="form-input" placeholder="30x20x10" value={prodModal.form.itemDimensions ?? ""} onChange={e => prodModal.set("itemDimensions", e.target.value)} /></FG>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Aging Days for Dead Stock"><input className="form-input" type="number" placeholder="e.g. 90" value={prodModal.form.agingDaysDeadStock ?? ""} onChange={e => prodModal.set("agingDaysDeadStock", parseInt(e.target.value) || "")} /></FG>
                <div />
              </div>
              <div className="form-full">
                <FG label="Serial Number Auto-Gen Format (Optional)"><input className="form-input" placeholder="e.g. SN-{YYYY}-{SEQ5}" value={prodModal.form.autoGenSerialFormat ?? ""} onChange={e => prodModal.set("autoGenSerialFormat", e.target.value)} /></FG>
              </div>
            </div>

            {/* Section 6: Enterprise Dynamic Tax Configuration */}
            <div className="prod-form-sec sec-amber">
              <div className="prod-form-sec-title">
                <span>🧾 Enterprise Tax Configuration</span>
                <span className="sec-badge badge-amber">Dynamic Tax Engine</span>
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Tax Applicable">
                  <select
                    className="form-select"
                    value={prodModal.form.isTaxApplicable !== false ? "true" : "false"}
                    onChange={e => prodModal.set("isTaxApplicable", e.target.value === "true")}
                  >
                    <option value="true">Yes — Taxable Goods / Service</option>
                    <option value="false">No — Non-Taxable / Exempt</option>
                  </select>
                </FG>
                <FG label="Tax Treatment">
                  <select
                    className="form-select"
                    value={prodModal.form.taxTreatment || "TAXABLE"}
                    onChange={e => prodModal.set("taxTreatment", e.target.value)}
                  >
                    <option value="TAXABLE">Taxable (Standard / Reduced Rate)</option>
                    <option value="EXEMPT">Exempt (Nil Tax without ITC)</option>
                    <option value="ZERO_RATED">Zero-Rated (Export / SEZ with ITC)</option>
                    <option value="NON_TAXABLE">Non-Taxable Supply</option>
                    <option value="REVERSE_CHARGE">Reverse Charge (RCM - Recipient Pays)</option>
                  </select>
                </FG>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Default Tax Code">
                  <select
                    className="form-select"
                    value={prodModal.form.taxCode || "GST-18"}
                    onChange={e => prodModal.set("taxCode", e.target.value)}
                  >
                    {taxCodes.length > 0 ? (
                      taxCodes.map(c => (
                        <option key={c.id || c.taxCode} value={c.taxCode}>
                          {c.taxCode} — {c.taxName} ({c.defaultRate}%)
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="GST-18">GST-18 — Standard GST 18%</option>
                        <option value="GST-12">GST-12 — Reduced GST 12%</option>
                        <option value="GST-05">GST-05 — Essential Goods 5%</option>
                        <option value="GST-28">GST-28 — Luxury / Sin Goods 28%</option>
                        <option value="EXEMPT">EXEMPT — 0% Exempt</option>
                      </>
                    )}
                  </select>
                </FG>
                <FG label="Tax Category">
                  <select
                    className="form-select"
                    value={prodModal.form.taxCategory || "STANDARD_RATED"}
                    onChange={e => prodModal.set("taxCategory", e.target.value)}
                  >
                    <option value="STANDARD_RATED">Standard Rated Goods & Services</option>
                    <option value="REDUCED_RATED">Reduced Rated Essentials & Agri</option>
                    <option value="LUXURY_SIN">Luxury / Sin Goods (28% + Cess)</option>
                    <option value="ZERO_RATED">Zero-Rated Export / SEZ Supply</option>
                    <option value="EXEMPT">Fully Exempt Products</option>
                    <option value="REVERSE_CHARGE">Reverse Charge Specified</option>
                  </select>
                </FG>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Pricing Tax Basis">
                  <select
                    className="form-select"
                    value={prodModal.form.isTaxInclusive ? "true" : "false"}
                    onChange={e => prodModal.set("isTaxInclusive", e.target.value === "true")}
                  >
                    <option value="false">Tax Exclusive (Base Price + GST added)</option>
                    <option value="true">Tax Inclusive (Price includes GST)</option>
                  </select>
                </FG>
                <FG label="HSN / SAC Code">
                  <input
                    className="form-input"
                    placeholder="e.g. 64029910 / 998311"
                    value={prodModal.form.hsnCode ?? ""}
                    onChange={e => prodModal.set("hsnCode", e.target.value)}
                  />
                </FG>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Tax Effective From">
                  <input
                    type="date"
                    className="form-input"
                    value={prodModal.form.taxEffectiveFrom ?? ""}
                    onChange={e => prodModal.set("taxEffectiveFrom", e.target.value)}
                  />
                </FG>
                <FG label="Tax Effective To">
                  <input
                    type="date"
                    className="form-input"
                    value={prodModal.form.taxEffectiveTo ?? ""}
                    onChange={e => prodModal.set("taxEffectiveTo", e.target.value)}
                  />
                </FG>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Permit Product Override Rate">
                  <select
                    className="form-select"
                    value={prodModal.form.taxOverrideAllowed ? "true" : "false"}
                    onChange={e => prodModal.set("taxOverrideAllowed", e.target.value === "true")}
                  >
                    <option value="false">No — Follow Central Tax Code Rate</option>
                    <option value="true">Yes — Allow Product-Specific Rate Override</option>
                  </select>
                </FG>
                {prodModal.form.taxOverrideAllowed ? (
                  <FG label="Override Tax Rate (%)">
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      placeholder="e.g. 18.00"
                      value={prodModal.form.taxOverrideRate ?? ""}
                      onChange={e => prodModal.set("taxOverrideRate", e.target.value)}
                    />
                  </FG>
                ) : (
                  <FG label="Country of Origin">{sel(prodModal, "countryOfOrigin", COUNTRY_OPTIONS, "Select country")}</FG>
                )}
              </div>
              {prodModal.form.taxOverrideAllowed && (
                <div className="form-grid-2">
                  <FG label="Country of Origin">{sel(prodModal, "countryOfOrigin", COUNTRY_OPTIONS, "Select country")}</FG>
                  <div />
                </div>
              )}
            </div>

            {/* Section 7: Product Toggles & Configuration */}
            <div className="prod-form-sec sec-rose">
              <div className="prod-form-sec-title">
                <span>⚙️ Channel, Visibility & Inventory Toggles</span>
                <span className="sec-badge badge-rose">Settings</span>
              </div>
              <div className="toggle-grid-2" style={{ marginBottom: 14 }}>
                <div className="toggle-card">{tog(prodModal, "webEnabled", "Enable on web / e-commerce channel")}</div>
                <div className="toggle-card">{tog(prodModal, "posEnabled", "POS Enabled")}</div>
              </div>
              <div className="toggle-grid-2" style={{ marginBottom: 14 }}>
                <div className="toggle-card">{tog(prodModal, "batchTracking", "Batch Tracking")}</div>
                <div className="toggle-card">{tog(prodModal, "serialTracking", "Serial Tracking")}</div>
                <div className="toggle-card">{tog(prodModal, "expiryTracking", "Expiry Tracking")}</div>
                <div className="toggle-card">{tog(prodModal, "labelPrintingRequired", "Print Barcode Label on Putaway")}</div>
              </div>
              <div className="toggle-grid-2">
                <div className="toggle-card">{tog(prodModal, "sellable", "Sellable")}</div>
                <div className="toggle-card">{tog(prodModal, "shippable", "Shippable")}</div>
                <div className="toggle-card">{tog(prodModal, "webshopEnabled", "Webshop Enabled")}</div>
                <div className="toggle-card">{tog(prodModal, "locatorEnabled", "Locator Enabled")}</div>
                <div className="toggle-card">{tog(prodModal, "isServiceProduct", "Service Product")}</div>
                <div className="toggle-card">{tog(prodModal, "paywall", "Paywall")}</div>
              </div>
              {prodModal.form.locatorEnabled && (
                <div className="form-grid-2" style={{ marginTop: 14 }}>
                  <FG label="Default Subinventory ID"><input className="form-input" type="number" placeholder="e.g. 12" value={prodModal.form.defaultSubinventoryId ?? ""} onChange={e => prodModal.set("defaultSubinventoryId", e.target.value)} /></FG>
                  <FG label="Default Locator ID"><input className="form-input" type="number" placeholder="e.g. 34" value={prodModal.form.defaultLocatorId ?? ""} onChange={e => prodModal.set("defaultLocatorId", e.target.value)} /></FG>
                </div>
              )}
            </div>

            {prodModal.form.id ? (
              <OrgAssignmentSection productId={prodModal.form.id} notify={notify} />
            ) : (
              <div className="prod-form-sec" style={{ background: "#F8FAFC" }}>
                <div className="sec-divider" style={{ marginBottom: 8 }}>Org Assignment</div>
                <div style={{ fontSize: 12.5, color: "#64748B" }}>
                  Save the product first to assign it to other organizations.
                </div>
              </div>
            )}

            {/* Bottom Action Bar */}
            <div className="prod-form-footer-bar">
              <span style={{ fontSize: 12.5, color: "#64748B" }}>
                Fields marked with <strong style={{ color: "#EF4444" }}>*</strong> are required
              </span>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" className="btn-saas-outline" onClick={prodModal.close}>Cancel</button>
                <button type="button" className="btn-saas-primary" onClick={saveProd} disabled={saving}>
                  {saving ? <><span className="spin">{Ic.spin}</span> Saving…</> : (prodModal.editing ? "Update Product" : "Save Product")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const renderProductActionMenu = (p) => {
    const isOpen = openMenuId === p.id;
    return (
      <div className="ff-menu-wrap" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`ff-menu-trigger ${isOpen ? "open" : ""}`}
          onClick={() => setOpenMenuId(isOpen ? null : p.id)}
          title="More actions"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
            <circle cx="12" cy="5" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="12" cy="19" r="1.8" />
          </svg>
        </button>
        {isOpen && (
          <div className="ff-menu-popover">
            <button type="button" className="ff-menu-item" onClick={() => { setOpenMenuId(null); openEditProd(p); }}>
              {Ic.edit} Edit Product
            </button>
            <button
              type="button"
              className="ff-menu-item"
              onClick={() => {
                setOpenMenuId(null);
                navigate("/product?tab=30", { state: { productId: p.id, productName: p.productName, productCode: p.productCode } });
              }}
            >
              {Ic.layers} Manage SKUs
            </button>
            <button type="button" className="ff-menu-item" onClick={() => { setOpenMenuId(null); duplicateProd(p); }}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Make a copy
            </button>
            <button type="button" className="ff-menu-item" onClick={() => { setOpenMenuId(null); setQrModalProduct(p); }}>
              <QrCode2Icon style={{ fontSize: 15 }} /> QR &amp; Barcode
            </button>
            <button type="button" className="ff-menu-item" onClick={() => { setOpenMenuId(null); setWhoModalRecord(p); }}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              Audit Info (Who)
            </button>
            <div className="ff-menu-div" />
            <button
              type="button"
              className="ff-menu-item danger"
              onClick={() => {
                setOpenMenuId(null);
                askDel(p, p.productName, async () => {
                  try {
                    await api.delete(`/Product/${p.id}`);
                    notify(`"${p.productName}" deleted`, "warning");
                    load();
                  } catch {
                    notify("Error deleting product", "error");
                  } finally {
                    closeDel();
                  }
                });
              }}
            >
              {Ic.trash} Move to trash
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{css}</style>
      <div className="prod-app">

        {/* ── Clean SaaS Header (hidden on embedded SKU tab which renders its own header) ── */}
        {mainTab !== 30 && (
        <div className="prod-clean-hdr">
          <div className="prod-clean-hdr-left">
            <div className="prod-clean-icon">{Ic.box}</div>
            <div>
              <div className="prod-clean-title">Products</div>
              <div className="prod-clean-sub">Enterprise PIM Catalog &bull; {totalCount} Total Items Registered</div>
            </div>
          </div>
          <div className="prod-clean-right">
            {mainTab === 2 && (
              <>
                <button
                  type="button"
                  className="btn-saas-outline"
                  style={showLeftFilters ? { background: "#EEF2FF", borderColor: "#C7D2FE", color: "#4F46E5" } : undefined}
                  onClick={() => setShowLeftFilters(f => !f)}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>
                  Filters
                </button>
                <div className="view-toggle-grp" title="Switch view layout">
                  <button
                    className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
                    onClick={() => setViewMode("table")}
                    title="List View">
                    {Ic.list}
                  </button>
                  <button
                    className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                    onClick={() => setViewMode("grid")}
                    title="Grid View">
                    {Ic.grid}
                  </button>
                </div>
              </>
            )}
            <button className="btn-saas-outline" onClick={() => { load(); loadCats(); loadBrands(); }} title="Refresh Catalog">
              {Ic.refresh} Refresh
            </button>
            <button className="btn-saas-primary" onClick={openAddProd}>{Ic.plus} Add New Product</button>
          </div>
        </div>
        )}

        {/* ── Image 2 Style 5-Card Tinted KPI Row ── */}
        {mainTab !== 30 && (
        <div className="kpi-grid">
          <div className="kpi blue" title="Click to view all products" onClick={() => { setMainTab(2); setStatusFilter("all"); }}>
            <div className="kpi-top-bar"><span>Total Products</span></div>
            <div className="kpi-body">
              <div>
                <div className="kpi-value">{totalCount}</div>
                <div className="kpi-sub">All registered items</div>
              </div>
              <div className="kpi-icon">📦</div>
            </div>
          </div>
          <div className="kpi green" title="Click to filter active products" onClick={() => { setMainTab(2); setStatusFilter("active"); }}>
            <div className="kpi-top-bar"><span>Active Products</span></div>
            <div className="kpi-body">
              <div>
                <div className="kpi-value">{activeCount}</div>
                <div className="kpi-sub">Currently active</div>
              </div>
              <div className="kpi-icon">✅</div>
            </div>
          </div>
          <div className="kpi red" title="Click to filter inactive products" onClick={() => { setMainTab(2); setStatusFilter("inactive"); }}>
            <div className="kpi-top-bar"><span>Inactive Products</span></div>
            <div className="kpi-body">
              <div>
                <div className="kpi-value">{inactiveCount}</div>
                <div className="kpi-sub">Needs review</div>
              </div>
              <div className="kpi-icon">⏸️</div>
            </div>
          </div>
          <div className="kpi indigo" title="Click to filter low inventory" onClick={() => { setMainTab(2); setStatusFilter("low"); }}>
            <div className="kpi-top-bar"><span>Low Inventory</span></div>
            <div className="kpi-body">
              <div>
                <div className="kpi-value">{lowInvCount}</div>
                <div className="kpi-sub">Below reorder level</div>
              </div>
              <div className="kpi-icon">⚠️</div>
            </div>
          </div>
          <div className="kpi amber" title="Click to manage SKUs" onClick={() => navigate("/product?tab=30")}>
            <div className="kpi-top-bar"><span>SKUs Registered</span></div>
            <div className="kpi-body">
              <div>
                <div className="kpi-value">{skuMasters.length}</div>
                <div className="kpi-sub">Manage SKU master</div>
              </div>
              <div className="kpi-icon">🏷️</div>
            </div>
          </div>
        </div>
        )}

        {/* ── Main layout ── */}
        <div className="prod-layout" style={{ width: "100%", display: "block" }}>
          {/* ── Content ── */}
          <div className="prod-content" ref={prodContentRef} style={{ width: "100%" }}>
            {loading && <div className="prog-bar" />}

            {/* ══ TAB 0: Bulk Upload ══ */}
            {mainTab === 0 && (
              <BulkUploadTab notify={notify} bulkJobs={bulkJobs} loadBulkJobs={loadBulkJobs} />
            )}

            {/* ══ TAB 1: Dashboard ══ */}
            {mainTab === 1 && (
              <div style={{ padding: "24px 20px" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A", marginBottom: 4 }}>Product Dashboard</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginBottom: 20 }}>Overview of your entire product catalog</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
                  {[
                    { label: "Total Categories", value: categories.length, color: "#2563EB", icon: "🗂️" },
                    { label: "Total Brands", value: brands.length, color: "#7C3AED", icon: "🏷️" },
                    { label: "Total Products", value: products.length, color: "#059669", icon: "📦" },
                    { label: "Total Variants", value: variants.length, color: "#D97706", icon: "🔀" },
                    { label: "Active Products", value: products.filter(p => p.status === "Active").length, color: "#16A34A", icon: "✅" },
                    { label: "Low Inventory", value: inventory.filter(i => i.quantityAvailable <= (i.reorderLevel || 0)).length, color: "#DC2626", icon: "⚠️" },
                    { label: "Total Offers", value: offers.length, color: "#0891B2", icon: "🎁" },
                    { label: "Total Coupons", value: coupons.length, color: "#BE123C", icon: "🎟️" },
                    { label: "Warehouses", value: warehouses.length, color: "#374151", icon: "🏭" },
                  ].map((k, i) => (
                    <div key={i} style={{ background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 2px 8px rgba(0,0,0,.04)" }}>
                      <div style={{ width: 44, height: 44, background: k.color + "18", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{k.icon}</div>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: ".06em" }}>{k.label}</div>
                        <div style={{ fontSize: 28, fontWeight: 800, color: k.color }}>{k.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ══ TAB 2: Products ══ */}
            {mainTab === 2 && (
              <div className="salesx-wrap" style={{ padding: showLeftFilters ? 16 : 0, background: showLeftFilters ? "#F8FAFC" : "#FFFFFF" }}>
                {/* Image 2 Style Left Filter Sidebar */}
                {showLeftFilters && (
                  <aside className="salesx-filters">
                    <div className="salesx-filter-hdr">
                      <span className="salesx-filter-title">Filters</span>
                      <button type="button" className="salesx-clear-btn" onClick={clearAllFilters}>Clear All ✕</button>
                    </div>

                    <div className="salesx-filter-sec">
                      <div className="salesx-filter-sec-lbl">Status</div>
                      {[
                        { key: "all", label: "All Products", count: products.length },
                        { key: "active", label: "Active", count: activeCount },
                        { key: "inactive", label: "Inactive", count: inactiveCount },
                      ].map(st => (
                        <label key={st.key} className="salesx-chk-row" onClick={() => { setStatusFilter(st.key); setPage(0); }}>
                          <span className="salesx-chk-left">
                            <input type="radio" name="prodStatusFlt" checked={statusFilter === st.key} readOnly />
                            <span className="salesx-chk-name">{st.label}</span>
                          </span>
                          <span className="salesx-chk-cnt">({st.count})</span>
                        </label>
                      ))}
                    </div>

                    <div className="salesx-filter-sec">
                      <div className="salesx-filter-sec-lbl">Product Type</div>
                      {(PRODUCT_TYPES.length > 0 ? PRODUCT_TYPES : Array.from(new Set(products.map(p => p.productType || "Standard")))).slice(0, 6).map(tp => {
                        const cnt = products.filter(p => (p.productType || "Standard") === tp).length;
                        return (
                          <label key={tp} className="salesx-chk-row">
                            <span className="salesx-chk-left">
                              <input
                                type="checkbox"
                                checked={selectedTypes.includes(tp)}
                                onChange={() => toggleFilterVal(setSelectedTypes, tp)}
                              />
                              <span className="salesx-chk-name">{tp}</span>
                            </span>
                            <span className="salesx-chk-cnt">({cnt})</span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="salesx-filter-sec">
                      <div className="salesx-filter-sec-lbl">Category</div>
                      <select
                        className="salesx-filter-select"
                        value={selectedCatIds[0] || ""}
                        onChange={(e) => { setSelectedCatIds(e.target.value ? [e.target.value] : []); setPage(0); }}
                      >
                        <option value="">Select Category</option>
                        {categories.filter(c => !c.parentCategoryId).map(c => (
                          <option key={c.id} value={String(c.id)}>{c.categoryName || c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="salesx-filter-sec">
                      <div className="salesx-filter-sec-lbl">Brand</div>
                      <select
                        className="salesx-filter-select"
                        value={selectedBrandIds[0] || ""}
                        onChange={(e) => { setSelectedBrandIds(e.target.value ? [e.target.value] : []); setPage(0); }}
                      >
                        <option value="">Select Brand</option>
                        {brands.map(b => (
                          <option key={b.id} value={String(b.id)}>{b.brandName || b.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="salesx-filter-sec">
                      <div className="salesx-filter-sec-lbl">Product Family</div>
                      <select
                        className="salesx-filter-select"
                        value={selectedFamilyId}
                        onChange={(e) => { setSelectedFamilyId(e.target.value); setPage(0); }}
                      >
                        <option value="">Select Product Family</option>
                        {productFamilies.map(f => (
                          <option key={f.id} value={String(f.id)}>{f.familyName || f.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="salesx-filter-actions">
                      <button type="button" className="salesx-apply-btn" onClick={() => setPage(0)}>
                        {Ic.filter} Apply Filters
                      </button>
                      <button type="button" className="salesx-reset-btn" onClick={clearAllFilters}>
                        {Ic.refresh} Reset
                      </button>
                    </div>
                  </aside>
                )}

                <div style={{ flex: 1, minWidth: 0, background: "#FFFFFF", border: showLeftFilters ? "1px solid #E2E8F0" : "none", borderRadius: showLeftFilters ? 14 : 0, overflow: "visible" }}>
                  {/* Image 2 Style Underline Tab Strip */}
                  <div className="ff-tab-strip">
                    <button type="button" className={`ff-tab ${statusFilter === "all" ? "active" : ""}`} onClick={() => { setStatusFilter("all"); setPage(0); }}>
                      All Products <span className="ff-tab-cnt">{products.length}</span>
                    </button>
                    <button type="button" className={`ff-tab ${statusFilter === "active" ? "active" : ""}`} onClick={() => { setStatusFilter("active"); setPage(0); }}>
                      Active <span className="ff-tab-cnt">{activeCount}</span>
                    </button>
                    <button type="button" className={`ff-tab ${statusFilter === "inactive" ? "active" : ""}`} onClick={() => { setStatusFilter("inactive"); setPage(0); }}>
                      Inactive <span className="ff-tab-cnt">{inactiveCount}</span>
                    </button>
                    <button type="button" className={`ff-tab ${statusFilter === "low" ? "active" : ""}`} onClick={() => { setStatusFilter("low"); setPage(0); }}>
                      Low Stock <span className="ff-tab-cnt">{lowInvCount}</span>
                    </button>
                  </div>

                  <div className="sec-hdr">
                    <div className="sec-title">
                      Products List
                      <span className="tab-badge" style={{ marginLeft: 4 }}>{filtered.length}</span>
                    </div>

                    <div className="sec-right">
                      <div className="search-wrap">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                        <input
                          className="search-input"
                          placeholder="Search products, SKU, code…"
                          value={search}
                          onChange={e => { setSearch(e.target.value); setPage(0); }}
                        />
                        {search && (
                          <button
                            onClick={() => { setSearch(""); setPage(0); }}
                            style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94A3B8", cursor: "pointer", fontSize: 12 }}>
                            ✕
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => { setScanInputVal(""); setScannerOpen(true); }}
                        title="Scan Product Barcode / QR Code"
                        className="btn-saas-outline"
                        style={{ padding: "7px 12px", fontSize: 12.5, color: "#4F46E5", borderColor: "#C7D2FE", background: "#EEF2FF" }}
                      >
                        <QrCodeScannerIcon style={{ fontSize: 16 }} />
                        Scan QR
                      </button>

                      <div className="view-toggle-grp" title="Switch view layout">
                        <button
                          className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                          onClick={() => setViewMode("grid")}
                          title="Grid / Cards View">
                          {Ic.grid}
                        </button>
                        <button
                          className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
                          onClick={() => setViewMode("table")}
                          title="Table / List View">
                          {Ic.list}
                        </button>
                      </div>
                    </div>
                  </div>

                {/* ── Products Display (Grid View or Table View) ── */}
                {loading && paginated.length === 0 ? (
                  <div style={{ padding: 40 }}><Loading /></div>
                ) : paginated.length === 0 ? (
                  <div style={{ padding: 40 }}>
                    <EmptyState
                      icon={Ic.box}
                      title={search || statusFilter !== "all" ? "No matching products found" : "No products added yet"}
                      desc={search || statusFilter !== "all" ? "Try clearing your filters or search keyword" : "Click '+ Add Product' to register your first product"}
                    />
                  </div>
                ) : viewMode === "grid" ? (
                  /* ── GRID / CARD VIEW ── */
                  <div className="prod-grid-container">
                    {paginated.map((p) => {
                      const sku = skuForProduct(p);
                      const catPath = catFullPath(p.categoryId, p.subCategoryId, p.subSubCategoryId);
                      const brand = brandName(p.brandId) || p.brand;
                      const isActive = p.status === "Active" || p.isActive === true || String(p.isActive) === "true";

                      return (
                        <div
                          key={p.id}
                          className="prod-grid-card">

                          {/* Card Top Banner / Visual */}
                          <div className="prod-card-top">
                            <div className="prod-card-sku-badge">
                              <span className="code-tag mono" style={{ fontSize: 10 }}>
                                {sku || p.productCode || `#${p.id}`}
                              </span>
                            </div>
                            <div className="prod-card-status-badge">
                              <span className={`badge ${isActive ? "badge-green" : "badge-red"}`}>
                                <span className="badge-dot" style={{ background: isActive ? "#059669" : "#DC2626" }}></span>
                                {p.status || (isActive ? "Active" : "Inactive")}
                              </span>
                            </div>
                            <div className="prod-card-visual">
                              {p.productImage ? (
                                <img
                                  src={p.productImage.startsWith("data:") ? p.productImage : `${environment.backendUrl}${p.productImage}`}
                                  alt={p.productName}
                                  onError={e => { e.currentTarget.style.display = "none"; e.currentTarget.nextSibling.style.display = "flex"; }}
                                />
                              ) : null}
                              <div
                                className="prod-card-avatar"
                                style={{
                                  background: gcol(p.productName),
                                  display: p.productImage ? "none" : "flex",
                                }}>
                                {p.productName?.charAt(0)?.toUpperCase()}
                              </div>
                            </div>
                          </div>

                          {/* Card Body */}
                          <div className="prod-card-body">
                            <div className="prod-card-name" title={p.productName}>
                              {p.productName}
                            </div>
                            <div className="prod-card-desc" title={p.description || "No description provided"}>
                              {p.description || "No description provided for this product."}
                            </div>

                            {/* Nozti CRM-inspired 2x2 Key-Value Metadata Grid */}
                            <div className="prod-card-meta">
                              <div>
                                <div className="prod-card-meta-lbl">Product Code</div>
                                <div className="prod-card-meta-val mono">{p.productCode || `#${p.id}`}</div>
                              </div>
                              <div>
                                <div className="prod-card-meta-lbl">Type</div>
                                <div className="prod-card-meta-val">{p.productType || "Standard"}</div>
                              </div>
                              <div>
                                <div className="prod-card-meta-lbl">Category</div>
                                <div className="prod-card-meta-val" title={catPath || "—"}>{catPath ? (catPath.split(">").pop()?.trim() || catPath) : "—"}</div>
                              </div>
                              <div>
                                <div className="prod-card-meta-lbl">Brand</div>
                                <div className="prod-card-meta-val">{brand || "—"}</div>
                              </div>
                            </div>
                          </div>

                          {/* Card Footer */}
                          <div className="prod-card-footer">
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span className="mono" style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>
                                {p.productCode || `#${p.id}`}
                              </span>
                              {p.itemClassification ? (
                                <span className="badge badge-amber" style={{ fontSize: 9.5, padding: "1px 6px" }}>
                                  {p.itemClassification}
                                </span>
                              ) : null}
                            </div>
                            <div className="actions-cell">
                              <button
                                type="button"
                                className="btn-icon-sm edit"
                                onClick={() => openEditProd(p)}
                                title="Edit Product"
                              >
                                {Ic.edit}
                              </button>
                              {renderProductActionMenu(p)}
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* ── STREAMLINED TABLE VIEW ── */
                  <div className="tbl-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: 36 }}>#</th>
                          <th className="sortable" onClick={() => setSortDir(d => d === "name-asc" ? "name-desc" : "name-asc")}>
                            Product {sortDir === "name-desc" ? "↓" : sortDir === "name-asc" ? "↑" : ""}
                          </th>
                          <th>SKU</th>
                          <th>Category</th>
                          <th>Brand</th>
                          <th>Stock</th>
                          <th>Status</th>
                          <th style={{ textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginated.map((p, idx) => {
                          const sku = skuForProduct(p);
                          const catPath = catFullPath(p.categoryId, p.subCategoryId, p.subSubCategoryId);
                          const brand = brandName(p.brandId) || p.brand;
                          const isAct = p.status === "Active" || p.isActive === true || String(p.isActive) === "true";
                          const statusVal = p.status || (isAct ? "Active" : "Inactive");
                          const qty = p.availableQuantity != null && p.availableQuantity !== "" ? Number(p.availableQuantity) : 0;
                          const stockClass = qty <= 0 ? "out" : qty <= 25 ? "low" : "ok";

                          return (
                            <tr key={p.id}>
                              <td className="num-cell">{page * rpp + idx + 1}</td>
                              <td>
                                <div className="prod-name-cell">
                                  {p.productImage ? (
                                    <img
                                      className="prod-img"
                                      src={p.productImage.startsWith("data:") ? p.productImage : `${environment.backendUrl}${p.productImage}`}
                                      alt={p.productName}
                                      onError={e => { e.currentTarget.style.display = "none"; e.currentTarget.nextSibling.style.display = "flex"; }}
                                    />
                                  ) : null}
                                  <div
                                    className="prod-avatar"
                                    style={{
                                      background: gcol(p.productName),
                                      display: p.productImage ? "none" : "flex",
                                    }}>
                                    {p.productName?.charAt(0)?.toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="prod-name">{p.productName}</div>
                                    <div className="prod-desc">{p.description || p.productType || "Enterprise catalog item"}</div>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="sku-pill">{sku || p.productCode || `#${p.id}`}</span>
                              </td>
                              <td>
                                {catPath ? (
                                  <span className="cat-pill" title={catPath}>{catPath.split(">").pop()?.trim() || catPath}</span>
                                ) : <span style={{ color: "#CBD5E1" }}>—</span>}
                              </td>
                              <td style={{ color: "#334155", fontWeight: 500 }}>{brand || "—"}</td>
                              <td>
                                <span className={`stock-pill ${stockClass}`}>{qty}</span>
                              </td>
                              <td>
                                <StatusBadge value={statusVal} />
                              </td>
                              <td>
                                <div className="actions-cell">
                                  <button
                                    type="button"
                                    className="btn-icon-sm qr"
                                    onClick={() => setQrModalProduct(p)}
                                    title="Quick View / QR"
                                  >
                                    {Ic.eye}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-icon-sm edit"
                                    onClick={() => openEditProd(p)}
                                    title="Edit Product"
                                  >
                                    {Ic.edit}
                                  </button>
                                  {renderProductActionMenu(p)}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination */}
                <div className="pagination">
                  <span className="pagination-info">
                    Showing {filtered.length === 0 ? 0 : page * rpp + 1}–{Math.min((page + 1) * rpp, filtered.length)} of {filtered.length} products
                  </span>
                  <div className="pagination-btns">
                    <span style={{ fontSize: 12, color: "#64748B", marginRight: 4 }}>Rows:</span>
                    <select className="rows-select" value={rpp} onChange={e => { setRpp(+e.target.value); setPage(0); }}>
                      {[8, 12, 24, 48].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <button className="page-btn" disabled={page === 0} onClick={() => setPage(0)}>«</button>
                    <button className="page-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>‹</button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      const p0 = Math.max(0, Math.min(page - 2, totalPages - 5));
                      const pg = p0 + i;
                      return <button key={pg} className={`page-btn ${pg === page ? "active" : ""}`} onClick={() => setPage(pg)}>{pg + 1}</button>;
                    })}
                    <button className="page-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>›</button>
                    <button className="page-btn" disabled={page >= totalPages - 1} onClick={() => setPage(totalPages - 1)}>»</button>
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* ══ TAB 3: Categories (Tree) ══ */}
            {mainTab === 3 && (
              <CategoryTree
                categories={categories}
                onAddRoot={openAddCatRoot}
                onAddChild={openAddCatChild}
                onEdit={catModal.openEdit}
                onDel={c => askDel(c, c.categoryName, () => gDel("ProductCategory", c, loadCats, "categoryName"))}
              />
            )}

            {/* ══ TAB 4: Sub Categories (L2/L3) ══ */}
            {mainTab === 4 && (
              <SimpleTab title="Sub Categories" icon={Ic.layers} items={categories.filter(c => c.categoryLevel === 2 || c.categoryLevel === "2" || c.categoryLevel === 3 || c.categoryLevel === "3")}
                columns={["Level", "Name", "Parent", "Status"]}
                getRow={c => {
                  const parent = categories.find(p => p.id === c.parentCategoryId);
                  return [
                    c.categoryLevel === 2 || c.categoryLevel === "2" ? "L2 Child" : "L3 Sub-Child",
                    c.categoryName,
                    parent ? parent.categoryName : "—",
                    c.status
                  ];
                }}
                onAdd={() => { catModal.openAdd(); catModal.set("categoryLevel", "2"); catModal.set("categoryType", "Child"); }}
                onEdit={catModal.openEdit}
                onDel={c => askDel(c, c.categoryName, () => gDel("ProductCategory", c, loadCats, "categoryName"))}
                nameKey="categoryName"
                addLabel="Add Sub Category"
              />
            )}

            {/* ══ TAB 5: Brands ══ */}
            {mainTab === 5 && (
              <SimpleTab title="Brand Master" icon={Ic.tag} items={brands}
                columns={["Brand Name", "Category", "Status"]}
                getRow={b => [b.brandName, b.categoryMapping || "—", b.status]}
                onAdd={brandModal.openAdd} onEdit={brandModal.openEdit}
                onDel={b => askDel(b, b.brandName, () => gDel("BrandMaster", b, loadBrands, "brandName"))}
                nameKey="brandName" addLabel="Add Brand" />
            )}

            {/* ══ TAB 6: Product Family ══ */}
            {mainTab === 6 && (
              <SimpleTab title="Product Family" icon={Ic.layers} items={productFamilies}
                columns={["Family Code", "Family Name", "Category", "Brand", "Status"]}
                getRow={f => [f.familyCode, f.familyName, catName(f.categoryId), brandName(f.brandId), f.status]}
                onAdd={famModal.openAdd} onEdit={famModal.openEdit}
                onDel={f => askDel(f, f.familyName, () => gDel("ProductFamily", f, loadFamilies, "familyName"))}
                nameKey="familyName" addLabel="Add Family" />
            )}

            {/* ══ TAB 7: Variants/SKU ══ */}
            {mainTab === 7 && (
              <SimpleTab title="Product Variants / SKU" icon={Ic.layers} items={variants}
                columns={["Product", "SKU", "Barcode", "Size", "Color", "Material", "MRP", "Sale Price", "Status"]}
                getRow={v => [prodName(v.productId), v.sku, v.barcode, v.size, v.color, v.material, v.mrp, v.salePrice, v.status]}
                onAdd={varModal.openAdd} onEdit={varModal.openEdit}
                onDel={v => askDel(v, v.sku, () => gDel("ProductVariant", v, loadVariants, "sku"))}
                nameKey="sku" addLabel="Add Variant" />
            )}

            {/* ══ TAB 8: Variant Structure ══ */}
            {mainTab === 8 && (
              <SimpleTab title="Variant Structure" icon={Ic.layers} items={variantTypes}
                columns={["Type Name", "Description", "Status"]}
                getRow={t => [t.typeName, t.description, t.status]}
                onAdd={vtModal.openAdd} onEdit={vtModal.openEdit}
                onDel={t => askDel(t, t.typeName, () => gDel("VariantTypeMaster", t, loadVarTypes, "typeName"))}
                nameKey="typeName" addLabel="Add Variant Type" />
            )}

            {/* ══ TAB 9: Variant Values ══ */}
            {mainTab === 9 && (
              <SimpleTab title="Variant Value Master" icon={Ic.layers} items={variantValues}
                columns={["Variant Type", "Value Name", "Display Order", "Status"]}
                getRow={v => [variantTypes.find(t => t.id == v.variantTypeId)?.typeName || "—", v.valueName, v.displayOrder, v.status]}
                onAdd={vvModal.openAdd} onEdit={vvModal.openEdit}
                onDel={v => askDel(v, v.valueName, () => gDel("VariantValueMaster", v, loadVarValues, "valueName"))}
                nameKey="valueName" addLabel="Add Variant Value" />
            )}

            {/* ══ TAB 10: B2B Config ══ */}
            {mainTab === 10 && (
              <SimpleTab title="B2B Product Config" icon={Ic.building} items={b2bs}
                columns={["Product", "Segment", "Industry", "Deployment", "Tenant", "API", "SSO", "Status"]}
                getRow={b => [prodName(b.productId), b.businessSegment, b.industryVertical, b.deploymentType, b.tenantType, b.apiAccess, b.ssoEnabled, b.status]}
                onAdd={b2bModal.openAdd} onEdit={b2bModal.openEdit}
                onDel={b => askDel(b, b.businessSegment, () => gDel("B2BProductConfig", b, loadB2bs, "businessSegment"))}
                nameKey="businessSegment" addLabel="Add B2B Config" />
            )}

            {/* ══ TAB 11: Business Segment ══ */}
            {mainTab === 11 && (
              <SimpleTab title="Business Segment Master" icon={Ic.building} items={segments}
                columns={["Segment Code", "Segment Name", "Description", "Status"]}
                getRow={s => [s.segmentCode, s.segmentName, s.description, s.status]}
                onAdd={segModal.openAdd} onEdit={segModal.openEdit}
                onDel={s => askDel(s, s.segmentName, () => gDel("BusinessSegment", s, loadSegments, "segmentName"))}
                nameKey="segmentName" addLabel="Add Segment" />
            )}

            {/* ══ TAB 12: Industry Vertical ══ */}
            {mainTab === 12 && (
              <SimpleTab title="Industry Vertical Master" icon={Ic.flow} items={verticals}
                columns={["Vertical Code", "Vertical Name", "Business Segment", "Status"]}
                getRow={v => [v.verticalCode, v.verticalName, v.businessSegment, v.status]}
                onAdd={vertModal.openAdd} onEdit={vertModal.openEdit}
                onDel={v => askDel(v, v.verticalName, () => gDel("IndustryVertical", v, loadVerticals, "verticalName"))}
                nameKey="verticalName" addLabel="Add Vertical" />
            )}

            {/* ══ TAB 13: SLA Tier ══ */}
            {mainTab === 13 && (
              <SimpleTab title="SLA Tier Master" icon={Ic.plan} items={slaTiers}
                columns={["Tier Code", "Tier Name", "Response Time", "Resolution Time", "Status"]}
                getRow={t => [
                  t.tierCode,
                  t.tierName,
                  (t.responseTimeHrs ?? t.responseTime) != null && (t.responseTimeHrs ?? t.responseTime) !== "" ? `${t.responseTimeHrs ?? t.responseTime} hrs` : "—",
                  (t.resolutionTimeHrs ?? t.resolutionTime) != null && (t.resolutionTimeHrs ?? t.resolutionTime) !== "" ? `${t.resolutionTimeHrs ?? t.resolutionTime} hrs` : "—",
                  t.status
                ]}
                onAdd={slaModal.openAdd}
                onEdit={t => slaModal.openEdit({
                  ...t,
                  responseTime: t.responseTimeHrs ?? t.responseTime ?? "",
                  resolutionTime: t.resolutionTimeHrs ?? t.resolutionTime ?? ""
                })}
                onDel={t => askDel(t, t.tierName, () => gDel("SlaTier", t, loadSlaTiers, "tierName"))}
                nameKey="tierName" addLabel="Add SLA Tier" />
            )}

            {/* ══ TAB 14: Compliance ══ */}
            {mainTab === 14 && (
              <SimpleTab title="Compliance Master" icon={Ic.check} items={compliances}
                columns={["Compliance Name", "Description", "Status"]}
                getRow={c => [c.complianceName, c.description, c.status]}
                onAdd={compModal.openAdd} onEdit={compModal.openEdit}
                onDel={c => askDel(c, c.complianceName, () => gDel("ComplianceMaster", c, loadCompliances, "complianceName"))}
                nameKey="complianceName" addLabel="Add Compliance" />
            )}

            {/* ═══ TAB 16: Features ═══ */}
            {mainTab === 16 && (
              <SimpleTab title="Product Features" icon={Ic.zap} items={features}
                columns={["Product", "Feature Name", "Code", "Type", "AI", "Automation", "Status"]}
                getRow={f => [prodName(f.productId), f.featureName, f.featureCode, f.featureType, f.aiEnabled, f.automationEnabled, f.status]}
                onAdd={featModal.openAdd} onEdit={featModal.openEdit}
                onDel={f => askDel(f, f.featureName, () => gDel("ProductFeature", f, loadFeatures, "featureName"))}
                nameKey="featureName" addLabel="Add Feature" />
            )}

            {/* ═══ TAB 17: Plans ═══ */}
            {mainTab === 17 && (
              <SimpleTab title="Subscription Plans" icon={Ic.plan} items={plans}
                columns={["Product", "Plan Name", "Code", "Billing Cycle", "Base Price", "Currency", "Status"]}
                getRow={p => [prodName(p.productId), p.planName, p.planCode, p.billingCycle, p.basePrice, p.currency, p.status]}
                onAdd={planModal.openAdd} onEdit={planModal.openEdit}
                onDel={p => askDel(p, p.planName, () => gDel("SubscriptionPlan", p, loadPlans, "planName"))}
                nameKey="planName" addLabel="Add Plan" />
            )}

            {/* ═══ TAB 18: Tags ═══ */}
            {mainTab === 18 && (
              <SimpleTab title="Product Tags" icon={Ic.tag} items={tags}
                columns={["Tag Name", "Tag Type", "Scope"]}
                getRow={t => [t.tagName, t.tagType, t.scope || "Global"]}
                onAdd={tagModal.openAdd} onEdit={tagModal.openEdit}
                onDel={t => askDel(t, t.tagName, () => gDel("ProductTag", t, loadTags, "tagName"))}
                nameKey="tagName" addLabel="Add Tag" />
            )}

            {/* ═══ TAB 19: Tag Mapping ═══ */}
            {mainTab === 19 && (
              <SimpleTab title="Product Tag Mapping" icon={Ic.link} items={tagMaps}
                columns={["Product", "Tag"]}
                getRow={m => [prodName(m.productId), tagName(m.tagId)]}
                onAdd={tmModal.openAdd} onEdit={tmModal.openEdit}
                onDel={m => askDel(m, `Mapping #${m.id}`, () => gDel("ProductTagMapping", m, loadTagMaps, "id"))}
                nameKey="id" addLabel="Map Tag" />
            )}

            {/* ═══ TAB 21: Relationships ═══ */}
            {mainTab === 20 && (
              <SimpleTab title="Product Relationships" icon={Ic.link} items={relations}
                columns={["Parent Product", "Child Product", "Type", "Dep. Required", "Order"]}
                getRow={r => [prodName(r.parentProductId), prodName(r.childProductId), r.relationshipType, r.dependencyRequired, r.displayOrder]}
                onAdd={relModal.openAdd} onEdit={relModal.openEdit}
                onDel={r => askDel(r, r.relationshipType, () => gDel("ProductRelationship", r, loadRelations, "relationshipType"))}
                nameKey="relationshipType" addLabel="Add Relationship" />
            )}

            {/* ═══ TAB 21: Warehouses ═══ */}
            {mainTab === 21 && (
              <SimpleTab title="Warehouses" icon={Ic.warehouse} items={warehouses}
                columns={["Warehouse Name", "Location", "State", "Status"]}
                getRow={w => [w.warehouseName, w.location, w.state || "—", w.status]}
                onAdd={whModal.openAdd} onEdit={whModal.openEdit}
                onDel={w => askDel(w, w.warehouseName, () => gDel("Warehouse", w, loadWarehouses, "warehouseName"))}
                nameKey="warehouseName" addLabel="Add Warehouse" />
            )}

            {/* ═══ TAB 22: Inventory ═══ */}
            {mainTab === 22 && (
              <SimpleTab title="Product Inventory" icon={Ic.box} items={inventory}
                columns={["Product", "SKU / Variant", "Warehouse", "Row · Rack · Bin", "Type", "Available", "Reserved", "Reorder"]}
                getRow={i => {
                  const v = variants.find(vv => vv.id == i.variantId);
                  const pn = v ? prodName(v.productId) : "—";
                  const skuLabel = v ? v.sku : (i.variantId || "—");
                  const whLabel = i.warehouseId ? whName(i.warehouseId) : "🏢 Org Default";
                  const loc = [i.rowLabel, i.rackLabel, i.binLabel].filter(Boolean).join(" · ") || i.locationCode || "—";
                  return [pn, skuLabel, whLabel, loc, i.transactionType || "INITIAL", i.quantityAvailable, i.reservedQuantity, i.reorderLevel];
                }}
                onAdd={invModal.openAdd} onEdit={openEditInv}
                onDel={i => askDel(i, `Inventory #${i.id}`, () => gDel("ProductInventory", i, loadInventory, "id"))}
                nameKey="id" addLabel="Add Inventory" />
            )}

            {/* ═══ TAB 23: Offers ═══ */}
            {mainTab === 23 && (
              <SimpleTab title="Offer Master" icon={Ic.sparkle} items={offers}
                columns={["Offer Code", "Offer Name", "Offer Type", "Discount", "Start Date", "End Date", "Status"]}
                getRow={o => [o.offerCode, o.offerName, o.offerType, o.discountValue ? `${o.discountType === "Percentage" ? o.discountValue + "%" : "₹" + o.discountValue}` : "—", o.startDate, o.endDate, o.status]}
                onAdd={offerModal.openAdd} onEdit={offerModal.openEdit}
                onDel={o => askDel(o, o.offerName, () => gDel("OfferMaster", o, loadOffers, "offerName"))}
                nameKey="offerName" addLabel="Add Offer" />
            )}

            {/* ═══ TAB 24: Coupons ═══ */}
            {mainTab === 24 && (
              <SimpleTab title="Coupon Master" icon={Ic.tag} items={coupons}
                columns={["Coupon Code", "Discount Type", "Discount Value", "Max Discount", "Min Cart", "Start Date", "End Date", "Status"]}
                getRow={c => [c.couponCode, c.discountType, c.discountValue, c.maxDiscount, c.minCartValue, c.startDate, c.endDate, c.status]}
                onAdd={couponModal.openAdd} onEdit={couponModal.openEdit}
                onDel={c => askDel(c, c.couponCode, () => gDel("OfferCoupon", c, loadCoupons, "couponCode"))}
                nameKey="couponCode" addLabel="Add Coupon" />
            )}

            {/* ═══ TAB 25: Loyalty ═══ */}
            {mainTab === 25 && (
              <SimpleTab title="Loyalty Master" icon={Ic.sparkle} items={loyalty}
                columns={["Brand", "Product", "Points Per Unit", "Tier", "Status"]}
                getRow={l => [brandName(l.brandId), prodName(l.productId), l.pointsPerUnit, l.tierName, l.status]}
                onAdd={loyaltyModal.openAdd} onEdit={loyaltyModal.openEdit}
                onDel={l => askDel(l, `Loyalty #${l.id}`, () => gDel("LoyaltyMaster", l, loadLoyalty, "id"))}
                nameKey="id" addLabel="Add Loyalty Rule" />
            )}

            {/* ═══ TAB 26: Analytics ═══ */}
            {mainTab === 26 && (
              <div>
                <div className="sec-hdr">
                  <div className="sec-title"><div className="sec-title-icon">{Ic.chart}</div>Product Analytics<span className="tab-badge" style={{ marginLeft: 6 }}>{analytics.length}</span></div>
                  <button className="btn-primary" onClick={loadAnalytics} style={{ background: "#475569" }}>{Ic.refresh} Refresh</button>
                </div>
                <div className="tbl-wrap">
                  <table>
                    <thead><tr>{["#", "Product", "Date", "Revenue", "Active Users", "New Signups", "Churn Rate", "Engagement", "Conversion", "Generated"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                    <tbody>
                      {analytics.length === 0
                        ? <tr><td colSpan={10}><EmptyState icon={Ic.chart} title="No analytics data" desc="Auto-generated by the system" /></td></tr>
                        : analytics.map((a, idx) => (
                          <tr key={a.id || idx}>
                            <td className="num-cell">{idx + 1}</td>
                            <td style={{ fontWeight: 700, color: "#0F172A" }}>{prodName(a.productId)}</td>
                            <td className="mono" style={{ color: "#64748B", fontSize: 11 }}>{a.date || "—"}</td>
                            <td style={{ fontWeight: 700, color: "#059669" }}>{a.revenue != null ? `₹${Number(a.revenue).toLocaleString()}` : "—"}</td>
                            <td>{a.activeUsers ?? "—"}</td>
                            <td>{a.newSignups ?? "—"}</td>
                            <td><span className={`analytics-chip ${(a.churnRate || 0) > 0.1 ? "bad" : "good"}`}>{a.churnRate != null ? `${(Number(a.churnRate) * 100).toFixed(1)}%` : "—"}</span></td>
                            <td>{a.engagementScore != null ? Number(a.engagementScore).toFixed(2) : "—"}</td>
                            <td><span className="analytics-chip good">{a.conversionRate != null ? `${(Number(a.conversionRate) * 100).toFixed(1)}%` : "—"}</span></td>
                            <td style={{ fontSize: 11, color: "#94A3B8" }}>{a.generatedAt ? new Date(a.generatedAt).toLocaleDateString() : "—"}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ═══ TAB 27: AI Engine ═══ */}
            {mainTab === 27 && (
              <AIEngineTab
                notify={notify}
                products={products}
                categories={categories}
                brands={brands}
                onProductCreated={() => { load(); loadVariants(); loadPricings(); }}
              />
            )}

            {/* ═══ TAB 29: Hierarchy Report ═══ */}
            {mainTab === 28 && (() => {
              // Build category tree for report
              const l1Cats = categories.filter(c => !c.parentCategoryId);
              const getChildren = (parentId) => categories.filter(c => c.parentCategoryId === parentId || c.parentCategoryId === String(parentId));
              const getProdsForCat = (catId) => products.filter(p =>
                p.categoryId == catId || p.subCategoryId == catId || p.subSubCategoryId == catId
              );

              const allHierarchyRows = [];
              l1Cats.forEach(l1 => {
                const l2s = getChildren(l1.id);
                if (l2s.length === 0) {
                  getProdsForCat(l1.id).forEach(p => {
                    const pvars = variants.filter(v => v.productId == p.id);
                    if (pvars.length === 0) {
                      allHierarchyRows.push({ l1: l1.categoryName, l2: "—", l3: "—", product: p.productName, sku: "—", brand: brandName(p.brandId), status: p.status, invQty: "—" });
                    } else {
                      pvars.forEach(v => {
                        const inv = inventory.find(i => i.variantId == v.id);
                        allHierarchyRows.push({ l1: l1.categoryName, l2: "—", l3: "—", product: p.productName, sku: v.sku, brand: brandName(p.brandId), status: p.status, invQty: inv?.quantityAvailable ?? "—" });
                      });
                    }
                  });
                }
                l2s.forEach(l2 => {
                  const l3s = getChildren(l2.id);
                  const targetL2 = l3s.length === 0 ? l2 : null;
                  if (targetL2) {
                    getProdsForCat(l2.id).forEach(p => {
                      const pvars = variants.filter(v => v.productId == p.id);
                      if (pvars.length === 0) {
                        allHierarchyRows.push({ l1: l1.categoryName, l2: l2.categoryName, l3: "—", product: p.productName, sku: "—", brand: brandName(p.brandId), status: p.status, invQty: "—" });
                      } else {
                        pvars.forEach(v => {
                          const inv = inventory.find(i => i.variantId == v.id);
                          allHierarchyRows.push({ l1: l1.categoryName, l2: l2.categoryName, l3: "—", product: p.productName, sku: v.sku, brand: brandName(p.brandId), status: p.status, invQty: inv?.quantityAvailable ?? "—" });
                        });
                      }
                    });
                  }
                  l3s.forEach(l3 => {
                    getProdsForCat(l3.id).forEach(p => {
                      const pvars = variants.filter(v => v.productId == p.id);
                      if (pvars.length === 0) {
                        allHierarchyRows.push({ l1: l1.categoryName, l2: l2.categoryName, l3: l3.categoryName, product: p.productName, sku: "—", brand: brandName(p.brandId), status: p.status, invQty: "—" });
                      } else {
                        pvars.forEach(v => {
                          const inv = inventory.find(i => i.variantId == v.id);
                          allHierarchyRows.push({ l1: l1.categoryName, l2: l2.categoryName, l3: l3.categoryName, product: p.productName, sku: v.sku, brand: brandName(p.brandId), status: p.status, invQty: inv?.quantityAvailable ?? "—" });
                        });
                      }
                    });
                  });
                });
              });

              return (
                <div>
                  <div className="sec-hdr">
                    <div className="sec-title">
                      <div className="sec-title-icon" style={{ background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", color: "#0891B2" }}>{Ic.tree}</div>
                      Category Hierarchy Report
                      <span className="tab-badge" style={{ marginLeft: 6 }}>{allHierarchyRows.length} rows</span>
                    </div>
                    <div className="sec-right">
                      <button className="btn-outline" onClick={() => {
                        const header = "L1 Category,L2 Sub-Category,L3 Sub-Sub Category,Product,SKU,Brand,Status,Stock Qty\n";
                        const rows = allHierarchyRows.map(r => `"${r.l1}","${r.l2}","${r.l3}","${r.product}","${r.sku}","${r.brand}","${r.status}","${r.invQty}"`).join("\n");
                        const blob = new Blob([header + rows], { type: "text/csv" });
                        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "hierarchy_report.csv"; a.click();
                        notify("Hierarchy report exported as CSV");
                      }}>{Ic.download} Export CSV</button>
                    </div>
                  </div>

                  {/* Summary cards */}
                  <div style={{ display: "flex", gap: 12, padding: "14px 20px 0", flexWrap: "wrap" }}>
                    {[
                      { label: "L1 Categories", value: l1Cats.length, color: "#1652CC", bg: "#EEF2FF" },
                      { label: "L2 Sub-Categories", value: categories.filter(c => c.categoryLevel == 2).length, color: "#059669", bg: "#ECFDF5" },
                      { label: "L3 Sub-Sub", value: categories.filter(c => c.categoryLevel == 3).length, color: "#C2410C", bg: "#FFF7ED" },
                      { label: "Total Products", value: products.length, color: "#7C3AED", bg: "#F5F3FF" },
                      { label: "Total SKUs", value: variants.length, color: "#0891B2", bg: "#F0FDFA" },
                    ].map(c => (
                      <div key={c.label} style={{ background: c.bg, border: `1.5px solid ${c.color}22`, borderRadius: 10, padding: "10px 16px", minWidth: 110 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: c.color, textTransform: "uppercase", letterSpacing: ".06em" }}>{c.label}</div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: c.color, marginTop: 2 }}>{c.value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="tbl-wrap" style={{ marginTop: 14 }}>
                    <table>
                      <thead><tr>
                        <th style={{ width: 36 }}>#</th>
                        <th style={{ background: "#EEF2FF", color: "#1652CC" }}>L1 Parent Category</th>
                        <th style={{ background: "#ECFDF5", color: "#059669" }}>L2 Sub-Category</th>
                        <th style={{ background: "#FFF7ED", color: "#C2410C" }}>L3 Sub-Sub Category</th>
                        <th>Product Name</th>
                        <th>SKU</th>
                        <th>Brand</th>
                        <th>Status</th>
                        <th>Stock Qty</th>
                      </tr></thead>
                      <tbody>
                        {allHierarchyRows.length === 0
                          ? <tr><td colSpan={9}><EmptyState icon={Ic.tree} title="No hierarchy data" desc="Add categories and products to see the report" /></td></tr>
                          : allHierarchyRows.map((row, i) => (
                            <tr key={i}>
                              <td className="num-cell">{i + 1}</td>
                              <td><span className="badge badge-blue">{row.l1}</span></td>
                              <td>{row.l2 !== "—" ? <span className="badge badge-green">{row.l2}</span> : <span style={{ color: "#CBD5E1" }}>—</span>}</td>
                              <td>{row.l3 !== "—" ? <span className="badge badge-amber">{row.l3}</span> : <span style={{ color: "#CBD5E1" }}>—</span>}</td>
                              <td style={{ fontWeight: 600, color: "#0F172A" }}>{row.product}</td>
                              <td><span className="code-tag mono">{row.sku}</span></td>
                              <td style={{ color: "#475569" }}>{row.brand}</td>
                              <td><StatusBadge value={row.status} /></td>
                              <td>
                                {row.invQty === "—"
                                  ? <span style={{ color: "#CBD5E1" }}>—</span>
                                  : <span style={{ fontWeight: 700, color: Number(row.invQty) <= 0 ? "#DC2626" : Number(row.invQty) < 10 ? "#D97706" : "#059669" }}>{row.invQty}</span>
                                }
                              </td>
                            </tr>
                          ))
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {/* ═══ TAB 29: QR Center ═══ */}
            {mainTab === 29 && (
              <QrCenterWorkspace
                products={products}
                skuMasters={skuMasters}
                variants={variants}
                categories={categories}
                brands={brands}
                notify={notify}
              />
            )}

            {/* ═══ TAB 30: SKU Management ═══ */}
            {mainTab === 30 && (
              <SkuMaster embedded products={products} />
            )}

          </div>{/* end prod-content */}
        </div>{/* end prod-layout */}

        {/* ══ Category Modal ══ */}
        <Modal open={catModal.open} size="sm" onClose={catModal.close}
          icon={Ic.category}
          title={catModal.editing ? "Edit Category" : "Add Category"}
          subtitle="Category Hierarchy Management"
          footer={<>
            <button className="btn-outline" onClick={catModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "cat"} onClick={saveCat}>
              {savingKey === "cat" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{catModal.editing ? "Update" : "Add"} Category</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Category Name" req><input className="form-input" placeholder="e.g. Fashion / Footwear / Sports Shoes" value={catModal.form.categoryName ?? ""} onChange={e => catModal.set("categoryName", e.target.value)} /></FG></div>
          <div className="form-grid-3">
            <FG label="Level">
              <select className="form-select" value={catModal.form.categoryLevel ?? ""} onChange={e => {
                const lv = e.target.value;
                catModal.set("categoryLevel", lv);
                catModal.set("categoryType", lv === "1" ? "Parent" : lv === "2" ? "Child" : "SubChild");
              }}>
                <option value="">Select</option>
                <option value="1">L1 – Parent</option>
                <option value="2">L2 – Child</option>
                <option value="3">L3 – Sub-Child</option>
              </select>
            </FG>
            <FG label="Type"><input className="form-input" value={catModal.form.categoryType ?? ""} readOnly style={{ background: "#F8FAFC", color: "#64748B" }} /></FG>
            <FG label="Status">{sel(catModal, "status", ["Active", "Inactive"], "Select status")}</FG>
          </div>
          <div className="form-full">
            <FG label="Parent Category">
              {(catModal.form.categoryLevel === "1" || catModal.form.categoryLevel === 1) ? (
                // L1 categories cannot have a parent
                <input className="form-input" value="(Root - No Parent)" readOnly style={{ background: "#F8FAFC", color: "#64748B", fontStyle: "italic" }} />
              ) : (
                // L2 and L3 categories can have parents - filter based on level
                <select className="form-select" value={catModal.form.parentCategoryId ?? ""} onChange={e => catModal.set("parentCategoryId", e.target.value)}>
                  <option value="">— None —</option>
                  {(() => {
                    // L2 categories can have L1 parents, L3 categories can have L2 parents
                    const parentLevel = catModal.form.categoryLevel === "2" || catModal.form.categoryLevel === 2 ? "1" : "2";
                    return categories
                      .filter(c => c.id !== catModal.editing?.id && String(c.categoryLevel) === parentLevel)
                      .map(c => (
                        <option key={c.id} value={String(c.id)}>{c.categoryName}</option>
                      ));
                  })()}
                </select>
              )}
            </FG>
          </div>
        </Modal>

        {/* ══ Brand Modal ══ */}
        <Modal open={brandModal.open} size="sm" onClose={brandModal.close}
          icon={Ic.tag} title={brandModal.editing ? "Edit Brand" : "Add Brand"} subtitle="BrandMaster"
          footer={<>
            <button className="btn-outline" onClick={brandModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "brand"} onClick={() => gSave("BrandMaster", brandModal.form, loadBrands, brandModal.close, !!brandModal.editing, "brand")}>
              {savingKey === "brand" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{brandModal.editing ? "Update" : "Add"} Brand</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Brand Name" req><input className="form-input" placeholder="e.g. Nike" value={brandModal.form.brandName ?? ""} onChange={e => brandModal.set("brandName", e.target.value)} /></FG></div>
          <div className="form-full"><FG label="Status">{sel(brandModal, "status", ["Active", "Inactive"], "Select")}</FG></div>
        </Modal>

        {/* ══ Pricing Modal ══ */}
        <Modal open={priceModal.open} size="md" onClose={priceModal.close}
          icon={Ic.dollar} title={priceModal.editing ? "Edit Pricing" : "Add Pricing"} subtitle="ProductPricing"
          footer={<>
            <button className="btn-outline" onClick={priceModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "price"} onClick={() => gSave("ProductPricing", priceModal.form, loadPricings, priceModal.close, !!priceModal.editing, "price")}>
              {savingKey === "price" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{priceModal.editing ? "Update" : "Add"} Pricing</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Product" req>{fksel(priceModal, "productId", products, "id", x => x.productName, "Select product")}</FG></div>
          <div className="form-grid-3">
            <FG label="Price Type">{sel(priceModal, "priceType", PRICE_TYPES, "Select type")}</FG>
            <FG label="Amount"><input className="form-input" type="number" placeholder="0.00" value={priceModal.form.amount ?? ""} onChange={e => priceModal.set("amount", e.target.value)} /></FG>
            <FG label="Currency">{sel(priceModal, "currency", CURRENCY_OPTIONS, "Select currency")}</FG>
          </div>
          <div className="form-grid-3">
            <FG label="Discount Type">{sel(priceModal, "discountType", DISCOUNT_TYPES, "Select")}</FG>
            <FG label="Discount Value"><input className="form-input" type="number" placeholder="0.00" value={priceModal.form.discountValue ?? ""} onChange={e => priceModal.set("discountValue", e.target.value)} /></FG>
            <FG label="Tax %"><input className="form-input" type="number" placeholder="18.00" value={priceModal.form.taxPercentage ?? ""} onChange={e => priceModal.set("taxPercentage", e.target.value)} /></FG>
          </div>
          <div className="form-grid-3">
            <FG label="Effective From"><input className="form-input" type="date" value={priceModal.form.effectiveFrom ?? ""} onChange={e => priceModal.set("effectiveFrom", e.target.value)} /></FG>
            <FG label="Effective To"><input className="form-input" type="date" value={priceModal.form.effectiveTo ?? ""} onChange={e => priceModal.set("effectiveTo", e.target.value)} /></FG>
            <FG label="Status">{sel(priceModal, "status", ["Active", "Inactive"], "Select")}</FG>
          </div>
        </Modal>

        {/* ══ Feature Modal ══ */}
        <Modal open={featModal.open} size="md" onClose={featModal.close}
          icon={Ic.zap} title={featModal.editing ? "Edit Feature" : "Add Feature"} subtitle="ProductFeature"
          footer={<>
            <button className="btn-outline" onClick={featModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "feat"} onClick={() => gSave("ProductFeature", featModal.form, loadFeatures, featModal.close, !!featModal.editing, "feat")}>
              {savingKey === "feat" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{featModal.editing ? "Update" : "Add"} Feature</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Product" req>{fksel(featModal, "productId", products, "id", x => x.productName, "Select product")}</FG></div>
          <div className="form-grid-2">
            <FG label="Feature Name" req><input className="form-input" placeholder="AI Lead Scoring" value={featModal.form.featureName ?? ""} onChange={e => featModal.set("featureName", e.target.value)} /></FG>
            <FG label="Feature Code"><input className="form-input" placeholder="FEAT-001" value={featModal.form.featureCode ?? ""} onChange={e => featModal.set("featureCode", e.target.value)} /></FG>
          </div>
          <div className="form-grid-2">
            <FG label="Feature Type">{sel(featModal, "featureType", FEATURE_TYPES, "Select type")}</FG>
            <FG label="Status">{sel(featModal, "status", ["Active", "Inactive"], "Select")}</FG>
          </div>
          <div className="toggle-row">
            {tog(featModal, "aiEnabled", "AI Enabled")}
            {tog(featModal, "automationEnabled", "Automation Enabled")}
            {tog(featModal, "procurementRequired", "Procurement Required")}
          </div>
          <div className="form-full"><FG label="Description">{txta(featModal, "description", "Feature description…")}</FG></div>
        </Modal>

        {/* ══ Variant Modal ══ */}
        <Modal open={varModal.open} size="md" onClose={varModal.close}
          icon={Ic.layers} title={varModal.editing ? "Edit Variant/SKU" : "Add Variant/SKU"} subtitle="ProductVariant"
          footer={<>
            <button className="btn-outline" onClick={varModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "var"} onClick={() => gSave("ProductVariant", varModal.form, loadVariants, varModal.close, !!varModal.editing, "var")}>
              {savingKey === "var" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{varModal.editing ? "Update" : "Add"} Variant</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Product" req>{fksel(varModal, "productId", products, "id", x => x.productName, "Select product")}</FG></div>
          <div className="form-grid-2">
            <FG label="SKU" req><input className="form-input" placeholder="NK-1001-BK-8" value={varModal.form.sku ?? ""} onChange={e => varModal.set("sku", e.target.value)} /></FG>
            <FG label="Barcode">
              <div style={{ display: "flex", gap: 6 }}>
                <input className="form-input" placeholder="EAN barcode" value={varModal.form.barcode ?? ""} onChange={e => varModal.set("barcode", e.target.value)} style={{ flex: 1 }} />
                <button type="button" className="btn-outline" style={{ whiteSpace: "nowrap", fontSize: 12, padding: "0 10px" }}
                  onClick={() => {
                    const ts = Date.now().toString();
                    const rand = Math.floor(Math.random() * 900 + 100).toString();
                    varModal.set("barcode", ts.slice(-9) + rand);
                  }}>
                  ⚡ Auto
                </button>
              </div>
            </FG>
          </div>
          <div className="form-grid-3">
            <FG label="Size">{sel(varModal, "size", SIZE_OPTIONS, "Select size")}</FG>
            <FG label="Color">{sel(varModal, "color", COLOR_OPTIONS, "Select color")}</FG>
            <FG label="Material">{sel(varModal, "material", MATERIAL_OPTIONS, "Select material")}</FG>
          </div>
          <div className="form-grid-3">
            <FG label="Weight (kg)"><input className="form-input" type="number" placeholder="0.500" value={varModal.form.weight ?? ""} onChange={e => varModal.set("weight", e.target.value)} /></FG>
            <FG label="MRP"><input className="form-input" type="number" placeholder="0.00" value={varModal.form.mrp ?? ""} onChange={e => varModal.set("mrp", e.target.value)} /></FG>
            <FG label="Sale Price"><input className="form-input" type="number" placeholder="0.00" value={varModal.form.salePrice ?? ""} onChange={e => varModal.set("salePrice", e.target.value)} /></FG>
          </div>
          <div className="form-full"><FG label="Status">{sel(varModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ B2B Modal ══ */}
        <Modal open={b2bModal.open} size="md" onClose={b2bModal.close}
          icon={Ic.building} title={b2bModal.editing ? "Edit B2B Config" : "Add B2B Config"} subtitle="B2BProductConfig"
          footer={<>
            <button className="btn-outline" onClick={b2bModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "b2b"} onClick={() => gSave("B2BProductConfig", b2bModal.form, loadB2bs, b2bModal.close, !!b2bModal.editing, "b2b")}>
              {savingKey === "b2b" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{b2bModal.editing ? "Update" : "Add"} Config</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Product" req>{fksel(b2bModal, "productId", products, "id", x => x.productName, "Select product")}</FG></div>
          <div className="form-grid-2">
            <FG label="Business Segment">
              <select className="form-select" value={b2bModal.form.businessSegment ?? ""} onChange={e => { b2bModal.set("businessSegment", e.target.value); b2bModal.set("industryVertical", ""); }}>
                <option value="">— Select Segment —</option>
                {SEGMENT_CODES.map(s => <option key={s.code} value={s.name}>{s.code} – {s.name}</option>)}
              </select>
            </FG>
            <FG label="Industry Vertical">
              <select className="form-select" value={b2bModal.form.industryVertical ?? ""} onChange={e => b2bModal.set("industryVertical", e.target.value)} disabled={!b2bModal.form.businessSegment}>
                <option value="">— Select Vertical —</option>
                {(INDUSTRY_VERTICALS[b2bModal.form.businessSegment] || []).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </FG>
          </div>
          <div className="form-grid-2">
            <FG label="Deployment Type">{sel(b2bModal, "deploymentType", DEPLOYMENT_TYPES, "Select")}</FG>
            <FG label="Tenant Type">{sel(b2bModal, "tenantType", TENANT_TYPES, "Select")}</FG>
          </div>
          <div className="form-grid-3">
            <FG label="SLA Tier">
              <select className="form-select" value={b2bModal.form.slaTier ?? ""} onChange={e => b2bModal.set("slaTier", e.target.value)}>
                <option value="">— Select Tier —</option>
                {SLA_TIERS.map(t => <option key={t.code} value={t.name}>{t.name} ({t.responseTime})</option>)}
              </select>
            </FG>
            <FG label="Compliance">
              <select className="form-select" value={b2bModal.form.complianceType ?? ""} onChange={e => b2bModal.set("complianceType", e.target.value)}>
                <option value="">— Select —</option>
                {COMPLIANCE_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FG>
            <FG label="User Limit"><input className="form-input" type="number" placeholder="100" value={b2bModal.form.userLimit ?? ""} onChange={e => b2bModal.set("userLimit", e.target.value)} /></FG>
          </div>
          <div className="toggle-row">
            {tog(b2bModal, "apiAccess", "API Access")}{tog(b2bModal, "ssoEnabled", "SSO Enabled")}{tog(b2bModal, "whiteLabelEnabled", "White Label")}{tog(b2bModal, "customPricing", "Custom Pricing")}{tog(b2bModal, "procurementRequired", "Procurement Required")}
          </div>
          <div className="form-full"><FG label="Feature Access Config (JSON)">{txta(b2bModal, "featureAccessConfig", '{"reporting":true,"export":false}')}</FG></div>
          <div className="form-full"><FG label="Status">{sel(b2bModal, "status", ["Active", "Inactive"], "Select")}</FG></div>
        </Modal>

        {/* ══ Plan Modal ══ */}
        <Modal open={planModal.open} size="md" onClose={planModal.close}
          icon={Ic.plan} title={planModal.editing ? "Edit Plan" : "Add Subscription Plan"} subtitle="SubscriptionPlan"
          footer={<>
            <button className="btn-outline" onClick={planModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "plan"} onClick={() => gSave("SubscriptionPlan", planModal.form, loadPlans, planModal.close, !!planModal.editing, "plan")}>
              {savingKey === "plan" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{planModal.editing ? "Update" : "Add"} Plan</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Product" req>{fksel(planModal, "productId", products, "id", x => x.productName, "Select product")}</FG></div>
          <div className="form-grid-2">
            <FG label="Plan Name" req><input className="form-input" placeholder="Starter / Pro / Enterprise" value={planModal.form.planName ?? ""} onChange={e => planModal.set("planName", e.target.value)} /></FG>
            <FG label="Plan Code"><input className="form-input" placeholder="PLAN-001" value={planModal.form.planCode ?? ""} onChange={e => planModal.set("planCode", e.target.value)} /></FG>
          </div>
          <div className="form-grid-3">
            <FG label="Billing Cycle">{sel(planModal, "billingCycle", BILLING_CYCLES.length ? BILLING_CYCLES : ["Monthly", "Yearly", "Custom"], "Select cycle")}</FG>
            <FG label="Base Price"><input className="form-input" type="number" placeholder="0.00" value={planModal.form.basePrice ?? ""} onChange={e => planModal.set("basePrice", e.target.value)} /></FG>
            <FG label="Currency"><input className="form-input" placeholder="INR" value={planModal.form.currency ?? ""} onChange={e => planModal.set("currency", e.target.value)} /></FG>
          </div>
          <div className="form-grid-3">
            <FG label="Storage (GB)"><input className="form-input" type="number" placeholder="10" value={planModal.form.storageLimitGb ?? ""} onChange={e => planModal.set("storageLimitGb", e.target.value)} /></FG>
            <FG label="API Limit"><input className="form-input" type="number" placeholder="10000" value={planModal.form.apiLimit ?? ""} onChange={e => planModal.set("apiLimit", e.target.value)} /></FG>
            <FG label="User Limit"><input className="form-input" type="number" placeholder="50" value={planModal.form.userLimit ?? ""} onChange={e => planModal.set("userLimit", e.target.value)} /></FG>
          </div>
          <div className="toggle-row">{tog(planModal, "trialEnabled", "Trial Enabled")}</div>
          {planModal.form.trialEnabled && <div className="form-full"><FG label="Trial Days"><input className="form-input" type="number" placeholder="14" value={planModal.form.trialDays ?? ""} onChange={e => planModal.set("trialDays", e.target.value)} /></FG></div>}
          <div className="form-full"><FG label="Feature Access Config (JSON)">{txta(planModal, "featureAccessConfig", '{"ai_scoring":true}')}</FG></div>
          <div className="form-full"><FG label="Status">{sel(planModal, "status", ["Active", "Inactive"], "Select")}</FG></div>
        </Modal>

        {/* ══ Tag Modal ══ */}
        <Modal open={tagModal.open} size="sm" onClose={tagModal.close}
          icon={Ic.tag} title={tagModal.editing ? "Edit Tag" : "Add Tag"} subtitle="ProductTag"
          footer={<>
            <button className="btn-outline" onClick={tagModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "tag"} onClick={() => gSave("ProductTag", tagModal.form, loadTags, tagModal.close, !!tagModal.editing, "tag")}>
              {savingKey === "tag" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{tagModal.editing ? "Update" : "Add"} Tag</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Tag Name" req><input className="form-input" placeholder="Tag name" value={tagModal.form.tagName ?? ""} onChange={e => tagModal.set("tagName", e.target.value)} /></FG></div>
          <div className="form-full"><FG label="Tag Type">{sel(tagModal, "tagType", TAG_TYPES.length ? TAG_TYPES : ["Seasonal", "Premium", "Discount", "Other"], "Select type")}</FG></div>
        </Modal>

        {/* ══ Tag Mapping Modal ══ */}
        <Modal open={tmModal.open} size="sm" onClose={tmModal.close}
          icon={Ic.link} title={tmModal.editing ? "Edit Tag Mapping" : "Map Tag to Product"} subtitle="ProductTagMapping"
          footer={<>
            <button className="btn-outline" onClick={tmModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "tagmap"} onClick={() => gSave("ProductTagMapping", tmModal.form, loadTagMaps, tmModal.close, !!tmModal.editing, "tagmap")}>
              {savingKey === "tagmap" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{tmModal.editing ? "Update" : "Map Tag"}</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Product" req>{fksel(tmModal, "productId", products, "id", x => x.productName, "Select product")}</FG></div>
          <div className="form-full"><FG label="Tag" req>{fksel(tmModal, "tagId", tags, "id", x => `${x.tagName} (${x.tagType})`, "Select tag")}</FG></div>
        </Modal>

        {/* ══ Relationship Modal ══ */}
        <Modal open={relModal.open} size="md" onClose={relModal.close}
          icon={Ic.link}
          title={relModal.editing ? "Edit Product Relationship" : "Add Product Relationship"}
          subtitle="Define parent → child product dependencies and bundle relationships"
          footer={<>
            <button className="btn-outline" onClick={relModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "rel"} onClick={() => gSave("ProductRelationship", relModal.form, loadRelations, relModal.close, !!relModal.editing, "rel")}>
              {savingKey === "rel" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{relModal.editing ? "Update" : "Add"} Relationship</>}
            </button>
          </>}>

          {/* Visual guide */}
          <div style={{ background: "linear-gradient(135deg,#EEF2FF,#F5F3FF)", border: "1.5px solid #C7D2FE", borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#1652CC", marginBottom: 6 }}>📌 How Product Relationships Work</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "#475569" }}>
              <span style={{ background: "#EEF2FF", border: "1.5px solid #C7D2FE", borderRadius: 8, padding: "4px 10px", fontWeight: 700, color: "#1652CC" }}>Parent Product</span>
              <span style={{ fontSize: 18, color: "#94A3B8" }}>→</span>
              <span style={{ background: "#F5F3FF", border: "1.5px solid #DDD6FE", borderRadius: 8, padding: "4px 10px", fontWeight: 700, color: "#7C3AED" }}>Child / Add-on Product</span>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "#64748B" }}>e.g. CRM → AI Module</span>
            </div>
          </div>

          <div className="sec-divider">Products</div>
          <div className="form-grid-2" style={{ marginBottom: 14 }}>
            <FG label="Parent Product (Base)" req>
              <select className="form-select" value={relModal.form.parentProductId ?? ""} onChange={e => relModal.set("parentProductId", e.target.value)}>
                <option value="">— Select base / parent product —</option>
                {products.map(x => <option key={x.id} value={String(x.id)}>{x.productName}{x.productCode ? ` (${x.productCode})` : ""}</option>)}
              </select>
            </FG>
            <FG label="Child / Add-on Product" req>
              <select className="form-select" value={relModal.form.childProductId ?? ""} onChange={e => relModal.set("childProductId", e.target.value)}>
                <option value="">— Select child / linked product —</option>
                {products.filter(x => x.id != relModal.form.parentProductId).map(x => <option key={x.id} value={String(x.id)}>{x.productName}{x.productCode ? ` (${x.productCode})` : ""}</option>)}
              </select>
            </FG>
          </div>

          <div className="sec-divider">Relationship Details</div>
          <div className="form-grid-2" style={{ marginBottom: 14 }}>
            <FG label="Relationship Type">
              <select className="form-select" value={relModal.form.relationshipType ?? ""} onChange={e => relModal.set("relationshipType", e.target.value)}>
                <option value="">— Select relationship type —</option>
                {(RELATIONSHIP_TYPES).map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </FG>
            <FG label="Display Order (for sorting)">
              <input className="form-input" type="number" placeholder="e.g. 1" value={relModal.form.displayOrder ?? ""} onChange={e => relModal.set("displayOrder", e.target.value)} />
            </FG>
          </div>
          <div className="form-grid-2" style={{ marginBottom: 14 }}>
            <FG label="Effective From Date">
              <input className="form-input" type="date" value={relModal.form.effectiveFrom ?? ""} onChange={e => relModal.set("effectiveFrom", e.target.value)} />
            </FG>
            <FG label="Effective To Date">
              <input className="form-input" type="date" value={relModal.form.effectiveTo ?? ""} onChange={e => relModal.set("effectiveTo", e.target.value)} />
            </FG>
          </div>
          <div className="form-full" style={{ marginBottom: 14 }}>
            <FG label="Relationship Notes / Description">
              <textarea className="form-textarea" placeholder="Describe why these products are related…" value={relModal.form.description ?? ""} onChange={e => relModal.set("description", e.target.value)} style={{ minHeight: 70 }} />
            </FG>
          </div>
          <div className="toggle-row">
            <FormToggle checked={relModal.form.dependencyRequired} onChange={e => relModal.set("dependencyRequired", e.target.checked)} label="Dependency Required (child cannot exist without parent)" />
          </div>
        </Modal>

        {/* ══ Warehouse Modal ══ */}
        <Modal open={whModal.open} size="sm" onClose={whModal.close}
          icon={Ic.warehouse} title={whModal.editing ? "Edit Warehouse" : "Add Warehouse"} subtitle="Warehouse"
          footer={<>
            <button className="btn-outline" onClick={whModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "wh"} onClick={() => gSave("Warehouse", whModal.form, loadWarehouses, whModal.close, !!whModal.editing, "wh")}>
              {savingKey === "wh" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{whModal.editing ? "Update" : "Add"} Warehouse</>}
            </button>
          </>}>
          <div className="form-full"><FG label="Warehouse Name" req><input className="form-input" placeholder="Mumbai Central" value={whModal.form.warehouseName ?? ""} onChange={e => whModal.set("warehouseName", e.target.value)} /></FG></div>
          <div className="form-full"><FG label="Location"><input className="form-input" placeholder="City, State" value={whModal.form.location ?? ""} onChange={e => whModal.set("location", e.target.value)} /></FG></div>
          <div className="form-full"><FG label="Status">{sel(whModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Inventory Modal ══ */}
        <Modal open={invModal.open} size="lg" onClose={invModal.close}
          icon={Ic.box}
          title={invModal.editing ? "Edit Inventory Record" : "Add Inventory"}
          subtitle="Product → SKU/Variant → Warehouse → Stock Location (Row · Rack · Bin)"
          footer={<>
            <button className="btn-outline" onClick={invModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "inv"} onClick={() => gSave("ProductInventory", invModal.form, loadInventory, invModal.close, !!invModal.editing, "inv")}>
              {savingKey === "inv" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{invModal.editing ? "Update" : "Add"} Inventory</>}
            </button>
          </>}>

          {/* ── Transaction Type Selector ── */}
          <div className="sec-divider">Transaction Type</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            {[
              { k: "INITIAL", label: "📦 Initial Stock Update", desc: "Opening / first-time stock entry for a product-warehouse combination", color: "#059669", bg: "#ECFDF5", border: "#A7F3D0" },
              { k: "MISC", label: "⚡ Miscellaneous Transaction", desc: "Adjustment, write-off, return, damage — add (+) or remove (−) quantity", color: "#7C3AED", bg: "#F5F3FF", border: "#C4B5FD" },
            ].map(t => (
              <button key={t.k} onClick={() => invModal.set("transactionType", t.k)} style={{
                flex: 1, padding: "12px 14px", borderRadius: 10, border: `2px solid ${invModal.form.transactionType === t.k ? t.color : "#E2E8F0"}`,
                background: invModal.form.transactionType === t.k ? t.bg : "#fff",
                cursor: "pointer", fontFamily: "'DM Sans',sans-serif", textAlign: "left", transition: "all .15s",
              }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: invModal.form.transactionType === t.k ? t.color : "#475569" }}>{t.label}</div>
                <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 4, lineHeight: 1.5 }}>{t.desc}</div>
              </button>
            ))}
          </div>

          {/* ── Section 1: Product + SKU ── */}
          <div className="sec-divider">Product & SKU (Stock Maintained at SKU Level)</div>
          <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 10, padding: "14px 16px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "#64748B", marginBottom: 10, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              {Ic.layers} Stock is always tracked at the <strong>SKU / Variant</strong> level. Select the parent product first, then the specific SKU.
            </div>
            <div className="form-grid-2" style={{ marginBottom: 10 }}>
              <FG label="Product (Parent)" req>
                <select className="form-select" value={invModal.form.productId ?? ""}
                  onChange={e => { invModal.set("productId", e.target.value); invModal.set("variantId", ""); }}>
                  <option value="">— Select product —</option>
                  {products.map(p => <option key={p.id} value={String(p.id)}>{p.productName}{p.productCode ? ` · ${p.productCode}` : ""}</option>)}
                </select>
              </FG>
              <FG label="SKU / Variant" req>
                <select className="form-select" value={invModal.form.variantId ?? ""} onChange={e => invModal.set("variantId", e.target.value)}
                  disabled={!invModal.form.productId}>
                  <option value="">— Select SKU —</option>
                  {variants.filter(v => v.productId == invModal.form.productId).map(v => (
                    <option key={v.id} value={String(v.id)}>{v.sku}{v.color ? ` · ${v.color}` : ""}{v.size ? ` · ${v.size}` : ""}</option>
                  ))}
                </select>
              </FG>
            </div>
            {/* Show selected SKU details */}
            {invModal.form.variantId && (() => {
              const sv = variants.find(v => v.id == invModal.form.variantId);
              return sv ? (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {sv.sku && <span className="badge badge-violet">SKU: {sv.sku}</span>}
                  {sv.barcode && <span className="badge badge-slate">Barcode: {sv.barcode}</span>}
                  {sv.color && <span className="badge badge-blue">{sv.color}</span>}
                  {sv.size && <span className="badge badge-amber">Size: {sv.size}</span>}
                  {sv.mrp && <span className="badge badge-green">MRP: ₹{sv.mrp}</span>}
                </div>
              ) : null;
            })()}
          </div>

          {/* ── Section 2: Warehouse ── */}
          <div className="sec-divider">Warehouse</div>
          <div className="form-full" style={{ marginBottom: 14 }}>
            <FG label="Warehouse (optional — defaults to organization if not selected)">
              <select className="form-select" value={invModal.form.warehouseId ?? ""} onChange={e => invModal.set("warehouseId", e.target.value)}>
                <option value="">🏢 Default (Organization Warehouse)</option>
                {warehouses.map(w => <option key={w.id} value={String(w.id)}>{w.warehouseName}{w.location ? ` — ${w.location}` : ""}</option>)}
              </select>
            </FG>
            {!invModal.form.warehouseId && (
              <div style={{ fontSize: 11, color: "#059669", fontWeight: 600, marginTop: 4, display: "flex", alignItems: "center", gap: 5 }}>
                {Ic.check} Will be stored under the default organization warehouse
              </div>
            )}
          </div>

          {/* ── Section 3: Storage Location — Row · Rack · Bin ── */}
          <div className="sec-divider">Storage Location (Row · Rack · Bin)</div>
          <div style={{ background: "#FAFBFD", border: "1px solid #E2E8F0", borderRadius: 10, padding: "14px 16px", marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "#64748B", marginBottom: 10, fontWeight: 600 }}>
              🗄️ Define the exact physical location. You can use any combination — Row only, Rack only, Bin only, or all three. Leave blank if not applicable.
            </div>
            <div className="form-grid-3" style={{ marginBottom: 10 }}>
              <FG label="Row">
                <input className="form-input" placeholder="e.g. A, Row-1, North" value={invModal.form.rowLabel ?? ""} onChange={e => invModal.set("rowLabel", e.target.value)} />
              </FG>
              <FG label="Rack">
                <input className="form-input" placeholder="e.g. R1, Rack-3" value={invModal.form.rackLabel ?? ""} onChange={e => invModal.set("rackLabel", e.target.value)} />
              </FG>
              <FG label="Bin">
                <input className="form-input" placeholder="e.g. B12, Shelf-2" value={invModal.form.binLabel ?? ""} onChange={e => invModal.set("binLabel", e.target.value)} />
              </FG>
            </div>
            <div className="form-full">
              <FG label="Full Location Code (auto-composed or manual)">
                <input className="form-input" placeholder="e.g. A-R1-B12 (auto-filled from Row·Rack·Bin above)"
                  value={invModal.form.locationCode || [invModal.form.rowLabel, invModal.form.rackLabel, invModal.form.binLabel].filter(Boolean).join("-") || ""}
                  onChange={e => invModal.set("locationCode", e.target.value)} />
              </FG>
            </div>
          </div>

          {/* ── Section 4: Quantity ── */}
          <div className="sec-divider">
            {invModal.form.transactionType === "MISC" ? "Transaction Quantity" : "Stock Quantities"}
          </div>

          {invModal.form.transactionType === "MISC" ? (
            <div>
              <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                {[
                  { d: "+", label: "➕ Add Stock", desc: "Increase quantity (return / adjustment)", color: "#059669", bg: "#ECFDF5", border: "#A7F3D0" },
                  { d: "-", label: "➖ Remove Stock", desc: "Decrease quantity (damage / write-off)", color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
                ].map(opt => (
                  <button key={opt.d} onClick={() => invModal.set("transactionDirection", opt.d)} style={{
                    flex: 1, padding: "10px 14px", borderRadius: 10, border: `2px solid ${invModal.form.transactionDirection === opt.d ? opt.color : "#E2E8F0"}`,
                    background: invModal.form.transactionDirection === opt.d ? opt.bg : "#fff",
                    cursor: "pointer", fontFamily: "'DM Sans',sans-serif", textAlign: "left", transition: "all .15s",
                  }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: invModal.form.transactionDirection === opt.d ? opt.color : "#475569" }}>{opt.label}</div>
                    <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 2 }}>{opt.desc}</div>
                  </button>
                ))}
              </div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label={`Quantity to ${invModal.form.transactionDirection === "+" ? "Add" : "Remove"}`} req>
                  <input className="form-input" type="number" placeholder="Enter quantity"
                    value={invModal.form.transactionQty ?? ""} onChange={e => invModal.set("transactionQty", e.target.value)}
                    style={{ border: `1.5px solid ${invModal.form.transactionDirection === "+" ? "#A7F3D0" : "#FECACA"}` }} />
                </FG>
                <FG label="Reorder Level">
                  <input className="form-input" type="number" placeholder="Min stock before reorder" value={invModal.form.reorderLevel ?? ""} onChange={e => invModal.set("reorderLevel", e.target.value)} />
                </FG>
              </div>
              <div className="form-full">
                <FG label="Transaction Note / Reason">
                  <textarea className="form-textarea" placeholder="Reason for adjustment (e.g. damaged goods, customer return, audit correction)…"
                    value={invModal.form.transactionNote ?? ""} onChange={e => invModal.set("transactionNote", e.target.value)} style={{ minHeight: 70 }} />
                </FG>
              </div>
            </div>
          ) : (
            <div>
              <div className="form-grid-2" style={{ marginBottom: 14 }}>
                <FG label="Opening / Available Quantity" req>
                  <FormInput value={invModal.form.quantityAvailable} onChange={e => invModal.set("quantityAvailable", e.target.value)} placeholder="0" type="number" disabled={!!invModal.editing} />
                </FG>
                <FG label="Reserved Quantity">
                  <FormInput value={invModal.form.reservedQuantity} onChange={e => invModal.set("reservedQuantity", e.target.value)} placeholder="0" type="number" disabled={!!invModal.editing} />
                </FG>
              </div>
              <div className="form-full" style={{ marginBottom: 14 }}>
                <FG label="Reorder Level (alert when stock falls below this)">
                  <input className="form-input" type="number" placeholder="e.g. 10" value={invModal.form.reorderLevel ?? ""} onChange={e => invModal.set("reorderLevel", e.target.value)} />
                </FG>
              </div>
              {invModal.editing && (
                <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#92400E", fontWeight: 600 }}>
                  ⚠️ Opening quantities are locked after initial entry. Use Miscellaneous Transaction to adjust.
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* ══ Business Segment Modal ══ */}
        <Modal open={segModal.open} size="sm" onClose={segModal.close}
          icon={Ic.building} title={segModal.editing ? "Edit Business Segment" : "Add Business Segment"} subtitle="BusinessSegment"
          footer={<>
            <button className="btn-outline" onClick={segModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "seg"} onClick={() => gSave("BusinessSegment", segModal.form, loadSegments, segModal.close, !!segModal.editing, "seg")}>
              {savingKey === "seg" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{segModal.editing ? "Update" : "Add"} Segment</>}
            </button>
          </>}>
          <div className="form-grid-2">
            <FG label="Segment Code" req>
              <select className="form-select" value={segModal.form.segmentCode ?? ""} onChange={e => { const s = SEGMENT_CODES.find(x => x.code === e.target.value); segModal.set("segmentCode", e.target.value); if (s) segModal.set("segmentName", s.name); }}>
                <option value="">— Select Code —</option>
                {SEGMENT_CODES.map(s => <option key={s.code} value={s.code}>{s.code} – {s.name}</option>)}
              </select>
            </FG>
            <FG label="Segment Name" req><input className="form-input" placeholder="Retail" value={segModal.form.segmentName ?? ""} onChange={e => segModal.set("segmentName", e.target.value)} /></FG>
          </div>
          <div className="form-full"><FG label="Description">{txta(segModal, "description", "Brief description…")}</FG></div>
          <div className="form-full"><FG label="Status">{sel(segModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Industry Vertical Modal ══ */}
        <Modal open={vertModal.open} size="sm" onClose={vertModal.close}
          icon={Ic.flow} title={vertModal.editing ? "Edit Industry Vertical" : "Add Industry Vertical"} subtitle="IndustryVertical"
          footer={<>
            <button className="btn-outline" onClick={vertModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "vert"} onClick={() => gSave("IndustryVertical", vertModal.form, loadVerticals, vertModal.close, !!vertModal.editing, "vert")}>
              {savingKey === "vert" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{vertModal.editing ? "Update" : "Add"} Vertical</>}
            </button>
          </>}>
          <div className="form-grid-2">
            <FG label="Vertical Code" req><input className="form-input" placeholder="FASH" value={vertModal.form.verticalCode ?? ""} onChange={e => vertModal.set("verticalCode", e.target.value)} /></FG>
            <FG label="Vertical Name" req><input className="form-input" placeholder="Fashion" value={vertModal.form.verticalName ?? ""} onChange={e => vertModal.set("verticalName", e.target.value)} /></FG>
          </div>
          <div className="form-full">
            <FG label="Business Segment" req>
              <select className="form-select" value={vertModal.form.businessSegment ?? ""} onChange={e => vertModal.set("businessSegment", e.target.value)}>
                <option value="">— Select Segment —</option>
                {SEGMENT_CODES.map(s => <option key={s.code} value={s.name}>{s.code} – {s.name}</option>)}
              </select>
            </FG>
          </div>
          <div className="form-full"><FG label="Status">{sel(vertModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ SLA Tier Modal ══ */}
        <Modal open={slaModal.open} size="sm" onClose={slaModal.close}
          icon={Ic.plan} title={slaModal.editing ? "Edit SLA Tier" : "Add SLA Tier"} subtitle="SlaTier"
          footer={<>
            <button className="btn-outline" onClick={slaModal.close}>Cancel</button>
            <button
              className="btn-primary"
              disabled={savingKey === "sla"}
              onClick={() => {
                if (!slaModal.form.tierCode?.trim()) {
                  notify("Tier Code is required", "error");
                  return;
                }
                if (!slaModal.form.tierName?.trim()) {
                  notify("Tier Name is required", "error");
                  return;
                }
                const code = slaModal.form.tierCode.trim().toUpperCase();
                const currId = slaModal.form.id;
                if (slaTiers.some(t => t.tierCode?.trim().toUpperCase() === code && t.id !== currId)) {
                  notify(`SLA Tier Code "${code}" already exists. Please choose a unique Tier Code.`, "error");
                  return;
                }
                const resp = slaModal.form.responseTime !== "" && slaModal.form.responseTime != null ? parseInt(slaModal.form.responseTime) : null;
                const resol = slaModal.form.resolutionTime !== "" && slaModal.form.resolutionTime != null ? parseInt(slaModal.form.resolutionTime) : null;
                const payload = {
                  ...slaModal.form,
                  tierCode: code,
                  responseTime: resp,
                  responseTimeHrs: resp,
                  resolutionTime: resol,
                  resolutionTimeHrs: resol,
                };
                gSave("SlaTier", payload, loadSlaTiers, slaModal.close, !!slaModal.editing, "sla");
              }}
            >
              {savingKey === "sla" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{slaModal.editing ? "Update" : "Add"} SLA Tier</>}
            </button>
          </>}>
          <div className="form-grid-2">
            <FG label="Tier Code" req><input className="form-input" placeholder="G / S / B" value={slaModal.form.tierCode ?? ""} onChange={e => slaModal.set("tierCode", e.target.value)} /></FG>
            <FG label="Tier Name" req>
              <select className="form-select" value={slaModal.form.tierName ?? ""} onChange={e => slaModal.set("tierName", e.target.value)}>
                <option value="">— Select —</option>
                {["Gold", "Silver", "Bronze", "Platinum", "Standard"].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FG>
          </div>
          <div className="form-grid-2">
            <FG label="Response Time (hrs)"><input className="form-input" type="number" placeholder="4" value={slaModal.form.responseTime ?? ""} onChange={e => slaModal.set("responseTime", e.target.value)} /></FG>
            <FG label="Resolution Time (hrs)"><input className="form-input" type="number" placeholder="24" value={slaModal.form.resolutionTime ?? ""} onChange={e => slaModal.set("resolutionTime", e.target.value)} /></FG>
          </div>
          <div className="form-full"><FG label="Status">{sel(slaModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Compliance Modal ══ */}
        <Modal open={compModal.open} size="sm" onClose={compModal.close}
          icon={Ic.check} title={compModal.editing ? "Edit Compliance" : "Add Compliance"} subtitle="ComplianceMaster"
          footer={<>
            <button className="btn-outline" onClick={compModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "comp"} onClick={() => gSave("ComplianceMaster", compModal.form, loadCompliances, compModal.close, !!compModal.editing, "comp")}>
              {savingKey === "comp" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{compModal.editing ? "Update" : "Add"} Compliance</>}
            </button>
          </>}>
          <div className="form-full">
            <FG label="Compliance Name" req>
              <select className="form-select" value={compModal.form.complianceName ?? ""} onChange={e => compModal.set("complianceName", e.target.value)}>
                <option value="">— Select Compliance —</option>
                {COMPLIANCE_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FG>
          </div>
          <div className="form-full"><FG label="Description">{txta(compModal, "description", "Compliance description…")}</FG></div>
          <div className="form-full"><FG label="Status">{sel(compModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Product Family Modal ══ */}
        <Modal open={famModal.open} size="sm" onClose={famModal.close}
          icon={Ic.layers} title={famModal.editing ? "Edit Product Family" : "Add Product Family"} subtitle="ProductFamily"
          footer={<>
            <button className="btn-outline" onClick={famModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "fam"} onClick={() => gSave("ProductFamily", famModal.form, loadFamilies, famModal.close, !!famModal.editing, "fam")}>
              {savingKey === "fam" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{famModal.editing ? "Update" : "Add"} Family</>}
            </button>
          </>}>
          <div className="form-grid-2">
            <FG label="Family Code" req><input className="form-input" placeholder="FAM-001" value={famModal.form.familyCode ?? ""} onChange={e => famModal.set("familyCode", e.target.value)} /></FG>
            <FG label="Family Name" req><input className="form-input" placeholder="Nike Air Max Series" value={famModal.form.familyName ?? ""} onChange={e => famModal.set("familyName", e.target.value)} /></FG>
          </div>
          <div className="form-grid-2">
            <FG label="Category">{fksel(famModal, "categoryId", categories.filter(c => !c.parentCategoryId), "id", x => x.categoryName, "Select category")}</FG>
            <FG label="Brand">{fksel(famModal, "brandId", brands, "id", x => x.brandName, "Select brand")}</FG>
          </div>
          <div className="form-full"><FG label="Status">{sel(famModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Variant Type Modal ══ */}
        <Modal open={vtModal.open} size="sm" onClose={vtModal.close}
          icon={Ic.layers} title={vtModal.editing ? "Edit Variant Type" : "Add Variant Type"} subtitle="VariantTypeMaster"
          footer={<>
            <button className="btn-outline" onClick={vtModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "vt"} onClick={() => gSave("VariantTypeMaster", vtModal.form, loadVarTypes, vtModal.close, !!vtModal.editing, "vt")}>
              {savingKey === "vt" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{vtModal.editing ? "Update" : "Add"} Variant Type</>}
            </button>
          </>}>
          <div className="form-full">
            <FG label="Type Name" req>
              <select className="form-select" value={vtModal.form.typeName ?? ""} onChange={e => vtModal.set("typeName", e.target.value)}>
                <option value="">— Select Type —</option>
                {VARIANT_TYPE_OPTS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FG>
          </div>
          <div className="form-full"><FG label="Description">{txta(vtModal, "description", "Type description…")}</FG></div>
          <div className="form-full"><FG label="Status">{sel(vtModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Variant Value Modal ══ */}
        <Modal open={vvModal.open} size="sm" onClose={vvModal.close}
          icon={Ic.layers} title={vvModal.editing ? "Edit Variant Value" : "Add Variant Value"} subtitle="VariantValueMaster"
          footer={<>
            <button className="btn-outline" onClick={vvModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "vv"} onClick={() => gSave("VariantValueMaster", vvModal.form, loadVarValues, vvModal.close, !!vvModal.editing, "vv")}>
              {savingKey === "vv" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{vvModal.editing ? "Update" : "Add"} Variant Value</>}
            </button>
          </>}>
          <div className="form-full">
            <FG label="Variant Type" req>{fksel(vvModal, "variantTypeId", variantTypes, "id", x => x.typeName, "Select variant type")}</FG>
          </div>
          <div className="form-grid-2">
            <FG label="Value Name" req><input className="form-input" placeholder="e.g. Black, XL, Cotton" value={vvModal.form.valueName ?? ""} onChange={e => vvModal.set("valueName", e.target.value)} /></FG>
            <FG label="Display Order"><input className="form-input" type="number" placeholder="1" value={vvModal.form.displayOrder ?? ""} onChange={e => vvModal.set("displayOrder", e.target.value)} /></FG>
          </div>
          <div className="form-full"><FG label="Status">{sel(vvModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Offer Modal ══ */}
        <Modal open={offerModal.open} size="md" onClose={offerModal.close}
          icon={Ic.sparkle} title={offerModal.editing ? "Edit Offer" : "Add Offer"} subtitle="OfferMaster"
          footer={<>
            <button className="btn-outline" onClick={offerModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "offer"} onClick={() => gSave("OfferMaster", offerModal.form, loadOffers, offerModal.close, !!offerModal.editing, "offer")}>
              {savingKey === "offer" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{offerModal.editing ? "Update" : "Add"} Offer</>}
            </button>
          </>}>
          <div className="form-grid-2">
            <FG label="Offer Code" req><input className="form-input" placeholder="SALE2024" value={offerModal.form.offerCode ?? ""} onChange={e => offerModal.set("offerCode", e.target.value)} /></FG>
            <FG label="Offer Name" req><input className="form-input" placeholder="Summer Sale 20%" value={offerModal.form.offerName ?? ""} onChange={e => offerModal.set("offerName", e.target.value)} /></FG>
          </div>
          <div className="form-grid-2">
            <FG label="Offer Type">
              <select className="form-select" value={offerModal.form.offerType ?? ""} onChange={e => offerModal.set("offerType", e.target.value)}>
                <option value="">— Select Type —</option>
                {OFFER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FG>
            <FG label="Discount Type">{sel(offerModal, "discountType", DISCOUNT_TYPES, "Select")}</FG>
          </div>
          <div className="form-grid-2">
            <FG label="Discount Value"><input className="form-input" type="number" placeholder="20" value={offerModal.form.discountValue ?? ""} onChange={e => offerModal.set("discountValue", e.target.value)} /></FG>
            <FG label="Status">{sel(offerModal, "status", ["Active", "Inactive", "Scheduled", "Expired"], "Select status")}</FG>
          </div>
          <div className="form-grid-2">
            <FG label="Start Date"><input className="form-input" type="date" value={offerModal.form.startDate ?? ""} onChange={e => offerModal.set("startDate", e.target.value)} /></FG>
            <FG label="End Date"><input className="form-input" type="date" value={offerModal.form.endDate ?? ""} onChange={e => offerModal.set("endDate", e.target.value)} /></FG>
          </div>
          <div className="form-grid-3">
            <FG label="Category">{fksel(offerModal, "categoryId", categories.filter(c => !c.parentCategoryId), "id", x => x.categoryName, "All categories")}</FG>
            <FG label="Brand">{fksel(offerModal, "brandId", brands, "id", x => x.brandName, "All brands")}</FG>
            <FG label="Product">{fksel(offerModal, "productId", products, "id", x => x.productName, "All products")}</FG>
          </div>
        </Modal>

        {/* ══ Coupon Modal ══ */}
        <Modal open={couponModal.open} size="md" onClose={couponModal.close}
          icon={Ic.tag} title={couponModal.editing ? "Edit Coupon" : "Add Coupon"} subtitle="Offer Coupons"
          footer={<>
            <button className="btn-outline" onClick={couponModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "coupon"} onClick={() => gSave("OfferCoupon", couponModal.form, loadCoupons, couponModal.close, !!couponModal.editing, "coupon")}>
              {savingKey === "coupon" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{couponModal.editing ? "Update" : "Add"} Coupon</>}
            </button>
          </>}>
          <div className="form-grid-2">
            <FG label="Coupon Code" req><input className="form-input" placeholder="SAVE10" value={couponModal.form.couponCode ?? ""} onChange={e => couponModal.set("couponCode", e.target.value)} /></FG>
            <FG label="Discount Type">{sel(couponModal, "discountType", DISCOUNT_TYPES, "Select type")}</FG>
          </div>
          <div className="form-grid-3">
            <FG label="Discount Value"><input className="form-input" type="number" placeholder="10" value={couponModal.form.discountValue ?? ""} onChange={e => couponModal.set("discountValue", e.target.value)} /></FG>
            <FG label="Max Discount (₹)"><input className="form-input" type="number" placeholder="500" value={couponModal.form.maxDiscount ?? ""} onChange={e => couponModal.set("maxDiscount", e.target.value)} /></FG>
            <FG label="Min Cart Value (₹)"><input className="form-input" type="number" placeholder="1000" value={couponModal.form.minCartValue ?? ""} onChange={e => couponModal.set("minCartValue", e.target.value)} /></FG>
          </div>
          <div className="form-grid-2">
            <FG label="Start Date"><input className="form-input" type="date" value={couponModal.form.startDate ?? ""} onChange={e => couponModal.set("startDate", e.target.value)} /></FG>
            <FG label="End Date"><input className="form-input" type="date" value={couponModal.form.endDate ?? ""} onChange={e => couponModal.set("endDate", e.target.value)} /></FG>
          </div>
          <div className="form-grid-2">
            <FG label="Usage Limit"><input className="form-input" type="number" placeholder="100" value={couponModal.form.usageLimit ?? ""} onChange={e => couponModal.set("usageLimit", e.target.value)} /></FG>
            <FG label="Status">{sel(couponModal, "status", ["Active", "Inactive", "Expired"], "Select status")}</FG>
          </div>
        </Modal>

        {/* ══ Loyalty Modal ══ */}
        <Modal open={loyaltyModal.open} size="sm" onClose={loyaltyModal.close}
          icon={Ic.sparkle} title={loyaltyModal.editing ? "Edit Loyalty Rule" : "Add Loyalty Rule"} subtitle="LoyaltyMaster"
          footer={<>
            <button className="btn-outline" onClick={loyaltyModal.close}>Cancel</button>
            <button className="btn-primary" disabled={savingKey === "loyalty"} onClick={() => gSave("LoyaltyMaster", loyaltyModal.form, loadLoyalty, loyaltyModal.close, !!loyaltyModal.editing, "loyalty")}>
              {savingKey === "loyalty" ? <><span className="spin">{Ic.spin}</span> Saving…</> : <>{loyaltyModal.editing ? "Update" : "Add"} Loyalty Rule</>}
            </button>
          </>}>
          <div className="form-grid-2">
            <FG label="Brand">{fksel(loyaltyModal, "brandId", brands, "id", x => x.brandName, "Select brand")}</FG>
            <FG label="Product">{fksel(loyaltyModal, "productId", products, "id", x => x.productName, "Select product")}</FG>
          </div>
          <div className="form-grid-2">
            <FG label="Points Per Unit"><input className="form-input" type="number" placeholder="10" value={loyaltyModal.form.pointsPerUnit ?? ""} onChange={e => loyaltyModal.set("pointsPerUnit", e.target.value)} /></FG>
            <FG label="Tier">
              <select className="form-select" value={loyaltyModal.form.tierName ?? ""} onChange={e => loyaltyModal.set("tierName", e.target.value)}>
                <option value="">— Select Tier —</option>
                {["Bronze", "Silver", "Gold", "Platinum", "Diamond"].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </FG>
          </div>
          <div className="form-full"><FG label="Status">{sel(loyaltyModal, "status", ["Active", "Inactive"], "Select status")}</FG></div>
        </Modal>

        {/* ══ Delete Confirm ══ */}
        {delState.target && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeDel()}>
            <div className="modal-box sm">
              <div className="del-header">
                <div className="del-icon-wrap">{Ic.warn}</div>
                <div className="del-title">Delete Record?</div>
                <div className="del-desc"><strong>"{delState.name}"</strong> will be permanently removed.</div>
              </div>
              <div className="del-footer">
                <button className="btn-cancel" onClick={closeDel} disabled={deleting}
                  style={deleting ? { opacity: .6, cursor: "not-allowed" } : undefined}>
                  Cancel
                </button>
                <button className="btn-danger" onClick={delState.onConfirm} disabled={deleting}
                  style={deleting ? { opacity: .75, cursor: "not-allowed" } : undefined}>
                  {deleting ? <><span className="spin" style={{ display: "inline-flex", marginRight: 6 }}>{Ic.spin}</span>Deleting…</> : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
        {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={closeToast} />}
        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} isProduct={true} />

        {/* ══ Product Barcode & QR Scanner Modal ══ */}
        {scannerOpen && (
          <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) { stopCamera(); setScannerOpen(false); } }}>
            <div className="modal-box sm" style={{ maxWidth: 520, borderRadius: 16, overflow: "hidden" }}>
              <div style={{ background: "linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4F46E5 100%)", padding: "18px 22px", color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ background: "rgba(255,255,255,.15)", borderRadius: 10, padding: 8, display: "flex" }}>
                    <QrCodeScannerIcon style={{ fontSize: 22 }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800 }}>Barcode &amp; QR Scanner</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,.8)" }}>Point camera at barcode or scan with USB/Bluetooth reader</div>
                  </div>
                </div>
                <button type="button" onClick={() => { stopCamera(); setScannerOpen(false); }} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: 20 }}>✕</button>
              </div>

              <div style={{ padding: 22 }}>
                {/* Live Camera View */}
                {cameraActive ? (
                  <div style={{ position: "relative", width: "100%", height: 220, background: "#0F172A", borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
                    <video ref={videoRef} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <div style={{ position: "absolute", inset: "25% 15%", border: "2px solid #10B981", borderRadius: 12, boxShadow: "0 0 0 9999px rgba(0,0,0,0.5)", pointerEvents: "none" }}>
                      <div style={{ width: "100%", height: 2, background: "#10B981", position: "absolute", top: "50%", animation: "pulse 1.5s infinite" }} />
                    </div>
                    <button type="button" onClick={stopCamera} style={{ position: "absolute", bottom: 8, right: 8, background: "rgba(0,0,0,0.7)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer" }}>
                      Stop Camera
                    </button>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "24px 16px", background: "#F8FAFC", border: "2px dashed #CBD5E1", borderRadius: 12, marginBottom: 16 }}>
                    <div style={{ color: "#6366F1", marginBottom: 8, display: "flex", justifyContent: "center" }}>
                      <QrCodeScannerIcon style={{ fontSize: 44 }} />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#1E293B" }}>Ready to Scan Barcode or QR</div>
                    <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>USB/Bluetooth barcode guns type directly into the input below</div>
                    <button
                      type="button"
                      onClick={startCamera}
                      style={{
                        marginTop: 12,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        background: "#4F46E5",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        padding: "8px 16px",
                        fontSize: 12.5,
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 2px 8px rgba(79,70,229,.35)"
                      }}
                    >
                      <CameraAltIcon style={{ fontSize: 16 }} />
                      Enable Camera Scanner
                    </button>
                  </div>
                )}

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: ".04em", display: "block", marginBottom: 6 }}>
                    Scan or Enter Code
                  </label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      autoFocus
                      type="text"
                      className="form-input"
                      placeholder="e.g. PRD-001, 8901234567890, SKU..."
                      value={scanInputVal}
                      onChange={e => setScanInputVal(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleBarcodeScan(scanInputVal);
                        }
                      }}
                      style={{ flex: 1, fontSize: 14, fontFamily: "monospace" }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleBarcodeScan(scanInputVal)}
                      style={{ padding: "8px 18px", fontSize: 13, fontWeight: 700 }}
                    >
                      Find
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: 11.5, color: "#64748B", background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 8, padding: "8px 12px", display: "flex", alignItems: "center", gap: 6 }}>
                  <span>💡</span>
                  <span>Supports all 1D Barcodes (Code-128, EAN, UPC) and 2D QR codes. Instant match against all catalog records.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══ Product QR & Barcode Card Modal ══ */}
        {/* ══ Product QR & Barcode Card Modal ══ */}
        {qrModalProduct && (() => {
          const attachedTemplate = getAttachedTemplate(qrModalProduct.id, skuForProduct(qrModalProduct));
          return (
            <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setQrModalProduct(null)}>
              <div className="modal-box sm" style={{ maxWidth: 480, borderRadius: 16, overflow: "hidden" }}>
                <div style={{ background: "linear-gradient(135deg, #0A1628 0%, #1D4ED8 70%, #4F46E5 100%)", padding: "18px 22px", color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ background: "rgba(255,255,255,.15)", borderRadius: 10, padding: 8, display: "flex" }}>
                      <QrCode2Icon style={{ fontSize: 22 }} />
                    </div>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800 }}>Product QR &amp; Barcode</div>
                      <div style={{ fontSize: 11.5, color: "rgba(255,255,255,.8)" }}>
                        {qrModalProduct.productName} {attachedTemplate ? `• [${attachedTemplate.name}]` : "• Standard"}
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => setQrModalProduct(null)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: 20 }}>✕</button>
                </div>

                <div style={{ padding: 22, textAlign: "center" }}>
                  {/* If attached template exists, render attached design; otherwise render fallback default */}
                  {attachedTemplate ? (
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                      <LabelPreviewCard
                        template={attachedTemplate}
                        product={{
                          ...qrModalProduct,
                          sku: skuForProduct(qrModalProduct),
                          categoryName: catFullPath(qrModalProduct.categoryId, qrModalProduct.subCategoryId),
                          brandName: brandName(qrModalProduct.brandId),
                        }}
                      />
                    </div>
                  ) : (
                    /* Default Fallback Printable Product Label Area */
                    <div id="printable-product-barcode-card" style={{ display: "inline-block", width: "100%", maxWidth: 360, margin: "0 auto", background: "#FFFFFF", border: "1.5px solid #E2E8F0", borderRadius: 14, padding: "16px 14px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: ".08em", color: "#64748B", textTransform: "uppercase", borderBottom: "1px solid #F1F5F9", paddingBottom: 6, marginBottom: 12 }}>
                        BIZCORE • PRODUCT LABEL
                      </div>

                      {/* SVG QR Code with verification link */}
                      <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#fff", padding: 10, borderRadius: 12, border: "1.5px solid #0F172A", marginBottom: 10 }}>
                        <QRCodeSVG
                          id="product-qr-svg"
                          value={`${window.location.origin}/#/verify-product?id=${qrModalProduct.id}&sku=${encodeURIComponent(skuForProduct(qrModalProduct) || "")}&code=${encodeURIComponent(qrModalProduct.productCode || "")}`}
                          size={150}
                          level="H"
                          includeMargin
                        />
                      </div>

                      <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A", marginBottom: 2, lineHeight: 1.25 }}>
                        {qrModalProduct.productName}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#64748B", marginBottom: 10 }}>
                        {catFullPath(qrModalProduct.categoryId, qrModalProduct.subCategoryId) || brandName(qrModalProduct.brandId) || "Catalog Item"}
                      </div>

                      {/* Barcode Strip */}
                      <div style={{ background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, padding: "8px 10px", marginBottom: 12 }}>
                        <svg id="product-barcode-svg" viewBox="0 0 200 36" width="200" height="36" style={{ margin: "0 auto", display: "block" }}>
                          {[2,6,9,14,17,20,24,28,33,37,41,46,50,54,58,63,67,71,76,80,85,89,94,98,102,107,111,116,120,124,129,133,138,142,146,151,155,160,164,168,173,177,182,186,190,195].map((x, i) => (
                            <rect key={x} x={x} y="2" width={i % 4 === 0 ? 3 : i % 2 === 0 ? 2 : 1.2} height="32" fill="#0F172A" />
                          ))}
                        </svg>
                        <div style={{ fontFamily: "monospace", fontSize: 12.5, fontWeight: 800, color: "#0F172A", marginTop: 4, letterSpacing: ".1em" }}>
                          {qrModalProduct.barcode || qrModalProduct.productCode || skuForProduct(qrModalProduct) || `PRD-${qrModalProduct.id}`}
                        </div>
                      </div>

                      {/* Details Badges */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, textAlign: "left" }}>
                        <div style={{ background: "#F1F5F9", borderRadius: 6, padding: "6px 8px" }}>
                          <div style={{ fontSize: 9.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>SKU Code</div>
                          <div style={{ fontSize: 12, fontWeight: 800, color: "#0F172A", fontFamily: "monospace" }}>{skuForProduct(qrModalProduct) || "—"}</div>
                        </div>
                        <div style={{ background: "#F1F5F9", borderRadius: 6, padding: "6px 8px" }}>
                          <div style={{ fontSize: 9.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Price / MRP</div>
                          <div style={{ fontSize: 12, fontWeight: 800, color: "#059669" }}>₹{Number(qrModalProduct.price || qrModalProduct.mrp || 0).toLocaleString("en-IN")}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18 }}>
                    <button
                      type="button"
                      onClick={() => printProductLabel(qrModalProduct)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        background: "#0F172A",
                        color: "#fff",
                        border: "none",
                        borderRadius: 8,
                        padding: "9px 18px",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 2px 6px rgba(15,23,42,0.2)"
                      }}
                    >
                      <PrintIcon style={{ fontSize: 16 }} />
                      Print Label
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const val = qrModalProduct.barcode || qrModalProduct.productCode || skuForProduct(qrModalProduct) || `PRD-${qrModalProduct.id}`;
                        navigator.clipboard?.writeText(String(val));
                        setQrCopied(true);
                        setTimeout(() => setQrCopied(false), 2000);
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        background: qrCopied ? "#ECFDF5" : "#F8FAFC",
                        color: qrCopied ? "#059669" : "#475569",
                        border: `1.5px solid ${qrCopied ? "#A7F3D0" : "#CBD5E1"}`,
                        borderRadius: 8,
                        padding: "9px 16px",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer"
                      }}
                    >
                      <ContentCopyIcon style={{ fontSize: 16 }} />
                      {qrCopied ? "Copied!" : "Copy Code"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </>
  );
}