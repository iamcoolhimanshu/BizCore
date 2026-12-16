import React, { useEffect, useState, useCallback } from "react";
import { getDropdownValues } from "../../data/dropdownService";
import api from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

const empty = {
  id: null, campaign_name: "", type: "", status: "", campaign_owner: "",
  numbers_sent: "", expected_response: "", budget: "", expected_revenue: "",
  actual_cost: "", exchange_rate: "", start_date: "", end_date: "",
  trigger_type: "", segment_definition: "", offer_id: "", channel: "",
  response_rate: "", redemption_rate: "", campaign_goal: "", loyalty_tier_target: "",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }
  .cp-app { padding: 28px; width: 100%; }

  .cp-header { background: linear-gradient(135deg,#1E3A8A 0%,#2563EB 45%,#0891B2 80%,#38BDF8 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; margin-bottom:22px; box-shadow:0 8px 32px rgba(30,58,138,0.28); }
  .cp-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .cp-header::after  { content:''; position:absolute; bottom:-40px; right:160px; width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .hdr-left { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }

  .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card { border-radius:13px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform 0.18s, box-shadow 0.18s; }
  .kpi-card:hover { transform:translateY(-2px); }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-blue    { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 16px rgba(37,99,235,0.30); }
  .kpi-green   { background:linear-gradient(135deg,#14532D,#22C55E); box-shadow:0 4px 16px rgba(34,197,94,0.28); }
  .kpi-cyan    { background:linear-gradient(135deg,#0369A1,#0891B2); box-shadow:0 4px 16px rgba(8,145,178,0.28); }
  .kpi-orange  { background:linear-gradient(135deg,#92400E,#F59E0B); box-shadow:0 4px 16px rgba(245,158,11,0.28); }
  .kpi-icon { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .kpi-value { font-size:28px; font-weight:800; color:#fff; line-height:1; }

  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .toolbar { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .search-wrap { position:relative; }
  .search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:8px 12px 8px 34px; outline:none; width:280px; transition:all 0.15s; }
  .search-input:focus { background:#fff; border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .tbl-count { font-size:12px; color:#94A3B8; }

  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#EFF6FF; }
  .mono { font-family:'DM Mono',monospace; font-size:11.5px; }

  .cp-avatar { width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:700; color:#fff; flex-shrink:0; }
  .badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }

  /* ── Action Buttons — colored ── */
  .act-btn { background:none; border:none; cursor:pointer; padding:6px; border-radius:7px; display:flex; align-items:center; justify-content:center; transition:all 0.14s; }
  .act-btn.edit    { color:#2563EB; }
  .act-btn.edit:hover    { background:#EFF6FF; color:#1D4ED8; transform:scale(1.12); }
  .act-btn.del     { color:#DC2626; }
  .act-btn.del:hover     { background:#FEF2F2; color:#B91C1C; transform:scale(1.12); }
  .act-btn.pause   { color:#D97706; }
  .act-btn.pause:hover   { background:#FEF3C7; color:#B45309; transform:scale(1.12); }
  .act-btn.resume  { color:#059669; }
  .act-btn.resume:hover  { background:#D1FAE5; color:#047857; transform:scale(1.12); }
  .act-btn.metrics { color:#7C3AED; }
  .act-btn.metrics:hover { background:#F5F3FF; color:#6D28D9; transform:scale(1.12); }
  .act-btn.seq     { color:#0891B2; }
  .act-btn.seq:hover     { background:#E0F2FE; color:#0369A1; transform:scale(1.12); }
  .act-btns { display:flex; gap:2px; align-items:center; }

  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:38px; margin-bottom:10px; }

  .cp-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; font-family:'DM Sans',sans-serif; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  .modal-overlay { position:fixed; top:64px; left:0; right:0; bottom:0; background:rgba(15,23,42,0.48); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:680px; max-height:calc(100vh - 64px - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  .modal-box-wide { max-width:820px; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; background:linear-gradient(135deg,#1E3A8A 0%,#2563EB 60%,#0891B2 100%); }
  .modal-hdr-left { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.16); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* Tabs */
  .tab-bar { display:flex; border-bottom:2px solid #E2E8F0; margin-bottom:18px; gap:4px; }
  .tab-btn { font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; padding:8px 14px; border:none; background:none; cursor:pointer; color:#64748B; border-bottom:2px solid transparent; margin-bottom:-2px; border-radius:6px 6px 0 0; transition:all 0.15s; }
  .tab-btn.active { color:#2563EB; border-bottom-color:#2563EB; background:#EFF6FF; }
  .tab-btn:hover:not(.active) { background:#F8FAFC; color:#334155; }

  /* Metrics cards */
  .metrics-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:18px; }
  .metric-card { background:#fff; border:1px solid #E2E8F0; border-radius:11px; padding:14px 16px; text-align:center; }
  .metric-val { font-size:24px; font-weight:800; color:#0F172A; }
  .metric-lbl { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.07em; margin-top:4px; }
  .metric-rate { font-size:11px; color:#059669; font-weight:600; margin-top:3px; }

  /* Sequence panel */
  .seq-list { display:flex; flex-direction:column; gap:8px; }
  .seq-item { background:#fff; border:1px solid #E2E8F0; border-radius:10px; padding:12px 16px; display:flex; align-items:center; justify-content:space-between; }
  .seq-name { font-size:13px; font-weight:600; color:#0F172A; }
  .seq-meta { font-size:11px; color:#94A3B8; margin-top:2px; }
  .seq-assign-btn { font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; padding:5px 12px; border-radius:7px; border:1.5px solid #2563EB; color:#2563EB; background:#fff; cursor:pointer; transition:all 0.13s; }
  .seq-assign-btn:hover { background:#2563EB; color:#fff; }
  .seq-assign-btn.assigned { background:#D1FAE5; color:#059669; border-color:#059669; cursor:default; }

  .sec-divider { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; display:flex; align-items:center; gap:8px; color:#2563EB; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .sec-block { margin-bottom:18px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-1 { margin-bottom:14px; }
  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select, .form-textarea { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:10px 13px; width:100%; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }

  .confirm-box { background:#fff; border-radius:16px; width:100%; max-width:380px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; }
  .confirm-body { padding:28px 26px 18px; text-align:center; }
  .confirm-icon { width:52px; height:52px; border-radius:50%; background:#FEE2E2; display:flex; align-items:center; justify-content:center; font-size:22px; margin:0 auto 14px; }
  .confirm-title { font-size:16px; font-weight:700; color:#0F172A; margin-bottom:6px; }
  .confirm-desc  { font-size:13px; color:#64748B; }
  .confirm-footer { padding:14px 24px 22px; display:flex; gap:10px; }
  .confirm-footer button { flex:1; }

  .btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { filter:brightness(0.90); transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.55; cursor:not-allowed; transform:none; }
  .btn-blue { background:linear-gradient(135deg,#2563EB,#0891B2); }
  .btn-red  { background:#DC2626; }
  .btn-red:hover { background:#B91C1C; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  .info-box { background:#EFF6FF; border:1px solid #BFDBFE; border-radius:9px; padding:12px 14px; font-size:12px; color:#1D4ED8; display:flex; align-items:flex-start; gap:8px; }

  @media (max-width:700px) { .kpi-row{grid-template-columns:1fr 1fr;} .form-grid-2{grid-template-columns:1fr;} .metrics-grid{grid-template-columns:1fr 1fr;} }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
  campaign: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
  plus:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  search:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  x:        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  pause:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
  play:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  chart:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  info:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  seq:      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
};

// ─── Status config ─────────────────────────────────────────────────────────────
const STATUS_MAP = {
  Planned:   { c: "#0891B2", bg: "#E0F2FE" },
  Active:    { c: "#059669", bg: "#D1FAE5" },
  Paused:    { c: "#D97706", bg: "#FEF3C7" },
  Completed: { c: "#6B7280", bg: "#F3F4F6" },
};
const AV_COLORS = ["#2563EB","#7C3AED","#059669","#D97706","#0891B2"];
const getAvc = n => AV_COLORS[(n?.charCodeAt(0)||0) % AV_COLORS.length];

// ─── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`cp-toast toast-${type}`}>{type === "success" ? "✓" : type === "warning" ? "⏸" : "✕"} {msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type = "success") => setToast({ msg, type, key: Date.now() });
  return { toast, notify, clearToast: () => setToast(null) };
}

// ─── Form helpers ──────────────────────────────────────────────────────────────
function FG({ label, req, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span className="req">*</span>}</label>
      {children}
    </div>
  );
}
function FInput({ form, set, name, placeholder, type = "text" }) {
  return <input className="form-input" type={type} value={form[name] || ""} placeholder={placeholder}
    onChange={e => set(p => ({ ...p, [name]: e.target.value }))}
    style={type === "date" ? { colorScheme: "light" } : undefined} />;
}
function FSelect({ form, set, name, opts, placeholder }) {
  return (
    <select className="form-select" value={form[name] || ""} onChange={e => set(p => ({ ...p, [name]: e.target.value }))}>
      <option value="">{placeholder}</option>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

// ─── Confirm Delete ────────────────────────────────────────────────────────────
function ConfirmDelete({ open, name, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="confirm-box">
        <div className="confirm-body">
          <div className="confirm-icon">🗑️</div>
          <div className="confirm-title">Delete Campaign?</div>
          <div className="confirm-desc">Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone.</div>
        </div>
        <div className="confirm-footer">
          <button className="btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn-primary btn-red" onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Metrics Modal ──────────────────────────────────────────────────────────────
function MetricsModal({ campaign, onClose }) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!campaign) return;
    setLoading(true);
    api.get(`/Campaign/${campaign.id}/metrics`)
      .then(r => setMetrics(r.data))
      .catch(() => setMetrics(null))
      .finally(() => setLoading(false));
  }, [campaign]);

  if (!campaign) return null;
  const m = metrics || {};

  const cards = [
    { label: "Sent",         val: m.totalSent || 0,         rate: null,                              color: "#2563EB" },
    { label: "Opened",       val: m.totalOpened || 0,       rate: `${m.openRate || 0}% open rate`,   color: "#0891B2" },
    { label: "Clicked",      val: m.totalClicked || 0,      rate: `${m.clickRate || 0}% click rate`,  color: "#7C3AED" },
    { label: "Replied",      val: m.totalReplied || 0,      rate: `${m.replyRate || 0}% reply rate`,  color: "#059669" },
    { label: "Bounced",      val: m.totalBounced || 0,      rate: null,                              color: "#DC2626" },
    { label: "Unsubscribed", val: m.totalUnsubscribed || 0, rate: null,                              color: "#D97706" },
    { label: "Conversions",  val: m.totalConversions || 0,  rate: `${m.conversionRate || 0}% conv.`, color: "#16A34A" },
    { label: "Last Updated", val: m.lastUpdated ? new Date(m.lastUpdated).toLocaleDateString() : "—", rate: null, color: "#64748B" },
  ];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box modal-box-wide">
        <div className="modal-hdr">
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">📊</div>
            <div>
              <div className="modal-hdr-title">Campaign Metrics — {campaign.campaign_name}</div>
              <div className="modal-hdr-sub">Engagement & conversion performance</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>
        <div className="modal-body">
          {loading ? (
            <div className="empty-state"><div className="empty-icon">⏳</div>Loading metrics…</div>
          ) : (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 18 }}>
                {cards.map((c, i) => (
                  <div key={i} className="metric-card">
                    <div className="metric-val" style={{ color: c.color }}>{c.val}</div>
                    <div className="metric-lbl">{c.label}</div>
                    {c.rate && <div className="metric-rate">{c.rate}</div>}
                  </div>
                ))}
              </div>
              <div className="info-box">
                {Ico.info}
                <span>Metrics update in real-time as engagement events are recorded. Use the API endpoint <strong>POST /Campaign/{campaign.id}/metrics/event?event=OPEN</strong> to record events.</span>
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Sequence Assignment Modal ─────────────────────────────────────────────────
function SequenceModal({ campaign, onClose, onAssigned }) {
  const [sequences, setSequences] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [assigning, setAssigning] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.get("/EmailSequence")
      .then(r => setSequences(r.data || []))
      .catch(() => setSequences([]))
      .finally(() => setLoading(false));
  }, []);

  const assign = async (seq) => {
    setAssigning(seq.id);
    try {
      await api.put(`/EmailSequence/${seq.id}`, { campaign_id: String(campaign.id) });
      onAssigned && onAssigned();
    } catch (e) {
      // silent
    }
    setAssigning(null);
  };

  const linked = (seq) => String(seq.campaign_id) === String(campaign?.id);

  if (!campaign) return null;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box modal-box-wide">
        <div className="modal-hdr">
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">📧</div>
            <div>
              <div className="modal-hdr-title">Assign Email Sequences — {campaign.campaign_name}</div>
              <div className="modal-hdr-sub">Link automation sequences to this campaign</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>
        <div className="modal-body">
          {loading ? (
            <div className="empty-state"><div className="empty-icon">⏳</div>Loading sequences…</div>
          ) : sequences.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📭</div>No email sequences found. Create sequences in Email Sequences module first.</div>
          ) : (
            <div className="seq-list">
              {sequences.map(seq => (
                <div key={seq.id} className="seq-item">
                  <div>
                    <div className="seq-name">{seq.sequence_name}</div>
                    <div className="seq-meta">
                      {seq.from_email && <span>From: {seq.from_email}</span>}
                      {seq.trigger_type && <span style={{ marginLeft: 10 }}>Trigger: {seq.trigger_type}</span>}
                      {seq.status && <span style={{ marginLeft: 10 }}>Status: {seq.status}</span>}
                    </div>
                  </div>
                  <button
                    className={`seq-assign-btn ${linked(seq) ? "assigned" : ""}`}
                    disabled={linked(seq) || assigning === seq.id}
                    onClick={() => !linked(seq) && assign(seq)}
                  >
                    {linked(seq) ? "✓ Assigned" : assigning === seq.id ? "Assigning…" : "Assign"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Campaign Form Modal ────────────────────────────────────────────────────────
function CampaignModal({ open, edit, form, setForm, onClose, onSave, saving,
  CAMPAIGN_TYPES, CAMPAIGN_STATUSES, CAMPAIGN_TRIGGERS, CAMPAIGN_CHANNELS }) {

  const [tab, setTab] = useState("info");
  useEffect(() => { if (open) setTab("info"); }, [open]);

  if (!open) return null;
  const GOALS = ["Win-back", "Acquisition", "Retention", "Upsell", "Awareness", "Other"];
  const TIERS  = ["Bronze", "Silver", "Gold", "Platinum", "All"];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box modal-box-wide">
        <div className="modal-hdr">
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">📣</div>
            <div>
              <div className="modal-hdr-title">{edit ? "Edit Campaign" : "Create New Campaign"}</div>
              <div className="modal-hdr-sub">{edit ? "Update campaign details" : "Set up a new marketing campaign"}</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>

        {/* Tab Bar */}
        <div style={{ padding: "0 24px", background: "#fff", borderBottom: "1px solid #E2E8F0" }}>
          <div className="tab-bar" style={{ borderBottom: "none", marginBottom: 0 }}>
            {[["info","📋 Campaign Info"],["targets","🎯 Targets & Finance"],["b2c","⚙️ B2C Settings"]].map(([k,l]) => (
              <button key={k} className={`tab-btn ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
        </div>

        <div className="modal-body">
          {/* ── Tab: Campaign Info ── */}
          {tab === "info" && (
            <>
              <div className="sec-block">
                <div className="sec-divider">Campaign Info <span /></div>
                <div className="form-grid-2">
                  <FG label="Campaign Name" req><FInput form={form} set={setForm} name="campaign_name" placeholder="Campaign Name" /></FG>
                  <FG label="Type" req><FSelect form={form} set={setForm} name="type" opts={CAMPAIGN_TYPES} placeholder="Select type" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Status" req>
                    <select className="form-select" value={form.status || ""} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                      <option value="">Select status</option>
                      <option value="Planned">Planned</option>
                      <option value="Active">Active</option>
                      <option value="Paused">Paused</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </FG>
                  <FG label="Campaign Owner" req><FInput form={form} set={setForm} name="campaign_owner" placeholder="Campaign Owner" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Start Date" req><FInput form={form} set={setForm} name="start_date" type="date" /></FG>
                  <FG label="End Date" req><FInput form={form} set={setForm} name="end_date" type="date" /></FG>
                </div>
                <div className="form-grid-1">
                  <FG label="Campaign Goal"><FSelect form={form} set={setForm} name="campaign_goal" opts={GOALS} placeholder="Select goal" /></FG>
                </div>
              </div>
            </>
          )}

          {/* ── Tab: Targets & Finance ── */}
          {tab === "targets" && (
            <>
              <div className="sec-block">
                <div className="sec-divider">Targets <span /></div>
                <div className="form-grid-2">
                  <FG label="Numbers Sent"><FInput form={form} set={setForm} name="numbers_sent" placeholder="Numbers Sent" /></FG>
                  <FG label="Expected Response"><FInput form={form} set={setForm} name="expected_response" placeholder="Expected Response" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Response Rate (%)"><FInput form={form} set={setForm} name="response_rate" placeholder="0.0" type="number" /></FG>
                  <FG label="Redemption Rate (%)"><FInput form={form} set={setForm} name="redemption_rate" placeholder="0.0" type="number" /></FG>
                </div>
              </div>
              <div className="sec-block">
                <div className="sec-divider">Financials <span /></div>
                <div className="form-grid-2">
                  <FG label="Budget (₹)"><FInput form={form} set={setForm} name="budget" placeholder="Budget (₹)" /></FG>
                  <FG label="Actual Cost (₹)"><FInput form={form} set={setForm} name="actual_cost" placeholder="Actual Cost (₹)" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Expected Revenue (₹)"><FInput form={form} set={setForm} name="expected_revenue" placeholder="Expected Revenue (₹)" /></FG>
                  <FG label="Exchange Rate"><FInput form={form} set={setForm} name="exchange_rate" placeholder="Exchange Rate" /></FG>
                </div>
              </div>
            </>
          )}

          {/* ── Tab: B2C Settings ── */}
          {tab === "b2c" && (
            <>
              <div className="sec-block">
                <div className="sec-divider">B2C Campaign Settings <span /></div>
                <div className="form-grid-2">
                  <FG label="Trigger Type"><FSelect form={form} set={setForm} name="trigger_type" opts={CAMPAIGN_TRIGGERS} placeholder="Select trigger" /></FG>
                  <FG label="Channel"><FSelect form={form} set={setForm} name="channel" opts={CAMPAIGN_CHANNELS} placeholder="Select channel" /></FG>
                </div>
                <div className="form-grid-1">
                  <FG label="Segment Definition"><FInput form={form} set={setForm} name="segment_definition" placeholder="e.g. loyalty_tier=Gold AND no_purchase_30d=true" /></FG>
                </div>
                <div className="form-grid-2">
                  <FG label="Loyalty Tier Target"><FSelect form={form} set={setForm} name="loyalty_tier_target" opts={TIERS} placeholder="Select tier" /></FG>
                  <FG label="Linked Offer ID"><FInput form={form} set={setForm} name="offer_id" placeholder="OFF-XXXX" /></FG>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary btn-blue" onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : (edit ? "Update Campaign" : "Create Campaign")}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function Campaign() {
  const CAMPAIGN_TYPES    = getDropdownValues("CAMPAIGN_TYPE");
  const CAMPAIGN_STATUSES = getDropdownValues("CAMPAIGN_STATUS");
  const CAMPAIGN_TRIGGERS = getDropdownValues("TRIGGER_TYPE");
  const CAMPAIGN_CHANNELS = getDropdownValues("CHANNEL");

  const [campaigns, setCampaigns] = useState([]);
  const [form,      setForm]      = useState(empty);
  const [open,      setOpen]      = useState(false);
  const [edit,      setEdit]      = useState(false);
  const [search,    setSearch]    = useState("");
  const [delState,  setDelState]  = useState({ open: false, id: null, name: "" });
  const [metricsFor,setMetricsFor]= useState(null);
  const [seqFor,    setSeqFor]    = useState(null);
  const { toast, notify, clearToast } = useToast();
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  const [saving,    setSaving]    = useState(false);

  const load = useCallback(async () => {
    try { const r = await api.get("/Campaign"); setCampaigns(r.data || []); }
    catch { setCampaigns([]); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!form.campaign_name?.trim()) { notify("Campaign name is required", "error"); return; }
    if (!form.type?.trim())          { notify("Campaign type is required", "error"); return; }
    if (!form.status?.trim())        { notify("Status is required", "error"); return; }
    if (!form.campaign_owner?.trim()){ notify("Campaign owner is required", "error"); return; }
    if (!form.start_date?.trim())    { notify("Start date is required", "error"); return; }
    if (!form.end_date?.trim())      { notify("End date is required", "error"); return; }
    if (new Date(form.end_date) < new Date(form.start_date)) { notify("End date cannot be before start date", "error"); return; }

    const numFields = [
      { key: "numbers_sent", label: "Numbers sent" }, { key: "expected_response", label: "Expected response" },
      { key: "expected_revenue", label: "Expected revenue" }, { key: "budget", label: "Budget" },
      { key: "actual_cost", label: "Actual cost" }, { key: "exchange_rate", label: "Exchange rate" },
      { key: "response_rate", label: "Response rate" }, { key: "redemption_rate", label: "Redemption rate" },
    ];
    for (const { key, label } of numFields) {
      if (form[key] !== "" && form[key] != null && isNaN(Number(form[key]))) {
        notify(`${label} must be a number`, "error"); return;
      }
    }
    setSaving(true);
    try {
      edit ? await api.put(`/Campaign/${form.id}`, form) : await api.post("/Campaign", form);
      notify(edit ? "Campaign updated" : "Campaign created");
      setOpen(false); load();
    } catch { notify("Error saving campaign", "error"); }
    finally { setSaving(false); }
  };

  const togglePause = async (c) => {
    const newStatus = c.status === "Paused" ? "Active" : "Paused";
    try {
      await api.put(`/Campaign/${c.id}`, { ...c, status: newStatus });
      notify(newStatus === "Paused" ? "Campaign paused" : "Campaign resumed", "warning");
      load();
    } catch { notify("Failed to update status", "error"); }
  };

  const doDel = async () => {
    try { await api.delete(`/Campaign/${delState.id}`); notify("Campaign deleted", "warning"); load(); }
    catch { notify("Delete failed", "error"); }
    finally { setDelState({ open: false, id: null, name: "" }); }
  };

  const filtered = campaigns.filter(c =>
    (c.campaign_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.campaign_owner || "").toLowerCase().includes(search.toLowerCase())
  );

  const kpi = [
    { label: "Total Campaigns", value: campaigns.length,                                       cls: "kpi-blue",   icon: "📣" },
    { label: "Active",          value: campaigns.filter(c => c.status === "Active").length,    cls: "kpi-green",  icon: "✅" },
    { label: "Paused",          value: campaigns.filter(c => c.status === "Paused").length,    cls: "kpi-orange", icon: "⏸️" },
    { label: "Planned",         value: campaigns.filter(c => c.status === "Planned").length,   cls: "kpi-cyan",   icon: "🗓️" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="cp-app">

        {/* Header */}
        <div className="cp-header">
          <div className="hdr-left">
            <div className="hdr-icon">{Ico.campaign}</div>
            <div>
              <div className="hdr-title">Campaigns</div>
              <div className="hdr-sub">Plan, execute and measure marketing campaigns</div>
            </div>
          </div>
          <button className="btn-primary btn-blue"
            style={{ background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.30)", backdropFilter: "blur(4px)" }}
            onClick={() => { setForm(empty); setEdit(false); setOpen(true); }}>
            {Ico.plus} New Campaign
          </button>
        </div>

        {/* KPI Cards */}
        <div className="kpi-row">
          {kpi.map((k, i) => (
            <div key={i} className={`kpi-card ${k.cls}`}>
              <div>
                <div className="kpi-label">{k.label}</div>
                <div className="kpi-value">{k.value}</div>
              </div>
              <div className="kpi-icon">{k.icon}</div>
            </div>
          ))}
        </div>

        {/* Main Table Card */}
        <div className="main-card">
          <div className="toolbar">
            <div className="search-wrap">
              <span className="search-icon">{Ico.search}</span>
              <input className="search-input" placeholder="Search campaigns…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <span className="tbl-count">{filtered.length} campaign{filtered.length !== 1 ? "s" : ""}</span>
          </div>

          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>{["Campaign","Type","Channel","Owner","Budget","Goal","Status","Dates","Actions"].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9}><div className="empty-state"><div className="empty-icon">📣</div>No campaigns yet. Create your first campaign.</div></td></tr>
                ) : filtered.map(c => {
                  const sm = STATUS_MAP[c.status] || { c: "#6B7280", bg: "#F3F4F6" };
                  const isPaused = c.status === "Paused";
                  const isCompleted = c.status === "Completed";
                  return (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="cp-avatar" style={{ background: getAvc(c.campaign_name) }}>
                            {c.campaign_name?.charAt(0)?.toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600 }}>{c.campaign_name}</span>
                        </div>
                      </td>
                      <td>{c.type && <span className="badge" style={{ background: "#EFF6FF", color: "#2563EB" }}>{c.type}</span>}</td>
                      <td>{c.channel && <span className="badge" style={{ background: "#F5F3FF", color: "#7C3AED" }}>{c.channel}</span>}</td>
                      <td style={{ color: "#475569" }}>{c.campaign_owner || "—"}</td>
                      <td>
                        {c.budget
                          ? <span className="badge" style={{ background: "#D1FAE5", color: "#059669" }}>₹{Number(c.budget).toLocaleString()}</span>
                          : "—"}
                      </td>
                      <td style={{ color: "#475569", fontSize: 12 }}>{c.campaign_goal || "—"}</td>
                      <td>
                        <span className="badge" style={{ background: sm.bg, color: sm.c }}>{c.status || "—"}</span>
                      </td>
                      <td>
                        {c.start_date
                          ? <span className="mono">{new Date(c.start_date).toLocaleDateString()} → {c.end_date ? new Date(c.end_date).toLocaleDateString() : "—"}</span>
                          : "—"}
                      </td>
                      <td>
                        <div className="act-btns">

                          {/* Edit — Blue */}
                          <button className="act-btn edit" title="Edit"
                            onClick={() => { setForm(c); setEdit(true); setOpen(true); }}>
                            {Ico.edit}
                          </button>

                          {/* Pause / Resume — Amber / Green */}
                          {!isCompleted && (
                            <button
                              className={`act-btn ${isPaused ? "resume" : "pause"}`}
                              title={isPaused ? "Resume" : "Pause"}
                              onClick={() => togglePause(c)}
                            >
                              {isPaused ? Ico.play : Ico.pause}
                            </button>
                          )}

                          {/* Metrics — Purple */}
                          <button className="act-btn metrics" title="View Metrics"
                            onClick={() => setMetricsFor(c)}>
                            {Ico.chart}
                          </button>

                          {/* Sequences — Cyan */}
                          <button className="act-btn seq" title="Assign Sequences"
                            onClick={() => setSeqFor(c)}>
                            {Ico.seq}
                          </button>

                          {/* Delete — Red */}
                          <button className="act-btn del" title="Delete"
                            onClick={() => setDelState({ open: true, id: c.id, name: c.campaign_name || "" })}>
                            {Ico.trash}
                          </button>

                          {/* Who Record */}
                          <AuditWhoButton iconSize={14} style={{ width: 26, height: 26 }} onClick={() => setWhoModalRecord(c)} />

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modals */}
        <CampaignModal
          open={open} edit={edit} form={form} setForm={setForm}
          onClose={() => setOpen(false)} onSave={save} saving={saving}
          CAMPAIGN_TYPES={CAMPAIGN_TYPES} CAMPAIGN_STATUSES={CAMPAIGN_STATUSES}
          CAMPAIGN_TRIGGERS={CAMPAIGN_TRIGGERS} CAMPAIGN_CHANNELS={CAMPAIGN_CHANNELS}
        />
        <MetricsModal campaign={metricsFor} onClose={() => setMetricsFor(null)} />
        <SequenceModal
          campaign={seqFor} onClose={() => setSeqFor(null)}
          onAssigned={() => { notify("Sequence assigned to campaign"); load(); }}
        />
        <ConfirmDelete
          open={delState.open} name={delState.name}
          onCancel={() => setDelState({ open: false, id: null, name: "" })}
          onConfirm={doDel}
        />

        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}
        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
      </div>
    </>
  );
}