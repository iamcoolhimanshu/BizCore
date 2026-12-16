import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import ReactDOM from "react-dom";
import api from "../../api/api";
import { getDropdownValues, getCountries, getStatesByCountry } from "../../data/dropdownService";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import timezoneService from "../../timezone/services/timezoneService";
import { loadPreferenceFromStorage, resolvePreference } from "../../timezone/utils/timezoneUtils";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }
  .co-app { padding: 28px; width: 100%; }

  /* ── Header ── */
  .co-header { background: linear-gradient(135deg,#1a237e 0%,#0288d1 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; margin-bottom:22px; box-shadow:0 8px 32px rgba(26,35,126,0.28); }
  .co-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.05); }
  .co-header::after  { content:''; position:absolute; bottom:-40px; right:160px; width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,0.03); }
  .hdr-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon  { width:46px; height:46px; background:rgba(255,255,255,0.15); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.22); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.65); margin-top:3px; }
  .hdr-right { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }
  .hdr-icon-btn { background:rgba(255,255,255,0.14); border:1.5px solid rgba(255,255,255,0.28); border-radius:9px; padding:8px; color:rgba(255,255,255,0.85); cursor:pointer; display:flex; align-items:center; transition:all 0.15s; }
  .hdr-icon-btn:hover { background:rgba(255,255,255,0.24); color:#fff; }

  /* ── KPI row ── */
  .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card { border-radius:13px; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform 0.18s; }
  .kpi-card:hover { transform:translateY(-2px); }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-blue   { background:linear-gradient(135deg,#1565C0,#1E88E5); box-shadow:0 4px 16px rgba(21,101,192,0.30); }
  .kpi-green  { background:linear-gradient(135deg,#1B5E20,#43A047); box-shadow:0 4px 16px rgba(27,94,32,0.28); }
  .kpi-orange { background:linear-gradient(135deg,#E65100,#FF9800); box-shadow:0 4px 16px rgba(230,81,0,0.28); }
  .kpi-red    { background:linear-gradient(135deg,#7F1D1D,#DC2626); box-shadow:0 4px 16px rgba(220,38,38,0.28); }
  .kpi-icon  { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .kpi-value { font-size:30px; font-weight:800; color:#fff; line-height:1; }
  .kpi-sub   { font-size:11px; color:rgba(255,255,255,0.65); margin-top:3px; display:flex; align-items:center; gap:4px; }

  /* ── Main card / table ── */
  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .toolbar   { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .toolbar-left { display:flex; align-items:center; gap:10px; }
  .tbl-count { font-size:12px; font-weight:700; background:#EFF6FF; color:#2563EB; padding:3px 10px; border-radius:6px; }
  .toolbar-filters { display:flex; align-items:center; gap:8px; }
  .filter-select { font-family:'DM Sans',sans-serif; font-size:12px; color:#475569; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:6px 28px 6px 10px; outline:none; cursor:pointer; appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 8px center; transition:all 0.15s; }
  .filter-select:focus { border-color:#2563EB; background-color:#fff; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .search-wrap { position:relative; }
  .search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:7px 12px 7px 34px; outline:none; width:240px; transition:all 0.15s; }
  .search-input:focus { background:#fff; border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }

  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:2px solid #E2E8F0; white-space:nowrap; cursor:pointer; user-select:none; }
  th:hover { color:#2563EB; }
  td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#F8FAFC; }
  .mono { font-family:'DM Mono',monospace; font-size:11.5px; }

  .co-avatar-sq { border-radius:10px; display:flex; align-items:center; justify-content:center; font-weight:700; color:#fff; flex-shrink:0; }
  .badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; gap:4px; }

  /* ── Action buttons ── */
  .act-btn { background:none; border:none; cursor:pointer; padding:6px; border-radius:7px; display:flex; align-items:center; justify-content:center; transition:all 0.14s; }
  .act-btn.view  { color:#64748B; border:1px solid #E2E8F0; }
  .act-btn.view:hover  { background:#F8FAFC; color:#1E293B; transform:scale(1.08); }
  .act-btn.edit  { color:#2563EB; border:1px solid #BFDBFE; }
  .act-btn.edit:hover  { background:#EFF6FF; color:#1D4ED8; transform:scale(1.08); }
  .act-btn.del   { color:#DC2626; border:1px solid #FECACA; }
  .act-btn.del:hover   { background:#FEF2F2; color:#B91C1C; transform:scale(1.08); }
  .act-btns { display:flex; gap:4px; align-items:center; justify-content:flex-end; }

  /* ── Pagination ── */
  .pagination { display:flex; align-items:center; justify-content:space-between; padding:10px 20px; border-top:1px solid #F1F5F9; flex-wrap:wrap; gap:8px; }
  .pagination-info { font-size:12px; color:#94A3B8; }
  .pagination-btns { display:flex; align-items:center; gap:6px; }
  .pg-btn { font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; padding:5px 10px; border-radius:6px; border:1.5px solid #E2E8F0; background:#fff; color:#475569; cursor:pointer; transition:all 0.14s; }
  .pg-btn:hover:not(:disabled) { border-color:#2563EB; color:#2563EB; background:#EFF6FF; }
  .pg-btn:disabled { opacity:0.4; cursor:not-allowed; }
  .pg-btn.active { background:#2563EB; border-color:#2563EB; color:#fff; }
  .rows-select { font-family:'DM Sans',sans-serif; font-size:12px; border:1.5px solid #E2E8F0; border-radius:6px; padding:4px 8px; outline:none; color:#475569; background:#fff; }

  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon  { font-size:38px; margin-bottom:10px; }

  /* ── Toast ── */
  .co-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  /* ── Full Page Form (replaces popup modal) ── */
  .co-fullpage { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; animation:fadeSlide 0.18s ease; }
  .fullpage-hdr { padding:18px 24px; display:flex; align-items:center; justify-content:space-between; background:linear-gradient(135deg,#1a237e 0%,#0288d1 100%); }
  .fullpage-hdr-left { display:flex; align-items:center; gap:12px; }
  .fullpage-hdr-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.16); }
  .fullpage-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .fullpage-hdr-sub { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .fullpage-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .fullpage-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .fullpage-body { padding:22px 28px; background:#F8FAFC; max-height:none; overflow:visible; }
  .fullpage-footer { padding:16px 28px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:12px; background:#fff; position:sticky; bottom:0; }
  .fullpage-back-btn { display:inline-flex; align-items:center; gap:6px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#2563EB; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:8px 14px; cursor:pointer; transition:all 0.15s; }
  .fullpage-back-btn:hover { background:#DBEAFE; border-color:#93C5FD; }
  /* Legacy modal kept for ConfirmDelete/ViewDialog only */
  .modal-overlay { position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:720px; max-height:calc(100vh - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.22); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  .modal-box-lg { max-width:960px; }
  .modal-box-sm { max-width:460px; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; }
  .modal-hdr-left { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon { width:40px; height:40px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:20px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.16); }
  .modal-hdr-av { width:52px; height:52px; border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; font-weight:800; color:#fff; flex-shrink:0; border:2px solid rgba(255,255,255,0.3); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:6px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body { padding:22px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:space-between; align-items:center; gap:10px; background:#fff; flex-shrink:0; }
  .modal-footer-right { display:flex; gap:10px; }

  /* ── Tabs ── */
  .tab-bar { background:#fff; border-bottom:1px solid #E2E8F0; flex-shrink:0; overflow-x:auto; display:flex; }
  .tab-bar::-webkit-scrollbar { height:3px; }
  .tab-bar::-webkit-scrollbar-thumb { background:#CBD5E1; border-radius:4px; }
  .tab-btn { font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; color:#64748B; background:none; border:none; cursor:pointer; padding:12px 16px; white-space:nowrap; display:flex; align-items:center; gap:7px; border-bottom:3px solid transparent; transition:all 0.14s; }
  .tab-btn:hover { color:#1a237e; }
  .tab-btn.active { color:#1a237e; border-bottom-color:#1a237e; }
  .tab-badge { background:#EF4444; color:#fff; font-size:9px; font-weight:800; border-radius:10px; padding:1px 5px; min-width:16px; text-align:center; }
  .tab-badge-blue { background:#3B82F6; }
  .tab-badge-warn { background:#F59E0B; }

  /* ── Section divider ── */
  .sec-div { display:flex; align-items:center; gap:8px; margin-bottom:14px; }
  .sec-div-label { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; white-space:nowrap; }
  .sec-div-line { flex:1; height:1px; background:#E2E8F0; }

  /* ── Form ── */
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-1 { margin-bottom:14px; }
  .form-group  { display:flex; flex-direction:column; gap:5px; }
  .form-label  { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; display:block; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select, .form-textarea { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 13px; width:100%; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .form-textarea { resize:vertical; min-height:80px; }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .form-input.err, .form-select.err { border-color:#EF4444; }
  .form-input.err:focus, .form-select.err:focus { border-color:#EF4444; box-shadow:0 0 0 3px rgba(239,68,68,0.10); }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  .form-input-wrap { position:relative; }
  .form-input-icon { position:absolute; left:11px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .form-input-icon-pad { padding-left:34px; }
  .form-err-msg { font-size:10.5px; color:#EF4444; margin-top:3px; }
  .form-input:disabled, .form-textarea:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .form-input-prefix { position:absolute; left:12px; top:50%; transform:translateY(-50%); font-size:13px; color:#64748B; pointer-events:none; }
  .form-input-prefix-pad { padding-left:38px; }

  /* ── Toggle/Switch ── */
  .toggle-wrap { display:flex; align-items:center; gap:10px; padding:10px 0; }
  .toggle-input { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:10px; cursor:pointer; position:relative; transition:background 0.2s; flex-shrink:0; }
  .toggle-input:checked { background:#3B82F6; }
  .toggle-input::after { content:''; position:absolute; width:14px; height:14px; border-radius:50%; background:#fff; top:3px; left:3px; transition:left 0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.25); }
  .toggle-input:checked::after { left:19px; }
  .toggle-label { font-size:13px; color:#1E293B; cursor:pointer; }

  /* ── Autocomplete ── */
  .ac-wrap { position:relative; width:100%; }
  .ac-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 13px; width:100%; outline:none; transition:border 0.15s; }
  .ac-input:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .ac-input:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .ac-dropdown-portal { position:fixed; background:#fff; border-radius:10px; border:1px solid #E2E8F0; box-shadow:0 8px 24px rgba(0,0,0,0.14); z-index:9999; max-height:200px; overflow-y:auto; animation:dropIn 0.14s ease; }
  @keyframes dropIn { from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)} }
  .ac-dropdown-portal::-webkit-scrollbar { width:4px; }
  .ac-dropdown-portal::-webkit-scrollbar-thumb { background:#CBD5E1; border-radius:4px; }
  .ac-option { padding:8px 12px; font-size:13px; cursor:pointer; transition:background 0.12s; display:flex; align-items:center; gap:8px; }
  .ac-option:hover, .ac-option.selected { background:#EFF6FF; color:#2563EB; }

  /* ── Progress bar ── */
  .progress-wrap { flex:1; height:6px; background:#E2E8F0; border-radius:3px; overflow:hidden; }
  .progress-bar  { height:100%; border-radius:3px; transition:width 0.3s; }

  /* ── Info row (view dialog) ── */
  .info-row { display:flex; align-items:flex-start; gap:10px; padding:8px 0; border-bottom:1px solid #F8FAFC; }
  .info-row:last-child { border-bottom:none; }
  .info-row-icon { color:#64748B; margin-top:2px; flex-shrink:0; display:flex; }
  .info-row-label { font-size:10.5px; font-weight:700; color:#94A3B8; letter-spacing:0.06em; text-transform:uppercase; }
  .info-row-value { font-size:13.5px; color:#1E293B; margin-top:2px; font-weight:500; }

  /* ── Cards (view panels) ── */
  .panel-card { background:#fff; border-radius:12px; padding:20px; border:1px solid #E2E8F0; }
  .panel-card-title { font-size:11px; font-weight:700; color:#64748B; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:14px; }
  .panel-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; }

  /* ── Deal / Lead / Task / Alert cards ── */
  .deal-card { background:#fff; border-radius:12px; padding:16px; border:1px solid #E2E8F0; transition:box-shadow 0.2s; margin-bottom:10px; }
  .deal-card:hover { box-shadow:0 4px 16px rgba(0,0,0,0.08); }
  .deal-card:last-child { margin-bottom:0; }

  /* ── Alert cards ── */
  .alert-card { border-radius:10px; padding:14px; margin-bottom:10px; display:flex; align-items:flex-start; gap:12px; border:1px solid; }
  .alert-icon-wrap { width:34px; height:34px; border-radius:9px; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-size:15px; }

  /* ── Delete modal specific ── */
  .del-icon-wrap { width:64px; height:64px; border-radius:50%; background:linear-gradient(135deg,#FEE2E2,#FECACA); border:3px solid #FCA5A5; display:flex; align-items:center; justify-content:center; margin:0 auto 20px; box-shadow:0 4px 14px rgba(220,38,38,0.20); font-size:28px; }

  /* ── Buttons ── */
  .btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover:not(:disabled) { filter:brightness(0.90); transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.55; cursor:not-allowed; transform:none; }
  .btn-indigo { background:linear-gradient(135deg,#1a237e,#0288d1); }
  .btn-red    { background:linear-gradient(135deg,#7F1D1D,#DC2626); }
  .btn-blue-sm { background:linear-gradient(135deg,#1a237e,#2563EB); font-size:12px; padding:6px 14px; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  .btn-ghost { background:rgba(255,255,255,0.15); color:#fff; font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; padding:7px 14px; border-radius:8px; border:1px solid rgba(255,255,255,0.25); cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-ghost:hover { background:rgba(255,255,255,0.25); }

  /* ── Saving progress ── */
  .saving-bar { height:3px; background:linear-gradient(90deg,#1a237e,#0288d1,#1a237e); background-size:200% 100%; animation:savingAnim 1.5s linear infinite; flex-shrink:0; }
  @keyframes savingAnim { 0%{background-position:200% 0}100%{background-position:-200% 0} }

  /* ── Leads table ── */
  .leads-table { width:100%; border-collapse:collapse; }
  .leads-table th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E2E8F0; background:#F8FAFC; }
  .leads-table td { font-size:13px; color:#1E293B; padding:10px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  .leads-table tr:last-child td { border-bottom:none; }
  .leads-table tr:hover td { background:#F8FAFC; }

  @media(max-width:900px) { .kpi-row{grid-template-columns:1fr 1fr;} .panel-grid{grid-template-columns:1fr;} }
  @media(max-width:700px) { .kpi-row{grid-template-columns:1fr;} .form-grid-2{grid-template-columns:1fr;} .co-app{padding:14px;} .toolbar-filters{display:none;} }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
  biz:    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
  plus:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  eye:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  search: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  x:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  download:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  phone:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.41 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85A16 16 0 0 0 15.1 16l1.16-.96a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7a2 2 0 0 1 1.72 2z"/></svg>,
  globe:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  email:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  pin:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  person: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  bank:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>,
  pay:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
  check:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  pending:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  err:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  deal:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  lead:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  task:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  bell:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  sort:   <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>,
  sortup: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15"/></svg>,
  filter: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
  trend:  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  verified:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>,
  receipt:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  doc:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const AV_COLORS = ["#2563EB","#7C3AED","#059669","#D97706","#DC2626","#0891B2","#DB2777","#65A30D","#EA580C","#4F46E5"];
const gc = (n) => { const s = n ?? ""; return AV_COLORS[(s.charCodeAt(0) || 0) % AV_COLORS.length]; };
const gi = (n) => { const s = n ?? ""; return s.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?"; };

// ─── CONSTANTS REMOVED: Now dynamically driven by useLookup from database ──────

// ─── Validation ───────────────────────────────────────────────────────────────
const validatePhone = val => {
  if (!val || !val.trim()) return "Phone number is required";
  const d = val.replace(/[\s\-\(\)\+]/g, "");
  if (!/^\d+$/.test(d)) return "Phone must contain numbers only";
  if (d.length < 7)  return "Phone number is too short";
  if (d.length > 15) return "Phone number is too long";
  return "";
};
const validateGST = val => {
  if (!val || !val.trim()) return "GST number is required";
  const v = val.trim().toUpperCase();
  if (v.length !== 15) return "GST number must be 15 characters";
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v))
    return "Invalid GST format (e.g. 27AAPFU0939F1ZV)";
  return "";
};
const validatePAN = val => {
  if (!val || !val.trim()) return "";
  const v = val.trim().toUpperCase();
  if (v.length !== 10) return "PAN number must be exactly 10 characters";
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v)) return "Invalid PAN format (e.g. AAPFU0939F)";
  return "";
};
const validateCIN = val => {
  if (!val || !val.trim()) return "";
  const v = val.trim().toUpperCase();
  if (v.length !== 21) return "CIN (Company Registration No.) must be exactly 21 characters";
  return "";
};

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  const icon = type === "success" ? "✓" : type === "warning" ? "⚠" : "✕";
  return <div className={`co-toast toast-${type}`}>{icon} {msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type = "success") => setToast({ msg, type, key: Date.now() });
  return { toast, notify, clearToast: () => setToast(null) };
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const cfg = {
    Active:    { bg:"#DCFCE7", color:"#166534", icon: Ico.check },
    Inactive:  { bg:"#FEF9C3", color:"#854D0E", icon: Ico.pending },
    Suspended: { bg:"#FEE2E2", color:"#991B1B", icon: Ico.err },
  };
  const c = cfg[status] || cfg.Inactive;
  return <span className="badge" style={{ background:c.bg, color:c.color }}>{c.icon} {status || "Unknown"}</span>;
}

// ─── FIX 2: Autocomplete with portal dropdown ─────────────────────────────────
function AC({ value, onChange, options = [], placeholder, disabled, iconLeft }) {
  const [q, setQ]           = useState(value || "");
  const [open, setOpen]     = useState(false);
  const [dropPos, setDropPos] = useState({ top:0, left:0, width:200 });
  const ref      = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { setQ(value || ""); }, [value]);

  const filtered = options.filter(o => {
    const lbl = typeof o === "string" ? o : (o.label || o.value || "");
    return lbl.toLowerCase().includes(q.toLowerCase());
  }).slice(0, 30);

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleFocus = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropPos({ top: rect.bottom + window.scrollY + 4, left: rect.left + window.scrollX, width: rect.width });
    }
    setOpen(true);
  };

  const select = item => {
    const v = typeof item === "string" ? item : item.value;
    const l = typeof item === "string" ? item : (item.label || item.value);
    onChange(v);
    setQ(l);
    setOpen(false);
  };

  return (
    <div className="ac-wrap" ref={ref}>
      {iconLeft && <span className="form-input-icon" style={{ zIndex:1 }}>{iconLeft}</span>}
      <input
        ref={inputRef}
        className={`ac-input${iconLeft ? " form-input-icon-pad" : ""}`}
        value={q}
        disabled={disabled}
        placeholder={disabled ? "Select country first" : placeholder}
        onChange={e => { setQ(e.target.value); onChange(e.target.value); setOpen(true); }}
        onFocus={handleFocus}
      />
      {open && filtered.length > 0 && ReactDOM.createPortal(
        <div
          className="ac-dropdown-portal"
          style={{ top: dropPos.top, left: dropPos.left, width: dropPos.width }}
        >
          {filtered.map((item, i) => {
            const lbl = typeof item === "string" ? item : (item.label || item.value);
            const val = typeof item === "string" ? item : item.value;
            return (
              <div
                key={i}
                className={`ac-option${value === val ? " selected" : ""}`}
                onMouseDown={e => { e.preventDefault(); select(item); }}
              >
                {iconLeft && <span style={{ color:"#94A3B8", display:"flex", flexShrink:0 }}>{iconLeft}</span>}
                {lbl}
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
}

// ─── Form helpers ─────────────────────────────────────────────────────────────
function FG({ label, req, err, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span className="req">*</span>}</label>
      {children}
      {err && <div className="form-err-msg">{err}</div>}
    </div>
  );
}
function SecDiv({ label, color = "#2563EB" }) {
  return (
    <div className="sec-div" style={{ marginTop:4 }}>
      <span className="sec-div-label" style={{ color }}>{label}</span>
      <span className="sec-div-line" />
    </div>
  );
}
function Toggle({ name, label, checked, onChange }) {
  return (
    <label className="toggle-wrap">
      <input type="checkbox" className="toggle-input" name={name} checked={!!checked}
        onChange={e => onChange({ target: { name, value: e.target.checked, type:"checkbox", checked: e.target.checked } })} />
      <span className="toggle-label">{label}</span>
    </label>
  );
}

// ─── Confirm Delete ───────────────────────────────────────────────────────────
function ConfirmDelete({ open, name, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal-box modal-box-sm">
        <div className="modal-hdr" style={{ background:"linear-gradient(135deg,#7F1D1D,#DC2626)" }}>
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">🗑️</div>
            <div>
              <div className="modal-hdr-title">Delete Company</div>
              <div className="modal-hdr-sub">This action cannot be undone</div>
            </div>
          </div>
          <button className="modal-close" onClick={onCancel}>{Ico.x}</button>
        </div>
        <div className="modal-body" style={{ background:"#FFF5F5", textAlign:"center", padding:"28px 24px" }}>
          <div className="del-icon-wrap">🗑️</div>
          <div style={{ fontWeight:800, fontSize:16, color:"#0F172A", marginBottom:8 }}>Are you sure?</div>
          <div style={{ fontSize:13, color:"#64748B", lineHeight:1.7 }}>
            You are about to permanently delete{" "}
            <span style={{ fontWeight:700, color:"#DC2626", background:"#FEE2E2", padding:"2px 7px", borderRadius:5 }}>{name}</span>.
            <br />This action <strong>cannot be undone</strong>.
          </div>
        </div>
        <div className="modal-footer" style={{ borderTop:"1px solid #FCE4E4" }}>
          <span />
          <div className="modal-footer-right">
            <button className="btn-outline" onClick={onCancel}>Cancel</button>
            <button className="btn-primary btn-red" onClick={onConfirm}>{Ico.trash} Yes, Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const stageColor      = { Prospect:"#64748B", Qualified:"#0891B2", Proposal:"#7C3AED", Negotiation:"#D97706", "Closed Won":"#059669", "Closed Lost":"#DC2626" };
const priorityColor   = { High:"#EF4444", Medium:"#F59E0B", Low:"#10B981" };
const taskStatusColor = { Pending:"#F59E0B", "In Progress":"#3B82F6", Done:"#10B981" };
const alertCfg = {
  warning: { bg:"rgba(245,158,11,0.08)", border:"rgba(245,158,11,0.25)", iconBg:"rgba(245,158,11,0.15)", color:"#F59E0B", ico:"⚠️" },
  info:    { bg:"rgba(59,130,246,0.08)", border:"rgba(59,130,246,0.25)", iconBg:"rgba(59,130,246,0.15)", color:"#3B82F6", ico:"ℹ️" },
  success: { bg:"rgba(16,185,129,0.08)", border:"rgba(16,185,129,0.25)", iconBg:"rgba(16,185,129,0.15)", color:"#10B981", ico:"✅" },
  error:   { bg:"rgba(239,68,68,0.08)",  border:"rgba(239,68,68,0.25)",  iconBg:"rgba(239,68,68,0.15)",  color:"#EF4444", ico:"🚨" },
};

// ─── FIX 3: New Task Modal ────────────────────────────────────────────────────
const emptyTaskForm = { task_title:"", priority:"Medium", status:"Pending", due_date:"", assigned_to:"", notes:"" };

function NewTaskModal({ open, form, setForm, onClose, onSave, saving }) {
  const TASK_PRIORITIES = getDropdownValues("TASK_PRIORITY");
  const TASK_STATUSES   = getDropdownValues("TASK_STATUS");

  if (!open) return null;
  const ch = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  return (
    <div className="modal-overlay" style={{ zIndex:1200 }}>
      <div className="modal-box modal-box-sm" style={{ maxWidth:500 }}>
        <div className="modal-hdr" style={{ background:"linear-gradient(135deg,#1a237e,#0288d1)" }}>
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">✅</div>
            <div>
              <div className="modal-hdr-title">New Task</div>
              <div className="modal-hdr-sub">Add a task for this company</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>
        <div className="modal-body">
          <div className="form-group" style={{ marginBottom:14 }}>
            <label className="form-label">Task Title <span style={{ color:"#EF4444" }}>*</span></label>
            <input className="form-input" name="task_title" value={form.task_title}
              placeholder="Enter task title" onChange={ch} />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" name="priority" value={form.priority} onChange={ch}>
                {TASK_PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" name="status" value={form.status} onChange={ch}>
                {TASK_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input className="form-input" type="date" name="due_date" value={form.due_date} onChange={ch} />
            </div>
            <div className="form-group">
              <label className="form-label">Assigned To</label>
              <input className="form-input" name="assigned_to" value={form.assigned_to}
                placeholder="Name or ID" onChange={ch} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" name="notes" value={form.notes}
              placeholder="Additional notes…" onChange={ch} rows={3} />
          </div>
        </div>
        {saving && <div className="saving-bar" />}
        <div className="modal-footer">
          <span />
          <div className="modal-footer-right">
            <button className="btn-outline" onClick={onClose}>Cancel</button>
            <button className="btn-primary btn-indigo" onClick={onSave} disabled={saving || !form.task_title.trim()}>
              {saving ? "Saving…" : "Add Task"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── VIEW DIALOG ──────────────────────────────────────────────────────────────
function ViewDialog({ open, company: c, tab, setTab, onClose, onEdit, notify }) {
  const [deals,        setDeals]        = useState([]);
  const [leads,        setLeads]        = useState([]);
  const [tasks,        setTasks]        = useState([]);
  const [alerts,       setAlerts]       = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [newTaskOpen,  setNewTaskOpen]  = useState(false);
  const [taskForm,     setTaskForm]     = useState(emptyTaskForm);
  const [taskSaving,   setTaskSaving]   = useState(false);

  useEffect(() => {
    if (!open || !c?.id) return;
    setLoading(true);
    Promise.all([
      api.get(`/Deal?companyId=${c.id}`).catch(() => ({ data:[] })),
      api.get(`/Lead?companyId=${c.id}`).catch(() => ({ data:[] })),
      api.get(`/Task?companyId=${c.id}`).catch(() => ({ data:[] })),
      api.get(`/Alert?companyId=${c.id}`).catch(() => ({ data:[] })),
    ]).then(([d, l, t, a]) => {
      setDeals(Array.isArray(d.data)  ? d.data  : []);
      setLeads(Array.isArray(l.data)  ? l.data  : []);
      setTasks(Array.isArray(t.data)  ? t.data  : []);
      setAlerts(Array.isArray(a.data) ? a.data  : []);
    }).finally(() => setLoading(false));
  }, [open, c?.id]);

  if (!open || !c) return null;
  const color = gc(c.company_name);

  const reloadTasks = async () => {
    try {
      const r = await api.get(`/Task?companyId=${c.id}`);
      setTasks(Array.isArray(r.data) ? r.data : []);
    } catch { /* silent */ }
  };

  const saveTask = async () => {
    if (!taskForm.task_title.trim()) return;
    setTaskSaving(true);
    try {
      await api.post("/Task", { ...taskForm, companyId: c.id });
      notify("Task added successfully", "success");
      setNewTaskOpen(false);
      setTaskForm(emptyTaskForm);
      await reloadTasks();
    } catch {
      notify("Failed to add task", "error");
    } finally {
      setTaskSaving(false);
    }
  };

  const InfoRow = ({ label, value, icon }) => (
    <div className="info-row">
      {icon && <span className="info-row-icon" style={{ fontSize:13 }}>{icon}</span>}
      <div>
        <div className="info-row-label">{label}</div>
        <div className="info-row-value">{value || <span style={{ color:"#94A3B8" }}>—</span>}</div>
      </div>
    </div>
  );

  const pendingTasks  = tasks.filter(t => t.status !== "Done" && t.task_status !== "Done");
  const activeAlerts  = alerts.filter(a => a.isActive !== false);

  const tabs = [
    { icon: Ico.biz,  label:"Overview", badge: null },
    { icon: Ico.deal, label:"Deals",    badge: deals.length  || null, badgeCls:"tab-badge-blue" },
    { icon: Ico.lead, label:"Leads",    badge: leads.length  || null, badgeCls:"tab-badge-warn" },
    { icon: Ico.task, label:"Tasks",    badge: pendingTasks.length || null, badgeCls:"" },
    { icon: Ico.bell, label:"Alerts",   badge: activeAlerts.length || null, badgeCls:"" },
    { icon: Ico.pay,  label:"Payment",  badge: null },
  ];

  const Spinner = () => (
    <div style={{ textAlign:"center", padding:"32px 0", color:"#94A3B8", fontSize:13 }}>Loading…</div>
  );

  return (
    <>
      <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="modal-box modal-box-lg">
          {/* Header */}
          <div className="modal-hdr" style={{ background:"linear-gradient(135deg,#1a237e 0%,#0288d1 100%)" }}>
            <div className="modal-hdr-left">
              <div className="modal-hdr-av" style={{ background:color, fontSize:22 }}>{gi(c.company_name)}</div>
              <div>
                <div className="modal-hdr-title" style={{ fontSize:17 }}>{c.company_name}</div>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4 }}>
                  {c.company_type && (
                    <span style={{ fontSize:11, fontWeight:700, background:"rgba(255,255,255,0.2)", color:"#fff", padding:"2px 8px", borderRadius:5 }}>
                      {c.company_type}
                    </span>
                  )}
                  <StatusBadge status={c.status || "Inactive"} />
                </div>
              </div>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <button className="btn-ghost" onClick={() => { onClose(); onEdit(c); }}>{Ico.edit} Edit</button>
              <button className="modal-close" onClick={onClose}>{Ico.x}</button>
            </div>
          </div>

          {/* Tabs */}
          <div className="tab-bar">
            {tabs.map((t, i) => (
              <button key={i} className={`tab-btn${tab === i ? " active" : ""}`} onClick={() => setTab(i)}>
                {t.icon} {t.label}
                {t.badge != null && (
                  <span className={`tab-badge${t.badgeCls ? " "+t.badgeCls : ""}`}>{t.badge}</span>
                )}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="modal-body">

            {/* TAB 0: Overview */}
            {tab === 0 && (
              <div className="panel-grid">
                <div className="panel-card">
                  <div className="panel-card-title">Company Details</div>
                  <InfoRow label="GST Number"        value={c.gst_number}         icon={Ico.verified} />
                  <InfoRow label="PAN Number"        value={c.pan_number} />
                  <InfoRow label="Registration No."  value={c.registration_number} />
                  <InfoRow label="Industry"          value={c.industry_type} />
                  <InfoRow label="Company Email"     value={c.company_email}       icon={Ico.email} />
                  <InfoRow label="Phone"             value={c.phone}               icon={Ico.phone} />
                  <InfoRow label="Website"           value={c.website}             icon={Ico.globe} />
                </div>
                <div>
                  <div className="panel-card" style={{ marginBottom:14 }}>
                    <div className="panel-card-title">Address & Contact</div>
                    <InfoRow label="Address" value={[c.address_line1,c.address_line2,c.landmark].filter(Boolean).join(", ")} icon={Ico.pin} />
                    <InfoRow label="City / State" value={[c.billing_city,c.billing_state,c.billing_country].filter(Boolean).join(", ")} />
                    <InfoRow label="Pincode" value={c.pincode} />
                    <div style={{ height:1, background:"#F1F5F9", margin:"10px 0" }} />
                    <InfoRow label="Contact Person" value={c.contact_person_name}  icon={Ico.person} />
                    <InfoRow label="Designation"    value={c.contact_person_role} />
                    <InfoRow label="Contact Email"  value={c.contact_person_email} />
                    <InfoRow label="Contact Phone"  value={c.contact_person_phone} />
                  </div>
                  {c.notes && (
                    <div className="panel-card">
                      <div className="panel-card-title">Notes</div>
                      <div style={{ fontSize:13.5, color:"#1E293B", lineHeight:1.7 }}>{c.notes}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 1: Deals */}
            {tab === 1 && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                  <span style={{ fontWeight:700, fontSize:15, color:"#0F172A" }}>Active Deals</span>
                  <button className="btn-primary btn-blue-sm">{Ico.plus} New Deal</button>
                </div>
                {loading ? <Spinner /> : deals.length === 0 ? (
                  <div className="empty-state"><div className="empty-icon">🤝</div>No deals found for this company.</div>
                ) : deals.map(deal => {
                  const stage    = deal.stage || deal.deal_stage || "";
                  const prob     = deal.probability ?? deal.close_probability ?? 0;
                  const owner    = deal.owner_name || deal.assigned_to || "—";
                  const closeDate = deal.close_date ? new Date(deal.close_date).toLocaleDateString("en-IN",{month:"short",year:"numeric"}) : "—";
                  const amount   = deal.amount != null ? `₹${parseFloat(deal.amount).toLocaleString("en-IN")}` : "—";
                  return (
                    <div key={deal.id} className="deal-card">
                      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:16 }}>
                        <div style={{ flex:1 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                            <span style={{ fontWeight:700, fontSize:14, color:"#0F172A" }}>{deal.deal_name || deal.name || "—"}</span>
                            <span className="badge" style={{ background:(stageColor[stage]||"#64748B")+"18", color:stageColor[stage]||"#64748B", fontSize:10.5 }}>{stage}</span>
                          </div>
                          <div style={{ fontSize:12, color:"#64748B", marginBottom:10 }}>Owner: {owner} · Close: {closeDate}</div>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <div className="progress-wrap">
                              <div className="progress-bar" style={{ width:`${prob}%`, background: prob===100?"#10B981":"#3B82F6" }} />
                            </div>
                            <span style={{ fontSize:11, color:"#64748B", fontWeight:600, minWidth:32 }}>{prob}%</span>
                          </div>
                        </div>
                        <div style={{ textAlign:"right" }}>
                          <div style={{ fontWeight:800, fontSize:16, color:"#1a237e" }}>{amount}</div>
                          <button className="act-btn edit" style={{ marginTop:6 }}>{Ico.edit}</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: Leads */}
            {tab === 2 && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                  <span style={{ fontWeight:700, fontSize:15, color:"#0F172A" }}>Associated Leads</span>
                  <button className="btn-primary btn-blue-sm">{Ico.plus} New Lead</button>
                </div>
                {loading ? <Spinner /> : leads.length === 0 ? (
                  <div className="empty-state"><div className="empty-icon">📊</div>No leads found for this company.</div>
                ) : (
                  <div style={{ background:"#fff", borderRadius:12, border:"1px solid #E2E8F0", overflow:"hidden" }}>
                    <table className="leads-table">
                      <thead>
                        <tr>{["Name","Source","Lead Score","Status","Date"].map(h => <th key={h}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {leads.map(lead => {
                          const score  = lead.lead_score ?? lead.score ?? 0;
                          const status = lead.lead_status || lead.status || "New";
                          const src    = lead.lead_source || lead.source || "—";
                          const name   = lead.first_name ? `${lead.first_name} ${lead.last_name||""}`.trim() : lead.name || "—";
                          const date   = lead.created_at ? new Date(lead.created_at).toLocaleDateString("en-IN",{day:"2-digit",month:"short"}) : "—";
                          return (
                            <tr key={lead.id}>
                              <td style={{ fontWeight:600 }}>{name}</td>
                              <td>{src}</td>
                              <td>
                                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                  <div className="progress-wrap" style={{ maxWidth:60 }}>
                                    <div className="progress-bar" style={{ width:`${score}%`, background: score>80?"#10B981":score>60?"#3B82F6":"#F59E0B" }} />
                                  </div>
                                  <span style={{ fontSize:12, fontWeight:700, color:"#0F172A" }}>{score}</span>
                                </div>
                              </td>
                              <td>
                                <span className="badge" style={{ background: status==="Hot"?"#FEE2E2":status==="Qualified"?"#DCFCE7":"#DBEAFE", color: status==="Hot"?"#991B1B":status==="Qualified"?"#166534":"#1D4ED8", fontSize:10.5 }}>{status}</span>
                              </td>
                              <td style={{ color:"#64748B" }}>{date}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Tasks */}
            {tab === 3 && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                  <span style={{ fontWeight:700, fontSize:15, color:"#0F172A" }}>Tasks</span>
                  {/* FIX 3: wired onClick */}
                  <button className="btn-primary btn-blue-sm" onClick={() => { setTaskForm(emptyTaskForm); setNewTaskOpen(true); }}>
                    {Ico.plus} New Task
                  </button>
                </div>
                {loading ? <Spinner /> : tasks.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">✅</div>
                    No tasks found for this company.
                    <div style={{ marginTop:14 }}>
                      <button className="btn-primary btn-indigo" style={{ margin:"0 auto" }}
                        onClick={() => { setTaskForm(emptyTaskForm); setNewTaskOpen(true); }}>
                        {Ico.plus} Add First Task
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                    {tasks.map(task => {
                      const priority   = task.priority || "Medium";
                      const taskStatus = task.status || task.task_status || "Pending";
                      const dueDate    = task.due_date ? new Date(task.due_date).toLocaleDateString("en-IN",{day:"2-digit",month:"short"}) : task.due || "—";
                      const assignee   = task.assigned_to_name || task.assignee || task.assigned_to || "—";
                      return (
                        <div key={task.id} className="deal-card" style={{ marginBottom:0 }}>
                          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:10 }}>
                            <div style={{ flex:1 }}>
                              <div style={{ fontWeight:600, fontSize:13, color:"#0F172A", marginBottom:6, textDecoration:taskStatus==="Done"?"line-through":"none", opacity:taskStatus==="Done"?0.5:1 }}>
                                {task.task_title || task.title || "—"}
                              </div>
                              <div style={{ display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
                                <span className="badge" style={{ background:priorityColor[priority]+"18", color:priorityColor[priority], fontSize:10 }}>{priority}</span>
                                <span className="badge" style={{ background:(taskStatusColor[taskStatus]||"#94A3B8")+"18", color:taskStatusColor[taskStatus]||"#94A3B8", fontSize:10 }}>{taskStatus}</span>
                                <span style={{ fontSize:10.5, color:"#94A3B8" }}>Due {dueDate}</span>
                              </div>
                            </div>
                            <div style={{ width:26, height:26, borderRadius:6, background:"#3B82F6", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:"#fff", flexShrink:0 }}>
                              {(assignee.charAt(0)||"?").toUpperCase()}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Alerts */}
            {tab === 4 && (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                  <span style={{ fontWeight:700, fontSize:15, color:"#0F172A" }}>Alerts & Notifications</span>
                  {activeAlerts.length > 0 && <span className="badge" style={{ background:"#FEE2E2", color:"#DC2626" }}>{activeAlerts.length} Active</span>}
                </div>
                {loading ? <Spinner /> : activeAlerts.length === 0 ? (
                  <div className="empty-state"><div className="empty-icon">🔔</div>No alerts for this company.</div>
                ) : activeAlerts.map(alert => {
                  const type = alert.alert_type || alert.type || "info";
                  const cfg  = alertCfg[type] || alertCfg.info;
                  const msg  = alert.alert_message || alert.message || alert.msg || "—";
                  const time = alert.created_at ? new Date(alert.created_at).toLocaleDateString("en-IN") : alert.time || "";
                  return (
                    <div key={alert.id} className="alert-card" style={{ background:cfg.bg, borderColor:cfg.border }}>
                      <div className="alert-icon-wrap" style={{ background:cfg.iconBg }}>{cfg.ico}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:13, fontWeight:600, color:"#0F172A", lineHeight:1.4 }}>{msg}</div>
                        <div style={{ fontSize:11, color:"#94A3B8", marginTop:3 }}>{time}</div>
                      </div>
                      <button className="act-btn" style={{ color:"#94A3B8", border:"none", padding:4 }}>{Ico.x}</button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 5: Payment */}
            {tab === 5 && (
              <div className="panel-grid">
                <div className="panel-card">
                  <div className="panel-card-title">Payment Configuration</div>
                  <div className="info-row"><span className="info-row-icon">{Ico.pay}</span><div><div className="info-row-label">Payment Mode</div><div className="info-row-value">{c.preferred_payment_mode || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Payment Terms</div><div className="info-row-value">{c.payment_terms || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Collection Type</div><div className="info-row-value">{c.payment_collection_type || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Billing Cycle</div><div className="info-row-value">{c.billing_cycle || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Currency</div><div className="info-row-value">{c.currency_type || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Due Days</div><div className="info-row-value">{c.payment_due_days ? `${c.payment_due_days} days` : "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Credit Limit</div><div className="info-row-value">{c.credit_limit ? `₹${parseFloat(c.credit_limit).toLocaleString("en-IN")}` : "—"}</div></div></div>
                </div>
                <div className="panel-card">
                  <div className="panel-card-title">Tax & Bank</div>
                  <div className="info-row"><div><div className="info-row-label">Tax Config</div><div className="info-row-value">{c.tax_configuration || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">TDS Applicable</div><div className="info-row-value">{c.tds_applicable ? `Yes — ${c.tds_percentage||0}%` : "No"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Late Fee</div><div className="info-row-value">{c.late_fee_applicable ? `Yes — ${c.late_fee_percentage||0}%` : "No"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Discount Eligible</div><div className="info-row-value">{c.discount_eligibility ? "Yes" : "No"}</div></div></div>
                  <div style={{ height:1, background:"#F1F5F9", margin:"8px 0" }} />
                  <div className="info-row"><span className="info-row-icon">{Ico.bank}</span><div><div className="info-row-label">Bank Name</div><div className="info-row-value">{c.bank_name || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Account No.</div><div className="info-row-value">{c.account_number ? "••••"+c.account_number.slice(-4) : "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">IFSC</div><div className="info-row-value">{c.ifsc_code || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">UPI ID</div><div className="info-row-value">{c.upi_id || "—"}</div></div></div>
                  <div style={{ height:1, background:"#F1F5F9", margin:"8px 0" }} />
                  <div className="info-row"><div><div className="info-row-label">Default Holiday Calendar</div><div className="info-row-value">{c.default_holiday_calendar_name || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Location Calendar</div><div className="info-row-value">{c.default_location_calendar_name || "—"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Calendar Applicability</div><div className="info-row-value">{c.calendar_applicability || "COMPANY_WIDE"}</div></div></div>
                  <div className="info-row"><div><div className="info-row-label">Timezone</div><div className="info-row-value">{c.time_zone || resolvePreference(null, loadPreferenceFromStorage()).timezone || "—"}</div></div></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FIX 3: New Task Modal rendered via portal at root level */}
      <NewTaskModal
        open={newTaskOpen}
        form={taskForm}
        setForm={setTaskForm}
        onClose={() => setNewTaskOpen(false)}
        onSave={saveTask}
        saving={taskSaving}
      />
    </>
  );
}

// ─── COMPANY FORM MODAL ───────────────────────────────────────────────────────
function CompanyModal({ open, edit, form, setForm, errors, setErrors, onClose, onSave, saving,
  countryList, stateList, statesLoading, dialogTab, setDialogTab, holidayCalendars = [], globalTimezone = "" }) {
  const COMPANY_TYPES    = getDropdownValues("COMPANY_TYPE");
  const INDUSTRY_TYPES   = getDropdownValues("INDUSTRY");
  const CURRENCY_TYPES   = getDropdownValues("CURRENCY");
  const PAYMENT_TERMS    = getDropdownValues("PAYMENT_TERMS");
  const PAYMENT_MODES    = getDropdownValues("PAYMENT_MODE");
  const COLLECTION_TYPES = getDropdownValues("COLLECTION_TYPE");
  const BILLING_CYCLES   = getDropdownValues("BILLING_CYCLE");
  const TAX_CONFIGS      = getDropdownValues("TAX_CONFIGURATION");
  const DISCOUNT_SCHEMES = getDropdownValues("DISCOUNT_SCHEME");
  const STATUS_OPTIONS   = getDropdownValues("COMPANY_STATUS");

  if (!open) return null;

  const ch = e => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setForm(p => ({ ...p, [name]: val }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: "" }));
  };
  const csl = (k, v) => { setForm(p => ({ ...p, [k]: v })); if (errors[k]) setErrors(p => ({ ...p, [k]: "" })); };

  const showBank   = ["Bank Transfer","NEFT","RTGS"].includes(form.preferred_payment_mode);
  const showUPI    = form.preferred_payment_mode === "UPI";
  const showCheque = form.preferred_payment_mode === "Cheque";

  const FI  = (name, placeholder, extra = {}) => (
    <input className={`form-input${errors[name] ? " err" : ""}`} name={name}
      value={form[name] ?? ""} placeholder={placeholder} onChange={ch} {...extra} />
  );
  const FS  = (name, options, placeholder) => (
    <select className={`form-select${errors[name] ? " err" : ""}`} name={name}
      value={form[name] || ""} onChange={ch}>
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
  const FTA = (name, placeholder, rows = 3) => (
    <textarea className="form-textarea" name={name} value={form[name] ?? ""}
      placeholder={placeholder} onChange={ch} rows={rows} />
  );

  const formTabs = [
    { icon:"🏢", label:"Company Info" },
    { icon:"📍", label:"Address & Contact" },
    { icon:"🧾", label:"Tax & Billing" },
    { icon:"💳", label:"Payment Config" },
    { icon:"🏦", label:"Bank Details" },
    { icon:"📄", label:"Documents & Notes" },
  ];

  // Full page (no popup overlay)
  if (!open) return null;
  return (
    <div className="co-fullpage">
      {/* Header */}
      <div className="fullpage-hdr">
        <div className="fullpage-hdr-left">
          <div className="fullpage-hdr-icon">🏢</div>
          <div>
            <div className="fullpage-hdr-title">{edit ? "Edit Company" : "Add New Company"}</div>
            <div className="fullpage-hdr-sub">{edit ? "Update company profile" : "Register a new company"}</div>
          </div>
        </div>
        <button className="fullpage-close" onClick={onClose}>{Ico.x}</button>
      </div>
      <div className="fullpage-body">
        <button className="fullpage-back-btn" onClick={onClose}>← Back to Companies</button>
        <div style={{ height:16 }} />

        {/* Tabs */}
        <div className="tab-bar">
          {formTabs.map((t, i) => (
            <button key={i} className={`tab-btn${dialogTab === i ? " active" : ""}`} onClick={() => setDialogTab(i)}>
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="modal-body">

          {/* TAB 0: Company Info */}
          {dialogTab === 0 && (
            <>
              <SecDiv label="Basic Information" color="#1a237e" />
              <div className="form-grid-2">
                <FG label="Company Name" req err={errors.company_name}>{FI("company_name","Enter company name")}</FG>
                <FG label="Company Code">{FI("company_code","e.g. ACME-001")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Company Type" req err={errors.company_type}>{FS("company_type",COMPANY_TYPES,"Select type")}</FG>
                <FG label="Industry Type">{FS("industry_type",INDUSTRY_TYPES,"Select industry")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Registration Number (CIN)" err={errors.registration_number}>{FI("registration_number","e.g. U67120MH2009PLC191417")}</FG>
                <FG label="GST Number" req err={errors.gst_number}>{FI("gst_number","e.g. 27AAPFU0939F1ZV")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="PAN Number" err={errors.pan_number}>{FI("pan_number","e.g. AAPFU0939F")}</FG>
                <FG label="Status" req err={errors.status}>{FS("status",STATUS_OPTIONS,"Select status")}</FG>
              </div>

              <SecDiv label="Contact Information" color="#1a237e" />
              <div className="form-grid-2">
                <FG label="Company Phone" req err={errors.phone}>
                  <div className="form-input-wrap">
                    <span className="form-input-icon">{Ico.phone}</span>
                    <input className={`form-input form-input-icon-pad${errors.phone?" err":""}`}
                      name="phone" value={form.phone ?? ""} placeholder="+91 XXXXX XXXXX" onChange={ch} />
                  </div>
                </FG>
                <FG label="Alternate Phone">
                  <div className="form-input-wrap">
                    <span className="form-input-icon">{Ico.phone}</span>
                    <input className="form-input form-input-icon-pad" name="alternate_phone" value={form.alternate_phone ?? ""} placeholder="+91 XXXXX XXXXX" onChange={ch} />
                  </div>
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="Company Email">
                  <div className="form-input-wrap">
                    <span className="form-input-icon">{Ico.email}</span>
                    <input className="form-input form-input-icon-pad" name="company_email" value={form.company_email ?? ""} placeholder="official@company.com" onChange={ch} />
                  </div>
                </FG>
                <FG label="Website">
                  <div className="form-input-wrap">
                    <span className="form-input-icon">{Ico.globe}</span>
                    <input className="form-input form-input-icon-pad" name="website" value={form.website ?? ""} placeholder="https://company.com" onChange={ch} />
                  </div>
                </FG>
              </div>
            </>
          )}

          {/* TAB 1: Address & Contact */}
          {dialogTab === 1 && (
            <>
              <SecDiv label="Company Address" color="#0891B2" />
              <div className="form-grid-2">
                <FG label="Address Line 1" req err={errors.address_line1}>{FI("address_line1","Street / Building / Area")}</FG>
                <FG label="Address Line 2">{FI("address_line2","Apartment / Suite / Floor")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Landmark">{FI("landmark","Nearby landmark")}</FG>
                <FG label="Pincode">{FI("pincode","Postal code")}</FG>
              </div>
              {/* FIX 2: AC with portal — works inside overflow:hidden containers */}
              <div className="form-grid-2">
                <FG label="Country">
                  <AC
                    value={form.billing_country || ""}
                    options={countryList}
                    onChange={v => { csl("billing_country", v); csl("billing_state",""); csl("billing_city",""); }}
                    placeholder="Search country…"
                    iconLeft={Ico.pin}
                  />
                </FG>
                <FG label="State">
                  <AC
                    value={form.billing_state || ""}
                    options={stateList}
                    onChange={v => { csl("billing_state", v); csl("billing_city",""); }}
                    placeholder={statesLoading ? "Loading…" : "Search state…"}
                    disabled={!form.billing_country || statesLoading}
                    iconLeft={Ico.pin}
                  />
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="City">{FI("billing_city","City name")}</FG>
                <span />
              </div>

              <SecDiv label="Contact Person" color="#0891B2" />
              <div className="form-grid-2">
                <FG label="Contact Person Name" req err={errors.contact_person_name}>{FI("contact_person_name","Full name")}</FG>
                <FG label="Contact Person Role">{FI("contact_person_role","e.g. Manager, Director")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Contact Person Email">{FI("contact_person_email","contact@company.com")}</FG>
                <FG label="Contact Person Phone">{FI("contact_person_phone","+91 XXXXX XXXXX")}</FG>
              </div>
            </>
          )}

          {/* TAB 2: Tax & Billing */}
          {dialogTab === 2 && (
            <>
              <SecDiv label="Tax Configuration" color="#059669" />
              <div className="form-grid-2">
                <FG label="Tax Configuration">{FS("tax_configuration",TAX_CONFIGS,"Select tax config")}</FG>
                <div style={{ display:"flex", alignItems:"center", paddingTop:18 }}>
                  <Toggle name="tds_applicable" label="TDS Applicable" checked={form.tds_applicable} onChange={ch} />
                </div>
              </div>
              {form.tds_applicable && (
                <div className="form-grid-2">
                  <FG label="TDS Percentage">{FI("tds_percentage","e.g. 10")}</FG>
                  <span />
                </div>
              )}
              <SecDiv label="Billing Preferences" color="#059669" />
              <div className="form-grid-2">
                <FG label="Invoice Prefix">{FI("invoice_prefix","e.g. INV-ACME")}</FG>
                <FG label="Currency Type">{FS("currency_type",CURRENCY_TYPES,"Select currency")}</FG>
              </div>
              <div style={{ marginBottom:14 }}>
                <Toggle name="billing_same_as_company" label="Billing address same as company address" checked={form.billing_same_as_company} onChange={ch} />
              </div>
              {!form.billing_same_as_company && (
                <div className="form-grid-1">
                  <FG label="Shipping Address">{FTA("shipping_address","Full delivery/shipping address",3)}</FG>
                </div>
              )}
              <SecDiv label="Calendar & Timezone Configuration" color="#2563EB" />
              <div className="form-grid-2">
                <FG label="Default Holiday Calendar">
                  <select
                    className="form-select"
                    value={form.default_holiday_calendar_id || ""}
                    onChange={e => {
                      const id = e.target.value;
                      const cal = holidayCalendars.find(c => String(c.id) === String(id));
                      setForm(p => ({
                        ...p,
                        default_holiday_calendar_id: id ? Number(id) : null,
                        default_holiday_calendar_name: cal ? cal.calendarName : "",
                      }));
                    }}
                  >
                    <option value="">-- Select Default Holiday Calendar --</option>
                    {holidayCalendars.map(cal => (
                      <option key={cal.id} value={cal.id}>
                        {cal.calendarName} ({cal.calendarYear}) {cal.city ? `— ${cal.city}` : ""}
                      </option>
                    ))}
                  </select>
                </FG>
                <FG label="Default Location Calendar (Optional)">
                  <select
                    className="form-select"
                    value={form.default_location_calendar_id || ""}
                    onChange={e => {
                      const id = e.target.value;
                      const cal = holidayCalendars.find(c => String(c.id) === String(id));
                      setForm(p => ({
                        ...p,
                        default_location_calendar_id: id ? Number(id) : null,
                        default_location_calendar_name: cal ? cal.calendarName : "",
                      }));
                    }}
                  >
                    <option value="">-- Optional Location Calendar --</option>
                    {holidayCalendars.map(cal => (
                      <option key={cal.id} value={cal.id}>
                        {cal.calendarName} ({cal.calendarYear})
                      </option>
                    ))}
                  </select>
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="Calendar Applicability">
                  <select
                    className="form-select"
                    value={form.calendar_applicability || "COMPANY_WIDE"}
                    onChange={e => setForm(p => ({ ...p, calendar_applicability: e.target.value }))}
                  >
                    <option value="COMPANY_WIDE">Company-Wide Default</option>
                    <option value="BRANCH_SPECIFIC">Branch / Region Specific</option>
                    <option value="LOCATION_OVERRIDE">Location Override Allowed</option>
                  </select>
                </FG>
                <FG label="Resolved Timezone (Global Settings)">
                  <input
                    className="form-input"
                    readOnly
                    value={form.time_zone || globalTimezone}
                    style={{ background: "#F1F5F9", color: "#334155", cursor: "not-allowed", fontWeight: 600 }}
                  />
                </FG>
              </div>
            </>
          )}

          {/* TAB 3: Payment Config */}
          {dialogTab === 3 && (
            <>
              <SecDiv label="Payment Configuration" color="#7C3AED" />
              <div className="form-grid-2">
                <FG label="Preferred Payment Mode" req err={errors.preferred_payment_mode}>
                  {FS("preferred_payment_mode",PAYMENT_MODES,"Select payment mode")}
                </FG>
                <FG label="Payment Terms" req err={errors.payment_terms}>
                  {FS("payment_terms",PAYMENT_TERMS,"Select terms")}
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="Payment Collection Type">{FS("payment_collection_type",COLLECTION_TYPES,"Select collection type")}</FG>
                <FG label="Billing Cycle">{FS("billing_cycle",BILLING_CYCLES,"Select cycle")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Payment Due Days">{FI("payment_due_days","No. of days (e.g. 30)")}</FG>
                <FG label="Credit Limit (₹)">{FI("credit_limit","e.g. 500000")}</FG>
              </div>

              <SecDiv label="Discount & Late Fee" color="#7C3AED" />
              <div style={{ display:"flex", gap:28, marginBottom:14 }}>
                <Toggle name="late_fee_applicable"  label="Late Fee Applicable" checked={form.late_fee_applicable}  onChange={ch} />
                <Toggle name="discount_eligibility" label="Discount Eligible"   checked={form.discount_eligibility} onChange={ch} />
              </div>
              {(form.late_fee_applicable || form.discount_eligibility) && (
                <div className="form-grid-2">
                  {form.late_fee_applicable  && <FG label="Late Fee Percentage (%)">{FI("late_fee_percentage","e.g. 1.5")}</FG>}
                  {form.discount_eligibility && <FG label="Discount Scheme">{FS("discount_scheme",DISCOUNT_SCHEMES,"Select scheme")}</FG>}
                </div>
              )}

              {showBank && (
                <>
                  <SecDiv label="Bank Transfer Details" color="#7C3AED" />
                  <div className="form-grid-2">
                    <FG label="Bank Name">{FI("bank_name","e.g. HDFC Bank")}</FG>
                    <FG label="Account Number">{FI("account_number","Bank account number")}</FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="IFSC Code">{FI("ifsc_code","e.g. HDFC0001234")}</FG>
                    <FG label="Branch Name">{FI("branch_name","Bank branch")}</FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Account Holder Name">{FI("bank_account_name","Account holder")}</FG>
                    <span />
                  </div>
                </>
              )}
              {showUPI && (
                <>
                  <SecDiv label="UPI Details" color="#7C3AED" />
                  <div className="form-grid-2">
                    <FG label="UPI ID">{FI("upi_id","e.g. business@upi")}</FG>
                    <FG label="QR Code URL / Path">{FI("qr_code","URL or file path")}</FG>
                  </div>
                </>
              )}
              {showCheque && (
                <>
                  <SecDiv label="Cheque Details" color="#7C3AED" />
                  <div className="form-grid-2">
                    <FG label="Cheque Holder Name">{FI("cheque_holder_name","Name on cheque")}</FG>
                    <FG label="Bank Name">{FI("bank_name","e.g. SBI")}</FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Cheque Clearance Days">{FI("cheque_clearance_days","e.g. 3")}</FG>
                    <span />
                  </div>
                </>
              )}
            </>
          )}

          {/* TAB 4: Bank Details */}
          {dialogTab === 4 && (
            <>
              <SecDiv label="Primary Bank Account" color="#0891B2" />
              <div className="form-grid-2">
                <FG label="Account Holder Name">{FI("bank_account_name","Name on account")}</FG>
                <FG label="Bank Name">{FI("bank_name","e.g. HDFC Bank")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Account Number">{FI("account_number","Bank account number")}</FG>
                <FG label="IFSC / SWIFT Code">{FI("ifsc_code","e.g. HDFC0001234")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Branch Name">{FI("branch_name","Branch name")}</FG>
                <FG label="UPI ID">{FI("upi_id","business@upi")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="QR Code (URL or Path)">{FI("qr_code","Paste URL or upload path")}</FG>
                <span />
              </div>
            </>
          )}

          {/* TAB 5: Documents & Notes */}
          {dialogTab === 5 && (
            <>
              <SecDiv label="Documents" color="#D97706" />
              <div className="form-grid-2">
                <FG label="Company Logo URL">{FI("company_logo","Paste logo URL")}</FG>
                <FG label="Agreement Document URL">{FI("agreement_document","Paste document URL or path")}</FG>
              </div>
              <SecDiv label="Additional Information" color="#D97706" />
              <div className="form-grid-1">
                <FG label="Notes">{FTA("notes","Additional notes, remarks or instructions about this company",4)}</FG>
              </div>
              <SecDiv label="Legacy / SAP Fields" color="#D97706" />
              <div className="form-grid-2">
                <FG label="SAP Customer Name">{FI("sap_customer_name","SAP name")}</FG>
                <FG label="SAP Customer Code">{FI("sap_customer_code","SAP code")}</FG>
              </div>
              <div className="form-grid-2">
                <FG label="Company Owner">{FI("company_owner","Owner name")}</FG>
                <FG label="Description">{FI("description","Short description")}</FG>
              </div>
            </>
          )}
        </div>
        {saving && <div className="saving-bar" />}

        {/* Footer */}
        <div className="fullpage-footer">
          <div style={{ display:"flex", gap:8 }}>
            {dialogTab > 0 && <button className="btn-outline" onClick={() => setDialogTab(p => p-1)}>← Back</button>}
            {dialogTab < 5 && <button className="btn-outline" onClick={() => setDialogTab(p => p+1)}>Next →</button>}
          </div>
          <div className="modal-footer-right">
            <button className="btn-outline" onClick={onClose}>Cancel</button>
            <button className="btn-primary btn-indigo" onClick={onSave} disabled={saving}>
              {saving ? "Saving…" : edit ? "Update Company" : "Add Company"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// MAIN COMPONENT
const emptyForm = {
  id: null,
  company_name:"", company_code:"", company_type:"", registration_number:"",
  gst_number:"", pan_number:"", company_email:"", phone:"", alternate_phone:"",
  website:"", industry_type:"", status:"Active",
  address_line1:"", address_line2:"", landmark:"", billing_city:"",
  billing_state:"", billing_country:"", pincode:"",
  contact_person_name:"", contact_person_role:"", contact_person_email:"", contact_person_phone:"",
  tax_configuration:"", tds_applicable:false, tds_percentage:"",
  credit_limit:"", currency_type:"INR", payment_terms:"", preferred_payment_mode:"",
  payment_collection_type:"", billing_cycle:"", payment_due_days:"",
  late_fee_applicable:false, late_fee_percentage:"", discount_eligibility:false, discount_scheme:"",
  bank_account_name:"", bank_name:"", account_number:"", ifsc_code:"",
  branch_name:"", upi_id:"", qr_code:"", cheque_holder_name:"", cheque_clearance_days:"",
  billing_same_as_company:false, shipping_address:"", invoice_prefix:"",
  company_logo:"", agreement_document:"", notes:"",
  company_owner:"", sap_customer_name:"", sap_customer_code:"", products_:"", description:"",
  default_holiday_calendar_id:null, default_holiday_calendar_name:"",
  default_location_calendar_id:null, default_location_calendar_name:"",
  calendar_applicability:"COMPANY_WIDE", time_zone:"",
};

export default function Company() {
  const COMPANY_TYPES    = getDropdownValues("COMPANY_TYPE");
  const STATUS_OPTIONS   = getDropdownValues("COMPANY_STATUS");

  const [companies,     setCompanies]     = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [form,          setForm]          = useState(emptyForm);
  const [open,          setOpen]          = useState(false);
  const [edit,          setEdit]          = useState(false);
  const [dialogTab,     setDialogTab]     = useState(0);
  const [page,          setPage]          = useState(0);
  const [rpp,           setRpp]           = useState(10);
  const [order,         setOrder]         = useState("asc");
  const [by,            setBy]            = useState("company_name");
  const [q,             setQ]             = useState("");
  const [filterType,    setFilterType]    = useState("");
  const [filterStatus,  setFilterStatus]  = useState("");
  const [errors,        setErrors]        = useState({});
  const [confirmDel,    setConfirmDel]    = useState({ open:false, id:null, name:"" });
  const [viewDlg,       setViewDlg]       = useState({ open:false, company:null, tab:0 });
  const [countryList,   setCountryList]   = useState([]);
  const [stateList,     setStateList]     = useState([]);
  const [statesLoading, setStatesLoading] = useState(false);
  const [saving,        setSaving]        = useState(false);
  const [holidayCalendars, setHolidayCalendars] = useState([]);
  const [globalTimezone, setGlobalTimezone] = useState(() => resolvePreference(null, loadPreferenceFromStorage()).timezone);
  const { toast, notify, clearToast }     = useToast();

  const load = useCallback(async () => {
    try {
      const [r, cals, tzPref] = await Promise.all([
        api.get("/Company"),
        api.get("/sm/holiday-calendars/active").catch(() => ({ data: [] })),
        timezoneService.getPreferences().catch(() => null),
      ]);
      setCompanies(r.data || []);
      setHolidayCalendars(Array.isArray(cals?.data) ? cals.data : []);
      const tz = resolvePreference(tzPref, loadPreferenceFromStorage()).timezone;
      if (tz) setGlobalTimezone(tz);
    } catch { setCompanies([]); }
  }, []);

  const loadCountries = useCallback(async () => {
    setCountryList(getCountries());
  }, []);

  useEffect(() => { load(); loadCountries(); }, [load, loadCountries]);

  useEffect(() => {
    if (!form.billing_country) { setStateList([]); return; }
    setStatesLoading(false);
    setStateList(getStatesByCountry(form.billing_country));
  }, [form.billing_country]);

  const validate = () => {
    const e = {};
    if (!form.company_name.trim())        e.company_name = "Company name is required";
    if (!form.company_type)               e.company_type = "Company type is required";
    const gstErr = validateGST(form.gst_number);
    if (gstErr) e.gst_number = gstErr;
    const panErr = validatePAN(form.pan_number);
    if (panErr) e.pan_number = panErr;
    const cinErr = validateCIN(form.registration_number);
    if (cinErr) e.registration_number = cinErr;
    if (!form.contact_person_name.trim()) e.contact_person_name = "Contact person is required";
    const pErr = validatePhone(form.phone);
    if (pErr) e.phone = pErr;
    if (!form.address_line1.trim())       e.address_line1 = "Address is required";
    if (!form.preferred_payment_mode)     e.preferred_payment_mode = "Payment mode is required";
    if (!form.payment_terms)              e.payment_terms = "Payment terms required";
    if (!form.status)                     e.status = "Status is required";
    setErrors(e);
    if (Object.keys(e).length > 0) {
      if (e.company_name || e.company_type || e.gst_number || e.phone) setDialogTab(0);
      else if (e.address_line1 || e.contact_person_name) setDialogTab(1);
      else if (e.preferred_payment_mode || e.payment_terms) setDialogTab(3);
    }
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) { notify("Please fix form errors","error"); return; }
    setSaving(true);
    try {
      const payload = { ...form, time_zone: form.time_zone || globalTimezone };
      const savedRes = edit ? await api.put(`/Company/${form.id}`, payload) : await api.post("/Company", payload);
      const savedCompany = savedRes?.data || payload;
      if (payload.default_holiday_calendar_id && savedCompany?.id) {
        api.post("/calendar/company-mappings", {
          companyId: savedCompany.id,
          companyName: savedCompany.company_name || payload.company_name,
          calendarId: payload.default_holiday_calendar_id,
          calendarName: payload.default_holiday_calendar_name,
          locationCalendarId: payload.default_location_calendar_id || null,
          locationCalendarName: payload.default_location_calendar_name || "",
          applicability: payload.calendar_applicability || "COMPANY_WIDE",
          resolvedTimezone: payload.time_zone,
          isDefault: true,
          status: "ACTIVE",
        }).catch(() => {});
      }
      notify(edit ? "Company updated successfully" : "Company added successfully");
      setOpen(false);
      load();
    } catch { notify("Save failed. Please try again.","error"); }
    finally { setSaving(false); }
  };

  const doEdit = c => { setEdit(true); setForm({ ...emptyForm, ...c }); setErrors({}); setDialogTab(0); setOpen(true); };
  const doAdd  = () => { setEdit(false); setForm(emptyForm); setErrors({}); setDialogTab(0); setOpen(true); };
  const doView = c => setViewDlg({ open:true, company:c, tab:0 });
  const askDel = c => setConfirmDel({ open:true, id:c.id, name:c.company_name });
  const doDel  = async () => {
    try { await api.delete(`/Company/${confirmDel.id}`); notify("Company deleted","warning"); load(); }
    catch { notify("Delete failed","error"); }
    finally { setConfirmDel({ open:false, id:null, name:"" }); }
  };
  const sortCol = col => { setOrder(p => by===col && p==="asc" ? "desc" : "asc"); setBy(col); };

  const rows = useMemo(() => [...companies]
    .sort((a,b) => {
      const va = a[by]||"", vb = b[by]||"";
      return order==="asc" ? va.toString().localeCompare(vb.toString()) : vb.toString().localeCompare(va.toString());
    })
    .filter(c => {
      const sq = q.toLowerCase();
      const matchQ = !q ||
        (c.company_name||"").toLowerCase().includes(sq) ||
        (c.company_code||"").toLowerCase().includes(sq) ||
        (c.gst_number||"").toLowerCase().includes(sq) ||
        (c.billing_city||"").toLowerCase().includes(sq) ||
        (c.contact_person_name||"").toLowerCase().includes(sq);
      return matchQ && (!filterType||c.company_type===filterType) && (!filterStatus||c.status===filterStatus);
    }), [companies, order, by, q, filterType, filterStatus]);

  const paged      = rows.slice(page*rpp, page*rpp+rpp);
  const totalPages = Math.ceil(rows.length/rpp);

  const totalActive    = companies.filter(c => c.status==="Active").length;
  const totalSuspended = companies.filter(c => c.status==="Suspended").length;
  const totalInactive  = companies.filter(c => !c.status||c.status==="Inactive").length;

  const SortIcon = ({ col }) => (
    <span style={{ display:"inline-flex", marginLeft:3, opacity: by===col ? 1 : 0.35 }}>
      {by===col && order==="desc" ? Ico.sortup : Ico.sort}
    </span>
  );

  const kpis = [
    { label:"Total Companies", value:companies.length, sub:"All registered",      cls:"kpi-blue",   icon:"🏢" },
    { label:"Active",          value:totalActive,      sub:"Currently active",    cls:"kpi-green",  icon:"✅" },
    { label:"Inactive",        value:totalInactive,    sub:"Awaiting activation", cls:"kpi-orange", icon:"⏳" },
    { label:"Suspended",       value:totalSuspended,   sub:"Blocked accounts",    cls:"kpi-red",    icon:"🚫" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="co-app">

        {/* Header */}
        <div className="co-header">
          <div className="hdr-left">
            <div className="hdr-icon">{Ico.biz}</div>
            <div>
              <div className="hdr-title">Companies</div>
              <div className="hdr-sub">Manage all companies, billing &amp; payment profiles</div>
            </div>
          </div>
          <div className="hdr-right">
            <button className="btn-primary btn-indigo" onClick={doAdd}>{Ico.plus} Add Company</button>
          </div>
        </div>

        {open ? (
          <CompanyModal
            open={open} edit={edit} form={form} setForm={setForm}
            errors={errors} setErrors={setErrors}
            onClose={()=>setOpen(false)} onSave={save} saving={saving}
            countryList={countryList} stateList={stateList} statesLoading={statesLoading}
            dialogTab={dialogTab} setDialogTab={setDialogTab}
            holidayCalendars={holidayCalendars} globalTimezone={globalTimezone}
          />
        ) : (
          <>
            {/* KPI Cards */}
            <div className="kpi-row">
              {kpis.map((k,i) => (
                <div key={i} className={`kpi-card ${k.cls}`}>
                  <div style={{ position:"relative", zIndex:1 }}>
                    <div className="kpi-label">{k.label}</div>
                    <div className="kpi-value">{k.value}</div>
                    <div className="kpi-sub">{Ico.trend} {k.sub}</div>
                  </div>
                  <div className="kpi-icon">{k.icon}</div>
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="main-card">
          <div className="toolbar">
            <div className="toolbar-left">
              <span style={{ display:"flex", color:"#64748B" }}>{Ico.biz}</span>
              <span style={{ fontWeight:700, fontSize:14, color:"#0F172A" }}>All Companies</span>
              <span className="tbl-count">{rows.length}</span>
            </div>
            <div className="toolbar-filters">
              <select className="filter-select" value={filterType} onChange={e=>{setFilterType(e.target.value);setPage(0);}}>
                <option value="">All Types</option>
                {COMPANY_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
              <select className="filter-select" value={filterStatus} onChange={e=>{setFilterStatus(e.target.value);setPage(0);}}>
                <option value="">All Status</option>
                {STATUS_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
              <div className="search-wrap">
                <span className="search-icon">{Ico.search}</span>
                <input className="search-input" placeholder="Search companies…" value={q}
                  onChange={e=>{setQ(e.target.value);setPage(0);}} />
              </div>
            </div>
          </div>

          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th onClick={()=>sortCol("company_name")}>Company <SortIcon col="company_name" /></th>
                  <th onClick={()=>sortCol("company_type")}>Type <SortIcon col="company_type" /></th>
                  <th>GST No.</th>
                  <th onClick={()=>sortCol("billing_city")}>City <SortIcon col="billing_city" /></th>
                  <th>Contact Person</th>
                  <th>Payment Mode</th>
                  <th>Status</th>
                  <th style={{ textAlign:"right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-icon">🏢</div>
                      No companies found.{" "}
                      <span style={{ color:"#2563EB", cursor:"pointer", fontWeight:600 }} onClick={doAdd}>Add one?</span>
                    </div>
                  </td></tr>
                ) : paged.map(c => {
                  const color = gc(c.company_name);
                  return (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <div className="co-avatar-sq" style={{ width:38, height:38, fontSize:14, background:color }}>{gi(c.company_name)}</div>
                          <div>
                            <div style={{ fontWeight:700, fontSize:13.5, color:"#0F172A" }}>{c.company_name}</div>
                            <div style={{ fontSize:11.5, color:"#94A3B8" }}>{c.company_code || c.company_email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {c.company_type
                          ? <span className="badge" style={{ background:"#EFF6FF", color:"#2563EB" }}>{c.company_type}</span>
                          : "—"}
                      </td>
                      <td className="mono" style={{ color:"#475569" }}>{c.gst_number || "—"}</td>
                      <td>
                        <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                          {c.billing_country && <span style={{ color:"#94A3B8", display:"flex", fontSize:11 }}>{Ico.pin}</span>}
                          <span style={{ fontSize:13, color:"#475569" }}>{[c.billing_city,c.billing_state].filter(Boolean).join(", ") || "—"}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize:13, color:"#0F172A", fontWeight:500 }}>{c.contact_person_name || "—"}</div>
                        <div style={{ fontSize:11, color:"#94A3B8" }}>{c.contact_person_role || ""}</div>
                      </td>
                      <td>
                        {c.preferred_payment_mode
                          ? <span className="badge" style={{ background:"#F0FDF4", color:"#166534" }}>{c.preferred_payment_mode}</span>
                          : "—"}
                      </td>
                      <td><StatusBadge status={c.status || "Inactive"} /></td>
                      <td>
                        <div className="act-btns">
                          <button className="act-btn view" title="View Details" onClick={()=>doView(c)}>{Ico.eye}</button>
                          <button className="act-btn edit" title="Edit"         onClick={()=>doEdit(c)}>{Ico.edit}</button>
                          <AuditWhoButton iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(c)} />
                          <button className="act-btn del"  title="Delete"       onClick={()=>askDel(c)}>{Ico.trash}</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <span className="pagination-info">Rows per page:</span>
              <select className="rows-select" value={rpp} onChange={e=>{setRpp(+e.target.value);setPage(0);}}>
                {[5,10,20,50].map(n=><option key={n} value={n}>{n}</option>)}
              </select>
              <span className="pagination-info">
                {Math.min(page*rpp+1, rows.length)}–{Math.min((page+1)*rpp, rows.length)} of {rows.length}
              </span>
            </div>
            <div className="pagination-btns">
              <button className="pg-btn" disabled={page===0}            onClick={()=>setPage(0)}>«</button>
              <button className="pg-btn" disabled={page===0}            onClick={()=>setPage(p=>p-1)}>‹</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pg = Math.max(0, Math.min(page-2+i, totalPages-Math.min(5,totalPages)+i));
                return (
                  <button key={pg} className={`pg-btn${pg===page?" active":""}`} onClick={()=>setPage(pg)}>
                    {pg+1}
                  </button>
                );
              })}
              <button className="pg-btn" disabled={page>=totalPages-1} onClick={()=>setPage(p=>p+1)}>›</button>
              <button className="pg-btn" disabled={page>=totalPages-1} onClick={()=>setPage(totalPages-1)}>»</button>
            </div>
          </div>
        </div>
            </>
          )}

        {/* View Dialog remains popup */}
        <ViewDialog
          open={viewDlg.open} company={viewDlg.company}
          tab={viewDlg.tab} setTab={t=>setViewDlg(p=>({...p,tab:t}))}
          onClose={()=>setViewDlg(p=>({...p,open:false}))}
          onEdit={c=>{ setViewDlg(p=>({...p,open:false})); doEdit(c); }}
          notify={notify}
        />
        <ConfirmDelete
          open={confirmDel.open} name={confirmDel.name}
          onCancel={()=>setConfirmDel({open:false,id:null,name:""})}
          onConfirm={doDel}
        />
        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />

        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}
      </div>
    </>
  );
}