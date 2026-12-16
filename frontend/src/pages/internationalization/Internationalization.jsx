import React, { useState, useEffect, useCallback } from "react";
import api from "../../api/api";

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ic = {
  globe:   <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  clock:   <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  refresh: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
  plus:    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:   <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  x:       <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  spin:    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>,
  api:     <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 8h2l1 3 1-6 1 6 1-3h2"/></svg>,
  history: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3v5h5"/><path d="M3 8c1.7-4.3 6-7 11-7a12 12 0 1 1 0 24C9 25 4 20 3 13"/><polyline points="12 7 12 12 16 14"/></svg>,
  play:    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  check:   <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  star:    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  alert:   <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .i18n-app { padding: 28px; width: 100%; font-family: 'DM Sans', sans-serif; color: #0F172A; }

  .i18n-banner {
    background: linear-gradient(135deg, #0F2D6B 0%, #1652CC 45%, #1B72F0 75%, #1140A6 100%);
    border-radius: 18px; padding: 28px 32px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden; margin-bottom: 24px;
    box-shadow: 0 10px 36px rgba(17,64,166,0.32);
  }
  .i18n-banner::before { content:''; position:absolute; top:-70px; right:-70px; width:240px; height:240px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .i18n-banner::after  { content:''; position:absolute; bottom:-50px; right:160px; width:160px; height:160px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .banner-left { display:flex; align-items:center; gap:18px; }
  .banner-icon { width:56px; height:56px; background:rgba(255,255,255,0.14); border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:26px; border:1px solid rgba(255,255,255,0.22); }
  .banner-title { font-size:23px; font-weight:800; color:#fff; letter-spacing:-0.4px; }
  .banner-sub { font-size:13px; color:rgba(255,255,255,0.68); margin-top:3px; }
  .banner-chips { display:flex; gap:8px; position:relative; z-index:1; }
  .banner-chip { background:rgba(255,255,255,0.14); border:1px solid rgba(255,255,255,0.22); color:#fff; font-size:11px; font-weight:700; padding:5px 12px; border-radius:20px; display:flex; align-items:center; gap:5px; }

  .kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:24px; }
  .kpi { border-radius:14px; padding:20px 22px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; }
  .kpi.blue  { background:linear-gradient(135deg,#1652CC,#1B72F0); box-shadow:0 4px 20px rgba(22,82,204,0.28); }
  .kpi.teal  { background:linear-gradient(135deg,#0D9488,#14B8A6); box-shadow:0 4px 20px rgba(13,148,136,0.28); }
  .kpi.amber { background:linear-gradient(135deg,#D97706,#F59E0B); box-shadow:0 4px 20px rgba(217,119,6,0.28); }
  .kpi.violet{ background:linear-gradient(135deg,#7C3AED,#8B5CF6); box-shadow:0 4px 20px rgba(124,58,237,0.28); }
  .kpi::after{ content:''; position:absolute; right:-20px; bottom:-20px; width:90px; height:90px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-label { font-size:10px; font-weight:700; color:rgba(255,255,255,0.70); text-transform:uppercase; letter-spacing:0.07em; }
  .kpi-value { font-size:32px; font-weight:800; color:#fff; line-height:1; margin:6px 0 4px; }
  .kpi-sub { font-size:11px; color:rgba(255,255,255,0.58); }
  .kpi-icon { width:44px; height:44px; background:rgba(255,255,255,0.16); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:20px; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }

  .card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }

  .tab-bar { display:flex; border-bottom:1px solid #E8EDF5; padding:0 4px; background:#FAFBFD; overflow-x:auto; }
  .tab-btn { padding:14px 20px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#64748B; background:none; border:none; border-bottom:2px solid transparent; cursor:pointer; white-space:nowrap; display:flex; align-items:center; gap:7px; transition:all 0.15s; margin-bottom:-1px; }
  .tab-btn:hover { color:#1652CC; }
  .tab-btn.active { color:#1652CC; border-bottom-color:#1652CC; }
  .tab-badge { background:#EEF2FF; color:#1652CC; font-size:10px; font-weight:700; padding:2px 6px; border-radius:20px; }
  .tab-btn.active .tab-badge { background:#1652CC; color:#fff; }

  .sec-hdr { display:flex; justify-content:space-between; align-items:center; padding:16px 20px; border-bottom:1px solid #F1F5F9; }
  .sec-title { font-size:14px; font-weight:700; color:#0F172A; }

  .btn-primary { background:#1652CC; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { background:#1140A6; transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:7px 14px; border-radius:8px; border:1px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  .btn-green { background:#059669; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-green:hover { background:#047857; transform:translateY(-1px); }
  .btn-green:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .btn-icon { background:none; border:1px solid #E2E8F0; color:#64748B; border-radius:8px; padding:6px 8px; cursor:pointer; display:flex; align-items:center; transition:all 0.15s; }
  .btn-icon:hover { background:#F1F5F9; color:#0F172A; }
  .btn-icon-sm { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:4px; border-radius:6px; transition:background 0.12s; }
  .btn-icon-sm:hover { background:#F1F5F9; }

  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 16px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 16px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FAFBFF; }
  .mono { font-family:'DM Mono',monospace; font-size:12px; }

  .badge { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .badge-blue   { background:#EEF2FF; color:#1652CC; border:1px solid #C7D2FE; }
  .badge-green  { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .badge-amber  { background:#FFFBEB; color:#D97706; border:1px solid #FDE68A; }
  .badge-red    { background:#FEF2F2; color:#DC2626; border:1px solid #FECACA; }
  .badge-slate  { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .badge-violet { background:#F5F3FF; color:#7C3AED; border:1px solid #DDD6FE; }
  .badge-teal   { background:#F0FDFA; color:#0D9488; border:1px solid #99F6E4; }

  .empty-state { text-align:center; padding:48px 20px; color:#94A3B8; font-size:13px; }
  .loading-state { display:flex; align-items:center; justify-content:center; gap:8px; padding:48px 20px; color:#94A3B8; font-size:13px; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .spin { animation:spin 0.8s linear infinite; display:inline-flex; }

  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .form-input, .form-select { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:10px 13px; width:100%; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .form-input:focus, .form-select:focus { border-color:#1652CC; box-shadow:0 0 0 3px rgba(22,82,204,0.10); }
  .form-input:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:14px; }
  .toggle-row { display:flex; gap:24px; margin-top:4px; }
  .toggle-item { display:flex; align-items:center; gap:8px; font-size:13px; color:#334155; cursor:pointer; }
  .toggle-input { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:20px; position:relative; cursor:pointer; transition:background 0.2s; outline:none; }
  .toggle-input:checked { background:#1652CC; }
  .toggle-input::after { content:''; position:absolute; top:3px; left:3px; width:14px; height:14px; background:#fff; border-radius:50%; transition:transform 0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.2); }
  .toggle-input:checked::after { transform:translateX(16px); }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }

  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.45); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:560px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; max-height:90vh; overflow-y:auto; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-header { padding:20px 24px 16px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; }
  .modal-header-left { display:flex; align-items:center; gap:12px; }
  .modal-icon { width:40px; height:40px; background:linear-gradient(135deg,#1652CC,#1B72F0); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; color:#fff; }
  .modal-title { font-size:15px; font-weight:700; color:#0F172A; }
  .modal-sub { font-size:12px; color:#64748B; margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:#94A3B8; display:flex; padding:4px; border-radius:6px; transition:all 0.12s; }
  .modal-close:hover { background:#F1F5F9; color:#0F172A; }
  .modal-body { padding:20px 24px; }
  .modal-footer { padding:14px 24px; border-top:1px solid #F1F5F9; display:flex; justify-content:flex-end; gap:10px; background:#FAFBFC; }
  .sec-divider { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; display:flex; align-items:center; gap:8px; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#F1F5F9; }

  .toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.14); animation:toastIn 0.22s ease; }
  @keyframes toastIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .toast.success { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; }
  .toast.error   { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }
  .toast.info    { background:#EFF6FF; color:#1E40AF; border:1px solid #BFDBFE; }

  .actions-cell { display:flex; gap:4px; }

  /* Scheduler Cards */
  .provider-cards { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; padding:20px; }
  .provider-card { border:1.5px solid #E2E8F0; border-radius:12px; padding:18px; position:relative; transition:all 0.18s; }
  .provider-card:hover { border-color:#93C5FD; box-shadow:0 4px 16px rgba(22,82,204,0.10); }
  .provider-card.active-card { border-color:#1652CC; background:#F8FBFF; }
  .provider-name { font-size:14px; font-weight:700; color:#0F172A; margin-bottom:4px; }
  .provider-url { font-size:11px; color:#94A3B8; font-family:'DM Mono',monospace; margin-bottom:12px; word-break:break-all; }
  .provider-priority { position:absolute; top:14px; right:14px; }
  .status-row { display:flex; align-items:center; gap:8px; margin-top:10px; }
  .status-dot { width:7px; height:7px; border-radius:50%; }
  .status-dot.success { background:#10B981; box-shadow:0 0 0 2px rgba(16,185,129,0.3); }
  .status-dot.failed  { background:#EF4444; box-shadow:0 0 0 2px rgba(239,68,68,0.3); }
  .status-dot.pending { background:#F59E0B; box-shadow:0 0 0 2px rgba(245,158,11,0.3); }
  .status-text { font-size:11px; color:#64748B; }
  .provider-actions { display:flex; gap:6px; margin-top:12px; }

  /* Trigger Result */
  .trigger-result { margin:16px 20px; padding:14px 18px; border-radius:10px; font-size:13px; display:flex; align-items:flex-start; gap:10px; }
  .trigger-result.success { background:#ECFDF5; border:1px solid #A7F3D0; color:#065F46; }
  .trigger-result.error   { background:#FEF2F2; border:1px solid #FECACA; color:#991B1B; }

  /* Timezone Preview */
  .tz-preview { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; padding:20px; }
  .tz-card { border:1px solid #E2E8F0; border-radius:12px; padding:16px; background:#FAFBFC; }
  .tz-country { font-size:12px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.07em; margin-bottom:4px; }
  .tz-time { font-size:22px; font-weight:800; color:#0F172A; font-family:'DM Mono',monospace; }
  .tz-date { font-size:11px; color:#94A3B8; margin-top:3px; }
  .tz-zone { font-size:10px; color:#1652CC; font-weight:600; margin-top:6px; background:#EEF2FF; padding:2px 8px; border-radius:10px; display:inline-block; }

  /* History chart */
  .history-info { padding:16px 20px 0; display:flex; gap:12px; flex-wrap:wrap; }
  .hist-filter { display:flex; align-items:center; gap:8px; }
  .history-chart-wrap { padding:20px; }
  .chart-bars { display:flex; align-items:flex-end; gap:4px; height:120px; }
  .chart-bar-wrap { display:flex; flex-direction:column; align-items:center; gap:4px; flex:1; }
  .chart-bar { background:linear-gradient(180deg,#1B72F0,#1140A6); border-radius:4px 4px 0 0; width:100%; min-height:4px; transition:height 0.4s ease; }
  .chart-bar-label { font-size:9px; color:#94A3B8; white-space:nowrap; }
  .chart-bar-val { font-size:9px; color:#1652CC; font-weight:700; font-family:'DM Mono',monospace; }

  .info-alert { margin:12px 20px; padding:10px 14px; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; font-size:12px; color:#1E40AF; display:flex; align-items:flex-start; gap:8px; }

  @media (max-width:900px) { .kpi-grid{grid-template-columns:1fr 1fr} .provider-cards{grid-template-columns:1fr} .tz-preview{grid-template-columns:1fr} }
  @media (max-width:600px) { .kpi-grid{grid-template-columns:1fr} .form-grid-2,.form-grid-3{grid-template-columns:1fr} }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Badge({ children, color = "slate" }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}
function Loading() {
  return <div className="loading-state"><span className="spin">{Ic.spin}</span> Loading...</div>;
}
function Toast({ msg, severity, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3200); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast ${severity}`}>{msg}</div>;
}

// ─── Custom Confirm Dialog ────────────────────────────────────────────────────
function ConfirmDialog({ open, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" style={{ zIndex: 1100 }}>
      <div className="modal-box" style={{ maxWidth: 400 }}>
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-icon" style={{ background: "linear-gradient(135deg,#DC2626,#EF4444)" }}>🗑️</div>
            <div>
              <div className="modal-title">Confirm Delete</div>
              <div className="modal-sub">This action cannot be undone</div>
            </div>
          </div>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 14, color: "#334155", lineHeight: 1.6 }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ background: "#DC2626" }} onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

function useConfirm() {
  const [state, setState] = useState({ open: false, message: "", resolve: null });
  const confirm = (message) => new Promise((resolve) => {
    setState({ open: true, message, resolve });
  });
  const handleConfirm = () => { state.resolve(true); setState({ open: false, message: "", resolve: null }); };
  const handleCancel  = () => { state.resolve(false); setState({ open: false, message: "", resolve: null }); };
  const dialog = (
    <ConfirmDialog open={state.open} message={state.message} onConfirm={handleConfirm} onCancel={handleCancel} />
  );
  return { confirm, dialog };
}
function useNotify() {
  const [toast, setToast] = useState(null);
  const notify = (msg, severity = "success") => setToast({ msg, severity });
  const close = () => setToast(null);
  return { toast, notify, close };
}
function useModal(def) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(def);
  const openAdd  = ()    => { setEditing(null); setForm(def); setOpen(true); };
  const openEdit = (row) => { setEditing(row);  setForm({ ...row }); setOpen(true); };
  const close    = ()    => setOpen(false);
  const set      = (k,v) => setForm(f => ({ ...f, [k]: v }));
  return { open, editing, form, openAdd, openEdit, close, set };
}

// ─── Timezone Live Preview ────────────────────────────────────────────────────
const TZ_DEMOS = [
  { country: "India",   tz: "Asia/Kolkata",    flag: "🇮🇳", dateFmt: "dd-MM-yyyy", timeFmt: "12h" },
  { country: "USA",     tz: "America/New_York", flag: "🇺🇸", dateFmt: "MM/dd/yyyy", timeFmt: "12h" },
  { country: "France",  tz: "Europe/Paris",     flag: "🇫🇷", dateFmt: "dd/MM/yyyy", timeFmt: "24h" },
  { country: "Japan",   tz: "Asia/Tokyo",       flag: "🇯🇵", dateFmt: "yyyy/MM/dd", timeFmt: "24h" },
  { country: "UAE",     tz: "Asia/Dubai",       flag: "🇦🇪", dateFmt: "dd-MM-yyyy", timeFmt: "12h" },
  { country: "Brazil",  tz: "America/Sao_Paulo",flag: "🇧🇷", dateFmt: "dd/MM/yyyy", timeFmt: "24h" },
];

function formatInTz(tz, fmt12) {
  try {
    const opts = { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: fmt12 };
    return new Intl.DateTimeFormat("en-US", opts).format(new Date());
  } catch { return "--:--:--"; }
}
function formatDateInTz(tz, dateFmt) {
  try {
    const d = new Date();
    const opts = { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" };
    const parts = new Intl.DateTimeFormat("en-US", opts).formatToParts(d);
    const p = {};
    parts.forEach(x => { p[x.type] = x.value; });
    return dateFmt
      .replace("dd", p.day)
      .replace("MM", p.month)
      .replace("yyyy", p.year)
      .replace("MM/dd/yyyy", `${p.month}/${p.day}/${p.year}`);
  } catch { return "---"; }
}

function TimezonePreview() {
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  return (
    <div className="tz-preview">
      {TZ_DEMOS.map(tz => (
        <div className="tz-card" key={tz.tz}>
          <div className="tz-country">{tz.flag} {tz.country}</div>
          <div className="tz-time">{formatInTz(tz.tz, tz.timeFmt === "12h")}</div>
          <div className="tz-date">{formatDateInTz(tz.tz, tz.dateFmt)}</div>
          <span className="tz-zone">{tz.tz}</span>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB 1 — Locale & Language Management
// ─────────────────────────────────────────────────────────────────────────────
const LOCALES_DEFAULT = {
  localeCode: "", languageName: "", nativeName: "", currencyCode: "",
  timezone: "", dateFormat: "dd-MM-yyyy", timeFormat: "HH:mm:ss",
  decimalSeparator: ".", thousandsSeparator: ",", isRtl: false, isDefault: false, isActive: true,
};

function LocaleTab({ onCount }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast, notify, close } = useNotify();
  const modal = useModal(LOCALES_DEFAULT);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const load = useCallback(() => {
    setLoading(true);
    api.get("/api/i18n/locales")
      .then(r => { const d = r.data || []; setList(d); onCount?.(d.length); })
      .catch(() => notify("Failed to load locales", "error"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!modal.form.localeCode || !modal.form.languageName) {
      return notify("Locale code and name are required", "error");
    }
    setSaving(true);
    try {
      if (modal.editing) {
        await api.put(`/api/i18n/locales/${modal.editing.id}`, modal.form);
        notify("Locale updated");
      } else {
        await api.post("/api/i18n/locales", modal.form);
        notify("Locale created");
      }
      modal.close(); load(); window.dispatchEvent(new CustomEvent("localesUpdated"));
    } catch (e) {
      notify(e?.response?.data?.error || "Save failed", "error");
    } finally { setSaving(false); }
  };

  const del = async (id) => {
    const ok = await confirm("Are you sure you want to delete this locale? This action cannot be undone.");
    if (!ok) return;
    try { await api.delete(`/api/i18n/locales/${id}`); notify("Locale deleted"); load(); window.dispatchEvent(new CustomEvent("localesUpdated")); }
    catch { notify("Delete failed", "error"); }
  };

  const rtlColor = (v) => v ? "violet" : "slate";

  return (
    <div>
      <div className="sec-hdr">
        <span className="sec-title">Language & Locale Configuration</span>
        <button className="btn-primary" onClick={modal.openAdd}>{Ic.plus} Add Locale</button>
      </div>

      {loading ? <Loading /> : (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>{["Locale","Language","Native Name","Timezone","Date Format","Currency","RTL","Default","Status","Actions"].map(h=><th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {list.map(row => (
                <tr key={row.id}>
                  <td><span className="mono" style={{fontWeight:700}}>{row.localeCode}</span></td>
                  <td>{row.languageName}</td>
                  <td style={{direction: row.isRtl ? "rtl" : "ltr"}}>{row.nativeName || "—"}</td>
                  <td><span className="mono" style={{fontSize:11}}>{row.timezone || "—"}</span></td>
                  <td><span className="mono">{row.dateFormat || "—"}</span></td>
                  <td>{row.currencyCode ? <Badge color="blue">{row.currencyCode}</Badge> : "—"}</td>
                  <td><Badge color={rtlColor(row.isRtl)}>{row.isRtl ? "RTL" : "LTR"}</Badge></td>
                  <td>{row.isDefault ? <Badge color="amber">{Ic.star} Default</Badge> : <span style={{color:"#CBD5E1"}}>—</span>}</td>
                  <td><Badge color={row.isActive ? "green" : "slate"}>{row.isActive ? "Active" : "Off"}</Badge></td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-icon-sm" onClick={()=>modal.openEdit(row)} style={{color:"#1652CC"}}>{Ic.edit}</button>
                      <button className="btn-icon-sm" onClick={()=>del(row.id)} style={{color:"#DC2626"}}>{Ic.trash}</button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length===0 && <tr><td colSpan={10} className="empty-state"><div>🌍</div>No locales configured</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal.open && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&modal.close()}>
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon">🌍</div>
                <div>
                  <div className="modal-title">{modal.editing ? "Edit Locale" : "Add Locale"}</div>
                  <div className="modal-sub">Configure language & regional settings</div>
                </div>
              </div>
              <button className="modal-close" onClick={modal.close}>{Ic.x}</button>
            </div>
            <div className="modal-body">
              <div className="sec-divider">Identity</div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Locale Code *</label>
                  <input className="form-input" placeholder="e.g. en-US, hi-IN" value={modal.form.localeCode}
                    onChange={e=>modal.set("localeCode",e.target.value)} disabled={!!modal.editing} />
                </div>
                <div className="form-group">
                  <label className="form-label">Language Name *</label>
                  <input className="form-input" placeholder="e.g. English (US)" value={modal.form.languageName}
                    onChange={e=>modal.set("languageName",e.target.value)} />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Native Name</label>
                  <input className="form-input" placeholder="e.g. हिंदी, Français" value={modal.form.nativeName||""}
                    onChange={e=>modal.set("nativeName",e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Currency Code</label>
                  <input className="form-input" placeholder="e.g. USD, INR" value={modal.form.currencyCode||""}
                    onChange={e=>modal.set("currencyCode",e.target.value.toUpperCase().slice(0,3))} />
                </div>
              </div>
              <div className="sec-divider">Region & Format</div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Timezone</label>
                  <input className="form-input" placeholder="e.g. Asia/Kolkata" value={modal.form.timezone||""}
                    onChange={e=>modal.set("timezone",e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Date Format</label>
                  <select className="form-select" value={modal.form.dateFormat} onChange={e=>modal.set("dateFormat",e.target.value)}>
                    <option value="dd-MM-yyyy">dd-MM-yyyy (India/Europe)</option>
                    <option value="MM-dd-yyyy">MM-dd-yyyy (USA)</option>
                    <option value="yyyy-MM-dd">yyyy-MM-dd (ISO 8601)</option>
                    <option value="dd/MM/yyyy">dd/MM/yyyy</option>
                    <option value="MM/dd/yyyy">MM/dd/yyyy</option>
                    <option value="yyyy/MM/dd">yyyy/MM/dd (Japan)</option>
                  </select>
                </div>
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Time Format</label>
                  <select className="form-select" value={modal.form.timeFormat} onChange={e=>modal.set("timeFormat",e.target.value)}>
                    <option value="HH:mm:ss">24h (HH:mm:ss)</option>
                    <option value="hh:mm:ss a">12h (hh:mm:ss AM/PM)</option>
                    <option value="HH:mm">24h Short</option>
                    <option value="hh:mm a">12h Short</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Decimal Separator</label>
                  <select className="form-select" value={modal.form.decimalSeparator} onChange={e=>modal.set("decimalSeparator",e.target.value)}>
                    <option value=".">Dot (.)</option>
                    <option value=",">Comma (,)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Thousands Separator</label>
                  <select className="form-select" value={modal.form.thousandsSeparator} onChange={e=>modal.set("thousandsSeparator",e.target.value)}>
                    <option value=",">Comma (,)</option>
                    <option value=".">Dot (.)</option>
                    <option value=" ">Space</option>
                  </select>
                </div>
              </div>
              <div className="sec-divider">Flags</div>
              <div className="toggle-row">
                <label className="toggle-item">
                  <input type="checkbox" className="toggle-input" checked={!!modal.form.isRtl} onChange={e=>modal.set("isRtl",e.target.checked)} />
                  RTL Layout (Arabic, Hebrew, etc.)
                </label>
                <label className="toggle-item">
                  <input type="checkbox" className="toggle-input" checked={!!modal.form.isDefault} onChange={e=>modal.set("isDefault",e.target.checked)} />
                  Set as Default
                </label>
                <label className="toggle-item">
                  <input type="checkbox" className="toggle-input" checked={!!modal.form.isActive} onChange={e=>modal.set("isActive",e.target.checked)} />
                  Active
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={modal.close}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : (modal.editing ? "Update Locale" : "Create Locale")}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={close} />}
      {confirmDialog}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB 2 — Timezone & Date Formatting
// ─────────────────────────────────────────────────────────────────────────────
function TimezoneTab() {
  return (
    <div>
      <div className="sec-hdr">
        <span className="sec-title">Live Timezone Preview</span>
        <Badge color="teal">Auto-updating every second</Badge>
      </div>
      <div className="info-alert">
        {Ic.alert}
        <span>All times auto-update in real-time. Country-specific date formats are shown according to locale rules. Configure locale records in the <strong>Locale & Language</strong> tab to apply these formats across the CRM.</span>
      </div>
      <TimezonePreview />

      {/* Format reference table */}
      <div style={{padding:"0 20px 20px"}}>
        <div className="sec-divider" style={{marginBottom:14}}>Format Reference</div>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>{["Region","Locale Code","Date Format","Time Format","Decimal","Thousands","RTL"].map(h=><th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[
                {region:"India",    lc:"hi-IN", df:"dd-MM-yyyy", tf:"hh:mm:ss a", dec:".",  th:",",  rtl:false},
                {region:"USA",      lc:"en-US", df:"MM/dd/yyyy", tf:"hh:mm:ss a", dec:".",  th:",",  rtl:false},
                {region:"France",   lc:"fr-FR", df:"dd/MM/yyyy", tf:"HH:mm:ss",   dec:",",  th:" ",  rtl:false},
                {region:"Germany",  lc:"de-DE", df:"dd.MM.yyyy", tf:"HH:mm:ss",   dec:",",  th:".",  rtl:false},
                {region:"Japan",    lc:"ja-JP", df:"yyyy/MM/dd", tf:"HH:mm:ss",   dec:".",  th:",",  rtl:false},
                {region:"Arabic",   lc:"ar-AE", df:"dd-MM-yyyy", tf:"hh:mm:ss a", dec:".",  th:",",  rtl:true},
              ].map(r=>(
                <tr key={r.lc}>
                  <td>{r.region}</td>
                  <td><span className="mono">{r.lc}</span></td>
                  <td><span className="mono">{r.df}</span></td>
                  <td><span className="mono">{r.tf}</span></td>
                  <td style={{textAlign:"center",fontWeight:700}}>{r.dec}</td>
                  <td style={{textAlign:"center",fontWeight:700}}>{r.th === " " ? "Space" : r.th}</td>
                  <td><Badge color={r.rtl?"violet":"slate"}>{r.rtl?"RTL":"LTR"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB 3 — Daily Exchange Rate Scheduler
// ─────────────────────────────────────────────────────────────────────────────
const SCHED_DEFAULT = {
  priority: 1, providerName: "ExchangeRate-API",
  apiUrl: "https://v6.exchangerate-api.com/v6", apiKey: "",
  cronExpression: "0 0 6 * * *", isActive: true,
};

function SchedulerTab({ onCount }) {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [triggerResult, setTriggerResult] = useState(null);
  const { toast, notify, close } = useNotify();
  const modal = useModal(SCHED_DEFAULT);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const load = useCallback(() => {
    setLoading(true);
    api.get("/api/i18n/scheduler")
      .then(r => { const d = r.data || []; setConfigs(d); onCount?.(d.length); })
      .catch(() => notify("Failed to load scheduler configs", "error"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      if (modal.editing) {
        await api.put(`/api/i18n/scheduler/${modal.editing.id}`, modal.form);
        notify("API provider updated");
      } else {
        await api.post("/api/i18n/scheduler", modal.form);
        notify("API provider added");
      }
      modal.close(); load();
    } catch { notify("Save failed", "error"); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    const ok = await confirm("Remove this API provider? It will be excluded from the fallback chain.");
    if (!ok) return;
    try { await api.delete(`/api/i18n/scheduler/${id}`); notify("Provider removed"); load(); }
    catch { notify("Delete failed", "error"); }
  };

  const trigger = async () => {
    setTriggering(true); setTriggerResult(null);
    try {
      const r = await api.post("/api/i18n/scheduler/trigger");
      setTriggerResult({ ok: r.data.status === "SUCCESS", msg: r.data.message, ts: r.data.timestamp });
      notify(r.data.status === "SUCCESS" ? "Rates fetched successfully" : "Fetch failed", r.data.status === "SUCCESS" ? "success" : "error");
      load();
    } catch (e) {
      setTriggerResult({ ok: false, msg: e?.response?.data?.message || "Trigger failed" });
      notify("Trigger failed", "error");
    } finally { setTriggering(false); }
  };

  const PROVIDERS = ["ExchangeRate-API","Fixer API","Open Exchange Rates","Custom"];
  const statusColor = { SUCCESS:"green", FAILED:"red", PENDING:"amber" };
  const priorityColor = { 1:"blue", 2:"teal", 3:"violet" };

  return (
    <div>
      <div className="sec-hdr">
        <span className="sec-title">API Provider Configuration &amp; Fallback Handling</span>
        <div style={{display:"flex",gap:10}}>
          <button className="btn-green" onClick={trigger} disabled={triggering}>
            {triggering ? <span className="spin">{Ic.spin}</span> : Ic.play}
            {triggering ? "Fetching..." : "Manual Fetch Now"}
          </button>
          <button className="btn-icon" onClick={load}>{Ic.refresh}</button>
          <button className="btn-primary" onClick={modal.openAdd}>{Ic.plus} Add Provider</button>
        </div>
      </div>

      {triggerResult && (
        <div className={`trigger-result ${triggerResult.ok ? "success" : "error"}`}>
          {triggerResult.ok ? Ic.check : Ic.alert}
          <div>
            <div style={{fontWeight:700}}>{triggerResult.ok ? "Fetch Successful" : "Fetch Failed"}</div>
            <div style={{fontSize:12,marginTop:2}}>{triggerResult.msg}</div>
            {triggerResult.ts && <div style={{fontSize:11,opacity:.7,marginTop:3}}>{triggerResult.ts}</div>}
          </div>
        </div>
      )}

      <div className="info-alert">
        {Ic.alert}
        <span>Providers are tried in <strong>priority order (1→2→3)</strong>. If the primary provider fails, the system automatically falls back to the next active provider. The daily scheduler runs at 6:00 AM by default (configurable via cron expression).</span>
      </div>

      {loading ? <Loading /> : (
        <div className="provider-cards">
          {configs.map(c => (
            <div key={c.id} className={`provider-card ${c.isActive ? "active-card" : ""}`}>
              <div className="provider-priority">
                <Badge color={priorityColor[c.priority] || "slate"}>Priority {c.priority}</Badge>
              </div>
              <div className="provider-name">{c.providerName}</div>
              <div className="provider-url">{c.apiUrl || "—"}</div>
              <div style={{fontSize:11,color:"#94A3B8"}}>Cron: <span className="mono">{c.cronExpression}</span></div>
              <div className="status-row">
                <div className={`status-dot ${(c.lastStatus||"pending").toLowerCase()}`} />
                <span className="status-text">
                  {c.lastStatus || "PENDING"}
                  {c.lastFetchedAt ? ` · ${new Date(c.lastFetchedAt).toLocaleString()}` : ""}
                </span>
              </div>
              {c.lastError && (
                <div style={{fontSize:11,color:"#DC2626",marginTop:6,wordBreak:"break-all"}}>{c.lastError}</div>
              )}
              <div style={{marginTop:10}}>
                <Badge color={c.isActive?"green":"slate"}>{c.isActive?"Active":"Inactive"}</Badge>
              </div>
              <div className="provider-actions">
                <button className="btn-outline" style={{fontSize:12,padding:"5px 12px"}} onClick={()=>modal.openEdit(c)}>{Ic.edit} Edit</button>
                <button className="btn-outline" style={{fontSize:12,padding:"5px 12px",color:"#DC2626",borderColor:"#FECACA"}} onClick={()=>del(c.id)}>{Ic.trash}</button>
              </div>
            </div>
          ))}
          {configs.length===0 && (
            <div style={{gridColumn:"1/-1",textAlign:"center",padding:"48px 20px",color:"#94A3B8",fontSize:13}}>
              <div style={{fontSize:36,marginBottom:10}}>⚡</div>
              No API providers configured. Add providers to enable automatic daily rate fetching.
            </div>
          )}
        </div>
      )}

      {modal.open && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&modal.close()}>
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon">⚡</div>
                <div>
                  <div className="modal-title">{modal.editing ? "Edit API Provider" : "Add API Provider"}</div>
                  <div className="modal-sub">Configure exchange rate data source</div>
                </div>
              </div>
              <button className="modal-close" onClick={modal.close}>{Ic.x}</button>
            </div>
            <div className="modal-body">
              <div className="sec-divider">Provider</div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Provider Name</label>
                  <select className="form-select" value={modal.form.providerName} onChange={e=>modal.set("providerName",e.target.value)}>
                    {PROVIDERS.map(p=><option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority (1 = Primary)</label>
                  <input className="form-input" type="number" min={1} max={10} value={modal.form.priority}
                    onChange={e=>modal.set("priority",parseInt(e.target.value)||1)} />
                </div>
              </div>
              <div className="sec-divider">API Details</div>
              <div className="form-group" style={{marginBottom:14}}>
                <label className="form-label">Base API URL</label>
                <input className="form-input" placeholder="https://v6.exchangerate-api.com/v6" value={modal.form.apiUrl||""}
                  onChange={e=>modal.set("apiUrl",e.target.value)} />
              </div>
              <div className="form-group" style={{marginBottom:14}}>
                <label className="form-label">API Key</label>
                <input className="form-input" type="password" placeholder="Your API key" value={modal.form.apiKey||""}
                  onChange={e=>modal.set("apiKey",e.target.value)} />
              </div>
              <div className="sec-divider">Schedule</div>
              <div className="form-group" style={{marginBottom:14}}>
                <label className="form-label">Cron Expression</label>
                <input className="form-input" placeholder="0 0 6 * * * (daily at 6 AM)" value={modal.form.cronExpression||""}
                  onChange={e=>modal.set("cronExpression",e.target.value)} />
                <span style={{fontSize:11,color:"#94A3B8",marginTop:4}}>Format: second minute hour day month weekday</span>
              </div>
              <div className="sec-divider">Status</div>
              <div className="toggle-row">
                <label className="toggle-item">
                  <input type="checkbox" className="toggle-input" checked={!!modal.form.isActive} onChange={e=>modal.set("isActive",e.target.checked)} />
                  Active (include in fallback chain)
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={modal.close}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : (modal.editing ? "Update Provider" : "Add Provider")}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={close} />}
      {confirmDialog}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB 4 — Historical Rate Tracking
// ─────────────────────────────────────────────────────────────────────────────
function HistoryTab() {
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [history, setHistory] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast, notify, close } = useNotify();

  useEffect(() => {
    api.get("/api/currency/master/active")
      .then(r => { const d = r.data || []; setCurrencies(d); })
      .catch(() => {});
  }, []);

  const load = () => {
    if (!from || !to) return;
    setLoading(true);
    api.get(`/api/currency/rates/history?from=${from}&to=${to}`)
      .then(r => setHistory(r.data || []))
      .catch(() => notify("Failed to load history", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [from, to]);

  // Build chart data (last 30 entries)
  const chartData = [...history].reverse().slice(-30);
  const maxRate = Math.max(...chartData.map(r => parseFloat(r.rate) || 0), 1);

  return (
    <div>
      <div className="sec-hdr">
        <span className="sec-title">Historical Exchange Rate Tracking</span>
        <button className="btn-icon" onClick={load}>{Ic.refresh}</button>
      </div>

      <div className="history-info">
        <div className="hist-filter">
          <label style={{fontSize:12,color:"#64748B",fontWeight:700}}>FROM</label>
          <select className="form-select" style={{width:160,padding:"7px 30px 7px 10px",fontSize:12}}
            value={from} onChange={e=>setFrom(e.target.value)}>
            {currencies.length > 0
              ? currencies.map(c=><option key={c.code} value={c.code}>{c.code} – {c.name}</option>)
              : <option value="USD">USD</option>}
          </select>
        </div>
        <span style={{color:"#94A3B8",fontSize:18,alignSelf:"center"}}>→</span>
        <div className="hist-filter">
          <label style={{fontSize:12,color:"#64748B",fontWeight:700}}>TO</label>
          <select className="form-select" style={{width:160,padding:"7px 30px 7px 10px",fontSize:12}}
            value={to} onChange={e=>setTo(e.target.value)}>
            {currencies.length > 0
              ? currencies.map(c=><option key={c.code} value={c.code}>{c.code} – {c.name}</option>)
              : <option value="INR">INR</option>}
          </select>
        </div>
        {history.length > 0 && (
          <Badge color="blue">{history.length} records found</Badge>
        )}
      </div>

      {/* Mini chart */}
      {chartData.length > 1 && (
        <div className="history-chart-wrap">
          <div style={{fontSize:11,fontWeight:700,color:"#64748B",textTransform:"uppercase",letterSpacing:".07em",marginBottom:12}}>
            Rate Trend — {from} → {to} (Last {chartData.length} records)
          </div>
          <div className="chart-bars">
            {chartData.map((r, i) => {
              const h = Math.max(8, (parseFloat(r.rate) / maxRate) * 100);
              return (
                <div className="chart-bar-wrap" key={i}>
                  <div className="chart-bar-val">{parseFloat(r.rate).toFixed(2)}</div>
                  <div className="chart-bar" style={{height:`${h}px`}} title={`${r.effectiveDate}: ${r.rate}`} />
                  <div className="chart-bar-label">{r.effectiveDate ? r.effectiveDate.slice(5) : ""}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loading ? <Loading /> : (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>{["From","To","Rate","Source","Effective Date","Status","Created At"].map(h=><th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {history.map(row=>(
                <tr key={row.id}>
                  <td><span className="mono" style={{fontWeight:700}}>{row.fromCurrency}</span></td>
                  <td><span className="mono" style={{fontWeight:700}}>{row.toCurrency}</span></td>
                  <td><span className="mono" style={{fontWeight:600}}>{parseFloat(row.rate).toFixed(6)}</span></td>
                  <td><Badge color={row.source==="API"?"violet":"teal"}>{row.source||"MANUAL"}</Badge></td>
                  <td>{row.effectiveDate||"—"}</td>
                  <td><Badge color={row.expiredAt?"slate":"green"}>{row.expiredAt?"Historical":"Active"}</Badge></td>
                  <td style={{fontSize:11,color:"#94A3B8"}}>{row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}</td>
                </tr>
              ))}
              {history.length===0 && (
                <tr><td colSpan={7} className="empty-state"><div>📊</div>No historical data for {from} → {to}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={close} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────
export default function Internationalization() {
  const [tab, setTab] = useState(0);
  const [counts, setCounts] = useState({ locales: 0, schedulers: 0 });
  const [kpi, setKpi] = useState({ locales: 0, active: 0, rtl: 0, providers: 0 });

  useEffect(() => {
    Promise.all([
      api.get("/api/i18n/locales").catch(()=>({ data: [] })),
      api.get("/api/i18n/scheduler").catch(()=>({ data: [] })),
    ]).then(([lRes, sRes]) => {
      const l = lRes.data || [];
      const s = sRes.data || [];
      setKpi({
        locales: l.length,
        active: l.filter(x=>x.isActive).length,
        rtl: l.filter(x=>x.isRtl).length,
        providers: s.length,
      });
      setCounts({ locales: l.length, schedulers: s.length });
    });
  }, []);

  const TABS = [
    { label: "Locale & Language",  icon: Ic.globe,   count: counts.locales    },
    { label: "Timezone & Format",  icon: Ic.clock,   count: null              },
    { label: "Rate Scheduler",     icon: Ic.api,     count: counts.schedulers },
    { label: "Rate History",       icon: Ic.history, count: null              },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="i18n-app">
        {/* Banner */}
        <div className="i18n-banner">
          <div className="banner-left">
            <div className="banner-icon">🌐</div>
            <div>
              <div className="banner-title">Internationalization (i18n)</div>
              <div className="banner-sub">Multi-language · Timezone · Daily Exchange Rates · Locale Management</div>
            </div>
          </div>
          <div className="banner-chips">
            <div className="banner-chip">🌍 Multi-Language</div>
            <div className="banner-chip">⏰ Timezone</div>
            <div className="banner-chip">⚡ Auto Rates</div>
            <div className="banner-chip">🔄 Fallback APIs</div>
          </div>
        </div>

        {/* KPIs */}
        <div className="kpi-grid">
          <div className="kpi blue">
            <div>
              <div className="kpi-label">Total Locales</div>
              <div className="kpi-value">{kpi.locales}</div>
              <div className="kpi-sub">All configured</div>
            </div>
            <div className="kpi-icon">🌍</div>
          </div>
          <div className="kpi teal">
            <div>
              <div className="kpi-label">Active Locales</div>
              <div className="kpi-value">{kpi.active}</div>
              <div className="kpi-sub">Currently enabled</div>
            </div>
            <div className="kpi-icon">✅</div>
          </div>
          <div className="kpi amber">
            <div>
              <div className="kpi-label">RTL Languages</div>
              <div className="kpi-value">{kpi.rtl}</div>
              <div className="kpi-sub">Arabic, Hebrew, etc.</div>
            </div>
            <div className="kpi-icon">🔤</div>
          </div>
          <div className="kpi violet">
            <div>
              <div className="kpi-label">API Providers</div>
              <div className="kpi-value">{kpi.providers}</div>
              <div className="kpi-sub">With fallback chain</div>
            </div>
            <div className="kpi-icon">⚡</div>
          </div>
        </div>

        {/* Main */}
        <div className="card">
          <div className="tab-bar">
            {TABS.map((t, i) => (
              <button key={i} className={`tab-btn ${tab===i?"active":""}`} onClick={()=>setTab(i)}>
                {t.icon} {t.label}
                {t.count !== null && <span className="tab-badge">{t.count}</span>}
              </button>
            ))}
          </div>
          {tab===0 && <LocaleTab onCount={n=>{ setCounts(p=>({...p,locales:n})); setKpi(p=>({...p,locales:n})); }} />}
          {tab===1 && <TimezoneTab />}
          {tab===2 && <SchedulerTab onCount={n=>{ setCounts(p=>({...p,schedulers:n})); setKpi(p=>({...p,providers:n})); }} />}
          {tab===3 && <HistoryTab />}
        </div>
      </div>
    </>
  );
}