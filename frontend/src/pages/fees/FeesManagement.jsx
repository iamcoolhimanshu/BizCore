import React, { useState, useEffect, useCallback } from "react";
import API from "../../api/api";

// ─── Constants ────────────────────────────────────────────────────────────────
const INVOICE_STATUS_CFG = {
  DRAFT:            { bg: "#F1F5F9", color: "#475569", label: "Draft" },
  PENDING:          { bg: "#FEF9C3", color: "#854D0E", label: "Pending" },
  PENDING_APPROVAL: { bg: "#DBEAFE", color: "#1E40AF", label: "Pending Approval" },
  PAID:             { bg: "#D1FAE5", color: "#065F46", label: "Paid" },
  OVERDUE:          { bg: "#FEE2E2", color: "#991B1B", label: "Overdue" },
  PARTIALLY_PAID:   { bg: "#EDE9FE", color: "#5B21B6", label: "Partial" },
  CANCELLED:        { bg: "#F1F5F9", color: "#475569", label: "Cancelled" },
};

const APPROVAL_STATUS_CFG = {
  PENDING_APPROVAL: { bg: "#DBEAFE", color: "#1E40AF", label: "Pending" },
  APPROVED:         { bg: "#D1FAE5", color: "#065F46", label: "Approved" },
  REJECTED:         { bg: "#FEE2E2", color: "#991B1B", label: "Rejected" },
  CANCELLED:        { bg: "#F1F5F9", color: "#475569", label: "Cancelled" },
};

const FEE_CATEGORIES  = ["ROYALTY", "MARKETING", "PENALTY", "SERVICE", "SUBSCRIPTION", "TRAINING"];
const CALC_TYPES      = ["PERCENTAGE", "FIXED", "SLAB"];
const BILLING_CYCLES  = ["MONTHLY", "QUARTERLY", "HALF_YEARLY", "ANNUALLY", "ONE_TIME", "PER_TRANSACTION"];
const PAYMENT_MODES   = ["CASH", "BANK_TRANSFER", "UPI", "CHEQUE", "NEFT"];
const ENTITY_TYPES    = ["FRANCHISE", "VENDOR", "PARTNER", "DEALER"];

const EMPTY_TYPE = { feeCode: "", feeName: "", feeCategory: "ROYALTY", calculationType: "PERCENTAGE", rate: "", frequency: "MONTHLY", description: "", isActive: true };
const EMPTY_STRUCTURE = { structureName: "", structureCode: "", feeTypeId: "", billingCycle: "MONTHLY", billingDay: 1, dueDays: 15, isAutoGenerate: true, effectiveFrom: "", effectiveTo: "", description: "", isActive: true };
const EMPTY_ATTACHMENT = { feeStructureId: "", dealerId: "", dealerName: "", customAmount: "", effectiveFrom: "", effectiveTo: "", isActive: true };
const EMPTY_INV  = { feeTypeId: "", feeName: "", entityType: "FRANCHISE", entityId: "", entityName: "", orgId: "", amount: "", taxAmount: "0", invoiceDate: new Date().toISOString().split("T")[0], dueDate: "", periodFrom: "", periodTo: "", remarks: "" };
const EMPTY_PAY  = { paidAmount: "", paymentMode: "BANK_TRANSFER", remarks: "" };

const safeStr = (val) => {
  if (val == null) return "—";
  if (typeof val === "object") {
    if (val.year != null && val.monthValue != null && val.dayOfMonth != null)
      return `${val.year}-${String(val.monthValue).padStart(2, "0")}-${String(val.dayOfMonth).padStart(2, "0")}`;
    return JSON.stringify(val);
  }
  return String(val);
};

const fmtAmt = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

