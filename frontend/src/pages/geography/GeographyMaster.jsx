import React, { useState, useEffect, useCallback } from "react";
import { CircularProgress } from "@mui/material";
import EditIcon   from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PublicIcon from "@mui/icons-material/Public";
import { geoApi } from "../../hooks/useGeography";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .geo-app {
    padding: 16px; margin: 0; width: 100%; max-width: 100%;
    font-family: 'DM Sans', sans-serif; color: #0F172A;
    background: #F0F4FA; min-height: 100vh;
  }

  /* ── Banner ── */
  .geo-banner {
    background: linear-gradient(135deg, #0A1628 0%, #0D3260 35%, #1A73E8 70%, #1557B0 100%);
    border-radius: 14px; padding: 22px 28px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: visible; margin-bottom: 16px;
    box-shadow: 0 10px 36px rgba(10,22,40,0.38);
    border: 1px solid rgba(255,255,255,0.06);
  }
  .geo-banner-deco { position:absolute; inset:0; border-radius:14px; overflow:hidden; pointer-events:none; z-index:0; }
  .geo-banner-deco::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,0.05); }
  .geo-banner-deco::after  { content:''; position:absolute; bottom:-40px; right:180px; width:140px; height:140px; border-radius:50%; background:rgba(26,115,232,0.15); }
  .banner-left  { display:flex; align-items:center; gap:18px; position:relative; z-index:1; }
  .banner-icon-wrap { width:52px; height:52px; background:rgba(255,255,255,0.12); border-radius:14px; display:flex; align-items:center; justify-content:center; border:1px solid rgba(255,255,255,0.18); color:#fff; font-size:26px; }
  .banner-title { font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.4px; }
  .banner-sub   { font-size:13px; color:rgba(255,255,255,0.6); margin-top:3px; }
  .banner-right { display:flex; align-items:center; gap:10px; position:relative; z-index:2; }
  .banner-date  { background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.2); border-radius:10px; padding:8px 16px; font-size:12px; font-weight:600; color:rgba(255,255,255,0.9); }

  /* ── KPI ── */
  .kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:16px; }
  .kpi { border-radius:12px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform 0.18s,box-shadow 0.18s; cursor:default; }
  .kpi:hover { transform:translateY(-2px); }
  .kpi.blue   { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 20px rgba(37,99,235,0.28); }
  .kpi.teal   { background:linear-gradient(135deg,#134E4A,#0D9488); box-shadow:0 4px 20px rgba(13,148,136,0.28); }
  .kpi.amber  { background:linear-gradient(135deg,#92400E,#D97706); box-shadow:0 4px 20px rgba(217,119,6,0.28); }
  .kpi.green  { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 20px rgba(5,150,105,0.28); }
  .kpi::after { content:''; position:absolute; right:-14px; bottom:-14px; width:64px; height:64px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-label  { font-size:9px; font-weight:700; color:rgba(255,255,255,0.65); text-transform:uppercase; letter-spacing:0.08em; margin-bottom:4px; }
  .kpi-value  { font-size:24px; font-weight:800; color:#fff; line-height:1; }
  .kpi-icon   { width:36px; height:36px; background:rgba(255,255,255,0.16); border-radius:10px; display:flex; align-items:center; justify-content:center; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); flex-shrink:0; }

  /* ── Layout ── */
  .geo-layout { display:flex; gap:0; background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 12px rgba(0,0,0,0.06); overflow:hidden; min-height:calc(100vh - 220px); }

  /* ── Sidebar ── */
  .geo-sidebar { width:210px; min-width:210px; background:#fff; border-right:1px solid #E8EDF5; display:flex; flex-direction:column; }
  .geo-sidebar-header { padding:18px 16px 10px; border-bottom:1px solid #F1F5F9; }
  .geo-sidebar-title  { font-size:14px; font-weight:800; color:#0F172A; display:flex; align-items:center; gap:8px; }
  .geo-sidebar-sub    { font-size:11px; color:#94A3B8; margin-top:3px; }
  .geo-sidebar-section { padding:10px 8px 4px; }
  .geo-sidebar-label  { font-size:9.5px; font-weight:800; color:#94A3B8; text-transform:uppercase; letter-spacing:0.1em; padding:0 8px; margin-bottom:4px; }
  .geo-sidebar-divider{ height:1px; background:#F1F5F9; margin:8px 12px; }

  .tab-btn {
    width:100%; display:flex; align-items:center; gap:9px; padding:9px 12px; border-radius:9px;
    font-family:'DM Sans',sans-serif; font-size:12.5px; font-weight:600; color:#475569;
    background:none; border:none; cursor:pointer; transition:all 0.14s; text-align:left;
    margin-bottom:2px;
  }
  .tab-btn:hover { background:#EFF6FF; color:#1D4ED8; }
  .tab-btn.active { background:linear-gradient(135deg,#EFF6FF,#DBEAFE); color:#1D4ED8; }
  .tab-icon-wrap { width:26px; height:26px; border-radius:7px; display:flex; align-items:center; justify-content:center; background:#F8FAFC; flex-shrink:0; font-size:14px; transition:all 0.14s; }
  .tab-btn.active .tab-icon-wrap { background:#1A73E8; color:#fff; }
  .tab-btn:hover .tab-icon-wrap  { background:#DBEAFE; }
  .tab-badge { background:#DBEAFE; color:#1D4ED8; font-size:10px; font-weight:700; padding:2px 7px; border-radius:20px; line-height:1.4; margin-left:auto; flex-shrink:0; }
  .tab-btn.active .tab-badge { background:#1A73E8; color:#fff; }

  /* ── Content ── */
  .geo-content { flex:1; min-width:0; background:#FAFBFD; }

  /* ── Section header ── */
  .sec-hdr { display:flex; justify-content:space-between; align-items:center; padding:14px 20px; border-bottom:1px solid #F1F5F9; }
  .sec-title { font-size:14px; font-weight:700; color:#0F172A; display:flex; align-items:center; gap:8px; }
  .sec-title-icon { width:30px; height:30px; background:linear-gradient(135deg,#EFF6FF,#DBEAFE); border-radius:8px; display:flex; align-items:center; justify-content:center; color:#1D4ED8; }
  .sec-right { display:flex; align-items:center; gap:10px; }

  /* ── Search ── */
  .search-wrap { position:relative; }
  .search-wrap svg { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:7px 12px 7px 34px; outline:none; width:220px; transition:border 0.15s; }
  .search-input:focus { border-color:#1A73E8; background:#fff; box-shadow:0 0 0 3px rgba(26,115,232,0.08); }
  .search-input::placeholder { color:#94A3B8; }

  /* ── Buttons ── */
  .btn-primary { background:#1A73E8; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; white-space:nowrap; }
  .btn-primary:hover { background:#1557B0; transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:7px 14px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  .btn-icon-sm { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:7px; transition:background 0.12s; }
  .btn-icon-sm:hover { background:#F1F5F9; }
  .btn-icon-sm.edit:hover { background:#EFF6FF; }
  .btn-icon-sm.del:hover  { background:#FEF2F2; }

  /* ── Table ── */
  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 16px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 16px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FAFBFF; }
  .mono { font-family:'DM Mono',monospace; font-size:11.5px; }
  .actions-cell { display:flex; gap:4px; align-items:center; }
  .num-cell { color:#CBD5E1; font-size:11px; }
  .name-cell { display:flex; align-items:center; gap:10px; }
  .name-av   { width:34px; height:34px; border-radius:9px; font-size:13px; font-weight:800; color:#fff; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .name-text { font-weight:700; font-size:13px; color:#0F172A; }
  .name-sub  { font-size:11px; color:#94A3B8; }

  /* ── Badges ── */
  .badge { display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .badge-green  { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .badge-red    { background:#FEF2F2; color:#DC2626; border:1px solid #FECACA; }
  .badge-blue   { background:#EFF6FF; color:#1D4ED8; border:1px solid #BFDBFE; }
  .badge-slate  { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .badge-dot    { width:5px; height:5px; border-radius:50%; }

  /* ── Modal ── */
  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.55); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(4px); padding:20px; }
  .modal-box { background:#fff; border-radius:18px; width:100%; box-shadow:0 24px 64px rgba(0,0,0,0.22); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; max-height:92vh; }
  .modal-box.sm { max-width:420px; }
  .modal-box.md { max-width:560px; }
  .modal-box.lg { max-width:680px; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-header { background:linear-gradient(135deg,#0A1628 0%,#0D3260 60%,#1A73E8 100%); padding:18px 22px; display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
  .modal-hdr-left  { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon  { width:38px; height:38px; background:rgba(255,255,255,0.14); border-radius:10px; display:flex; align-items:center; justify-content:center; color:#fff; border:1px solid rgba(255,255,255,0.2); font-size:18px; }
  .modal-hdr-title { font-size:14px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.55); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.6); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.12); color:#fff; }
  .modal-body   { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 22px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── Form ── */
  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .form-label span { color:#EF4444; margin-left:3px; }
  .form-input, .form-select {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff;
    border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 12px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s;
  }
  .form-input:focus, .form-select:focus { border-color:#1A73E8; box-shadow:0 0 0 3px rgba(26,115,232,0.09); }
  .form-input::placeholder { color:#94A3B8; }
  .form-input.error, .form-select.error { border-color:#EF4444 !important; }
  .field-error { font-size:10px; color:#EF4444; font-weight:600; margin-top:2px; }
  select.form-select {
    appearance:none;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; cursor:pointer;
  }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-full   { margin-bottom:14px; }
  .sec-divider { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:14px; display:flex; align-items:center; gap:8px; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }

  /* ── Delete dialog ── */
  .del-header { background:#FEF2F2; padding:24px; text-align:center; }
  .del-icon-wrap { width:52px; height:52px; border-radius:50%; background:#FEE2E2; display:flex; align-items:center; justify-content:center; margin:0 auto 12px; color:#DC2626; }
  .del-title { font-size:15px; font-weight:700; color:#1E293B; margin-bottom:4px; }
  .del-desc  { font-size:13px; color:#64748B; line-height:1.5; }
  .del-footer { padding:14px 20px; display:flex; gap:12px; border-top:1px solid #FEE2E2; }
  .btn-cancel { flex:1; background:#fff; color:#64748B; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:9px; border-radius:9px; border:1.5px solid #E2E8F0; cursor:pointer; transition:all 0.15s; }
  .btn-cancel:hover { background:#F8FAFC; }
  .btn-danger { flex:1; background:linear-gradient(135deg,#DC2626,#EF4444); color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px; border-radius:9px; border:none; cursor:pointer; }
  .btn-danger:hover { background:linear-gradient(135deg,#B91C1C,#DC2626); }
  .btn-spinner { width:13px; height:13px; border:2px solid rgba(255,255,255,0.35); border-top-color:#fff; border-radius:50%; animation:spin 0.6s linear infinite; flex-shrink:0; }

  /* ── Empty / Loading ── */
  .empty-state { text-align:center; padding:52px 20px; }
  .empty-icon-wrap { width:60px; height:60px; border-radius:14px; background:#F1F5F9; display:flex; align-items:center; justify-content:center; margin:0 auto 14px; color:#CBD5E1; }
  .empty-title { font-size:14px; font-weight:600; color:#94A3B8; margin-bottom:4px; }
  .loading-state { display:flex; align-items:center; justify-content:center; gap:8px; padding:48px 20px; color:#94A3B8; font-size:13px; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .spin-anim { animation:spin 0.8s linear infinite; display:inline-flex; }

  /* ── Snack toast ── */
  .toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 20px; border-radius:12px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.18); animation:toastIn 0.2s ease; display:flex; align-items:center; gap:8px; }
  .toast.success { background:#059669; color:#fff; }
  .toast.error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }

  /* ── Definition panel ── */
  .def-panel { padding:24px; max-width:700px; }
  .def-info-box { background:linear-gradient(135deg,#EFF6FF,#DBEAFE); border:1px solid #BFDBFE; border-radius:12px; padding:14px 18px; margin-bottom:22px; display:flex; gap:12px; align-items:flex-start; }
  .def-info-icon { font-size:20px; flex-shrink:0; margin-top:1px; }
  .def-info-text { font-size:12.5px; color:#1D4ED8; line-height:1.6; }
  .def-info-text strong { font-weight:700; }
  .def-section { margin-bottom:24px; }
  .def-section-title { font-size:11px; font-weight:800; color:#64748B; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:14px; display:flex; align-items:center; gap:8px; }
  .def-section-title::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .field-toggle-row { display:flex; align-items:center; justify-content:space-between; padding:12px 16px; border-radius:10px; background:#fff; border:1.5px solid #E2E8F0; margin-bottom:8px; transition:border 0.15s; }
  .field-toggle-row:hover { border-color:#BFDBFE; }
  .field-toggle-row.locked { opacity:0.6; }
  .field-toggle-left { display:flex; align-items:center; gap:12px; }
  .field-toggle-emoji { width:34px; height:34px; border-radius:9px; background:#F1F5F9; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; }
  .field-toggle-name { font-size:13px; font-weight:700; color:#0F172A; }
  .field-toggle-desc { font-size:11px; color:#94A3B8; margin-top:2px; }
  .toggle-switch { position:relative; width:40px; height:22px; flex-shrink:0; }
  .toggle-switch input { opacity:0; width:0; height:0; }
  .toggle-slider { position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background:#CBD5E1; border-radius:22px; transition:0.2s; }
  .toggle-slider::before { content:''; position:absolute; height:16px; width:16px; left:3px; bottom:3px; background:#fff; border-radius:50%; transition:0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.2); }
  input:checked + .toggle-slider { background:#1A73E8; }
  input:checked + .toggle-slider::before { transform:translateX(18px); }
  input:disabled + .toggle-slider { cursor:not-allowed; background:#94A3B8; }
  .locked-badge { font-size:10px; font-weight:700; background:#F1F5F9; color:#64748B; border:1px solid #E2E8F0; padding:2px 8px; border-radius:20px; }
  .custom-field-item { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
  .custom-field-item input { flex:1; font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 12px; outline:none; transition:border 0.15s; }
  .custom-field-item input:focus { border-color:#1A73E8; box-shadow:0 0 0 3px rgba(26,115,232,0.09); }
  .btn-icon-remove { background:none; border:none; cursor:pointer; width:30px; height:30px; display:flex; align-items:center; justify-content:center; border-radius:7px; color:#94A3B8; transition:all 0.12s; font-size:16px; flex-shrink:0; }
  .btn-icon-remove:hover { background:#FEF2F2; color:#DC2626; }
  .btn-add-field { display:flex; align-items:center; gap:6px; background:none; border:1.5px dashed #CBD5E1; color:#64748B; font-family:'DM Sans',sans-serif; font-size:12.5px; font-weight:600; padding:9px 16px; border-radius:9px; cursor:pointer; transition:all 0.15s; width:100%; margin-top:4px; }
  .btn-add-field:hover { border-color:#1A73E8; color:#1A73E8; background:#EFF6FF; }
  .def-save-bar { display:flex; align-items:center; justify-content:space-between; padding:16px 24px; border-top:1px solid #E2E8F0; background:#fff; position:sticky; bottom:0; }
  .def-save-note { font-size:11.5px; color:#94A3B8; }
  .def-save-note strong { color:#64748B; }
`;

const IcSearch = <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const IcPlus   = <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IcX      = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IcWarn   = <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

/* ─── Level config — only the 4 supported levels ─────────────────────── */


const avColors = ["#1D4ED8","#0D9488","#D97706","#059669"];
const avColor  = (s) => avColors[(s?.charCodeAt(0) || 0) % avColors.length];

/* ─── Small shared components ────────────────────────────────────────── */
function Badge({ children, color = "slate" }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}


function FG({ label, req, children, error }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span>*</span>}</label>
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
function FI({ name, value, onChange, placeholder, error, type }) {
  return <input className={`form-input${error ? " error" : ""}`} type={type || "text"} name={name} value={value || ""} onChange={onChange} placeholder={placeholder || ""}/>;
}
function FS({ value, onChange, options, placeholder, error }) {
  return (
    <select className={`form-select${error ? " error" : ""}`} value={value || ""} onChange={onChange}>
      <option value="">{placeholder || "Select…"}</option>
      {(options || []).map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
    </select>
  );
}

function Modal({ open, size = "md", onClose, iconEmoji, title, subtitle, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${size}`}>
        <div className="modal-header">
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">{iconEmoji}</div>
            <div>
              <div className="modal-hdr-title">{title}</div>
              {subtitle && <div className="modal-hdr-sub">{subtitle}</div>}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{IcX}</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

function DeleteDialog({ open, onClose, onConfirm, itemName }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box sm">
        <div className="del-header">
          <div className="del-icon-wrap">{IcWarn}</div>
          <div className="del-title">Delete Record?</div>
          <div className="del-desc"><strong>"{itemName}"</strong> will be permanently removed.</div>
        </div>
        <div className="del-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

function Toast({ msg, type, onHide }) {
  useEffect(() => {
    const t = setTimeout(onHide, 3000);
    return () => clearTimeout(t);
  }, [msg, onHide]);
  if (!msg) return null;
  return <div className={`toast ${type}`}>✓ {msg}</div>;
}

/* ─── Field Definition seed data ─────────────────────────────────────── */
const LOOKUP_OPTIONS = ["country", "state", "State/province", "city", "district", "zone", "ward", "locality"];
const TYPE_OPTIONS   = ["Text", "Number", "Date", "Dropdown", "Checkbox"];

function DefinitionTab({ showToast }) {
  const [fields, setFields]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [delTarget, setDelTarget] = useState(null);

  const emptyForm = { order:"", name:"", description:"", lookup:"", freefield:false, type:"" };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  // Load
  useEffect(() => {
    geoApi.getDefinition()
      .then(r => {
        const data = r.data || {};
        if (data.fieldDefinitions) {
          try { setFields(JSON.parse(data.fieldDefinitions)); } catch { setFields([]); }
        } else {
          setFields([]);
        }
      })
      .catch(() => setFields([]))
      .finally(() => setLoading(false));
  }, []);

  const sortedFields = [...fields].sort((a, b) => Number(a.order) - Number(b.order));

  const validateForm = () => {
    const e = {};
    if (!String(form.order).trim()) e.order = "Order is required";
    else if (isNaN(Number(form.order))) e.order = "Order must be a number";
    if (!form.name.trim()) e.name = "Name is required";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const openAdd = () => { setForm(emptyForm); setFormErrors({}); setEditRow(null); setAddOpen(true); };
  const openEdit = (row) => { setForm({ ...row }); setFormErrors({}); setEditRow(row); setAddOpen(true); };

  const persistFields = async (updatedFields) => {
    try {
      await geoApi.saveDefinition({ fieldDefinitions: JSON.stringify(updatedFields) });
      return true;
    } catch {
      return false;
    }
  };

  const submitForm = async () => {
    if (!validateForm()) return;
    setSaving(true);
    let updatedFields;
    if (editRow) {
      updatedFields = fields.map(f => f.id === editRow.id ? { ...f, ...form, order: Number(form.order) } : f);
    } else {
      const newId = Date.now();
      updatedFields = [...fields, { ...form, id: newId, order: Number(form.order) }];
    }
    const ok = await persistFields(updatedFields);
    setSaving(false);
    if (ok) {
      setFields(updatedFields);
      setAddOpen(false);
      showToast(editRow ? "Field updated successfully." : "Field added successfully.", "success");
    } else {
      showToast("Failed to save. Please try again.", "error");
    }
  };

  const confirmDelete = async () => {
    const updatedFields = fields.filter(f => f.id !== delTarget.id);
    setSaving(true);
    const ok = await persistFields(updatedFields);
    setSaving(false);
    if (ok) {
      setFields(updatedFields);
      setDelTarget(null);
      showToast("Field deleted successfully.", "success");
    } else {
      showToast("Failed to delete. Please try again.", "error");
    }
  };

  const ff = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    const ok = await persistFields(fields);
    setSaving(false);
    if (ok) {
      showToast("Geography field definition saved successfully.", "success");
    } else {
      showToast("Failed to save definition. Please try again.", "error");
    }
  };

  if (loading) {
    return <div className="loading-state"><CircularProgress size={18} sx={{ color:"#94A3B8" }}/> Loading definition…</div>;
  }

  return (
    <div>
      <div className="def-panel" style={{ maxWidth:"100%", padding:"20px 24px" }}>
        {/* Info box */}
        <div className="def-info-box">
          <div className="def-info-icon">ℹ️</div>
          <div className="def-info-text">
            <strong>Customer-specific configuration.</strong> Define geography fields here — set display order,
            lookup mappings, and whether a field is a free-text entry. Changes apply to{" "}
            <strong>all users in your organisation</strong>.
          </div>
        </div>

        {/* Table header row */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <div className="def-section-title" style={{ marginBottom:0 }}>Field Definitions</div>
          <button className="btn-primary" style={{ fontSize:12 }} onClick={openAdd}>
            {IcPlus} Add Field
          </button>
        </div>

        {/* Field definition table */}
        <div className="tbl-wrap" style={{ borderRadius:12, border:"1.5px solid #E2E8F0", overflow:"hidden", marginBottom:8 }}>
          <table style={{ width:"100%" }}>
            <thead>
              <tr>
                <th style={{ width:60 }}>Order</th>
                <th>Name</th>
                <th>Description</th>
                <th>Lookup</th>
                <th style={{ width:90, textAlign:"center" }}>Freefield</th>
                <th style={{ width:100 }}>Type</th>
                <th style={{ width:80 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedFields.map(row => (
                <tr key={row.id}>
                  <td>
                    <span className="mono" style={{ background:"#F1F5F9", padding:"2px 8px", borderRadius:6, fontSize:12, fontWeight:700, color:"#475569" }}>
                      {row.order}
                    </span>
                  </td>
                  <td>
                    <div className="name-cell">
                      <div className="name-av" style={{ background: avColor(row.name), width:28, height:28, fontSize:11, borderRadius:7 }}>
                        {row.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="name-text">{row.name}</span>
                    </div>
                  </td>
                  <td style={{ color:"#64748B", fontSize:12.5 }}>{row.description || <span style={{ color:"#CBD5E1" }}>—</span>}</td>
                  <td>
                    {row.lookup
                      ? <span className="badge badge-blue">{row.lookup}</span>
                      : <span style={{ color:"#CBD5E1", fontSize:12 }}>—</span>}
                  </td>
                  <td style={{ textAlign:"center" }}>
                    {row.freefield
                      ? <span className="badge badge-green"><span className="badge-dot" style={{ background:"#059669" }}/>Yes</span>
                      : <span className="badge badge-slate">No</span>}
                  </td>
                  <td>
                    {row.type
                      ? <span className="badge badge-slate">{row.type}</span>
                      : <span style={{ color:"#CBD5E1", fontSize:12 }}>—</span>}
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-icon-sm edit" title="Edit" onClick={() => openEdit(row)}>
                        <EditIcon sx={{ fontSize:16, color:"#1A73E8" }}/>
                      </button>
                      <button className="btn-icon-sm del" title="Delete" onClick={() => setDelTarget(row)}>
                        <DeleteIcon sx={{ fontSize:16, color:"#DC2626" }}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {sortedFields.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign:"center", padding:"32px 16px", color:"#94A3B8", fontSize:13 }}>
                    No field definitions yet. Click "Add Field" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sticky save bar */}
      <div className="def-save-bar">
        <div className="def-save-note">
          <strong>Scope:</strong> Changes apply to all users in your organisation only.
        </div>
        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving && <span className="btn-spinner"/>}
          Save Definition
        </button>
      </div>

      {/* Add / Edit Modal */}
      <Modal open={addOpen} size="md" onClose={() => setAddOpen(false)}
        iconEmoji="📋"
        title={editRow ? "Edit Field Definition" : "Add Field Definition"}
        subtitle={editRow ? "Update field details" : "Create a new geography field"}
        footer={
          <>
            <button className="btn-outline" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={submitForm}>
              {editRow ? "Save Changes" : "Add Field"}
            </button>
          </>
        }
      >
        <div className="form-grid-2">
          <FG label="Order" req error={formErrors.order}>
            <FI name="order" value={form.order} onChange={ff("order")} placeholder="e.g. 10" error={formErrors.order} type="number"/>
          </FG>
          <FG label="Name" req error={formErrors.name}>
            <FI name="name" value={form.name} onChange={ff("name")} placeholder="e.g. Country" error={formErrors.name}/>
          </FG>
        </div>
        <div className="form-full">
          <FG label="Description">
            <FI name="description" value={form.description} onChange={ff("description")} placeholder="e.g. Top-level geography"/>
          </FG>
        </div>
        <div className="form-grid-2">
          <FG label="Lookup">
            <FS value={form.lookup} onChange={ff("lookup")}
              options={LOOKUP_OPTIONS.map(o => ({ value:o, label:o }))}
              placeholder="Select lookup…"/>
          </FG>
          <FG label="Type">
            <FS value={form.type} onChange={ff("type")}
              options={TYPE_OPTIONS.map(o => ({ value:o, label:o }))}
              placeholder="Select type…"/>
          </FG>
        </div>
        <div className="form-full">
          <div style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", background:"#F8FAFC", borderRadius:9, border:"1.5px solid #E2E8F0" }}>
            <label className="toggle-switch">
              <input type="checkbox" checked={!!form.freefield}
                onChange={e => setForm(p => ({ ...p, freefield: e.target.checked }))}/>
              <span className="toggle-slider"/>
            </label>
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:"#0F172A" }}>Freefield</div>
              <div style={{ fontSize:11, color:"#94A3B8" }}>Enable for free-text input (no lookup required)</div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete dialog */}
      <DeleteDialog open={!!delTarget} onClose={() => setDelTarget(null)} onConfirm={confirmDelete}
        itemName={delTarget?.name}/>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════════════════════ */
export default function Geography() {
  const [toast, setToast] = useState({ msg:"", type:"success" });

  const hideToast  = useCallback(() => setToast({ msg:"", type:"success" }), []);
  const showToast  = useCallback((msg, type = "success") => setToast({ msg, type }), []);

  return (
    <>
      <style>{CSS}</style>
      <div className="geo-app">

        {/* ── Banner ── */}
        <div className="geo-banner">
          <div className="geo-banner-deco"/>
          <div className="banner-left">
            <div className="banner-icon-wrap">🌍</div>
            <div>
              <div className="banner-title">Geography</div>
              <div className="banner-sub">SURE CRM · Geography Field Configuration</div>
            </div>
          </div>
          <div className="banner-right">
            <div className="banner-date">
              {new Date().toLocaleDateString("en-IN", { weekday:"short", day:"2-digit", month:"short", year:"numeric" })}
            </div>
          </div>
        </div>

        {/* ── Main Layout ── */}
        <div className="geo-layout">
          <div className="geo-content">
            <DefinitionTab showToast={showToast}/>
          </div>
        </div>
      </div>

      <Toast msg={toast.msg} type={toast.type} onHide={hideToast}/>
    </>
  );
}