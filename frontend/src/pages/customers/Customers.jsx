import React, { useState, useEffect, useCallback, useRef } from "react";
import api from "../../api/api";
import LocationDropdown from "../servicemanagement/components/LocationDropdown";
import DynamicFieldRenderer from "../../components/dynamic-form/DynamicFieldRenderer";
import { useDynamicRuntimeForm } from "../../hooks/useDynamicRuntimeForm";
import {
  validatePhone,
  validateMobile,
  validateFax,
  validateUrl,
  validateGstin,
  validatePan,
  validateCin,
  validateAccountNumber,
  validateIfsc
} from "../../utils/validationRules";

// ─── SVG Icons ─────────────────────────────────────────────────────────────────
const Icon = {
  users: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  user: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  building: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" ry="2" /><path d="M9 22v-4h6v4" /><line x1="8" y1="6" x2="8.01" y2="6" /><line x1="16" y1="6" x2="16.01" y2="6" /><line x1="12" y1="10" x2="12.01" y2="10" /><line x1="8" y1="14" x2="8.01" y2="14" /><line x1="16" y1="14" x2="16.01" y2="14" /><line x1="12" y1="14" x2="12.01" y2="14" /></svg>,
  plus: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  edit: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
  trash: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>,
  refresh: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>,
  x: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  download: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  search: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  eye: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
  mail: <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>,
  phone: <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
  globe: <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>,
  mapPin: <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>,
  dollar: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  deal: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.2 7.8l-7.7 7.7a1 1 0 0 1-1.4 0l-3.3-3.3a1 1 0 0 1 0-1.4l7.7-7.7a2 2 0 0 1 2.8 0l1.9 1.9a2 2 0 0 1 0 2.8z" /><path d="M5 21h14a2 2 0 0 0 2-2V5" /></svg>,
  order: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>,
  invoice: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
  activity: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  spin: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg>,
  check: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>,
  arrowLeft: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
  save: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>,
  camera: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>,
};