// ─── CSS ─────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .fm-app { padding: 28px; width: 100%; font-family: 'DM Sans', sans-serif; color: #0F172A; }

  /* Header */
  .fm-header { background: linear-gradient(135deg, #0288D1 0%, #29B6F6 45%, #4FC3F7 80%, #81D4FA 100%); border-radius: 16px; padding: 22px 28px; display: flex; align-items: center; justify-content: space-between; position: relative; overflow: hidden; margin-bottom: 22px; box-shadow: 0 8px 32px rgba(2,136,209,0.28); }
  .fm-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .fm-header::after  { content:''; position:absolute; bottom:-40px; right:160px; width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .hdr-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon  { width:44px; height:44px; background:rgba(255,255,255,0.18); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:20px; border:1px solid rgba(255,255,255,0.25); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }
  .hdr-right { display:flex; align-items:center; gap:8px; position:relative; z-index:1; }

  /* KPI */
  .kpi-row { display:grid; grid-template-columns:repeat(5,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card { border-radius:13px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform 0.18s, box-shadow 0.18s; }
  .kpi-card:hover { transform:translateY(-2px); }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-blue   { background:linear-gradient(135deg,#0369A1,#0284C7); box-shadow:0 4px 16px rgba(2,132,199,0.30); }
  .kpi-green  { background:linear-gradient(135deg,#0D6B45,#16A064); box-shadow:0 4px 16px rgba(22,160,100,0.30); }
  .kpi-amber  { background:linear-gradient(135deg,#B45309,#D97706); box-shadow:0 4px 16px rgba(217,119,6,0.28); }
  .kpi-teal   { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 16px rgba(5,150,105,0.28); }
  .kpi-purple { background:linear-gradient(135deg,#5B21B6,#7C3AED); box-shadow:0 4px 16px rgba(124,58,237,0.28); }
  .kpi-icon { width:44px; height:44px; background:rgba(255,255,255,0.16); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:10px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:6px; }
  .kpi-value { font-size:30px; font-weight:800; color:#fff; line-height:1; }
  .kpi-value-sm { font-size:18px; font-weight:800; color:#fff; line-height:1; }

  /* Main Card */
  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }

  /* Tabs */
  .tab-bar { display:flex; border-bottom:1px solid #E8EDF5; padding:0 4px; background:#FAFBFD; overflow-x:auto; }
  .tab-btn { padding:13px 18px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#64748B; background:none; border:none; border-bottom:2px solid transparent; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; margin-bottom:-1px; white-space:nowrap; }
  .tab-btn:hover { color:#0284C7; }
  .tab-btn.active { color:#0284C7; border-bottom-color:#0284C7; }
  .tab-badge { background:#EF4444; color:#fff; font-size:9px; font-weight:800; padding:1px 5px; border-radius:8px; margin-left:2px; }

  /* Toolbar */
  .toolbar { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
  .search-wrap { position:relative; flex:1; min-width:200px; }
  .search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:8px 12px 8px 34px; outline:none; width:100%; transition:all 0.15s; }
  .search-input:focus { background:#fff; border-color:#0284C7; box-shadow:0 0 0 3px rgba(2,132,199,0.10); }
  .filter-select { font-family:'DM Sans',sans-serif; font-size:13px; color:#475569; height:36px; padding:0 30px 0 12px; border:1.5px solid #E2E8F0; border-radius:8px; background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") no-repeat right 10px center; cursor:pointer; outline:none; appearance:none; min-width:140px; }

  /* Table */
  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#F0F9FF; }
  .mono { font-family:'DM Mono',monospace; font-size:11px; }

  /* Badges */
  .status-badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }
  .cat-badge { display:inline-flex; font-size:10px; font-weight:700; padding:2px 8px; border-radius:5px; background:#EFF6FF; color:#1E40AF; }
  .cycle-badge { display:inline-flex; font-size:10px; font-weight:700; padding:2px 8px; border-radius:5px; background:#F0FDF4; color:#0D6B45; }

  /* Action Buttons */
  .act-btn { background:none; border:none; cursor:pointer; padding:5px; border-radius:6px; display:flex; align-items:center; transition:all 0.12s; color:#94A3B8; }
  .act-btn:hover { background:#EFF6FF; color:#0284C7; }
  .act-btn.danger:hover { background:#FEF2F2; color:#DC2626; }
  .act-btn.warn:hover   { background:#FFFBEB; color:#D97706; }
  .act-btn.confirm:hover { background:#D1FAE5; color:#059669; }
  .act-btn.approve:hover { background:#D1FAE5; color:#059669; }
  .act-btn.reject:hover  { background:#FEF2F2; color:#DC2626; }
  .act-btn.submit:hover  { background:#DBEAFE; color:#1E40AF; }
  .act-btns { display:flex; gap:2px; }

  /* Spinner */
  .spinner-wrap { display:flex; align-items:center; justify-content:center; padding:52px; }
  .spinner { width:28px; height:28px; border:3px solid #E2E8F0; border-top-color:#0284C7; border-radius:50%; animation:spin 0.7s linear infinite; }
  @keyframes spin { to{transform:rotate(360deg)} }

  /* Empty */
  .empty-state { text-align:center; padding:60px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon  { font-size:44px; margin-bottom:12px; }

  /* Toast */
  .fm-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; font-family:'DM Sans',sans-serif; }
  .toast-success { background:#16A064; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  /* Modal */
  .modal-overlay { position:fixed; top:64px; left:0; right:0; bottom:0; background:rgba(15,23,42,0.48); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:680px; max-height:calc(100vh - 64px - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  .modal-box.wide { max-width:760px; }
  .modal-box.narrow { max-width:440px; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { background:linear-gradient(135deg,#0369A1 0%,#0284C7 50%,#0EA5E9 100%); padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; }
  .modal-hdr-left { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon { width:38px; height:38px; background:rgba(255,255,255,0.15); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body  { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* Form */
  .sec-divider { font-size:10px; font-weight:700; color:#0284C7; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; display:flex; align-items:center; gap:8px; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .sec-block { margin-bottom:18px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-1 { margin-bottom:14px; }
  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select, .form-textarea { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:10px 13px; width:100%; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#0284C7; box-shadow:0 0 0 3px rgba(2,132,199,0.10); }
  .form-textarea { resize:vertical; min-height:70px; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  .form-input.error, .form-select.error, .form-textarea.error { border-color:#EF4444; box-shadow:0 0 0 3px rgba(239,68,68,0.10); }
  .field-err { font-size:11px; color:#EF4444; font-weight:600; margin-top:3px; }
  .toggle-row { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; }
  .toggle-label { font-size:13px; color:#374151; font-weight:500; }
  .toggle { position:relative; width:40px; height:22px; display:inline-block; }
  .toggle input { opacity:0; width:0; height:0; }
  .toggle-slider { position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background:#CBD5E1; border-radius:22px; transition:0.2s; }
  .toggle-slider::before { position:absolute; content:''; height:16px; width:16px; left:3px; bottom:3px; background:#fff; border-radius:50%; transition:0.2s; }
  .toggle input:checked + .toggle-slider { background:#0284C7; }
  .toggle input:checked + .toggle-slider::before { transform:translateX(18px); }

  /* Confirm */
  .confirm-box { background:#fff; border-radius:16px; width:100%; max-width:400px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; }
  .confirm-body { padding:28px 26px 18px; text-align:center; }
  .confirm-icon { width:52px; height:52px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:22px; margin:0 auto 14px; }
  .confirm-icon.red   { background:#FEE2E2; }
  .confirm-icon.amber { background:#FEF9C3; }
  .confirm-title { font-size:16px; font-weight:700; color:#0F172A; margin-bottom:6px; }
  .confirm-desc  { font-size:13px; color:#64748B; }
  .confirm-footer { padding:14px 24px 22px; display:flex; gap:10px; }
  .confirm-footer button { flex:1; }

  /* Balance strip */
  .balance-strip { display:grid; grid-template-columns:1fr 1fr 1fr; background:#F0F9FF; border:1px solid #BAE6FD; border-radius:10px; padding:12px 16px; margin-bottom:16px; }
  .balance-strip-item { text-align:center; }
  .balance-strip-item:not(:last-child) { border-right:1px solid #BAE6FD; }
  .balance-strip-label { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:4px; }
  .balance-strip-value { font-size:15px; font-weight:800; }

  /* Buttons */
  .btn-primary { background:#0284C7; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { background:#0369A1; transform:translateY(-1px); }
  .btn-primary:disabled { background:#7DD3FC; cursor:not-allowed; transform:none; }
  .btn-primary.red { background:#DC2626; }
  .btn-primary.red:hover { background:#B91C1C; }
  .btn-primary.green { background:#16A064; }
  .btn-primary.green:hover { background:#0D6B45; }
  .btn-primary.amber { background:#D97706; }
  .btn-primary.amber:hover { background:#B45309; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  .btn-ghost { background:rgba(255,255,255,0.18); color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px 18px; border-radius:9px; border:1px solid rgba(255,255,255,0.32); cursor:pointer; display:inline-flex; align-items:center; gap:6px; transition:all 0.15s; position:relative; z-index:1; }
  .btn-ghost:hover { background:rgba(255,255,255,0.28); }
  .btn-spin { width:13px; height:13px; border:2px solid rgba(255,255,255,0.4); border-top-color:#fff; border-radius:50%; animation:spin 0.6s linear infinite; display:inline-block; flex-shrink:0; }

  /* Approval timeline */
  .timeline { padding:0 4px; }
  .timeline-item { display:flex; gap:14px; margin-bottom:16px; }
  .timeline-dot { width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:14px; flex-shrink:0; margin-top:2px; }
  .timeline-dot.approved { background:#D1FAE5; }
  .timeline-dot.rejected { background:#FEE2E2; }
  .timeline-dot.pending  { background:#DBEAFE; }
  .timeline-dot.cancelled { background:#F1F5F9; }
  .timeline-content { flex:1; }
  .timeline-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:4px; }
  .timeline-action { font-size:13px; font-weight:700; color:#0F172A; }
  .timeline-time { font-size:11px; color:#94A3B8; }
  .timeline-by { font-size:12px; color:#64748B; margin-bottom:4px; }
  .timeline-comment { font-size:12px; color:#475569; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:7px; padding:8px 10px; }

  /* Info box */
  .info-box { padding:10px 14px; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; font-size:12.5px; color:#1E40AF; margin-bottom:14px; display:flex; align-items:flex-start; gap:8px; }

  @media (max-width:900px) { .kpi-row { grid-template-columns:repeat(3,1fr); } }
  @media (max-width:700px) { .kpi-row { grid-template-columns:1fr 1fr; } .form-grid-2,.form-grid-3 { grid-template-columns:1fr; } }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
  plus:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  cancel:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
  pay:     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
  x:       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  check:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  link:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
  send:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  history: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.07"/></svg>,
  eye:     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
};

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`fm-toast toast-${type}`}>{type === "success" ? "✓" : type === "warning" ? "⚠" : "✕"} {msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type = "success") => setToast({ msg, type, key: Date.now() });
  return { toast, notify, clearToast: () => setToast(null) };
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status, cfg }) {
  const c = cfg[status] || { bg: "#F1F5F9", color: "#475569", label: status };
  return <span className="status-badge" style={{ background: c.bg, color: c.color }}>{c.label}</span>;
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
function Toggle({ checked, onChange }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={!!checked} onChange={e => onChange(e.target.checked)} />
      <span className="toggle-slider" />
    </label>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function FeesManagement() {
  const [tab, setTab] = useState(0);

  // Data
  const [feeTypes, setFeeTypes]         = useState([]);
  const [structures, setStructures]     = useState([]);
  const [attachments, setAttachments]   = useState([]);
  const [invoices, setInvoices]         = useState([]);
  const [approvals, setApprovals]       = useState([]);
  const [outstanding, setOutstanding]   = useState(0);
  const [loading, setLoading]           = useState(false);

  // Search / filter
  const [search, setSearch]             = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterApproval, setFilterApproval] = useState("ALL");

  // Dialogs
  const [typeDialog, setTypeDialog]         = useState(false);
  const [structDialog, setStructDialog]     = useState(false);
  const [attachDialog, setAttachDialog]     = useState(false);
  const [invDialog, setInvDialog]           = useState(false);
  const [payDialog, setPayDialog]           = useState(false);
  const [cancelDialog, setCancelDialog]     = useState(null);
  const [approveDialog, setApproveDialog]   = useState(null);  // {approval, action: 'approve'|'reject'}
  const [historyDialog, setHistoryDialog]   = useState(null);  // invoice
  const [submitDialog, setSubmitDialog]     = useState(null);  // invoice

  // Selected records
  const [selectedType, setSelectedType]     = useState(null);
  const [selectedStruct, setSelectedStruct] = useState(null);
  const [selectedAttach, setSelectedAttach] = useState(null);
  const [selectedInv, setSelectedInv]       = useState(null);
  const [approvalHistory, setApprovalHistory] = useState([]);

  // Forms
  const [typeForm, setTypeForm]         = useState({ ...EMPTY_TYPE });
  const [structForm, setStructForm]     = useState({ ...EMPTY_STRUCTURE });
  const [attachForm, setAttachForm]     = useState({ ...EMPTY_ATTACHMENT });
  const [invForm, setInvForm]           = useState({ ...EMPTY_INV });
  const [payForm, setPayForm]           = useState({ ...EMPTY_PAY });
  const [actionComment, setActionComment] = useState("");

  // Validation errors
  const [typeErrors, setTypeErrors]       = useState({});
  const [structErrors, setStructErrors]   = useState({});
  const [attachErrors, setAttachErrors]   = useState({});
  const [invErrors, setInvErrors]         = useState({});
  const [payErrors, setPayErrors]         = useState({});

  const [saving, setSaving] = useState(false);

  const { toast, notify, clearToast } = useToast();

  // ── Field helpers
  const FT = (k, v) => { setTypeForm(p => ({ ...p, [k]: v })); if (typeErrors[k]) setTypeErrors(p => { const n = { ...p }; delete n[k]; return n; }); };
  const FS = (k, v) => { setStructForm(p => ({ ...p, [k]: v })); if (structErrors[k]) setStructErrors(p => { const n = { ...p }; delete n[k]; return n; }); };
  const FA = (k, v) => { setAttachForm(p => ({ ...p, [k]: v })); if (attachErrors[k]) setAttachErrors(p => { const n = { ...p }; delete n[k]; return n; }); };
  const FI = (k, v) => { setInvForm(p => ({ ...p, [k]: v })); if (invErrors[k]) setInvErrors(p => { const n = { ...p }; delete n[k]; return n; }); };

  // ── Fetch all data
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [t, st, at, inv, appr, out] = await Promise.all([
        API.get("/fees/type/getAll"),
        API.get("/fees/structure/getAll"),
        API.get("/fees/structure/dealer/getAll"),
        API.get("/fees/invoice/getAll"),
        API.get("/fees/approval/getAll"),
        API.get("/fees/invoice/outstanding"),
      ]);
      setFeeTypes(t.data || []);
      setStructures(st.data || []);
      setAttachments(at.data || []);
      setInvoices(inv.data || []);
      setApprovals(appr.data || []);
      setOutstanding(out.data?.totalOutstanding || 0);
    } catch {
      notify("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── KPI
  const pendingApprovals = approvals.filter(a => a.approvalStatus === "PENDING_APPROVAL").length;
  const kpi = {
    types:      feeTypes.length,
    structures: structures.length,
    invoices:   invoices.length,
    pending:    invoices.filter(i => i.status === "PENDING" || i.status === "OVERDUE").length,
    outstanding,
  };

  // ── Filtered lists
  const filteredInvoices = invoices.filter(inv => {
    const q = search.toLowerCase();
    const match = (inv.entityName || "").toLowerCase().includes(q)
      || (inv.feeName || "").toLowerCase().includes(q)
      || (inv.invoiceNumber || "").toLowerCase().includes(q);
    return match && (filterStatus === "ALL" || inv.status === filterStatus);
  });

  const filteredApprovals = approvals.filter(a =>
    filterApproval === "ALL" || a.approvalStatus === filterApproval
  );

  // ══════════════════════════════════════════════════════════════════
  // FEE TYPES
  // ══════════════════════════════════════════════════════════════════
  const handleSaveType = async () => {
    const errs = {};
    if (!typeForm.feeName?.trim()) errs.feeName = "Fee Name is required";
    if (!typeForm.feeCode?.trim()) errs.feeCode = "Fee Code is required";
    if (!typeForm.rate || isNaN(typeForm.rate) || Number(typeForm.rate) <= 0) errs.rate = "Rate must be positive";
    const dupName = feeTypes.find(ft => ft.feeName?.trim().toLowerCase() === typeForm.feeName?.trim().toLowerCase() && (!selectedType || ft.id !== selectedType.id));
    if (dupName) errs.feeName = "A fee type with this name already exists";
    const dupCode = feeTypes.find(ft => ft.feeCode?.trim().toLowerCase() === typeForm.feeCode?.trim().toLowerCase() && (!selectedType || ft.id !== selectedType.id));
    if (dupCode) errs.feeCode = "A fee type with this code already exists";
    if (Object.keys(errs).length > 0) { setTypeErrors(errs); return; }
    setTypeErrors({});
    setSaving(true);
    try {
      if (selectedType) { await API.put(`/fees/type/update/${selectedType.id}`, typeForm); notify("Fee type updated"); }
      else              { await API.post("/fees/type/add", typeForm); notify("Fee type created"); }
      setTypeDialog(false); fetchAll();
    } catch { notify("Error saving fee type", "error"); }
    finally { setSaving(false); }
  };

  const handleDeleteType = async (ft) => {
    try { await API.delete(`/fees/type/delete/${ft.id}`); notify("Fee type deleted"); fetchAll(); }
    catch { notify("Delete failed — may be in use", "error"); }
  };

  // ══════════════════════════════════════════════════════════════════
  // FEE STRUCTURES
  // ══════════════════════════════════════════════════════════════════
  const handleSaveStructure = async () => {
    const errs = {};
    if (!structForm.structureName?.trim()) errs.structureName = "Structure name is required";
    if (!structForm.feeTypeId) errs.feeTypeId = "Fee Type is required";
    if (!structForm.billingCycle) errs.billingCycle = "Billing cycle is required";
    if (Object.keys(errs).length > 0) { setStructErrors(errs); return; }
    setStructErrors({});
    setSaving(true);
    try {
      if (selectedStruct) { await API.put(`/fees/structure/update/${selectedStruct.id}`, structForm); notify("Structure updated"); }
      else                { await API.post("/fees/structure/add", structForm); notify("Structure created"); }
      setStructDialog(false); fetchAll();
    } catch { notify("Error saving structure", "error"); }
    finally { setSaving(false); }
  };

  const handleDeleteStructure = async (s) => {
    try { await API.delete(`/fees/structure/delete/${s.id}`); notify("Structure deleted"); fetchAll(); }
    catch { notify("Delete failed — may be in use", "error"); }
  };

  // ══════════════════════════════════════════════════════════════════
  // DEALER ATTACHMENTS
  // ══════════════════════════════════════════════════════════════════
  const handleSaveAttachment = async () => {
    const errs = {};
    if (!attachForm.feeStructureId) errs.feeStructureId = "Fee Structure is required";
    if (!attachForm.dealerId) errs.dealerId = "Dealer ID is required";
    if (!attachForm.dealerName?.trim()) errs.dealerName = "Dealer Name is required";
    if (Object.keys(errs).length > 0) { setAttachErrors(errs); return; }
    setAttachErrors({});
    setSaving(true);
    try {
      if (selectedAttach) { await API.put(`/fees/structure/dealer/update/${selectedAttach.id}`, attachForm); notify("Attachment updated"); }
      else                { await API.post("/fees/structure/dealer/add", attachForm); notify("Dealer attached to structure"); }
      setAttachDialog(false); fetchAll();
    } catch (e) {
      const msg = e?.response?.data?.message || "Error saving attachment";
      notify(msg, "error");
    }
    finally { setSaving(false); }
  };

  const handleDetach = async (a) => {
    try { await API.delete(`/fees/structure/dealer/detach/${a.id}`); notify("Dealer detached"); fetchAll(); }
    catch { notify("Detach failed", "error"); }
  };

  // ══════════════════════════════════════════════════════════════════
  // INVOICES
  // ══════════════════════════════════════════════════════════════════
  const handleGenerateInvoice = async () => {
    const errs = {};
    if (!invForm.feeTypeId) errs.feeTypeId = "Fee Type is required";
    if (!invForm.amount || isNaN(invForm.amount) || Number(invForm.amount) <= 0) errs.amount = "Amount must be positive";
    if (!invForm.entityName?.trim()) errs.entityName = "Entity Name is required";
    if (!invForm.entityId) errs.entityId = "Entity ID is required";
    if (!invForm.invoiceDate) errs.invoiceDate = "Invoice Date is required";
    if (!invForm.dueDate) errs.dueDate = "Due Date is required";
    if (invForm.dueDate && invForm.invoiceDate && invForm.dueDate < invForm.invoiceDate) errs.dueDate = "Due Date must be after Invoice Date";
    if (Object.keys(errs).length > 0) { setInvErrors(errs); return; }
    setInvErrors({});
    setSaving(true);
    try {
      // Generate as DRAFT for approval workflow
      await API.post("/fees/invoice/add", { ...invForm, status: "DRAFT" });
      notify("Invoice generated as Draft — submit for approval");
      setInvDialog(false); fetchAll();
    } catch { notify("Error generating invoice", "error"); }
    finally { setSaving(false); }
  };

  const handleRecordPayment = async () => {
    const errs = {};
    const balance = (selectedInv?.totalAmount || 0) - (selectedInv?.paidAmount || 0);
    if (!payForm.paidAmount || isNaN(payForm.paidAmount) || Number(payForm.paidAmount) <= 0) errs.paidAmount = "Payment amount is required";
    else if (Number(payForm.paidAmount) > balance) errs.paidAmount = `Cannot exceed balance ${fmtAmt(balance)}`;
    if (Object.keys(errs).length > 0) { setPayErrors(errs); return; }
    setPayErrors({});
    setSaving(true);
    try { await API.put(`/fees/invoice/pay/${selectedInv.id}`, payForm); notify("Payment recorded"); setPayDialog(false); fetchAll(); }
    catch { notify("Error recording payment", "error"); }
    finally { setSaving(false); }
  };

  const handleCancelInvoice = async () => {
    try { await API.put(`/fees/invoice/cancel/${cancelDialog.id}`); notify("Invoice cancelled"); setCancelDialog(null); fetchAll(); }
    catch { notify("Error", "error"); }
  };

  // ══════════════════════════════════════════════════════════════════
  // APPROVAL WORKFLOW
  // ══════════════════════════════════════════════════════════════════
  const handleSubmitForApproval = async () => {
    if (!submitDialog) return;
    setSaving(true);
    try {
      const user = localStorage.getItem("username") || "Admin";
      await API.post(`/fees/approval/submit/${submitDialog.id}`, { submittedBy: user });
      notify("Invoice submitted for approval");
      setSubmitDialog(null); fetchAll();
    } catch (e) {
      notify(e?.response?.data?.message || "Error submitting", "error");
    }
    finally { setSaving(false); }
  };

  const handleApprovalAction = async () => {
    if (!approveDialog) return;
    if (approveDialog.action === "reject" && !actionComment.trim()) {
      notify("Comment is required for rejection", "warning");
      return;
    }
    setSaving(true);
    const user = localStorage.getItem("username") || "Admin";
    try {
      const endpoint = approveDialog.action === "approve"
        ? `/fees/approval/approve/${approveDialog.approval.id}`
        : `/fees/approval/reject/${approveDialog.approval.id}`;
      await API.put(endpoint, { actionedBy: user, comments: actionComment });
      notify(approveDialog.action === "approve" ? "Invoice approved ✓" : "Invoice rejected");
      setApproveDialog(null); setActionComment(""); fetchAll();
    } catch (e) {
      notify(e?.response?.data?.message || "Action failed", "error");
    }
    finally { setSaving(false); }
  };

  const loadApprovalHistory = async (invoice) => {
    try {
      const res = await API.get(`/fees/approval/history/${invoice.id}`);
      setApprovalHistory(res.data || []);
      setHistoryDialog(invoice);
    } catch { notify("Failed to load history", "error"); }
  };

  // ══════════════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════════════
  return (
    <>
      <style>{css}</style>
      <div className="fm-app">

        {/* ── Header ── */}
        <div className="fm-header">
          <div className="hdr-left">
            <div className="hdr-icon">💰</div>
            <div>
              <div className="hdr-title">Fees &amp; Franchise Management</div>
              <div className="hdr-sub">Fee structures, billing cycles, invoices &amp; approvals</div>
            </div>
          </div>
          <div className="hdr-right">
            <button className="btn-ghost" onClick={() => { setInvForm({ ...EMPTY_INV }); setInvErrors({}); setInvDialog(true); }}>
              {Ico.plus} Generate Invoice
            </button>
          </div>
        </div>

        {/* ── KPI ── */}
        <div className="kpi-row">
          <div className="kpi-card kpi-blue">
            <div><div className="kpi-label">Fee Types</div><div className="kpi-value">{kpi.types}</div></div>
            <div className="kpi-icon">⚙️</div>
          </div>
          <div className="kpi-card kpi-teal">
            <div><div className="kpi-label">Structures</div><div className="kpi-value">{kpi.structures}</div></div>
            <div className="kpi-icon">🏗️</div>
          </div>
          <div className="kpi-card kpi-green">
            <div><div className="kpi-label">Total Invoices</div><div className="kpi-value">{kpi.invoices}</div></div>
            <div className="kpi-icon">🧾</div>
          </div>
          <div className="kpi-card kpi-amber">
            <div><div className="kpi-label">Pending / Overdue</div><div className="kpi-value">{kpi.pending}</div></div>
            <div className="kpi-icon">⏳</div>
          </div>
          <div className="kpi-card kpi-purple">
            <div><div className="kpi-label">Outstanding</div><div className="kpi-value-sm">{fmtAmt(kpi.outstanding)}</div></div>
            <div className="kpi-icon">₹</div>
          </div>
        </div>

        {/* ── Main Card ── */}
        <div className="main-card">
          <div className="tab-bar">
            {[
              { label: "🧾 Invoices", badge: 0 },
              { label: "✅ Approvals", badge: pendingApprovals },
              { label: "🏗️ Fee Structures", badge: 0 },
              { label: "🔗 Dealer Attachments", badge: 0 },
              { label: "⚙️ Fee Types", badge: 0 },
            ].map((t, i) => (
              <button key={i} className={`tab-btn${tab === i ? " active" : ""}`} onClick={() => setTab(i)}>
                {t.label}
                {t.badge > 0 && <span className="tab-badge">{t.badge}</span>}
              </button>
            ))}
          </div>

          {/* ══ TAB 0: INVOICES ══ */}
          {tab === 0 && (
            <>
              <div className="toolbar">
                <div className="search-wrap">
                  <span className="search-icon">{Ico.search}</span>
                  <input className="search-input" placeholder="Search invoice, entity, fee…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  {Object.entries(INVOICE_STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              {loading ? <div className="spinner-wrap"><div className="spinner" /></div> : (
                <div className="tbl-wrap">
                  <table>
                    <thead><tr>{["Invoice No.", "Fee", "Entity", "Amount", "Tax", "Total", "Period", "Due Date", "Paid", "Status", "Actions"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                    <tbody>
                      {filteredInvoices.length === 0
                        ? <tr><td colSpan={11}><div className="empty-state"><div className="empty-icon">📭</div>No invoices found</div></td></tr>
                        : filteredInvoices.map(row => (
                          <tr key={row.id}>
                            <td><span className="mono" style={{ fontWeight: 600, color: "#0284C7" }}>{row.invoiceNumber || `FEE-${row.id}`}</span></td>
                            <td style={{ fontWeight: 500 }}>{safeStr(row.feeName)}</td>
                            <td>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{safeStr(row.entityName || row.entityId)}</div>
                              <div style={{ fontSize: 11, color: "#94A3B8" }}>{safeStr(row.entityType)}</div>
                            </td>
                            <td>{fmtAmt(row.amount)}</td>
                            <td style={{ color: "#94A3B8" }}>{fmtAmt(row.taxAmount)}</td>
                            <td style={{ fontWeight: 700 }}>{fmtAmt(row.totalAmount)}</td>
                            <td style={{ fontSize: 11, color: "#64748B" }}>
                              {row.periodFrom ? `${safeStr(row.periodFrom)} → ${safeStr(row.periodTo)}` : "—"}
                            </td>
                            <td style={{ color: "#64748B" }}>{safeStr(row.dueDate)}</td>
                            <td style={{ color: "#059669", fontWeight: 600 }}>{fmtAmt(row.paidAmount)}</td>
                            <td><StatusBadge status={row.status} cfg={INVOICE_STATUS_CFG} /></td>
                            <td>
                              <div className="act-btns">
                                {row.status === "DRAFT" && (
                                  <button className="act-btn submit" title="Submit for Approval" onClick={() => setSubmitDialog(row)}>{Ico.send}</button>
                                )}
                                {(row.status === "PENDING" || row.status === "PARTIALLY_PAID" || row.status === "OVERDUE") && (
                                  <button className="act-btn confirm" title="Record Payment" onClick={() => { setSelectedInv(row); setPayForm({ ...EMPTY_PAY }); setPayErrors({}); setPayDialog(true); }}>{Ico.pay}</button>
                                )}
                                <button className="act-btn" title="Approval History" onClick={() => loadApprovalHistory(row)}>{Ico.history}</button>
                                {row.status !== "CANCELLED" && row.status !== "PAID" && (
                                  <button className="act-btn danger" title="Cancel Invoice" onClick={() => setCancelDialog(row)}>{Ico.cancel}</button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ══ TAB 1: APPROVALS ══ */}
          {tab === 1 && (
            <>
              <div className="toolbar" style={{ justifyContent: "flex-end" }}>
                <select className="filter-select" value={filterApproval} onChange={e => setFilterApproval(e.target.value)}>
                  <option value="ALL">All Approvals</option>
                  {Object.entries(APPROVAL_STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead><tr>{["#", "Invoice No.", "Submitted By", "Submitted At", "Actioned By", "Actioned At", "Action Taken", "Comments", "Revision", "Status", "Actions"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {filteredApprovals.length === 0
                      ? <tr><td colSpan={11}><div className="empty-state"><div className="empty-icon">✅</div>No approval records</div></td></tr>
                      : filteredApprovals.map(row => (
                        <tr key={row.id}>
                          <td style={{ color: "#94A3B8" }}>{row.id}</td>
                          <td><span className="mono" style={{ fontWeight: 600, color: "#0284C7" }}>{row.invoiceNumber}</span></td>
                          <td>{safeStr(row.submittedBy)}</td>
                          <td style={{ fontSize: 11, color: "#64748B" }}>{row.submittedAt ? new Date(row.submittedAt).toLocaleString() : "—"}</td>
                          <td>{safeStr(row.actionedBy)}</td>
                          <td style={{ fontSize: 11, color: "#64748B" }}>{row.actionedAt ? new Date(row.actionedAt).toLocaleString() : "—"}</td>
                          <td><span className="cat-badge">{safeStr(row.actionTaken)}</span></td>
                          <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={row.comments}>{safeStr(row.comments)}</td>
                          <td style={{ textAlign: "center" }}>v{row.revision}</td>
                          <td><StatusBadge status={row.approvalStatus} cfg={APPROVAL_STATUS_CFG} /></td>
                          <td>
                            {row.approvalStatus === "PENDING_APPROVAL" && (
                              <div className="act-btns">
                                <button className="act-btn approve" title="Approve" onClick={() => { setApproveDialog({ approval: row, action: "approve" }); setActionComment(""); }}>{Ico.check}</button>
                                <button className="act-btn reject" title="Reject" onClick={() => { setApproveDialog({ approval: row, action: "reject" }); setActionComment(""); }}>{Ico.x}</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ══ TAB 2: FEE STRUCTURES ══ */}
          {tab === 2 && (
            <>
              <div className="toolbar" style={{ justifyContent: "flex-end" }}>
                <button className="btn-primary" onClick={() => { setSelectedStruct(null); setStructForm({ ...EMPTY_STRUCTURE }); setStructErrors({}); setStructDialog(true); }}>
                  {Ico.plus} Add Structure
                </button>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead><tr>{["Code", "Name", "Fee Type", "Billing Cycle", "Billing Day", "Due Days", "Auto Generate", "Effective From", "Effective To", "Status", "Actions"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {structures.length === 0
                      ? <tr><td colSpan={11}><div className="empty-state"><div className="empty-icon">🏗️</div>No fee structures configured</div></td></tr>
                      : structures.map(row => (
                        <tr key={row.id}>
                          <td><span className="mono">{safeStr(row.structureCode)}</span></td>
                          <td style={{ fontWeight: 600 }}>{safeStr(row.structureName)}</td>
                          <td><span className="cat-badge">{safeStr(row.feeTypeName || row.feeTypeId)}</span></td>
                          <td><span className="cycle-badge">{safeStr(row.billingCycle)}</span></td>
                          <td style={{ textAlign: "center" }}>{safeStr(row.billingDay)}</td>
                          <td style={{ textAlign: "center" }}>{safeStr(row.dueDays)} days</td>
                          <td>
                            <span className="status-badge" style={{ background: row.isAutoGenerate ? "#D1FAE5" : "#F1F5F9", color: row.isAutoGenerate ? "#065F46" : "#475569" }}>
                              {row.isAutoGenerate ? "Auto" : "Manual"}
                            </span>
                          </td>
                          <td style={{ fontSize: 12, color: "#64748B" }}>{safeStr(row.effectiveFrom)}</td>
                          <td style={{ fontSize: 12, color: "#64748B" }}>{safeStr(row.effectiveTo) || "Indefinite"}</td>
                          <td>
                            <span className="status-badge" style={{ background: row.isActive ? "#D1FAE5" : "#F1F5F9", color: row.isActive ? "#065F46" : "#475569" }}>
                              {row.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            <div className="act-btns">
                              <button className="act-btn" title="Edit" onClick={() => { setSelectedStruct(row); setStructForm({ ...row, feeTypeId: row.feeTypeId || "", effectiveFrom: safeStr(row.effectiveFrom) === "—" ? "" : safeStr(row.effectiveFrom), effectiveTo: safeStr(row.effectiveTo) === "—" ? "" : safeStr(row.effectiveTo) }); setStructErrors({}); setStructDialog(true); }}>{Ico.edit}</button>
                              <button className="act-btn danger" title="Delete" onClick={() => handleDeleteStructure(row)}>{Ico.trash}</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ══ TAB 3: DEALER ATTACHMENTS ══ */}
          {tab === 3 && (
            <>
              <div className="toolbar" style={{ justifyContent: "flex-end" }}>
                <button className="btn-primary" onClick={() => { setSelectedAttach(null); setAttachForm({ ...EMPTY_ATTACHMENT }); setAttachErrors({}); setAttachDialog(true); }}>
                  {Ico.link} Attach Dealer
                </button>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead><tr>{["Structure", "Dealer ID", "Dealer Name", "Custom Amount", "Effective From", "Effective To", "Last Billed", "Status", "Actions"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {attachments.length === 0
                      ? <tr><td colSpan={9}><div className="empty-state"><div className="empty-icon">🔗</div>No dealer attachments configured</div></td></tr>
                      : attachments.map(row => (
                        <tr key={row.id}>
                          <td style={{ fontWeight: 600 }}>{safeStr(row.feeStructureName || row.feeStructureId)}</td>
                          <td><span className="mono">{safeStr(row.dealerId)}</span></td>
                          <td style={{ fontWeight: 500 }}>{safeStr(row.dealerName)}</td>
                          <td>{row.customAmount ? fmtAmt(row.customAmount) : <span style={{ color: "#94A3B8" }}>Default</span>}</td>
                          <td style={{ fontSize: 12, color: "#64748B" }}>{safeStr(row.effectiveFrom)}</td>
                          <td style={{ fontSize: 12, color: "#64748B" }}>{safeStr(row.effectiveTo) || "Indefinite"}</td>
                          <td style={{ fontSize: 12, color: "#64748B" }}>{safeStr(row.lastBilledPeriod) || "Never"}</td>
                          <td>
                            <span className="status-badge" style={{ background: row.isActive ? "#D1FAE5" : "#F1F5F9", color: row.isActive ? "#065F46" : "#475569" }}>
                              {row.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            <div className="act-btns">
                              <button className="act-btn" title="Edit" onClick={() => { setSelectedAttach(row); setAttachForm({ ...row, effectiveFrom: safeStr(row.effectiveFrom) === "—" ? "" : safeStr(row.effectiveFrom), effectiveTo: safeStr(row.effectiveTo) === "—" ? "" : safeStr(row.effectiveTo) }); setAttachErrors({}); setAttachDialog(true); }}>{Ico.edit}</button>
                              <button className="act-btn danger" title="Detach" onClick={() => handleDetach(row)}>{Ico.trash}</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ══ TAB 4: FEE TYPES ══ */}
          {tab === 4 && (
            <>
              <div className="toolbar" style={{ justifyContent: "flex-end" }}>
                <button className="btn-primary" onClick={() => { setSelectedType(null); setTypeForm({ ...EMPTY_TYPE }); setTypeErrors({}); setTypeDialog(true); }}>
                  {Ico.plus} Add Fee Type
                </button>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead><tr>{["Code", "Name", "Category", "Calculation", "Rate", "Frequency", "Status", "Actions"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {feeTypes.length === 0
                      ? <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">⚙️</div>No fee types configured</div></td></tr>
                      : feeTypes.map(row => (
                        <tr key={row.id}>
                          <td><span className="mono">{safeStr(row.feeCode)}</span></td>
                          <td style={{ fontWeight: 600 }}>{safeStr(row.feeName)}</td>
                          <td><span className="cat-badge">{safeStr(row.feeCategory)}</span></td>
                          <td style={{ color: "#64748B" }}>{safeStr(row.calculationType)}</td>
                          <td style={{ fontWeight: 700 }}>{row.calculationType === "PERCENTAGE" ? `${row.rate}%` : fmtAmt(row.rate)}</td>
                          <td style={{ color: "#64748B" }}>{safeStr(row.frequency)}</td>
                          <td><span className="status-badge" style={{ background: row.isActive ? "#D1FAE5" : "#F1F5F9", color: row.isActive ? "#065F46" : "#475569" }}>{row.isActive ? "Active" : "Inactive"}</span></td>
                          <td>
                            <div className="act-btns">
                              <button className="act-btn" title="Edit" onClick={() => { setSelectedType(row); setTypeForm({ ...row }); setTypeErrors({}); setTypeDialog(true); }}>{Ico.edit}</button>
                              <button className="act-btn danger" title="Delete" onClick={() => handleDeleteType(row)}>{Ico.trash}</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* ═══════════════════ MODALS ═══════════════════ */}

        {/* ── Fee Type Dialog ── */}
        {typeDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setTypeDialog(false)}>
            <div className="modal-box">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">⚙️</div>
                  <div>
                    <div className="modal-hdr-title">{selectedType ? "Edit Fee Type" : "Add Fee Type"}</div>
                    <div className="modal-hdr-sub">Configure fee parameters</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setTypeDialog(false)}>{Ico.x}</button>
              </div>
              <div className="modal-body">
                <div className="sec-block">
                  <div className="sec-divider">Basic Info</div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Fee Code <span className="req">*</span></label>
                      <input className={`form-input${typeErrors.feeCode ? " error" : ""}`} value={typeForm.feeCode} onChange={e => FT("feeCode", e.target.value)} placeholder="e.g. ROY001" />
                      {typeErrors.feeCode && <span className="field-err">{typeErrors.feeCode}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Fee Name <span className="req">*</span></label>
                      <input className={`form-input${typeErrors.feeName ? " error" : ""}`} value={typeForm.feeName} onChange={e => FT("feeName", e.target.value)} placeholder="e.g. Monthly Royalty" />
                      {typeErrors.feeName && <span className="field-err">{typeErrors.feeName}</span>}
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={typeForm.feeCategory} onChange={e => FT("feeCategory", e.target.value)}>
                        {FEE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Frequency</label>
                      <select className="form-select" value={typeForm.frequency} onChange={e => FT("frequency", e.target.value)}>
                        {BILLING_CYCLES.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="sec-block">
                  <div className="sec-divider">Calculation</div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Calculation Type</label>
                      <select className="form-select" value={typeForm.calculationType} onChange={e => FT("calculationType", e.target.value)}>
                        {CALC_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">{typeForm.calculationType === "PERCENTAGE" ? "Rate (%)" : "Rate (₹)"} <span className="req">*</span></label>
                      <input className={`form-input${typeErrors.rate ? " error" : ""}`} type="number" value={typeForm.rate} onChange={e => FT("rate", e.target.value)} placeholder="0" />
                      {typeErrors.rate && <span className="field-err">{typeErrors.rate}</span>}
                    </div>
                  </div>
                  <div className="form-group form-grid-1">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" rows={2} value={typeForm.description} onChange={e => FT("description", e.target.value)} placeholder="Brief description" />
                  </div>
                  <div className="toggle-row">
                    <span className="toggle-label">Active</span>
                    <Toggle checked={typeForm.isActive} onChange={v => FT("isActive", v)} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setTypeDialog(false)}>Cancel</button>
                <button className="btn-primary" onClick={handleSaveType} disabled={saving}>
                  {saving ? <><span className="btn-spin" /> Saving…</> : selectedType ? "Update" : "Create Fee Type"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Fee Structure Dialog ── */}
        {structDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setStructDialog(false)}>
            <div className="modal-box wide">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">🏗️</div>
                  <div>
                    <div className="modal-hdr-title">{selectedStruct ? "Edit Fee Structure" : "Add Fee Structure"}</div>
                    <div className="modal-hdr-sub">Define billing cycle and invoice generation rules</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setStructDialog(false)}>{Ico.x}</button>
              </div>
              <div className="modal-body">
                <div className="sec-block">
                  <div className="sec-divider">Structure Info</div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Structure Name <span className="req">*</span></label>
                      <input className={`form-input${structErrors.structureName ? " error" : ""}`} value={structForm.structureName} onChange={e => FS("structureName", e.target.value)} placeholder="e.g. Standard Monthly Royalty" />
                      {structErrors.structureName && <span className="field-err">{structErrors.structureName}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Structure Code</label>
                      <input className="form-input" value={structForm.structureCode} onChange={e => FS("structureCode", e.target.value)} placeholder="e.g. SMR-2024" />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Fee Type <span className="req">*</span></label>
                      <select className={`form-select${structErrors.feeTypeId ? " error" : ""}`} value={structForm.feeTypeId} onChange={e => FS("feeTypeId", e.target.value)}>
                        <option value="">Select fee type</option>
                        {feeTypes.filter(f => f.isActive).map(f => <option key={f.id} value={f.id}>{f.feeName} ({f.feeCode})</option>)}
                      </select>
                      {structErrors.feeTypeId && <span className="field-err">{structErrors.feeTypeId}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Billing Cycle <span className="req">*</span></label>
                      <select className={`form-select${structErrors.billingCycle ? " error" : ""}`} value={structForm.billingCycle} onChange={e => FS("billingCycle", e.target.value)}>
                        {BILLING_CYCLES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      {structErrors.billingCycle && <span className="field-err">{structErrors.billingCycle}</span>}
                    </div>
                  </div>
                </div>
                <div className="sec-block">
                  <div className="sec-divider">Billing Settings</div>
                  <div className="form-grid-3">
                    <div className="form-group">
                      <label className="form-label">Billing Day</label>
                      <input className="form-input" type="number" min={-1} max={31} value={structForm.billingDay} onChange={e => FS("billingDay", e.target.value)} placeholder="1" />
                      <span style={{ fontSize: 10, color: "#94A3B8", marginTop: 3 }}>-1 = last day of period</span>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Due Days (Net)</label>
                      <input className="form-input" type="number" min={0} value={structForm.dueDays} onChange={e => FS("dueDays", e.target.value)} placeholder="15" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Auto Generate</label>
                      <div className="toggle-row" style={{ marginTop: 0 }}>
                        <span className="toggle-label" style={{ fontSize: 12 }}>Scheduler generates invoices</span>
                        <Toggle checked={structForm.isAutoGenerate} onChange={v => FS("isAutoGenerate", v)} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="sec-block">
                  <div className="sec-divider">Effective Period</div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Effective From</label>
                      <input className="form-input" type="date" value={structForm.effectiveFrom} onChange={e => FS("effectiveFrom", e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Effective To</label>
                      <input className="form-input" type="date" value={structForm.effectiveTo} onChange={e => FS("effectiveTo", e.target.value)} />
                      <span style={{ fontSize: 10, color: "#94A3B8", marginTop: 3 }}>Leave blank = indefinite</span>
                    </div>
                  </div>
                  <div className="form-group form-grid-1">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" rows={2} value={structForm.description} onChange={e => FS("description", e.target.value)} placeholder="Notes about this structure" />
                  </div>
                  <div className="toggle-row">
                    <span className="toggle-label">Active</span>
                    <Toggle checked={structForm.isActive} onChange={v => FS("isActive", v)} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setStructDialog(false)}>Cancel</button>
                <button className="btn-primary" onClick={handleSaveStructure} disabled={saving}>
                  {saving ? <><span className="btn-spin" /> Saving…</> : selectedStruct ? "Update Structure" : "Create Structure"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Dealer Attachment Dialog ── */}
        {attachDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setAttachDialog(false)}>
            <div className="modal-box">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">🔗</div>
                  <div>
                    <div className="modal-hdr-title">{selectedAttach ? "Edit Attachment" : "Attach Dealer to Structure"}</div>
                    <div className="modal-hdr-sub">Link a dealer profile to a fee structure</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setAttachDialog(false)}>{Ico.x}</button>
              </div>
              <div className="modal-body">
                <div className="sec-block">
                  <div className="sec-divider">Structure &amp; Dealer</div>
                  <div className="form-group form-grid-1" style={{ marginBottom: 14 }}>
                    <label className="form-label">Fee Structure <span className="req">*</span></label>
                    <select className={`form-select${attachErrors.feeStructureId ? " error" : ""}`} value={attachForm.feeStructureId} onChange={e => FA("feeStructureId", e.target.value)} disabled={!!selectedAttach}>
                      <option value="">Select structure</option>
                      {structures.filter(s => s.isActive).map(s => <option key={s.id} value={s.id}>{s.structureName} [{s.billingCycle}]</option>)}
                    </select>
                    {attachErrors.feeStructureId && <span className="field-err">{attachErrors.feeStructureId}</span>}
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Dealer ID <span className="req">*</span></label>
                      <input className={`form-input${attachErrors.dealerId ? " error" : ""}`} type="number" value={attachForm.dealerId} onChange={e => FA("dealerId", e.target.value)} placeholder="Dealer ID" disabled={!!selectedAttach} />
                      {attachErrors.dealerId && <span className="field-err">{attachErrors.dealerId}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Dealer Name <span className="req">*</span></label>
                      <input className={`form-input${attachErrors.dealerName ? " error" : ""}`} value={attachForm.dealerName} onChange={e => FA("dealerName", e.target.value)} placeholder="Dealer display name" />
                      {attachErrors.dealerName && <span className="field-err">{attachErrors.dealerName}</span>}
                    </div>
                  </div>
                </div>
                <div className="sec-block">
                  <div className="sec-divider">Override &amp; Period</div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Custom Amount (₹)</label>
                      <input className="form-input" type="number" value={attachForm.customAmount} onChange={e => FA("customAmount", e.target.value)} placeholder="Leave blank to use fee type rate" />
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-end" }}>
                      <div className="info-box" style={{ marginBottom: 0, fontSize: 11 }}>
                        ℹ️ If blank, the fee type's default rate is used to calculate invoice amounts.
                      </div>
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Effective From</label>
                      <input className="form-input" type="date" value={attachForm.effectiveFrom} onChange={e => FA("effectiveFrom", e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Effective To</label>
                      <input className="form-input" type="date" value={attachForm.effectiveTo} onChange={e => FA("effectiveTo", e.target.value)} />
                      <span style={{ fontSize: 10, color: "#94A3B8", marginTop: 3 }}>Leave blank = indefinite</span>
                    </div>
                  </div>
                  <div className="toggle-row">
                    <span className="toggle-label">Active</span>
                    <Toggle checked={attachForm.isActive} onChange={v => FA("isActive", v)} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setAttachDialog(false)}>Cancel</button>
                <button className="btn-primary" onClick={handleSaveAttachment} disabled={saving}>
                  {saving ? <><span className="btn-spin" /> Saving…</> : selectedAttach ? "Update Attachment" : "Attach Dealer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Generate Invoice Dialog ── */}
        {invDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setInvDialog(false)}>
            <div className="modal-box wide">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">🧾</div>
                  <div>
                    <div className="modal-hdr-title">Generate Fee Invoice</div>
                    <div className="modal-hdr-sub">Invoice will be created as Draft — submit for approval after</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setInvDialog(false)}>{Ico.x}</button>
              </div>
              <div className="modal-body">
                <div className="info-box">
                  ℹ️ Manually generated invoices start as <strong>Draft</strong>. Use the ↗ button in the Invoices tab to submit for approval before they become payable.
                </div>
                <div className="sec-block">
                  <div className="sec-divider">Fee &amp; Entity</div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Fee Type <span className="req">*</span></label>
                      <select className={`form-select${invErrors.feeTypeId ? " error" : ""}`} value={invForm.feeTypeId} onChange={e => {
                        const ft = feeTypes.find(f => String(f.id) === e.target.value);
                        FI("feeTypeId", e.target.value);
                        if (ft) FI("feeName", ft.feeName);
                      }}>
                        <option value="">Select fee type</option>
                        {feeTypes.map(f => <option key={f.id} value={f.id}>{f.feeName}</option>)}
                      </select>
                      {invErrors.feeTypeId && <span className="field-err">{invErrors.feeTypeId}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Entity Type</label>
                      <select className="form-select" value={invForm.entityType} onChange={e => FI("entityType", e.target.value)}>
                        {ENTITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Entity ID <span className="req">*</span></label>
                      <input className={`form-input${invErrors.entityId ? " error" : ""}`} type="number" value={invForm.entityId} onChange={e => FI("entityId", e.target.value)} placeholder="Entity ID" />
                      {invErrors.entityId && <span className="field-err">{invErrors.entityId}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Entity Name <span className="req">*</span></label>
                      <input className={`form-input${invErrors.entityName ? " error" : ""}`} value={invForm.entityName} onChange={e => FI("entityName", e.target.value)} placeholder="Entity Name" />
                      {invErrors.entityName && <span className="field-err">{invErrors.entityName}</span>}
                    </div>
                  </div>
                </div>
                <div className="sec-block">
                  <div className="sec-divider">Amount</div>
                  <div className="form-grid-3">
                    <div className="form-group">
                      <label className="form-label">Org ID</label>
                      <input className="form-input" type="number" value={invForm.orgId} onChange={e => FI("orgId", e.target.value)} placeholder="Org ID" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Amount (₹) <span className="req">*</span></label>
                      <input className={`form-input${invErrors.amount ? " error" : ""}`} type="number" value={invForm.amount} onChange={e => FI("amount", e.target.value)} placeholder="0" />
                      {invErrors.amount && <span className="field-err">{invErrors.amount}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Tax Amount (₹)</label>
                      <input className="form-input" type="number" value={invForm.taxAmount} onChange={e => FI("taxAmount", e.target.value)} placeholder="0" />
                    </div>
                  </div>
                  {invForm.amount && (
                    <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 8, padding: "8px 14px", fontSize: 13, color: "#0369A1", marginBottom: 14 }}>
                      Total: <strong>{fmtAmt((Number(invForm.amount) || 0) + (Number(invForm.taxAmount) || 0))}</strong>
                    </div>
                  )}
                </div>
                <div className="sec-block">
                  <div className="sec-divider">Dates</div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Invoice Date <span className="req">*</span></label>
                      <input className={`form-input${invErrors.invoiceDate ? " error" : ""}`} type="date" value={invForm.invoiceDate} onChange={e => FI("invoiceDate", e.target.value)} />
                      {invErrors.invoiceDate && <span className="field-err">{invErrors.invoiceDate}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Due Date <span className="req">*</span></label>
                      <input className={`form-input${invErrors.dueDate ? " error" : ""}`} type="date" value={invForm.dueDate} onChange={e => FI("dueDate", e.target.value)} />
                      {invErrors.dueDate && <span className="field-err">{invErrors.dueDate}</span>}
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Period From</label>
                      <input className="form-input" type="date" value={invForm.periodFrom} onChange={e => FI("periodFrom", e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Period To</label>
                      <input className="form-input" type="date" value={invForm.periodTo} onChange={e => FI("periodTo", e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group form-grid-1">
                    <label className="form-label">Remarks</label>
                    <textarea className="form-textarea" rows={2} value={invForm.remarks} onChange={e => FI("remarks", e.target.value)} placeholder="Any additional notes…" />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setInvDialog(false)}>Cancel</button>
                <button className="btn-primary" onClick={handleGenerateInvoice} disabled={saving}>
                  {saving ? <><span className="btn-spin" /> Generating…</> : "Generate Invoice (Draft)"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Record Payment Dialog ── */}
        {payDialog && selectedInv && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setPayDialog(false)}>
            <div className="modal-box narrow">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">💳</div>
                  <div>
                    <div className="modal-hdr-title">Record Payment</div>
                    <div className="modal-hdr-sub">{selectedInv.invoiceNumber || `FEE-${selectedInv.id}`}</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setPayDialog(false)}>{Ico.x}</button>
              </div>
              <div className="modal-body">
                <div className="balance-strip">
                  <div className="balance-strip-item">
                    <div className="balance-strip-label">Total</div>
                    <div className="balance-strip-value" style={{ color: "#0369A1" }}>{fmtAmt(selectedInv.totalAmount)}</div>
                  </div>
                  <div className="balance-strip-item">
                    <div className="balance-strip-label">Paid</div>
                    <div className="balance-strip-value" style={{ color: "#059669" }}>{fmtAmt(selectedInv.paidAmount)}</div>
                  </div>
                  <div className="balance-strip-item">
                    <div className="balance-strip-label">Balance</div>
                    <div className="balance-strip-value" style={{ color: "#7C3AED" }}>{fmtAmt((selectedInv.totalAmount || 0) - (selectedInv.paidAmount || 0))}</div>
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Payment Amount (₹) <span className="req">*</span></label>
                  <input className={`form-input${payErrors.paidAmount ? " error" : ""}`} type="number" value={payForm.paidAmount} onChange={e => { setPayForm(p => ({ ...p, paidAmount: e.target.value })); if (payErrors.paidAmount) setPayErrors(p => { const n = { ...p }; delete n.paidAmount; return n; }); }} placeholder="Enter amount" />
                  {payErrors.paidAmount && <span className="field-err">{payErrors.paidAmount}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Payment Mode</label>
                  <select className="form-select" value={payForm.paymentMode} onChange={e => setPayForm(p => ({ ...p, paymentMode: e.target.value }))}>
                    {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Remarks</label>
                  <textarea className="form-textarea" rows={2} value={payForm.remarks} onChange={e => setPayForm(p => ({ ...p, remarks: e.target.value }))} placeholder="Optional notes" />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setPayDialog(false)}>Cancel</button>
                <button className="btn-primary green" onClick={handleRecordPayment} disabled={saving}>
                  {saving ? <><span className="btn-spin" /> Recording…</> : "Record Payment"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Submit for Approval Confirm ── */}
        {submitDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSubmitDialog(null)}>
            <div className="confirm-box">
              <div className="confirm-body">
                <div className="confirm-icon amber">📤</div>
                <div className="confirm-title">Submit for Approval?</div>
                <div className="confirm-desc">Invoice <strong>{submitDialog.invoiceNumber || `FEE-${submitDialog.id}`}</strong> for <strong>{submitDialog.entityName}</strong> ({fmtAmt(submitDialog.totalAmount)}) will be sent for admin approval.</div>
              </div>
              <div className="confirm-footer">
                <button className="btn-outline" onClick={() => setSubmitDialog(null)}>Cancel</button>
                <button className="btn-primary" onClick={handleSubmitForApproval} disabled={saving}>
                  {saving ? <><span className="btn-spin" /> Submitting…</> : "Submit"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Approve / Reject Dialog ── */}
        {approveDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setApproveDialog(null)}>
            <div className="modal-box narrow">
              <div className="modal-hdr" style={{ background: approveDialog.action === "approve" ? "linear-gradient(135deg,#0D6B45,#16A064)" : "linear-gradient(135deg,#991B1B,#DC2626)" }}>
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">{approveDialog.action === "approve" ? "✅" : "❌"}</div>
                  <div>
                    <div className="modal-hdr-title">{approveDialog.action === "approve" ? "Approve Invoice" : "Reject Invoice"}</div>
                    <div className="modal-hdr-sub">{approveDialog.approval.invoiceNumber}</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setApproveDialog(null)}>{Ico.x}</button>
              </div>
              <div className="modal-body">
                {approveDialog.action === "reject" && (
                  <div className="info-box" style={{ background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B" }}>
                    ⚠️ Comment is mandatory for rejection. Invoice will be moved back to Draft.
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Comments {approveDialog.action === "reject" && <span className="req">*</span>}</label>
                  <textarea className="form-textarea" rows={3} value={actionComment} onChange={e => setActionComment(e.target.value)} placeholder={approveDialog.action === "approve" ? "Optional approval remarks…" : "Reason for rejection (required)"} />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setApproveDialog(null)}>Cancel</button>
                <button
                  className={`btn-primary ${approveDialog.action === "approve" ? "green" : "red"}`}
                  onClick={handleApprovalAction}
                  disabled={saving}
                >
                  {saving ? <><span className="btn-spin" /> Processing…</> : approveDialog.action === "approve" ? "Approve" : "Reject"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Approval History Timeline ── */}
        {historyDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setHistoryDialog(null)}>
            <div className="modal-box narrow">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">📋</div>
                  <div>
                    <div className="modal-hdr-title">Approval History</div>
                    <div className="modal-hdr-sub">{historyDialog.invoiceNumber || `FEE-${historyDialog.id}`} • {historyDialog.entityName}</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setHistoryDialog(null)}>{Ico.x}</button>
              </div>
              <div className="modal-body">
                {approvalHistory.length === 0
                  ? <div className="empty-state"><div className="empty-icon">📋</div>No approval history yet</div>
                  : (
                    <div className="timeline">
                      {approvalHistory.map((h, i) => {
                        const dotClass = h.approvalStatus === "APPROVED" ? "approved" : h.approvalStatus === "REJECTED" ? "rejected" : h.approvalStatus === "CANCELLED" ? "cancelled" : "pending";
                        const icon = h.approvalStatus === "APPROVED" ? "✅" : h.approvalStatus === "REJECTED" ? "❌" : h.approvalStatus === "CANCELLED" ? "🚫" : "⏳";
                        return (
                          <div key={h.id} className="timeline-item">
                            <div className={`timeline-dot ${dotClass}`}>{icon}</div>
                            <div className="timeline-content">
                              <div className="timeline-header">
                                <span className="timeline-action">Rev {h.revision} — {h.approvalStatus}</span>
                                <span className="timeline-time">{h.createdAt ? new Date(h.createdAt).toLocaleDateString() : ""}</span>
                              </div>
                              <div className="timeline-by">
                                Submitted by: <strong>{h.submittedBy || "—"}</strong>
                                {h.actionedBy && <> &nbsp;|&nbsp; Actioned by: <strong>{h.actionedBy}</strong></>}
                              </div>
                              {h.comments && <div className="timeline-comment">{h.comments}</div>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                }
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setHistoryDialog(null)}>Close</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Cancel Confirm ── */}
        {cancelDialog && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setCancelDialog(null)}>
            <div className="confirm-box">
              <div className="confirm-body">
                <div className="confirm-icon red">❌</div>
                <div className="confirm-title">Cancel Invoice?</div>
                <div className="confirm-desc">Cancel <strong>{cancelDialog.invoiceNumber || `FEE-${cancelDialog.id}`}</strong> for <strong>{cancelDialog.entityName}</strong>? This cannot be undone.</div>
              </div>
              <div className="confirm-footer">
                <button className="btn-outline" onClick={() => setCancelDialog(null)}>Back</button>
                <button className="btn-primary red" onClick={handleCancelInvoice}>Confirm Cancel</button>
              </div>
            </div>
          </div>
        )}

        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}
      </div>
    </>
  );
}