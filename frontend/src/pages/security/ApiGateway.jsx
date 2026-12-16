import React, { useEffect, useState, useCallback } from "react";
import { getDropdownValues } from "../../data/dropdownService";
import api from "../../api/api";

/* ═══════════════════════════════════════════════════════════════════
   CSS — same design system as StockTransfer / FSA / Leads
═══════════════════════════════════════════════════════════════════ */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;600&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  .gw-root {
    font-family: 'Plus Jakarta Sans', sans-serif;
    background: #EEF2F7;
    min-height: 100vh;
    padding: 20px;
    color: #0F172A;
  }

  /* ── BANNER ── */
  .gw-banner {
    background: linear-gradient(135deg, #312E81 0%, #4F46E5 50%, #6366F1 80%, #0891B2 100%);
    border-radius: 18px; padding: 22px 28px;
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 20px;
    box-shadow: 0 8px 32px rgba(79,70,229,.28);
    position: relative; overflow: hidden;
  }
  .gw-banner::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,.06); pointer-events:none; }
  .gw-banner::after  { content:''; position:absolute; bottom:-40px; right:120px; width:140px; height:140px; border-radius:50%; background:rgba(255,255,255,.04); pointer-events:none; }
  .gw-banner-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .gw-banner-icon  { width:50px; height:50px; background:rgba(255,255,255,.15); border-radius:14px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,.2); backdrop-filter:blur(8px); }
  .gw-banner-title { font-size:20px; font-weight:900; color:#fff; letter-spacing:-0.4px; line-height:1.2; }
  .gw-banner-sub   { font-size:12px; color:rgba(255,255,255,.65); margin-top:3px; }
  .gw-btn-add {
    background: #fff; color: #312E81;
    font-family: inherit; font-size: 13px; font-weight: 700;
    padding: 9px 18px; border-radius: 10px; border: none; cursor: pointer;
    display: flex; align-items: center; gap: 6px;
    box-shadow: 0 2px 8px rgba(0,0,0,.12); transition: all .18s;
    position: relative; z-index: 1;
  }
  .gw-btn-add:hover { transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,.18); }

  .gw-kpi-row { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-bottom:20px; }
  .gw-kpi { border-radius:12px; padding:12px 14px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform .2s; }
  .gw-kpi:hover { transform:translateY(-2px); }
  .gw-kpi::after { content:''; position:absolute; right:-14px; bottom:-14px; width:70px; height:70px; border-radius:50%; background:rgba(255,255,255,.08); pointer-events:none; }
  .gw-kpi.indigo  { background:linear-gradient(135deg,#312E81,#4F46E5); box-shadow:0 4px 16px rgba(79,70,229,.28); }
  .gw-kpi.emerald { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 16px rgba(5,150,105,.25); }
  .gw-kpi.violet  { background:linear-gradient(135deg,#4C1D95,#7C3AED); box-shadow:0 4px 16px rgba(124,58,237,.25); }
  .gw-kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,.72); text-transform:uppercase; letter-spacing:.08em; }
  .gw-kpi-value { font-size:24px; font-weight:900; color:#fff; line-height:1; margin:4px 0 2px; letter-spacing:-0.5px; }
  .gw-kpi-sub   { font-size:10px; color:rgba(255,255,255,.55); display:flex; align-items:center; gap:4px; }
  .gw-kpi-icon  { width:36px; height:36px; background:rgba(255,255,255,.16); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; position:relative; z-index:1; border:1px solid rgba(255,255,255,.2); flex-shrink:0; }

  /* ── MAIN CARD ── */
  .gw-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 10px rgba(0,0,0,.05); overflow:hidden; }
  .gw-toolbar { padding:12px 18px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .gw-toolbar-left { display:flex; align-items:center; gap:8px; }
  .gw-toolbar-title { font-size:13.5px; font-weight:700; color:#0F172A; }
  .gw-count-badge { background:#EDE9FE; color:#6366F1; font-size:10px; font-weight:700; padding:2px 8px; border-radius:20px; }
  .gw-toolbar-right { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }

  /* filter selects */
  .gw-filter-select {
    font-family:inherit; font-size:12.5px; color:#475569;
    background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:7px 28px 7px 10px; outline:none; cursor:pointer;
    appearance:none;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat:no-repeat; background-position:right 8px center;
    transition:all .15s;
  }
  .gw-filter-select:focus { border-color:#6366F1; background-color:#fff; box-shadow:0 0 0 3px rgba(99,102,241,.10); }

  /* search */
  .gw-search-wrap { position:relative; }
  .gw-search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .gw-search-input {
    font-family:inherit; font-size:13px; color:#0F172A;
    background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:8px 12px 8px 34px; outline:none; width:240px; transition:all .15s;
  }
  .gw-search-input::placeholder { color:#94A3B8; }
  .gw-search-input:focus { border-color:#6366F1; background:#fff; box-shadow:0 0 0 3px rgba(99,102,241,.10); }

  .gw-clear-btn {
    font-family:inherit; font-size:12px; color:#DC2626;
    background:#FEF2F2; border:1px solid #FECACA; border-radius:8px;
    padding:5px 12px; cursor:pointer; transition:all .15s; display:flex; align-items:center; gap:4px;
  }
  .gw-clear-btn:hover { background:#FEE2E2; }

  /* ── TABLE ── */
  .gw-tbl-wrap { overflow-x:auto; }
  .gw-tbl { width:100%; border-collapse:collapse; }
  .gw-tbl thead { background:#F8FAFC; }
  .gw-tbl th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  .gw-tbl th:first-child { padding-left:20px; }
  .gw-tbl td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  .gw-tbl td:first-child { padding-left:20px; }
  .gw-tbl tr:last-child td { border-bottom:none; }
  .gw-tbl tbody tr:hover td { background:#F5F3FF; }
  .gw-tbl-name { font-weight:700; font-size:13.5px; color:#0F172A; }
  .gw-tbl-mono { font-family:'JetBrains Mono',monospace; font-size:11.5px; color:#64748B; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:180px; }
  .gw-tbl-muted { font-size:12.5px; color:#64748B; }

  /* method badges */
  .gw-method-badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:800; padding:3px 9px; border-radius:6px; font-family:'JetBrains Mono',monospace; }

  /* status chips */
  .gw-chip { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .gw-chip.active   { background:#D1FAE5; color:#059669; border:1px solid #A7F3D0; }
  .gw-chip.inactive { background:#FEE2E2; color:#DC2626; border:1px solid #FECACA; }

  /* action buttons */
  .gw-act-btns { display:flex; gap:4px; align-items:center; justify-content:flex-end; }
  .gw-act-btn { background:none; cursor:pointer; padding:6px; border-radius:7px; display:flex; align-items:center; transition:all .14s; }
  .gw-act-btn.edit { color:#6366F1; border:1px solid #DDD6FE; }
  .gw-act-btn.edit:hover { background:#EDE9FE; color:#4F46E5; transform:scale(1.08); }
  .gw-act-btn.del  { color:#DC2626; border:1px solid #FECACA; }
  .gw-act-btn.del:hover  { background:#FEF2F2; color:#B91C1C; transform:scale(1.08); }

  /* empty */
  .gw-empty { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .gw-empty-icon { font-size:38px; margin-bottom:10px; }

  /* ── PAGINATION ── */
  .gw-pagination { display:flex; align-items:center; justify-content:space-between; padding:11px 18px; border-top:1px solid #F1F5F9; flex-wrap:wrap; gap:8px; }
  .gw-pag-info { font-size:12px; color:#94A3B8; display:flex; align-items:center; gap:8px; }
  .gw-rows-select { font-family:inherit; font-size:12px; border:1.5px solid #E2E8F0; border-radius:6px; padding:4px 8px; outline:none; color:#475569; background:#fff; }
  .gw-pag-btns { display:flex; align-items:center; gap:5px; }
  .gw-pg-btn { font-family:inherit; font-size:12px; font-weight:600; padding:5px 10px; border-radius:6px; border:1.5px solid #E2E8F0; background:#fff; color:#475569; cursor:pointer; transition:all .14s; }
  .gw-pg-btn:hover:not(:disabled) { border-color:#6366F1; color:#6366F1; background:#EEF2FF; }
  .gw-pg-btn:disabled { opacity:.4; cursor:not-allowed; }
  .gw-pg-btn.active { background:#6366F1; border-color:#6366F1; color:#fff; }

  /* ── TOAST ── */
  .gw-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,.15); display:flex; align-items:center; gap:8px; animation:gwToastIn .2s ease; }
  .gw-toast.success { background:#059669; color:#fff; }
  .gw-toast.warning { background:#D97706; color:#fff; }
  .gw-toast.error   { background:#DC2626; color:#fff; }
  @keyframes gwToastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  /* ── MODAL OVERLAY ── */
  .gw-overlay { position:fixed; inset:0; background:rgba(15,23,42,.5); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .gw-modal { background:#fff; border-radius:18px; width:100%; max-width:680px; max-height:calc(100vh - 40px); box-shadow:0 24px 80px rgba(0,0,0,.22); overflow:hidden; animation:gwModalIn .18s ease; display:flex; flex-direction:column; }
  .gw-modal-sm { max-width:420px; }
  @keyframes gwModalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }

  /* modal header */
  .gw-modal-hdr {
    background: linear-gradient(135deg, #312E81, #4F46E5, #6366F1);
    padding: 18px 22px; flex-shrink:0;
    display: flex; align-items: center; justify-content: space-between;
  }
  .gw-modal-hdr.red { background: linear-gradient(135deg, #7F1D1D, #DC2626); }
  .gw-modal-hdr-left { display:flex; align-items:center; gap:12px; }
  .gw-modal-hdr-icon { width:40px; height:40px; background:rgba(255,255,255,.18); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:20px; border:1px solid rgba(255,255,255,.25); }
  .gw-modal-hdr-title { font-size:15px; font-weight:800; color:#fff; }
  .gw-modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,.62); margin-top:2px; }
  .gw-modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,.7); display:flex; padding:5px; border-radius:7px; transition:all .12s; }
  .gw-modal-close:hover { background:rgba(255,255,255,.14); color:#fff; }

  /* modal body */
  .gw-modal-body { padding:22px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .gw-modal-body.del-body { background:#FFF5F5; text-align:center; padding:28px 24px; }
  .gw-modal-footer { padding:14px 22px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; align-items:center; gap:10px; background:#fff; flex-shrink:0; }

  /* section divider */
  .gw-sec-div { display:flex; align-items:center; gap:8px; margin-bottom:14px; margin-top:4px; }
  .gw-sec-div-label { font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:.08em; white-space:nowrap; }
  .gw-sec-div-line  { flex:1; height:1px; background:#E2E8F0; }

  /* form */
  .gw-form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .gw-form-grid-1 { margin-bottom:14px; }
  .gw-form-group  { display:flex; flex-direction:column; gap:5px; }
  .gw-form-label  { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:.06em; display:block; }
  .gw-form-label .req { color:#EF4444; margin-left:3px; }
  .gw-form-input, .gw-form-select, .gw-form-textarea {
    font-family:inherit; font-size:13px; color:#0F172A;
    background:#fff; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:9px 13px; width:100%; outline:none; transition:all .15s;
  }
  .gw-form-textarea { resize:vertical; min-height:80px; }
  .gw-form-input:focus, .gw-form-select:focus, .gw-form-textarea:focus { border-color:#6366F1; box-shadow:0 0 0 3px rgba(99,102,241,.10); }
  .gw-form-input.err { border-color:#EF4444; }
  .gw-form-input.err:focus { box-shadow:0 0 0 3px rgba(239,68,68,.10); }
  .gw-form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  .gw-form-input:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .gw-form-err { font-size:10.5px; color:#EF4444; margin-top:3px; }

  /* api key */
  .gw-apikey-wrap { position:relative; }
  .gw-apikey-input { font-family:'JetBrains Mono',monospace; font-size:12px; padding-right:76px; }
  .gw-apikey-actions { position:absolute; right:8px; top:50%; transform:translateY(-50%); display:flex; gap:2px; }
  .gw-apikey-btn { background:none; border:none; cursor:pointer; padding:4px 6px; border-radius:5px; color:#64748B; display:flex; align-items:center; font-size:11px; font-weight:600; transition:all .13s; }
  .gw-apikey-btn:hover { background:#F1F5F9; color:#0F172A; }

  /* toggle */
  .gw-toggle-wrap { display:flex; align-items:center; gap:10px; padding:10px 0; }
  .gw-toggle { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:10px; cursor:pointer; position:relative; transition:background .2s; flex-shrink:0; }
  .gw-toggle:checked { background:#6366F1; }
  .gw-toggle::after { content:''; position:absolute; width:14px; height:14px; border-radius:50%; background:#fff; top:3px; left:3px; transition:left .2s; box-shadow:0 1px 3px rgba(0,0,0,.25); }
  .gw-toggle:checked::after { left:19px; }
  .gw-toggle-label { font-size:13px; color:#1E293B; cursor:pointer; font-weight:500; }

  /* saving bar */
  .gw-saving-bar { height:3px; background:linear-gradient(90deg,#4F46E5,#6366F1,#4F46E5); background-size:200% 100%; animation:gwSaving 1.5s linear infinite; flex-shrink:0; }
  @keyframes gwSaving { 0%{background-position:200% 0}100%{background-position:-200% 0} }

  /* delete icon */
  .gw-del-orb { width:64px; height:64px; border-radius:50%; background:linear-gradient(135deg,#FEE2E2,#FECACA); border:3px solid #FCA5A5; display:flex; align-items:center; justify-content:center; margin:0 auto 18px; font-size:28px; box-shadow:0 4px 14px rgba(220,38,38,.18); }

  /* buttons */
  .gw-btn-primary { color:#fff; font-family:inherit; font-size:13px; font-weight:700; padding:9px 18px; border-radius:9px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all .15s; }
  .gw-btn-primary:hover:not(:disabled) { filter:brightness(.92); transform:translateY(-1px); }
  .gw-btn-primary:disabled { opacity:.55; cursor:not-allowed; transform:none; }
  .gw-btn-indigo { background:linear-gradient(135deg,#312E81,#4F46E5); box-shadow:0 4px 12px rgba(79,70,229,.30); }
  .gw-btn-red    { background:linear-gradient(135deg,#7F1D1D,#DC2626); box-shadow:0 4px 12px rgba(220,38,38,.25); }
  .gw-btn-outline { background:#fff; color:#475569; font-family:inherit; font-size:13px; font-weight:500; padding:8px 16px; border-radius:9px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all .15s; }
  .gw-btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  @media(max-width:900px) { .gw-kpi-row { grid-template-columns:1fr 1fr; } }
  @media(max-width:700px) { .gw-kpi-row { grid-template-columns:1fr; } .gw-form-grid-2 { grid-template-columns:1fr; } .gw-root { padding:14px; } }
`;

/* ─── Constants ─────────────────────────────────────────────────── */
const HTTP_METHODS = ["GET","POST","PUT","PATCH","DELETE","HEAD","OPTIONS"];
const AUTH_TYPES   = ["None","API Key","Bearer Token","Basic Auth","OAuth2"];
const mColor = { GET:"#059669", POST:"#2563EB", PUT:"#D97706", PATCH:"#7C3AED", DELETE:"#DC2626", HEAD:"#64748B", OPTIONS:"#0891B2" };
const BLANK = { gatewayName:"", baseUrl:"", targetUrl:"", method:"GET", authType:"None", apiKey:"", timeoutMs:5000, rateLimit:100, isActive:true, description:"" };

const genKey  = () => { const s = () => Math.random().toString(36).substring(2,10).toUpperCase(); return `GW-${s()}-${s()}-${s()}`; };
const validUrl = u => { try { new URL(u); return true; } catch { return false; } };

/* ─── SVG Icons ─────────────────────────────────────────────────── */
const Ico = {
  hub:     <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>,
  plus:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  x:       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  copy:    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  refresh: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-5.17"/></svg>,
  trend:   <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  filter:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
};

/* ─── Toast ──────────────────────────────────────────────────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`gw-toast ${type}`}>{type==="success"?"✓":type==="warning"?"⚠":"✕"} {msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type="success") => setToast({ msg, type, key:Date.now() });
  return { toast, notify, clearToast:() => setToast(null) };
}

/* ─── Small form helpers ─────────────────────────────────────────── */
function SecDiv({ label, color="#6366F1" }) {
  return (
    <div className="gw-sec-div">
      <span className="gw-sec-div-label" style={{ color }}>{label}</span>
      <span className="gw-sec-div-line" />
    </div>
  );
}
function FG({ label, req, err, children }) {
  return (
    <div className="gw-form-group">
      <label className="gw-form-label">{label}{req && <span className="req">*</span>}</label>
      {children}
      {err && <div className="gw-form-err">{err}</div>}
    </div>
  );
}

/* ─── Confirm Delete Modal ───────────────────────────────────────── */
function ConfirmDelete({ open, name, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="gw-overlay" onClick={e => e.target===e.currentTarget && onCancel()}>
      <div className="gw-modal gw-modal-sm">
        <div className="gw-modal-hdr red">
          <div className="gw-modal-hdr-left">
            <div className="gw-modal-hdr-icon">🗑️</div>
            <div>
              <div className="gw-modal-hdr-title">Delete Gateway</div>
              <div className="gw-modal-hdr-sub">This action cannot be undone</div>
            </div>
          </div>
          <button className="gw-modal-close" onClick={onCancel}>{Ico.x}</button>
        </div>
        <div className="gw-modal-body del-body">
          <div className="gw-del-orb">🗑️</div>
          <div style={{ fontWeight:800, fontSize:16, color:"#0F172A", marginBottom:8 }}>Are you sure?</div>
          <div style={{ fontSize:13, color:"#64748B", lineHeight:1.7 }}>
            You are about to permanently delete{" "}
            <span style={{ fontWeight:700, color:"#DC2626", background:"#FEE2E2", padding:"2px 7px", borderRadius:5 }}>{name}</span>.
            <br />This action <strong>cannot be undone</strong>.
          </div>
        </div>
        <div className="gw-modal-footer">
          <button className="gw-btn-outline" onClick={onCancel}>Cancel</button>
          <button className="gw-btn-primary gw-btn-red" onClick={onConfirm}>{Ico.trash} Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Gateway Form Modal ─────────────────────────────────────────── */
function GatewayModal({ open, editId, form, setForm, onClose, onSave, saving, formErrors, setFormErrors, HTTP_METHODS_OPTS, AUTH_TYPES_OPTS }) {
  if (!open) return null;

  const hc = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]:value }));
    if (formErrors[name]) setFormErrors(p => ({ ...p, [name]:"" }));
  };

  return (
    <div className="gw-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="gw-modal">
        {/* Header */}
        <div className="gw-modal-hdr">
          <div className="gw-modal-hdr-left">
            <div className="gw-modal-hdr-icon">🔗</div>
            <div>
              <div className="gw-modal-hdr-title">{editId ? "Edit API Gateway" : "Add API Gateway"}</div>
              <div className="gw-modal-hdr-sub">Configure route, method, auth &amp; rate limits</div>
            </div>
          </div>
          <button className="gw-modal-close" onClick={onClose}>{Ico.x}</button>
        </div>

        {/* Body */}
        <div className="gw-modal-body">
          <SecDiv label="Basic Information" color="#4F46E5" />
          <div className="gw-form-grid-2">
            <FG label="Gateway Name" req err={formErrors.gatewayName}>
              <input className={`gw-form-input${formErrors.gatewayName?" err":""}`} name="gatewayName"
                value={form.gatewayName} onChange={hc} placeholder="e.g. Payment Service Gateway" />
            </FG>
            <FG label="HTTP Method" req>
              <select className="gw-form-select" name="method" value={form.method} onChange={hc}>
                {HTTP_METHODS_OPTS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </FG>
          </div>
          <div className="gw-form-grid-2">
            <FG label="Base URL" req err={formErrors.baseUrl}>
              <input className={`gw-form-input${formErrors.baseUrl?" err":""}`} name="baseUrl"
                value={form.baseUrl} onChange={hc} placeholder="https://api.yourdomain.com/v1" />
            </FG>
            <FG label="Target URL" req err={formErrors.targetUrl}>
              <input className={`gw-form-input${formErrors.targetUrl?" err":""}`} name="targetUrl"
                value={form.targetUrl} onChange={hc} placeholder="http://internal-service:8080/endpoint" />
            </FG>
          </div>

          <SecDiv label="Authentication &amp; Limits" color="#0891B2" />
          <div className="gw-form-grid-2">
            <FG label="Auth Type">
              <select className="gw-form-select" name="authType" value={form.authType} onChange={hc}>
                {AUTH_TYPES_OPTS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </FG>
            <FG label="API Key / Token">
              <div className="gw-apikey-wrap">
                <input
                  className="gw-form-input gw-apikey-input"
                  name="apiKey"
                  value={form.apiKey}
                  onChange={hc}
                  readOnly={form.authType==="None"}
                  placeholder={form.authType==="None" ? "Select auth type first" : "Enter key or token"}
                  style={{ background: form.authType==="None" ? "#F8FAFC" : "#fff" }}
                />
                {form.authType!=="None" && (
                  <div className="gw-apikey-actions">
                    <button className="gw-apikey-btn" title="Copy" type="button"
                      onClick={() => navigator.clipboard.writeText(form.apiKey)}>
                      {Ico.copy}
                    </button>
                    <button className="gw-apikey-btn" title="Regenerate" type="button"
                      onClick={() => setForm(f => ({ ...f, apiKey:genKey() }))}>
                      {Ico.refresh}
                    </button>
                  </div>
                )}
              </div>
            </FG>
          </div>
          <div className="gw-form-grid-2">
            <FG label="Timeout (ms)">
              <input className="gw-form-input" name="timeoutMs" type="number" value={form.timeoutMs}
                onChange={hc} placeholder="5000" min="0" />
            </FG>
            <FG label="Rate Limit (req/min)">
              <input className="gw-form-input" name="rateLimit" type="number" value={form.rateLimit}
                onChange={hc} placeholder="100" min="0" />
            </FG>
          </div>

          <SecDiv label="Additional" color="#7C3AED" />
          <div className="gw-form-grid-1">
            <FG label="Description">
              <textarea className="gw-form-textarea" name="description" value={form.description}
                onChange={hc} placeholder="Describe this gateway…" rows={3} />
            </FG>
          </div>
          <label className="gw-toggle-wrap">
            <input type="checkbox" className="gw-toggle" checked={!!form.isActive}
              onChange={e => setForm(f => ({ ...f, isActive:e.target.checked }))} />
            <span className="gw-toggle-label">{form.isActive ? "Active" : "Inactive"}</span>
          </label>
        </div>

        {saving && <div className="gw-saving-bar" />}

        <div className="gw-modal-footer">
          <button className="gw-btn-outline" onClick={onClose}>Cancel</button>
          <button className="gw-btn-primary gw-btn-indigo" onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : editId ? "Update Gateway" : "Create Gateway"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════ */
export default function ApiGateway() {
  const HTTP_METHODS_OPTS = (getDropdownValues("HTTP_METHOD")?.length > 0) ? getDropdownValues("HTTP_METHOD") : HTTP_METHODS;
  const AUTH_TYPES_OPTS   = (getDropdownValues("AUTH_TYPE")?.length  > 0) ? getDropdownValues("AUTH_TYPE")   : AUTH_TYPES;

  const [rows,         setRows]         = useState([]);
  const [open,         setOpen]         = useState(false);
  const [editId,       setEditId]       = useState(null);
  const [form,         setForm]         = useState(BLANK);
  const [formErrors,   setFormErrors]   = useState({});
  const [saving,       setSaving]       = useState(false);
  const [search,       setSearch]       = useState("");
  const [filterMethod, setFilterMethod] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [page,         setPage]         = useState(0);
  const [rpp,          setRpp]          = useState(10);
  const [confirmDel,   setConfirmDel]   = useState({ open:false, id:null, name:"" });
  const { toast, notify, clearToast }   = useToast();

  const load = useCallback(async () => {
    try { const r = await api.get("/api/api_gateway"); setRows(r.data||[]); }
    catch { notify("Load failed","error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm({ ...BLANK, apiKey:genKey() }); setEditId(null); setFormErrors({}); setOpen(true); };
  const openEdit = row => {
    setForm({ gatewayName:row.gatewayName||"", baseUrl:row.baseUrl||"", targetUrl:row.targetUrl||"",
      method:row.method||"GET", authType:row.authType||"None", apiKey:row.apiKey||"",
      timeoutMs:row.timeoutMs??5000, rateLimit:row.rateLimit??100, isActive:row.isActive??true, description:row.description||"" });
    setEditId(row.id); setFormErrors({}); setOpen(true);
  };

  const submit = async () => {
    const errors = {};
    if (!form.gatewayName.trim()) errors.gatewayName = "Gateway name is required";
    if (!form.baseUrl.trim())     errors.baseUrl = "Base URL is required";
    else if (!validUrl(form.baseUrl.trim())) errors.baseUrl = "Enter a valid URL";
    if (!form.targetUrl.trim())   errors.targetUrl = "Target URL is required";
    else if (!validUrl(form.targetUrl.trim())) errors.targetUrl = "Enter a valid URL";
    const dup = rows.find(r => r.gatewayName.trim().toLowerCase()===form.gatewayName.trim().toLowerCase() && r.id!==editId);
    if (dup) errors.gatewayName = "A gateway with this name already exists";
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const p = { ...form, timeoutMs:Number(form.timeoutMs)||5000, rateLimit:Number(form.rateLimit)||100, apiKey:form.authType==="None"?"":form.apiKey };
      editId ? await api.put(`/api/api_gateway/${editId}`,p) : await api.post("/api/api_gateway",p);
      notify(editId ? "Gateway updated successfully!" : "Gateway created successfully!");
      setOpen(false); load();
    } catch(e) { notify(e?.response?.data?.message||"Save failed","error"); }
    finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    try { await api.delete(`/api/api_gateway/${confirmDel.id}`); notify("Gateway deleted","warning"); load(); }
    catch { notify("Delete failed","error"); }
    setConfirmDel({ open:false, id:null, name:"" });
  };

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    const matchQ = (r.gatewayName||"").toLowerCase().includes(q) || (r.baseUrl||"").toLowerCase().includes(q);
    const matchM = filterMethod==="ALL" || r.method===filterMethod;
    const matchS = filterStatus==="ALL" || (filterStatus==="ACTIVE" ? r.isActive : !r.isActive);
    return matchQ && matchM && matchS;
  });

  const paged      = filtered.slice(page*rpp, page*rpp+rpp);
  const totalPages = Math.ceil(filtered.length/rpp) || 1;
  const hasFilter  = filterMethod!=="ALL" || filterStatus!=="ALL";

  return (
    <>
      <style>{css}</style>
      <div className="gw-root">

        {/* ── Banner ── */}
        <div className="gw-banner">
          <div className="gw-banner-left">
            <div className="gw-banner-icon">{Ico.hub}</div>
            <div>
              <div className="gw-banner-title">API Gateway</div>
              <div className="gw-banner-sub">Configure routes, methods, auth &amp; rate limits</div>
            </div>
          </div>
          <button className="gw-btn-add" onClick={openAdd}>
            {Ico.plus} Add Gateway
          </button>
        </div>

        {/* ── KPI Cards ── */}
        <div className="gw-kpi-row">
          <div className="gw-kpi indigo">
            <div>
              <div className="gw-kpi-label">Total Gateways</div>
              <div className="gw-kpi-value">{rows.length}</div>
              <div className="gw-kpi-sub">{Ico.trend} All configured</div>
            </div>
            <div className="gw-kpi-icon">🔗</div>
          </div>
          <div className="gw-kpi emerald">
            <div>
              <div className="gw-kpi-label">Active</div>
              <div className="gw-kpi-value">{rows.filter(r=>r.isActive).length}</div>
              <div className="gw-kpi-sub">{Ico.trend} Currently active</div>
            </div>
            <div className="gw-kpi-icon">✅</div>
          </div>
          <div className="gw-kpi violet">
            <div>
              <div className="gw-kpi-label">Inactive</div>
              <div className="gw-kpi-value">{rows.filter(r=>!r.isActive).length}</div>
              <div className="gw-kpi-sub">{Ico.trend} Currently inactive</div>
            </div>
            <div className="gw-kpi-icon">⏸️</div>
          </div>
        </div>

        {/* ── Main Card ── */}
        <div className="gw-card">
          {/* Toolbar */}
          <div className="gw-toolbar">
            <div className="gw-toolbar-left">
              <span style={{ display:"flex", color:"#6366F1" }}>{Ico.hub}</span>
              <span className="gw-toolbar-title">All Gateways</span>
              <span className="gw-count-badge">{filtered.length}</span>
            </div>
            <div className="gw-toolbar-right">
              <select className="gw-filter-select" value={filterMethod} onChange={e => { setFilterMethod(e.target.value); setPage(0); }}>
                <option value="ALL">All Methods</option>
                {HTTP_METHODS_OPTS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select className="gw-filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(0); }}>
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
              {hasFilter && (
                <button className="gw-clear-btn" onClick={() => { setFilterMethod("ALL"); setFilterStatus("ALL"); setPage(0); }}>
                  {Ico.filter} Clear
                </button>
              )}
              <div className="gw-search-wrap">
                <span className="gw-search-icon">{Ico.search}</span>
                <input className="gw-search-input" placeholder="Search gateways…" value={search}
                  onChange={e => { setSearch(e.target.value); setPage(0); }} />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="gw-tbl-wrap">
            <table className="gw-tbl">
              <thead>
                <tr>
                  {["Name","Method","Base URL","Target URL","Auth","Timeout","Rate Limit","Status","Actions"].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={9}>
                    <div className="gw-empty">
                      <div className="gw-empty-icon">🔗</div>
                      No API gateways found.{" "}
                      <span style={{ color:"#6366F1", cursor:"pointer", fontWeight:600 }} onClick={openAdd}>Add one?</span>
                    </div>
                  </td></tr>
                ) : paged.map(r => (
                  <tr key={r.id}>
                    <td className="gw-tbl-name">{r.gatewayName}</td>
                    <td>
                      <span className="gw-method-badge" style={{ background:(mColor[r.method]||"#64748B")+"20", color:mColor[r.method]||"#64748B" }}>
                        {r.method}
                      </span>
                    </td>
                    <td><span className="gw-tbl-mono">{r.baseUrl}</span></td>
                    <td><span className="gw-tbl-mono">{r.targetUrl}</span></td>
                    <td className="gw-tbl-muted">{r.authType}</td>
                    <td className="gw-tbl-muted">{r.timeoutMs}ms</td>
                    <td className="gw-tbl-muted">{r.rateLimit}/min</td>
                    <td>
                      <span className={`gw-chip ${r.isActive?"active":"inactive"}`}>
                        {r.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="gw-act-btns">
                        <button className="gw-act-btn edit" title="Edit" onClick={() => openEdit(r)}>{Ico.edit}</button>
                        <button className="gw-act-btn del"  title="Delete" onClick={() => setConfirmDel({ open:true, id:r.id, name:r.gatewayName })}>{Ico.trash}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="gw-pagination">
            <div className="gw-pag-info">
              Rows per page:
              <select className="gw-rows-select" value={rpp} onChange={e => { setRpp(+e.target.value); setPage(0); }}>
                {[5,10,20,50].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <span>{Math.min(page*rpp+1,filtered.length)}–{Math.min((page+1)*rpp,filtered.length)} of {filtered.length}</span>
            </div>
            <div className="gw-pag-btns">
              <button className="gw-pg-btn" disabled={page===0} onClick={() => setPage(0)}>«</button>
              <button className="gw-pg-btn" disabled={page===0} onClick={() => setPage(p=>p-1)}>‹</button>
              {Array.from({ length:Math.min(5,totalPages) }, (_,i) => {
                const pg = Math.max(0, Math.min(page-2+i, totalPages-Math.min(5,totalPages)+i));
                return <button key={pg} className={`gw-pg-btn${pg===page?" active":""}`} onClick={() => setPage(pg)}>{pg+1}</button>;
              })}
              <button className="gw-pg-btn" disabled={page>=totalPages-1} onClick={() => setPage(p=>p+1)}>›</button>
              <button className="gw-pg-btn" disabled={page>=totalPages-1} onClick={() => setPage(totalPages-1)}>»</button>
            </div>
          </div>
        </div>

        {/* Modals */}
        <GatewayModal
          open={open} editId={editId} form={form} setForm={setForm}
          onClose={() => setOpen(false)} onSave={submit} saving={saving}
          formErrors={formErrors} setFormErrors={setFormErrors}
          HTTP_METHODS_OPTS={HTTP_METHODS_OPTS} AUTH_TYPES_OPTS={AUTH_TYPES_OPTS}
        />
        <ConfirmDelete
          open={confirmDel.open} name={confirmDel.name}
          onCancel={() => setConfirmDel({ open:false, id:null, name:"" })}
          onConfirm={confirmDelete}
        />

        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}
      </div>
    </>
  );
}