// ─── Inline CSS ───────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  .customer-app { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; padding: 28px; width: 100%; box-sizing: border-box; }
  .customer-app *, .customer-app *::before, .customer-app *::after { box-sizing: border-box; }

  .header-banner {
    background: linear-gradient(135deg, #1140A6 0%, #1652CC 40%, #1B6AE4 70%, #0F3D96 100%);
    border-radius: 16px; padding: 28px 32px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden; margin-bottom: 24px;
    box-shadow: 0 8px 32px rgba(17,64,166,0.30);
  }
  .header-banner::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .header-banner::after { content:''; position:absolute; bottom:-40px; right:120px; width:140px; height:140px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .header-left { display:flex; align-items:center; gap:16px; position:relative; z-index:1; }
  .header-icon-wrap { width:52px; height:52px; background:rgba(255,255,255,0.15); border-radius:14px; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.2); font-size:24px; color:#fff; }
  .header-title { font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.3px; line-height:1.2; }
  .header-sub { font-size:13px; color:rgba(255,255,255,0.70); margin-top:3px; }
  .header-actions { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }

  .btn-new { background:#fff; color:#1140A6; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:10px 20px; border-radius:10px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.18s; box-shadow:0 2px 8px rgba(0,0,0,0.12); }
  .btn-new:hover { transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,0.16); background:#F8FAFC; }
  .btn-export { background:rgba(255,255,255,0.15); color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 16px; border-radius:10px; border:1px solid rgba(255,255,255,0.25); cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.18s; backdrop-filter:blur(6px); }
  .btn-export:hover { background:rgba(255,255,255,0.25); transform:translateY(-1px); }

  .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:24px; }
  .kpi-card { border-radius:14px; padding:20px 22px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; }
  .kpi-card.blue  { background:linear-gradient(135deg,#1652CC,#1B72F0); box-shadow:0 4px 20px rgba(22,82,204,0.30); }
  .kpi-card.green { background:linear-gradient(135deg,#059669,#10B981); box-shadow:0 4px 20px rgba(5,150,105,0.28); }
  .kpi-card.amber { background:linear-gradient(135deg,#D97706,#F59E0B); box-shadow:0 4px 20px rgba(217,119,6,0.28); }
  .kpi-card.slate { background:linear-gradient(135deg,#475569,#64748B); box-shadow:0 4px 20px rgba(71,85,105,0.22); }
  .kpi-card::after { content:''; position:absolute; right:-20px; bottom:-20px; width:90px; height:90px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-label { font-size:10px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; }
  .kpi-value { font-size:32px; font-weight:800; color:#fff; line-height:1; margin:6px 0 4px; }
  .kpi-sub { font-size:11px; color:rgba(255,255,255,0.60); display:flex; align-items:center; gap:4px; }
  .kpi-icon-wrap { width:44px; height:44px; background:rgba(255,255,255,0.16); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:20px; color:#fff; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }

  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }

  .tab-bar { display:flex; border-bottom:1px solid #E8EDF5; padding:0 4px; background:#FAFBFD; overflow-x:auto; }
  .tab-btn { padding:14px 20px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#64748B; background:none; border:none; border-bottom:2px solid transparent; cursor:pointer; white-space:nowrap; display:flex; align-items:center; gap:7px; transition:all 0.15s; margin-bottom:-1px; }
  .tab-btn:hover { color:#1652CC; }
  .tab-btn.active { color:#1652CC; border-bottom-color:#1652CC; }
  .tab-badge { background:#EEF2FF; color:#1652CC; font-size:10px; font-weight:700; padding:2px 7px; border-radius:20px; }
  .tab-btn.active .tab-badge { background:#1652CC; color:#fff; }

  .filter-bar { padding:16px 20px; background:#FAFBFC; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
  .filter-group-left { display:flex; align-items:center; gap:10px; flex-wrap:wrap; flex:1; }
  .search-wrap { position:relative; min-width:240px; flex:1; max-width:340px; }
  .search-wrap svg { position:absolute; left:12px; top:50%; transform:translateY(-50%); color:#94A3B8; }
  .search-input { width:100%; padding:9px 12px 9px 34px; font-size:13px; font-family:'DM Sans',sans-serif; border:1.5px solid #E2E8F0; border-radius:9px; outline:none; background:#fff; transition:border 0.15s; }
  .search-input:focus { border-color:#1652CC; box-shadow:0 0 0 3px rgba(22,82,204,0.10); }

  .select-sm { padding:8px 28px 8px 12px; font-size:12.5px; font-family:'DM Sans',sans-serif; border:1.5px solid #E2E8F0; border-radius:9px; outline:none; background:#fff; cursor:pointer; appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; }

  .btn-primary { background:#1652CC; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:9px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; box-shadow:0 2px 6px rgba(22,82,204,0.25); }
  .btn-primary:hover { background:#1140A6; transform:translateY(-1px); box-shadow:0 4px 12px rgba(22,82,204,0.35); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }

  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:9px; border:1.5px solid #CBD5E1; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; color:#0F172A; }
  .btn-icon { background:none; border:1px solid #E2E8F0; color:#64748B; border-radius:8px; padding:6px 8px; cursor:pointer; display:flex; align-items:center; transition:all 0.15s; }
  .btn-icon:hover { background:#F1F5F9; color:#0F172A; }
  .btn-icon-sm { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:6px; transition:background 0.12s; }
  .btn-icon-sm:hover { background:#F1F5F9; }

  .tbl-wrap { overflow-x:auto; width:100%; }
  table { width:100%; border-collapse:collapse; text-align:left; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:11px 16px; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:12px 16px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FAFBFF; }
  .mono { font-family:'DM Mono',monospace; font-size:12px; }

  .badge { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .badge-blue   { background:#EEF2FF; color:#1652CC; border:1px solid #C7D2FE; }
  .badge-green  { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .badge-amber  { background:#FFFBEB; color:#D97706; border:1px solid #FDE68A; }
  .badge-red    { background:#FEF2F2; color:#DC2626; border:1px solid #FECACA; }
  .badge-slate  { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .badge-purple { background:#F5F3FF; color:#7C3AED; border:1px solid #DDD6FE; }
  .badge-cyan   { background:#ECFEFF; color:#0891B2; border:1px solid #A5F3FC; }

  .pagination-bar { display:flex; align-items:center; justify-content:space-between; padding:14px 20px; border-top:1px solid #F1F5F9; background:#FAFBFD; font-size:12.5px; color:#64748B; }
  .pagination-controls { display:flex; align-items:center; gap:6px; }
  .page-btn { padding:6px 12px; border-radius:6px; border:1px solid #E2E8F0; background:#fff; font-size:12px; font-weight:600; cursor:pointer; color:#334155; }
  .page-btn:disabled { opacity:0.4; cursor:not-allowed; }
  .page-btn:not(:disabled):hover { background:#F1F5F9; border-color:#CBD5E1; }

  .empty-state { text-align:center; padding:48px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:36px; margin-bottom:10px; }
  .loading-state { display:flex; align-items:center; justify-content:center; gap:8px; padding:48px 20px; color:#94A3B8; font-size:13px; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .spin { animation:spin 0.8s linear infinite; display:inline-flex; }

  /* Full Page Form Layout */
  .full-form-container { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 4px 16px rgba(0,0,0,0.04); overflow:hidden; }
  .full-form-header { background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 100%); padding:22px 28px; display:flex; align-items:center; justify-content:space-between; color:#fff; }
  .full-form-body { padding:28px 32px; background:#F8FAFC; }
  .full-form-section { background:#fff; border-radius:14px; border:1px solid #E2E8F0; padding:22px 26px; margin-bottom:20px; box-shadow:0 1px 4px rgba(0,0,0,0.02); }
  .full-form-section-title { font-size:13px; font-weight:800; color:#1E40AF; text-transform:uppercase; letter-spacing:0.07em; margin-bottom:18px; display:flex; align-items:center; gap:8px; border-bottom:1px solid #F1F5F9; padding-bottom:10px; }
  .full-form-footer { padding:18px 32px; border-top:1px solid #E2E8F0; display:flex; justify-content:space-between; align-items:center; background:#fff; position:sticky; bottom:0; z-index:10; box-shadow:0 -4px 16px rgba(0,0,0,0.04); }

  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; margin-bottom:16px; }
  .form-grid-4 { display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:16px; margin-bottom:16px; }
  .form-group { display:flex; flex-direction:column; gap:6px; }
  .form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .form-label .req { color:#DC2626; margin-left:3px; }
  .form-input, .form-select, .form-textarea { font-family:'DM Sans',sans-serif; font-size:13.5px; color:#0F172A; background:#fff; border:1.5px solid #CBD5E1; border-radius:9px; padding:10px 14px; width:100%; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#1652CC; box-shadow:0 0 0 3px rgba(22,82,204,0.12); }
  .form-input:disabled, .form-select:disabled { background:#F1F5F9; color:#64748B; cursor:not-allowed; }
  .form-textarea { resize:vertical; min-height:80px; }

  .checkbox-row { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; color:#334155; margin:10px 0 16px; cursor:pointer; background:#F0F7FF; padding:10px 14px; border-radius:8px; border:1px solid #BFDBFE; width:fit-content; }
  .checkbox-input { width:17px; height:17px; cursor:pointer; accent-color:#1652CC; }

  /* Details View Layout */
  .detail-hdr { background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 100%); color:#fff; border-radius:14px; padding:22px 26px; margin-bottom:20px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:16px; }
  .detail-avatar { width:56px; height:56px; border-radius:14px; background:linear-gradient(135deg,#3B82F6,#1E40AF); color:#fff; display:flex; align-items:center; justify-content:center; font-size:22px; font-weight:800; box-shadow:0 4px 12px rgba(0,0,0,0.2); }
  .detail-hdr-info { flex:1; min-width:220px; }
  .detail-name { font-size:20px; font-weight:800; color:#fff; line-height:1.2; }
  .detail-company { font-size:13px; color:rgba(255,255,255,0.7); margin-top:3px; }
  .detail-contact-pills { display:flex; gap:12px; margin-top:10px; flex-wrap:wrap; }
  .contact-pill { display:flex; align-items:center; gap:6px; font-size:12px; color:rgba(255,255,255,0.85); background:rgba(255,255,255,0.12); padding:4px 10px; border-radius:20px; }

  .detail-grid { display:grid; grid-template-columns:2fr 1fr; gap:20px; }
  .detail-card { background:#fff; border-radius:14px; border:1px solid #E2E8F0; padding:20px; margin-bottom:16px; box-shadow:0 1px 4px rgba(0,0,0,0.03); }
  .detail-card-title { font-size:13px; font-weight:800; color:#1E293B; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:14px; display:flex; align-items:center; gap:8px; }
  .info-kv-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px 18px; }
  .info-k { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.04em; }
  .info-v { font-size:13px; font-weight:600; color:#0F172A; margin-top:2px; word-break:break-word; }

  /* Toast & Delete Dialog */
  .toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.14); animation:toastIn 0.22s ease; max-width:420px; }
  @keyframes toastIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes custSpin { to { transform: rotate(360deg); } }
  .cust-btn-spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,0.35); border-top-color:#ffffff; border-radius:50%; animation:custSpin 0.65s linear infinite; display:inline-block; flex-shrink:0; }
  .toast.success { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; }
  .toast.error   { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }

  .del-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1200; backdrop-filter:blur(4px); padding:20px; }
  .del-modal-box { background:#fff; border-radius:16px; width:100%; max-width:420px; box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; }
  .del-modal-top { padding:24px 24px 16px; display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center; }
  .del-modal-icon { width:52px; height:52px; border-radius:50%; background:#FEF2F2; display:flex; align-items:center; justify-content:center; color:#DC2626; font-size:24px; }
  .del-modal-title { font-size:16px; font-weight:800; color:#0F172A; }
  .del-modal-msg { font-size:13px; color:#64748B; line-height:1.55; }
  .del-modal-footer { padding:14px 24px 20px; display:flex; justify-content:center; gap:10px; }
  .btn-danger { background:#DC2626; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 20px; border-radius:8px; border:none; cursor:pointer; transition:all 0.15s; }
  .btn-danger:hover { background:#B91C1C; transform:translateY(-1px); }

  @media (max-width:900px) { .kpi-row{grid-template-columns:1fr 1fr} .detail-grid{grid-template-columns:1fr} .form-grid-3,.form-grid-4{grid-template-columns:1fr 1fr} }
  @media (max-width:600px) { .kpi-row{grid-template-columns:1fr} .form-grid-2,.form-grid-3,.form-grid-4{grid-template-columns:1fr} }
`;

// ─── Default Form State ───────────────────────────────────────────────────────
const defaultForm = {
  customerId: "",
  customerCode: "",
  customerType: "Business",
  customerName: "",
  companyName: "",
  customerStatus: "Active",
  customerSource: "Manual",
  contactPerson: "",
  email: "",
  phone: "",
  alternatePhone: "",
  website: "",
  photoUrl: "",
  billingAddress: "",
  billingCity: "",
  billingState: "",
  billingCountry: "India",
  billingZip: "",
  shippingAddress: "",
  shippingCity: "",
  shippingState: "",
  shippingCountry: "India",
  shippingZip: "",
  sameAsBilling: true,
  industry: "",
  gstNumber: "",
  panNumber: "",
  registrationNumber: "",
  customerCategory: "Domestic Commercial",
  riskCategory: "LOW",
  placeOfSupply: "INTRA_STATE",
  customerSegment: "Tier 1",
  accountOwner: "",
  assignedTeam: "",
  territory: "",
  paymentTerms: "Net 30",
  creditLimit: "",
  creditDays: 30,
  manualHold: false,
  manualHoldReason: "",
  creditHoldStatus: "AVAILABLE",
  currency: "INR",
  taxCategory: "",
  priceList: "",
  priceListId: "",
  autoSendInvoice: false,
  tags: "",
  notes: ""
};

const defaultSiteForm = {
  siteCode: "",
  siteName: "",
  siteType: "HEAD_OFFICE",
  isBillTo: true,
  isShipTo: true,
  isDefault: false,
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  contactPerson: "",
  contactPhone: "",
  contactEmail: "",
  gstNumber: "",
  status: "ACTIVE",
  remarks: ""
};

export default function Customers() {
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'business' | 'individual' | 'details' | 'form'
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ totalCustomers: 0, activeCustomers: 0, businessCustomers: 0, individualCustomers: 0, convertedCustomers: 0 });
  const [priceLists, setPriceLists] = useState([]);

  // Filtering & Pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Form State (Full page)
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [salesReps, setSalesReps] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [taxCatLoading, setTaxCatLoading] = useState(false);
  const [taxCatDropOpen, setTaxCatDropOpen] = useState(false);
  const [taxCatSearch, setTaxCatSearch] = useState("");
  const taxCatBoxRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (taxCatBoxRef.current && !taxCatBoxRef.current.contains(e.target)) {
        setTaxCatDropOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    let active = true;
    const country = form.billingCountry || "India";
    setTaxCatLoading(true);
    api.get(`/api/tax-categories?country=${encodeURIComponent(country)}`)
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setTaxCategories(list);
      })
      .catch(() => {
        if (active) setTaxCategories([]);
      })
      .finally(() => {
        if (active) setTaxCatLoading(false);
      });
    return () => { active = false; };
  }, [form.billingCountry]);

  useEffect(() => {
    let active = true;
    const loadSalesReps = async () => {
      let list = [];
      try {
        const res1 = await api.get("/api/manage-users");
        list = Array.isArray(res1.data) ? res1.data : (res1.data?.users || res1.data?.content || []);
      } catch { }
      if (!list || list.length === 0) {
        try {
          const res2 = await api.get("/api/users");
          list = Array.isArray(res2.data) ? res2.data : (res2.data?.users || res2.data?.content || []);
        } catch { }
      }
      if (!active || !Array.isArray(list)) return;
      const names = list.map((u) => {
        if (!u) return null;
        if (typeof u === "string") return u.trim();
        const first = u.firstName || u.first_name || "";
        const last = u.lastName || u.last_name || "";
        const full = `${first} ${last}`.trim();
        return full || u.fullName || u.fullname || u.name || u.username || u.email || null;
      }).filter(Boolean);
      setSalesReps(Array.from(new Set(names)));
    };
    loadSalesReps();
    return () => { active = false; };
  }, []);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Detail View State
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Dynamic Form Extension Integration
  const dynamicForm = useDynamicRuntimeForm({
    module: "Customer",
    entity: "Customer",
    recordId: editingCustomer?.id || selectedCustomer?.id || null,
  });
  const [detailSubTab, setDetailSubTab] = useState("overview"); // 'overview' | 'sites' | 'deals' | 'orders' | 'invoices' | 'payments' | 'activities' | 'notes'
  const [relatedData, setRelatedData] = useState({ deals: [], salesOrders: [], invoices: [], payments: [], activities: [] });
  const [customerCredit, setCustomerCredit] = useState(null);
  const [relatedLoading, setRelatedLoading] = useState(false);

  // Customer Sites State (Bill To / Ship To)
  const [customerSites, setCustomerSites] = useState([]);
  const [sitesLoading, setSitesLoading] = useState(false);
  const [siteModalOpen, setSiteModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [siteForm, setSiteForm] = useState(defaultSiteForm);
  const [siteSaving, setSiteSaving] = useState(false);
  const [deleteSiteConfirm, setDeleteSiteConfirm] = useState(null);

  // Quick Credit Governance Modals
  const [creditLimitModal, setCreditLimitModal] = useState({ open: false, customer: null, newLimit: "", riskCategory: "LOW" });
  const [creditHoldModal, setCreditHoldModal] = useState({ open: false, customer: null, hold: true, reason: "" });

  // Work Order Allocation Rules Integration
  const [masterRules, setMasterRules] = useState([]);
  const [customerRules, setCustomerRules] = useState([]);
  const [attachRuleModalOpen, setAttachRuleModalOpen] = useState(false);
  const [ruleSearch, setRuleSearch] = useState("");
  const [viewingRule, setViewingRule] = useState(null);

  // Notifications
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const showToast = (msg, severity = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, severity });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  };
  useEffect(() => () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }, []);

  // ─── Fetch Statistics ───────────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get("/api/customers/stats");
      setStats(res.data || {});
    } catch (e) {
      console.error("Stats fetch error", e);
    }
  }, []);

  // ─── Fetch Price Lists ──────────────────────────────────────────────────────
  const fetchPriceLists = useCallback(async () => {
    try {
      const res = await api.get("/api/price-lists");
      if (Array.isArray(res.data)) {
        setPriceLists(res.data);
      }
    } catch (e) {
      try {
        const fallback = await api.get("/api/project-estimator/price-lists");
        if (Array.isArray(fallback.data)) setPriceLists(fallback.data);
      } catch (err) {
        console.error("Failed to load price lists", err);
      }
    }
  }, []);

  // ─── Fetch Customer Sites (Bill To / Ship To) ──────────────────────────────
  const fetchCustomerSites = useCallback(async (customerId) => {
    if (!customerId) return;
    setSitesLoading(true);
    try {
      const res = await api.get(`/inventory/customer-sites/customer/${customerId}`);
      setCustomerSites(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error("Failed to load customer sites", e);
      setCustomerSites([]);
    } finally {
      setSitesLoading(false);
    }
  }, []);

  // ─── Fetch Customers List ───────────────────────────────────────────────────
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const typeParam = activeTab === "business" ? "Business" : activeTab === "individual" ? "Individual" : "ALL";
      const res = await api.get("/api/customers", {
        params: {
          search: search.trim(),
          status: statusFilter,
          type: typeParam,
          source: sourceFilter,
          page,
          size: pageSize,
          sortBy: "id",
          sortDir: "desc"
        }
      });
      const data = res.data || {};
      setCustomers(data.content || []);
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.totalItems || 0);
    } catch (e) {
      showToast("Failed to fetch customer list", "error");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sourceFilter, activeTab, page, pageSize]);

  const fetchAllocationRules = useCallback(async () => {
    try {
      const res = await api.get("/sm/allocation-rules");
      setMasterRules(Array.isArray(res.data) ? res.data : []);
    } catch {
      setMasterRules([]);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchPriceLists();
    fetchAllocationRules();
  }, [fetchStats, fetchPriceLists, fetchAllocationRules]);

  const handleUpdateCreditLimit = async (e) => {
    e.preventDefault();
    if (!creditLimitModal.customer) return;
    try {
      await api.put(`/api/customers/${creditLimitModal.customer.id}/credit-limit`, {
        creditLimit: creditLimitModal.newLimit,
        riskCategory: creditLimitModal.riskCategory,
      });
      setCreditLimitModal({ open: false, customer: null, newLimit: "", riskCategory: "LOW" });
      showToast("Customer credit limit and risk category updated successfully!", "success");
      fetchCustomers();
    } catch (err) {
      showToast("Failed to update credit limit: " + (err.response?.data?.error || err.message), "error");
    }
  };

  const handleToggleCreditHold = async (e) => {
    e.preventDefault();
    if (!creditHoldModal.customer) return;
    try {
      await api.put(`/api/customers/${creditHoldModal.customer.id}/credit-hold`, {
        hold: creditHoldModal.hold,
        reason: creditHoldModal.reason,
      });
      setCreditHoldModal({ open: false, customer: null, hold: true, reason: "" });
      showToast(`Credit hold ${creditHoldModal.hold ? "placed" : "released"} successfully!`, "success");
      fetchCustomers();
    } catch (err) {
      showToast("Failed to update credit hold: " + (err.response?.data?.error || err.message), "error");
    }
  };

  useEffect(() => {
    if (activeTab !== "details" && activeTab !== "form") {
      fetchCustomers();
    }
  }, [fetchCustomers, activeTab]);

  // ─── Fetch Related Data for Customer 360 ────────────────────────────────────
  const fetchRelatedData = useCallback(async (customerId) => {
    if (!customerId) return;
    setRelatedLoading(true);
    try {
      const [summaryRes, creditRes] = await Promise.all([
        api.get(`/api/customers/${customerId}/related-summary`),
        api.get(`/api/customers/${customerId}/credit-summary`).catch(() => ({ data: null })),
      ]);
      setRelatedData(summaryRes.data || {});
      if (creditRes && creditRes.data) {
        setCustomerCredit(creditRes.data);
      }
    } catch (e) {
      console.error("Failed to load customer related records", e);
    } finally {
      setRelatedLoading(false);
    }
  }, []);

  const openCustomerDetails = (cust) => {
    setSelectedCustomer(cust);
    setActiveTab("details");
    setDetailSubTab("overview");
    fetchRelatedData(cust.id);
    fetchCustomerSites(cust.id);

    // Sync customer allocation rules
    const storedKey = `c360_attached_rules_${cust.id}`;
    let savedIds = [];
    try {
      savedIds = JSON.parse(localStorage.getItem(storedKey) || "[]");
    } catch {
      savedIds = [];
    }
    const cName = (cust.customerName || cust.companyName || "").toLowerCase();
    const matched = masterRules.filter(r => {
      if (savedIds.includes(r.id)) return true;
      if (r.companyId && String(r.companyId) === String(cust.id)) return true;
      if (r.customerGroup && cName.includes(r.customerGroup.toLowerCase())) return true;
      return false;
    });
    setCustomerRules(matched);
  };

  const handleAttachRuleToCustomer = (rule) => {
    if (!selectedCustomer?.id || !rule?.id) return;
    const storedKey = `c360_attached_rules_${selectedCustomer.id}`;
    let savedIds = [];
    try {
      savedIds = JSON.parse(localStorage.getItem(storedKey) || "[]");
    } catch {
      savedIds = [];
    }
    if (!savedIds.includes(rule.id)) {
      savedIds.push(rule.id);
      localStorage.setItem(storedKey, JSON.stringify(savedIds));
    }
    if (!customerRules.some(r => r.id === rule.id)) {
      setCustomerRules(prev => [...prev, rule]);
    }
    setAttachRuleModalOpen(false);
    showToast(`Allocation Rule "${rule.ruleName || rule.ruleCode}" attached to customer!`);
  };

  const handleDetachRuleFromCustomer = (ruleId) => {
    if (!selectedCustomer?.id) return;
    const storedKey = `c360_attached_rules_${selectedCustomer.id}`;
    let savedIds = [];
    try {
      savedIds = JSON.parse(localStorage.getItem(storedKey) || "[]");
    } catch {
      savedIds = [];
    }
    savedIds = savedIds.filter(id => id !== ruleId);
    localStorage.setItem(storedKey, JSON.stringify(savedIds));
    setCustomerRules(prev => prev.filter(r => r.id !== ruleId));
    showToast("Allocation rule detached from customer. Original master rule unchanged.");
  };

  // ─── Site Handlers (Bill To / Ship To) ──────────────────────────────────────
  const openAddSite = () => {
    if (!selectedCustomer) return;
    setEditingSite(null);
    setSiteForm({
      ...defaultSiteForm,
      customerName: selectedCustomer.customerName || "",
      customerId: selectedCustomer.id,
      city: selectedCustomer.billingCity || "",
      state: selectedCustomer.billingState || "",
      country: selectedCustomer.billingCountry || "India",
      pincode: selectedCustomer.billingZip || "",
      addressLine1: selectedCustomer.billingAddress || "",
      contactPerson: selectedCustomer.contactPerson || "",
      contactPhone: selectedCustomer.phone || "",
      contactEmail: selectedCustomer.email || "",
      gstNumber: selectedCustomer.gstNumber || "",
    });
    setSiteModalOpen(true);
  };

  const openEditSite = (site) => {
    setEditingSite(site);
    setSiteForm({
      ...defaultSiteForm,
      ...site
    });
    setSiteModalOpen(true);
  };

  const saveSite = async () => {
    if (!siteForm.siteName || !siteForm.siteName.trim()) {
      showToast("Site Name is mandatory", "error");
      return;
    }
    if (!siteForm.city || !siteForm.city.trim()) {
      showToast("City is mandatory", "error");
      return;
    }
    if (!siteForm.state || !siteForm.state.trim()) {
      showToast("State is mandatory", "error");
      return;
    }
    setSiteSaving(true);
    try {
      const payload = {
        ...siteForm,
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.customerName,
      };
      if (editingSite) {
        await api.put(`/inventory/customer-sites/${editingSite.id}`, payload);
        showToast("Customer site updated successfully!");
      } else {
        await api.post("/inventory/customer-sites", payload);
        showToast("Customer site created successfully!");
      }
      setSiteModalOpen(false);
      fetchCustomerSites(selectedCustomer.id);
    } catch (err) {
      showToast(err.response?.data?.message || err.response?.data?.error || "Failed to save site", "error");
    } finally {
      setSiteSaving(false);
    }
  };

  const handleDeleteSite = async (site) => {
    try {
      await api.delete(`/inventory/customer-sites/${site.id}`);
      showToast("Site deleted successfully!");
      setDeleteSiteConfirm(null);
      fetchCustomerSites(selectedCustomer.id);
    } catch (err) {
      showToast("Failed to delete site", "error");
    }
  };

  // ─── Customer Photo Upload Handlers ─────────────────────────────────────────
  const fileInputRef = useRef(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (file) => {
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      showToast("Invalid image format. Allowed: JPG, PNG, WEBP, GIF", "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("Photo exceeds 10MB limit", "error");
      return;
    }
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (editingCustomer?.id) {
        const res = await api.post(`/api/customers/${editingCustomer.id}/photo`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        const photoUrl = res.data?.photoUrl || res.data?.customer?.photoUrl;
        handleFormChange("photoUrl", photoUrl);
        if (selectedCustomer && selectedCustomer.id === editingCustomer.id) {
          setSelectedCustomer(prev => ({ ...prev, photoUrl }));
        }
        showToast("Customer photo uploaded successfully!");
      } else {
        const res = await api.post("/api/customers/upload-photo", fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        const photoUrl = res.data?.photoUrl;
        handleFormChange("photoUrl", photoUrl);
        showToast("Customer photo uploaded!");
      }
    } catch (err) {
      showToast(err?.response?.data?.error || "Failed to upload photo", "error");
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemovePhoto = async () => {
    if (editingCustomer?.id && form.photoUrl) {
      setUploadingPhoto(true);
      try {
        await api.delete(`/api/customers/${editingCustomer.id}/photo`);
        handleFormChange("photoUrl", "");
        if (selectedCustomer && selectedCustomer.id === editingCustomer.id) {
          setSelectedCustomer(prev => ({ ...prev, photoUrl: "" }));
        }
        showToast("Customer photo removed");
      } catch (err) {
        showToast("Failed to remove photo", "error");
      } finally {
        setUploadingPhoto(false);
      }
    } else {
      handleFormChange("photoUrl", "");
    }
  };

  // ─── Form Handlers (Full Page Form) ─────────────────────────────────────────
  const openAdd = () => {
    setEditingCustomer(null);
    setForm(defaultForm);
    setActiveTab("form");
  };

  const openEdit = (cust) => {
    setEditingCustomer(cust);
    setForm({
      ...defaultForm,
      ...cust,
      sameAsBilling: cust.sameAsBilling ?? (cust.billingAddress === cust.shippingAddress && !!cust.billingAddress)
    });
    setActiveTab("form");
  };

  const handleFormChange = (key, value) => {
    setForm(prev => {
      const next = { ...prev, [key]: value };
      if (key === "sameAsBilling" && value) {
        next.shippingAddress = next.billingAddress;
        next.shippingCity = next.billingCity;
        next.shippingState = next.billingState;
        next.shippingCountry = next.billingCountry;
        next.shippingZip = next.billingZip;
      } else if (prev.sameAsBilling && ["billingAddress", "billingCity", "billingState", "billingCountry", "billingZip"].includes(key)) {
        const map = { billingAddress: "shippingAddress", billingCity: "shippingCity", billingState: "shippingState", billingCountry: "shippingCountry", billingZip: "shippingZip" };
        next[map[key]] = value;
      }
      return next;
    });
  };

  const saveCustomer = async () => {
    if (!form.customerName || !form.customerName.trim()) {
      showToast("Customer Name is mandatory", "error");
      return;
    }

    if (form.email && form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      showToast("Please enter a valid email address", "error");
      return;
    }

    const phoneErr = validatePhone(form.phone, "Phone Number");
    if (phoneErr) { showToast(phoneErr, "error"); return; }

    const altPhoneErr = validatePhone(form.alternatePhone, "Alternate Phone");
    if (altPhoneErr) { showToast(altPhoneErr, "error"); return; }

    const webErr = validateUrl(form.website, "Website");
    if (webErr) { showToast(webErr, "error"); return; }

    const selectedTaxCatObj = taxCategories.find(
      (c) =>
        (c.categoryCode || "").toUpperCase() === (form.taxCategory || "").toUpperCase() ||
        (c.categoryName || "").toLowerCase() === (form.taxCategory || "").toLowerCase()
    );
    const isGstOptional = selectedTaxCatObj
      ? !selectedTaxCatObj.taxNumberRequired
      : ["UNREGISTERED", "EXEMPT", "EXEMPT/NOT APPLICABLE", "NOT APPLICABLE"].includes((form.taxCategory || "").trim().toUpperCase());

    if (!isGstOptional || (form.gstNumber && form.gstNumber.trim())) {
      const gstErr = validateGstin(form.gstNumber, "GST / VAT Number");
      if (gstErr) { showToast(gstErr, "error"); return; }
    }

    const panErr = validatePan(form.panNumber, "PAN Number");
    if (panErr) { showToast(panErr, "error"); return; }

    if (form.registrationNumber && form.registrationNumber.trim().length === 21) {
      const cinErr = validateCin(form.registrationNumber, "Registration / CIN Number");
      if (cinErr) { showToast(cinErr, "error"); return; }
    }

    setSaving(true);
    try {
      if (editingCustomer) {
        await api.put(`/api/customers/${editingCustomer.id}`, form);
        if (dynamicForm.hasDynamicFields) {
          try { await dynamicForm.saveValues(editingCustomer.id); } catch (de) { console.warn("Dynamic form value save error:", de); }
        }
        showToast("Customer updated successfully!");
      } else {
        const cRes = await api.post("/api/customers", form);
        const newId = cRes?.data?.id;
        if (newId && dynamicForm.hasDynamicFields) {
          try { await dynamicForm.saveValues(newId); } catch (de) { console.warn("Dynamic form value save error:", de); }
        }
        showToast("Customer created successfully!");
      }
      fetchCustomers();
      fetchStats();
      if (selectedCustomer && editingCustomer && selectedCustomer.id === editingCustomer.id) {
        setSelectedCustomer({ ...selectedCustomer, ...form });
        setActiveTab("details");
      } else {
        setActiveTab("all");
      }
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to save customer", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (customer) => {
    setDeleting(true);
    try {
      await api.delete(`/api/customers/${customer.id}`);
      showToast(`Customer ${customer.customerName} deleted successfully`);
      setDeleteConfirm(null);
      if (selectedCustomer?.id === customer.id) {
        setActiveTab("all");
        setSelectedCustomer(null);
      }
      fetchCustomers();
      fetchStats();
    } catch (e) {
      showToast(e?.response?.data?.error || "Failed to delete customer", "error");
    } finally {
      setDeleting(false);
    }
  };

  // ─── Export CSV Functionality ───────────────────────────────────────────────
  const exportToCSV = () => {
    if (customers.length === 0) {
      showToast("No customers available to export", "error");
      return;
    }
    const headers = ["Customer ID", "Customer Name", "Company Name", "Type", "Status", "Source", "Email", "Phone", "Billing City", "GST Number", "Credit Limit", "Currency"];
    const rows = customers.map(c => [
      `"${c.customerId || ""}"`,
      `"${c.customerName || ""}"`,
      `"${c.companyName || ""}"`,
      `"${c.customerType || ""}"`,
      `"${c.customerStatus || ""}"`,
      `"${c.customerSource || ""}"`,
      `"${c.email || ""}"`,
      `"${c.phone || ""}"`,
      `"${c.billingCity || ""}"`,
      `"${c.gstNumber || ""}"`,
      `"${c.creditLimit || 0}"`,
      `"${c.currency || "INR"}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `customers_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Customers exported successfully!");
  };

  return (
    <div className="customer-app">
      <style>{css}</style>

      {/* ── Header Banner (Shown on List / Overview) ───────────────────────── */}
      {activeTab !== "form" && (
        <>
          <div className="header-banner">
            <div className="header-left">
              <div className="header-icon-wrap">{Icon.users}</div>
              <div>
                <div className="header-title">Customer</div>
                <div className="header-sub">Manage client directory, CRM ownership, financial limits & 360° account view</div>
              </div>
            </div>
            <div className="header-actions">
              <button className="btn-export" onClick={exportToCSV}>{Icon.download} Export</button>
              <button className="btn-new" onClick={openAdd}>{Icon.plus} Add Customer</button>
            </div>
          </div>

          {/* ── KPI Summary Cards ──────────────────────────────────────────── */}
          <div className="kpi-row">
            <div className="kpi-card blue">
              <div>
                <div className="kpi-label">Total Customers</div>
                <div className="kpi-value">{stats.totalCustomers || 0}</div>
                <div className="kpi-sub">{stats.businessCustomers || 0} Business · {stats.individualCustomers || 0} Individual</div>
              </div>
              <div className="kpi-icon-wrap">{Icon.users}</div>
            </div>
            <div className="kpi-card green">
              <div>
                <div className="kpi-label">Active Accounts</div>
                <div className="kpi-value">{stats.activeCustomers || 0}</div>
                <div className="kpi-sub">Ready for Deals & Invoicing</div>
              </div>
              <div className="kpi-icon-wrap">{Icon.check}</div>
            </div>
            <div className="kpi-card amber">
              <div>
                <div className="kpi-label">Lead Converted</div>
                <div className="kpi-value">{stats.convertedCustomers || 0}</div>
                <div className="kpi-sub">Converted via Sales Pipeline</div>
              </div>
              <div className="kpi-icon-wrap">{Icon.deal}</div>
            </div>
            <div className="kpi-card slate">
              <div>
                <div className="kpi-label">Business Segments</div>
                <div className="kpi-value">{stats.businessCustomers || 0}</div>
                <div className="kpi-sub">Enterprise & SME Portfolios</div>
              </div>
              <div className="kpi-icon-wrap">{Icon.building}</div>
            </div>
          </div>
        </>
      )}

      {/* ── FULL-PAGE FORM VIEW (When activeTab === "form") ────────────────── */}
      {activeTab === "form" && (
        <div className="full-form-container">
          <div className="full-form-header">
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <button className="btn-export" onClick={() => setActiveTab(selectedCustomer ? "details" : "all")}>
                {Icon.arrowLeft} Back
              </button>
              <div>
                <div style={{ fontSize: "18px", fontWeight: 800 }}>
                  {editingCustomer ? `Edit Customer: ${editingCustomer.customerName}` : "Create New Customer"}
                </div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", marginTop: "2px" }}>
                  {editingCustomer ? `Customer Code: ${editingCustomer.customerId}` : "Complete full client account, financial, and address information"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn-outline" style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderColor: "rgba(255,255,255,0.3)" }} onClick={() => setActiveTab(selectedCustomer ? "details" : "all")}>
                Cancel
              </button>
              <button className="btn-new" onClick={saveCustomer} disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {saving ? <span className="cust-btn-spinner" style={{ borderColor: "rgba(30,64,175,0.25)", borderTopColor: "#1E40AF" }} /> : Icon.save}
                {saving ? (editingCustomer ? "Updating..." : "Saving...") : (editingCustomer ? "Update Customer" : "Save Customer")}
              </button>
            </div>
          </div>

          <div className="full-form-body">
            {/* Section 1: Basic Information */}
            <div className="full-form-section">
              <div className="full-form-section-title">{Icon.building} Basic Profile & Identification</div>

              {/* Customer Photo Upload Widget */}
              <div className="form-group" style={{ background: "#F8FAFC", padding: "16px 20px", borderRadius: "12px", border: "1.5px dashed #CBD5E1", marginBottom: "16px" }}>
                <label className="form-label" style={{ marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                  {Icon.camera} Customer Photo
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                  <div style={{
                    width: "76px", height: "76px", borderRadius: "14px", overflow: "hidden",
                    border: "2px solid #E2E8F0", background: "#FFFFFF", display: "flex",
                    alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", position: "relative"
                  }}>
                    {form.photoUrl ? (
                      <img
                        src={form.photoUrl.startsWith("http") ? form.photoUrl : `${api.defaults?.baseURL || ""}${form.photoUrl}`}
                        alt="Customer Preview"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onError={(e) => { e.target.style.display = "none"; }}
                      />
                    ) : (
                      <span style={{ fontSize: "26px", fontWeight: 800, color: "#94A3B8" }}>
                        {(form.customerName || "C").charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handlePhotoUpload(e.target.files[0]);
                        }
                      }}
                    />
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn-outline"
                        style={{ fontSize: "12px", padding: "6px 14px", fontWeight: 700 }}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                      >
                        {uploadingPhoto ? "Uploading..." : form.photoUrl ? "Change Photo" : "+ Upload Photo"}
                      </button>
                      {form.photoUrl && (
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ fontSize: "12px", padding: "6px 12px", color: "#DC2626", borderColor: "#FECACA" }}
                          onClick={handleRemovePhoto}
                          disabled={uploadingPhoto}
                        >
                          {Icon.trash} Remove
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748B" }}>
                      Supported: JPG, PNG, WEBP, GIF (Max 10MB). Image is persisted securely and shared with linked Supplier view.
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Customer ID / Code</label>
                  <input className="form-input mono" placeholder="Auto-generated" value={form.customerId || ""} disabled />
                </div>
                <div className="form-group">
                  <label className="form-label">Customer Type <span className="req">*</span></label>
                  <select className="form-select" value={form.customerType} onChange={e => handleFormChange("customerType", e.target.value)}>
                    <option value="Business">Business</option>
                    <option value="Individual">Individual</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Customer / Account Name <span className="req">*</span></label>
                  <input className="form-input" placeholder="Customer Name" value={form.customerName} onChange={e => handleFormChange("customerName", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input className="form-input" placeholder="Company Name" value={form.companyName} onChange={e => handleFormChange("companyName", e.target.value)} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Customer Status</label>
                  <select className="form-select" value={form.customerStatus} onChange={e => handleFormChange("customerStatus", e.target.value)}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Customer Source</label>
                  <select className="form-select" value={form.customerSource} onChange={e => handleFormChange("customerSource", e.target.value)}>
                    <option value="Manual">Manual</option>
                    <option value="Lead Conversion">Lead Conversion</option>
                    <option value="Referral">Referral</option>
                    <option value="Website">Website</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Customer Category *</label>
                  <select className="form-select" value={form.customerCategory} onChange={e => handleFormChange("customerCategory", e.target.value)}>
                    <option value="Domestic Commercial">Domestic Commercial</option>
                    <option value="Export / SEZ">Export / SEZ</option>
                    <option value="Inter-Company Affiliate">Inter-Company Affiliate</option>
                    <option value="Government / PSU">Government / PSU</option>
                    <option value="Enterprise">Enterprise</option>
                    <option value="SME">SME</option>
                    <option value="Retail / Walk-in">Retail / Walk-in</option>
                    <option value="VIP">VIP</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Risk Category *</label>
                  <select className="form-select" value={form.riskCategory || "LOW"} onChange={e => handleFormChange("riskCategory", e.target.value)}>
                    <option value="LOW">Low Risk (Standard Terms)</option>
                    <option value="MEDIUM">Medium Risk (Monitored Credit)</option>
                    <option value="HIGH">High Risk (Strict Advance / COD)</option>
                    <option value="CRITICAL">Critical / Speculative (Blocked)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Place of Supply *</label>
                  <select className="form-select" value={form.placeOfSupply || "INTRA_STATE"} onChange={e => handleFormChange("placeOfSupply", e.target.value)}>
                    <option value="INTRA_STATE">Intra-State (CGST + SGST)</option>
                    <option value="INTER_STATE">Inter-State (IGST)</option>
                    <option value="EXPORT_SEZ">Export / SEZ (Zero Rated)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Contact Information */}
            <div className="full-form-section">
              <div className="full-form-section-title">{Icon.user} Primary Contact & Communication</div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Primary Contact Person</label>
                  <input className="form-input" placeholder="Primary Contact Person" value={form.contactPerson} onChange={e => handleFormChange("contactPerson", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-input" type="email" placeholder="Email Address" value={form.email} onChange={e => handleFormChange("email", e.target.value)} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" placeholder="Phone Number" value={form.phone} onChange={e => handleFormChange("phone", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Alternate Phone</label>
                  <input className="form-input" placeholder="Alternate Phone" value={form.alternatePhone} onChange={e => handleFormChange("alternatePhone", e.target.value)} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Website</label>
                  <input className="form-input" placeholder="Website URL" value={form.website} onChange={e => handleFormChange("website", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Customer Segment</label>
                  <select className="form-select" value={form.customerSegment} onChange={e => handleFormChange("customerSegment", e.target.value)}>
                    <option value="Tier 1">Tier 1 - High Revenue</option>
                    <option value="Tier 2">Tier 2 - Medium Revenue</option>
                    <option value="Tier 3">Tier 3 - Low Volume</option>
                    <option value="Strategic">Strategic Partner</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Address Information */}
            <div className="full-form-section">
              <div className="full-form-section-title">{Icon.mapPin} Address & Geographic Locations</div>

              <div style={{ fontWeight: 700, fontSize: "12px", color: "#1E40AF", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.04em" }}>Billing Address</div>
              <div style={{ marginBottom: "14px" }}>
                <LocationDropdown
                  country={form.billingCountry || "India"}
                  state={form.billingState || ""}
                  city={form.billingCity || ""}
                  onChange={({ country, state, city }) =>
                    setForm(prev => ({
                      ...prev,
                      billingCountry: country,
                      billingState: state,
                      billingCity: city,
                    }))
                  }
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input className="form-input" placeholder="Street Address" value={form.billingAddress} onChange={e => handleFormChange("billingAddress", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">ZIP / Postal Code</label>
                  <input className="form-input mono" placeholder="ZIP / Postal Code" value={form.billingZip} onChange={e => handleFormChange("billingZip", e.target.value)} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group" style={{ justifyContent: "flex-end" }}>
                  <label className="checkbox-row" style={{ margin: 0 }}>
                    <input
                      type="checkbox"
                      className="checkbox-input"
                      checked={!!form.sameAsBilling}
                      onChange={e => handleFormChange("sameAsBilling", e.target.checked)}
                    />
                    Shipping Address is same as Billing Address
                  </label>
                </div>
                <div></div>
              </div>

              {!form.sameAsBilling && (
                <>
                  <div style={{ fontWeight: 700, fontSize: "12px", color: "#1E40AF", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.04em", marginTop: "16px" }}>Shipping Address</div>
                  <div style={{ marginBottom: "14px" }}>
                    <LocationDropdown
                      country={form.shippingCountry || "India"}
                      state={form.shippingState || ""}
                      city={form.shippingCity || ""}
                      labels={{
                        country: "Shipping Country",
                        state: "Shipping State",
                        city: "Shipping City",
                      }}
                      onChange={({ country, state, city }) =>
                        setForm(prev => ({
                          ...prev,
                          shippingCountry: country,
                          shippingState: state,
                          shippingCity: city,
                        }))
                      }
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Shipping Street Address</label>
                      <input className="form-input" placeholder="Shipping Street Address" value={form.shippingAddress} onChange={e => handleFormChange("shippingAddress", e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Shipping ZIP</label>
                      <input className="form-input mono" placeholder="Shipping ZIP / Postal Code" value={form.shippingZip} onChange={e => handleFormChange("shippingZip", e.target.value)} />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Section 4: Business, Tax & Registration */}
            <div className="full-form-section" style={{ overflow: "visible", position: "relative", zIndex: 15 }}>
              <div className="full-form-section-title">{Icon.building} Tax IDs & Legal Registrations</div>
              {(() => {
                const matchedCat = taxCategories.find(
                  (c) =>
                    (c.categoryCode || "").toUpperCase() === (form.taxCategory || "").toUpperCase() ||
                    (c.categoryName || "").toLowerCase() === (form.taxCategory || "").toLowerCase()
                );
                const isGstOptional = matchedCat
                  ? !matchedCat.taxNumberRequired
                  : ["UNREGISTERED", "EXEMPT", "EXEMPT/NOT APPLICABLE", "NOT APPLICABLE"].includes((form.taxCategory || "").trim().toUpperCase());
                const filteredTaxCats = taxCategories.filter((c) => {
                  const q = taxCatSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    (c.categoryName || "").toLowerCase().includes(q) ||
                    (c.categoryCode || "").toLowerCase().includes(q)
                  );
                });
                return (
                  <>
                    <div className="form-grid-2">
                      <div className="form-group">
                        <label className="form-label">
                          GST / VAT Number{" "}
                          {isGstOptional && (
                            <span style={{ color: "#059669", fontWeight: 700, fontSize: "11px", textTransform: "none" }}>
                              (Optional)
                            </span>
                          )}
                        </label>
                        <input
                          className="form-input mono"
                          placeholder={isGstOptional ? "Optional for Unregistered / Exempt" : "GST / VAT Number"}
                          value={form.gstNumber}
                          onChange={e => handleFormChange("gstNumber", e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">PAN / Tax ID</label>
                        <input className="form-input mono" placeholder="PAN / Tax ID" value={form.panNumber} onChange={e => handleFormChange("panNumber", e.target.value)} />
                      </div>
                    </div>

                    <div className="form-grid-2">
                      <div className="form-group">
                        <label className="form-label">Registration Number</label>
                        <input className="form-input mono" placeholder="Registration / CIN Number" value={form.registrationNumber} onChange={e => handleFormChange("registrationNumber", e.target.value)} />
                      </div>
                      <div className="form-group" ref={taxCatBoxRef} style={{ position: "relative" }}>
                        <label className="form-label">
                          Tax Category {form.billingCountry ? `(${form.billingCountry})` : ""}
                        </label>
                        <div
                          className="form-input"
                          onClick={() => setTaxCatDropOpen(prev => !prev)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            cursor: "pointer",
                            background: "#FFFFFF",
                            borderColor: taxCatDropOpen ? "#2563EB" : undefined,
                            boxShadow: taxCatDropOpen ? "0 0 0 3px rgba(37,99,235,0.12)" : undefined,
                          }}
                        >
                          <span style={{
                            color: form.taxCategory ? "#0F172A" : "#94A3B8",
                            fontWeight: form.taxCategory ? 600 : 400,
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}>
                            {matchedCat ? (
                              <>
                                <span>{matchedCat.categoryName}</span>
                                <span style={{
                                  fontSize: "10.5px", fontWeight: 800, fontFamily: "monospace",
                                  background: "#EFF6FF", color: "#1D4ED8", padding: "2px 7px", borderRadius: 6
                                }}>
                                  {matchedCat.categoryCode}
                                </span>
                              </>
                            ) : (
                              form.taxCategory || (taxCatLoading ? "Loading tax categories..." : "Select Tax Category...")
                            )}
                          </span>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                            {form.taxCategory && (
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFormChange("taxCategory", "");
                                  setTaxCatSearch("");
                                }}
                                style={{
                                  width: 18, height: 18, borderRadius: "50%",
                                  background: "#EEF2FF", color: "#2563EB",
                                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                                  fontSize: "11px", fontWeight: 800, cursor: "pointer"
                                }}
                                title="Clear"
                              >
                                ✕
                              </span>
                            )}
                            <span style={{ fontSize: "10px", color: "#2563EB", fontWeight: 800 }}>
                              {taxCatDropOpen ? "▲" : "▼"}
                            </span>
                          </div>
                        </div>

                        {taxCatDropOpen && (
                          <div style={{
                            position: "absolute",
                            top: "calc(100% + 5px)",
                            left: 0,
                            right: 0,
                            zIndex: 999,
                            background: "#FFFFFF",
                            border: "1.5px solid #2563EB",
                            borderRadius: 12,
                            boxShadow: "0 16px 36px rgba(15, 23, 42, 0.16)",
                            overflow: "hidden",
                          }}>
                            <div style={{ padding: 8, background: "linear-gradient(135deg, #EFF6FF 0%, #EEF2FF 100%)", borderBottom: "1px solid #E2E8F0" }}>
                              <input
                                autoFocus
                                type="text"
                                className="form-input"
                                placeholder="Search tax category or code..."
                                value={taxCatSearch}
                                onChange={(e) => setTaxCatSearch(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                style={{ padding: "8px 10px", fontSize: "13px" }}
                              />
                            </div>
                            <div style={{ maxHeight: 230, overflowY: "auto" }}>
                              {taxCatLoading ? (
                                <div style={{ padding: 14, textAlign: "center", fontSize: "12.5px", color: "#64748B" }}>
                                  Loading tax categories...
                                </div>
                              ) : filteredTaxCats.length === 0 ? (
                                <div style={{ padding: 14, textAlign: "center", fontSize: "12.5px", color: "#64748B" }}>
                                  No matching tax categories found
                                </div>
                              ) : (
                                filteredTaxCats.map((cat) => {
                                  const isSelected = (form.taxCategory || "").toUpperCase() === (cat.categoryCode || "").toUpperCase();
                                  return (
                                    <div
                                      key={cat.id || cat.categoryCode}
                                      onClick={() => {
                                        handleFormChange("taxCategory", cat.categoryCode);
                                        setTaxCatDropOpen(false);
                                        setTaxCatSearch("");
                                      }}
                                      style={{
                                        padding: "10px 14px",
                                        cursor: "pointer",
                                        borderBottom: "1px solid #F1F5F9",
                                        background: isSelected ? "#EFF6FF" : "#FFFFFF",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: 8,
                                      }}
                                      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "#F8FAFC"; }}
                                      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "#FFFFFF"; }}
                                    >
                                      <div>
                                        <div style={{ fontWeight: isSelected ? 800 : 600, fontSize: "13.5px", color: isSelected ? "#1D4ED8" : "#0F172A" }}>
                                          {cat.categoryName}
                                        </div>
                                        {cat.description && (
                                          <div style={{ fontSize: "11px", color: "#64748B", marginTop: 2 }}>
                                            {cat.description}
                                          </div>
                                        )}
                                      </div>
                                      <span style={{
                                        fontSize: "10.5px", fontWeight: 800, fontFamily: "monospace",
                                        background: isSelected ? "#DBEAFE" : "#F1F5F9",
                                        color: isSelected ? "#1D4ED8" : "#475569",
                                        padding: "3px 8px", borderRadius: 6, flexShrink: 0
                                      }}>
                                        {cat.categoryCode}
                                      </span>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Section 5: CRM Ownership */}
            <div className="full-form-section">
              <div className="full-form-section-title">{Icon.dollar} CRM Ownership & Pricing</div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Account Owner / Sales Rep</label>
                  <select
                    className="form-select"
                    value={form.accountOwner || ""}
                    onChange={e => handleFormChange("accountOwner", e.target.value)}
                  >
                    <option value="">-- Select Sales Representative --</option>
                    {form.accountOwner && !salesReps.includes(form.accountOwner) && (
                      <option value={form.accountOwner}>{form.accountOwner}</option>
                    )}
                    {salesReps.map((rep) => (
                      <option key={rep} value={rep}>{rep}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Team</label>
                  <select
                    className="form-select"
                    value={form.assignedTeam || ""}
                    onChange={e => handleFormChange("assignedTeam", e.target.value)}
                  >
                    <option value="">-- Select Assigned Team --</option>
                    {form.assignedTeam && !["Sales Team", "Support Team", "Marketing Team", "Account Management", "Field Service Team", "Key Accounts Team", "Operations Team"].includes(form.assignedTeam) && (
                      <option value={form.assignedTeam}>{form.assignedTeam}</option>
                    )}
                    <option value="Sales Team">Sales Team</option>
                    <option value="Support Team">Support Team</option>
                    <option value="Marketing Team">Marketing Team</option>
                    <option value="Account Management">Account Management</option>
                    <option value="Field Service Team">Field Service Team</option>
                    <option value="Key Accounts Team">Key Accounts Team</option>
                    <option value="Operations Team">Operations Team</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Territory / Region</label>
                  <select
                    className="form-select"
                    value={form.territory || ""}
                    onChange={e => handleFormChange("territory", e.target.value)}
                  >
                    <option value="">-- Select Territory / Region --</option>
                    {form.territory && !["North", "South", "East", "West", "Central", "North-East", "National", "International"].includes(form.territory) && (
                      <option value={form.territory}>{form.territory}</option>
                    )}
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                    <option value="Central">Central</option>
                    <option value="North-East">North-East</option>
                    <option value="National">National</option>
                    <option value="International">International</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Price List</label>
                  {priceLists.length > 0 ? (
                    <select
                      className="form-select"
                      value={form.priceList || ""}
                      onChange={e => {
                        const selected = priceLists.find(p => (p.name || p.priceListName) === e.target.value);
                        handleFormChange("priceList", e.target.value);
                        if (selected) handleFormChange("priceListId", selected.id);
                      }}
                    >
                      <option value="">-- Select Price List --</option>
                      {priceLists.map(pl => {
                        const plName = pl.name || pl.priceListName;
                        return (
                          <option key={pl.id || plName} value={plName}>
                            {plName} {pl.currency ? `(${pl.currency})` : ""}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <input
                      className="form-input"
                      placeholder="e.g. Standard Price List"
                      value={form.priceList || ""}
                      onChange={e => handleFormChange("priceList", e.target.value)}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Section 5b: CREDIT & PAYMENT CONTROL */}
            <div className="full-form-section" style={{ borderLeft: "4px solid #4F46E5" }}>
              <div className="full-form-section-title" style={{ color: "#4F46E5" }}>
                {Icon.dollar} Credit & Payment Control
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Credit Limit (₹) *</label>
                  <input
                    className="form-input mono"
                    type="number"
                    placeholder="Credit Limit (e.g. 500000)"
                    value={form.creditLimit}
                    onChange={e => handleFormChange("creditLimit", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Credit Days (Net Days)</label>
                  <input
                    className="form-input mono"
                    type="number"
                    placeholder="30"
                    value={form.creditDays}
                    onChange={e => handleFormChange("creditDays", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Terms</label>
                  <select className="form-select" value={form.paymentTerms} onChange={e => handleFormChange("paymentTerms", e.target.value)}>
                    <option value="Net 15">Net 15</option>
                    <option value="Net 30">Net 30</option>
                    <option value="Net 45">Net 45</option>
                    <option value="Net 60">Net 60</option>
                    <option value="Advance">Advance</option>
                    <option value="COD">COD</option>
                    <option value="Due on Receipt">Due on Receipt</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2" style={{ marginTop: "12px" }}>
                <div className="form-group">
                  <label className="form-label">Manual Credit Hold</label>
                  <select
                    className="form-select"
                    value={form.manualHold ? "YES" : "NO"}
                    onChange={e => handleFormChange("manualHold", e.target.value === "YES")}
                  >
                    <option value="NO">No - Normal Credit Flow</option>
                    <option value="YES">Yes - Place on Manual Hold</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Manual Hold Reason</label>
                  <input
                    className="form-input"
                    placeholder={form.manualHold ? "Specify mandatory reason for manual hold..." : "Optional hold notes"}
                    value={form.manualHoldReason || ""}
                    onChange={e => handleFormChange("manualHoldReason", e.target.value)}
                    disabled={!form.manualHold}
                  />
                </div>
              </div>
            </div>

            {/* Section 5c: Service Work Order & Invoicing Automation */}
            <div className="full-form-section" style={{ borderLeft: "4px solid #059669" }}>
              <div className="full-form-section-title" style={{ color: "#059669" }}>
                {Icon.invoice} Service Work Order & Invoicing Automation
              </div>
              <div style={{
                background: form.autoSendInvoice ? "#F0FDF4" : "#F8FAFC",
                border: form.autoSendInvoice ? "1.5px solid #86EFAC" : "1.5px solid #E2E8F0",
                borderRadius: "12px",
                padding: "16px 20px",
                transition: "all 0.2s ease"
              }}>
                <label style={{ display: "flex", alignItems: "flex-start", gap: "14px", cursor: "pointer", margin: 0 }}>
                  <input
                    type="checkbox"
                    className="checkbox-input"
                    style={{ marginTop: "2px", width: "18px", height: "18px", accentColor: "#059669", cursor: "pointer" }}
                    checked={!!form.autoSendInvoice}
                    onChange={e => handleFormChange("autoSendInvoice", e.target.checked)}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: "14px", color: "#0F172A", display: "flex", alignItems: "center", gap: "8px" }}>
                      Auto-Send Invoice with Completion Email
                      {form.autoSendInvoice ? (
                        <span className="badge badge-green" style={{ fontSize: "10px", padding: "2px 8px" }}>✓ ENABLED</span>
                      ) : (
                        <span className="badge badge-slate" style={{ fontSize: "10px", padding: "2px 8px" }}>DISABLED</span>
                      )}
                    </div>
                    <div style={{ fontSize: "12.5px", color: "#475569", marginTop: "4px", lineHeight: 1.5 }}>
                      When enabled, whenever a Work Order ticket is completed for this customer, the generated Receivable Invoice PDF will automatically be attached to the feedback email sent to the customer.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Section 6: Additional Information */}
            <div className="full-form-section">
              <div className="full-form-section-title">{Icon.edit} Additional Information & Notes</div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Tags</label>
                  <input className="form-input" placeholder="Tags (comma-separated)" value={form.tags} onChange={e => handleFormChange("tags", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Account Classification</label>
                  <input className="form-input" placeholder="Classification" value={form.customerCategory ? `${form.customerCategory} Account` : "Standard Account"} disabled />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Internal Notes / Description</label>
                <textarea className="form-textarea" placeholder="Internal notes..." value={form.notes} onChange={e => handleFormChange("notes", e.target.value)} />
              </div>
            </div>

            {/* ── Dynamic Form Extension Custom Fields ── */}
            {dynamicForm.hasDynamicFields && (
              <div style={{ marginTop: "20px", marginBottom: "20px" }}>
                <DynamicFieldRenderer
                  schema={dynamicForm.schema}
                  values={dynamicForm.values}
                  onChange={dynamicForm.handleFieldChange}
                  errors={dynamicForm.errors}
                  fieldStates={dynamicForm.fieldStates}
                  mode="edit"
                />
              </div>
            )}
          </div>

          <div className="full-form-footer">
            <button className="btn-outline" onClick={() => setActiveTab(selectedCustomer ? "details" : "all")}>
              Cancel
            </button>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn-primary" onClick={saveCustomer} disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                {saving && <span className="cust-btn-spinner" />}
                {saving ? (editingCustomer ? "Updating Customer..." : "Saving Customer...") : (editingCustomer ? "Update Customer" : "Save Customer")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Tabbed Card (When NOT in full form mode) ──────────────────── */}
      {activeTab !== "form" && (
        <div className="main-card">
          <div className="tab-bar">
            <button className={`tab-btn ${activeTab === "all" ? "active" : ""}`} onClick={() => setActiveTab("all")}>
              {Icon.users} All Customers <span className="tab-badge">{stats.totalCustomers || 0}</span>
            </button>
            <button className={`tab-btn ${activeTab === "business" ? "active" : ""}`} onClick={() => setActiveTab("business")}>
              {Icon.building} Business Accounts <span className="tab-badge">{stats.businessCustomers || 0}</span>
            </button>
            <button className={`tab-btn ${activeTab === "individual" ? "active" : ""}`} onClick={() => setActiveTab("individual")}>
              {Icon.user} Individual Clients <span className="tab-badge">{stats.individualCustomers || 0}</span>
            </button>
            {selectedCustomer && (
              <button className={`tab-btn ${activeTab === "details" ? "active" : ""}`} onClick={() => setActiveTab("details")}>
                {Icon.eye} Customer 360 · {selectedCustomer.customerName}
              </button>
            )}
          </div>

          {/* ── Customers List View (All / Business / Individual) ─────────────── */}
          {activeTab !== "details" && (
            <>
              <div className="filter-bar">
                <div className="filter-group-left">
                  <div className="search-wrap">
                    {Icon.search}
                    <input
                      className="search-input"
                      placeholder="Search by name, code, email, phone..."
                      value={search}
                      onChange={e => { setSearch(e.target.value); setPage(0); }}
                    />
                  </div>
                  <select className="select-sm" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0); }}>
                    <option value="ALL">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                  <select className="select-sm" value={sourceFilter} onChange={e => { setSourceFilter(e.target.value); setPage(0); }}>
                    <option value="ALL">All Sources</option>
                    <option value="Manual">Manual</option>
                    <option value="Lead Conversion">Lead Conversion</option>
                    <option value="Referral">Referral</option>
                    <option value="Website">Website</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="btn-icon" onClick={fetchCustomers} title="Refresh Table">{Icon.refresh}</button>
                </div>
              </div>

              {loading ? (
                <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading customers...</div>
              ) : (
                <div className="tbl-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer Code</th>
                        <th>Customer / Trade Name</th>
                        <th>Category</th>
                        <th>Contact Info</th>
                        <th>Type</th>
                        <th>Credit Limit</th>
                        <th>Risk Category</th>
                        <th>Credit Hold</th>
                        <th>Status</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map(c => {
                        const isHold = Boolean(c.manualHold || c.creditHoldStatus === "HOLD" || c.creditHoldStatus === "BLOCKED");
                        return (
                          <tr key={c.id}>
                            <td>
                              <span className="mono" style={{ fontWeight: 700, color: "#1652CC", cursor: "pointer" }} onClick={() => openCustomerDetails(c)}>
                                {c.customerId || c.customerCode || `CUST-${String(c.id).padStart(4, "0")}`}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }} onClick={() => openCustomerDetails(c)}>
                                <div style={{
                                  width: "32px", height: "32px", borderRadius: "8px", overflow: "hidden",
                                  background: "linear-gradient(135deg,#3B82F6,#1E40AF)", color: "#fff",
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  fontSize: "12px", fontWeight: 800, flexShrink: 0
                                }}>
                                  {c.photoUrl ? (
                                    <img
                                      src={c.photoUrl.startsWith("http") ? c.photoUrl : `${api.defaults?.baseURL || ""}${c.photoUrl}`}
                                      alt=""
                                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                      onError={(e) => { e.target.style.display = "none"; }}
                                    />
                                  ) : (
                                    (c.customerName || "C").charAt(0).toUpperCase()
                                  )}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, color: "#0F172A", display: "flex", alignItems: "center", gap: "6px" }}>
                                    {c.customerName}
                                    {c.autoSendInvoice && (
                                      <span className="badge badge-green" style={{ fontSize: "9.5px", padding: "1px 6px" }} title="Auto-send invoice with completion email enabled">
                                        ⚡ Auto Inv
                                      </span>
                                    )}
                                  </div>
                                  <div style={{ fontSize: "11px", color: "#64748B" }}>{c.companyName || c.territory || "Domestic Commercial"}</div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="badge badge-slate" style={{ fontSize: "11px" }}>
                                {c.customerCategory || "Domestic Commercial"}
                              </span>
                            </td>
                            <td>
                              {c.email && <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11.5px", color: "#2563EB" }}>{Icon.mail} {c.email}</div>}
                              {c.phone && <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "#64748B", marginTop: 2 }}>{Icon.phone} {c.phone}</div>}
                              {!c.email && !c.phone && <span style={{ color: "#94A3B8" }}>—</span>}
                            </td>
                            <td>
                              <span className={`badge ${c.customerType === "Business" ? "badge-blue" : "badge-purple"}`}>
                                {c.customerType === "Business" ? Icon.building : Icon.user} {c.customerType || "Business"}
                              </span>
                            </td>
                            <td>
                              <span className="mono" style={{ fontWeight: 700, color: "#0F172A" }}>
                                ₹{Number(c.creditLimit || 0).toLocaleString("en-IN")}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${c.riskCategory === "HIGH" || c.riskCategory === "CRITICAL" ? "badge-red" : c.riskCategory === "MEDIUM" ? "badge-amber" : "badge-green"}`}>
                                {c.riskCategory || "LOW"}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${isHold ? "badge-red" : "badge-green"}`} style={{ fontWeight: 800 }}>
                                {isHold ? "● ON HOLD" : "● Clear"}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${c.customerStatus === "Active" ? "badge-green" : c.customerStatus === "Blocked" ? "badge-red" : "badge-slate"}`}>
                                {c.customerStatus || "Active"}
                              </span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <div style={{ display: "flex", gap: "5px", justifyContent: "flex-end", alignItems: "center" }}>
                                <button className="btn-icon-sm" onClick={() => openCustomerDetails(c)} title="View Customer 360" style={{ color: "#1652CC" }}>
                                  {Icon.eye}
                                </button>
                                <button className="btn-icon-sm" onClick={() => openEdit(c)} title="Edit Customer" style={{ color: "#D97706" }}>
                                  {Icon.edit}
                                </button>
                                <button
                                  className="btn-outline"
                                  style={{ padding: "3px 8px", fontSize: "11.5px", fontWeight: 700, borderColor: "#818CF8", color: "#4F46E5" }}
                                  onClick={() => setCreditLimitModal({ open: true, customer: c, newLimit: c.creditLimit || 0, riskCategory: c.riskCategory || "LOW" })}
                                  title="Adjust Credit Limit & Risk Category"
                                >
                                  Limit
                                </button>
                                <button
                                  className="btn-outline"
                                  style={{
                                    padding: "3px 8px",
                                    fontSize: "11.5px",
                                    fontWeight: 700,
                                    borderColor: isHold ? "#BBF7D0" : "#FECACA",
                                    color: isHold ? "#166534" : "#DC2626",
                                    background: isHold ? "#F0FDF4" : "#FEF2F2"
                                  }}
                                  onClick={() => setCreditHoldModal({ open: true, customer: c, hold: !isHold, reason: isHold ? "Payment received / Limit settled" : "Credit hold placed" })}
                                  title={isHold ? "Release Credit Hold" : "Place Credit Hold"}
                                >
                                  {isHold ? "Release" : "Hold"}
                                </button>
                                <button className="btn-icon-sm" onClick={() => setDeleteConfirm(c)} title="Delete Customer" style={{ color: "#DC2626" }}>
                                  {Icon.trash}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {customers.length === 0 && (
                        <tr>
                          <td colSpan={10} className="empty-state">
                            <div className="empty-icon">👥</div>
                            No customers found matching the search criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination controls */}
              <div className="pagination-bar">
                <div>Showing {customers.length} of {totalItems} customers (Page {page + 1} of {totalPages})</div>
                <div className="pagination-controls">
                  <select className="select-sm" style={{ padding: "4px 24px 4px 8px", fontSize: "11px" }} value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(0); }}>
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                  <button className="page-btn" disabled={page <= 0} onClick={() => setPage(p => Math.max(0, p - 1))}>Previous</button>
                  <button className="page-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
                </div>
              </div>
            </>
          )}

          {/* ── Customer 360 Details View ─────────────────────────────────────── */}
          {activeTab === "details" && selectedCustomer && (
            <div style={{ padding: "24px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                <button className="btn-outline" onClick={() => setActiveTab("all")}>
                  {Icon.arrowLeft} Back to Customers
                </button>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="btn-outline" onClick={() => openEdit(selectedCustomer)}>{Icon.edit} Edit Customer</button>
                  <button className="btn-primary" onClick={() => fetchRelatedData(selectedCustomer.id)}>{Icon.refresh} Refresh Details</button>
                </div>
              </div>

              {/* Profile Header */}
              <div className="detail-hdr">
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <div className="detail-avatar" style={{ overflow: "hidden", position: "relative" }}>
                    {selectedCustomer.photoUrl ? (
                      <img
                        src={selectedCustomer.photoUrl.startsWith("http") ? selectedCustomer.photoUrl : `${api.defaults?.baseURL || ""}${selectedCustomer.photoUrl}`}
                        alt={selectedCustomer.customerName}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onError={(e) => { e.target.style.display = "none"; }}
                      />
                    ) : (
                      (selectedCustomer.customerName || "C").charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="detail-hdr-info">
                    <div className="detail-name">{selectedCustomer.customerName}</div>
                    <div className="detail-company">{selectedCustomer.companyName || "No Company Specified"} · Code: <span className="mono" style={{ color: "#93C5FD" }}>{selectedCustomer.customerId}</span></div>
                    <div className="detail-contact-pills">
                      {selectedCustomer.email && <div className="contact-pill">{Icon.mail} {selectedCustomer.email}</div>}
                      {selectedCustomer.phone && <div className="contact-pill">{Icon.phone} {selectedCustomer.phone}</div>}
                      {selectedCustomer.website && <div className="contact-pill">{Icon.globe} {selectedCustomer.website}</div>}
                      {selectedCustomer.billingCity && <div className="contact-pill">{Icon.mapPin} {selectedCustomer.billingCity}, {selectedCustomer.billingCountry}</div>}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
                  <span className={`badge ${selectedCustomer.customerStatus === "Active" ? "badge-green" : "badge-red"}`} style={{ fontSize: "12px", padding: "6px 14px" }}>
                    {selectedCustomer.customerStatus}
                  </span>
                  <span className="badge badge-slate" style={{ color: "#fff", background: "rgba(255,255,255,0.15)" }}>
                    {selectedCustomer.customerType} Account
                  </span>
                </div>
              </div>

              {/* Sub-tab Navigation */}
              <div className="tab-bar" style={{ marginBottom: "20px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                {[
                  { id: "overview", label: "Overview", icon: Icon.user },
                  { id: "sites", label: `Sites (${customerSites?.length || 0})`, icon: Icon.mapPin },
                  { id: "deals", label: `Deals (${relatedData.deals?.length || 0})`, icon: Icon.deal },
                  { id: "orders", label: `Sales Orders (${relatedData.salesOrders?.length || 0})`, icon: Icon.order },
                  { id: "invoices", label: `Invoices (${relatedData.invoices?.length || 0})`, icon: Icon.invoice },
                  { id: "payments", label: `Payments (${relatedData.payments?.length || 0})`, icon: Icon.dollar },
                  { id: "activities", label: `Activities (${relatedData.activities?.length || 0})`, icon: Icon.activity },
                  { id: "allocation_rules", label: `Allocation Rules (${customerRules?.length || 0})`, icon: Icon.deal },
                  { id: "notes", label: "Notes & Timeline", icon: Icon.edit }
                ].map(t => (
                  <button
                    key={t.id}
                    className={`tab-btn ${detailSubTab === t.id ? "active" : ""}`}
                    onClick={() => setDetailSubTab(t.id)}
                  >
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>

              {/* Sub-tab 1: Overview */}
              {detailSubTab === "overview" && (
                <div className="detail-grid">
                  <div>
                    <div className="detail-card">
                      <div className="detail-card-title">{Icon.building} Basic & Business Information</div>
                      <div className="info-kv-grid">
                        <div><div className="info-k">Customer ID</div><div className="info-v mono">{selectedCustomer.customerId}</div></div>
                        <div><div className="info-k">Customer Type</div><div className="info-v">{selectedCustomer.customerType}</div></div>
                        <div><div className="info-k">Customer Name</div><div className="info-v">{selectedCustomer.customerName}</div></div>
                        <div><div className="info-k">Company Name</div><div className="info-v">{selectedCustomer.companyName || "—"}</div></div>
                        <div><div className="info-k">Industry</div><div className="info-v">{selectedCustomer.industry || "—"}</div></div>
                        <div><div className="info-k">Customer Source</div><div className="info-v">{selectedCustomer.customerSource || "—"}</div></div>
                        <div><div className="info-k">GST / VAT Number</div><div className="info-v mono">{selectedCustomer.gstNumber || "—"}</div></div>
                        <div><div className="info-k">PAN / Tax ID</div><div className="info-v mono">{selectedCustomer.panNumber || "—"}</div></div>
                        <div><div className="info-k">Registration No</div><div className="info-v mono">{selectedCustomer.registrationNumber || "—"}</div></div>
                        <div><div className="info-k">Tax Category</div><div className="info-v mono">{selectedCustomer.taxCategory || "—"}</div></div>
                        <div><div className="info-k">Customer Category</div><div className="info-v">{selectedCustomer.customerCategory || "—"}</div></div>
                        <div><div className="info-k">Segment</div><div className="info-v">{selectedCustomer.customerSegment || "—"}</div></div>
                        <div><div className="info-k">Auto-Send Invoice</div><div className="info-v">{selectedCustomer.autoSendInvoice ? <span className="badge badge-green" style={{ fontSize: "10px" }}>⚡ Enabled (Attached to WO Email)</span> : <span className="badge badge-slate" style={{ fontSize: "10px" }}>Disabled</span>}</div></div>
                      </div>
                    </div>

                    <div className="detail-card">
                      <div className="detail-card-title">{Icon.mapPin} Address Information</div>
                      <div className="info-kv-grid">
                        <div>
                          <div className="info-k">Billing Address</div>
                          <div className="info-v">
                            {selectedCustomer.billingAddress || "—"}<br />
                            {selectedCustomer.billingCity} {selectedCustomer.billingState}<br />
                            {selectedCustomer.billingCountry} {selectedCustomer.billingZip}
                          </div>
                        </div>
                        <div>
                          <div className="info-k">Shipping Address</div>
                          <div className="info-v">
                            {selectedCustomer.shippingAddress || "—"}<br />
                            {selectedCustomer.shippingCity} {selectedCustomer.shippingState}<br />
                            {selectedCustomer.shippingCountry} {selectedCustomer.shippingZip}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="detail-card" style={{ borderLeft: "4px solid #4F46E5" }}>
                      <div className="detail-card-title" style={{ color: "#4F46E5", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span>{Icon.dollar} Live Credit & Exposure Control</span>
                        <span className={`badge ${customerCredit?.creditStatus === 'HOLD' ? 'badge-red' : 'badge-green'}`}>
                          {customerCredit?.creditStatus || selectedCustomer.creditHoldStatus || "AVAILABLE"}
                        </span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span className="info-k">Credit Limit</span>
                          <span className="info-v mono" style={{ fontWeight: 800, color: "#1E293B" }}>
                            ₹{Number(customerCredit?.creditLimit || selectedCustomer.creditLimit || 0).toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span className="info-k">Credit Days</span>
                          <span className="info-v mono">{customerCredit?.creditDays || selectedCustomer.creditDays || 30} Days ({selectedCustomer.paymentTerms || "Net 30"})</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span className="info-k">Open Invoice Exposure</span>
                          <span className="info-v mono" style={{ color: "#4F46E5", fontWeight: 700 }}>
                            ₹{Number(customerCredit?.openInvoiceExposure || 0).toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span className="info-k">Dispatch Exposure</span>
                          <span className="info-v mono">
                            ₹{Number(customerCredit?.dispatchExposure || 0).toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span className="info-k">Open SO Exposure</span>
                          <span className="info-v mono">
                            ₹{Number(customerCredit?.openOrderExposure || 0).toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed #E2E8F0", paddingTop: "8px" }}>
                          <span className="info-k" style={{ fontWeight: 700 }}>Total Exposure</span>
                          <span className="info-v mono" style={{ color: "#DC2626", fontWeight: 800 }}>
                            ₹{Number(customerCredit?.totalExposure || 0).toLocaleString()}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #E2E8F0", paddingTop: "8px" }}>
                          <span className="info-k" style={{ fontWeight: 800, color: "#0F172A" }}>Available Credit</span>
                          <span className="info-v mono" style={{ color: Number(customerCredit?.availableCredit || 0) >= 0 ? "#059669" : "#DC2626", fontWeight: 800, fontSize: "15px" }}>
                            ₹{Number(customerCredit?.availableCredit || 0).toLocaleString()}
                          </span>
                        </div>
                        {Boolean(customerCredit?.manualHold || selectedCustomer.manualHold) && (
                          <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", padding: "8px 10px", fontSize: "11.5px", color: "#B91C1C", marginTop: "4px" }}>
                            <strong>Manual Hold Active:</strong> {customerCredit?.manualHoldReason || selectedCustomer.manualHoldReason || "Placed on hold"}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="detail-card">
                      <div className="detail-card-title">{Icon.users} CRM Ownership & Metadata</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        <div><div className="info-k">Account Owner</div><div className="info-v">{selectedCustomer.accountOwner || "—"}</div></div>
                        <div><div className="info-k">Assigned Team</div><div className="info-v">{selectedCustomer.assignedTeam || "—"}</div></div>
                        <div><div className="info-k">Territory</div><div className="info-v">{selectedCustomer.territory || "—"}</div></div>
                        <div><div className="info-k">Tags</div><div className="info-v">{selectedCustomer.tags || "—"}</div></div>
                        <div><div className="info-k">Converted Lead ID</div><div className="info-v mono">{selectedCustomer.leadId ? `#${selectedCustomer.leadId}` : "None"}</div></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab: Sites (Bill To & Ship To Locations) */}
              {detailSubTab === "sites" && (
                <div className="detail-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                    <div>
                      <div className="detail-card-title" style={{ margin: 0 }}>
                        {Icon.mapPin} Customer Sites (Bill To & Ship To Locations)
                      </div>
                      <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
                        Manage branch locations, billing offices, and delivery shipping addresses for {selectedCustomer.customerName}
                      </div>
                    </div>
                    <button className="btn-primary" onClick={openAddSite} style={{ background: "#0F766E", fontSize: "12.5px", padding: "8px 16px" }}>
                      {Icon.plus} Add Site
                    </button>
                  </div>

                  {sitesLoading ? (
                    <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading customer sites...</div>
                  ) : customerSites.length === 0 ? (
                    <div className="empty-state" style={{ padding: "36px 20px" }}>
                      <div className="empty-icon">📍</div>
                      <div style={{ fontWeight: 700, fontSize: "14px", color: "#334155", marginBottom: "4px" }}>No sites added yet</div>
                      <div style={{ fontSize: "12.5px", color: "#64748B", marginBottom: "14px" }}>Add Bill To & Ship To branch offices or delivery addresses for this customer.</div>
                      <button className="btn-primary" onClick={openAddSite} style={{ background: "#0F766E", margin: "0 auto" }}>
                        {Icon.plus} Add First Site
                      </button>
                    </div>
                  ) : (
                    <div className="tbl-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Site Code</th>
                            <th>Site Name</th>
                            <th>Type</th>
                            <th>Usage (Bill To / Ship To)</th>
                            <th>City</th>
                            <th>State</th>
                            <th>Contact</th>
                            <th>Status</th>
                            <th style={{ textAlign: "right" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customerSites.map(s => (
                            <tr key={s.id}>
                              <td>
                                <span className="mono" style={{ fontWeight: 700, color: "#0F766E", background: "#F0FDFA", padding: "3px 7px", borderRadius: "6px", border: "1px solid #CCFBF1" }}>
                                  {s.siteCode || `CSITE-${s.id}`}
                                </span>
                              </td>
                              <td>
                                <div style={{ fontWeight: 700, color: "#0F172A" }}>{s.siteName}</div>
                                {s.addressLine1 && <div style={{ fontSize: "11px", color: "#64748B" }}>{s.addressLine1}</div>}
                              </td>
                              <td>
                                <span className="badge badge-slate" style={{ fontSize: "10.5px" }}>{s.siteType || "BRANCH"}</span>
                              </td>
                              <td>
                                <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                                  {s.isBillTo && (
                                    <span className="badge badge-green" style={{ fontSize: "10px" }}>BILL TO</span>
                                  )}
                                  {s.isShipTo && (
                                    <span className="badge badge-blue" style={{ fontSize: "10px" }}>SHIP TO</span>
                                  )}
                                  {s.isDefault && (
                                    <span className="badge badge-amber" style={{ fontSize: "10px" }}>DEFAULT</span>
                                  )}
                                  {!s.isBillTo && !s.isShipTo && (
                                    <span style={{ fontSize: "11px", color: "#94A3B8" }}>Standard</span>
                                  )}
                                </div>
                              </td>
                              <td>{s.city || "—"}</td>
                              <td>{s.state || "—"}</td>
                              <td>
                                <div>
                                  <div style={{ fontSize: "12px", fontWeight: 600 }}>{s.contactPerson || "—"}</div>
                                  {s.contactPhone && <div style={{ fontSize: "11px", color: "#64748B" }}>{s.contactPhone}</div>}
                                </div>
                              </td>
                              <td>
                                <span className={`badge ${s.status === "ACTIVE" ? "badge-green" : "badge-slate"}`}>
                                  {s.status || "ACTIVE"}
                                </span>
                              </td>
                              <td style={{ textAlign: "right" }}>
                                <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                  <button className="btn-icon-sm" onClick={() => openEditSite(s)} title="Edit Site" style={{ color: "#D97706" }}>
                                    {Icon.edit}
                                  </button>
                                  <button className="btn-icon-sm" onClick={() => setDeleteSiteConfirm(s)} title="Delete Site" style={{ color: "#DC2626" }}>
                                    {Icon.trash}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 2: Deals */}
              {detailSubTab === "deals" && (
                <div className="detail-card">
                  <div className="detail-card-title">{Icon.deal} Linked Deals & Opportunities</div>
                  {relatedLoading ? <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading deals...</div> : (
                    <div className="tbl-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Deal Name</th>
                            <th>Pipeline</th>
                            <th>Stage</th>
                            <th>Amount</th>
                            <th>Closing Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relatedData.deals?.map((d, i) => (
                            <tr key={d.id || i}>
                              <td style={{ fontWeight: 700 }}>{d.deal_name || d.dealName || "Deal #" + d.id}</td>
                              <td><span className="badge badge-purple">{d.pipline || d.pipeline || "Standard"}</span></td>
                              <td><span className="badge badge-blue">{d.stage || "In Progress"}</span></td>
                              <td><span className="mono" style={{ fontWeight: 700 }}>{d.currency || "INR"} {Number(d.amount || 0).toLocaleString()}</span></td>
                              <td className="mono">{d.closing_date || d.closingDate || "—"}</td>
                            </tr>
                          ))}
                          {(!relatedData.deals || relatedData.deals.length === 0) && (
                            <tr><td colSpan={5} className="empty-state">No related deals found for this customer.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 3: Sales Orders */}
              {detailSubTab === "orders" && (
                <div className="detail-card">
                  <div className="detail-card-title">{Icon.order} Customer Sales Orders</div>
                  {relatedLoading ? <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading orders...</div> : (
                    <div className="tbl-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Order #</th>
                            <th>Order Date</th>
                            <th>Status</th>
                            <th>Total Amount</th>
                            <th>Shipping Address</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relatedData.salesOrders?.map((o, i) => (
                            <tr key={o.id || i}>
                              <td className="mono" style={{ fontWeight: 700 }}>{o.order_number || o.orderNumber || "SO-" + o.id}</td>
                              <td className="mono">{o.order_date || o.orderDate || "—"}</td>
                              <td><span className="badge badge-green">{o.status || "Confirmed"}</span></td>
                              <td className="mono" style={{ fontWeight: 700 }}>{o.currency || "INR"} {Number(o.total_amount || o.totalAmount || 0).toLocaleString()}</td>
                              <td style={{ fontSize: "12px", color: "#64748B" }}>{o.shipping_address || "—"}</td>
                            </tr>
                          ))}
                          {(!relatedData.salesOrders || relatedData.salesOrders.length === 0) && (
                            <tr><td colSpan={5} className="empty-state">No sales orders found for this customer.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 4: Invoices */}
              {detailSubTab === "invoices" && (
                <div className="detail-card">
                  <div className="detail-card-title">{Icon.invoice} Billing & Invoices</div>
                  {relatedLoading ? <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading invoices...</div> : (
                    <div className="tbl-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Invoice #</th>
                            <th>Date</th>
                            <th>Due Date</th>
                            <th>Status</th>
                            <th>Total Amount</th>
                            <th>Balance Due</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relatedData.invoices?.map((inv, i) => (
                            <tr key={inv.id || i}>
                              <td className="mono" style={{ fontWeight: 700 }}>{inv.invoice_number || inv.invoiceNumber || "INV-" + inv.id}</td>
                              <td className="mono">{inv.invoice_date || inv.invoiceDate || "—"}</td>
                              <td className="mono">{inv.due_date || inv.dueDate || "—"}</td>
                              <td><span className="badge badge-blue">{inv.status || "Issued"}</span></td>
                              <td className="mono" style={{ fontWeight: 700 }}>INR {Number(inv.total_amount || inv.amount || 0).toLocaleString()}</td>
                              <td className="mono" style={{ color: "#DC2626", fontWeight: 700 }}>INR {Number(inv.balance_due || 0).toLocaleString()}</td>
                            </tr>
                          ))}
                          {(!relatedData.invoices || relatedData.invoices.length === 0) && (
                            <tr><td colSpan={6} className="empty-state">No invoices recorded for this customer.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 5: Payments */}
              {detailSubTab === "payments" && (
                <div className="detail-card">
                  <div className="detail-card-title">{Icon.dollar} Payment Receipts</div>
                  {relatedLoading ? <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading payments...</div> : (
                    <div className="tbl-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Payment #</th>
                            <th>Date</th>
                            <th>Mode</th>
                            <th>Reference</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relatedData.payments?.map((p, i) => (
                            <tr key={p.id || i}>
                              <td className="mono" style={{ fontWeight: 700 }}>{p.payment_number || "PAY-" + p.id}</td>
                              <td className="mono">{p.payment_date || "—"}</td>
                              <td><span className="badge badge-slate">{p.payment_mode || "Bank Transfer"}</span></td>
                              <td className="mono">{p.reference_number || "—"}</td>
                              <td className="mono" style={{ color: "#059669", fontWeight: 700 }}>INR {Number(p.amount || 0).toLocaleString()}</td>
                              <td><span className="badge badge-green">{p.status || "Success"}</span></td>
                            </tr>
                          ))}
                          {(!relatedData.payments || relatedData.payments.length === 0) && (
                            <tr><td colSpan={6} className="empty-state">No payments received yet.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 6: Activities */}
              {detailSubTab === "activities" && (
                <div className="detail-card">
                  <div className="detail-card-title">{Icon.activity} Communication & Activity Log</div>
                  {relatedLoading ? <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading activities...</div> : (
                    <div className="tbl-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Title / Subject</th>
                            <th>Contact</th>
                            <th>Status / Priority</th>
                            <th>Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relatedData.activities?.map((a, i) => (
                            <tr key={a.id || i}>
                              <td>
                                <span className={`badge ${a.activity_type === "Call" ? "badge-green" : a.activity_type === "Meeting" ? "badge-amber" : "badge-purple"}`}>
                                  {a.activity_type}
                                </span>
                              </td>
                              <td style={{ fontWeight: 600 }}>{a.title || a.contact_name || a.contact || "Activity"}</td>
                              <td>{a.contact || a.phone || "—"}</td>
                              <td><span className="badge badge-blue">{a.status || a.priority || "Completed"}</span></td>
                              <td style={{ fontSize: "12px", color: "#64748B" }}>{a.notes || "—"}</td>
                            </tr>
                          ))}
                          {(!relatedData.activities || relatedData.activities.length === 0) && (
                            <tr><td colSpan={5} className="empty-state">No recent activities or logs found.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab: Allocation Rules */}
              {detailSubTab === "allocation_rules" && (
                <div className="detail-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <div>
                      <div className="detail-card-title">{Icon.deal} Work Order Allocation Rules for this Customer</div>
                      <div style={{ fontSize: "12.5px", color: "#64748B", marginTop: "2px" }}>
                        Auto-dispatch rules governing service tickets raised by {selectedCustomer.customerName}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => { setRuleSearch(""); setAttachRuleModalOpen(true); }}
                      style={{ fontSize: "12.5px", padding: "8px 16px" }}
                    >
                      {Icon.plus} Attach Allocation Rule
                    </button>
                  </div>

                  {customerRules.length === 0 ? (
                    <div style={{ border: "1px dashed #CBD5E1", borderRadius: "10px", padding: "36px 20px", textAlign: "center", background: "#F8FAFC" }}>
                      <div style={{ fontSize: "28px", marginBottom: "6px" }}>🧭</div>
                      <div style={{ fontSize: "14px", fontWeight: "700", color: "#334155" }}>No Allocation Rules Attached</div>
                      <div style={{ fontSize: "12.5px", color: "#64748B", marginTop: "4px" }}>
                        Attach existing rules from the Allocation Rule Master to route field service jobs for this account.
                      </div>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Rule Code & Name</th>
                            <th>Priority</th>
                            <th>Target Group</th>
                            <th>Conditions</th>
                            <th>Strategy</th>
                            <th>Fallback</th>
                            <th>Status</th>
                            <th style={{ textAlign: "center" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customerRules.map(r => (
                            <tr key={r.id}>
                              <td>
                                <div className="mono" style={{ color: "#1652CC", fontWeight: 700 }}>{r.ruleCode}</div>
                                <div style={{ fontWeight: 600, color: "#0F172A", fontSize: "13px" }}>{r.ruleName}</div>
                              </td>
                              <td>
                                <span style={{
                                  fontSize: "11px", fontWeight: 800, padding: "2px 8px", borderRadius: "10px",
                                  background: r.priority <= 10 ? "#FEF2F2" : "#F1F5F9",
                                  color: r.priority <= 10 ? "#DC2626" : "#475569"
                                }}>
                                  P-{r.priority}
                                </span>
                              </td>
                              <td><div style={{ fontWeight: 700, color: "#1D4ED8" }}>👥 {r.groupName || "Assigned Group"}</div></td>
                              <td>
                                <div style={{ fontSize: "12px", color: "#475569" }}>
                                  <div>Cat: <b>{r.serviceCategory || "All"}</b></div>
                                  <div>Territory: <b>{r.territory || "All"}</b></div>
                                </div>
                              </td>
                              <td><span className="badge badge-slate">{r.allocationStrategy || "LOWEST_WORKLOAD"}</span></td>
                              <td><span style={{ fontSize: "12px", color: "#64748B" }}>{r.fallbackStrategy || "UNALLOCATED_QUEUE"}</span></td>
                              <td>
                                <span className={`badge ${r.status === "ACTIVE" ? "badge-green" : "badge-red"}`}>{r.status || "ACTIVE"}</span>
                              </td>
                              <td style={{ textAlign: "center" }}>
                                <div style={{ display: "inline-flex", gap: "6px" }}>
                                  <button
                                    type="button"
                                    onClick={() => setViewingRule(r)}
                                    className="btn-outline-sm"
                                    style={{ fontSize: "11.5px", padding: "3px 8px" }}
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDetachRuleFromCustomer(r.id)}
                                    style={{
                                      background: "#FEF2F2", border: "1px solid #FECACA",
                                      borderRadius: "6px", padding: "3px 8px", fontSize: "11.5px",
                                      color: "#DC2626", cursor: "pointer", fontWeight: 700
                                    }}
                                  >
                                    Detach
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 7: Notes */}
              {detailSubTab === "notes" && (
                <div className="detail-card">
                  <div className="detail-card-title">{Icon.edit} Customer Notes & Description</div>
                  <div style={{ background: "#F8FAFC", padding: "16px", borderRadius: "10px", border: "1px solid #E2E8F0", whiteSpace: "pre-wrap", fontSize: "13.5px", lineHeight: "1.6", color: "#334155" }}>
                    {selectedCustomer.notes || "No notes added for this customer yet."}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Modal: Attach Allocation Rule to Customer ── */}
      {attachRuleModalOpen && (
        <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && setAttachRuleModalOpen(false)}>
          <div style={{
            background: "#fff", width: "100%", maxWidth: 640, maxHeight: "88vh",
            borderRadius: 14, overflow: "hidden", display: "flex", flexDirection: "column",
            boxShadow: "0 25px 50px rgba(0,0,0,0.3)"
          }}>
            <div style={{
              background: "#1652CC", color: "#fff", padding: "16px 20px",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Attach Allocation Rule</div>
                <div style={{ fontSize: 12, opacity: 0.9 }}>Attach to customer {selectedCustomer?.customerName}</div>
              </div>
              <button onClick={() => setAttachRuleModalOpen(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>✕</button>
            </div>

            <div style={{ padding: "14px 20px", borderBottom: "1px solid #E2E8F0" }}>
              <input
                type="text"
                placeholder="Search rule code, name, category, territory…"
                value={ruleSearch}
                onChange={e => setRuleSearch(e.target.value)}
                style={{ width: "100%", padding: "9px 12px", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, boxSizing: "border-box" }}
              />
            </div>

            <div style={{ padding: 16, overflowY: "auto", flex: 1 }}>
              {masterRules.length === 0 ? (
                <div style={{ textAlign: "center", padding: 30, color: "#64748B" }}>No master allocation rules found.</div>
              ) : (
                masterRules
                  .filter(r => {
                    const q = ruleSearch.toLowerCase();
                    return (r.ruleCode || "").toLowerCase().includes(q) ||
                      (r.ruleName || "").toLowerCase().includes(q) ||
                      (r.serviceCategory || "").toLowerCase().includes(q) ||
                      (r.territory || "").toLowerCase().includes(q);
                  })
                  .map(rule => {
                    const isAttached = customerRules.some(cr => cr.id === rule.id);
                    return (
                      <div
                        key={rule.id}
                        style={{
                          border: isAttached ? "1.5px solid #BFDBFE" : "1px solid #E2E8F0",
                          background: isAttached ? "#EFF6FF" : "#fff",
                          borderRadius: 10, padding: 12, marginBottom: 10, display: "flex",
                          justifyContent: "space-between", alignItems: "center"
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span className="mono" style={{ color: "#1652CC", fontWeight: 700, fontSize: 13 }}>{rule.ruleCode}</span>
                            <span style={{ fontWeight: 700, color: "#0F172A", fontSize: 13.5 }}>{rule.ruleName}</span>
                            <span className="badge badge-slate" style={{ fontSize: 11 }}>P-{rule.priority}</span>
                          </div>
                          <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>
                            Group: <b>{rule.groupName}</b> • Category: <b>{rule.serviceCategory || "All"}</b> • Strategy: <b>{rule.allocationStrategy}</b>
                          </div>
                        </div>

                        <div>
                          {isAttached ? (
                            <span style={{ fontSize: 12, fontWeight: 700, color: "#1652CC", background: "#DBEAFE", padding: "4px 10px", borderRadius: 6 }}>
                              ✓ Attached
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAttachRuleToCustomer(rule)}
                              className="btn-primary"
                              style={{ fontSize: 12, padding: "6px 14px" }}
                            >
                              Attach
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            <div style={{ borderTop: "1px solid #E2E8F0", padding: "12px 20px", textAlign: "right" }}>
              <button type="button" className="btn-outline" onClick={() => setAttachRuleModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: View Rule Details ── */}
      {viewingRule && (
        <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && setViewingRule(null)}>
          <div style={{
            background: "#fff", width: "100%", maxWidth: 520, borderRadius: 14,
            overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.3)"
          }}>
            <div style={{ background: "#1652CC", color: "#fff", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>Allocation Rule Details</div>
              <button onClick={() => setViewingRule(null)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>✕</button>
            </div>

            <div style={{ padding: 20 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 13, marginBottom: 16 }}>
                <div><b>Rule Code:</b> <span className="mono" style={{ color: "#1652CC", fontWeight: 700 }}>{viewingRule.ruleCode}</span></div>
                <div><b>Priority:</b> <span>P-{viewingRule.priority}</span></div>
                <div><b>Target Group:</b> <span style={{ fontWeight: 700, color: "#1D4ED8" }}>{viewingRule.groupName}</span></div>
                <div><b>Status:</b> <span>{viewingRule.status}</span></div>
                <div><b>Category:</b> <span>{viewingRule.serviceCategory || "All Categories"}</span></div>
                <div><b>Territory:</b> <span>{viewingRule.territory || "All Territories"}</span></div>
                <div><b>Strategy:</b> <span>{viewingRule.allocationStrategy}</span></div>
                <div><b>Fallback:</b> <span>{viewingRule.fallbackStrategy}</span></div>
              </div>

              {viewingRule.description && (
                <div style={{ background: "#F8FAFC", padding: 12, borderRadius: 8, fontSize: 12.5, color: "#475569", marginBottom: 16 }}>
                  <b>Description:</b> {viewingRule.description}
                </div>
              )}

              <div style={{ textAlign: "right" }}>
                <button type="button" className="btn-primary" onClick={() => setViewingRule(null)}>Done</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Dialog ────────────────────────────────────── */}
      {deleteConfirm && (
        <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="del-modal-box">
            <div className="del-modal-top">
              <div className="del-modal-icon">⚠️</div>
              <div className="del-modal-title">Delete Customer</div>
              <div className="del-modal-msg">
                Are you sure you want to delete <strong>{deleteConfirm.customerName}</strong> ({deleteConfirm.customerId})? This action cannot be undone.
              </div>
            </div>
            <div className="del-modal-footer">
              <button className="btn-outline" onClick={() => setDeleteConfirm(null)} disabled={deleting}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteConfirm)} disabled={deleting} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {deleting && <span className="cust-btn-spinner" />}
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add / Edit Customer Site Modal ─────────────────────────────────── */}
      {siteModalOpen && (
        <div className="del-modal-overlay" style={{ padding: "40px 16px", zIndex: 99999 }}>
          <div style={{ background: "#ffffff", borderRadius: "18px", width: "100%", maxWidth: "680px", maxHeight: "calc(100vh - 90px)", display: "flex", flexDirection: "column", boxShadow: "0 25px 60px -15px rgba(0,0,0,0.35)", overflow: "hidden" }}>
            <div style={{ padding: "16px 24px", borderBottom: "1px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(135deg, #0F766E 0%, #115E59 100%)", color: "#ffffff", flexShrink: 0 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#ffffff" }}>
                  {editingSite ? "Edit Customer Site" : "Add New Customer Site"}
                </h3>
                <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", color: "rgba(255,255,255,0.85)" }}>
                  Linked to {selectedCustomer?.customerName} ({selectedCustomer?.customerId})
                </p>
              </div>
              <button onClick={() => setSiteModalOpen(false)} style={{ background: "rgba(255,255,255,0.15)", border: "none", fontSize: "18px", cursor: "pointer", color: "#ffffff", width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
            </div>

            <div style={{ padding: "20px 24px", overflowY: "auto", flex: 1 }}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Site Code</label>
                  <input className="form-input mono" placeholder="Auto Generated" value={siteForm.siteCode || "Auto-generated upon save"} disabled />
                </div>
                <div className="form-group">
                  <label className="form-label">Site Name <span className="req">*</span></label>
                  <input className="form-input" placeholder="e.g. Mumbai Corporate Office / Warehouse Bay 1" value={siteForm.siteName} onChange={e => setSiteForm({ ...siteForm, siteName: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Site Type</label>
                  <select className="form-select" value={siteForm.siteType} onChange={e => setSiteForm({ ...siteForm, siteType: e.target.value })}>
                    <option value="HEAD_OFFICE">Head Office</option>
                    <option value="BRANCH">Branch Office</option>
                    <option value="WAREHOUSE">Warehouse</option>
                    <option value="FACTORY">Factory / Plant</option>
                    <option value="DISTRIBUTION_CENTER">Distribution Center</option>
                    <option value="RETAIL_STORE">Retail Store</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={siteForm.status} onChange={e => setSiteForm({ ...siteForm, status: e.target.value })}>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>

              {/* Bill To / Ship To Flags */}
              <div style={{ background: "#F0FDFA", border: "1px solid #CCFBF1", borderRadius: "10px", padding: "14px 18px", marginBottom: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#0F766E", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" }}>
                  📍 Site Usage Configuration
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 600, color: "#134E4A", cursor: "pointer" }}>
                    <input type="checkbox" checked={siteForm.isBillTo} onChange={e => setSiteForm({ ...siteForm, isBillTo: e.target.checked })} style={{ width: "16px", height: "16px", accentColor: "#0F766E" }} />
                    Use as Bill To
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 600, color: "#134E4A", cursor: "pointer" }}>
                    <input type="checkbox" checked={siteForm.isShipTo} onChange={e => setSiteForm({ ...siteForm, isShipTo: e.target.checked })} style={{ width: "16px", height: "16px", accentColor: "#0F766E" }} />
                    Use as Ship To
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 600, color: "#134E4A", cursor: "pointer" }}>
                    <input type="checkbox" checked={siteForm.isDefault} onChange={e => setSiteForm({ ...siteForm, isDefault: e.target.checked })} style={{ width: "16px", height: "16px", accentColor: "#0F766E" }} />
                    Default Site
                  </label>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "14px" }}>
                <label className="form-label">Address Line 1</label>
                <input className="form-input" placeholder="Street Address, Plot No., Building..." value={siteForm.addressLine1} onChange={e => setSiteForm({ ...siteForm, addressLine1: e.target.value })} />
              </div>

              <div className="form-group" style={{ marginBottom: "14px" }}>
                <label className="form-label">Address Line 2</label>
                <input className="form-input" placeholder="Area, Landmark..." value={siteForm.addressLine2} onChange={e => setSiteForm({ ...siteForm, addressLine2: e.target.value })} />
              </div>

              <div className="form-grid-4">
                <div className="form-group">
                  <label className="form-label">City <span className="req">*</span></label>
                  <input className="form-input" placeholder="City" value={siteForm.city} onChange={e => setSiteForm({ ...siteForm, city: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">State <span className="req">*</span></label>
                  <input className="form-input" placeholder="State" value={siteForm.state} onChange={e => setSiteForm({ ...siteForm, state: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pincode</label>
                  <input className="form-input mono" placeholder="Pincode" value={siteForm.pincode} onChange={e => setSiteForm({ ...siteForm, pincode: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input className="form-input" placeholder="Country" value={siteForm.country} onChange={e => setSiteForm({ ...siteForm, country: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Contact Person</label>
                  <input className="form-input" placeholder="Site Manager / Contact" value={siteForm.contactPerson} onChange={e => setSiteForm({ ...siteForm, contactPerson: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input className="form-input" placeholder="Phone" value={siteForm.contactPhone} onChange={e => setSiteForm({ ...siteForm, contactPhone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Email</label>
                  <input className="form-input" type="email" placeholder="Email" value={siteForm.contactEmail} onChange={e => setSiteForm({ ...siteForm, contactEmail: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">GST Number</label>
                  <input className="form-input mono" placeholder="Site GSTIN (if state-specific)" value={siteForm.gstNumber} onChange={e => setSiteForm({ ...siteForm, gstNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Remarks</label>
                  <input className="form-input" placeholder="Site specific guidelines..." value={siteForm.remarks} onChange={e => setSiteForm({ ...siteForm, remarks: e.target.value })} />
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", borderTop: "1px solid #E2E8F0", padding: "14px 24px", background: "#F8FAFC", flexShrink: 0 }}>
              <button type="button" className="btn-outline" onClick={() => setSiteModalOpen(false)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={saveSite} disabled={siteSaving} style={{ background: "linear-gradient(135deg, #0F766E 0%, #115E59 100%)" }}>
                {siteSaving ? "Saving..." : editingSite ? "Save Changes" : "Add Site"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Site Confirmation Dialog ────────────────────────────────── */}
      {deleteSiteConfirm && (
        <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteSiteConfirm(null)} style={{ zIndex: 99999 }}>
          <div className="del-modal-box">
            <div className="del-modal-top">
              <div className="del-modal-icon">⚠️</div>
              <div className="del-modal-title">Delete Customer Site</div>
              <div className="del-modal-msg">
                Are you sure you want to delete site <strong>{deleteSiteConfirm.siteName}</strong> ({deleteSiteConfirm.siteCode})? This action cannot be undone.
              </div>
            </div>
            <div className="del-modal-footer">
              <button className="btn-outline" onClick={() => setDeleteSiteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDeleteSite(deleteSiteConfirm)}>Yes, Delete Site</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Quick Credit Limit & Risk Policy Modal ── */}
      {creditLimitModal.open && creditLimitModal.customer && (
        <div className="del-modal-overlay" onClick={() => setCreditLimitModal({ open: false, customer: null, newLimit: "", riskCategory: "LOW" })} style={{ zIndex: 99999 }}>
          <div className="del-modal-box" style={{ maxWidth: "480px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)", color: "#fff", padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTopLeftRadius: "16px", borderTopRightRadius: "16px" }}>
              <div style={{ fontWeight: 800, fontSize: "16px" }}>💳 Adjust Credit Limit & Risk Policy</div>
              <button className="btn-icon-sm" onClick={() => setCreditLimitModal({ open: false, customer: null, newLimit: "", riskCategory: "LOW" })} style={{ color: "#fff" }}>✕</button>
            </div>
            <form onSubmit={handleUpdateCreditLimit} style={{ padding: "22px" }}>
              <div style={{ marginBottom: "14px", fontSize: "13px", color: "#475569" }}>
                Client: <strong>{creditLimitModal.customer.customerName}</strong> ({creditLimitModal.customer.customerId || creditLimitModal.customer.customerCode})
              </div>
              <div className="form-group" style={{ marginBottom: "16px" }}>
                <label className="form-label">Approved Credit Limit (₹) *</label>
                <input
                  type="number"
                  required
                  className="form-input mono"
                  value={creditLimitModal.newLimit}
                  onChange={(e) => setCreditLimitModal({ ...creditLimitModal, newLimit: e.target.value })}
                  placeholder="e.g. 500000"
                />
              </div>
              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label className="form-label">Risk Category *</label>
                <select
                  className="form-select"
                  value={creditLimitModal.riskCategory}
                  onChange={(e) => setCreditLimitModal({ ...creditLimitModal, riskCategory: e.target.value })}
                >
                  <option value="LOW">Low Risk (Standard Terms)</option>
                  <option value="MEDIUM">Medium Risk (Monitored Credit)</option>
                  <option value="HIGH">High Risk (Strict Advance / COD)</option>
                  <option value="CRITICAL">Critical / Speculative (Blocked)</option>
                </select>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="btn-outline" onClick={() => setCreditLimitModal({ open: false, customer: null, newLimit: "", riskCategory: "LOW" })}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ background: "#2563EB" }}>Update Limit & Risk</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Quick Credit Hold Toggle Modal ── */}
      {creditHoldModal.open && creditHoldModal.customer && (
        <div className="del-modal-overlay" onClick={() => setCreditHoldModal({ open: false, customer: null, hold: true, reason: "" })} style={{ zIndex: 99999 }}>
          <div className="del-modal-box" style={{ maxWidth: "480px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ background: creditHoldModal.hold ? "linear-gradient(135deg, #991B1B 0%, #DC2626 100%)" : "linear-gradient(135deg, #065F46 0%, #059669 100%)", color: "#fff", padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTopLeftRadius: "16px", borderTopRightRadius: "16px" }}>
              <div style={{ fontWeight: 800, fontSize: "16px" }}>{creditHoldModal.hold ? "🔒 Place Credit Hold" : "🔓 Release Credit Hold"}</div>
              <button className="btn-icon-sm" onClick={() => setCreditHoldModal({ open: false, customer: null, hold: true, reason: "" })} style={{ color: "#fff" }}>✕</button>
            </div>
            <form onSubmit={handleToggleCreditHold} style={{ padding: "22px" }}>
              <div style={{ marginBottom: "14px", fontSize: "13px", color: "#475569" }}>
                Client: <strong>{creditHoldModal.customer.customerName}</strong> ({creditHoldModal.customer.customerId || creditHoldModal.customer.customerCode})
              </div>
              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label className="form-label">{creditHoldModal.hold ? "Hold Reason *" : "Release Justification *"}</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={creditHoldModal.reason}
                  onChange={(e) => setCreditHoldModal({ ...creditHoldModal, reason: e.target.value })}
                  placeholder={creditHoldModal.hold ? "e.g. Overdue payment breach / Pending reconciliation" : "e.g. Payment cleared via NEFT"}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="btn-outline" onClick={() => setCreditHoldModal({ open: false, customer: null, hold: true, reason: "" })}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ background: creditHoldModal.hold ? "#DC2626" : "#059669" }}>
                  {creditHoldModal.hold ? "Confirm Place Hold" : "Confirm Release Hold"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Toast Message ─────────────────────────────────────────────────── */}
      {toast && (
        <div className={`toast ${toast.severity}`}>
          <span>{toast.severity === "success" ? "✅" : "⚠️"} {toast.msg}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 900, fontSize: 13, padding: "0 2px", opacity: 0.7 }}
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
