import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/api";
import { environment } from "../../config/environment";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = {
  tag: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
  plus: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  refresh: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
  x: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  star: <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  spin: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>,
  globe: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  box: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>,
  building: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="9" y1="6" x2="9.01" y2="6"/><line x1="15" y1="6" x2="15.01" y2="6"/><line x1="9" y1="10" x2="9.01" y2="10"/><line x1="15" y1="10" x2="15.01" y2="10"/><line x1="9" y1="14" x2="9.01" y2="14"/><line x1="15" y1="14" x2="15.01" y2="14"/><line x1="9" y1="18" x2="15" y2="18"/></svg>,
  bag: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>,
  filter: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
  search: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  image: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  check: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  grid: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  table: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
};

// ─── Styles matching CurrencySettings.jsx ─────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }
  .app { padding: 28px; width: 100%; }

  .header-banner {
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 14px; padding: 14px 20px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; margin-bottom: 18px;
    box-shadow: 0 1px 3px rgba(15,23,42,0.04);
  }
  .header-left { display:flex; align-items:center; gap:14px; }
  .header-icon-wrap { width:42px; height:42px; background:#EEF2FF; border-radius:11px; display:flex; align-items:center; justify-content:center; border:1px solid #E0E7FF; font-size:20px; color:#4F46E5; }
  .header-title { font-size:19px; font-weight:800; color:#0F172A; letter-spacing:-0.02em; line-height:1.2; }
  .header-sub { font-size:12.5px; color:#64748B; margin-top:2px; font-weight:500; }
  .header-actions { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }
  .btn-new { background:#5B4CE6; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 16px; border-radius:9px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; box-shadow:0 2px 8px rgba(91,76,230,0.24); }
  .btn-new:hover { background:#4338CA; transform:translateY(-1px); }
  .btn-hdr-outline { background:#FFFFFF; color:#334155; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 13px; border-radius:9px; border:1px solid #E2E8F0; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-hdr-outline:hover { background:#F8FAFC; border-color:#CBD5E1; color:#0F172A; }

  /* Product Context Strip */
  .product-context-strip { background:#EEF2FF; border:1px solid #C7D2FE; border-radius:14px; padding:14px 20px; display:flex; align-items:center; justify-content:space-between; margin-bottom:24px; }
  .product-context-left { display:flex; align-items:center; gap:12px; }
  .product-context-icon { font-size:22px; }
  .product-context-label { font-size:10px; font-weight:700; color:#4338CA; text-transform:uppercase; letter-spacing:0.07em; }
  .product-context-name { font-size:15px; font-weight:700; color:#1E293B; display:flex; align-items:center; gap:8px; margin-top:1px; }
  .product-context-code { font-family:'DM Mono',monospace; font-size:11px; font-weight:600; color:#1652CC; background:#DBEAFE; padding:2px 8px; border-radius:6px; }
  .product-context-right { display:flex; align-items:center; gap:10px; }
  .product-context-count { font-size:12.5px; font-weight:600; color:#475569; }

  .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:18px; }
  @media(max-width:960px){ .kpi-row{ grid-template-columns:repeat(2,1fr); } }
  .kpi-card { background:#FFFFFF; border:1px solid #E2E8F0; border-radius:14px; overflow:hidden; display:flex; flex-direction:column; transition:transform 0.16s, box-shadow 0.16s; box-shadow:0 1px 4px rgba(15,23,42,0.04); }
  .kpi-card:hover { transform:translateY(-2px); box-shadow:0 8px 20px rgba(15,23,42,0.07); }
  .kpi-card-top { padding:8px 16px; font-size:12px; font-weight:700; color:#fff; display:flex; align-items:center; justify-content:space-between; }
  .kpi-card.blue .kpi-card-top   { background:#2563EB; }
  .kpi-card.green .kpi-card-top  { background:#10B981; }
  .kpi-card.amber .kpi-card-top  { background:#F59E0B; }
  .kpi-card.purple .kpi-card-top { background:#6366F1; }
  .kpi-card.slate .kpi-card-top  { background:#475569; }
  .kpi-card-body { padding:14px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; }
  .kpi-label { font-size:11px; font-weight:600; color:#64748B; }
  .kpi-value { font-size:28px; font-weight:800; color:#0F172A; line-height:1.1; margin:2px 0; font-variant-numeric:tabular-nums; }
  .kpi-sub { font-size:11.5px; color:#64748B; display:flex; align-items:center; gap:4px; }
  .kpi-icon-wrap { width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; }
  .kpi-card.blue .kpi-icon-wrap   { background:#EFF6FF; border:1.5px solid #BFDBFE; color:#2563EB; }
  .kpi-card.green .kpi-icon-wrap  { background:#ECFDF5; border:1.5px solid #A7F3D0; color:#059669; }
  .kpi-card.amber .kpi-icon-wrap  { background:#FFFBEB; border:1.5px solid #FDE68A; color:#D97706; }
  .kpi-card.purple .kpi-icon-wrap { background:#EEF2FF; border:1.5px solid #C7D2FE; color:#4F46E5; }

  .ff-menu-wrap { position:relative; display:inline-flex; }
  .ff-menu-trigger { width:30px; height:30px; border-radius:8px; border:1px solid #E2E8F0; background:#fff; color:#475569; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.14s; }
  .ff-menu-trigger:hover, .ff-menu-trigger.open { background:#EEF2FF; border-color:#C7D2FE; color:#4F46E5; }
  .ff-menu-popover { position:absolute; right:0; top:calc(100% + 6px); width:180px; background:#fff; border:1px solid #E2E8F0; border-radius:12px; box-shadow:0 12px 32px rgba(15,23,42,0.14); padding:6px; z-index:120; }
  .ff-menu-item { width:100%; display:flex; align-items:center; gap:8px; padding:8px 10px; border-radius:8px; border:none; background:none; font-family:inherit; font-size:12.5px; font-weight:600; color:#334155; cursor:pointer; text-align:left; }
  .ff-menu-item:hover { background:#F5F3FF; color:#4F46E5; }
  .ff-menu-item.danger { color:#DC2626; }
  .ff-menu-item.danger:hover { background:#FEF2F2; color:#B91C1C; }
  .ff-menu-div { height:1px; background:#F1F5F9; margin:4px 6px; }

  .main-card { background:#fff; border-radius:14px; border:1px solid #E2E8F0; box-shadow:0 1px 4px rgba(15,23,42,0.04); overflow:visible; }

  .tab-bar { display:flex; border-bottom:1px solid #E8EDF5; padding:0 4px; background:#FAFBFD; flex-wrap:wrap; }
  .tab-btn { padding:14px 20px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#64748B; background:none; border:none; border-bottom:2px solid transparent; cursor:pointer; white-space:nowrap; display:flex; align-items:center; gap:7px; transition:all 0.15s; margin-bottom:-1px; }
  .tab-btn:hover { color:#1652CC; }
  .tab-btn.active { color:#1652CC; border-bottom-color:#1652CC; }
  .tab-badge { background:#EEF2FF; color:#1652CC; font-size:10px; font-weight:700; padding:2px 6px; border-radius:20px; }
  .tab-btn.active .tab-badge { background:#1652CC; color:#fff; }

  .section-hdr { display:flex; justify-content:space-between; align-items:center; padding:16px 20px; border-bottom:1px solid #F1F5F9; flex-wrap:wrap; gap:12px; }
  .section-hdr-title { font-size:14px; font-weight:700; color:#0F172A; display:flex; align-items:center; gap:8px; }

  .search-wrap { position:relative; display:flex; align-items:center; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:8px 12px 8px 34px; outline:none; transition:all 0.15s; width:260px; }
  .search-input:focus { background:#fff; border-color:#1652CC; box-shadow:0 0 0 3px rgba(22,82,204,0.10); width:300px; }
  .search-icon { position:absolute; left:11px; color:#94A3B8; display:flex; pointer-events:none; }

  .btn-primary { background:#1652CC; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { background:#1140A6; transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:7px 14px; border-radius:8px; border:1px solid #CBD5E1; cursor:pointer; transition:all 0.15s; display:flex; align-items:center; gap:5px; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; color:#0F172A; }
  .btn-icon { background:none; border:1px solid #E2E8F0; color:#64748B; border-radius:8px; padding:6px 8px; cursor:pointer; display:flex; align-items:center; transition:all 0.15s; }
  .btn-icon:hover { background:#F1F5F9; color:#0F172A; }
  .btn-icon-sm { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:6px; transition:background 0.12s; color:#64748B; }
  .btn-icon-sm:hover { background:#F1F5F9; color:#0F172A; }
  .btn-icon-sm.danger:hover { background:#FEF2F2; color:#DC2626; }

  /* View toggle */
  .view-toggle { display:inline-flex; background:#F1F5F9; border-radius:8px; padding:2px; gap:2px; flex-shrink:0; }
  .view-btn { border:none; background:transparent; padding:6px 12px; border-radius:6px; font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; color:#64748B; cursor:pointer; transition:all 0.15s; display:flex; align-items:center; gap:5px; }
  .view-btn.active { background:#fff; color:#1652CC; box-shadow:0 1px 3px rgba(0,0,0,0.1); font-weight:700; }

  /* Filter Panel */
  .filter-panel { background:#FAFBFC; border-bottom:1px solid #F1F5F9; padding:16px 20px; }
  .filter-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; }
  .filter-group { display:flex; flex-direction:column; gap:5px; }
  .filter-label { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; display:flex; align-items:center; gap:4px; }
  .filter-select, .filter-input, .filter-date-input {
    font-family:'DM Sans',sans-serif; font-size:12.5px; color:#0F172A;
    background:#fff; border:1.5px solid #E2E8F0; border-radius:8px;
    padding:8px 11px; width:100%; outline:none; transition:border 0.15s;
  }
  .filter-select:focus, .filter-input:focus, .filter-date-input:focus { border-color:#1652CC; box-shadow:0 0 0 3px rgba(22,82,204,0.08); }
  .custom-date-inputs { display:flex; align-items:center; gap:6px; margin-top:4px; }
  .date-sep { font-size:11px; font-weight:600; color:#94A3B8; }
  .active-chips-row { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin-top:12px; padding-top:10px; border-top:1px dashed #E2E8F0; }
  .chips-label { font-size:11px; font-weight:700; color:#64748B; }
  .filter-chip { display:inline-flex; align-items:center; gap:6px; background:#EEF2FF; border:1px solid #C7D2FE; color:#1652CC; font-size:11px; font-weight:600; padding:3px 9px; border-radius:20px; }
  .filter-chip button { background:none; border:none; color:#1652CC; font-size:13px; font-weight:800; cursor:pointer; line-height:1; padding:0 2px; }
  .filter-chip button:hover { color:#DC2626; }

  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 16px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 16px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FAFBFF; }
  .mono { font-family:'DM Mono',monospace; font-size:12px; }

  .tbl-thumb { width:38px; height:38px; border-radius:8px; background:#F1F5F9; display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; border:1px solid #E2E8F0; }
  .tbl-thumb img { width:100%; height:100%; object-fit:cover; }
  .tbl-thumb .ph { font-size:16px; color:#CBD5E1; }
  .tbl-name-cell { display:flex; align-items:center; gap:12px; }

  .badge { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .badge-blue   { background:#EEF2FF; color:#1652CC; border:1px solid #C7D2FE; }
  .badge-green  { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .badge-amber  { background:#FFFBEB; color:#D97706; border:1px solid #FDE68A; }
  .badge-red    { background:#FEF2F2; color:#DC2626; border:1px solid #FECACA; }
  .badge-slate  { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .badge-purple { background:#F5F3FF; color:#7C3AED; border:1px solid #DDD6FE; }
  .badge-cyan   { background:#ECFEFF; color:#0891B2; border:1px solid #A5F3FC; }

  /* Grid view */
  .sku-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:16px; padding:20px; }
  .sku-tile { background:#fff; border-radius:14px; overflow:hidden; border:1px solid #E2E8F0; box-shadow:0 1px 3px rgba(0,0,0,.04); transition:all .15s; }
  .sku-tile:hover { transform:translateY(-2px); box-shadow:0 8px 22px rgba(0,0,0,.08); border-color:#CBD5E1; }
  .sku-tile-img { width:100%; height:140px; background:#F8FAFC; display:flex; align-items:center; justify-content:center; overflow:hidden; position:relative; border-bottom:1px solid #F1F5F9; }
  .sku-tile-img img { width:100%; height:100%; object-fit:cover; }
  .sku-tile-img .ph { font-size:36px; color:#CBD5E1; }
  .sku-tile-body { padding:14px; }
  .sku-tile-name { font-size:14px; font-weight:700; color:#0F172A; margin-bottom:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .sku-tile-code { font-size:11.5px; color:#64748B; font-family:'DM Mono',monospace; margin-bottom:8px; }
  .sku-tile-foot { display:flex; align-items:center; justify-content:space-between; margin-top:8px; padding-top:8px; border-top:1px solid #F1F5F9; }

  .empty-state { text-align:center; padding:48px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:36px; margin-bottom:10px; }

  .loading-state { display:flex; align-items:center; justify-content:center; gap:8px; padding:48px 20px; color:#94A3B8; font-size:13px; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .spin { animation:spin 0.8s linear infinite; display:inline-flex; }

  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .form-input, .form-select, .form-textarea {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A;
    background:#fff; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:10px 13px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#1652CC; box-shadow:0 0 0 3px rgba(22,82,204,0.10); }
  .form-input:disabled, .form-select:disabled, .form-textarea:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .form-textarea { resize:vertical; min-height:76px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-full { margin-bottom:14px; }

  /* Segment toggle */
  .seg-toggle { display:inline-flex; background:#F1F5F9; border-radius:10px; padding:3px; gap:3px; margin-bottom:18px; width:100%; }
  .seg-btn { flex:1; border:none; background:transparent; padding:9px 16px; border-radius:8px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; color:#64748B; cursor:pointer; transition:all 0.15s; display:flex; align-items:center; justify-content:center; gap:6px; }
  .seg-btn.active.b2b { background:#1652CC; color:#fff; box-shadow:0 2px 8px rgba(22,82,204,0.25); }
  .seg-btn.active.retail { background:#059669; color:#fff; box-shadow:0 2px 8px rgba(5,150,105,0.25); }
  .seg-btn:not(.active):hover { color:#334155; }

  /* Image upload box */
  .img-upload-box { display:flex; align-items:center; gap:16px; background:#F8FAFC; border-radius:12px; border:1.5px dashed #CBD5E1; padding:14px 16px; margin-bottom:16px; }
  .img-upload-preview { width:72px; height:72px; border-radius:10px; background:#fff; border:1.5px solid #E2E8F0; display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; }
  .img-upload-preview img { width:100%; height:100%; object-fit:cover; }
  .img-upload-preview .ph { font-size:24px; color:#CBD5E1; }
  .img-upload-actions { display:flex; flex-direction:column; gap:4px; }
  .img-upload-actions .hint { font-size:11px; color:#94A3B8; }

  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.45); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:75px 20px 25px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:620px; max-height:calc(85vh - 40px); overflow-y:auto; box-shadow:0 24px 60px rgba(0,0,0,0.18); animation:modalIn 0.18s ease; margin-top:15px; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-header { padding:20px 24px 16px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fff; z-index:10; }
  .modal-header-left { display:flex; align-items:center; gap:12px; }
  .modal-icon { width:40px; height:40px; background:linear-gradient(135deg,#1652CC,#1B72F0); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; color:#fff; }
  .modal-title { font-size:15px; font-weight:700; color:#0F172A; }
  .modal-sub { font-size:12px; color:#64748B; margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:#94A3B8; display:flex; padding:4px; border-radius:6px; transition:all 0.12s; }
  .modal-close:hover { background:#F1F5F9; color:#0F172A; }
  .modal-body { padding:20px 24px; }
  .modal-footer { padding:14px 24px; border-top:1px solid #F1F5F9; display:flex; justify-content:flex-end; gap:10px; background:#FAFBFC; sticky:bottom; bottom:0; }
  .section-divider { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em; margin:16px 0 12px; display:flex; align-items:center; gap:8px; }
  .section-divider::after { content:''; flex:1; height:1px; background:#F1F5F9; }
  .section-divider:first-of-type { margin-top:0; }

  .toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.14); animation:toastIn 0.22s ease; }
  @keyframes toastIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .toast.success { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; }
  .toast.error   { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }

  .actions-cell { display:flex; gap:4px; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  @media (max-width:900px) { .kpi-row{grid-template-columns:1fr 1fr} .filter-grid{grid-template-columns:1fr 1fr} }
  @media (max-width:600px) { .kpi-row{grid-template-columns:1fr} .filter-grid{grid-template-columns:1fr} .form-grid-2{grid-template-columns:1fr} }

  /* Delete Confirm Modal */
  .del-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1200; backdrop-filter:blur(4px); padding:20px; }
  .del-modal-box { background:#fff; border-radius:16px; width:100%; max-width:400px; box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; }
  .del-modal-top { padding:24px 24px 16px; display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center; }
  .del-modal-icon { width:52px; height:52px; border-radius:50%; background:#FEF2F2; display:flex; align-items:center; justify-content:center; }
  .del-modal-icon svg { color:#DC2626; }
  .del-modal-title { font-size:16px; font-weight:700; color:#0F172A; }
  .del-modal-msg { font-size:13px; color:#64748B; line-height:1.55; }
  .del-modal-footer { padding:14px 24px 20px; display:flex; justify-content:center; gap:10px; }
  .btn-danger { background:#DC2626; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 20px; border-radius:8px; border:none; cursor:pointer; transition:all 0.15s; }
  .btn-danger:hover { background:#B91C1C; transform:translateY(-1px); }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Badge({ children, color = "slate" }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}

function LoadingState() {
  return (
    <div className="loading-state">
      <span className="spin">{Icon.spin}</span> Loading SKUs...
    </div>
  );
}

function Toast({ msg, severity, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className={`toast ${severity}`}>{msg}</div>;
}

function useNotify() {
  const [toast, setToast] = useState(null);
  const notify = (msg, severity = "success") => setToast({ msg, severity });
  const close = () => setToast(null);
  return { toast, notify, close };
}

function KPICard({ color = "blue", icon, label, value, sub }) {
  return (
    <div className={`kpi-card ${color}`}>
      <div className="kpi-card-top">
        <span>{label}</span>
      </div>
      <div className="kpi-card-body">
        <div>
          <div className="kpi-value">{value}</div>
          <div className="kpi-sub">{sub}</div>
        </div>
        <div className="kpi-icon-wrap">{icon}</div>
      </div>
    </div>
  );
}

const emptyForm = {
  productId: "",
  itemCode: "", itemName: "", itemDescription: "",
  skuName: "", skuCode: "", skuDescription: "",
  skuType: "B2B",
};

const datePresetLabels = {
  ALL: "All Dates",
  TODAY: "Today",
  YESTERDAY: "Yesterday",
  LAST_7: "Last 7 Days",
  LAST_30: "Last 30 Days",
  THIS_MONTH: "This Month",
  CUSTOM: "Custom Range",
};

function resolveImg(path) {
  if (!path) return null;
  return path.startsWith("data:") ? path : `${environment.backendUrl}${path}`;
}

// ─── Field group ─────────────────────────────────────────────────────────────
function FG({ label, req, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span style={{ color: "#DC2626", marginLeft: 3 }}>*</span>}</label>
      {children}
    </div>
  );
}

// ─── Delete Confirmation Modal ───────────────────────────────────────────────
function DeleteConfirmModal({ open, title, msg, onConfirm, onClose, deleting }) {
  if (!open) return null;
  return (
    <div className="del-modal-overlay" onClick={onClose}>
      <div className="del-modal-box" onClick={e => e.stopPropagation()}>
        <div className="del-modal-top">
          <div className="del-modal-icon">{Icon.trash}</div>
          <div className="del-modal-title">{title}</div>
          <div className="del-modal-msg">{msg}</div>
        </div>
        <div className="del-modal-footer">
          <button className="btn-outline" onClick={onClose} disabled={deleting}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete SKU"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN SKU MASTER COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function SkuMaster({ embedded = false, products: externalProducts }) {
  const location = useLocation();
  const navigate = useNavigate();
  const incomingProduct = location.state || null;

  const { toast, notify, close: closeToast } = useNotify();

  const [records, setRecords] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  
  const [search, setSearch] = useState("");
  const [view, setView] = useState("table"); // "table" | "grid"
  const [tab, setTab] = useState(0); // 0: All, 1: B2B, 2: Retail

  const [productFilter, setProductFilter] = useState(
    incomingProduct?.productId ? incomingProduct : null
  );

  // Filters state
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [datePreset, setDatePreset] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedItem, setSelectedItem] = useState("ALL");
  const [selectedSkuType, setSelectedSkuType] = useState("ALL");
  const [skuFilterText, setSkuFilterText] = useState("");

  // Create/Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [skuType, setSkuType] = useState("B2B"); // "B2B" | "RETAIL"
  const [form, setForm] = useState(emptyForm);

  // Delete modal
  const [deleteRow, setDeleteRow] = useState(null);
  const [whoRecord, setWhoRecord] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    if (!openMenuId) return;
    const onDocClick = () => setOpenMenuId(null);
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [openMenuId]);

  const renderSkuActionMenu = (r) => {
    const key = r.id ?? r.skuCode;
    const isOpen = openMenuId === key;
    return (
      <div className="ff-menu-wrap" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={`ff-menu-trigger ${isOpen ? "open" : ""}`}
          onClick={() => setOpenMenuId(isOpen ? null : key)}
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
            <button type="button" className="ff-menu-item" onClick={() => { setOpenMenuId(null); openEdit(r); }}>
              {Icon.edit} Edit SKU
            </button>
            <button type="button" className="ff-menu-item" onClick={() => { setOpenMenuId(null); setWhoRecord(r); }}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              Audit Info (Who)
            </button>
            <div className="ff-menu-div" />
            <button type="button" className="ff-menu-item danger" onClick={() => { setOpenMenuId(null); askDelete(r); }}>
              {Icon.trash} Move to trash
            </button>
          </div>
        )}
      </div>
    );
  };

  // Image upload
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imgUploading, setImgUploading] = useState(false);
  const fileInputRef = useRef(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/sku-master");
      const data = Array.isArray(res.data) ? res.data : res.data?.content || res.data?.data || [];
      setRecords(data);
    } catch {
      setRecords([]);
      notify("Failed to load SKUs", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (Array.isArray(externalProducts) && externalProducts.length > 0) {
      setProducts(externalProducts);
    }
  }, [externalProducts]);

  useEffect(() => {
    load();
    api.get("/Product")
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.content || res.data?.data || [];
        setProducts(list);
      })
      .catch(() => {});
  }, [load]);

  useEffect(() => {
    if (!incomingProduct?.productId || loading) return;

    setEditingRow(null);
    setForm({
      ...emptyForm,
      productId: incomingProduct.productId,
      itemCode: incomingProduct.productCode || "",
      itemName: incomingProduct.productName || "",
    });
    setSkuType("B2B");
    setImageFile(null);
    setImagePreview(null);
    setModalOpen(true);
    navigate(location.pathname, { replace: true, state: null });
  }, [loading, incomingProduct, location.pathname, navigate]);

  const openCreate = () => {
    setEditingRow(null);
    setForm(emptyForm);
    setSkuType("B2B");
    setImageFile(null);
    setImagePreview(null);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingRow(row);
    setForm({ ...row });
    setSkuType((row.skuType || "B2B").toUpperCase());
    setImageFile(null);
    setImagePreview(resolveImg(row.skuImage));
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRow(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview(null);
  };

  const askDelete = (row) => {
    setDeleteRow(row);
  };

  const confirmDelete = async () => {
    if (!deleteRow) return;
    setDeleting(true);
    try {
      await api.delete(`/sku-master/${deleteRow.id}`);
      notify("SKU deleted successfully");
      setDeleteRow(null);
      load();
    } catch {
      notify("Error deleting SKU", "error");
    } finally {
      setDeleting(false);
    }
  };

  const onImgSelect = e => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      notify("Image must be under 5MB", "error");
      return;
    }
    setImageFile(f);
    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target.result);
    reader.readAsDataURL(f);
  };

  const uploadImg = async (id) => {
    if (!imageFile) return;
    setImgUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", imageFile);
      await api.post(`/sku-master/${id}/image`, fd, { headers: { "Content-Type": "multipart/form-data" } });
    } catch {
      // non-blocking
    } finally {
      setImgUploading(false);
    }
  };

  const save = async () => {
    if (!form.skuName?.trim() || !form.skuCode?.trim()) {
      notify("SKU Name and SKU Code are required", "error");
      return;
    }
    setSaving(true);
    try {
      let id = editingRow?.id;
      if (editingRow) {
        await api.put(`/sku-master/${editingRow.id}`, { ...form, skuType });
        notify("SKU updated successfully");
      } else {
        const res = await api.post("/sku-master", { ...form, skuType });
        id = res.data?.id;
        notify("SKU created successfully");
      }
      if (imageFile && id) await uploadImg(id);
      closeModal();
      load();
    } catch {
      notify("Error saving SKU", "error");
    } finally {
      setSaving(false);
    }
  };

  // Unique items for Item filter dropdown
  const uniqueItems = useMemo(() => {
    const map = new Map();
    records.forEach(r => {
      const val = r.itemCode || r.itemName;
      if (val && !map.has(val)) {
        map.set(val, {
          value: val,
          label: r.itemName ? `${r.itemName}${r.itemCode ? ` (${r.itemCode})` : ''}` : r.itemCode
        });
      }
    });
    return Array.from(map.values());
  }, [records]);

  // Date evaluator
  const isDateInRange = (recordDateStr) => {
    if (datePreset === "ALL") return true;
    if (!recordDateStr) return false;
    
    const recDate = new Date(recordDateStr);
    if (isNaN(recDate.getTime())) return false;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (datePreset === "TODAY") {
      return recDate >= startOfToday && recDate <= endOfToday;
    }
    if (datePreset === "YESTERDAY") {
      const startOfYesterday = new Date(startOfToday);
      startOfYesterday.setDate(startOfYesterday.getDate() - 1);
      const endOfYesterday = new Date(endOfToday);
      endOfYesterday.setDate(endOfYesterday.getDate() - 1);
      return recDate >= startOfYesterday && recDate <= endOfYesterday;
    }
    if (datePreset === "LAST_7") {
      const start7 = new Date(startOfToday);
      start7.setDate(start7.getDate() - 6);
      return recDate >= start7 && recDate <= endOfToday;
    }
    if (datePreset === "LAST_30") {
      const start30 = new Date(startOfToday);
      start30.setDate(start30.getDate() - 29);
      return recDate >= start30 && recDate <= endOfToday;
    }
    if (datePreset === "THIS_MONTH") {
      const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return recDate >= startMonth && recDate <= endOfToday;
    }
    if (datePreset === "CUSTOM") {
      let valid = true;
      if (startDate) {
        const s = new Date(startDate + "T00:00:00");
        if (!isNaN(s.getTime()) && recDate < s) valid = false;
      }
      if (endDate) {
        const e = new Date(endDate + "T23:59:59");
        if (!isNaN(e.getTime()) && recDate > e) valid = false;
      }
      return valid;
    }
    return true;
  };

  const handleDatePresetChange = (preset) => {
    setDatePreset(preset);
    if (preset !== "CUSTOM") {
      setStartDate("");
      setEndDate("");
    }
  };

  const activeFilterCount = (datePreset !== "ALL" ? 1 : 0)
    + (selectedItem !== "ALL" ? 1 : 0)
    + (selectedSkuType !== "ALL" ? 1 : 0)
    + (skuFilterText.trim() ? 1 : 0);

  const resetFilters = () => {
    setDatePreset("ALL");
    setStartDate("");
    setEndDate("");
    setSelectedItem("ALL");
    setSelectedSkuType("ALL");
    setSkuFilterText("");
    setSearch("");
  };

  // Filtered records
  const filtered = useMemo(() => {
    return records
      .filter(r => !productFilter || String(r.productId || "") === String(productFilter.productId))
      .filter(r => {
        // Tab filter (0: All, 1: B2B, 2: Retail)
        if (tab === 1 && (r.skuType || "").toUpperCase() !== "B2B") return false;
        if (tab === 2 && (r.skuType || "").toUpperCase() !== "RETAIL") return false;

        // 1. Date Filter
        const recDate = r.createdAt || r.createdDate || r.date || r.updatedAt;
        if (!isDateInRange(recDate)) return false;

        // 2. Item Filter
        if (selectedItem !== "ALL") {
          const matchCode = r.itemCode && r.itemCode.toLowerCase() === selectedItem.toLowerCase();
          const matchName = r.itemName && r.itemName.toLowerCase() === selectedItem.toLowerCase();
          if (!matchCode && !matchName) return false;
        }

        // 3. SKU Type Filter
        if (selectedSkuType !== "ALL") {
          if ((r.skuType || "").toUpperCase() !== selectedSkuType.toUpperCase()) return false;
        }

        // 4. SKU Specific Name/Code Filter
        if (skuFilterText.trim()) {
          const q = skuFilterText.toLowerCase();
          const matchName = (r.skuName || "").toLowerCase().includes(q);
          const matchCode = (r.skuCode || "").toLowerCase().includes(q);
          if (!matchName && !matchCode) return false;
        }

        // 5. Global Toolbar Search Query
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchSearch = (r.skuName || "").toLowerCase().includes(q)
            || (r.skuCode || "").toLowerCase().includes(q)
            || (r.itemName || "").toLowerCase().includes(q)
            || (r.itemCode || "").toLowerCase().includes(q);
          if (!matchSearch) return false;
        }

        return true;
      });
  }, [records, productFilter, tab, datePreset, startDate, endDate, selectedItem, selectedSkuType, skuFilterText, search]);

  const counts = useMemo(() => ({
    all: records.length,
    b2b: records.filter(r => (r.skuType || "").toUpperCase() === "B2B").length,
    retail: records.filter(r => (r.skuType || "").toUpperCase() === "RETAIL").length,
    withImg: records.filter(r => r.skuImage).length,
  }), [records]);

  const TABS = [
    { label: "All SKUs",     icon: Icon.globe,    count: counts.all },
    { label: "B2B Master",   icon: Icon.building, count: counts.b2b },
    { label: "Retail Master", icon: Icon.bag,      count: counts.retail },
  ];

  const handleSelectProduct = (selectedId) => {
    const prod = products.find((p) => String(p.id) === String(selectedId));
    if (!prod) {
      setForm((f) => ({ ...f, productId: selectedId || "" }));
      return;
    }
    setForm((f) => ({
      ...f,
      productId: prod.id,
      itemCode: prod.productCode || f.itemCode,
      itemName: prod.productName || f.itemName,
      itemDescription: prod.description || f.itemDescription,
    }));
  };

  // Item Code / Item Name / Item Description block
  const ItemBlock = (
    <>
      <div className="section-divider">Product &amp; Item Details <span></span></div>
      <div className="form-full" style={{ marginBottom: 12 }}>
        <FG label="Select Product">
          <select
            className="form-input"
            value={form.productId || ""}
            onChange={(e) => handleSelectProduct(e.target.value)}
          >
            <option value="">-- Select Product --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.productName}{p.productCode ? ` (${p.productCode})` : ""}
              </option>
            ))}
          </select>
        </FG>
      </div>
      <div className="form-grid-2">
        <FG label="Item Code" req>
          <input className="form-input" placeholder="e.g. ITM-1001" value={form.itemCode} onChange={e => set("itemCode", e.target.value)} />
        </FG>
        <FG label="Item Name" req>
          <input className="form-input" placeholder="e.g. Cotton T-Shirt" value={form.itemName} onChange={e => set("itemName", e.target.value)} />
        </FG>
      </div>
      <div className="form-full">
        <FG label="Item Description">
          <textarea className="form-textarea" placeholder="Brief item description…" value={form.itemDescription} onChange={e => set("itemDescription", e.target.value)} />
        </FG>
      </div>
    </>
  );

  // SKU Name / SKU Code / SKU Description block
  const SkuBlock = (
    <>
      <div className="section-divider">SKU Details <span></span></div>
      <div className="img-upload-box">
        <div className="img-upload-preview">
          {imagePreview ? <img src={imagePreview} alt="SKU preview" /> : <span className="ph">{Icon.image}</span>}
        </div>
        <div className="img-upload-actions">
          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={onImgSelect} />
          <button type="button" className="btn-outline" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => fileInputRef.current?.click()}>
            {imgUploading ? "Uploading…" : "Choose SKU Image"}
          </button>
          <span className="hint">JPG, PNG or WebP · Max 5MB</span>
        </div>
      </div>
      <div className="form-grid-2">
        <FG label="SKU Name" req>
          <input className="form-input" placeholder="e.g. Cotton T-Shirt - Red - M" value={form.skuName} onChange={e => set("skuName", e.target.value)} />
        </FG>
        <FG label="SKU Code" req>
          <input className="form-input" placeholder="e.g. SKU-1001-RED-M" value={form.skuCode} onChange={e => set("skuCode", e.target.value)} />
        </FG>
      </div>
      <div className="form-full">
        <FG label="SKU Description">
          <textarea className="form-textarea" placeholder="Brief SKU description…" value={form.skuDescription} onChange={e => set("skuDescription", e.target.value)} />
        </FG>
      </div>
    </>
  );

  return (
    <>
      <style>{css}</style>
      <div className="app" style={embedded ? { padding: "20px", background: "transparent", minHeight: "auto" } : undefined}>
        {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={closeToast} />}

        {/* Header Banner */}
        <div className="header-banner">
          <div className="header-left">
            <div className="header-icon-wrap">{Icon.tag}</div>
            <div>
              <div className="header-title">SKU Master</div>
              <div className="header-sub">Item &amp; SKU registration · B2B and Retail formats</div>
            </div>
          </div>
          <div className="header-actions">
            
            <button className="btn-hdr-outline" onClick={load}>
              {Icon.refresh} Refresh
            </button>
            <button className="btn-new" onClick={openCreate}>
              {Icon.plus} New SKU
            </button>
          </div>
        </div>

        {/* Product Context Banner */}
        {productFilter && (
          <div className="product-context-strip">
            <div className="product-context-left">
              <span className="product-context-icon">📦</span>
              <div>
                <div className="product-context-label">Showing SKUs for product</div>
                <div className="product-context-name">
                  {productFilter.productName || "—"}
                  {productFilter.productCode && <span className="product-context-code">{productFilter.productCode}</span>}
                </div>
              </div>
            </div>
            <div className="product-context-right">
              <span className="product-context-count">{records.filter(r => String(r.productId || "") === String(productFilter.productId)).length} SKU(s)</span>
              <button className="btn-outline" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => setProductFilter(null)}>Show All SKUs</button>
              <button className="btn-outline" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => navigate("/product")}>← Back to Product</button>
            </div>
          </div>
        )}

        {/* KPI Row */}
        <div className="kpi-row">
          <KPICard color="blue"   icon={Icon.box}      label="Total SKUs"   value={counts.all}    sub="All registered SKUs" />
          <KPICard color="green"  icon={Icon.building} label="B2B Format"   value={counts.b2b}    sub="Wholesale & B2B SKUs" />
          <KPICard color="amber"  icon={Icon.bag}      label="Retail Format" value={counts.retail} sub="Consumer retail SKUs" />
          <KPICard color="purple" icon={Icon.image}    label="With Images"  value={counts.withImg} sub="Media catalog ready" />
        </div>

        {/* Main Card */}
        <div className="main-card">
          {/* Tab Bar */}
          <div className="tab-bar">
            {TABS.map((t, i) => (
              <button key={i} className={`tab-btn ${tab === i ? "active" : ""}`} onClick={() => setTab(i)}>
                {t.icon} {t.label}
                <span className="tab-badge">{t.count}</span>
              </button>
            ))}
          </div>

          {/* Section Header Controls */}
          <div className="section-hdr">
            <div className="section-hdr-title">
              {TABS[tab].label}
              <span style={{ fontSize: 12, fontWeight: 500, color: "#64748B" }}>
                (Showing {filtered.length} of {records.length})
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* Search Bar */}
              <div className="search-wrap">
                <span className="search-icon">{Icon.search}</span>
                <input
                  className="search-input"
                  placeholder="Quick search across all fields…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {/* View Toggle */}
              <div className="view-toggle">
                <button className={`view-btn ${view === "table" ? "active" : ""}`} onClick={() => setView("table")}>
                  {Icon.table} Table
                </button>
                <button className={`view-btn ${view === "grid" ? "active" : ""}`} onClick={() => setView("grid")}>
                  {Icon.grid} Grid
                </button>
              </div>

              {/* Filter Panel Toggle */}
              <button
                className="btn-outline"
                style={{
                  background: showFilterPanel ? "#EEF2FF" : "#fff",
                  borderColor: showFilterPanel ? "#1652CC" : "#CBD5E1",
                  color: showFilterPanel ? "#1652CC" : "#475569"
                }}
                onClick={() => setShowFilterPanel(!showFilterPanel)}
              >
                {Icon.filter} Filters
                {activeFilterCount > 0 && (
                  <span className="tab-badge" style={{ background: "#1652CC", color: "#fff", marginLeft: 2 }}>
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Expandable Filter Panel */}
          {showFilterPanel && (
            <div className="filter-panel">
              <div className="filter-grid">
                {/* 1. Date Filter */}
                <div className="filter-group">
                  <label className="filter-label">📅 Date Range Filter</label>
                  <select 
                    className="filter-select"
                    value={datePreset}
                    onChange={(e) => handleDatePresetChange(e.target.value)}
                  >
                    <option value="ALL">All Dates</option>
                    <option value="TODAY">Today</option>
                    <option value="YESTERDAY">Yesterday</option>
                    <option value="LAST_7">Last 7 Days</option>
                    <option value="LAST_30">Last 30 Days</option>
                    <option value="THIS_MONTH">This Month</option>
                    <option value="CUSTOM">Custom Range</option>
                  </select>
                  {datePreset === "CUSTOM" && (
                    <div className="custom-date-inputs">
                      <input
                        type="date"
                        className="filter-date-input"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                      <span className="date-sep">to</span>
                      <input
                        type="date"
                        className="filter-date-input"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {/* 2. Item Filter */}
                <div className="filter-group">
                  <label className="filter-label">📦 Item Filter</label>
                  <select
                    className="filter-select"
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                  >
                    <option value="ALL">All Items ({uniqueItems.length})</option>
                    {uniqueItems.map((item, idx) => (
                      <option key={idx} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. SKU Type Filter */}
                <div className="filter-group">
                  <label className="filter-label">🏷️ SKU Format Filter</label>
                  <select
                    className="filter-select"
                    value={selectedSkuType}
                    onChange={(e) => setSelectedSkuType(e.target.value)}
                  >
                    <option value="ALL">All Formats (B2B & Retail)</option>
                    <option value="B2B">B2B SKUs</option>
                    <option value="RETAIL">Retail SKUs</option>
                  </select>
                </div>

                {/* 4. SKU Specific Search/Filter */}
                <div className="filter-group">
                  <label className="filter-label">🔍 SKU Filter (Name/Code)</label>
                  <input
                    type="text"
                    className="filter-input"
                    placeholder="Filter by SKU name or code…"
                    value={skuFilterText}
                    onChange={(e) => setSkuFilterText(e.target.value)}
                  />
                </div>
              </div>

              {/* Active Filter Chips */}
              {(activeFilterCount > 0 || search) && (
                <div className="active-chips-row">
                  <span className="chips-label">Active Filters:</span>
                  {datePreset !== "ALL" && (
                    <span className="filter-chip">
                      📅 {datePreset === "CUSTOM" ? `${startDate || 'Start'} → ${endDate || 'End'}` : datePresetLabels[datePreset]}
                      <button onClick={() => setDatePreset("ALL")}>✕</button>
                    </span>
                  )}
                  {selectedItem !== "ALL" && (
                    <span className="filter-chip">
                      📦 Item: {selectedItem}
                      <button onClick={() => setSelectedItem("ALL")}>✕</button>
                    </span>
                  )}
                  {selectedSkuType !== "ALL" && (
                    <span className="filter-chip">
                      🏷️ Format: {selectedSkuType}
                      <button onClick={() => setSelectedSkuType("ALL")}>✕</button>
                    </span>
                  )}
                  {skuFilterText.trim() && (
                    <span className="filter-chip">
                      🔍 SKU: "{skuFilterText}"
                      <button onClick={() => setSkuFilterText("")}>✕</button>
                    </span>
                  )}
                  {search.trim() && (
                    <span className="filter-chip">
                      🔎 Search: "{search}"
                      <button onClick={() => setSearch("")}>✕</button>
                    </span>
                  )}
                  <button className="btn-outline" style={{ padding: "2px 8px", fontSize: 11, marginLeft: "auto" }} onClick={resetFilters}>
                    Clear All
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Table / Grid Content */}
          {loading ? (
            <LoadingState />
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏷️</div>
              <div style={{ fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                {records.length === 0 ? "No SKUs created yet" : "No matching SKUs found"}
              </div>
              <div style={{ fontSize: 13, marginBottom: 12 }}>
                {records.length === 0 ? 'Click "New SKU" above to register your first SKU.' : "Try adjusting or clearing your active filters."}
              </div>
              {(activeFilterCount > 0 || search) && (
                <button className="btn-outline" style={{ margin: "0 auto" }} onClick={resetFilters}>
                  Clear All Filters
                </button>
              )}
            </div>
          ) : view === "table" ? (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SKU Name</th>
                    <th>SKU Code</th>
                    <th>Format</th>
                    <th>Item Code</th>
                    <th>Item Name</th>
                    <th>Product</th>
                    <th>Created Date</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => {
                    const img = resolveImg(r.skuImage);
                    const d = r.createdAt || r.createdDate || r.date || r.updatedAt;
                    const isRetail = (r.skuType || "").toUpperCase() === "RETAIL";
                    return (
                      <tr key={r.id ?? i}>
                        <td>
                          <div className="tbl-name-cell">
                            <div className="tbl-thumb">
                              {img ? <img src={img} alt={r.skuName || "SKU"} /> : <span className="ph">{Icon.tag}</span>}
                            </div>
                            <span style={{ fontWeight: 700 }}>{r.skuName || "—"}</span>
                          </div>
                        </td>
                        <td><span className="mono" style={{ fontWeight: 700 }}>{r.skuCode || "—"}</span></td>
                        <td>
                          <Badge color={isRetail ? "green" : "blue"}>
                            {isRetail ? "🛍️ Retail" : "🏢 B2B"}
                          </Badge>
                        </td>
                        <td>{r.itemCode || "—"}</td>
                        <td>{r.itemName || "—"}</td>
                        <td>
                          {(r.itemName || r.itemCode) ? (
                            <span className="product-context-code">{r.itemName || r.itemCode}</span>
                          ) : (
                            <span style={{ color: "#CBD5E1" }}>—</span>
                          )}
                        </td>
                        <td style={{ fontSize: 12, color: "#64748B" }}>
                          {(() => {
                            if (!d) return <span style={{ color: "#CBD5E1" }}>—</span>;
                            const dateObj = new Date(d);
                            return isNaN(dateObj.getTime())
                              ? String(d)
                              : dateObj.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
                          })()}
                        </td>
                        <td>
                          <div className="actions-cell" style={{ justifyContent: "flex-end", gap: 6 }}>
                            <button className="btn-icon-sm" title="Edit SKU" onClick={() => openEdit(r)}>
                              {Icon.edit}
                            </button>
                            {renderSkuActionMenu(r)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="sku-grid">
              {filtered.map((r, i) => {
                const img = resolveImg(r.skuImage);
                const d = r.createdAt || r.createdDate || r.date || r.updatedAt;
                const isRetail = (r.skuType || "").toUpperCase() === "RETAIL";
                return (
                  <div className="sku-tile" key={r.id ?? i}>
                    <div className="sku-tile-img">
                      {img ? <img src={img} alt={r.skuName || "SKU"} /> : <span className="ph">{Icon.tag}</span>}
                    </div>
                    <div className="sku-tile-body">
                      <div className="sku-tile-name" title={r.skuName}>{r.skuName || "—"}</div>
                      <div className="sku-tile-code">{r.skuCode || "—"}</div>
                      <div className="sku-tile-foot">
                        <Badge color={isRetail ? "green" : "blue"}>
                          {isRetail ? "Retail" : "B2B"}
                        </Badge>
                        <div className="actions-cell" style={{ gap: 6 }}>
                          <button className="btn-icon-sm" title="Edit" onClick={() => openEdit(r)}>
                            {Icon.edit}
                          </button>
                          {renderSkuActionMenu(r)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon">{Icon.tag}</div>
                <div>
                  <div className="modal-title">{editingRow ? "Edit SKU Master" : "Add New SKU"}</div>
                  <div className="modal-sub">{editingRow ? "Update existing SKU & item details" : "Configure a new SKU item code and properties"}</div>
                </div>
              </div>
              <button className="modal-close" onClick={closeModal}>{Icon.x}</button>
            </div>
            
            <div className="modal-body">
              {/* B2B / Retail segment toggle */}
              <div className="seg-toggle">
                <button className={`seg-btn b2b ${skuType === "B2B" ? "active" : ""}`} onClick={() => setSkuType("B2B")}>
                  {Icon.building} B2B Format
                </button>
                <button className={`seg-btn retail ${skuType === "RETAIL" ? "active" : ""}`} onClick={() => setSkuType("RETAIL")}>
                  {Icon.bag} Retail Format
                </button>
              </div>

              {skuType === "B2B" ? (
                <>
                  {ItemBlock}
                  {SkuBlock}
                </>
              ) : (
                <>
                  {SkuBlock}
                  {ItemBlock}
                </>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-outline" onClick={closeModal}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving…" : editingRow ? "Update SKU" : `Create ${skuType === "B2B" ? "B2B" : "Retail"} SKU`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        open={!!deleteRow}
        title="Delete SKU Confirmation"
        msg={`Are you sure you want to delete SKU "${deleteRow?.skuName || deleteRow?.skuCode}"? This action cannot be undone.`}
        onConfirm={confirmDelete}
        onClose={() => setDeleteRow(null)}
        deleting={deleting}
      />

      <AuditWhoModal open={!!whoRecord} onClose={() => setWhoRecord(null)} record={whoRecord} />
    </>
  );
}