import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import { getDropdownValues, getStatesByCountry } from "../../data/dropdownService";
import api from "../../api/api";

const B2B_CUSTOMER_TYPES = ["Dealer","Distributor","Wholesaler","Reseller","Corporate","Franchise Partner"];
const B2C_CUSTOMER_TYPES = ["Retail Store","Showroom","Online Store","Franchise Outlet","Direct Consumer Store"];

const empty = {
  id: null, dealer_name: "", email: "", phone: "", company: "",
  city: "", product: "", status: "Active", category: "",
  website: "", state: "", street: "", country: "", zip_code: "",
  store_type: "", geo_location: "", fulfillment_capability: "",
  pos_terminal_mapping: "", operating_hours: "", online_store_flag: "",
  dealer_type: "B2B", customer_type: "",
  dealer_owner: "", dealer_status: "Active",
  other_business_category: "", business_constitution: "", dealer_category: "",
  zone: "", cp_cluster: "",
  cp_form_copy: "", cp_form_copy_original: "",
  cp_agreement_copy: "", cp_agreement_copy_original: "",
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }
  .dl-app { padding: 28px; width: 100%; }

  .dl-header { background: linear-gradient(135deg,#0F172A 0%,#1E3A8A 55%,#6D28D9 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; margin-bottom:22px; box-shadow:0 8px 32px rgba(15,23,42,0.35); }
  .dl-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.05); }
  .dl-header::after  { content:''; position:absolute; bottom:-40px; right:160px; width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,0.03); }
  .hdr-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon  { width:46px; height:46px; background:rgba(255,255,255,0.15); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.22); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.65); margin-top:3px; }

  .kpi-row { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card { border-radius:13px; padding:16px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform 0.18s; }
  .kpi-card:hover { transform:translateY(-2px); }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-blue  { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 16px rgba(37,99,235,0.30); }
  .kpi-green { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 16px rgba(5,150,105,0.28); }
  .kpi-red   { background:linear-gradient(135deg,#7F1D1D,#DC2626); box-shadow:0 4px 16px rgba(220,38,38,0.28); }
  .kpi-icon  { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .kpi-value { font-size:30px; font-weight:800; color:#fff; line-height:1; }
  .kpi-sub   { font-size:11px; color:rgba(255,255,255,0.65); margin-top:3px; }

  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .toolbar   { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .toolbar-left { display:flex; align-items:center; gap:10px; }
  .tbl-count { font-size:12px; font-weight:700; background:#EFF6FF; color:#2563EB; padding:3px 10px; border-radius:6px; }
  .search-wrap { position:relative; }
  .search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:7px 12px 7px 34px; outline:none; width:260px; transition:all 0.15s; }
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

  .dl-avatar { width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:700; color:#fff; flex-shrink:0; }
  .co-avatar { width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:800; color:#fff; flex-shrink:0; }
  .badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }

  .act-btn { background:none; border:none; cursor:pointer; padding:6px; border-radius:7px; display:flex; align-items:center; justify-content:center; transition:all 0.14s; }
  .act-btn.edit  { color:#2563EB; }
  .act-btn.edit:hover  { background:#EFF6FF; color:#1D4ED8; transform:scale(1.12); }
  .act-btn.del   { color:#DC2626; }
  .act-btn.del:hover   { background:#FEF2F2; color:#B91C1C; transform:scale(1.12); }
  .act-btns { display:flex; gap:3px; align-items:center; justify-content:flex-end; }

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

  .dl-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  .modal-overlay { position:fixed; top:64px; left:0; right:0; bottom:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:680px; max-height:calc(100vh - 64px - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.22); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  .modal-box-sm { max-width:400px; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; }
  .modal-hdr-left { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.16); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body { padding:22px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  .sec-div { display:flex; align-items:center; gap:8px; margin-bottom:14px; }
  .sec-div-label { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; white-space:nowrap; }
  .sec-div-line { flex:1; height:1px; background:#E2E8F0; }

  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-1 { margin-bottom:14px; }
  .form-group  { display:flex; flex-direction:column; gap:5px; }
  .form-label  { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; display:block; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 13px; width:100%; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .form-input:focus, .form-select:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .form-input.err, .form-select.err { border-color:#EF4444; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  .form-input-wrap { position:relative; }
  .form-input-prefix { position:absolute; left:12px; top:50%; transform:translateY(-50%); font-size:13px; color:#64748B; pointer-events:none; }
  .form-input-prefix-pad { padding-left:38px; }
  .form-input-prefix-icon { position:absolute; left:11px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .form-err-msg { font-size:10.5px; color:#EF4444; margin-top:3px; }
  .form-input:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }

  /* ── B2B/B2C Toggle ── */
  .type-toggle { display:flex; background:#F1F5F9; border-radius:12px; padding:4px; gap:4px; margin-bottom:18px; }
  .type-toggle-btn { flex:1; padding:10px 0; border:none; border-radius:9px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; cursor:pointer; transition:all 0.2s; display:flex; align-items:center; justify-content:center; gap:8px; }
  .type-toggle-btn.b2b-active { background:linear-gradient(135deg,#1E3A8A,#2563EB); color:#fff; box-shadow:0 4px 14px rgba(37,99,235,0.35); }
  .type-toggle-btn.b2c-active { background:linear-gradient(135deg,#5B21B6,#7C3AED); color:#fff; box-shadow:0 4px 14px rgba(124,58,237,0.35); }
  .type-toggle-btn.inactive { background:transparent; color:#64748B; }
  .type-toggle-btn.inactive:hover { background:#fff; color:#0F172A; }

  /* ── Company Dropdown ── */
  .co-drop-anchor { position:relative; width:100%; }
  .co-drop-trigger { height:38px; border-radius:9px; background:#fff; display:flex; align-items:center; gap:8px; padding:0 10px; cursor:pointer; transition:border-color 0.15s; border:1.5px solid #E2E8F0; user-select:none; }
  .co-drop-trigger:hover { border-color:#94A3B8; }
  .co-drop-trigger.open { border-color:#2563EB; border-width:2px; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .co-drop-chevron { margin-left:auto; transition:transform 0.2s; color:#64748B; flex-shrink:0; }
  .co-drop-chevron.open { transform:rotate(180deg); }
  .co-drop-panel { position:absolute; top:calc(100% + 5px); left:0; right:0; z-index:1400; background:#fff; border-radius:12px; box-shadow:0 12px 40px rgba(0,0,0,0.15); border:1px solid #E2E8F0; overflow:hidden; animation:dropIn 0.15s ease; }
  @keyframes dropIn { from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)} }
  .co-drop-search { padding:8px 10px; border-bottom:1px solid #F1F5F9; }
  .co-drop-search-inner { display:flex; align-items:center; gap:8px; background:#F8FAFC; border-radius:8px; border:1.5px solid #E2E8F0; padding:0 10px; }
  .co-drop-search-inner:focus-within { border-color:#2563EB; background:#EFF6FF; }
  .co-drop-search-inner input { border:none; outline:none; background:transparent; font-size:12.5px; color:#0F172A; width:100%; padding:7px 0; font-family:'DM Sans',sans-serif; }
  .co-drop-list { max-height:210px; overflow-y:auto; padding:6px; }
  .co-drop-list::-webkit-scrollbar { width:4px; }
  .co-drop-list::-webkit-scrollbar-thumb { background:#CBD5E1; border-radius:4px; }
  .co-drop-item { display:flex; align-items:center; gap:10px; padding:7px 10px; border-radius:8px; cursor:pointer; margin-bottom:2px; border:1px solid transparent; transition:all 0.12s; }
  .co-drop-item:hover { background:#F8FAFC; transform:translateX(2px); }
  .co-drop-item.selected { border-color:rgba(37,99,235,0.2); }
  .co-drop-empty { padding:20px; text-align:center; }

  .del-icon-wrap { width:64px; height:64px; border-radius:50%; background:linear-gradient(135deg,#FEE2E2,#FECACA); border:3px solid #FCA5A5; display:flex; align-items:center; justify-content:center; margin:0 auto 20px; box-shadow:0 4px 14px rgba(220,38,38,0.20); }

  .btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover:not(:disabled) { filter:brightness(0.90); transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.55; cursor:not-allowed; transform:none; }
  .btn-indigo { background:linear-gradient(135deg,#1E3A8A,#7C3AED); }
  .btn-red    { background:linear-gradient(135deg,#7F1D1D,#DC2626); }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  .ac-wrap { position:relative; width:100%; }
  .ac-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 13px; width:100%; outline:none; transition:border 0.15s; }
  .ac-input:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .ac-input:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .ac-dropdown { position:absolute; top:calc(100% + 4px); left:0; right:0; background:#fff; border-radius:10px; border:1px solid #E2E8F0; box-shadow:0 8px 24px rgba(0,0,0,0.12); z-index:1500; max-height:200px; overflow-y:auto; animation:dropIn 0.14s ease; }
  .ac-option { padding:8px 12px; font-size:13px; cursor:pointer; transition:background 0.12s; }
  .ac-option:hover, .ac-option.selected { background:#EFF6FF; color:#2563EB; }

  @media(max-width:700px) { .kpi-row{grid-template-columns:1fr;} .form-grid-2{grid-template-columns:1fr;} .dl-app{padding:14px;} }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
  store:  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  plus:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  search: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  x:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  globe:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  biz:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>,
  sort:   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>,
  sortup: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15"/></svg>,
  addco:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  check:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  chevdn: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>,
};

const AV_COLORS = ["#2563EB","#7C3AED","#059669","#D97706","#DC2626","#0891B2","#DB2777","#65A30D","#EA580C","#4F46E5"];
const getColor = (n = "") => AV_COLORS[(n.charCodeAt(0) || 0) % AV_COLORS.length];
const getInitials = (n = "") => n.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const validate = form => {
  const e = {};
  if (!form.dealer_name?.trim()) e.dealer_name = "Dealer name is required.";
  if (form.email && !EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email.";
  if (form.phone && !PHONE_RE.test(form.phone.trim())) e.phone = "Enter a valid 10-digit mobile.";
  return e;
};

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`dl-toast toast-${type}`}>{type === "success" ? "✓" : type === "warning" ? "⚠" : "✕"} {msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type = "success") => setToast({ msg, type, key: Date.now() });
  return { toast, notify, clearToast: () => setToast(null) };
}

function CountryAC({ value, onChange, disabled, options = [] }) {
  const [q, setQ] = useState(value || "");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => { setQ(value || ""); }, [value]);
  const filtered = options.filter(c => c.toLowerCase().includes(q.toLowerCase())).slice(0, 30);
  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  return (
    <div className="ac-wrap" ref={ref}>
      <input className="ac-input" value={q} disabled={disabled} placeholder="Search country…"
        onChange={e => { setQ(e.target.value); onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)} />
      {open && filtered.length > 0 && (
        <div className="ac-dropdown">
          {filtered.map(c => (
            <div key={c} className={`ac-option${value === c ? " selected" : ""}`} onMouseDown={() => { onChange(c); setQ(c); setOpen(false); }}>{c}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function StateAC({ value, onChange, options, disabled }) {
  const [q, setQ] = useState(value || "");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => { setQ(value || ""); }, [value]);
  const filtered = options.filter(s => s.toLowerCase().includes(q.toLowerCase())).slice(0, 30);
  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  return (
    <div className="ac-wrap" ref={ref}>
      <input className="ac-input" value={q} disabled={disabled}
        placeholder={disabled ? "Select country first" : "Select state…"}
        onChange={e => { setQ(e.target.value); onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)} />
      {open && filtered.length > 0 && (
        <div className="ac-dropdown">
          {filtered.map(s => (
            <div key={s} className={`ac-option${value === s ? " selected" : ""}`} onMouseDown={() => { onChange(s); setQ(s); setOpen(false); }}>{s}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function CompanyDropdown({ value, onChange, options = [], error }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef(null);
  const inputRef = useRef(null);
  const filtered = options.filter(c => c.toLowerCase().includes(q.toLowerCase()));
  useEffect(() => {
    const handler = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const select = name => { onChange(name); setQ(""); setOpen(false); };
  return (
    <div className="co-drop-anchor" ref={ref}>
      <div className={`co-drop-trigger${open ? " open" : ""}${error ? " err" : ""}`} onClick={() => { setOpen(true); setQ(""); setTimeout(() => inputRef.current?.focus(), 50); }}>
        {value ? (
          <>
            <div className="co-avatar" style={{ background: getColor(value) }}>{getInitials(value)}</div>
            <span style={{ fontSize: 13, color: "#0F172A", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value}</span>
          </>
        ) : (
          <>
            <span style={{ color: "#94A3B8", display: "flex" }}>{Ico.biz}</span>
            <span style={{ fontSize: 13, color: "#94A3B8", flex: 1 }}>Select or type company</span>
          </>
        )}
        <span className={`co-drop-chevron${open ? " open" : ""}`}>{Ico.chevdn}</span>
      </div>
      {open && (
        <div className="co-drop-panel">
          <div className="co-drop-search">
            <div className="co-drop-search-inner">
              <span style={{ color: "#94A3B8", display: "flex", flexShrink: 0 }}>{Ico.search}</span>
              <input ref={inputRef} value={q} onChange={e => { setQ(e.target.value); onChange(e.target.value); }} placeholder="Search or type company…" />
              {q && <button style={{ border: "none", background: "none", cursor: "pointer", color: "#94A3B8", display: "flex", padding: 2 }} onClick={() => { setQ(""); onChange(""); inputRef.current?.focus(); }}>{Ico.x}</button>}
            </div>
          </div>
          <div className="co-drop-list">
            {filtered.length === 0 ? (
              <div className="co-drop-empty">
                {q ? (
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 8, background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", border: "1px solid #BFDBFE", cursor: "pointer" }} onClick={() => select(q)}>
                    <span style={{ color: "#2563EB", display: "flex" }}>{Ico.addco}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "#2563EB" }}>Add "{q}"</span>
                  </div>
                ) : <div style={{ fontSize: 12, color: "#94A3B8" }}>No companies available</div>}
              </div>
            ) : (
              <>
                {filtered.map((name, i) => {
                  const color = getColor(name); const sel = value === name;
                  return (
                    <div key={i} className={`co-drop-item${sel ? " selected" : ""}`}
                      style={{ background: sel ? `${color}11` : "transparent", borderColor: sel ? `${color}33` : "transparent" }}
                      onClick={() => select(name)}>
                      <div className="co-avatar" style={{ background: color, width: 28, height: 28, fontSize: 10 }}>{getInitials(name)}</div>
                      <span style={{ fontSize: 12.5, fontWeight: sel ? 700 : 500, color: sel ? color : "#0F172A", flex: 1 }}>{name}</span>
                      {sel && <span style={{ color, display: "flex" }}>{Ico.check}</span>}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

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
    <div className="sec-div" style={{ marginTop: 4 }}>
      <span className="sec-div-label" style={{ color }}>{label}</span>
      <span className="sec-div-line" />
    </div>
  );
}

function ConfirmDelete({ open, name, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal-box modal-box-sm">
        <div className="modal-hdr" style={{ background: "linear-gradient(135deg,#7F1D1D,#DC2626)" }}>
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">🗑️</div>
            <div><div className="modal-hdr-title">Delete Dealer</div><div className="modal-hdr-sub">This action cannot be undone</div></div>
          </div>
          <button className="modal-close" onClick={onCancel}>{Ico.x}</button>
        </div>
        <div className="modal-body" style={{ background: "#FFF5F5", textAlign: "center", padding: "28px 24px" }}>
          <div className="del-icon-wrap">🗑️</div>
          <div style={{ fontWeight: 800, fontSize: 16, color: "#0F172A", marginBottom: 8 }}>Are you sure?</div>
          <div style={{ fontSize: 13, color: "#64748B", lineHeight: 1.7 }}>
            You are about to permanently delete dealer{" "}
            <span style={{ fontWeight: 700, color: "#DC2626", background: "#FEE2E2", padding: "2px 7px", borderRadius: 5 }}>{name}</span>.
          </div>
        </div>
        <div className="modal-footer" style={{ background: "#fff", borderTop: "1px solid #FCE4E4" }}>
          <button className="btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn-primary btn-red" onClick={onConfirm}>{Ico.trash} Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Dealer Form Modal ─────────────────────────────────────────────────────────
function DealerModal({ open, edit, form, setForm, errors, onClose, onSave,
  companyOptions, productList, stateOptions, categoryOptions, countryOptions,
  constitutionOptions, dealerCategoryOptions, dealerStatusOptions, zoneOptions, cpClusterOptions,
  onUploadFile,
  STORE_TYPES, FULFILLMENT_CAPS, ONLINE_FLAGS }) {

  if (!open) return null;
  const ch = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const chPhone = e => { const val = e.target.value.replace(/\D/g, "").slice(0, 10); setForm(p => ({ ...p, phone: val })); };

  const isB2B = form.dealer_type !== "B2C";
  const customerTypes = isB2B ? B2B_CUSTOMER_TYPES : B2C_CUSTOMER_TYPES;

  const setType = (type) => {
    setForm(p => ({ ...p, dealer_type: type, customer_type: "", store_type: "" }));
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-hdr" style={{ background: isB2B ? "linear-gradient(135deg,#0F172A,#1E3A8A,#2563EB)" : "linear-gradient(135deg,#0F172A,#4C1D95,#7C3AED)" }}>
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">{isB2B ? "🏢" : "🏪"}</div>
            <div>
              <div className="modal-hdr-title">{edit ? "Edit Dealer" : "Add New Dealer"}</div>
              <div className="modal-hdr-sub">{edit ? "Update dealer details" : "Register a new dealer"}</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>

        <div className="modal-body">

          {/* ── B2B / B2C Toggle ── */}
          <div className="type-toggle">
            <button
              className={`type-toggle-btn ${isB2B ? "b2b-active" : "inactive"}`}
              onClick={() => setType("B2B")}
            >
              🏢 B2B <span style={{ fontSize: 11, opacity: 0.8 }}>Business</span>
            </button>
            <button
              className={`type-toggle-btn ${!isB2B ? "b2c-active" : "inactive"}`}
              onClick={() => setType("B2C")}
            >
              🏪 B2C <span style={{ fontSize: 11, opacity: 0.8 }}>Consumer</span>
            </button>
          </div>

          {/* ── Dealer Info ── */}
          <SecDiv label="Dealer Information" color={isB2B ? "#2563EB" : "#7C3AED"} />

          <div className="form-grid-2">
            <FG label="Dealer Name" req err={errors.dealer_name}>
              <input className={`form-input${errors.dealer_name ? " err" : ""}`} name="dealer_name" value={form.dealer_name || ""} placeholder="Dealer Name" onChange={ch} />
            </FG>
            <FG label="Email" err={errors.email}>
              <input className={`form-input${errors.email ? " err" : ""}`} name="email" value={form.email || ""} placeholder="Email" onChange={ch} inputMode="email" />
            </FG>
          </div>

          <div className="form-grid-2">
            <FG label="Dealer Owner">
              <input className="form-input" name="dealer_owner" value={form.dealer_owner || ""} placeholder="Owner / Sales rep name" onChange={ch} />
            </FG>
            <FG label="Dealer Status">
              <select className="form-select" name="dealer_status" value={form.dealer_status || "Active"} onChange={ch}>
                <option value="">Select status</option>
                {dealerStatusOptions.length > 0
                  ? dealerStatusOptions.map(s => <option key={s} value={s}>{s}</option>)
                  : ["Agreement - In Review","Agreement - Issued by Tor","Training - Pending","Active","Inactive","Non Responsive","Rejected"].map(s => <option key={s} value={s}>{s}</option>)
                }
              </select>
            </FG>
          </div>

          <div className="form-grid-2">
            <FG label="Phone" err={errors.phone}>
              <div className="form-input-wrap">
                <span className="form-input-prefix">+91</span>
                <input className={`form-input form-input-prefix-pad${errors.phone ? " err" : ""}`} name="phone" value={form.phone || ""} placeholder="10-digit mobile" onChange={chPhone} inputMode="numeric" maxLength={10} />
              </div>
            </FG>
            <FG label="Company">
              <CompanyDropdown value={form.company || ""} onChange={v => csl("company", v)} options={companyOptions} error={errors.company} />
            </FG>
          </div>

          <div className="form-grid-2">
           
            <FG label="Business Category">
              <select className="form-select" name="category" value={form.category || ""} onChange={ch}>
                <option value="">Select category</option>
                {categoryOptions.length > 0
                  ? categoryOptions.map(c => <option key={c} value={c}>{c}</option>)
                  : ["Electronics","FMCG","Pharma","Automobile","Textile","Hardware","Food & Beverage","Retail","Industrial","IT Products","Other"].map(c => <option key={c} value={c}>{c}</option>)
                }
              </select>
            </FG>
            <FG label="Website">
              <div className="form-input-wrap">
                <span className="form-input-prefix-icon" style={{ left: 11 }}>{Ico.globe}</span>
                <input className="form-input" name="website" value={form.website || ""} placeholder="https://…" onChange={ch} style={{ paddingLeft: 34 }} />
              </div>
            </FG>
          </div>

          {form.category === "Other" && (
            <div className="form-grid-1">
              <FG label="Other Business Category">
                <input className="form-input" name="other_business_category" value={form.other_business_category || ""} placeholder="Specify business category" onChange={ch} />
              </FG>
            </div>
          )}

          <div className="form-grid-2">
            <FG label="Business Constitution">
              <select className="form-select" name="business_constitution" value={form.business_constitution || ""} onChange={ch}>
                <option value="">Select constitution</option>
                {constitutionOptions.length > 0
                  ? constitutionOptions.map(c => <option key={c} value={c}>{c}</option>)
                  : ["Public Limited","Deemed Limited","Private Limited","LLP","Partnership firm","Proprietary firm"].map(c => <option key={c} value={c}>{c}</option>)
                }
              </select>
            </FG>
            <FG label="Dealer Category">
              <select className="form-select" name="dealer_category" value={form.dealer_category || ""} onChange={ch}>
                <option value="">Select category</option>
                {dealerCategoryOptions.length > 0
                  ? dealerCategoryOptions.map(c => <option key={c} value={c}>{c}</option>)
                  : ["Platinum","Gold","Silver","Bronze","Standard"].map(c => <option key={c} value={c}>{c}</option>)
                }
              </select>
            </FG>
          </div>

          <div className="form-grid-2">
            <FG label="Product">
              <select className="form-select" name="product" value={form.product || ""} onChange={ch}>
                <option value="">Select product</option>
                {productList.map(p => <option key={p.id} value={p.product_name || p.productName}>{p.product_name || p.productName}</option>)}
              </select>
            </FG>
            <FG label="Status">
              <select className="form-select" name="status" value={form.status || "Active"} onChange={ch}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </FG>
          </div>

          {/* ── B2B Form ── */}
          {isB2B && (
            <>
              <SecDiv label="B2B Details" color="#2563EB" />
              <div className="form-grid-2">
                <FG label="Customer Type">
                  <select className="form-select" name="customer_type" value={form.customer_type || ""} onChange={ch}>
                    <option value="">Select type</option>
                    {B2B_CUSTOMER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </FG>
                <FG label="Fulfillment Capability">
                  <select className="form-select" name="fulfillment_capability" value={form.fulfillment_capability || ""} onChange={ch}>
                    <option value="">Select</option>
                    {FULFILLMENT_CAPS.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="Operating Hours">
                  <input className="form-input" name="operating_hours" value={form.operating_hours || ""} placeholder="e.g. 10:00–18:00" onChange={ch} />
                </FG>
                <FG label="POS Terminal IDs">
                  <input className="form-input" name="pos_terminal_mapping" value={form.pos_terminal_mapping || ""} placeholder="TERM-01, TERM-02" onChange={ch} />
                </FG>
              </div>
            </>
          )}

          {/* ── B2C Form ── */}
          {!isB2B && (
            <>
              <SecDiv label="B2C Store Details" color="#7C3AED" />
              <div className="form-grid-2">
                <FG label="Customer Type">
                  <select className="form-select" name="customer_type" value={form.customer_type || ""} onChange={ch}>
                    <option value="">Select type</option>
                    {B2C_CUSTOMER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </FG>
                <FG label="Store Type">
                  <select className="form-select" name="store_type" value={form.store_type || ""} onChange={ch}>
                    <option value="">Select type</option>
                    {STORE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="Online Store?">
                  <select className="form-select" name="online_store_flag" value={form.online_store_flag || ""} onChange={ch}>
                    <option value="">Select</option>
                    {ONLINE_FLAGS.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </FG>
                <FG label="Fulfillment Capability">
                  <select className="form-select" name="fulfillment_capability" value={form.fulfillment_capability || ""} onChange={ch}>
                    <option value="">Select</option>
                    {FULFILLMENT_CAPS.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="Geo Location">
                  <input className="form-input" name="geo_location" value={form.geo_location || ""} placeholder="City / GPS" onChange={ch} />
                </FG>
                <FG label="Operating Hours">
                  <input className="form-input" name="operating_hours" value={form.operating_hours || ""} placeholder="e.g. 10:00–22:00" onChange={ch} />
                </FG>
              </div>
              <div className="form-grid-2">
                <FG label="POS Terminal IDs">
                  <input className="form-input" name="pos_terminal_mapping" value={form.pos_terminal_mapping || ""} placeholder="TERM-01, TERM-02" onChange={ch} />
                </FG>
              </div>
            </>
          )}

          {/* ── Location ── */}
          <SecDiv label="Location" color="#0891B2" />
          <div className="form-grid-2">
            <FG label="Country">
              <CountryAC value={form.country || ""} onChange={v => { csl("country", v); csl("state", ""); }} options={countryOptions} />
            </FG>
            <FG label="State">
              <StateAC value={form.state || ""} onChange={v => csl("state", v)} options={stateOptions} disabled={!form.country} />
            </FG>
          </div>
          <div className="form-grid-2">
            <FG label="City">
              <input className="form-input" name="city" value={form.city || ""} placeholder="City" onChange={ch} />
            </FG>
            <FG label="ZIP Code">
              <input className="form-input" name="zip_code" value={form.zip_code || ""} placeholder="ZIP Code" onChange={ch} />
            </FG>
          </div>
          <div className="form-grid-1">
            <FG label="Street">
              <input className="form-input" name="street" value={form.street || ""} placeholder="Street address" onChange={ch} />
            </FG>
          </div>

          <div className="form-grid-2">
            <FG label="Zone">
              <select className="form-select" name="zone" value={form.zone || ""} onChange={ch}>
                <option value="">Select zone</option>
                {zoneOptions.length > 0
                  ? zoneOptions.map(z => <option key={z} value={z}>{z}</option>)
                  : ["North","South","East","West","Central"].map(z => <option key={z} value={z}>{z}</option>)
                }
              </select>
            </FG>
            <FG label="CP Cluster">
              <select className="form-select" name="cp_cluster" value={form.cp_cluster || ""} onChange={ch}>
                <option value="">Select cluster</option>
                {cpClusterOptions.length > 0
                  ? cpClusterOptions.map(c => <option key={c} value={c}>{c}</option>)
                  : ["Cluster A","Cluster B","Cluster C","Cluster D"].map(c => <option key={c} value={c}>{c}</option>)
                }
              </select>
            </FG>
          </div>

          {/* ── Documents ── */}
          <SecDiv label="Documents" color="#D97706" />
          <div className="form-grid-2">
            <FG label="CP Form Copy">
              <input className="form-input" type="file" onChange={e => e.target.files[0] && onUploadFile(e.target.files[0], "cp_form")} />
              {form.cp_form_copy_original && (
                <div style={{ fontSize: 11.5, color: "#059669", marginTop: 4 }}>
                  📄 Uploaded: {form.cp_form_copy_original}
                </div>
              )}
              {!edit && <div style={{ fontSize: 10.5, color: "#94A3B8", marginTop: 4 }}>Save the dealer first to enable upload.</div>}
            </FG>
            <FG label="CP Agreement Copy">
              <input className="form-input" type="file" onChange={e => e.target.files[0] && onUploadFile(e.target.files[0], "cp_agreement")} />
              {form.cp_agreement_copy_original && (
                <div style={{ fontSize: 11.5, color: "#059669", marginTop: 4 }}>
                  📄 Uploaded: {form.cp_agreement_copy_original}
                </div>
              )}
              {!edit && <div style={{ fontSize: 10.5, color: "#94A3B8", marginTop: 4 }}>Save the dealer first to enable upload.</div>}
            </FG>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary btn-indigo" onClick={onSave}>
            {edit ? "Update Dealer" : "Add Dealer"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dealer() {
  const STORE_TYPES      = getDropdownValues("STORE_TYPE");
  const FULFILLMENT_CAPS = getDropdownValues("FULFILLMENT_CAPABILITY");
  const ONLINE_FLAGS     = getDropdownValues("ONLINE_STORE");
  const categoryOptions  = getDropdownValues("BUSINESS_CATEGORY");
  const constitutionOptions = getDropdownValues("BUSINESS_CONSTITUTION");
  const dealerCategoryOptions = getDropdownValues("DEALER_CATEGORY");
  const dealerStatusOptions = getDropdownValues("DEALER_STATUS");
  const zoneOptions     = getDropdownValues("ZONE");
  const cpClusterOptions = getDropdownValues("CP_CLUSTER");
  const countryOptions  = getDropdownValues("COUNTRY");
  const allStateOptions = useMemo(() => getDropdownValues("STATE"), []);

  const [dealers,     setDealers]     = useState([]);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [productList, setProductList] = useState([]);
  const [companyList, setCompanyList] = useState([]);
  const [form,        setForm]        = useState(empty);
  const [errors,      setErrors]      = useState({});
  const [open,        setOpen]        = useState(false);
  const [edit,        setEdit]        = useState(false);
  const [search,      setSearch]      = useState("");
  const [order,       setOrder]       = useState("asc");
  const [orderBy,     setOrderBy]     = useState("dealer_name");
  const [page,        setPage]        = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [confirmDel,  setConfirmDel]  = useState({ open: false, id: null, name: "" });
  const [stateOptions, setStateOptions] = useState([]);
  const { toast, notify, clearToast } = useToast();

  const load         = useCallback(async () => { try { const r = await api.get("/Dealer"); setDealers(r.data || []); } catch { setDealers([]); } }, []);
  const loadProducts = useCallback(async () => { try { const r = await api.get("/Product"); setProductList(r.data || []); } catch { setProductList([]); } }, []);
  const loadCompanies= useCallback(async () => { try { const r = await api.get("/Company"); setCompanyList(r.data || []); } catch { setCompanyList([]); } }, []);

  useEffect(() => { load(); loadProducts(); loadCompanies(); }, [load, loadProducts, loadCompanies]);

  useEffect(() => {
    if (!form.country) { setStateOptions([]); return; }
    const list = getStatesByCountry(form.country);
    setStateOptions(list.length > 0 ? list : allStateOptions);
  }, [form.country, allStateOptions]);

  const save = async () => {
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); notify("Please fix the errors below.", "error"); return; }
    try {
      edit ? await api.put(`/Dealer/${form.id}`, form) : await api.post("/Dealer", form);
      notify(edit ? "Dealer updated" : "Dealer added");
      setOpen(false); load();
    } catch { notify("Error saving dealer", "error"); }
  };

  const doEdit = d => {
    setEdit(true); setErrors({});
    setForm({ ...empty, ...d, status: d.status || d.dealer_status || "Active", dealer_type: d.dealer_type || "B2B" });
    setOpen(true);
  };
  const doAdd = () => { setEdit(false); setErrors({}); setForm(empty); setOpen(true); };
  const doDel = async () => {
    try { await api.delete(`/Dealer/${confirmDel.id}`); notify("Deleted", "warning"); load(); }
    catch { notify("Delete failed", "error"); }
    finally { setConfirmDel({ open: false, id: null, name: "" }); }
  };

  const handleSort = col => { setOrder(p => orderBy === col && p === "asc" ? "desc" : "asc"); setOrderBy(col); setPage(0); };

  // ── File uploads (CP Form / Agreement copy) ──────────────────────────────
  const uploadFile = async (file, kind) => {
    if (!form.id) { notify("Save the dealer first, then upload files.", "warning"); return; }
    const fd = new FormData();
    fd.append("file", file);
    const endpoint = kind === "cp_form" ? "upload-cp-form" : "upload-cp-agreement";
    try {
      const r = await api.post(`/Dealer/${form.id}/${endpoint}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      setForm(p => ({ ...p, ...r.data }));
      notify("File uploaded");
      load();
    } catch { notify("File upload failed", "error"); }
  };

  const filtered = [...dealers]
    .filter(d => (d.dealer_name || "").toLowerCase().includes(search.toLowerCase()) || (d.company || "").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => { const va = (a[orderBy] || "").toString(), vb = (b[orderBy] || "").toString(); return order === "asc" ? va.localeCompare(vb) : vb.localeCompare(va); });

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const activeCount   = dealers.filter(d => (d.status || d.dealer_status) === "Active").length;
  const inactiveCount = dealers.filter(d => (d.status || d.dealer_status) === "Inactive").length;
  const companyOptions = companyList.map(c => c.company_name || c.name || "").filter(Boolean);
  const SortIcon = ({ col }) => <span style={{ display: "inline-flex", marginLeft: 4, opacity: orderBy === col ? 1 : 0.35 }}>{orderBy === col && order === "desc" ? Ico.sortup : Ico.sort}</span>;

  return (
    <>
      <style>{css}</style>
      <div className="dl-app">
        <div className="dl-header">
          <div className="hdr-left">
            <div className="hdr-icon">{Ico.store}</div>
            <div>
              <div className="hdr-title">Dealers / Store</div>
              <div className="hdr-sub">Manage all CRM dealers and store locations</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            
            <button className="btn-primary" style={{ background: "rgba(255,255,255,0.18)", border: "1.5px solid rgba(255,255,255,0.38)", backdropFilter: "blur(4px)" }} onClick={doAdd}>
              {Ico.plus} Add Dealer
            </button>
          </div>
        </div>

        <div className="kpi-row">
          {[
            { label: "Total Dealers",    value: dealers.length,  sub: "All registered",    cls: "kpi-blue",  icon: "🏪" },
            { label: "Active Dealers",   value: activeCount,     sub: "Currently active",  cls: "kpi-green", icon: "✅" },
            { label: "Inactive Dealers", value: inactiveCount,   sub: "Marked as inactive",cls: "kpi-red",   icon: "⛔" },
          ].map((k, i) => (
            <div key={i} className={`kpi-card ${k.cls}`}>
              <div style={{ position: "relative", zIndex: 1 }}>
                <div className="kpi-label">{k.label}</div>
                <div className="kpi-value">{k.value}</div>
                <div className="kpi-sub">{k.sub}</div>
              </div>
              <div className="kpi-icon">{k.icon}</div>
            </div>
          ))}
        </div>

        <div className="main-card">
          <div className="toolbar">
            <div className="toolbar-left">
              <span style={{ display: "flex", color: "#64748B" }}>{Ico.store}</span>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#0F172A" }}>All Dealers</span>
              <span className="tbl-count">{filtered.length}</span>
            </div>
            <div className="search-wrap">
              <span className="search-icon">{Ico.search}</span>
              <input className="search-input" placeholder="Search dealers…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} />
            </div>
          </div>

          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort("dealer_name")}>Dealer <SortIcon col="dealer_name" /></th>
                  <th>Type</th>
                  <th>Customer Type</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th onClick={() => handleSort("company")}>Company <SortIcon col="company" /></th>
                  <th onClick={() => handleSort("city")}>City <SortIcon col="city" /></th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={9}><div className="empty-state"><div className="empty-icon">🏪</div>No dealers found.</div></td></tr>
                ) : paged.map(d => {
                  const statusActive = (d.status || d.dealer_status) !== "Inactive";
                  const isB2B = (d.dealer_type || "B2B") !== "B2C";
                  return (
                    <tr key={d.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div className="dl-avatar" style={{ background: getColor(d.dealer_name) }}>{(d.dealer_name || "?").charAt(0).toUpperCase()}</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{d.dealer_name}</div>
                            {d.category && <div style={{ fontSize: 11, color: "#94A3B8" }}>{d.category}</div>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge" style={{ background: isB2B ? "#EFF6FF" : "#F5F3FF", color: isB2B ? "#2563EB" : "#7C3AED" }}>
                          {isB2B ? "🏢 B2B" : "🏪 B2C"}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: "#475569" }}>{d.customer_type || "—"}</td>
                      <td style={{ color: "#475569" }}>{d.email || "—"}</td>
                      <td className="mono">{d.phone || "—"}</td>
                      <td>
                        {d.company ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div className="co-avatar" style={{ background: getColor(d.company) }}>{getInitials(d.company)}</div>
                            <span style={{ fontSize: 13, fontWeight: 500 }}>{d.company}</span>
                          </div>
                        ) : "—"}
                      </td>
                      <td>
                        {(d.country || d.city) ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                            {d.country && <span style={{ fontSize: 11, color: "#94A3B8", fontWeight: 600 }}>{d.country.slice(0, 2).toUpperCase()}</span>}
                            {d.country && d.city && <span style={{ fontSize: 11, color: "#CBD5E1" }}>•</span>}
                            <span style={{ fontSize: 13 }}>{d.city}</span>
                          </div>
                        ) : "—"}
                      </td>
                      <td>
                        <span className="badge" style={{ background: statusActive ? "#D1FAE5" : "#FEE2E2", color: statusActive ? "#059669" : "#DC2626" }}>
                          {d.status || d.dealer_status || "Active"}
                        </span>
                      </td>
                      <td>
                        <div className="act-btns">
                          <button className="act-btn edit" title="Edit" onClick={() => doEdit(d)}>{Ico.edit}</button>
                          <AuditWhoButton iconSize={14} style={{ width: 26, height: 26 }} onClick={() => setWhoModalRecord(d)} />
                          <button className="act-btn del"  title="Delete" onClick={() => setConfirmDel({ open: true, id: d.id, name: d.dealer_name || "" })}>{Ico.trash}</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="pagination-info">Rows per page:</span>
              <select className="rows-select" value={rowsPerPage} onChange={e => { setRowsPerPage(+e.target.value); setPage(0); }}>
                {[5,10,20,50].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <span className="pagination-info">{page * rowsPerPage + 1}–{Math.min((page + 1) * rowsPerPage, filtered.length)} of {filtered.length}</span>
            </div>
            <div className="pagination-btns">
              <button className="pg-btn" disabled={page === 0} onClick={() => setPage(0)}>«</button>
              <button className="pg-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>‹</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pg = Math.max(0, Math.min(page - 2 + i, totalPages - Math.min(5, totalPages) + i));
                return <button key={pg} className={`pg-btn${pg === page ? " active" : ""}`} onClick={() => setPage(pg)}>{pg + 1}</button>;
              })}
              <button className="pg-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>›</button>
              <button className="pg-btn" disabled={page >= totalPages - 1} onClick={() => setPage(totalPages - 1)}>»</button>
            </div>
          </div>
        </div>

        <DealerModal
          open={open} edit={edit} form={form} setForm={setForm} errors={errors}
          onClose={() => setOpen(false)} onSave={save}
          companyOptions={companyOptions} productList={productList}
          stateOptions={stateOptions} categoryOptions={categoryOptions} countryOptions={countryOptions}
          constitutionOptions={constitutionOptions} dealerCategoryOptions={dealerCategoryOptions}
          dealerStatusOptions={dealerStatusOptions} zoneOptions={zoneOptions} cpClusterOptions={cpClusterOptions}
          onUploadFile={uploadFile}
          STORE_TYPES={STORE_TYPES} FULFILLMENT_CAPS={FULFILLMENT_CAPS} ONLINE_FLAGS={ONLINE_FLAGS}
        />
        <ConfirmDelete open={confirmDel.open} name={confirmDel.name} onCancel={() => setConfirmDel({ open: false, id: null, name: "" })} onConfirm={doDel} />
        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}
      </div>
    </>
  );
}