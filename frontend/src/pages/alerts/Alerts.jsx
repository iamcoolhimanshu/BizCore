import React, { useEffect, useState, useCallback } from "react";
import api from "../../api/api";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body, #root { font-family:'DM Sans',sans-serif; background:#EEF2F7; min-height:100vh; color:#0F172A; }
  .al-app { padding:28px; max-width:1380px; margin:0 auto; }

  /* Header */
  .al-header { background:linear-gradient(135deg,#DC2626 0%,#D97706 55%,#F59E0B 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; box-shadow:0 8px 32px rgba(220,38,38,0.28); position:relative; overflow:hidden; }
  .al-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .hdr-left { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }

  /* KPI */
  .kpi-row { display:grid; grid-template-columns:repeat(5,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card { border-radius:13px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-red    { background:linear-gradient(135deg,#7F1D1D,#DC2626); box-shadow:0 4px 16px rgba(220,38,38,0.28); }
  .kpi-orange { background:linear-gradient(135deg,#92400E,#F59E0B); box-shadow:0 4px 16px rgba(245,158,11,0.28); }
  .kpi-blue   { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 16px rgba(37,99,235,0.28); }
  .kpi-green  { background:linear-gradient(135deg,#14532D,#22C55E); box-shadow:0 4px 16px rgba(34,197,94,0.28); }
  .kpi-purple { background:linear-gradient(135deg,#4C1D95,#7C3AED); box-shadow:0 4px 16px rgba(124,58,237,0.28); }
  .kpi-icon { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .kpi-value { font-size:28px; font-weight:800; color:#fff; }

  /* Main card */
  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .toolbar { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .filter-bar { display:flex; gap:6px; flex-wrap:wrap; }
  .filter-btn { font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; padding:5px 12px; border-radius:7px; border:1.5px solid #E2E8F0; color:#64748B; background:#fff; cursor:pointer; transition:all 0.12s; }
  .filter-btn.active        { background:#EFF6FF; border-color:#2563EB; color:#1E3A8A; }
  .filter-btn.active.unread { background:#FEE2E2; border-color:#DC2626; color:#7F1D1D; }
  .filter-btn.active.high   { background:#FEF3C7; border-color:#F59E0B; color:#92400E; }
  .filter-btn.active.crit   { background:#F3E8FF; border-color:#7C3AED; color:#4C1D95; }
  .filter-btn.active.esc    { background:#FFF1F2; border-color:#E11D48; color:#9F1239; }
  .filter-btn.active.done   { background:#D1FAE5; border-color:#059669; color:#14532D; }

  /* Alert list */
  .alert-list { display:flex; flex-direction:column; }
  .alert-row { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:flex-start; gap:14px; transition:background 0.12s; }
  .alert-row:last-child { border-bottom:none; }
  .alert-row:hover { background:#FFF7ED; }
  .alert-row.read { opacity:0.6; }
  .alert-row.critical-row { border-left:3px solid #7C3AED; background:#FAFAFA; }
  .alert-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; margin-top:5px; }
  .alert-body { flex:1; min-width:0; }
  .alert-type { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.07em; margin-bottom:3px; }
  .alert-msg  { font-size:13px; color:#1E293B; line-height:1.5; word-break:break-word; }
  .alert-meta { font-size:11px; color:#94A3B8; margin-top:6px; display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
  .alert-actions { display:flex; gap:5px; flex-shrink:0; flex-wrap:wrap; justify-content:flex-end; }
  .act-btn { font-family:'DM Sans',sans-serif; font-size:10px; font-weight:700; padding:4px 10px; border-radius:6px; border:1.5px solid; cursor:pointer; transition:all 0.12s; background:#fff; white-space:nowrap; }
  .act-read { border-color:#CBD5E1; color:#64748B; }
  .act-read:hover { background:#F8FAFC; }
  .act-ack  { border-color:#059669; color:#059669; }
  .act-ack:hover { background:#D1FAE5; }
  .act-resolve { border-color:#2563EB; color:#2563EB; }
  .act-resolve:hover { background:#EFF6FF; }
  .act-esc  { border-color:#7C3AED; color:#7C3AED; }
  .act-esc:hover { background:#F3E8FF; }
  .act-del  { border-color:#DC2626; color:#DC2626; }
  .act-del:hover { background:#FEE2E2; }

  /* Badges */
  .badge { display:inline-flex; align-items:center; font-size:10px; font-weight:700; padding:2px 8px; border-radius:5px; white-space:nowrap; }
  .channel-pill { display:inline-flex; align-items:center; gap:3px; font-size:9.5px; font-weight:600; padding:2px 7px; border-radius:5px; background:#F1F5F9; color:#475569; }

  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:38px; margin-bottom:10px; }

  /* Escalate modal */
  .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:2000; display:flex; align-items:center; justify-content:center; }
  .modal-box { background:#fff; border-radius:16px; padding:28px; width:360px; box-shadow:0 20px 60px rgba(0,0,0,0.2); }
  .modal-title { font-size:16px; font-weight:800; margin-bottom:16px; color:#0F172A; }
  .modal-input { width:100%; padding:10px 12px; border:1.5px solid #E2E8F0; border-radius:8px; font-family:'DM Sans',sans-serif; font-size:13px; outline:none; margin-bottom:14px; }
  .modal-input:focus { border-color:#7C3AED; }
  .modal-actions { display:flex; gap:8px; justify-content:flex-end; }
  .modal-cancel { font-family:'DM Sans',sans-serif; font-size:12px; font-weight:600; padding:8px 16px; border-radius:8px; border:1.5px solid #E2E8F0; color:#64748B; background:#fff; cursor:pointer; }
  .modal-confirm { font-family:'DM Sans',sans-serif; font-size:12px; font-weight:700; padding:8px 16px; border-radius:8px; border:none; background:#7C3AED; color:#fff; cursor:pointer; }

  /* Toast */
  .cp-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  @media(max-width:900px) { .kpi-row{grid-template-columns:repeat(3,1fr);} }
  @media(max-width:600px) { .kpi-row{grid-template-columns:1fr 1fr;} .al-app{padding:14px;} }
`;

// ---------- Severity config ----------
const SEV = {
  CRITICAL: { c: "#7C3AED", bg: "#F3E8FF", dot: "#7C3AED", label: "CRITICAL" },
  HIGH:     { c: "#DC2626", bg: "#FEE2E2", dot: "#DC2626", label: "HIGH" },
  MEDIUM:   { c: "#D97706", bg: "#FEF3C7", dot: "#F59E0B", label: "MEDIUM" },
  LOW:      { c: "#2563EB", bg: "#EFF6FF", dot: "#2563EB", label: "LOW" },
};

// ---------- Type icons ----------
const TYPE_ICON = {
  HIGH_SCORE:       "🔥",
  REPLY_RECEIVED:   "💬",
  INACTIVITY:       "❄️",
  TASK_OVERDUE:     "⏰",
  CRM_OPPORTUNITY:  "📋",
  SEQUENCE_FAILURE: "⚠️",
  SLA_BREACH:       "🚨",
  COMPLIANCE:       "🚫",
  SYSTEM:           "⚙️",
};

// ---------- Channel icons ----------
const CHANNEL_ICON = { IN_APP: "🔔", EMAIL: "📧", WHATSAPP: "💬", PUSH: "📱" };

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`cp-toast toast-${type}`}>{type === "success" ? "✓" : "✕"} {msg}</div>;
}

function EscalateModal({ alertId, onClose, onDone }) {
  const [uid, setUid] = useState("");
  const submit = async () => {
    if (!uid) return;
    try {
      await api.put(`/alerts/${alertId}/escalate`, { escalateToUserId: Number(uid) });
      onDone();
      onClose();
    } catch { onDone("error"); onClose(); }
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-title">🔺 Escalate Alert</div>
        <input
          className="modal-input"
          placeholder="Enter User ID to escalate to..."
          value={uid}
          onChange={e => setUid(e.target.value)}
          type="number"
        />
        <div className="modal-actions">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button className="modal-confirm" onClick={submit}>Escalate</button>
        </div>
      </div>
    </div>
  );
}

export default function Alerts() {
  const [alerts,  setAlerts]  = useState([]);
  const [filter,  setFilter]  = useState("ALL");
  const [toast,   setToast]   = useState(null);
  const [escalateModal, setEscalateModal] = useState(null); // alertId

  const notify = (msg, type = "success") => setToast({ msg, type, key: Date.now() });

  const load = useCallback(async () => {
    try { const r = await api.get("/alerts"); setAlerts(r.data || []); }
    catch { setAlerts([]); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const markRead    = async (id) => { try { await api.put(`/alerts/${id}/read`); load(); } catch { notify("Failed", "error"); } };
  const acknowledge = async (id) => { try { await api.put(`/alerts/${id}/acknowledge`); notify("Acknowledged ✓"); load(); } catch { notify("Failed", "error"); } };
  const resolve     = async (id) => { try { await api.put(`/alerts/${id}/resolve`); notify("Resolved ✓"); load(); } catch { notify("Failed", "error"); } };
  const deleteAlert = async (id) => { try { await api.delete(`/alerts/${id}`); notify("Alert dismissed", "warning"); load(); } catch { notify("Failed", "error"); } };

  const FILTERS = [
    ["ALL",       "All",          ""],
    ["UNREAD",    "Unread",       "unread"],
    ["HIGH",      "High",         "high"],
    ["CRITICAL",  "Critical",     "crit"],
    ["ESCALATED", "Escalated",    "esc"],
    ["ACKNOWLEDGED", "Done",      "done"],
  ];

  const filtered = alerts.filter(a => {
    if (filter === "UNREAD")       return a.status === "UNREAD";
    if (filter === "HIGH")         return a.severity === "HIGH";
    if (filter === "CRITICAL")     return a.severity === "CRITICAL";
    if (filter === "ESCALATED")    return a.escalated === true;
    if (filter === "ACKNOWLEDGED") return a.status === "ACKNOWLEDGED";
    return true;
  });

  const kpi = [
    { label: "Total Alerts",  value: alerts.length,                                         cls: "kpi-blue",   icon: "🔔" },
    { label: "Unread",        value: alerts.filter(a => a.status === "UNREAD").length,       cls: "kpi-red",    icon: "🔴" },
    { label: "High Priority", value: alerts.filter(a => a.severity === "HIGH").length,       cls: "kpi-orange", icon: "🔥" },
    { label: "Critical",      value: alerts.filter(a => a.severity === "CRITICAL").length,   cls: "kpi-purple", icon: "🚨" },
    { label: "Acknowledged",  value: alerts.filter(a => a.status === "ACKNOWLEDGED").length, cls: "kpi-green",  icon: "✅" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="al-app">

        {/* Header */}
        <div className="al-header">
          <div className="hdr-left">
            <div className="hdr-icon">🔔</div>
            <div>
              <div className="hdr-title">Alerts & Notifications</div>
              <div className="hdr-sub">Real-time engagement alerts and action signals — MOD-014</div>
            </div>
          </div>
          <span className="badge" style={{ background:"rgba(255,255,255,0.22)", color:"#fff", fontSize:13, padding:"6px 14px" }}>
            {alerts.filter(a => a.status === "UNREAD").length} unread
          </span>
        </div>

        {/* KPI row */}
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

        {/* Main card */}
        <div className="main-card">
          <div className="toolbar">
            <div className="filter-bar">
              {FILTERS.map(([v, l, cls]) => (
                <button
                  key={v}
                  className={`filter-btn ${filter === v ? `active ${cls}` : ""}`}
                  onClick={() => setFilter(v)}
                >{l}</button>
              ))}
            </div>
            <span style={{ fontSize:12, color:"#94A3B8" }}>{filtered.length} alert{filtered.length !== 1 ? "s" : ""}</span>
          </div>

          <div className="alert-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔔</div>
                No alerts in this category.
              </div>
            ) : filtered.map(a => {
              const sev = SEV[a.severity] || SEV.LOW;
              const isRead = a.status !== "UNREAD";
              const isCritical = a.severity === "CRITICAL";
              const channels = [
                ...(["MEDIUM","HIGH","CRITICAL"].includes(a.severity) ? ["IN_APP","EMAIL"] : ["IN_APP"]),
                ...(isCritical ? ["WHATSAPP"] : []),
              ];

              return (
                <div key={a.id} className={`alert-row ${isRead ? "read" : ""} ${isCritical ? "critical-row" : ""}`}>
                  <div className="alert-dot" style={{ background: sev.dot }} />
                  <div className="alert-body">
                    {/* Type row */}
                    <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:4, flexWrap:"wrap" }}>
                      <span style={{ fontSize:15 }}>{TYPE_ICON[a.type] || "🔔"}</span>
                      <span className="alert-type" style={{ color: sev.c }}>
                        {(a.type || "").replace(/_/g, " ")}
                      </span>
                      <span className="badge" style={{ background: sev.bg, color: sev.c, fontSize:9 }}>
                        {sev.label}
                      </span>
                      {a.status === "UNREAD" && (
                        <span className="badge" style={{ background:"#FEE2E2", color:"#DC2626", fontSize:9 }}>NEW</span>
                      )}
                      {a.status === "ACKNOWLEDGED" && (
                        <span className="badge" style={{ background:"#D1FAE5", color:"#059669", fontSize:9 }}>✓ DONE</span>
                      )}
                      {a.status === "RESOLVED" && (
                        <span className="badge" style={{ background:"#EFF6FF", color:"#2563EB", fontSize:9 }}>RESOLVED</span>
                      )}
                      {a.escalated && (
                        <span className="badge" style={{ background:"#F3E8FF", color:"#7C3AED", fontSize:9 }}>🔺 ESCALATED</span>
                      )}
                    </div>

                    {/* Message */}
                    <div className="alert-msg">{a.message}</div>

                    {/* Meta */}
                    <div className="alert-meta">
                      {a.sourceModule && (
                        <span style={{ fontWeight:600, color:"#475569", fontSize:10 }}>
                          📦 {a.sourceModule}
                        </span>
                      )}
                      {a.contactId     && <span>Contact: {a.contactId}</span>}
                      {a.leadId        && <span>Lead: {a.leadId}</span>}
                      {a.campaignId    && <span>Campaign: {a.campaignId}</span>}
                      {a.taskId        && <span>Task: {a.taskId}</span>}
                      {a.createdAt     && <span>{new Date(a.createdAt).toLocaleString()}</span>}
                      {a.actionUrl && (
                        <a href={a.actionUrl} style={{ color:"#2563EB", textDecoration:"none", fontWeight:600 }}>
                          → View
                        </a>
                      )}
                      {/* Channel pills */}
                      <span style={{ display:"flex", gap:4 }}>
                        {channels.map(ch => (
                          <span key={ch} className="channel-pill">
                            {CHANNEL_ICON[ch] || "•"} {ch}
                          </span>
                        ))}
                      </span>
                      {a.escalated && a.escalationLevel > 0 && (
                        <span style={{ color:"#7C3AED", fontWeight:600, fontSize:10 }}>
                          Escalation lvl {a.escalationLevel}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="alert-actions">
                    {!isRead && (
                      <button className="act-btn act-read" onClick={() => markRead(a.id)}>Mark Read</button>
                    )}
                    {a.status !== "ACKNOWLEDGED" && a.status !== "RESOLVED" && (
                      <button className="act-btn act-ack" onClick={() => acknowledge(a.id)}>Acknowledge</button>
                    )}
                    {a.status === "ACKNOWLEDGED" && (
                      <button className="act-btn act-resolve" onClick={() => resolve(a.id)}>Resolve</button>
                    )}
                    {!a.escalated && (a.severity === "HIGH" || isCritical) && (
                      <button className="act-btn act-esc" onClick={() => setEscalateModal(a.id)}>
                        🔺 Escalate
                      </button>
                    )}
                    <button className="act-btn act-del" onClick={() => deleteAlert(a.id)}>Dismiss</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Escalate modal */}
        {escalateModal && (
          <EscalateModal
            alertId={escalateModal}
            onClose={() => setEscalateModal(null)}
            onDone={(err) => {
              if (err) notify("Escalation failed", "error");
              else { notify("Alert escalated 🔺"); load(); }
            }}
          />
        )}

        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </>
  );
}