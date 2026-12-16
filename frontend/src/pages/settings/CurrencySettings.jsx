import React, { useState, useEffect, useCallback } from "react";
import api from "../../api/api";

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = {
  exchange: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 7h12m0 0l-4-4m4 4l-4 4M4 17h12m0 0l-4-4m4 4l-4 4"/></svg>,
  plus: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  refresh: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
  x: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  star: <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  trend: <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>,
  globe: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  rates: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  log: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
  spin: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>,
  info: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }
  .app { padding: 28px; width: 100%; }

  .header-banner {
    background: linear-gradient(135deg, #1140A6 0%, #1652CC 40%, #1B6AE4 70%, #0F3D96 100%);
    border-radius: 16px; padding: 28px 32px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden; margin-bottom: 24px;
    box-shadow: 0 8px 32px rgba(17,64,166,0.30);
  }
  .header-banner::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .header-banner::after { content:''; position:absolute; bottom:-40px; right:120px; width:140px; height:140px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .header-left { display:flex; align-items:center; gap:16px; }
  .header-icon-wrap { width:52px; height:52px; background:rgba(255,255,255,0.15); border-radius:14px; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.2); font-size:24px; }
  .header-title { font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.3px; line-height:1.2; }
  .header-sub { font-size:13px; color:rgba(255,255,255,0.70); margin-top:3px; }
  .btn-new { background:#fff; color:#1140A6; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:10px 20px; border-radius:10px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.18s; position:relative; z-index:1; box-shadow:0 2px 8px rgba(0,0,0,0.12); }
  .btn-new:hover { transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,0.16); }

  .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:24px; }
  .kpi-card { border-radius:14px; padding:20px 22px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; }
  .kpi-card.blue  { background:linear-gradient(135deg,#1652CC,#1B72F0); box-shadow:0 4px 20px rgba(22,82,204,0.30); }
  .kpi-card.green { background:linear-gradient(135deg,#059669,#10B981); box-shadow:0 4px 20px rgba(5,150,105,0.28); }
  .kpi-card.amber { background:linear-gradient(135deg,#D97706,#F59E0B); box-shadow:0 4px 20px rgba(217,119,6,0.28); }
  .kpi-card.slate { background:linear-gradient(135deg,#475569,#64748B); box-shadow:0 4px 20px rgba(71,85,105,0.22); }
  .kpi-card::after { content:''; position:absolute; right:-20px; bottom:-20px; width:90px; height:90px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-label { font-size:10px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; }
  .kpi-value { font-size:32px; font-weight:800; color:#fff; line-height:1; margin:6px 0 4px; }
  .kpi-sub { font-size:11px; color:rgba(255,255,255,0.60); display:flex; align-items:center; gap:4px; }
  .kpi-icon-wrap { width:44px; height:44px; background:rgba(255,255,255,0.16); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:20px; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }

  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }

  .tab-bar { display:flex; border-bottom:1px solid #E8EDF5; padding:0 4px; background:#FAFBFD; }
  .tab-btn { padding:14px 20px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#64748B; background:none; border:none; border-bottom:2px solid transparent; cursor:pointer; white-space:nowrap; display:flex; align-items:center; gap:7px; transition:all 0.15s; margin-bottom:-1px; }
  .tab-btn:hover { color:#1652CC; }
  .tab-btn.active { color:#1652CC; border-bottom-color:#1652CC; }
  .tab-badge { background:#EEF2FF; color:#1652CC; font-size:10px; font-weight:700; padding:2px 6px; border-radius:20px; }
  .tab-btn.active .tab-badge { background:#1652CC; color:#fff; }

  .section-hdr { display:flex; justify-content:space-between; align-items:center; padding:16px 20px; border-bottom:1px solid #F1F5F9; }
  .section-hdr-title { font-size:14px; font-weight:700; color:#0F172A; }

  .btn-primary { background:#1652CC; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { background:#1140A6; transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:7px 14px; border-radius:8px; border:1px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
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
  .badge-purple { background:#F5F3FF; color:#7C3AED; border:1px solid #DDD6FE; }
  .badge-cyan   { background:#ECFEFF; color:#0891B2; border:1px solid #A5F3FC; }

  .empty-state { text-align:center; padding:48px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:36px; margin-bottom:10px; }

  .loading-state { display:flex; align-items:center; justify-content:center; gap:8px; padding:48px 20px; color:#94A3B8; font-size:13px; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .spin { animation:spin 0.8s linear infinite; display:inline-flex; }

  .lookup-bar { padding:16px 20px; background:#FAFBFC; border-bottom:1px solid #F1F5F9; }
  .lookup-label { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; margin-bottom:10px; }
  .lookup-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }

  .filter-row { display:flex; gap:8px; align-items:center; }
  .info-banner { margin-bottom:14px; padding:10px 14px; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; font-size:12px; color:#1E40AF; display:flex; align-items:center; gap:8px; }

  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .form-input, .form-select, .form-textarea {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A;
    background:#fff; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:10px 13px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s;
  }
  .form-textarea { resize:vertical; min-height:60px; }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#1652CC; box-shadow:0 0 0 3px rgba(22,82,204,0.10); }
  .form-input:disabled, .form-select:disabled { background:#F8FAFC; color:#94A3B8; cursor:not-allowed; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:14px; }
  .toggle-row { display:flex; gap:24px; margin-top:4px; }
  .toggle-item { display:flex; align-items:center; gap:8px; font-size:13px; color:#334155; cursor:pointer; }
  .toggle-input { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:20px; position:relative; cursor:pointer; transition:background 0.2s; outline:none; }
  .toggle-input:checked { background:#1652CC; }
  .toggle-input::after { content:''; position:absolute; top:3px; left:3px; width:14px; height:14px; background:#fff; border-radius:50%; transition:transform 0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.2); }
  .toggle-input:checked::after { transform:translateX(16px); }

  .rate-preview-card { background:#F0F7FF; border:1px solid #BAE6FD; border-radius:10px; padding:12px 16px; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; }
  .rate-preview-title { font-size:10px; font-weight:700; color:#0369A1; text-transform:uppercase; letter-spacing:0.06em; }
  .rate-preview-formula { font-family:'DM Mono',monospace; font-size:15px; font-weight:700; color:#0284C7; }

  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.45); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:75px 20px 25px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:560px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; margin-top:15px; max-height:85vh; display:flex; flex-direction:column; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-header { padding:20px 24px 16px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
  .modal-header-left { display:flex; align-items:center; gap:12px; }
  .modal-icon { width:40px; height:40px; background:linear-gradient(135deg,#1652CC,#1B72F0); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; color:#fff; }
  .modal-title { font-size:15px; font-weight:700; color:#0F172A; }
  .modal-sub { font-size:12px; color:#64748B; margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:#94A3B8; display:flex; padding:4px; border-radius:6px; transition:all 0.12s; }
  .modal-close:hover { background:#F1F5F9; color:#0F172A; }
  .modal-body { padding:20px 24px; overflow-y:auto; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #F1F5F9; display:flex; justify-content:flex-end; gap:10px; background:#FAFBFC; flex-shrink:0; }
  .section-divider { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; display:flex; align-items:center; gap:8px; }
  .section-divider::after { content:''; flex:1; height:1px; background:#F1F5F9; }

  .toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.14); animation:toastIn 0.22s ease; max-width:420px; }
  @keyframes toastIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .toast.success { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; }
  .toast.error   { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }

  .actions-cell { display:flex; gap:4px; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  @media (max-width:700px) { .kpi-row{grid-template-columns:1fr 1fr} .form-grid-2,.form-grid-3{grid-template-columns:1fr} }

  /* ── Delete Confirm Modal ── */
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
      <span className="spin">{Icon.spin}</span> Loading...
    </div>
  );
}

function Toast({ msg, severity, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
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

function useModal(defaultForm) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const openAdd = () => { setEditing(null); setForm(defaultForm); setOpen(true); };
  const openEdit = (row) => { setEditing(row); setForm({ ...defaultForm, ...row }); setOpen(true); };
  const close = () => setOpen(false);
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  return { open, editing, form, openAdd, openEdit, close, set, setForm };
}

function useConfirm() {
  const [state, setState] = useState(null);
  const ask = (message, onConfirm) => setState({ message, onConfirm });
  const confirm = () => { state?.onConfirm(); setState(null); };
  const cancel = () => setState(null);
  return { confirmState: state, ask, confirm, cancel };
}

function DeleteConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="del-modal-box">
        <div className="del-modal-top">
          <div className="del-modal-icon">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </div>
          <div className="del-modal-title">Confirm Delete</div>
          <div className="del-modal-msg">{message}</div>
        </div>
        <div className="del-modal-footer">
          <button className="btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// TAB 1 — Currency Master
// ─────────────────────────────────────────────────────────────────────────────
function CurrencyMasterTab({ onCountChange }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast, notify, close } = useNotify();

  const defaultCurrencyForm = {
    code: "",
    name: "",
    symbol: "",
    numericCode: "",
    decimalPrecision: 2,
    symbolPosition: "BEFORE",
    roundingRule: "HALF_UP",
    isBaseCurrency: false,
    isActive: true
  };

  const modal = useModal(defaultCurrencyForm);
  const { confirmState, ask, confirm, cancel } = useConfirm();

  const load = useCallback(() => {
    setLoading(true);
    api.get("/api/currency/master")
      .then(r => {
        const data = r.data || [];
        setList(data);
        onCountChange?.(data.length);
      })
      .catch(() => notify("Failed to load currencies", "error"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const codeClean = (modal.form.code || "").trim().toUpperCase();
    if (!codeClean) {
      notify("ISO Currency Code is required", "error");
      return;
    }
    if (!modal.form.name || !modal.form.name.trim()) {
      notify("Currency Name is required", "error");
      return;
    }

    // Client-side Duplicate ISO Code Check
    const isDuplicate = list.some(item => 
      item.code?.toUpperCase() === codeClean && item.id !== modal.editing?.id
    );
    if (isDuplicate) {
      notify(`Duplicate ISO currency code. Currency code '${codeClean}' already exists.`, "error");
      return;
    }

    setSaving(true);
    const payload = {
      ...modal.form,
      code: codeClean
    };

    try {
      if (modal.editing) {
        await api.put(`/api/currency/master/${modal.editing.id}`, payload);
        notify("Currency updated successfully");
      } else {
        await api.post("/api/currency/master", payload);
        notify("Currency created successfully");
      }
      modal.close();
      load();
    } catch (e) {
      notify(e?.response?.data?.error || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const del = (id, isBase) => {
    if (isBase) {
      notify("Cannot delete the active Base Currency", "error");
      return;
    }
    ask("Are you sure you want to delete this currency? This action cannot be undone.", async () => {
      try {
        await api.delete(`/api/currency/master/${id}`);
        notify("Currency deleted");
        load();
      } catch (e) {
        notify(e?.response?.data?.error || "Delete failed", "error");
      }
    });
  };

  return (
    <div>
      <div className="section-hdr">
        <span className="section-hdr-title">Manage Currencies</span>
        <button className="btn-primary" onClick={modal.openAdd}>{Icon.plus} Add Currency</button>
      </div>

      {loading ? <LoadingState /> : (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                {["ISO Code", "ISO Numeric", "Currency Name", "Symbol", "Position", "Precision", "Rounding Rule", "Base Currency", "Status", "Actions"].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map(row => (
                <tr key={row.id}>
                  <td><span className="mono" style={{ fontWeight: 700 }}>{row.code}</span></td>
                  <td><span className="mono" style={{ color: "#64748B" }}>{row.numericCode || "—"}</span></td>
                  <td style={{ fontWeight: 500 }}>{row.name}</td>
                  <td style={{ fontWeight: 700, fontSize: 14 }}>{row.symbol || "—"}</td>
                  <td>
                    <Badge color={row.symbolPosition === "AFTER" ? "purple" : "slate"}>
                      {row.symbolPosition === "AFTER" ? "After ($)" : "Before ($)"}
                    </Badge>
                  </td>
                  <td><span className="mono">{row.decimalPrecision ?? 2}</span></td>
                  <td>
                    <Badge color="cyan">
                      {row.roundingRule ? row.roundingRule.replace("_", " ") : "HALF UP"}
                    </Badge>
                  </td>
                  <td>
                    {row.isBaseCurrency ? (
                      <Badge color="amber">{Icon.star} Base Currency</Badge>
                    ) : (
                      <span style={{ color: "#CBD5E1" }}>—</span>
                    )}
                  </td>
                  <td>
                    <Badge color={row.isActive ? "green" : "slate"}>
                      {row.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-icon-sm" onClick={() => modal.openEdit(row)} style={{ color: "#1652CC" }}>{Icon.edit}</button>
                      <button className="btn-icon-sm" onClick={() => del(row.id, row.isBaseCurrency)} style={{ color: "#DC2626" }}>{Icon.trash}</button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr><td colSpan={10} className="empty-state"><div className="empty-icon">💱</div>No currencies configured</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modal.open && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && modal.close()}>
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon">💱</div>
                <div>
                  <div className="modal-title">{modal.editing ? "Edit Currency" : "Add New Currency"}</div>
                  <div className="modal-sub">{modal.editing ? "Update currency master record" : "Configure a new currency master record"}</div>
                </div>
              </div>
              <button className="modal-close" onClick={modal.close}>{Icon.x}</button>
            </div>
            <div className="modal-body">
              <div className="section-divider">ISO Codes & Identifier <span></span></div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">ISO Code *</label>
                  <input className="form-input mono" placeholder="e.g. USD" value={modal.form.code}
                    onChange={e => modal.set("code", e.target.value.toUpperCase().slice(0, 3))}
                    disabled={!!modal.editing} />
                </div>
                <div className="form-group">
                  <label className="form-label">ISO Numeric Code</label>
                  <input className="form-input mono" placeholder="e.g. 840" value={modal.form.numericCode || ""}
                    onChange={e => modal.set("numericCode", e.target.value.replace(/\D/g, "").slice(0, 3))} />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label">Currency Name *</label>
                <input className="form-input" placeholder="e.g. US Dollar" value={modal.form.name}
                  onChange={e => modal.set("name", e.target.value)} />
              </div>

              <div className="section-divider">Formatting & Rounding <span></span></div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Symbol</label>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <select className="form-select" style={{ flex: 1 }}
                      value={
                        ["$", "₹", "€", "£", "¥", "د.إ", "CHF", "R$", "A$"].includes(modal.form.symbol)
                          ? modal.form.symbol
                          : (modal.form.symbol ? "CUSTOM" : "$")
                      }
                      onChange={e => {
                        const v = e.target.value;
                        if (v !== "CUSTOM") {
                          modal.set("symbol", v);
                        } else if (!modal.form.symbol) {
                          modal.set("symbol", "");
                        }
                      }}>
                      <option value="$">$ — Dollar (USD, CAD, AUD)</option>
                      <option value="₹">₹ — Rupee (INR India)</option>
                      <option value="€">€ — Euro (EUR Europe)</option>
                      <option value="£">£ — Pound (GBP UK)</option>
                      <option value="¥">¥ — Yen / Yuan (JPY, CNY)</option>
                      <option value="د.إ">د.إ — Dirham (AED UAE)</option>
                      <option value="CHF">CHF — Franc (CHF Switzerland)</option>
                      <option value="R$">R$ — Real (BRL Brazil)</option>
                      <option value="A$">A$ — Australian Dollar</option>
                      <option value="CUSTOM">Custom Symbol...</option>
                    </select>
                    {(!["$", "₹", "€", "£", "¥", "د.إ", "CHF", "R$", "A$"].includes(modal.form.symbol)) && (
                      <input className="form-input" style={{ width: "90px" }} placeholder="Symbol"
                        value={modal.form.symbol || ""}
                        onChange={e => modal.set("symbol", e.target.value)} />
                    )}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Symbol Position</label>
                  <select className="form-select" value={modal.form.symbolPosition || "BEFORE"}
                    onChange={e => modal.set("symbolPosition", e.target.value)}>
                    <option value="BEFORE">Before Amount (e.g. $100)</option>
                    <option value="AFTER">After Amount (e.g. 100$)</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Decimal Precision</label>
                  <input className="form-input" type="number" min={0} max={4} value={modal.form.decimalPrecision ?? 2}
                    onChange={e => modal.set("decimalPrecision", parseInt(e.target.value) || 0)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Rounding Rule</label>
                  <select className="form-select" value={modal.form.roundingRule || "HALF_UP"}
                    onChange={e => modal.set("roundingRule", e.target.value)}>
                    <option value="HALF_UP">Half Up (Default)</option>
                    <option value="HALF_EVEN">Half Even (Banker's)</option>
                    <option value="FLOOR">Floor (Round Down)</option>
                    <option value="CEIL">Ceil (Round Up)</option>
                  </select>
                </div>
              </div>

              <div className="section-divider">Configuration Flags <span></span></div>
              {modal.form.isBaseCurrency && (
                <div className="info-banner">
                  {Icon.info}
                  <span>Setting this currency as <strong>Base Currency</strong> will automatically replace the existing base currency and force this currency to be <strong>Active</strong>.</span>
                </div>
              )}
              <div className="toggle-row">
                <label className="toggle-item">
                  <input type="checkbox" className="toggle-input" checked={!!modal.form.isBaseCurrency}
                    onChange={e => {
                      const checked = e.target.checked;
                      modal.setForm(f => ({
                        ...f,
                        isBaseCurrency: checked,
                        isActive: checked ? true : f.isActive
                      }));
                    }} />
                  Set as Base Currency
                </label>
                <label className="toggle-item">
                  <input type="checkbox" className="toggle-input" checked={!!modal.form.isActive}
                    disabled={!!modal.form.isBaseCurrency}
                    onChange={e => modal.set("isActive", e.target.checked)} />
                  Active
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={modal.close}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : (modal.editing ? "Update Currency" : "Create Currency")}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={close} />}
      {confirmState && <DeleteConfirmModal message={confirmState.message} onConfirm={confirm} onCancel={cancel} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB 2 — Exchange Rates
// ─────────────────────────────────────────────────────────────────────────────
function ExchangeRatesTab({ onCountChange }) {
  const [rates, setRates] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [lookupFrom, setLookupFrom] = useState("");
  const [lookupTo, setLookupTo] = useState("");
  const [lookupDate, setLookupDate] = useState(new Date().toISOString().split("T")[0]);
  const [lookupResult, setLookupResult] = useState(null);
  const { toast, notify, close } = useNotify();

  const defaultRateForm = {
    fromCurrency: "",
    toCurrency: "",
    rate: "",
    source: "MANUAL",
    rateType: "MANUAL",
    effectiveFrom: new Date().toISOString().split("T")[0],
    effectiveTo: "",
    status: "ACTIVE",
    notes: ""
  };

  const modal = useModal(defaultRateForm);
  const { confirmState: confirmStateR, ask: askR, confirm: confirmR, cancel: cancelR } = useConfirm();

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get("/api/currency/rates"),
      api.get("/api/currency/master/active"),
    ])
      .then(([rRes, cRes]) => {
        const rData = rRes.data || [];
        const cData = cRes.data || [];
        setRates(rData);
        setCurrencies(cData);
        onCountChange?.(rData.length);
        if (!lookupFrom && cData[0]) setLookupFrom(cData[0].code);
        if (!lookupTo && cData[1]) setLookupTo(cData[1].code);
      })
      .catch(() => notify("Failed to load rates", "error"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const doLookup = async () => {
    if (!lookupFrom || !lookupTo) return;
    if (lookupFrom === lookupTo) {
      setLookupResult({ ok: true, text: `1 ${lookupFrom} = 1.000000 ${lookupTo}` });
      return;
    }
    try {
      const r = await api.get(`/api/currency/rates/active?from=${lookupFrom}&to=${lookupTo}`);
      const rateVal = parseFloat(r.data.rate).toFixed(6);
      setLookupResult({ ok: true, text: `1 ${r.data.from} = ${rateVal} ${r.data.to}` });
    } catch {
      setLookupResult({ ok: false, text: `No active rate found for ${lookupFrom} → ${lookupTo}` });
    }
  };

  const checkDateOverlap = (rStart, rEnd, nStart, nEnd) => {
    const s1 = rStart ? new Date(rStart) : new Date("1970-01-01");
    const e1 = rEnd ? new Date(rEnd) : new Date("2099-12-31");
    const s2 = nStart ? new Date(nStart) : new Date("1970-01-01");
    const e2 = nEnd ? new Date(nEnd) : new Date("2099-12-31");
    return s1 <= e2 && e1 >= s2;
  };

  const save = async () => {
    const fromC = modal.form.fromCurrency;
    const toC = modal.form.toCurrency;
    const rateVal = parseFloat(modal.form.rate);

    if (!fromC || !toC) {
      notify("Please select both From and To currencies", "error");
      return;
    }
    if (fromC === toC) {
      notify("From Currency and To Currency cannot be the same", "error");
      return;
    }
    if (isNaN(rateVal) || rateVal <= 0) {
      notify("Please enter a valid rate greater than zero", "error");
      return;
    }

    // Client-side Duplicate Active Currency Pair & Date Overlap Check
    if (modal.form.status === "ACTIVE") {
      const effFrom = modal.form.effectiveFrom || modal.form.effectiveDate || new Date().toISOString().split("T")[0];
      const effTo = modal.form.effectiveTo || null;

      const hasOverlap = rates.some(r => {
        if (r.id === modal.editing?.id) return false;
        const samePair = r.fromCurrency?.toUpperCase() === fromC.toUpperCase() &&
                         r.toCurrency?.toUpperCase() === toC.toUpperCase();
        const rActive = r.status === "ACTIVE" || (!r.status && !r.expiredAt);
        if (samePair && rActive) {
          const rFrom = r.effectiveFrom || r.effectiveDate;
          const rTo = r.effectiveTo;
          return checkDateOverlap(rFrom, rTo, effFrom, effTo);
        }
        return false;
      });

      if (hasOverlap) {
        notify(`An active exchange rate already exists for ${fromC} → ${toC} during this effective period.`, "error");
        return;
      }
    }

    setSaving(true);
    const payload = {
      ...modal.form,
      rate: rateVal,
      effectiveDate: modal.form.effectiveFrom || modal.form.effectiveDate || new Date().toISOString().split("T")[0]
    };

    try {
      if (modal.editing) {
        await api.put(`/api/currency/rates/${modal.editing.id}`, payload);
        notify("Exchange rate updated successfully");
      } else {
        await api.post("/api/currency/rates", payload);
        notify("Exchange rate created successfully");
      }
      modal.close();
      load();
    } catch (e) {
      notify(e?.response?.data?.error || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const del = (id) => {
    askR("Are you sure you want to delete this exchange rate?", async () => {
      try {
        await api.delete(`/api/currency/rates/${id}`);
        notify("Rate deleted");
        load();
      } catch (e) {
        notify(e?.response?.data?.error || "Delete failed", "error");
      }
    });
  };

  const filteredRates = statusFilter === "ALL" 
    ? rates 
    : rates.filter(r => (r.status || (r.expiredAt ? "EXPIRED" : "ACTIVE")) === statusFilter);

  return (
    <div>
      {/* Rate Lookup Bar with explicit direction support */}
      <div className="lookup-bar">
        <div className="lookup-label">Live Exchange Rate Lookup & Historical Query</div>
        <div className="lookup-row">
          <select className="form-select" style={{ width: 150 }} value={lookupFrom} onChange={e => setLookupFrom(e.target.value)}>
            {currencies.map(c => <option key={c.code} value={c.code}>{c.code} – {c.name}</option>)}
          </select>
          <span style={{ color: "#94A3B8", fontSize: 18 }}>→</span>
          <select className="form-select" style={{ width: 150 }} value={lookupTo} onChange={e => setLookupTo(e.target.value)}>
            {currencies.map(c => <option key={c.code} value={c.code}>{c.code} – {c.name}</option>)}
          </select>
          <input className="form-input" type="date" style={{ width: 140 }} value={lookupDate} onChange={e => setLookupDate(e.target.value)} title="Transaction Date for historical rate" />
          <button className="btn-outline" onClick={doLookup}>Lookup Rate</button>
          {lookupResult && (
            <Badge color={lookupResult.ok ? "blue" : "amber"}>{lookupResult.text}</Badge>
          )}
        </div>
      </div>

      <div className="section-hdr">
        <div style={{ display: "flex", alignBreak: "center", gap: 12 }}>
          <span className="section-hdr-title">Exchange Rate Table</span>
          <select className="form-select" style={{ width: 150, padding: "4px 26px 4px 10px", fontSize: 12 }}
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="ALL">All Rates</option>
            <option value="ACTIVE">Active Rates</option>
            <option value="EXPIRED">Expired / History</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <div className="filter-row">
          <button className="btn-icon" onClick={load} title="Refresh Rates">{Icon.refresh}</button>
          <button className="btn-primary" onClick={modal.openAdd}>{Icon.plus} Add Rate</button>
        </div>
      </div>

      {loading ? <LoadingState /> : (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                {["Pair", "Explicit Direction", "Rate", "Rate Type", "Effective From", "Effective To", "Source", "Status", "Notes", "Actions"].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRates.map(row => {
                const rateNum = parseFloat(row.rate || 0);
                const rateFormatted = isNaN(rateNum) ? "0.000000" : rateNum.toFixed(6);
                const statusName = row.status || (row.expiredAt ? "EXPIRED" : "ACTIVE");
                const statusColor = statusName === "ACTIVE" ? "green" : statusName === "EXPIRED" ? "red" : statusName === "SCHEDULED" ? "amber" : "slate";

                return (
                  <tr key={row.id}>
                    <td>
                      <span className="mono" style={{ fontWeight: 700 }}>
                        {row.fromCurrency} / {row.toCurrency}
                      </span>
                    </td>
                    <td>
                      <Badge color="blue">
                        1 {row.fromCurrency} = {rateFormatted} {row.toCurrency}
                      </Badge>
                    </td>
                    <td><span className="mono" style={{ fontWeight: 700 }}>{rateFormatted}</span></td>
                    <td>
                      <Badge color={row.rateType === "AUTOMATIC" ? "purple" : "cyan"}>
                        {row.rateType || row.source || "MANUAL"}
                      </Badge>
                    </td>
                    <td className="mono">{row.effectiveFrom || row.effectiveDate || "—"}</td>
                    <td className="mono">{row.effectiveTo || "— (Indefinite)"}</td>
                    <td><span style={{ fontSize: 11, color: "#64748B" }}>{row.source || "MANUAL"}</span></td>
                    <td><Badge color={statusColor}>{statusName}</Badge></td>
                    <td style={{ fontSize: 12, color: "#64748B", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {row.notes || "—"}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon-sm" onClick={() => modal.openEdit(row)} style={{ color: "#1652CC" }}>{Icon.edit}</button>
                        <button className="btn-icon-sm" onClick={() => del(row.id)} style={{ color: "#DC2626" }}>{Icon.trash}</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredRates.length === 0 && (
                <tr><td colSpan={10} className="empty-state"><div className="empty-icon">📊</div>No exchange rates configured</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modal.open && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && modal.close()}>
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon">📈</div>
                <div>
                  <div className="modal-title">{modal.editing ? "Edit Exchange Rate" : "Add Exchange Rate"}</div>
                  <div className="modal-sub">Set conversion rate and effective period between currency pairs</div>
                </div>
              </div>
              <button className="modal-close" onClick={modal.close}>{Icon.x}</button>
            </div>
            <div className="modal-body">
              <div className="section-divider">Currency Pair Selection <span></span></div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">From Currency *</label>
                  <select className="form-select" value={modal.form.fromCurrency}
                    onChange={e => modal.set("fromCurrency", e.target.value)} disabled={!!modal.editing}>
                    <option value="">Select Base Pair...</option>
                    {currencies.map(c => <option key={c.code} value={c.code}>{c.code} – {c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">To Currency *</label>
                  <select className="form-select" value={modal.form.toCurrency}
                    onChange={e => modal.set("toCurrency", e.target.value)} disabled={!!modal.editing}>
                    <option value="">Select Target Pair...</option>
                    {currencies.map(c => <option key={c.code} value={c.code}>{c.code} – {c.name}</option>)}
                  </select>
                </div>
              </div>

              {/* Explicit Rate Direction Live Card */}
              {modal.form.fromCurrency && modal.form.toCurrency && (
                <div className="rate-preview-card">
                  <div>
                    <div className="rate-preview-title">Explicit Rate Direction</div>
                    <div className="rate-preview-formula">
                      1 {modal.form.fromCurrency} = {modal.form.rate ? parseFloat(modal.form.rate || 0).toFixed(6) : "0.000000"} {modal.form.toCurrency}
                    </div>
                  </div>
                  <Badge color="blue">{modal.form.rateType || "MANUAL"}</Badge>
                </div>
              )}

              <div className="section-divider">Rate Value & Source <span></span></div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Exchange Rate Value *</label>
                  <input className="form-input mono" type="number" step="0.000001" min="0" placeholder="e.g. 88.000000"
                    value={modal.form.rate} onChange={e => modal.set("rate", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Rate Type</label>
                  <select className="form-select" value={modal.form.rateType || "MANUAL"}
                    onChange={e => modal.set("rateType", e.target.value)}>
                    <option value="MANUAL">Manual Entry</option>
                    <option value="AUTOMATIC">Automatic (API Feed)</option>
                  </select>
                </div>
              </div>

              <div className="section-divider">Effective Period & Status <span></span></div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Effective From *</label>
                  <input className="form-input" type="date" value={modal.form.effectiveFrom || modal.form.effectiveDate || ""}
                    onChange={e => modal.set("effectiveFrom", e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Effective To</label>
                  <input className="form-input" type="date" value={modal.form.effectiveTo || ""}
                    onChange={e => modal.set("effectiveTo", e.target.value)} placeholder="Indefinite" />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={modal.form.status || "ACTIVE"}
                    onChange={e => modal.set("status", e.target.value)}>
                    <option value="ACTIVE">Active</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="EXPIRED">Expired</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 8 }}>
                <label className="form-label">Notes / Remarks (Optional)</label>
                <textarea className="form-textarea" placeholder="Add comments or reference source notes..."
                  value={modal.form.notes || ""} onChange={e => modal.set("notes", e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={modal.close}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>
                {saving ? "Saving..." : (modal.editing ? "Update Rate" : "Save Rate")}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={close} />}
      {confirmStateR && <DeleteConfirmModal message={confirmStateR.message} onConfirm={confirmR} onCancel={cancelR} />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB 3 — Audit Log
// ─────────────────────────────────────────────────────────────────────────────
function AuditLogTab({ onCountChange }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterEntity, setFilterEntity] = useState("ALL");
  const { toast, notify, close } = useNotify();

  const load = useCallback(() => {
    setLoading(true);
    api.get("/api/currency/audit")
      .then(r => {
        const data = r.data || [];
        setLogs(data);
        onCountChange?.(data.length);
      })
      .catch(() => notify("Failed to load audit log", "error"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const entityTypes = ["ALL", ...new Set(logs.map(l => l.entityType).filter(Boolean))];
  const filtered = filterEntity === "ALL" ? logs : logs.filter(l => l.entityType === filterEntity);

  const getActionBadge = (action) => {
    const act = (action || "UPDATE").toUpperCase();
    if (act.includes("CREATE")) return <Badge color="green">CREATE</Badge>;
    if (act.includes("DELETE")) return <Badge color="red">DELETE</Badge>;
    if (act.includes("BASE")) return <Badge color="purple">BASE CHANGE</Badge>;
    return <Badge color="blue">UPDATE</Badge>;
  };

  return (
    <div>
      <div className="section-hdr">
        <span className="section-hdr-title">Currency & Exchange Rate Audit Log</span>
        <div className="filter-row">
          <select className="form-select" style={{ width: 170, padding: "7px 30px 7px 10px", fontSize: 12 }}
            value={filterEntity} onChange={e => setFilterEntity(e.target.value)}>
            {entityTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <button className="btn-icon" onClick={load} title="Refresh Audit Log">{Icon.refresh}</button>
        </div>
      </div>

      {loading ? <LoadingState /> : (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                {["Action", "Target / Entity", "Entity ID", "Old Value / Snapshot", "New Value / Snapshot", "Changed By", "Changed At"].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(row => (
                <tr key={row.id}>
                  <td>{getActionBadge(row.action)}</td>
                  <td><Badge color="slate">{row.entityType || "CURRENCY"}</Badge></td>
                  <td><span className="mono">{row.entityId || "—"}</span></td>
                  <td style={{ color: "#DC2626", fontSize: 12, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={row.oldValue || row.oldCurrency}>
                    {row.oldValue || row.oldCurrency || (row.oldRate ? `Rate: ${row.oldRate}` : "—")}
                  </td>
                  <td style={{ color: "#059669", fontWeight: 600, fontSize: 12, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={row.newValue || row.newCurrency}>
                    {row.newValue || row.newCurrency || (row.newRate ? `Rate: ${row.newRate}` : "—")}
                  </td>
                  <td style={{ fontSize: 12, color: "#475569" }}>{row.changedBy || "System"}</td>
                  <td style={{ fontSize: 11, color: "#94A3B8" }} className="mono">
                    {row.changedAt ? new Date(row.changedAt).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="empty-state"><div className="empty-icon">📋</div>No audit records found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={close} />}
    </div>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KPICard({ color, icon, label, value, sub }) {
  return (
    <div className={`kpi-card ${color}`}>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
        <div className="kpi-sub">
          <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
            <polyline points="16 7 22 7 22 13"/>
          </svg>
          {sub}
        </div>
      </div>
      <div className="kpi-icon-wrap">{icon}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function CurrencySettings() {
  const [tab, setTab] = useState(0);
  const [counts, setCounts] = useState({ currencies: 0, rates: 0, audit: 0 });
  const [kpi, setKpi] = useState({ total: 0, active: 0, inactive: 0, rates: 0 });

  // Load KPI data on mount
  useEffect(() => {
    Promise.all([
      api.get("/api/currency/master"),
      api.get("/api/currency/rates"),
    ]).then(([cRes, rRes]) => {
      const c = cRes.data || [];
      const r = rRes.data || [];
      setKpi({
        total: c.length,
        active: c.filter(x => x.isActive).length,
        inactive: c.filter(x => !x.isActive).length,
        rates: r.length,
      });
      setCounts(prev => ({ ...prev, currencies: c.length, rates: r.length }));
    }).catch(() => {});
  }, []);

  const TABS = [
    { label: "Currency Master", icon: Icon.globe, count: counts.currencies },
    { label: "Exchange Rates",  icon: Icon.rates,  count: counts.rates },
    { label: "Audit Log",       icon: Icon.log,    count: counts.audit },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* Header Banner */}
        <div className="header-banner">
          <div className="header-left">
            <div className="header-icon-wrap">💱</div>
            <div>
              <div className="header-title">Currency Settings</div>
              <div className="header-sub">Manage global currencies, exchange rates, explicit rate pairs & historical audit logs</div>
            </div>
          </div>
        </div>

        {/* KPI Cards — live from API */}
        <div className="kpi-row">
          <KPICard color="blue"  icon="🌐" label="Total Currencies" value={kpi.total}    sub="All configured" />
          <KPICard color="green" icon="✅" label="Active"           value={kpi.active}   sub="Currently enabled" />
          <KPICard color="amber" icon="📈" label="Exchange Rates"   value={kpi.rates}    sub="Active conversion pairs" />
          <KPICard color="slate" icon="⏸" label="Inactive"         value={kpi.inactive} sub="Paused currencies" />
        </div>

        {/* Main Section Card */}
        <div className="main-card">
          <div className="tab-bar">
            {TABS.map((t, i) => (
              <button key={i} className={`tab-btn ${tab === i ? "active" : ""}`} onClick={() => setTab(i)}>
                {t.icon} {t.label}
                <span className="tab-badge">{t.count}</span>
              </button>
            ))}
          </div>

          {tab === 0 && <CurrencyMasterTab onCountChange={n => setCounts(p => ({ ...p, currencies: n }))} />}
          {tab === 1 && <ExchangeRatesTab  onCountChange={n => setCounts(p => ({ ...p, rates: n }))} />}
          {tab === 2 && <AuditLogTab       onCountChange={n => setCounts(p => ({ ...p, audit: n }))} />}
        </div>
      </div>
    </>
  );
}