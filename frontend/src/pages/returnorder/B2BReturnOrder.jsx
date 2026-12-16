import React, { useState, useEffect } from "react";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import API from "../../api/api";
import { getDropdownValues } from "../../data/dropdownService";
import { useCurrencyList } from "../../api/useCurrency";
import CurrencyField from "../../components/CurrencyField";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }

  .ro-app { padding: 28px; width: 100%; }

  /* ── HEADER ── */
  .ro-header {
    background: linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #1D4ED8 100%);
    border-radius: 16px; padding: 26px 32px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden; margin-bottom: 24px;
    box-shadow: 0 8px 32px rgba(15,23,42,0.32);
  }
  .ro-header::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,0.05); }
  .ro-header::after  { content:''; position:absolute; bottom:-40px; right:130px; width:140px; height:140px; border-radius:50%; background:rgba(255,255,255,0.03); }
  .ro-header-left { display:flex; align-items:center; gap:16px; position:relative; z-index:1; }
  .ro-header-icon { width:52px; height:52px; background:rgba(255,255,255,0.13); border-radius:14px; display:flex; align-items:center; justify-content:center; border:1px solid rgba(255,255,255,0.2); font-size:24px; backdrop-filter:blur(8px); }
  .ro-header-title { font-size:22px; font-weight:800; color:#fff; line-height:1.2; letter-spacing:-0.3px; }
  .ro-header-sub   { font-size:13px; color:rgba(255,255,255,0.65); margin-top:3px; }
  .btn-new {
    background:#fff; color:#1E3A8A;
    font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700;
    padding:10px 20px; border-radius:10px; border:none; cursor:pointer;
    display:flex; align-items:center; gap:6px;
    position:relative; z-index:1;
    box-shadow:0 2px 8px rgba(0,0,0,0.14);
    transition:all 0.18s;
  }
  .btn-new:hover { transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,0.18); }

  /* ── KPI ROW ── */
  .kpi-row { display:grid; grid-template-columns:repeat(5,1fr); gap:14px; margin-bottom:24px; }
  .kpi-card {
    border-radius:14px; padding:18px 20px;
    display:flex; align-items:center; gap:14px;
    position:relative; overflow:hidden;
    box-shadow:0 4px 16px rgba(0,0,0,0.18);
  }
  .kpi-card::after { content:''; position:absolute; right:-18px; bottom:-18px; width:80px; height:80px; border-radius:50%; background:rgba(255,255,255,0.07); }
  .kpi-icon { width:42px; height:42px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:19px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.18); }
  .kpi-label { font-size:10px; font-weight:700; color:rgba(255,255,255,0.70); text-transform:uppercase; letter-spacing:0.07em; }
  .kpi-value { font-size:28px; font-weight:800; color:#fff; line-height:1; margin:5px 0 3px; }
  .kpi-sub   { font-size:10px; color:rgba(255,255,255,0.55); }
  .kpi-navy  { background:linear-gradient(135deg,#1E3A8A,#2563EB); }
  .kpi-amber { background:linear-gradient(135deg,#92400E,#D97706); }
  .kpi-green { background:linear-gradient(135deg,#065F46,#059669); }
  .kpi-red   { background:linear-gradient(135deg,#9F1239,#E11D48); }
  .kpi-purple{ background:linear-gradient(135deg,#4C1D95,#7C3AED); }
  .kpi-navy  .kpi-icon { background:rgba(255,255,255,0.16); }
  .kpi-amber .kpi-icon { background:rgba(255,255,255,0.16); }
  .kpi-green .kpi-icon { background:rgba(255,255,255,0.16); }
  .kpi-red   .kpi-icon { background:rgba(255,255,255,0.16); }
  .kpi-purple.kpi-icon { background:rgba(255,255,255,0.16); }

  /* ── MAIN CARD ── */
  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }

  /* ── TOOLBAR ── */
  .toolbar { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
  .search-wrap { position:relative; flex:1; min-width:220px; }
  .search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .search-input {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A;
    background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:8px 12px 8px 34px; outline:none; width:100%;
    transition:border 0.15s;
  }
  .search-input:focus { border-color:#2563EB; background:#fff; }
  .filter-pills { display:flex; gap:6px; flex-wrap:wrap; }
  .pill {
    padding:5px 12px; border-radius:7px; cursor:pointer;
    font-size:12px; font-weight:600; border:1px solid #E2E8F0;
    background:#F1F5F9; color:#64748B; transition:all 0.13s;
    font-family:'DM Sans',sans-serif;
  }
  .pill:hover { background:#E2E8F0; }
  .pill.active { background:#2563EB; color:#fff; border-color:#2563EB; }

  /* ── TABLE ── */
  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FAFBFF; }
  .mono { font-family:'DM Mono',monospace; font-size:12px; }

  /* ── CHIPS ── */
  .chip { display:inline-flex; align-items:center; font-size:11px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; border:1px solid; }
  .chip-blue   { background:#EFF6FF; color:#1D4ED8; border-color:#BFDBFE; }
  .chip-green  { background:#D1FAE5; color:#065F46; border-color:#A7F3D0; }
  .chip-amber  { background:#FEF3C7; color:#92400E; border-color:#FDE68A; }
  .chip-red    { background:#FEE2E2; color:#991B1B; border-color:#FECACA; }
  .chip-slate  { background:#F1F5F9; color:#475569; border-color:#CBD5E1; }
  .chip-purple { background:#F3E8FF; color:#6B21A8; border-color:#E9D5FF; }
  .chip-sky    { background:#E0F2FE; color:#0369A1; border-color:#BAE6FD; }

  /* ── PRIORITY CHIPS ── */
  .pri-High   { background:#FEE2E2; color:#991B1B; border-color:#FECACA; }
  .pri-Medium { background:#FEF3C7; color:#92400E; border-color:#FDE68A; }
  .pri-Low    { background:#F1F5F9; color:#475569; border-color:#CBD5E1; }

  /* ── STATUS CHIPS ── */
  .st-Draft          { background:#F1F5F9; color:#475569; border-color:#CBD5E1; }
  .st-Submitted      { background:#EFF6FF; color:#1D4ED8; border-color:#BFDBFE; }
  .st-Under-Review   { background:#FEF3C7; color:#92400E; border-color:#FDE68A; }
  .st-Approved       { background:#D1FAE5; color:#065F46; border-color:#A7F3D0; }
  .st-Rejected       { background:#FEE2E2; color:#991B1B; border-color:#FECACA; }
  .st-Completed      { background:#F3E8FF; color:#6B21A8; border-color:#E9D5FF; }

  /* ── ACTION BUTTONS ── */
  .btn-icon-sm { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:6px; transition:background 0.12s; }
  .btn-icon-sm:hover.edit { background:#EFF6FF; }
  .btn-icon-sm:hover.del  { background:#FEF2F2; }
  .actions-cell { display:flex; gap:4px; }

  /* ── SPINNER ── */
  .spinner-wrap { display:flex; align-items:center; justify-content:center; padding:56px 20px; }
  .spinner { width:28px; height:28px; border:3px solid #E2E8F0; border-top-color:#2563EB; border-radius:50%; animation:spin 0.7s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }

  /* ── EMPTY ── */
  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon  { font-size:38px; margin-bottom:10px; }

  /* ── TOAST ── */
  .toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; font-family:'DM Sans',sans-serif; }
  .toast-success { background:#059669; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px);} to{opacity:1;transform:translateY(0);} }

  /* ── MODAL ── */
  .modal-overlay {
    position:fixed;
    top:64px; left:0; right:0; bottom:0;
    background:rgba(15,23,42,0.48);
    display:flex; align-items:center; justify-content:center;
    z-index:1000; backdrop-filter:blur(3px);
    padding:20px;
  }
  .modal-box {
    background:#fff; border-radius:16px;
    width:100%; max-width:920px;
    max-height:calc(100vh - 64px - 20px);
    box-shadow:0 24px 60px rgba(0,0,0,0.20);
    overflow:hidden; animation:modalIn 0.18s ease;
    display:flex; flex-direction:column;
  }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px);} to{opacity:1;transform:scale(1) translateY(0);} }
  .modal-header {
    background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 55%,#1D4ED8 100%);
    padding:18px 24px;
    display:flex; align-items:center; justify-content:space-between;
    flex-shrink:0;
  }
  .modal-header-left { display:flex; align-items:center; gap:12px; }
  .modal-header-icon { width:38px; height:38px; background:rgba(255,255,255,0.15); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.2); }
  .modal-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-sub   { font-size:11px; color:rgba(255,255,255,0.60); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:4px; border-radius:6px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.13); color:#fff; }
  .modal-body   { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; min-height:420px; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── SECTION DIVIDERS ── */
  .sec-div { font-size:10px; font-weight:700; color:#2563EB; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; display:flex; align-items:center; gap:8px; }
  .sec-div::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .sec-block { margin-bottom:18px; }

  /* ── FORM GRID ── */
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr;     gap:14px; margin-bottom:14px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-1 { margin-bottom:14px; }
  .form-group  { display:flex; flex-direction:column; gap:5px; }
  .form-label  { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select, .form-textarea {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A;
    background:#fff; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:10px 13px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .form-input:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .form-textarea { resize:vertical; min-height:80px; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }

  /* ── CONFIRM MODAL ── */
  .confirm-box { background:#fff; border-radius:16px; width:100%; max-width:380px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; }
  .confirm-body { padding:30px 26px 18px; text-align:center; }
  .confirm-icon { width:54px; height:54px; border-radius:50%; background:#FEE2E2; display:flex; align-items:center; justify-content:center; font-size:22px; margin:0 auto 14px; }
  .confirm-title { font-size:16px; font-weight:700; color:#0F172A; margin-bottom:6px; }
  .confirm-desc  { font-size:13px; color:#64748B; }
  .confirm-footer { padding:14px 24px 22px; display:flex; gap:10px; }
  .confirm-footer button { flex:1; }

  /* ── BUTTONS ── */
  .btn-primary { background:#2563EB; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { background:#1D4ED8; transform:translateY(-1px); }
  .btn-primary:disabled { background:#93C5FD; cursor:not-allowed; transform:none; }
  .btn-primary.navy { background:linear-gradient(135deg,#1E3A8A,#2563EB); }
  .btn-primary.navy:hover { background:linear-gradient(135deg,#1E40AF,#1D4ED8); }
  .btn-primary.red { background:#DC2626; }
  .btn-primary.red:hover { background:#B91C1C; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  /* ── ORDERED ITEMS ── */
  .items-card { background:#fff; border:1px solid #E2E8F0; border-radius:12px; overflow:hidden; margin-bottom:14px; }
  .items-tbl-wrap { overflow-x:auto; }
  .items-table { width:100%; border-collapse:collapse; min-width:920px; }
  .items-table thead { background:#F8FAFC; }
  .items-table th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; padding:10px 8px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  .items-table td { padding:8px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  .items-table tr:last-child td { border-bottom:none; }
  .items-input, .items-select {
    font-family:'DM Sans',sans-serif; font-size:12.5px; color:#0F172A;
    background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:7px;
    padding:7px 9px; width:100%; outline:none; transition:border 0.15s, background 0.15s;
  }
  .items-input:focus, .items-select:focus { border-color:#2563EB; background:#fff; }
  .items-input::placeholder { color:#94A3B8; }
  select.items-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 8px center; padding-right:26px; }
  .items-remove { background:none; border:none; cursor:pointer; color:#FCA5A5; display:flex; padding:4px; border-radius:6px; transition:color 0.12s, background 0.12s; }
  .items-remove:hover { color:#E11D48; background:#FEF2F2; }
  .items-add-row {
    margin:12px 14px; padding:8px 16px;
    border:1.5px dashed #6EE7B7; background:#fff; color:#059669;
    font-size:12.5px; font-weight:700; border-radius:8px; cursor:pointer;
    display:inline-flex; align-items:center; gap:6px;
    transition:all 0.15s; font-family:'DM Sans',sans-serif;
  }
  .items-add-row:hover { background:#ECFDF5; border-color:#34D399; }
  .items-totals { display:flex; justify-content:flex-end; }
  .items-totals-box { width:280px; background:#fff; border:1px solid #E2E8F0; border-radius:12px; padding:16px 18px; }
  .items-totals-row { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:7px 0; font-size:13px; color:#475569; }
  .items-totals-row input {
    width:120px; text-align:right; font-family:'DM Mono',monospace; font-size:12.5px;
    padding:6px 8px; border:1.5px solid #E2E8F0; border-radius:7px; outline:none;
    background:#fff; color:#0F172A; transition:border 0.15s;
  }
  .items-totals-row input:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .items-grand { border-top:2px solid #0F172A; margin-top:6px; padding-top:10px; font-weight:800; font-size:14px; color:#0F172A; }
  .items-grand .grand-val { color:#059669; font-family:'DM Mono',monospace; }
  .mono-val { font-family:'DM Mono',monospace; font-weight:700; }

  @media(max-width:700px) {
    .kpi-row { grid-template-columns:1fr 1fr; }
    .form-grid-2,.form-grid-3 { grid-template-columns:1fr; }
  }
`;

// ─── Constants (dropdowns are now dynamic via useLookup) ────────

const EMPTY = {
  return_order_ref: "", original_so_ref: "", original_invoice_ref: "", po_number: "",
  company_name: "", contact_name: "", contact_id: "", company_id: "", deal_owner: "",
  return_type: "Full Return", return_reason: "Defective", return_category: "Product",
  items_json: "[]", sub_total: "", tax_amount: "", credit_amount: "",
  discount_amount: "", adjustment_amount: "", grand_total: "",
  resolution_type: "Credit Note", refund_mode: "Bank Transfer", replacement_so_ref: "",
  pickup_required: "No", pickup_address: "", courier_name: "", tracking_number: "",
  expected_pickup_date: "", status: "Draft", priority: "Medium",
  approved_by: "", approval_date: "", sla_due: "", rejection_reason: "",
  internal_notes: "", customer_remarks: "", credit_note_ref: "", credit_note_date: "",
  finance_approved: "No",
  currency: "INR", exchange_rate: 1, currency_source: "DEFAULT",
};

/* ─── SVG Icons ─────────────────────────────────────────── */
const IcoPlus = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
const IcoEdit = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>;
const IcoTrash = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /></svg>;
const IcoSearch = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
const IcoX = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
const IcoReturn = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.43" /></svg>;
const IcoWarn = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
const IcoCheck = () => <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>;
const IcoTrend = () => <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>;

/* ─── Status chip helper ─────────────────────────────────── */
const STATUS_CLASS = {
  "Draft": "st-Draft", "Submitted": "st-Submitted", "Under Review": "st-Under-Review",
  "Approved": "st-Approved", "Rejected": "st-Rejected", "Completed": "st-Completed",
};
function StatusBadge({ label }) {
  return <span className={`chip ${STATUS_CLASS[label] || "chip-slate"}`}>{label}</span>;
}

/* ─── Toast ─────────────────────────────────────────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast toast-${type}`}>{type === "success" ? <IcoCheck /> : <IcoWarn />} {msg}</div>;
}

function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type = "success") => setToast({ msg, type, key: Date.now() });
  return { toast, notify, clearToast: () => setToast(null) };
}

/* ─── Form Field Helper ──────────────────────────────────── */
function F({ label, name, form, set, type = "text", options, rows, required }) {
  const val = form[name] ?? "";
  const onChange = e => set(p => ({ ...p, [name]: e.target.value }));
  return (
    <div className="form-group">
      <label className="form-label">{label}{required && <span className="req">*</span>}</label>
      {options ? (
        <select className="form-select" value={val} onChange={onChange}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : rows ? (
        <textarea className="form-textarea" rows={rows} value={val} onChange={onChange} style={{ minHeight: rows * 34 }} />
      ) : (
        <input className="form-input" type={type} value={val} onChange={onChange}
          style={type === "date" || type === "datetime-local" ? { colorScheme: "light" } : undefined} />
      )}
    </div>
  );
}

/* ─── Section Block ──────────────────────────────────────── */
function Sec({ title, children }) {
  return (
    <div className="sec-block">
      <div className="sec-div">{title} <span /></div>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════ */
export default function B2BReturnOrder() {
  const returnTypes       = getDropdownValues("RETURN_TYPE");
  const returnCategories  = getDropdownValues("RETURN_CATEGORY");
  const returnReasons     = getDropdownValues("RETURN_REASON");
  const resolutionTypes   = getDropdownValues("RESOLUTION_TYPE");
  const refundModes       = getDropdownValues("REFUND_MODE");
  const returnStatuses    = getDropdownValues("RETURN_STATUS");
  const priorities        = getDropdownValues("PRIORITY");
  const yesNoOptions      = getDropdownValues("YES_NO");
  const typeOfSaleOptions = getDropdownValues("TYPE_OF_SALE");

  const FILTERS = ["All", ...(returnStatuses.length ? returnStatuses : ["Draft", "Submitted", "Under Review", "Approved", "Rejected", "Completed"])];

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const { toast, notify, clearToast } = useToast();

  const { currencies: currencyList } = useCurrencyList();
  const baseCurrency = currencyList.find(c => c.isBase)?.code || "INR";

  /* ── Ordered Items (line items) ── */
  const [items, setItems] = useState([]);
  const [productOptions, setProductOptions] = useState([]);
  const [invoiceOptions, setInvoiceOptions] = useState([]);
  const [soOptions, setSoOptions] = useState([]);

  // Load product master list for the "Product" dropdown
  useEffect(() => {
    API.get("/Product")
      .then(res => setProductOptions(res.data || []))
      .catch(() => setProductOptions([]));
  }, []);

  // Load Invoice list for Return Order Ref dropdown
  useEffect(() => {
    API.get("/Invoice")
      .then(res => setInvoiceOptions(Array.isArray(res.data) ? res.data : []))
      .catch(() => setInvoiceOptions([]));
  }, []);

  // Load Sales Orders for Return Order Ref dropdown
  useEffect(() => {
    API.get("/deals/getall")
      .then(res => {
        const deals = Array.isArray(res.data) ? res.data : [];
        // Collect any SO-like objects: deals that have subject/soNumber
        const allSOs = deals.filter(d => d.subject || d.soNumber || d.id);
        setSoOptions(allSOs);
      })
      .catch(() => setSoOptions([]));
  }, []);

  const blankItem = () => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    month: "", product_id: "", product_name: "",
    type_of_sale: "", sap_item_code: "", sap_sku: "",
    qty: "", price: "", description: "",
  });

  const addItemRow = () => setItems(prev => [...prev, blankItem()]);
  const removeItemRow = idx => setItems(prev => prev.filter((_, i) => i !== idx));

  const updateItemRow = (idx, field, value) => {
    setItems(prev => prev.map((it, i) => {
      if (i !== idx) return it;
      const updated = { ...it, [field]: value };
      // Auto-fill SAP Item Code / SKU / Price / Description from the Product master
      if (field === "product_id") {
        const p = productOptions.find(po => String(po.id) === String(value));
        if (p) {
          updated.product_name = p.productName ?? p.product_name ?? "";
          updated.sap_item_code = p.hsnCode ?? p.hsn_code ?? p.product_code ?? "";
          updated.sap_sku = p.sku ?? "";
          updated.price = p.price ?? "";
          updated.description = p.description ?? "";
        } else {
          updated.product_name = "";
        }
      }
      return updated;
    }));
  };

  /* ── Derived totals from line items ── */
  const itemsSubTotal = items.reduce(
    (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.price) || 0), 0
  );
  const discountAmt = Number(form.discount_amount) || 0;
  const adjustmentAmt = Number(form.adjustment_amount) || 0;
  const grandTotal = itemsSubTotal - discountAmt + adjustmentAmt;

  /* ── Load ── */
  const load = async () => {
    setLoading(true);
    try {
      const res = await API.get("/b2b/return-order");
      setRows(res.data || []);
    } catch { notify("Failed to load return orders", "error"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  /* ── KPIs — derived from live API data ── */
  const kpis = {
    total: rows.length,
    pending: rows.filter(r => r.status === "Under Review" || r.status === "Submitted").length,
    approved: rows.filter(r => r.status === "Approved").length,
    rejected: rows.filter(r => r.status === "Rejected").length,
    value: rows.reduce((s, r) => {
      const amt = Number(r.credit_amount || 0);
      const rate = parseFloat(r.exchange_rate || 1) || 1;
      return s + (r.currency && r.currency !== baseCurrency ? amt * rate : amt);
    }, 0).toLocaleString("en-IN"),
  };

  /* ── Filter ── */
  const visible = rows.filter(r => {
    const matchF = filter === "All" || r.status === filter;
    const q = search.toLowerCase();
    const matchS = !q
      || (r.return_order_ref || "").toLowerCase().includes(q)
      || (r.company_name || "").toLowerCase().includes(q)
      || (r.original_so_ref || "").toLowerCase().includes(q);
    return matchF && matchS;
  });

  /* ── CRUD ── */
  const openNew = () => { setForm(EMPTY); setItems([blankItem()]); setEditId(null); setOpen(true); };
  const openEdit = row => {
    setForm({ ...EMPTY, ...row });
    let parsed = [];
    try {
      const p = row.items_json ? JSON.parse(row.items_json) : [];
      if (Array.isArray(p)) parsed = p;
    } catch { parsed = []; }
    setItems(parsed.map(it => ({ ...blankItem(), ...it })));
    setEditId(row.id);
    setOpen(true);
  };

  const save = async () => {
    if (!form.company_name?.trim()) { notify("Company name is required", "error"); return; }
    setSaving(true);
    const payload = {
      ...form,
      items_json: JSON.stringify(items),
      sub_total: items.length ? itemsSubTotal.toFixed(2) : form.sub_total,
      discount_amount: form.discount_amount === "" ? 0 : form.discount_amount,
      adjustment_amount: form.adjustment_amount === "" ? 0 : form.adjustment_amount,
      grand_total: grandTotal.toFixed(2),
      credit_amount: items.length ? grandTotal.toFixed(2) : form.credit_amount,
    };
    try {
      if (editId) await API.put(`/b2b/return-order/${editId}`, payload);
      else await API.post("/b2b/return-order", payload);
      notify(editId ? "Return order updated" : "Return order created");
      setOpen(false);
      load();
    } catch { notify("Save failed", "error"); }
    finally { setSaving(false); }
  };

  const doDelete = async () => {
    try {
      await API.delete(`/b2b/return-order/${deleteId}`);
      notify("Deleted successfully");
      setDeleteId(null);
      load();
    } catch { notify("Delete failed", "error"); }
  };

  return (
    <>
      <style>{css}</style>
      <div className="ro-app">

        {/* ── Header Banner ── */}
        <div className="ro-header">
          <div className="ro-header-left">
            <div className="ro-header-icon"><IcoReturn /></div>
            <div>
              <div className="ro-header-title">Return Orders</div>
              <div className="ro-header-sub">Manage full/partial returns, credit notes &amp; logistics for B2B accounts</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center", position: "relative", zIndex: 1 }}>
            
            <button className="btn-new" onClick={openNew}><IcoPlus /> New Return Order</button>
          </div>
        </div>

        {/* ── KPI Cards — all values from live API ── */}
        <div className="kpi-row">
          <div className="kpi-card kpi-navy">
            <div className="kpi-icon">📋</div>
            <div>
              <div className="kpi-label">Total ROs</div>
              <div className="kpi-value">{kpis.total}</div>
              <div className="kpi-sub"><IcoTrend /> All records</div>
            </div>
          </div>
          <div className="kpi-card kpi-amber">
            <div className="kpi-icon">⏳</div>
            <div>
              <div className="kpi-label">Under Review</div>
              <div className="kpi-value">{kpis.pending}</div>
              <div className="kpi-sub"><IcoTrend /> Submitted + Review</div>
            </div>
          </div>
          <div className="kpi-card kpi-green">
            <div className="kpi-icon">✅</div>
            <div>
              <div className="kpi-label">Approved</div>
              <div className="kpi-value">{kpis.approved}</div>
              <div className="kpi-sub"><IcoTrend /> Cleared</div>
            </div>
          </div>
          <div className="kpi-card kpi-red">
            <div className="kpi-icon">❌</div>
            <div>
              <div className="kpi-label">Rejected</div>
              <div className="kpi-value">{kpis.rejected}</div>
              <div className="kpi-sub"><IcoTrend /> Declined</div>
            </div>
          </div>
          <div className="kpi-card kpi-purple">
            <div className="kpi-icon">💰</div>
            <div>
              <div className="kpi-label">Credit Value</div>
              <div className="kpi-value" style={{ fontSize: 18 }}>{baseCurrency} {kpis.value}</div>
              <div className="kpi-sub"><IcoTrend /> Total credit amt</div>
            </div>
          </div>
        </div>

        {/* ── Main Card ── */}
        <div className="main-card">
          {/* Toolbar */}
          <div className="toolbar">
            <div className="search-wrap">
              <span className="search-icon"><IcoSearch /></span>
              <input className="search-input" placeholder="Search ref, company, SO…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="filter-pills">
              {FILTERS.map(f => (
                <button key={f} className={`pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    {["RO Ref", "Company", "Original SO", "Type", "Reason", "Credit Amt", "Status", "Priority", "SLA Due", "Actions"].map(h => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 ? (
                    <tr><td colSpan={10}>
                      <div className="empty-state"><div className="empty-icon">📦</div>No return orders found</div>
                    </td></tr>
                  ) : visible.map(row => (
                    <tr key={row.id}>
                      <td><span className="mono" style={{ fontWeight: 700, color: "#2563EB" }}>{row.return_order_ref || `#${row.id}`}</span></td>
                      <td style={{ fontWeight: 500 }}>{row.company_name || "—"}</td>
                      <td style={{ color: "#64748B" }}><span className="mono">{row.original_so_ref || "—"}</span></td>
                      <td><span className="chip chip-sky">{row.return_type}</span></td>
                      <td style={{ color: "#475569", fontSize: 12 }}>{row.return_reason || "—"}</td>
                      <td>
                        {row.credit_amount
                          ? <span style={{ fontWeight: 700, fontFamily: "DM Mono,monospace", fontSize: 12 }}>
                            {row.currency || "INR"} {Number(row.credit_amount).toLocaleString("en-IN")}
                          </span>
                          : <span style={{ color: "#CBD5E1" }}>—</span>}
                      </td>
                      <td><StatusBadge label={row.status} /></td>
                      <td>
                        {row.priority && (
                          <span className={`chip pri-${row.priority}`}>{row.priority}</span>
                        )}
                      </td>
                      <td style={{ fontSize: 12, color: "#64748B" }}>
                        {row.sla_due ? new Date(row.sla_due).toLocaleDateString("en-IN") : "—"}
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button className="btn-icon-sm edit" title="Edit"
                            style={{ color: "#2563EB" }} onClick={() => openEdit(row)}>
                            <IcoEdit />
                          </button>
                          <AuditWhoButton iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(row)} />
                          <button className="btn-icon-sm del" title="Delete"
                            style={{ color: "#E11D48" }} onClick={() => setDeleteId(row.id)}>
                            <IcoTrash />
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

        {/* ═══ FORM MODAL ═══ */}
        {open && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setOpen(false)}>
            <div className="modal-box">

              {/* Header */}
              <div className="modal-header">
                <div className="modal-header-left">
                  <div className="modal-header-icon">📦</div>
                  <div>
                    <div className="modal-title">{editId ? "Edit Return Order" : "New B2B Return Order"}</div>
                    <div className="modal-sub">{editId ? "Update return order details" : "Create a new return order record"}</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setOpen(false)}><IcoX /></button>
              </div>

              {/* Body */}
              <div className="modal-body">

                {/* ── 1. Reference Numbers ── */}
                <Sec title="Reference Numbers">
                  <div className="form-grid-2">
                    {/* Return Order Ref — combined Invoice + SO dropdown */}
                    <div className="form-group">
                      <label className="form-label">Return Order Ref</label>
                      <select className="form-select" value={form.return_order_ref}
                        onChange={e => setForm(f => ({ ...f, return_order_ref: e.target.value }))}>
                        <option value="">— Select Invoice or SO —</option>
                        {invoiceOptions.length > 0 && (
                          <optgroup label="── Invoices ──">
                            {invoiceOptions.map(inv => {
                              const ref = inv.invoiceNumber || inv.invoice_number || inv.invoiceRef || `INV-${inv.id}`;
                              return <option key={`inv-${inv.id}`} value={ref}>{ref}{inv.companyName ? ` — ${inv.companyName}` : ""}</option>;
                            })}
                          </optgroup>
                        )}
                        {soOptions.length > 0 && (
                          <optgroup label="── Sales Orders ──">
                            {soOptions.map(so => {
                              const ref = so.subject || so.soNumber || so.so_number || `SO-${so.id}`;
                              return <option key={`so-${so.id}`} value={ref}>{ref}{so.companyName ? ` — ${so.companyName}` : ""}</option>;
                            })}
                          </optgroup>
                        )}
                        {invoiceOptions.length === 0 && soOptions.length === 0 && (
                          <option disabled>Loading…</option>
                        )}
                      </select>
                    </div>
                    <F label="Original Sales Order Ref" name="original_so_ref" form={form} set={setForm} />
                  </div>
                  <div className="form-grid-2">
                    <F label="Original Invoice Ref" name="original_invoice_ref" form={form} set={setForm} />
                    <F label="PO Number" name="po_number" form={form} set={setForm} />
                  </div>
                </Sec>

                {/* ── 2. Parties ── */}
                <Sec title="Parties">
                  <div className="form-grid-3">
                    <F label="Company Name" name="company_name" form={form} set={setForm} required />
                    <F label="Contact Name" name="contact_name" form={form} set={setForm} />
                    <F label="Deal Owner" name="deal_owner" form={form} set={setForm} />
                  </div>
                </Sec>

                {/* ── 3. Ordered Items ── */}
                <Sec title="Ordered Items">
                  <div className="items-card">
                    <div className="items-tbl-wrap">
                      <table className="items-table">
                        <thead>
                          <tr>
                            {["Month", "Product", "Type of Sale", "SAP Item Code", "SAP SKU", "Qty", "Price (₹)", "Description", ""].map(h => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((it, idx) => (
                            <tr key={it.id}>
                              <td>
                                <input type="date" className="items-input" value={it.month}
                                  onChange={e => updateItemRow(idx, "month", e.target.value)}
                                  style={{ colorScheme: "light" }} />
                              </td>
                              <td>
                                <select className="items-select" value={it.product_id}
                                  onChange={e => updateItemRow(idx, "product_id", e.target.value)}>
                                  <option value="">Select product…</option>
                                  {productOptions.map(p => (
                                    <option key={p.id} value={p.id}>{p.productName || p.product_name || `Product #${p.id}`}</option>
                                  ))}
                                </select>
                              </td>
                              <td>
                                <select className="items-select" value={it.type_of_sale}
                                  onChange={e => updateItemRow(idx, "type_of_sale", e.target.value)}>
                                  <option value="">— Select —</option>
                                  {typeOfSaleOptions.map(o => <option key={o} value={o}>{o}</option>)}
                                </select>
                              </td>
                              <td>
                                <input className="items-input" placeholder="Item code" value={it.sap_item_code}
                                  onChange={e => updateItemRow(idx, "sap_item_code", e.target.value)} />
                              </td>
                              <td>
                                <input className="items-input" placeholder="SKU" value={it.sap_sku}
                                  onChange={e => updateItemRow(idx, "sap_sku", e.target.value)} />
                              </td>
                              <td>
                                <input type="number" className="items-input" value={it.qty}
                                  onChange={e => updateItemRow(idx, "qty", e.target.value)}
                                  style={{ width: 70 }} />
                              </td>
                              <td>
                                <input type="number" className="items-input" value={it.price}
                                  onChange={e => updateItemRow(idx, "price", e.target.value)}
                                  style={{ width: 90 }} />
                              </td>
                              <td>
                                <input className="items-input" placeholder="Description" value={it.description}
                                  onChange={e => updateItemRow(idx, "description", e.target.value)} />
                              </td>
                              <td>
                                <button className="items-remove" title="Remove row" onClick={() => removeItemRow(idx)}>
                                  <IcoX />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <button className="items-add-row" onClick={addItemRow}><IcoPlus /> Add Row</button>
                  </div>

                  <div className="items-totals">
                    <div className="items-totals-box">
                      <div className="items-totals-row">
                        <span>Sub Total (₹)</span>
                        <span className="mono-val">₹{itemsSubTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="items-totals-row">
                        <span>Discount (₹)</span>
                        <input type="number" value={form.discount_amount}
                          onChange={e => setForm(f => ({ ...f, discount_amount: e.target.value }))} />
                      </div>
                      <div className="items-totals-row">
                        <span>Adjustment (₹)</span>
                        <input type="number" value={form.adjustment_amount}
                          onChange={e => setForm(f => ({ ...f, adjustment_amount: e.target.value }))} />
                      </div>
                      <div className="items-totals-row items-grand">
                        <span>Grand Total (₹)</span>
                        <span className="grand-val">₹{grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>
                  </div>
                </Sec>

                {/* ── 4. Return Details ── */}
                <Sec title="Return Details">
                  <div className="form-grid-3">
                    <F label="Return Type" name="return_type" form={form} set={setForm}
                      options={returnTypes} />
                    <F label="Return Category" name="return_category" form={form} set={setForm}
                      options={returnCategories} />
                    <F label="Return Reason" name="return_reason" form={form} set={setForm}
                      options={returnReasons} />
                  </div>
                  <div className="form-grid-3">
                    <F label="Sub Total (₹)" name="sub_total" form={form} set={setForm} type="number" />
                    <F label="Tax Amount (₹)" name="tax_amount" form={form} set={setForm} type="number" />
                    <F label="Credit Amount (₹)" name="credit_amount" form={form} set={setForm} type="number" />
                  </div>
                  {/* Currency Field — kept as-is from original */}
                  <div className="form-grid-1">
                    <CurrencyField
                      currency={form.currency || baseCurrency}
                      exchangeRate={parseFloat(form.exchange_rate) || 1}
                      source={form.currency_source || "DEFAULT"}
                      currencies={currencyList}
                      baseCurrency={baseCurrency}
                      onChange={(code, rate, source) =>
                        setForm(f => ({ ...f, currency: code, exchange_rate: rate, currency_source: source }))
                      }
                    />
                  </div>
                </Sec>

                {/* ── 5. Resolution ── */}
                <Sec title="Resolution">
                  <div className="form-grid-3">
                    <F label="Resolution Type" name="resolution_type" form={form} set={setForm}
                      options={resolutionTypes} />
                    <F label="Refund Mode" name="refund_mode" form={form} set={setForm}
                      options={refundModes} />
                    <F label="Finance Approved" name="finance_approved" form={form} set={setForm}
                      options={yesNoOptions} />
                  </div>
                  <div className="form-grid-3">
                    <F label="Replacement SO Ref" name="replacement_so_ref" form={form} set={setForm} />
                    <F label="Credit Note Ref" name="credit_note_ref" form={form} set={setForm} />
                    <F label="Credit Note Date" name="credit_note_date" form={form} set={setForm} type="date" />
                  </div>
                </Sec>

                {/* ── 6. Logistics ── */}
                <Sec title="Logistics">
                  <div className="form-grid-3">
                    <F label="Pickup Required" name="pickup_required" form={form} set={setForm} options={yesNoOptions} />
                    <F label="Courier Name" name="courier_name" form={form} set={setForm} />
                    <F label="Tracking Number" name="tracking_number" form={form} set={setForm} />
                  </div>
                  <div className="form-grid-2">
                    <F label="Expected Pickup Date" name="expected_pickup_date" form={form} set={setForm} type="date" />
                    <F label="Pickup Address" name="pickup_address" form={form} set={setForm} rows={2} />
                  </div>
                </Sec>

                {/* ── 7. Status & Approval ── */}
                <Sec title="Status & Approval">
                  <div className="form-grid-3">
                    <F label="Status" name="status" form={form} set={setForm}
                      options={returnStatuses} />
                    <F label="Priority" name="priority" form={form} set={setForm}
                      options={priorities} />
                    <F label="Approved By" name="approved_by" form={form} set={setForm} />
                  </div>
                  <div className="form-grid-3">
                    <F label="Approval Date" name="approval_date" form={form} set={setForm} type="date" />
                    <F label="SLA Due" name="sla_due" form={form} set={setForm} type="datetime-local" />
                    <div /> {/* spacer */}
                  </div>
                  <div className="form-grid-1">
                    <F label="Rejection Reason" name="rejection_reason" form={form} set={setForm} rows={2} />
                  </div>
                </Sec>

                {/* ── 8. Notes ── */}
                <Sec title="Notes">
                  <div className="form-grid-2">
                    <F label="Customer Remarks" name="customer_remarks" form={form} set={setForm} rows={3} />
                    <F label="Internal Notes" name="internal_notes" form={form} set={setForm} rows={3} />
                  </div>
                </Sec>

              </div>

              {/* Footer */}
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
                <button className="btn-primary navy" onClick={save} disabled={saving}>
                  {saving ? "Saving…" : editId ? "Update Order" : "Create Order"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ═══ DELETE CONFIRM ═══ */}
        {!!deleteId && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteId(null)}>
            <div className="confirm-box">
              <div className="confirm-body">
                <div className="confirm-icon">🗑️</div>
                <div className="confirm-title">Delete Return Order?</div>
                <div className="confirm-desc">This action cannot be undone. The return order will be permanently removed.</div>
              </div>
              <div className="confirm-footer">
                <button className="btn-outline" onClick={() => setDeleteId(null)}>Cancel</button>
                <button className="btn-primary red" onClick={doDelete}>Delete</button>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}

        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
      </div>
    </>
  );
}