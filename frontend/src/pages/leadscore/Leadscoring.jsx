import React, { useEffect, useState, useCallback } from "react";
import api from "../../api/api";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body, #root { font-family:'DM Sans',sans-serif; background:#EEF2F7; min-height:100vh; color:#0F172A; }
  .ls-app { padding:28px; max-width:1380px; margin:0 auto; }

  .ls-header { background:linear-gradient(135deg,#1E3A8A 0%,#7C3AED 55%,#0891B2 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; box-shadow:0 8px 32px rgba(124,58,237,0.28); position:relative; overflow:hidden; }
  .ls-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .hdr-left { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }

  .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card { border-radius:13px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-purple { background:linear-gradient(135deg,#4C1D95,#7C3AED); box-shadow:0 4px 16px rgba(124,58,237,0.30); }
  .kpi-green  { background:linear-gradient(135deg,#14532D,#22C55E); box-shadow:0 4px 16px rgba(34,197,94,0.28); }
  .kpi-orange { background:linear-gradient(135deg,#92400E,#F59E0B); box-shadow:0 4px 16px rgba(245,158,11,0.28); }
  .kpi-red    { background:linear-gradient(135deg,#7F1D1D,#DC2626); box-shadow:0 4px 16px rgba(220,38,38,0.28); }
  .kpi-icon { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .kpi-value { font-size:28px; font-weight:800; color:#fff; }

  /* ── Skeleton loader ── */
  .skeleton { background:linear-gradient(90deg,#E2E8F0 25%,#F1F5F9 50%,#E2E8F0 75%); background-size:200% 100%; animation:shimmer 1.4s infinite; border-radius:6px; }
  @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
  .skel-row { display:flex; align-items:center; gap:12px; padding:12px 14px; border-bottom:1px solid #F1F5F9; }
  .skel-cell { height:14px; border-radius:4px; }

  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; margin-bottom:18px; }
  .toolbar { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .toolbar-title { font-size:14px; font-weight:700; color:#0F172A; }
  .search-wrap { position:relative; }
  .search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:8px 12px 8px 34px; outline:none; width:260px; transition:all 0.15s; }
  .search-input:focus { background:#fff; border-color:#7C3AED; box-shadow:0 0 0 3px rgba(124,58,237,0.10); }

  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#F5F3FF; }
  .mono { font-family:'DM Mono',monospace; font-size:11.5px; }

  .badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }
  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:38px; margin-bottom:10px; }

  .score-bar-wrap { display:flex; align-items:center; gap:8px; }
  .score-bar { height:6px; border-radius:3px; background:#E2E8F0; flex:1; overflow:hidden; }
  .score-bar-fill { height:100%; border-radius:3px; transition:width 0.4s; }

  .tab-bar { display:flex; border-bottom:2px solid #E2E8F0; padding:0 20px; gap:4px; }
  .tab-btn { font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; padding:10px 14px; border:none; background:none; cursor:pointer; color:#64748B; border-bottom:2px solid transparent; margin-bottom:-2px; border-radius:6px 6px 0 0; transition:all 0.15s; }
  .tab-btn.active { color:#7C3AED; border-bottom-color:#7C3AED; background:#F5F3FF; }

  .decision-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; padding:16px 20px; }
  .decision-card { border:1px solid #E2E8F0; border-radius:11px; padding:14px; position:relative; transition:opacity 0.25s, transform 0.25s; }
  .decision-badge { display:inline-flex; align-items:center; font-size:10px; font-weight:700; padding:2px 8px; border-radius:5px; margin-bottom:8px; }
  .decision-score { font-size:22px; font-weight:800; color:#0F172A; margin-bottom:4px; }
  .decision-actions { font-size:11px; color:#64748B; line-height:1.6; }
  .decision-time { font-size:10px; color:#94A3B8; margin-top:6px; font-family:'DM Mono',monospace; }

  /* FIX 1 — permanently red delete icons */
  .btn-del-card {
    position:absolute; top:10px; right:10px;
    background:none; border:none; cursor:pointer;
    color:#DC2626;                   /* always red */
    padding:3px; border-radius:5px; display:flex; transition:all 0.12s;
  }
  .btn-del-card:hover { background:#FEE2E2; }

  .btn-del-row {
    background:#FEE2E2; border:none; cursor:pointer;
    color:#DC2626;                   /* always red */
    padding:4px; border-radius:5px; display:flex; transition:all 0.12s;
  }
  .btn-del-row:hover { background:#FECACA; }

  /* FIX 3 — smooth row slide-out */
  tr.deleting td {
    animation: rowSlideOut 0.26s ease forwards;
    pointer-events: none;
  }
  @keyframes rowSlideOut {
    to { opacity:0; transform:translateX(14px); padding-top:0; padding-bottom:0; font-size:0; border:none; }
  }

  /* FIX 3 — decision card fade-out */
  .decision-card.deleting {
    animation: cardFadeOut 0.26s ease forwards;
    pointer-events: none;
  }
  @keyframes cardFadeOut {
    to { opacity:0; transform:scale(0.94) translateY(6px); }
  }

  /* ── Toast ── */
  .cp-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; font-family:'DM Sans',sans-serif; }
  .toast-success { background:#059669; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  /* FIX 2 — modal overlay: always mounted, CSS-driven open/close — zero flash */
  .modal-overlay {
    position:fixed; top:64px; left:0; right:0; bottom:0;
    display:flex; align-items:center; justify-content:center;
    z-index:1000; padding:20px;
    background:rgba(15,23,42,0);
    backdrop-filter:blur(0px);
    pointer-events:none;
    transition: background 0.2s ease, backdrop-filter 0.2s ease;
  }
  .modal-overlay.open {
    background:rgba(15,23,42,0.48);
    backdrop-filter:blur(3px);
    pointer-events:all;
  }
  /* event modal keeps the old conditional render pattern — only confirm modal uses always-mounted */
  .modal-overlay.event-overlay {
    background:rgba(15,23,42,0.48);
    backdrop-filter:blur(3px);
    pointer-events:all;
  }

  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:520px; max-height:calc(100vh - 64px - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; background:linear-gradient(135deg,#4C1D95 0%,#7C3AED 100%); }
  .modal-hdr-left { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.16); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── Confirm box (inside always-mounted overlay) ── */
  .confirm-box {
    background:#fff; border-radius:16px; width:100%; max-width:400px;
    box-shadow:0 24px 60px rgba(0,0,0,0.22); overflow:hidden;
    transform:scale(0.96) translateY(8px); opacity:0;
    transition: transform 0.18s ease, opacity 0.18s ease;
  }
  .modal-overlay.open .confirm-box {
    transform:scale(1) translateY(0); opacity:1;
  }
  .confirm-hdr { padding:18px 24px; background:linear-gradient(135deg,#7F1D1D,#DC2626); display:flex; align-items:center; gap:12px; }
  .confirm-hdr-icon { width:36px; height:36px; border-radius:9px; background:rgba(255,255,255,0.18); display:flex; align-items:center; justify-content:center; font-size:17px; border:1px solid rgba(255,255,255,0.22); }
  .confirm-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .confirm-body { padding:18px 24px; font-size:13px; color:#475569; line-height:1.6; }
  .confirm-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; }

  .form-group { display:flex; flex-direction:column; gap:5px; margin-bottom:14px; }
  .form-label { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:10px 13px; width:100%; outline:none; transition:border 0.15s; }
  .form-input:focus, .form-select:focus { border-color:#7C3AED; box-shadow:0 0 0 3px rgba(124,58,237,0.10); }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }

  /* ── Buttons ── */
  .btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; position:relative; overflow:hidden; }
  .btn-primary:hover:not(:disabled) { filter:brightness(0.90); transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.65; cursor:not-allowed; transform:none !important; }
  .btn-purple { background:linear-gradient(135deg,#7C3AED,#0891B2); }
  .btn-danger  { background:linear-gradient(135deg,#7F1D1D,#DC2626); }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover:not(:disabled) { border-color:#94A3B8; background:#F8FAFC; }
  .btn-outline:disabled { opacity:0.55; cursor:not-allowed; }

  /* ── Spinner ── */
  .spinner { width:14px; height:14px; border:2.5px solid rgba(255,255,255,0.35); border-top-color:#fff; border-radius:50%; animation:spin 0.65s linear infinite; flex-shrink:0; }
  @keyframes spin { to{transform:rotate(360deg)} }
  .btn-saving-label { display:flex; align-items:center; gap:7px; }

  @media(max-width:700px) { .kpi-row{grid-template-columns:1fr 1fr;} .form-grid-2{grid-template-columns:1fr;} .decision-grid{grid-template-columns:1fr;} }
`;

const SCORE_COLOR = (score) => {
  if (score >= 80) return "#059669";
  if (score >= 20) return "#D97706";
  return "#DC2626";
};

const STATUS_STYLE = {
  HIGH:   { c: "#059669", bg: "#D1FAE5" },
  MEDIUM: { c: "#D97706", bg: "#FEF3C7" },
  LOW:    { c: "#DC2626", bg: "#FEE2E2" },
};

const DECISION_STYLE = {
  HIGH_INTENT:   { c: "#059669", bg: "#D1FAE5" },
  MEDIUM_INTENT: { c: "#D97706", bg: "#FEF3C7" },
  LOW_INTENT:    { c: "#DC2626", bg: "#FEE2E2" },
};

const IcoX = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IcoSearch = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IcoTrash = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4h6v2"/>
  </svg>
);

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`cp-toast toast-${type}`}>{type === "success" ? "✓" : "✕"} {msg}</div>;
}

function SkeletonRows({ count = 5 }) {
  return Array.from({ length: count }).map((_, i) => (
    <tr key={i}>
      {[80, 70, 130, 70, 110].map((w, j) => (
        <td key={j}><div className="skeleton skel-cell" style={{ width: w }} /></td>
      ))}
      <td><div className="skeleton skel-cell" style={{ width: 28 }} /></td>
    </tr>
  ));
}

const BLANK_FORM = { contactId: "", leadId: "", eventType: "", source: "", referenceId: "" };

export default function LeadScoring() {
  const [scores,    setScores]    = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [tab,       setTab]       = useState("scores");
  const [search,    setSearch]    = useState("");
  const [loading,   setLoading]   = useState(true);

  const [eventOpen,  setEventOpen]  = useState(false);
  const [eventForm,  setEventForm]  = useState(BLANK_FORM);
  const [saving,     setSaving]     = useState(false);

  const [deleteTarget,  setDeleteTarget]  = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [toast, setToast] = useState(null);
  const notify = useCallback((msg, type = "success") => setToast({ msg, type, key: Date.now() }), []);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [s, d] = await Promise.all([
        api.get("/lead-scoring"),
        api.get("/lead-scoring/decisions"),
      ]);
      setScores(s.data || []);
      setDecisions(d.data || []);
    } catch {
      setScores([]);
      setDecisions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submitEvent = async () => {
    if (!eventForm.contactId || !eventForm.eventType) {
      notify("Contact ID and Event Type are required", "error");
      return;
    }
    setSaving(true);
    setEventOpen(false);
    setEventForm(BLANK_FORM);
    try {
      await api.post("/lead-scoring/event", {
        ...eventForm,
        contactId: parseInt(eventForm.contactId),
        leadId: eventForm.leadId ? parseInt(eventForm.leadId) : null,
      });
      notify("Event recorded & score updated");
      load(true);
    } catch {
      notify("Failed to record event", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (type, id, label) => setDeleteTarget({ type, id, label });

  const executeDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeletingId(deleteTarget.id);
    await new Promise(r => setTimeout(r, 240));   

    try {
      const url = deleteTarget.type === "score"
        ? `/lead-scoring/${deleteTarget.id}`
        : `/lead-scoring/decisions/${deleteTarget.id}`;
      await api.delete(url);
      notify(`${deleteTarget.type === "score" ? "Score" : "Decision"} deleted`);
      if (deleteTarget.type === "score") {
        setScores(prev => prev.filter(s => s.id !== deleteTarget.id));
      } else {
        setDecisions(prev => prev.filter(d => d.id !== deleteTarget.id));
      }
    } catch {
      notify("Failed to delete", "error");
    } finally {
      setDeletingId(null);
      setDeleteLoading(false);
      setDeleteTarget(null);   // FIX 2: close overlay smoothly
    }
  };

  const filtered = scores.filter(s =>
    String(s.contactId || "").includes(search) ||
    String(s.leadId || "").includes(search) ||
    (s.status || "").toLowerCase().includes(search.toLowerCase())
  );

  const kpi = [
    { label: "Total Scored",  value: scores.length,                                    cls: "kpi-purple", icon: "🎯" },
    { label: "High Intent",   value: scores.filter(s => s.status === "HIGH").length,   cls: "kpi-green",  icon: "🔥" },
    { label: "Medium Intent", value: scores.filter(s => s.status === "MEDIUM").length, cls: "kpi-orange", icon: "📈" },
    { label: "Low Intent",    value: scores.filter(s => s.status === "LOW").length,    cls: "kpi-red",    icon: "❄️" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="ls-app">

        {/* ── Header ── */}
        <div className="ls-header">
          <div className="hdr-left">
            <div className="hdr-icon">🎯</div>
            <div>
              <div className="hdr-title">Lead Scoring Engine</div>
              <div className="hdr-sub">AI-powered engagement scoring &amp; decision engine (MOD-010 / MOD-011)</div>
            </div>
          </div>
          <button
            className="btn-primary btn-purple"
            onClick={() => { setEventForm(BLANK_FORM); setEventOpen(true); }}
            disabled={saving}
          >
            {saving
              ? <span className="btn-saving-label"><span className="spinner" /> Recording…</span>
              : "+ Record Event"
            }
          </button>
        </div>

        {/* ── KPI Row ── */}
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

        {/* ── Main Card ── */}
        <div className="main-card">
          <div className="tab-bar">
            {[["scores","🎯 Lead Scores"],["decisions","🤖 Decision Log"]].map(([k,l]) => (
              <button key={k} className={`tab-btn ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>

          {/* ── Scores Tab ── */}
          {tab === "scores" && (
            <>
              <div className="toolbar">
                <div className="search-wrap">
                  <span className="search-icon">{IcoSearch}</span>
                  <input
                    className="search-input"
                    placeholder="Search by contact/lead ID…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <span style={{ fontSize: 12, color: "#94A3B8" }}>
                  {loading ? "Loading…" : `${filtered.length} records`}
                </span>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Contact ID","Lead ID","Score","Status","Last Updated",""].map(h => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <SkeletonRows count={5} />
                    ) : filtered.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state">
                            <div className="empty-icon">🎯</div>
                            No scores yet. Record engagement events to start scoring.
                          </div>
                        </td>
                      </tr>
                    ) : filtered.map(s => {
                      const st  = STATUS_STYLE[s.status] || { c: "#64748B", bg: "#F3F4F6" };
                      const pct = Math.min(100, s.currentScore || 0);
                      return (
                        /* FIX 3: .deleting class triggers rowSlideOut animation */
                        <tr key={s.id} className={s.id === deletingId ? "deleting" : ""}>
                          <td className="mono">{s.contactId || "—"}</td>
                          <td className="mono">{s.leadId || "—"}</td>
                          <td>
                            <div className="score-bar-wrap">
                              <span style={{ fontWeight: 700, color: SCORE_COLOR(pct), minWidth: 32, fontSize: 13 }}>{pct}</span>
                              <div className="score-bar">
                                <div className="score-bar-fill" style={{ width: `${pct}%`, background: SCORE_COLOR(pct) }} />
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge" style={{ background: st.bg, color: st.c }}>
                              {s.status || "—"}
                            </span>
                          </td>
                          <td className="mono" style={{ fontSize: 11, color: "#94A3B8" }}>
                            {s.lastUpdated ? new Date(s.lastUpdated).toLocaleString() : "—"}
                          </td>
                          <td>
                            {/* FIX 1: btn-del-row already has color:#DC2626 always */}
                            <button
                              className="btn-del-row"
                              title="Delete score"
                              onClick={() => confirmDelete("score", s.id, `Contact ${s.contactId}`)}
                            >
                              {IcoTrash}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ── Decisions Tab ── */}
          {tab === "decisions" && (
            <>
              <div className="toolbar">
                <div className="toolbar-title">AI Decision Log</div>
                <span style={{ fontSize: 12, color: "#94A3B8" }}>
                  {loading ? "Loading…" : `${decisions.length} decisions`}
                </span>
              </div>
              {loading ? (
                <div style={{ padding: "16px 20px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} style={{ border: "1px solid #E2E8F0", borderRadius: 11, padding: 14 }}>
                        <div className="skeleton" style={{ height: 20, width: "60%", marginBottom: 10 }} />
                        <div className="skeleton" style={{ height: 28, width: "40%", marginBottom: 8 }} />
                        <div className="skeleton" style={{ height: 12, width: "80%", marginBottom: 6 }} />
                        <div className="skeleton" style={{ height: 12, width: "70%" }} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : decisions.length === 0 ? (
                <div className="empty-state"><div className="empty-icon">🤖</div>No decisions logged yet.</div>
              ) : (
                <div className="decision-grid">
                  {decisions.slice(0, 30).map(d => {
                    const ds = DECISION_STYLE[d.decision] || { c: "#64748B", bg: "#F3F4F6" };
                    return (
                      /* FIX 3: .deleting class triggers cardFadeOut animation */
                      <div key={d.id} className={`decision-card${d.id === deletingId ? " deleting" : ""}`}>
                        {/* FIX 1: btn-del-card now has color:#DC2626 always */}
                        <button
                          className="btn-del-card"
                          title="Delete decision"
                          onClick={() => confirmDelete("decision", d.id, `Decision #${d.id}`)}
                        >
                          {IcoTrash}
                        </button>
                        <span className="decision-badge" style={{ background: ds.bg, color: ds.c }}>{d.decision}</span>
                        <div className="decision-score">
                          {d.score ?? "—"}
                          <span style={{ fontSize: 12, fontWeight: 400, color: "#64748B" }}> pts</span>
                        </div>
                        <div style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>
                          Contact: {d.contactId || "—"} | Lead: {d.leadId || "—"}
                        </div>
                        <div className="decision-actions">{d.triggeredActions}</div>
                        <div className="decision-time">{d.timestamp ? new Date(d.timestamp).toLocaleString() : ""}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Record Event Modal (conditional render — no flash issue here) ── */}
        {eventOpen && (
          <div className="modal-overlay event-overlay" onClick={e => e.target === e.currentTarget && setEventOpen(false)}>
            <div className="modal-box">
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">⚡</div>
                  <div style={{ color: "#fff" }}>
                    <div className="modal-hdr-title">Record Engagement Event</div>
                  </div>
                </div>
                <button className="modal-close" onClick={() => setEventOpen(false)}>{IcoX}</button>
              </div>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Contact ID <span className="req">*</span></label>
                    <input
                      className="form-input" type="number" placeholder="Contact ID"
                      value={eventForm.contactId}
                      onChange={e => setEventForm(p => ({ ...p, contactId: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Lead ID</label>
                    <input
                      className="form-input" type="number" placeholder="Lead ID (optional)"
                      value={eventForm.leadId}
                      onChange={e => setEventForm(p => ({ ...p, leadId: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Event Type <span className="req">*</span></label>
                    <select
                      className="form-select"
                      value={eventForm.eventType}
                      onChange={e => setEventForm(p => ({ ...p, eventType: e.target.value }))}
                    >
                      <option value="">Select event</option>
                      <option value="OPEN">OPEN (+10)</option>
                      <option value="CLICK">CLICK (+20)</option>
                      <option value="REPLY">REPLY (+100)</option>
                      <option value="NO_ENGAGEMENT">NO_ENGAGEMENT (−5)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Source</label>
                    <select
                      className="form-select"
                      value={eventForm.source}
                      onChange={e => setEventForm(p => ({ ...p, source: e.target.value }))}
                    >
                      <option value="">Select source</option>
                      <option value="EMAIL">EMAIL</option>
                      <option value="WHATSAPP">WHATSAPP</option>
                      <option value="CAMPAIGN">CAMPAIGN</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Reference ID</label>
                  <input
                    className="form-input" placeholder="Email ID / Message ID"
                    value={eventForm.referenceId}
                    onChange={e => setEventForm(p => ({ ...p, referenceId: e.target.value }))}
                  />
                </div>
                <div style={{ background: "#F5F3FF", border: "1px solid #DDD6FE", borderRadius: 9, padding: "10px 14px", fontSize: 12, color: "#7C3AED" }}>
                  ℹ️ Score thresholds: <strong>HIGH ≥80</strong> → Stop sequence + Create CRM Lead | <strong>MEDIUM ≥20</strong> → Continue | <strong>LOW &lt;20</strong> → Drop/Nurture
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setEventOpen(false)}>Cancel</button>
                <button className="btn-primary btn-purple" onClick={submitEvent} disabled={saving}>
                  {saving
                    ? <span className="btn-saving-label"><span className="spinner" /> Recording…</span>
                    : "Record Event"
                  }
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FIX 2 — Delete Confirm: always mounted, .open class drives overlay + box animation — zero flash */}
        <div
          className={`modal-overlay${deleteTarget ? " open" : ""}`}
          onClick={e => e.target === e.currentTarget && !deleteLoading && setDeleteTarget(null)}
        >
          <div className="confirm-box">
            <div className="confirm-hdr">
              <div className="confirm-hdr-icon">🗑️</div>
              <div className="confirm-hdr-title">Delete Confirmation</div>
            </div>
            <div className="confirm-body">
              {deleteTarget
                ? `Are you sure you want to delete ${deleteTarget.label}? This action cannot be undone.`
                : ""}
            </div>
            <div className="confirm-footer">
              <button className="btn-outline" onClick={() => setDeleteTarget(null)} disabled={deleteLoading}>
                Cancel
              </button>
              <button className="btn-primary btn-danger" onClick={executeDelete} disabled={deleteLoading}>
                {deleteLoading
                  ? <span className="btn-saving-label"><span className="spinner" /> Deleting…</span>
                  : <span className="btn-saving-label">{IcoTrash} Delete</span>
                }
              </button>
            </div>
          </div>
        </div>

        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </>
  );
}