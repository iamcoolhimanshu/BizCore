import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getDropdownValues, getCountries, getStatesByCountry } from "../../data/dropdownService";
import api from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

const MGMT_SELF     = 1;
const MGMT_COMPANY  = 2;
const MGMT_PLATFORM = 3;

const emptyContact = {
  id: null,
  first_name: "", last_name: "", email: "", phone: "",
  company_name: "", title: "", products: "", description: "",
  mailing_city: "", mailing_zip: "", mailing_state: "",
  mailing_street: "", mailing_country: "", mobile_: "",
  hoke_phone: "", contact_owner: "", lead_source: "", email_opt_out: "",
  customer_type: "", primary_identifier: "", dob: "", anniversary: "",
  gender: "", preferred_store: "", preferred_channel: "",
  household_id: "", family_role: "", consent_email: "",
  consent_sms: "", consent_whatsapp: "", loyalty_id: "",
  loyalty_tier: "", customer_state: "",
  // ── Management type ──────────────────────────────────────────────────────
  management_type_id: MGMT_SELF,
  company_id: null,
  verification_status: "pending",
  managed_by: null,
  department: "", employee_role: "", reporting_manager: "",
  compliance_status: "", fraud_check_status: "",
  verified_badge: false,
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background: linear-gradient(180deg, #F3F6FD 0%, #F7F9FC 100%); min-height: 100vh; color: #0F172A; }

  .ct-app { padding: 22px 26px 36px; width: 100%; }

  /* ── HEADER ── */
  .ct-header {
    background: linear-gradient(135deg, #1E1B4B 0%, #4338CA 52%, #0284C7 100%);
    border-radius: 16px; padding: 20px 26px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden; margin-bottom: 18px;
    box-shadow: 0 10px 28px rgba(67,56,202,0.22);
  }
  .ct-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .ct-header::after  { content:''; position:absolute; bottom:-40px; right:160px; width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .hdr-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon  { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; letter-spacing:-0.02em; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.72); margin-top:3px; }
  .hdr-right { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }

  /* ── HEADER SEARCH ── */
  .hdr-search-wrap { position:relative; }
  .hdr-search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:rgba(255,255,255,0.75); pointer-events:none; display:flex; }
  .hdr-search-input { font-family:inherit; font-size:13px; color:#fff; background:rgba(255,255,255,0.14); border:1.5px solid rgba(255,255,255,0.28); border-radius:10px; padding:8px 12px 8px 34px; outline:none; width:240px; transition:all 0.15s; }
  .hdr-search-input::placeholder { color:rgba(255,255,255,0.68); }
  .hdr-search-input:focus { background:rgba(255,255,255,0.22); border-color:rgba(255,255,255,0.6); }

  /* ── KPI ROW (Workspace Setup Pastel-Gradient Card Style) ── */
  .kpi-row { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:18px; }
  .kpi-card {
    border-radius:16px; padding:16px 18px 14px;
    display:flex; flex-direction:column; gap:12px;
    position:relative; overflow:hidden;
    transition:transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  }
  .kpi-card:hover { transform:translateY(-2px); }
  .kpi-blue   { background:linear-gradient(135deg,#EEF2FF 0%,#F8FAFF 55%,#FFFFFF 100%); border:1.5px solid #C7D2FE; box-shadow:0 4px 14px rgba(79,70,229,0.08); }
  .kpi-blue:hover { border-color:#818CF8; box-shadow:0 8px 22px rgba(79,70,229,0.14); }
  .kpi-green  { background:linear-gradient(135deg,#ECFDF5 0%,#F4FBF8 55%,#FFFFFF 100%); border:1.5px solid #A7F3D0; box-shadow:0 4px 14px rgba(5,150,105,0.08); }
  .kpi-green:hover { border-color:#34D399; box-shadow:0 8px 22px rgba(5,150,105,0.14); }
  .kpi-purple { background:linear-gradient(135deg,#F5F3FF 0%,#FAF8FF 55%,#FFFFFF 100%); border:1.5px solid #DDD6FE; box-shadow:0 4px 14px rgba(124,58,237,0.08); }
  .kpi-purple:hover { border-color:#A78BFA; box-shadow:0 8px 22px rgba(124,58,237,0.14); }
  .kpi-top   { display:flex; align-items:center; justify-content:space-between; gap:12px; }
  .kpi-head  { display:flex; align-items:center; gap:11px; min-width:0; }
  .kpi-icon  { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; }
  .kpi-blue .kpi-icon   { background:#E0E7FF; border:1px solid #C7D2FE; }
  .kpi-green .kpi-icon  { background:#D1FAE5; border:1px solid #A7F3D0; }
  .kpi-purple .kpi-icon { background:#EDE9FE; border:1px solid #DDD6FE; }
  .kpi-label { font-size:13.5px; font-weight:800; color:#0F172A; line-height:1.2; }
  .kpi-tag   { display:inline-block; margin-top:4px; font-size:10px; font-weight:700; padding:2px 8px; border-radius:99px; }
  .kpi-blue .kpi-tag   { background:#E0E7FF; color:#4338CA; }
  .kpi-green .kpi-tag  { background:#D1FAE5; color:#047857; }
  .kpi-purple .kpi-tag { background:#EDE9FE; color:#6D28D9; }
  .kpi-value { width:40px; height:40px; border-radius:12px; background:#fff; display:flex; align-items:center; justify-content:center; font-size:18px; font-weight:800; font-variant-numeric:tabular-nums; flex-shrink:0; box-shadow:0 2px 6px rgba(15,23,42,0.06); }
  .kpi-blue .kpi-value   { color:#4338CA; border:1px solid #C7D2FE; }
  .kpi-green .kpi-value  { color:#047857; border:1px solid #A7F3D0; }
  .kpi-purple .kpi-value { color:#6D28D9; border:1px solid #DDD6FE; }
  .kpi-sub-box { background:rgba(255,255,255,0.86); border:1px solid rgba(148,163,184,0.18); border-radius:10px; padding:8px 12px; font-size:11.5px; font-weight:500; color:#475569; }

  /* ── MAIN CARD ── */
  .main-card { background:#fff; border-radius:15px; border:1px solid #E5E7EB; box-shadow:0 1px 4px rgba(15,23,42,0.04); overflow:hidden; }

  /* ── TOOLBAR ── */
  .toolbar { padding:13px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .toolbar-left { display:flex; align-items:center; gap:10px; }
  .tbl-count { font-size:12px; color:#64748B; font-weight:600; background:#F8FAFC; border:1px solid #E5E7EB; padding:4px 10px; border-radius:99px; }
  .sort-btn { font-family:inherit; font-size:12.5px; font-weight:600; color:#334155; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:7px 13px; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .sort-btn:hover { border-color:#4F46E5; color:#4F46E5; background:#EEF2FF; }

  /* ── TABLE ── */
  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#FAFBFD; }
  th { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; padding:11px 14px; text-align:left; border-bottom:1px solid #E5E7EB; white-space:nowrap; }
  th:last-child { text-align:right; padding-right:20px; }
  td { font-size:13px; color:#1E293B; padding:12px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  td:last-child { padding-right:20px; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#F8FAFF; }
  .mono { font-family:'DM Mono',monospace; font-size:11.5px; }

  /* ── AVATAR ── */
  .ct-avatar { width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:700; color:#fff; flex-shrink:0; }

  /* ── BADGE ── */
  .badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }
  .badge-self     { background:#EFF6FF; color:#2563EB; }
  .badge-company  { background:#F0FDF4; color:#059669; }
  .badge-platform { background:#FAF5FF; color:#7C3AED; }

  /* ── PAGINATION ── */
  .pagination { display:flex; align-items:center; justify-content:space-between; padding:12px 20px; border-top:1px solid #F1F5F9; flex-wrap:wrap; gap:10px; }
  .pag-info { font-size:12px; color:#64748B; }
  .pag-btns { display:flex; align-items:center; gap:6px; }
  .pag-btn { font-family:inherit; font-size:12px; font-weight:600; color:#475569; background:#fff; border:1.5px solid #E2E8F0; border-radius:7px; padding:5px 11px; cursor:pointer; transition:all 0.12s; }
  .pag-btn:hover:not(:disabled) { border-color:#4F46E5; color:#4F46E5; background:#EEF2FF; }
  .pag-btn:disabled { opacity:0.4; cursor:not-allowed; }
  .pag-btn.active { background:#4F46E5; color:#fff; border-color:#4F46E5; }
  .rows-select { font-family:inherit; font-size:12px; color:#475569; background:#fff; border:1.5px solid #E2E8F0; border-radius:7px; padding:5px 8px; cursor:pointer; outline:none; }

  /* ── ACTION BUTTONS (Unified 3-button pill boxes matching AuditWhoButton) ── */
  .act-btn {
    width: 30px; height: 30px;
    display: inline-flex; align-items: center; justify-content: center;
    border-radius: 8px;
    border: 1.5px solid #CBD5E1;
    background: #F8FAFC;
    color: #475569;
    cursor: pointer;
    transition: all 0.18s ease-in-out;
    box-shadow: 0 1px 2px rgba(0,0,0,0.04);
  }
  .act-btn.edit:hover { border-color:#6366F1; background:#EEF2FF; color:#4F46E5; transform:translateY(-1px); }
  .act-btn.del:hover  { border-color:#F43F5E; background:#FFF1F2; color:#E11D48; transform:translateY(-1px); }
  .act-btns { display:flex; gap:6px; justify-content:flex-end; align-items:center; }

  /* ── EMPTY ── */
  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:38px; margin-bottom:10px; }

  /* ── TOAST ── */
  .ct-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; font-family:'DM Sans',sans-serif; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  /* ── FULL PAGE CONTACT FORM (replaces popup modal) ── */
  .ct-fullpage { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; animation:fadeSlide 0.18s ease; }
  .fullpage-hdr { padding:18px 24px; display:flex; align-items:center; justify-content:space-between; background:linear-gradient(135deg,#1E1B4B 0%,#4338CA 55%,#0284C7 100%); }
  .fullpage-hdr-left { display:flex; align-items:center; gap:12px; }
  .fullpage-hdr-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.16); }
  .fullpage-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .fullpage-hdr-sub { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .fullpage-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .fullpage-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .fullpage-body { padding:24px 28px; background:#F8FAFC; max-height:none; overflow:visible; }
  .fullpage-footer { padding:16px 28px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:12px; background:#fff; position:sticky; bottom:0; }
  .fullpage-back-btn { display:inline-flex; align-items:center; gap:6px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#2563EB; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:8px 14px; cursor:pointer; transition:all 0.15s; }
  .fullpage-back-btn:hover { background:#DBEAFE; border-color:#93C5FD; }
  /* Legacy modal classes kept for ConfirmDelete only */
  .modal-overlay { position:fixed; top:64px; left:0; right:0; bottom:0; background:rgba(15,23,42,0.48); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:640px; max-height:calc(100vh - 64px - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; background:linear-gradient(135deg,#1E1B4B 0%,#4338CA 55%,#0284C7 100%); }
  .modal-hdr-left  { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon  { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.16); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body   { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── FORM ── */
  .sec-divider { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; display:flex; align-items:center; gap:8px; }
  .sec-divider.blue   { color:#2563EB; }
  .sec-divider.purple { color:#7C3AED; }
  .sec-divider.teal   { color:#0891B2; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .sec-block { margin-bottom:18px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-1 { margin-bottom:14px; }
  .form-group  { display:flex; flex-direction:column; gap:5px; }
  .form-label  { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select, .form-textarea {
    font-family:inherit; font-size:13px; color:#0F172A;
    background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:10px;
    padding:10px 13px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s, background 0.15s;
  }
  .form-input:hover, .form-select:hover, .form-textarea:hover { background:#fff; border-color:#A5B4FC; }
  .form-input:focus, .form-select:focus, .form-textarea:focus { background:#fff; border-color:#4F46E5; box-shadow:0 0 0 3px rgba(79,70,229,0.12); }
  .form-textarea { resize:vertical; min-height:80px; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  .form-input:disabled, .form-select:disabled { background:#F1F5F9; cursor:not-allowed; color:#94A3B8; }

  /* ── RADIO GROUP ── */
  .radio-group { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:4px; }
  .radio-card {
    flex:1; min-width:150px; border:2px solid #E2E8F0; border-radius:11px;
    padding:12px 14px; cursor:pointer; transition:all 0.15s;
    display:flex; align-items:flex-start; gap:10px; background:#fff;
    position:relative;
  }
  .radio-card:hover { border-color:#94A3B8; background:#F8FAFC; }
  .radio-card.selected-self     { border-color:#2563EB; background:#EFF6FF; }
  .radio-card.selected-company  { border-color:#059669; background:#F0FDF4; }
  .radio-card.selected-platform { border-color:#7C3AED; background:#FAF5FF; }
  .radio-dot {
    width:16px; height:16px; border-radius:50%; border:2px solid #CBD5E1;
    flex-shrink:0; margin-top:2px; display:flex; align-items:center; justify-content:center;
    transition:all 0.12s;
  }
  .radio-card.selected-self     .radio-dot { border-color:#2563EB; background:#2563EB; }
  .radio-card.selected-company  .radio-dot { border-color:#059669; background:#059669; }
  .radio-card.selected-platform .radio-dot { border-color:#7C3AED; background:#7C3AED; }
  .radio-dot-inner { width:6px; height:6px; border-radius:50%; background:#fff; }
  .radio-card-body { flex:1; }
  .radio-card-title { font-size:12.5px; font-weight:700; color:#0F172A; margin-bottom:2px; }
  .radio-card-desc  { font-size:11px; color:#64748B; line-height:1.45; }
  .radio-card-icon  { font-size:18px; flex-shrink:0; }

  /* Conditional section animation */
  .cond-section { animation:fadeSlide 0.18s ease; }
  @keyframes fadeSlide { from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)} }

  /* Platform info banner */
  .platform-banner {
    background:linear-gradient(135deg,#FAF5FF,#EDE9FE); border:1.5px solid #C4B5FD;
    border-radius:10px; padding:12px 14px; margin-bottom:14px;
    display:flex; align-items:flex-start; gap:10px; font-size:12px; color:#5B21B6;
    line-height:1.5;
  }
  .platform-banner-icon { font-size:16px; flex-shrink:0; margin-top:1px; }

  /* Company info banner */
  .company-banner {
    background:linear-gradient(135deg,#F0FDF4,#DCFCE7); border:1.5px solid #86EFAC;
    border-radius:10px; padding:12px 14px; margin-bottom:14px;
    display:flex; align-items:flex-start; gap:10px; font-size:12px; color:#166534;
    line-height:1.5;
  }
  .company-banner-icon { font-size:16px; flex-shrink:0; margin-top:1px; }

  /* ── AUTOCOMPLETE DROPDOWN ── */
  .ac-wrap { position:relative; }
  .ac-dropdown { position:absolute; top:calc(100% + 4px); left:0; right:0; background:#fff; border:1.5px solid #E2E8F0; border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,0.12); z-index:200; max-height:220px; overflow-y:auto; padding:4px; }
  .ac-option { display:flex; align-items:center; gap:10px; padding:8px 10px; border-radius:7px; cursor:pointer; font-size:13px; color:#1E293B; transition:background 0.1s; }
  .ac-option:hover, .ac-option.highlighted { background:#EFF6FF; color:#2563EB; }
  .ac-flag { width:18px; height:13px; border-radius:2px; object-fit:cover; flex-shrink:0; }

  /* ── CONFIRM MODAL ── */
  .confirm-box { background:#fff; border-radius:16px; width:100%; max-width:400px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; }
  .confirm-hdr { background:linear-gradient(135deg,#7F1D1D,#DC2626); padding:18px 24px; display:flex; align-items:center; gap:12px; }
  .confirm-hdr-icon { width:36px; height:36px; border-radius:10px; background:rgba(255,255,255,0.15); display:flex; align-items:center; justify-content:center; font-size:18px; }
  .confirm-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .confirm-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.7); margin-top:2px; }
  .confirm-body  { padding:24px; font-size:14px; color:#334155; line-height:1.6; }
  .confirm-footer { padding:14px 24px 22px; display:flex; gap:10px; }
  .confirm-footer button { flex:1; }

  /* ── BUTTONS ── */
  .btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { filter:brightness(0.90); transform:translateY(-1px); }
  .btn-blue { background:linear-gradient(135deg,#2563EB,#0891B2); }
  .btn-red  { background:linear-gradient(135deg,#DC2626,#B91C1C); box-shadow:0 3px 10px rgba(220,38,38,0.35); }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  @media (max-width:700px) {
    .kpi-row { grid-template-columns:1fr; }
    .form-grid-2 { grid-template-columns:1fr; }
    .radio-group { flex-direction:column; }
  }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
  people: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  plus:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  search: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  sort:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
  x:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  trash2: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
};

const AV_COLORS = ["#2563EB","#7C3AED","#059669","#D97706","#0891B2","#DC2626"];
const getAvc = n => AV_COLORS[(n?.charCodeAt(0)||0) % AV_COLORS.length];

// ─── Management type label helpers ───────────────────────────────────────────
const mgmtLabel = id => id === MGMT_COMPANY ? "Company Managed" : id === MGMT_PLATFORM ? "Platform Managed" : "Self Managed";
const mgmtBadgeClass = id => id === MGMT_COMPANY ? "badge-company" : id === MGMT_PLATFORM ? "badge-platform" : "badge-self";

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(()=>{ const t=setTimeout(onClose,3500); return ()=>clearTimeout(t); },[onClose]);
  return <div className={`ct-toast toast-${type}`}>{type==="success"?"✓":type==="warning"?"🗑":"✕"} {msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type="success") => setToast({msg,type,key:Date.now()});
  return { toast, notify, clearToast:()=>setToast(null) };
}

// ─── Autocomplete component ───────────────────────────────────────────────────
function AcSelect({ options, value, onChange, placeholder, disabled=false, showFlag=false }) {
  const [q, setQ]       = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi]     = useState(-1);
  const ref             = React.useRef(null);

  useEffect(()=>{
    const h = e=>{ if(ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown",h);
    return ()=>document.removeEventListener("mousedown",h);
  },[]);

  const displayVal = value
    ? (options.find(o=>o.value===value||o.label===value)?.label || value)
    : "";

  const filtered = q
    ? options.filter(o=>o.label.toLowerCase().includes(q.toLowerCase()))
    : options;

  const pick = (o) => { onChange(o); setQ(""); setOpen(false); setHi(-1); };

  const onKey = e => {
    if(!open) return;
    if(e.key==="ArrowDown") { e.preventDefault(); setHi(p=>Math.min(p+1,filtered.length-1)); }
    else if(e.key==="ArrowUp") { e.preventDefault(); setHi(p=>Math.max(p-1,0)); }
    else if(e.key==="Enter" && hi>=0) { pick(filtered[hi]); }
    else if(e.key==="Escape") setOpen(false);
  };

  return (
    <div className="ac-wrap" ref={ref}>
      <input
        className="form-input"
        placeholder={disabled ? "Select country first" : placeholder}
        value={open ? q : displayVal}
        disabled={disabled}
        onChange={e=>{ setQ(e.target.value); setOpen(true); setHi(-1); }}
        onFocus={()=>{ if(!disabled){ setQ(""); setOpen(true); } }}
        onKeyDown={onKey}
        style={disabled?{background:"#F1F5F9",cursor:"not-allowed",color:"#94A3B8"}:undefined}
      />
      {open && filtered.length>0 && (
        <div className="ac-dropdown">
          {filtered.map((o,i)=>(
            <div key={o.value||o.label}
              className={`ac-option${i===hi?" highlighted":""}`}
              onMouseDown={()=>pick(o)}
              onMouseEnter={()=>setHi(i)}
            >
              {showFlag && o.code && (
                <img className="ac-flag"
                  src={`https://flagcdn.com/w20/${o.code.toLowerCase()}.png`}
                  alt="" />
              )}
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Form helpers ─────────────────────────────────────────────────────────────
function FG({ label, req, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span className="req">*</span>}</label>
      {children}
    </div>
  );
}
function FInput({ form, set, name, placeholder, type="text", disabled=false }) {
  return <input className="form-input" type={type} value={form[name]||""} placeholder={placeholder}
    disabled={disabled}
    onChange={e=>set(p=>({...p,[name]:e.target.value}))}
    style={type==="date"?{colorScheme:"light"}:undefined} />;
}
function FTextarea({ form, set, name, placeholder, rows=3 }) {
  return <textarea className="form-textarea" rows={rows} value={form[name]||""} placeholder={placeholder}
    onChange={e=>set(p=>({...p,[name]:e.target.value}))} />;
}
function FSelect({ form, set, name, opts, placeholder, disabled=false }) {
  return (
    <select className="form-select" value={form[name]||""} disabled={disabled}
      onChange={e=>set(p=>({...p,[name]:e.target.value}))}>
      <option value="">{placeholder}</option>
      {opts.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  );
}

// ─── Management Type Radio Card ───────────────────────────────────────────────
const MGMT_OPTIONS = [
  {
    id: MGMT_SELF,
    label: "Self Managed",
    desc:  "Contact is managed directly by the individual user",
    icon:  "👤",
    selClass: "selected-self",
  },
  {
    id: MGMT_COMPANY,
    label: "Company Managed",
    desc:  "Contact is managed by the associated company/organization",
    icon:  "🏢",
    selClass: "selected-company",
  },
  {
    id: MGMT_PLATFORM,
    label: "Platform Managed",
    desc:  "Contact is managed and verified by the platform/admin system",
    icon:  "🛡️",
    selClass: "selected-platform",
  },
];

function ManagementTypeRadio({ value, onChange }) {
  return (
    <div className="radio-group">
      {MGMT_OPTIONS.map(opt => {
        const selected = value === opt.id;
        return (
          <div
            key={opt.id}
            className={`radio-card ${selected ? opt.selClass : ""}`}
            onClick={() => onChange(opt.id)}
          >
            <div className="radio-dot">
              {selected && <div className="radio-dot-inner" />}
            </div>
            <div className="radio-card-body">
              <div className="radio-card-title">{opt.label}</div>
              <div className="radio-card-desc">{opt.desc}</div>
            </div>
            <div className="radio-card-icon">{opt.icon}</div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Confirm Delete ───────────────────────────────────────────────────────────
function ConfirmDelete({ open, name, onCancel, onConfirm }) {
  if(!open) return null;
  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onCancel()}>
      <div className="confirm-box">
        <div className="confirm-hdr">
          <div className="confirm-hdr-icon">{Ico.trash2}</div>
          <div>
            <div className="confirm-hdr-title">Delete Contact</div>
            <div className="confirm-hdr-sub">This action cannot be undone</div>
          </div>
        </div>
        <div className="confirm-body">
          Are you sure you want to delete <strong style={{color:"#0F172A"}}>{name||"this contact"}</strong>?
          This will permanently remove the contact and all associated data.
        </div>
        <div className="confirm-footer">
          <button className="btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn-primary btn-red" onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Contact() {
  const LEAD_SOURCES        = getDropdownValues("LEAD_SOURCE");
  const countryOptions      = getCountries();
  const CUSTOMER_TYPES      = getDropdownValues("CUSTOMER_TYPE");
  const PRIMARY_IDENTIFIERS = getDropdownValues("PRIMARY_IDENTIFIER");
  const GENDERS             = getDropdownValues("GENDER");
  const PREFERRED_CHANNELS  = getDropdownValues("PREFERRED_CHANNEL");
  const FAMILY_ROLES        = getDropdownValues("FAMILY_ROLE");
  const CUSTOMER_STATES     = getDropdownValues("CUSTOMER_STATE");
  const LOYALTY_TIERS       = getDropdownValues("LOYALTY_TIER");
  const EMAIL_OPT_OUT_OPTS  = getDropdownValues("EMAIL_OPT_OUT");

  const [contacts,    setContacts]    = useState([]);
  const [productList, setProductList] = useState([]);
  const [form,        setForm]        = useState(emptyContact);
  const [open,        setOpen]        = useState(false);
  const [edit,        setEdit]        = useState(false);
  const [search,      setSearch]      = useState("");
  const [sortAsc,     setSortAsc]     = useState(true);
  const [page,        setPage]        = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [delState,    setDelState]    = useState({ open:false, id:null, name:"" });
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const [saving,      setSaving]      = useState(false);
  const [stateOptions,    setStateOptions]    = useState([]);
  const [statesLoading,   setStatesLoading]   = useState(false);
  const { toast, notify, clearToast } = useToast();
  const location = useLocation();

  useEffect(()=>{ load(); loadProducts(); },[location.pathname]);

  const load = async () => {
    try { const r=await api.get("/Contact"); setContacts(r.data||[]); }
    catch { setContacts([]); }
  };
  const loadProducts = async () => {
    try { const r=await api.get("/Product"); setProductList(r.data||[]); }
    catch { setProductList([]); }
  };

  const handleCountryChange = async (opt) => {
    const val = opt?.value || opt?.label || "";
    setForm(p=>({...p, mailing_country:val, mailing_state:""}));
    if(!val) { setStateOptions([]); return; }
    setStatesLoading(false);
    const states = getStatesByCountry(opt || val);
    setStateOptions(states.map(s=>({label:s,value:s,code:s.toLowerCase().replace(/\s+/g,"_")})));
  };

  // ── Management type change handler ─────────────────────────────────────────
  const handleMgmtTypeChange = (typeId) => {
    setForm(p => {
      const next = { ...p, management_type_id: typeId };
      // Clear conditional fields when switching
      if (typeId === MGMT_SELF) {
        next.company_id        = null;
        next.department        = "";
        next.employee_role     = "";
        next.reporting_manager = "";
        next.compliance_status    = "";
        next.fraud_check_status   = "";
        next.verified_badge       = false;
        next.verification_status  = "pending";
      } else if (typeId === MGMT_COMPANY) {
        next.compliance_status  = "";
        next.fraud_check_status = "";
        next.verified_badge     = false;
        next.verification_status = "pending";
      } else if (typeId === MGMT_PLATFORM) {
        next.company_id           = null;
        next.verification_status  = "under_review";
        next.compliance_status    = "pending";
        next.fraud_check_status   = "pending";
      }
      return next;
    });
  };

  const save = async () => {
    if(!form.first_name?.trim())                               { notify("First name is required","error"); return; }
    if(!/^[A-Za-z\s]+$/.test(form.first_name.trim()))         { notify("First name must contain only letters","error"); return; }
    if(form.first_name.trim().length>50)                       { notify("First name must be 50 characters or fewer","error"); return; }
    if(!form.email?.trim())                                    { notify("Email is required","error"); return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { notify("Invalid email format","error"); return; }
    const dupEmail = contacts.find(c=>c.email?.toLowerCase()===form.email.trim().toLowerCase()&&c.id!==form.id);
    if(dupEmail)                                               { notify("Email already exists","error"); return; }
    if(!form.mobile_?.trim())                                  { notify("Mobile is required","error"); return; }
    if(!/^\d+$/.test(form.mobile_.trim()))                     { notify("Mobile must be numeric","error"); return; }
    if(form.mobile_.trim().length<10||form.mobile_.trim().length>15){ notify("Mobile must be 10–15 digits","error"); return; }
    if(!form.contact_owner?.trim())                            { notify("Contact owner is required","error"); return; }
    if(!form.lead_source?.trim())                              { notify("Lead source is required","error"); return; }
    // Company Managed validation
    if(form.management_type_id===MGMT_COMPANY && !form.company_id && !form.company_name?.trim()) {
      notify("Company is required for Company Managed contacts","error"); return;
    }
    setSaving(true);
    try {
      edit ? await api.put(`/Contact/${form.id}`,form) : await api.post("/Contact",form);
      notify(edit?"Contact updated":"Contact added"); setOpen(false); load();
    } catch { notify("Error saving contact","error"); }
    finally { setSaving(false); }
  };

  const doAdd  = () => { setEdit(false); setForm(emptyContact); setStateOptions([]); setOpen(true); };
  const doEdit = async (c) => {
    setEdit(true); setForm({...emptyContact,...c}); setOpen(true);
    if(c.mailing_country) {
      const states = getStatesByCountry(c.mailing_country);
      setStateOptions(states.map(s=>({label:s,value:s,code:s.toLowerCase().replace(/\s+/g,"_")})));
    } else { setStateOptions([]); }
  };

  const doDel = async () => {
    try { await api.delete(`/Contact/${delState.id}`); notify("Contact deleted","warning"); load(); }
    catch { notify("Delete failed","error"); }
    finally { setDelState({open:false,id:null,name:""}); }
  };

  const handleSort = () => {
    setContacts(p=>[...p].sort((a,b)=>sortAsc?a.first_name.localeCompare(b.first_name):b.first_name.localeCompare(a.first_name)));
    setSortAsc(p=>!p);
  };

  const filtered   = contacts.filter(c=>
    (c.first_name||"").toLowerCase().includes(search.toLowerCase()) ||
    (c.email||"").toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length/rowsPerPage);
  const pageData   = filtered.slice(page*rowsPerPage, page*rowsPerPage+rowsPerPage);

  const mgmtTypeId = form.management_type_id || MGMT_SELF;

  return (
    <>
      <style>{css}</style>
      <div className="ct-app">

        {/* ── Header ── */}
        <div className="ct-header">
          <div className="hdr-left">
            <div className="hdr-icon">{Ico.people}</div>
            <div>
              <div className="hdr-title">Contacts</div>
              <div className="hdr-sub">Manage your contact directory</div>
            </div>
          </div>
          <div className="hdr-right">
            <div className="hdr-search-wrap">
              <span className="hdr-search-icon">{Ico.search}</span>
              <input className="hdr-search-input" placeholder="Search contacts…"
                value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            
            <button className="btn-primary btn-blue"
              style={{ background:"#fff", color:"#4338CA", border:"none", borderRadius:"10px", padding:"8px 16px", fontWeight:700, boxShadow:"0 2px 8px rgba(15,23,42,0.12)" }}
              onClick={doAdd}>
              {Ico.plus} Add Contact
            </button>
          </div>
        </div>

        {open ? (
          <div className="ct-fullpage">
            <div className="fullpage-hdr">
              <div className="fullpage-hdr-left">
                <div className="fullpage-hdr-icon">👤</div>
                <div>
                  <div className="fullpage-hdr-title">{edit?"Edit Contact":"Add New Contact"}</div>
                  <div className="fullpage-hdr-sub">{edit?"Update contact details":"Create a new contact record"}</div>
                </div>
              </div>
              <button className="fullpage-close" onClick={()=>setOpen(false)}>{Ico.x}</button>
            </div>
            <div className="fullpage-body">
              <button className="fullpage-back-btn" onClick={()=>setOpen(false)}>← Back to Contacts</button>
              <div style={{ height:16 }} />
              {/* Form content moved here for full page */}
              <div className="sec-block">
                <div className="sec-divider teal">Contact Management Type <span /></div>
                <ManagementTypeRadio value={mgmtTypeId} onChange={handleMgmtTypeChange} />
              </div>
              {mgmtTypeId === MGMT_COMPANY && (
                <div className="sec-block cond-section">
                  <div className="company-banner">
                    <span className="company-banner-icon">🏢</span>
                    <span>This contact is managed by a company. Company admin controls profile details, roles, and verification.</span>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Department"><FInput form={form} set={setForm} name="department" placeholder="e.g. Sales" /></FG>
                    <FG label="Employee Role"><FInput form={form} set={setForm} name="employee_role" placeholder="e.g. Executive" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Reporting Manager">
                      <select className="form-select" value={form.reporting_manager||""} onChange={e=>setForm(p=>({...p,reporting_manager:e.target.value}))}>
                        <option value="">Select manager</option>
                        {contacts.filter(c => c.id !== form.id).map(c => {
                          const name = [c.first_name, c.last_name].filter(Boolean).join(" ");
                          return <option key={c.id} value={name}>{name}{c.title ? ` (${c.title})` : ""}</option>;
                        })}
                      </select>
                    </FG>
                    <FG label="Verification Status">
                      <select className="form-select" value={form.verification_status||"pending"} onChange={e=>setForm(p=>({...p,verification_status:e.target.value}))}>
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="under_review">Under Review</option>
                      </select>
                    </FG>
                  </div>
                </div>
              )}
              {mgmtTypeId === MGMT_PLATFORM && (
                <div className="sec-block cond-section">
                  <div className="platform-banner">
                    <span className="platform-banner-icon">🛡️</span>
                    <span>This contact is fully managed by the platform. Verification, compliance review, fraud checks, and badge assignment are handled by admin.</span>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Verification Status">
                      <select className="form-select" value={form.verification_status||"under_review"} onChange={e=>setForm(p=>({...p,verification_status:e.target.value}))}>
                        <option value="under_review">Under Review</option>
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </FG>
                    <FG label="Compliance Status">
                      <select className="form-select" value={form.compliance_status||"pending"} onChange={e=>setForm(p=>({...p,compliance_status:e.target.value}))}>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Fraud Check Status">
                      <select className="form-select" value={form.fraud_check_status||"pending"} onChange={e=>setForm(p=>({...p,fraud_check_status:e.target.value}))}>
                        <option value="pending">Pending</option>
                        <option value="cleared">Cleared</option>
                        <option value="flagged">Flagged</option>
                      </select>
                    </FG>
                    <FG label="Verified Badge">
                      <select className="form-select" value={form.verified_badge ? "true" : "false"} onChange={e=>setForm(p=>({...p,verified_badge:e.target.value==="true"}))}>
                        <option value="false">Not Awarded</option>
                        <option value="true">✅ Awarded</option>
                      </select>
                    </FG>
                  </div>
                </div>
              )}
              <div className="sec-block">
                <div className="sec-divider blue">Personal Info <span /></div>
                <div className="form-grid-2">
                  <FG label="First Name" req><FInput form={form} set={setForm} name="first_name" placeholder="First Name" /></FG>
                  <FG label="Last Name"><FInput form={form} set={setForm} name="last_name" placeholder="Last Name" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Email" req><FInput form={form} set={setForm} name="email" placeholder="Email" /></FG>
                  <FG label="Phone"><FInput form={form} set={setForm} name="phone" placeholder="Phone" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Mobile" req><FInput form={form} set={setForm} name="mobile_" placeholder="Mobile" /></FG>
                  <FG label="Home Phone"><FInput form={form} set={setForm} name="hoke_phone" placeholder="Home Phone" /></FG>
                </div>
              </div>
              <div className="sec-block">
                <div className="sec-divider blue">Company Info <span /></div>
                <div className="form-grid-2">
                  <FG label="Company Name"><FInput form={form} set={setForm} name="company_name" placeholder="Company Name" /></FG>
                  <FG label="Title / Designation"><FInput form={form} set={setForm} name="title" placeholder="Title / Designation" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Products">
                    <select className="form-select" value={form.products||""} onChange={e=>setForm(p=>({...p,products:e.target.value}))}>
                      <option value="">Select product</option>
                      {productList.map(p=><option key={p.id} value={p.product_name || p.productName}>{p.product_name || p.productName}</option>)}
                    </select>
                  </FG>
                  <FG label="Lead Source" req><FSelect form={form} set={setForm} name="lead_source" opts={LEAD_SOURCES} placeholder="Select lead source" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Contact Owner" req><FInput form={form} set={setForm} name="contact_owner" placeholder="Contact Owner" /></FG>
                  <FG label="Email Opt Out"><FSelect form={form} set={setForm} name="email_opt_out" opts={EMAIL_OPT_OUT_OPTS} placeholder="Select" /></FG>
                </div>
              </div>
              <div className="sec-block">
                <div className="sec-divider blue">Mailing Address <span /></div>
                <div className="form-grid-2">
                  <FG label="Country">
                    <AcSelect options={countryOptions} value={form.mailing_country} onChange={handleCountryChange} placeholder="Select country" showFlag={true} />
                  </FG>
                  <FG label="State">
                    <AcSelect options={stateOptions} value={form.mailing_state} onChange={opt=>setForm(p=>({...p,mailing_state:opt?.value||opt?.label||""}))} placeholder={statesLoading?"Loading…":"Select state"} disabled={!form.mailing_country} />
                  </FG>
                </div>
                <div className="form-grid-2">
                  <FG label="City"><FInput form={form} set={setForm} name="mailing_city" placeholder="City" /></FG>
                  <FG label="ZIP Code"><FInput form={form} set={setForm} name="mailing_zip" placeholder="ZIP Code" /></FG>
                </div>
                <div className="form-grid-1">
                  <FG label="Street"><FInput form={form} set={setForm} name="mailing_street" placeholder="Street address" /></FG>
                </div>
              </div>
              <div className="sec-block">
                <div className="sec-divider purple">B2C Customer Info <span /></div>
                <div className="form-grid-2">
                  <FG label="Customer Type"><FSelect form={form} set={setForm} name="customer_type" opts={CUSTOMER_TYPES} placeholder="Select type" /></FG>
                  <FG label="Primary Identifier"><FSelect form={form} set={setForm} name="primary_identifier" opts={PRIMARY_IDENTIFIERS} placeholder="Select identifier" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Date of Birth"><FInput form={form} set={setForm} name="dob" placeholder="YYYY-MM-DD" type="date" /></FG>
                  <FG label="Anniversary"><FInput form={form} set={setForm} name="anniversary" placeholder="YYYY-MM-DD" type="date" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Gender"><FSelect form={form} set={setForm} name="gender" opts={GENDERS} placeholder="Select gender" /></FG>
                  <FG label="Preferred Channel"><FSelect form={form} set={setForm} name="preferred_channel" opts={PREFERRED_CHANNELS} placeholder="Select channel" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Preferred Store"><FInput form={form} set={setForm} name="preferred_store" placeholder="Store name" /></FG>
                  <FG label="Household ID"><FInput form={form} set={setForm} name="household_id" placeholder="HH-XXXX" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Family Role"><FSelect form={form} set={setForm} name="family_role" opts={FAMILY_ROLES} placeholder="Select role" /></FG>
                  <FG label="Customer State"><FSelect form={form} set={setForm} name="customer_state" opts={CUSTOMER_STATES} placeholder="Select state" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Loyalty ID"><FInput form={form} set={setForm} name="loyalty_id" placeholder="LOY-XXXXX" /></FG>
                  <FG label="Loyalty Tier"><FSelect form={form} set={setForm} name="loyalty_tier" opts={LOYALTY_TIERS} placeholder="Select tier" /></FG>
                </div>
              </div>
              <div className="sec-block">
                <div className="sec-divider purple">Consent Flags <span /></div>
                <div className="form-grid-2">
                  <FG label="Email Consent">
                    <div style={{ display:"flex", gap:16, padding:"8px 0" }}>
                      {["true","false"].map(v => (
                        <label key={v} style={{ display:"flex", alignItems:"center", gap:7, cursor:"pointer", fontSize:13, color:"#1E293B", fontWeight:500 }}>
                          <input type="radio" name="consent_email_full" value={v} checked={String(form.consent_email) === v} onChange={() => setForm(p => ({...p, consent_email: v}))} style={{ width:15, height:15, accentColor: v === "true" ? "#059669" : "#DC2626" }} />
                          {v === "true" ? "✓ Yes" : "✗ No"}
                        </label>
                      ))}
                    </div>
                  </FG>
                  <FG label="SMS Consent">
                    <div style={{ display:"flex", gap:16, padding:"8px 0" }}>
                      {["true","false"].map(v => (
                        <label key={v} style={{ display:"flex", alignItems:"center", gap:7, cursor:"pointer", fontSize:13, color:"#1E293B", fontWeight:500 }}>
                          <input type="radio" name="consent_sms_full" value={v} checked={String(form.consent_sms) === v} onChange={() => setForm(p => ({...p, consent_sms: v}))} style={{ width:15, height:15, accentColor: v === "true" ? "#059669" : "#DC2626" }} />
                          {v === "true" ? "✓ Yes" : "✗ No"}
                        </label>
                      ))}
                    </div>
                  </FG>
                </div>
                <div className="form-grid-2">
                  <FG label="WhatsApp Consent">
                    <div style={{ display:"flex", gap:16, padding:"8px 0" }}>
                      {["true","false"].map(v => (
                        <label key={v} style={{ display:"flex", alignItems:"center", gap:7, cursor:"pointer", fontSize:13, color:"#1E293B", fontWeight:500 }}>
                          <input type="radio" name="consent_whatsapp_full" value={v} checked={String(form.consent_whatsapp) === v} onChange={() => setForm(p => ({...p, consent_whatsapp: v}))} style={{ width:15, height:15, accentColor: v === "true" ? "#059669" : "#DC2626" }} />
                          {v === "true" ? "✓ Yes" : "✗ No"}
                        </label>
                      ))}
                    </div>
                  </FG>
                  <div />
                </div>
              </div>
              <div className="sec-block">
                <div className="sec-divider blue">Notes <span /></div>
                <div className="form-grid-1">
                  <FG label="Description"><FTextarea form={form} set={setForm} name="description" placeholder="Additional notes…" rows={3} /></FG>
                </div>
              </div>
            </div>
            <div className="fullpage-footer">
              <button className="btn-outline" onClick={()=>{ if(!saving) setOpen(false); }} disabled={saving} style={{ opacity: saving ? 0.5 : 1, cursor: saving ? "not-allowed" : "pointer" }}>Cancel</button>
              <button className="btn-primary btn-blue" onClick={save} disabled={saving} style={{ opacity: saving ? 0.85 : 1, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 7, minWidth: 140, justifyContent: "center" }}>
                {saving ? "Saving…" : (edit ? "Update Contact" : "Create Contact")}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="kpi-row">
              {[
                { label:"Total Contacts", tag:"Directory", sub:"All registered contacts in workspace", value:contacts.length, cls:"kpi-blue", icon:"👥" },
                { label:"With Email", tag:"Reachable", sub:"Contacts with verified email address", value:contacts.filter(c=>c.email).length, cls:"kpi-green", icon:"📧" },
                { label:"With Company", tag:"B2B Linked", sub:"Contacts mapped to a company account", value:contacts.filter(c=>c.company_name).length, cls:"kpi-purple", icon:"🏢" },
              ].map((k,i)=>(
                <div key={i} className={`kpi-card ${k.cls}`}>
                  <div className="kpi-top">
                    <div className="kpi-head">
                      <div className="kpi-icon">{k.icon}</div>
                      <div>
                        <div className="kpi-label">{k.label}</div>
                        <span className="kpi-tag">{k.tag}</span>
                      </div>
                    </div>
                    <div className="kpi-value">{k.value}</div>
                  </div>
                  <div className="kpi-sub-box">{k.sub}</div>
                </div>
              ))}
            </div>
            <div className="main-card">
              <div className="toolbar">
                <div className="toolbar-left">
                  <button className="sort-btn" onClick={handleSort}>
                    {Ico.sort} Sort A–Z
                  </button>
                </div>
                <span className="tbl-count">{filtered.length} contact{filtered.length!==1?"s":""}</span>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr>{["Name","Email","Phone","Company","Designation","Management","Actions"].map(h=><th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {pageData.length===0 ? (
                      <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">👥</div>No contacts found.</div></td></tr>
                    ) : pageData.map(c=>(
                      <tr key={c.id}>
                        <td>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <div className="ct-avatar" style={{ background:getAvc(c.first_name) }}>
                              {c.first_name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight:600, fontSize:13.5 }}>{c.first_name} {c.last_name}</div>
                              <div style={{ fontSize:12, color:"#94A3B8" }}>{c.contact_owner||"Contact"}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color:"#475569" }}>{c.email||"—"}</td>
                        <td>{c.phone||"—"}</td>
                        <td style={{ fontWeight:500 }}>{c.company_name||"—"}</td>
                        <td>
                          {c.title && <span className="badge" style={{ background:"#F0FDF4", color:"#059669" }}>{c.title}</span>}
                        </td>
                        <td>
                          <span className={`badge ${mgmtBadgeClass(c.management_type_id)}`}>
                            {mgmtLabel(c.management_type_id)}
                          </span>
                        </td>
                        <td>
                          <div className="act-btns">
                            <button className="act-btn edit" title="Edit Contact" onClick={()=>doEdit(c)}>{Ico.edit}</button>
                            <AuditWhoButton iconSize={16} onClick={() => setWhoModalRecord(c)} />
                            <button className="act-btn del"  title="Delete Contact" onClick={()=>setDelState({open:true,id:c.id,name:`${c.first_name||""} ${c.last_name||""}`.trim()})}>{Ico.trash}</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pagination">
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span className="pag-info">Rows per page:</span>
                  <select className="rows-select" value={rowsPerPage} onChange={e=>{ setRowsPerPage(Number(e.target.value)); setPage(0); }}>
                    {[5,10,25,50].map(n=><option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <span className="pag-info">
                  {page*rowsPerPage+1}–{Math.min((page+1)*rowsPerPage, filtered.length)} of {filtered.length}
                </span>
                <div className="pag-btns">
                  <button className="pag-btn" disabled={page===0} onClick={()=>setPage(0)}>«</button>
                  <button className="pag-btn" disabled={page===0} onClick={()=>setPage(p=>p-1)}>‹</button>
                  {Array.from({length:totalPages},(_,i)=>i).filter(i=>Math.abs(i-page)<=2).map(i=>(
                    <button key={i} className={`pag-btn${i===page?" active":""}`} onClick={()=>setPage(i)}>{i+1}</button>
                  ))}
                  <button className="pag-btn" disabled={page>=totalPages-1} onClick={()=>setPage(p=>p+1)}>›</button>
                  <button className="pag-btn" disabled={page>=totalPages-1} onClick={()=>setPage(totalPages-1)}>»</button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ════════════ MODAL (kept only for ConfirmDelete) ════════════ */}
        {false && (
          <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setOpen(false)}>
            <div className="modal-box">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">👤</div>
                  <div>
                    <div className="modal-hdr-title">{edit?"Edit Contact":"Add New Contact"}</div>
                    <div className="modal-hdr-sub">{edit?"Update contact details":"Create a new contact record"}</div>
                  </div>
                </div>
                <button className="modal-close" onClick={()=>setOpen(false)}>{Ico.x}</button>
              </div>

              <div className="modal-body">

                {/* ── Contact Management Type ─────────────────────────── */}
                <div className="sec-block">
                  <div className="sec-divider teal">Contact Management Type <span /></div>
                  <ManagementTypeRadio
                    value={mgmtTypeId}
                    onChange={handleMgmtTypeChange}
                  />
                </div>

                {/* ── Company Managed: conditional section ─────────────── */}
                {mgmtTypeId === MGMT_COMPANY && (
                  <div className="sec-block cond-section">
                    <div className="company-banner">
                      <span className="company-banner-icon">🏢</span>
                      <span>This contact is managed by a company. Company admin controls profile details, roles, and verification.</span>
                    </div>
                    <div className="form-grid-2">
                      <FG label="Department">
                        <FInput form={form} set={setForm} name="department" placeholder="e.g. Sales" />
                      </FG>
                      <FG label="Employee Role">
                        <FInput form={form} set={setForm} name="employee_role" placeholder="e.g. Executive" />
                      </FG>
                    </div>
                    <div className="form-grid-2">
                      <FG label="Reporting Manager">
                        <select className="form-select" value={form.reporting_manager||""} onChange={e=>setForm(p=>({...p,reporting_manager:e.target.value}))}>
                          <option value="">Select manager</option>
                          {contacts.filter(c => c.id !== form.id).map(c => {
                            const name = [c.first_name, c.last_name].filter(Boolean).join(" ");
                            return <option key={c.id} value={name}>{name}{c.title ? ` (${c.title})` : ""}</option>;
                          })}
                        </select>
                      </FG>
                      <FG label="Verification Status">
                        <select className="form-select" value={form.verification_status||"pending"}
                          onChange={e=>setForm(p=>({...p,verification_status:e.target.value}))}>
                          <option value="pending">Pending</option>
                          <option value="verified">Verified</option>
                          <option value="under_review">Under Review</option>
                        </select>
                      </FG>
                    </div>
                  </div>
                )}

                {/* ── Platform Managed: conditional section ────────────── */}
                {mgmtTypeId === MGMT_PLATFORM && (
                  <div className="sec-block cond-section">
                    <div className="platform-banner">
                      <span className="platform-banner-icon">🛡️</span>
                      <span>This contact is fully managed by the platform. Verification, compliance review, fraud checks, and badge assignment are handled by admin.</span>
                    </div>
                    <div className="form-grid-2">
                      <FG label="Verification Status">
                        <select className="form-select" value={form.verification_status||"under_review"}
                          onChange={e=>setForm(p=>({...p,verification_status:e.target.value}))}>
                          <option value="under_review">Under Review</option>
                          <option value="pending">Pending</option>
                          <option value="verified">Verified</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </FG>
                      <FG label="Compliance Status">
                        <select className="form-select" value={form.compliance_status||"pending"}
                          onChange={e=>setForm(p=>({...p,compliance_status:e.target.value}))}>
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </FG>
                    </div>
                    <div className="form-grid-2">
                      <FG label="Fraud Check Status">
                        <select className="form-select" value={form.fraud_check_status||"pending"}
                          onChange={e=>setForm(p=>({...p,fraud_check_status:e.target.value}))}>
                          <option value="pending">Pending</option>
                          <option value="cleared">Cleared</option>
                          <option value="flagged">Flagged</option>
                        </select>
                      </FG>
                      <FG label="Verified Badge">
                        <select className="form-select"
                          value={form.verified_badge ? "true" : "false"}
                          onChange={e=>setForm(p=>({...p,verified_badge:e.target.value==="true"}))}>
                          <option value="false">Not Awarded</option>
                          <option value="true">✅ Awarded</option>
                        </select>
                      </FG>
                    </div>
                  </div>
                )}

                {/* Personal Info */}
                <div className="sec-block">
                  <div className="sec-divider blue">Personal Info <span /></div>
                  <div className="form-grid-2">
                    <FG label="First Name" req><FInput form={form} set={setForm} name="first_name" placeholder="First Name" /></FG>
                    <FG label="Last Name"><FInput form={form} set={setForm} name="last_name" placeholder="Last Name" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Email" req><FInput form={form} set={setForm} name="email" placeholder="Email" /></FG>
                    <FG label="Phone"><FInput form={form} set={setForm} name="phone" placeholder="Phone" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Mobile" req><FInput form={form} set={setForm} name="mobile_" placeholder="Mobile" /></FG>
                    <FG label="Home Phone"><FInput form={form} set={setForm} name="hoke_phone" placeholder="Home Phone" /></FG>
                  </div>
                </div>

                {/* Company Info */}
                <div className="sec-block">
                  <div className="sec-divider blue">Company Info <span /></div>
                  <div className="form-grid-2">
                    <FG label="Company Name"><FInput form={form} set={setForm} name="company_name" placeholder="Company Name" /></FG>
                    <FG label="Title / Designation"><FInput form={form} set={setForm} name="title" placeholder="Title / Designation" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Products">
                      <select className="form-select" value={form.products||""} onChange={e=>setForm(p=>({...p,products:e.target.value}))}>
                        <option value="">Select product</option>
                        {productList.map(p=><option key={p.id} value={p.product_name || p.productName}>{p.product_name || p.productName}</option>)}
                      </select>
                    </FG>
                    <FG label="Lead Source" req><FSelect form={form} set={setForm} name="lead_source" opts={LEAD_SOURCES} placeholder="Select lead source" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Contact Owner" req><FInput form={form} set={setForm} name="contact_owner" placeholder="Contact Owner" /></FG>
                    <FG label="Email Opt Out"><FSelect form={form} set={setForm} name="email_opt_out" opts={EMAIL_OPT_OUT_OPTS} placeholder="Select" /></FG>
                  </div>
                </div>

                {/* Mailing Address */}
                <div className="sec-block">
                  <div className="sec-divider blue">Mailing Address <span /></div>
                  <div className="form-grid-2">
                    <FG label="Country">
                      <AcSelect
                        options={countryOptions}
                        value={form.mailing_country}
                        onChange={handleCountryChange}
                        placeholder="Select country"
                        showFlag={true}
                      />
                    </FG>
                    <FG label="State">
                      <AcSelect
                        options={stateOptions}
                        value={form.mailing_state}
                        onChange={opt=>setForm(p=>({...p,mailing_state:opt?.value||opt?.label||""}))}
                        placeholder={statesLoading?"Loading…":"Select state"}
                        disabled={!form.mailing_country}
                      />
                    </FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="City"><FInput form={form} set={setForm} name="mailing_city" placeholder="City" /></FG>
                    <FG label="ZIP Code"><FInput form={form} set={setForm} name="mailing_zip" placeholder="ZIP Code" /></FG>
                  </div>
                  <div className="form-grid-1">
                    <FG label="Street"><FInput form={form} set={setForm} name="mailing_street" placeholder="Street address" /></FG>
                  </div>
                </div>

                {/* B2C Customer Info */}
                <div className="sec-block">
                  <div className="sec-divider purple">B2C Customer Info <span /></div>
                  <div className="form-grid-2">
                    <FG label="Customer Type"><FSelect form={form} set={setForm} name="customer_type" opts={CUSTOMER_TYPES} placeholder="Select type" /></FG>
                    <FG label="Primary Identifier"><FSelect form={form} set={setForm} name="primary_identifier" opts={PRIMARY_IDENTIFIERS} placeholder="Select identifier" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Date of Birth"><FInput form={form} set={setForm} name="dob" placeholder="YYYY-MM-DD" type="date" /></FG>
                    <FG label="Anniversary"><FInput form={form} set={setForm} name="anniversary" placeholder="YYYY-MM-DD" type="date" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Gender"><FSelect form={form} set={setForm} name="gender" opts={GENDERS} placeholder="Select gender" /></FG>
                    <FG label="Preferred Channel"><FSelect form={form} set={setForm} name="preferred_channel" opts={PREFERRED_CHANNELS} placeholder="Select channel" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Preferred Store"><FInput form={form} set={setForm} name="preferred_store" placeholder="Store name" /></FG>
                    <FG label="Household ID"><FInput form={form} set={setForm} name="household_id" placeholder="HH-XXXX" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Family Role"><FSelect form={form} set={setForm} name="family_role" opts={FAMILY_ROLES} placeholder="Select role" /></FG>
                    <FG label="Customer State"><FSelect form={form} set={setForm} name="customer_state" opts={CUSTOMER_STATES} placeholder="Select state" /></FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Loyalty ID"><FInput form={form} set={setForm} name="loyalty_id" placeholder="LOY-XXXXX" /></FG>
                    <FG label="Loyalty Tier"><FSelect form={form} set={setForm} name="loyalty_tier" opts={LOYALTY_TIERS} placeholder="Select tier" /></FG>
                  </div>
                </div>

                {/* Consent Flags */}
                <div className="sec-block">
                  <div className="sec-divider purple">Consent Flags <span /></div>
                  <div className="form-grid-2">
                    <FG label="Email Consent">
                      <div style={{ display:"flex", gap:16, padding:"8px 0" }}>
                        {["true","false"].map(v => (
                          <label key={v} style={{ display:"flex", alignItems:"center", gap:7, cursor:"pointer", fontSize:13, color:"#1E293B", fontWeight:500 }}>
                            <input type="radio" name="consent_email" value={v}
                              checked={String(form.consent_email) === v}
                              onChange={() => setForm(p => ({...p, consent_email: v}))}
                              style={{ width:15, height:15, accentColor: v === "true" ? "#059669" : "#DC2626" }}
                            />
                            {v === "true" ? "✓ Yes" : "✗ No"}
                          </label>
                        ))}
                      </div>
                    </FG>
                    <FG label="SMS Consent">
                      <div style={{ display:"flex", gap:16, padding:"8px 0" }}>
                        {["true","false"].map(v => (
                          <label key={v} style={{ display:"flex", alignItems:"center", gap:7, cursor:"pointer", fontSize:13, color:"#1E293B", fontWeight:500 }}>
                            <input type="radio" name="consent_sms" value={v}
                              checked={String(form.consent_sms) === v}
                              onChange={() => setForm(p => ({...p, consent_sms: v}))}
                              style={{ width:15, height:15, accentColor: v === "true" ? "#059669" : "#DC2626" }}
                            />
                            {v === "true" ? "✓ Yes" : "✗ No"}
                          </label>
                        ))}
                      </div>
                    </FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="WhatsApp Consent">
                      <div style={{ display:"flex", gap:16, padding:"8px 0" }}>
                        {["true","false"].map(v => (
                          <label key={v} style={{ display:"flex", alignItems:"center", gap:7, cursor:"pointer", fontSize:13, color:"#1E293B", fontWeight:500 }}>
                            <input type="radio" name="consent_whatsapp" value={v}
                              checked={String(form.consent_whatsapp) === v}
                              onChange={() => setForm(p => ({...p, consent_whatsapp: v}))}
                              style={{ width:15, height:15, accentColor: v === "true" ? "#059669" : "#DC2626" }}
                            />
                            {v === "true" ? "✓ Yes" : "✗ No"}
                          </label>
                        ))}
                      </div>
                    </FG>
                    <div />
                  </div>
                </div>

                {/* Description */}
                <div className="sec-block">
                  <div className="sec-divider blue">Notes <span /></div>
                  <div className="form-grid-1">
                    <FG label="Description"><FTextarea form={form} set={setForm} name="description" placeholder="Additional notes…" rows={3} /></FG>
                  </div>
                </div>

              </div>

              <div className="modal-footer">
                <button className="btn-outline" onClick={()=>{ if(!saving) setOpen(false); }} disabled={saving} style={{ opacity: saving ? 0.5 : 1, cursor: saving ? "not-allowed" : "pointer" }}>Cancel</button>
                <button className="btn-primary btn-blue" onClick={save} disabled={saving}
                  style={{ opacity: saving ? 0.85 : 1, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 7, minWidth: 140, justifyContent: "center" }}>
                  {saving && (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      style={{ animation: "cntSpin 0.8s linear infinite", flexShrink: 0 }}>
                      <style>{`@keyframes cntSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                  )}
                  {saving ? (edit ? "Updating…" : "Creating…") : (edit ? "Update Contact" : "Create Contact")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Delete */}
        <ConfirmDelete
          open={delState.open}
          name={delState.name}
          onCancel={()=>setDelState({open:false,id:null,name:""})}
          onConfirm={doDel}
        />

        {/* Toast */}
        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}

        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
      </div>
    </>
  );
}