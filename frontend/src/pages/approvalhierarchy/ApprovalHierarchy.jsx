import React, { useState, useEffect, useCallback } from "react";
import api from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = {
  plus: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  edit: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
  trash: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>,
  x: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  back: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.3"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>,
  spin: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg>,
  tree: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="4" r="2.2" /><circle cx="5" cy="14" r="2.2" /><circle cx="19" cy="14" r="2.2" /><circle cx="5" cy="21" r="1.7" /><circle cx="19" cy="21" r="1.7" /><path d="M12 6.2V10M12 10 5 12.2M12 10l7 2.2M5 16.2V19M19 16.2V19" /></svg>,
  code: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>,
  save: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>,
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }
  .app { padding: 28px; width: 100%; }

  .header-banner {
    background: linear-gradient(135deg, #9D174D 0%, #DB2777 45%, #EC4899 75%, #831843 100%);
    border-radius: 16px; padding: 28px 32px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden; margin-bottom: 24px;
    box-shadow: 0 8px 32px rgba(219,39,119,0.28);
  }
  .header-banner::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .header-left { display:flex; align-items:center; gap:16px; }
  .header-icon-wrap { width:52px; height:52px; background:rgba(255,255,255,0.15); border-radius:14px; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.2); font-size:24px; }
  .header-title { font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.3px; line-height:1.2; }
  .header-sub { font-size:13px; color:rgba(255,255,255,0.72); margin-top:3px; }
  .header-right { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }
  .btn-new { background:#fff; color:#9D174D; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:10px 20px; border-radius:10px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.18s; box-shadow:0 2px 8px rgba(0,0,0,0.12); }
  .btn-new:hover { transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,0.16); }
  .btn-ghost-white { background:rgba(255,255,255,0.14); color:#fff; border:1px solid rgba(255,255,255,0.35); font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 16px; border-radius:10px; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.18s; }
  .btn-ghost-white:hover { background:rgba(255,255,255,0.24); }

  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .info-alert { margin:16px 20px 0; padding:10px 14px; background:#FDF2F8; border:1px solid #FBCFE8; border-radius:8px; font-size:12px; color:#9D174D; }

  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:12px 20px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:13px 20px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FDF9FB; }

  .badge { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .badge-green  { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .badge-slate  { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .badge-pink   { background:#FDF2F8; color:#9D174D; border:1px solid #FBCFE8; }

  .actions-cell { display:flex; gap:4px; }
  .btn-icon-sm { background:none; border:1px solid #E2E8F0; color:#64748B; border-radius:7px; padding:6px; cursor:pointer; display:flex; align-items:center; transition:all 0.12s; }
  .btn-icon-sm:hover { background:#F1F5F9; color:#0F172A; }
  .btn-icon-sm.danger:hover { background:#FEF2F2; color:#DC2626; border-color:#FECACA; }

  .toggle-input { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:20px; position:relative; cursor:pointer; transition:background 0.2s; outline:none; }
  .toggle-input:checked { background:#DB2777; }
  .toggle-input::after { content:''; position:absolute; top:3px; left:3px; width:14px; height:14px; background:#fff; border-radius:50%; transition:transform 0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.2); }
  .toggle-input:checked::after { transform:translateX(16px); }

  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:36px; margin-bottom:10px; }
  .loading-state { display:flex; align-items:center; justify-content:center; gap:8px; padding:52px 20px; color:#94A3B8; font-size:13px; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .spin { animation:spin 0.8s linear infinite; display:inline-flex; }

  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .form-input, .form-select, textarea.form-input {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A;
    background:#fff; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:10px 13px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s;
  }
  .form-input:focus, .form-select:focus { border-color:#DB2777; box-shadow:0 0 0 3px rgba(219,39,119,0.10); }

  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.45); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:480px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-header { padding:20px 24px 16px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; }
  .modal-header-left { display:flex; align-items:center; gap:12px; }
  .modal-icon { width:40px; height:40px; background:linear-gradient(135deg,#DB2777,#EC4899); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; color:#fff; }
  .modal-title { font-size:15px; font-weight:700; color:#0F172A; }
  .modal-sub { font-size:12px; color:#64748B; margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:#94A3B8; display:flex; padding:4px; border-radius:6px; transition:all 0.12s; }
  .modal-close:hover { background:#F1F5F9; color:#0F172A; }
  .modal-body { padding:20px 24px; display:flex; flex-direction:column; gap:14px; }
  .modal-footer { padding:14px 24px; border-top:1px solid #F1F5F9; display:flex; justify-content:flex-end; gap:10px; background:#FAFBFC; }

  .btn-primary { background:#DB2777; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { background:#BE185D; transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  .btn-danger { background:#DC2626; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; transition:all 0.15s; }
  .btn-danger:hover { background:#B91C1C; }

  .del-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1200; backdrop-filter:blur(4px); padding:20px; }
  .del-modal-box { background:#fff; border-radius:16px; width:100%; max-width:400px; box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; }
  .del-modal-top { padding:24px 24px 16px; display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center; }
  .del-modal-icon { width:52px; height:52px; border-radius:50%; background:#FEF2F2; display:flex; align-items:center; justify-content:center; }
  .del-modal-icon svg { color:#DC2626; }
  .del-modal-title { font-size:16px; font-weight:700; color:#0F172A; }
  .del-modal-msg { font-size:13px; color:#64748B; line-height:1.55; }
  .del-modal-footer { padding:14px 24px 20px; display:flex; justify-content:center; gap:10px; }

  .toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.14); animation:toastIn 0.22s ease; }
  @keyframes toastIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .toast.success { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; }
  .toast.error   { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }

  /* ── Tree Builder (Organogram-style) ── */
  .builder-toolbar { display:flex; align-items:center; justify-content:space-between; padding:16px 20px; border-bottom:1px solid #F1F5F9; background:#FAFBFC; }
  .builder-toolbar-left { display:flex; align-items:center; gap:12px; }
  .builder-hname { font-size:15px; font-weight:800; color:#0F172A; }
  .builder-hdesc { font-size:12px; color:#94A3B8; margin-top:1px; }
  .builder-body { display:flex; min-height:480px; }
  .builder-canvas { flex:1; padding:32px; overflow:auto; background:
      radial-gradient(circle, #E2E8F0 1px, transparent 1px) 0 0/18px 18px; }
  .builder-side { width:340px; border-left:1px solid #F1F5F9; padding:20px; background:#FAFBFC; overflow-y:auto; }
  .side-title { font-size:11px; font-weight:800; color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:14px; }

  .node-row { display:flex; align-items:flex-start; gap:0; position:relative; }
  .node-children { display:flex; flex-direction:column; gap:10px; margin-left:36px; padding-left:20px; border-left:2px dashed #E2E8F0; position:relative; }
  .node-card { display:flex; align-items:center; gap:10px; background:#fff; border:1.5px solid #E2E8F0; border-radius:12px; padding:10px 14px; min-width:210px; box-shadow:0 1px 4px rgba(0,0,0,0.04); position:relative; margin-bottom:10px; }
  .node-card.root { border-color:#DB2777; background:#FDF2F8; }
  .node-card:hover { border-color:#F472B6; box-shadow:0 3px 10px rgba(219,39,119,0.12); }
  .node-avatar { width:34px; height:34px; border-radius:9px; background:linear-gradient(135deg,#DB2777,#EC4899); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:13px; flex-shrink:0; }
  .node-card.root .node-avatar { background:linear-gradient(135deg,#9D174D,#DB2777); }
  .node-name { font-size:13px; font-weight:700; color:#0F172A; line-height:1.3; }
  .node-role { font-size:11px; color:#94A3B8; }
  .node-actions { display:flex; gap:2px; margin-left:auto; }
  .node-actions button { background:none; border:none; cursor:pointer; padding:4px; border-radius:6px; color:#94A3B8; display:flex; }
  .node-actions button:hover { background:#F1F5F9; color:#DB2777; }

  .add-node-inline { display:flex; align-items:center; gap:6px; font-size:12px; color:#DB2777; font-weight:700; cursor:pointer; padding:8px 12px; border:1.5px dashed #F9A8D4; border-radius:10px; background:#FDF2F8; margin-top:4px; width:fit-content; }
  .add-node-inline:hover { background:#FCE7F3; }

  .json-view { background:#0F172A; color:#A5F3FC; font-family:'DM Mono',monospace; font-size:11.5px; line-height:1.6; padding:16px; border-radius:10px; white-space:pre-wrap; word-break:break-word; max-height:400px; overflow:auto; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  @media (max-width:900px) { .builder-body { flex-direction:column; } .builder-side { width:100%; border-left:none; border-top:1px solid #F1F5F9; } }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Badge({ children, color = "slate" }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}
function LoadingState() {
  return <div className="loading-state"><span className="spin">{Icon.spin}</span> Loading...</div>;
}
function Toast({ msg, severity, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast ${severity}`}>{msg}</div>;
}
function useNotify() {
  const [toast, setToast] = useState(null);
  const notify = (msg, severity = "success") => setToast({ msg, severity });
  const close = () => setToast(null);
  return { toast, notify, close };
}
function uid() { return Math.random().toString(36).slice(2, 10); }

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function plusOneYearISO() {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

function emptyStructure() {
  return { nodes: [] };
}

function EmployeePicker({ options, excludeIds, onPick, loading, disabled, roleFilter, levelFilter }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const norm = (s) => String(s || "").trim().toLowerCase();
  const filtered = options
    .filter(u => !excludeIds.includes(u.userId))
    .filter(u => {
      if (!roleFilter) return true;
      const target = norm(roleFilter);
      if (u.roleMasterName && norm(u.roleMasterName) === target) return true;
      if (u.role && norm(u.role) === target) return true;
      if (Array.isArray(u.roles) && u.roles.some(r => norm(r?.name || r) === target)) return true;
      return false;
    })
    .filter(u => !levelFilter || norm(u.level) === norm(levelFilter))
    .filter(u => !q || (u.fullName || u.email || "").toLowerCase().includes(q.toLowerCase()));

  if (disabled) return null;

  return (
    <div style={{ position: "relative" }}>
      <div className="form-input" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", color: "#94A3B8" }} onClick={() => setOpen(o => !o)}>
        <span>Choose</span>
        <span style={{ fontSize: 11 }}>▾</span>
      </div>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "#fff", border: "1px solid #E2E8F0", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 20, maxHeight: 260, overflowY: "auto" }}>
          <div style={{ padding: 10, borderBottom: "1px solid #F1F5F9" }}>
            <input className="form-input" placeholder="Search for a person" value={q} onChange={e => setQ(e.target.value)} autoFocus style={{ padding: "8px 10px" }} />
          </div>
          {loading && <div style={{ padding: 14, fontSize: 12.5, color: "#94A3B8" }}>Loading…</div>}
          {!loading && filtered.length === 0 && <div style={{ padding: 14, fontSize: 12.5, color: "#94A3B8" }}>No matching employees.</div>}
          {!loading && filtered.slice(0, 30).map(u => (
            <div key={u.userId} onClick={() => { onPick(u); setQ(""); setOpen(false); }}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", cursor: "pointer" }}
              onMouseDown={e => e.preventDefault()}
              onMouseOver={e => e.currentTarget.style.background = "#FDF2F8"} onMouseOut={e => e.currentTarget.style.background = "transparent"}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#DB2777,#EC4899)", color: "#fff", fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {(u.fullName || u.email || "?").charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{u.fullName || u.email}</div>
                {(u.roleMasterName || u.role || u.designation) && <div style={{ fontSize: 11, color: "#94A3B8" }}>{u.roleMasterName || u.role || u.designation}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


function AssignToPicker({ options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const selected = options.find(o => String(o.id) === String(value));
  const filtered = options.filter(o => !q || o.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div style={{ position: "relative" }}>
      <div className="form-input" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }} onClick={() => setOpen(o => !o)}>
        <span style={{ color: selected ? "#0F172A" : "#94A3B8" }}>{selected ? selected.name : "Search for a person"}</span>
        <span style={{ fontSize: 11, color: "#94A3B8" }}>▾</span>
      </div>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "#fff", border: "1px solid #E2E8F0", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 20, maxHeight: 240, overflowY: "auto" }}>
          <div style={{ padding: 10, borderBottom: "1px solid #F1F5F9" }}>
            <input className="form-input" placeholder="Search for a person" value={q} onChange={e => setQ(e.target.value)} autoFocus style={{ padding: "8px 10px" }} />
          </div>
          <div onClick={() => { onChange(""); setOpen(false); }} onMouseDown={e => e.preventDefault()}
            style={{ padding: "9px 12px", cursor: "pointer", fontSize: 12.5, color: "#94A3B8", fontStyle: "italic" }}
            onMouseOver={e => e.currentTarget.style.background = "#FDF2F8"} onMouseOut={e => e.currentTarget.style.background = "transparent"}>
            None — place at top of hierarchy
          </div>
          {filtered.length === 0 && <div style={{ padding: 14, fontSize: 12.5, color: "#94A3B8" }}>No one added yet.</div>}
          {filtered.map(o => (
            <div key={o.id} onClick={() => { onChange(String(o.id)); setQ(""); setOpen(false); }}
              onMouseDown={e => e.preventDefault()}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", cursor: "pointer" }}
              onMouseOver={e => e.currentTarget.style.background = "#FDF2F8"} onMouseOut={e => e.currentTarget.style.background = "transparent"}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#9D174D,#DB2777)", color: "#fff", fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {o.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{o.name}</div>
                {o.role && <div style={{ fontSize: 11, color: "#94A3B8" }}>{o.role}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function HierarchyTreeBuilder({ hierarchy, onBack, notify }) {
  const [structure, setStructure] = useState(emptyStructure());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [nodeModal, setNodeModal] = useState(null); // { mode: "add"|"edit", parentId, node? }
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    api.get(`/HierarchyMaster/${hierarchy.id}`)
      .then(res => {
        let parsed = emptyStructure();
        if (res.data?.structureJson) {
          try { parsed = JSON.parse(res.data.structureJson); } catch { parsed = emptyStructure(); }
        }
        if (!parsed.nodes) parsed.nodes = [];
        setStructure(parsed);
      })
      .catch(() => notify("Failed to load hierarchy structure.", "error"))
      .finally(() => setLoading(false));
  }, [hierarchy.id]);

  useEffect(() => { load(); }, [load]);

  // Users list (real people-master available in this app) — powers the
  // "Select Employee" and "Assign to" searchable pickers below.
  const [userOptions, setUserOptions] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  useEffect(() => {
    setUsersLoading(true);
    api.get("/api/manage-users")
      .then(({ data }) => setUserOptions(Array.isArray(data) ? data : []))
      .catch(() => setUserOptions([]))
      .finally(() => setUsersLoading(false));
  }, []);

  // Role Master / Level Master — used purely as filters to narrow down the
  // Select Employee list below; neither value is persisted to the hierarchy.
  const [roleOptions, setRoleOptions] = useState([]);
  const [levelOptions, setLevelOptions] = useState([]);
  useEffect(() => {
    api.get("/RoleMaster/active").then(({ data }) => setRoleOptions(Array.isArray(data) ? data : [])).catch(() => setRoleOptions([]));
    api.get("/LevelMaster/active").then(({ data }) => setLevelOptions(Array.isArray(data) ? data : [])).catch(() => setLevelOptions([]));
  }, []);

  const rootNodes = structure.nodes.filter(n => !n.parentId);
  const childrenOf = (id) => structure.nodes.filter(n => n.parentId != null && String(n.parentId) === String(id));
  const allNodesFlat = structure.nodes; // used as "senior / assign to" choices

  const emptyAssignForm = () => ({ employees: [], roleFilter: "", levelFilter: "", fromDate: todayISO(), toDate: plusOneYearISO(), assignToNodeId: "" });

  // parentId here = the node this whole assign-panel opened from (organogram
  // context), i.e. "add report under X" — kept only to preselect Assign to.
  const openAddNode = (parentId) => {
    const form = emptyAssignForm();
    if (parentId) form.assignToNodeId = String(parentId);
    setNodeModal({ mode: "add", parentId, form });
  };
  const openEditNode = (node) => {
    setNodeModal({
      mode: "edit",
      parentId: node.parentId,
      node,
      form: { employees: [{ userId: node.userId, name: node.name, role: node.role || "" }], roleFilter: "", levelFilter: "", fromDate: node.fromDate || todayISO(), toDate: node.toDate || plusOneYearISO(), assignToNodeId: node.parentId ? String(node.parentId) : "" },
    });
  };

  const saveNodeModal = () => {
    const { mode, node, form } = nodeModal;
    if (!form.employees || form.employees.length === 0) { notify("Select at least one employee.", "error"); return; }
    const parentId = form.assignToNodeId ? String(form.assignToNodeId) : null;

    if (mode === "add") {
      const newNodes = form.employees.map(emp => ({
        id: uid(), userId: emp.userId, name: emp.name, role: emp.role || "",
        fromDate: form.fromDate, toDate: form.toDate, parentId,
      }));
      setStructure(prev => {
        const next = { ...prev, nodes: [...prev.nodes, ...newNodes] };
        persistStructure(next);
        return next;
      });
      notify(newNodes.length > 1 ? `${newNodes.length} people added!` : "Person added!");
    } else {
      const emp = form.employees[0];
      setStructure(prev => {
        const next = {
          ...prev,
          nodes: prev.nodes.map(n => n.id === node.id
            ? { ...n, userId: emp.userId, name: emp.name, role: emp.role || "", fromDate: form.fromDate, toDate: form.toDate, parentId }
            : n),
        };
        persistStructure(next);
        return next;
      });
      notify("Person updated!");
    }
    setNodeModal(null);
  };

  // Remove a node and cascade-remove its descendants
  const removeNodeCascade = (id) => {
    setStructure(prev => {
      const toRemove = new Set([id]);
      let changed = true;
      while (changed) {
        changed = false;
        prev.nodes.forEach(n => { if (n.parentId && toRemove.has(n.parentId) && !toRemove.has(n.id)) { toRemove.add(n.id); changed = true; } });
      }
      const next = { ...prev, nodes: prev.nodes.filter(n => !toRemove.has(n.id)) };
      persistStructure(next);
      return next;
    });
    setConfirmDeleteId(null);
  };

  // Silently persist to the backend right after a local edit/add/delete, so
  // changes aren't lost if the user navigates away without clicking
  // "Save Structure" explicitly. Errors here surface as a toast but never
  // block the (already-applied) local UI update.
  const persistStructure = (next) => {
    api.put(`/HierarchyMaster/${hierarchy.id}/structure`, { structureJson: JSON.stringify(next) })
      .catch(() => notify("Change applied locally but failed to save — click Save Structure to retry.", "error"));
  };

  const saveStructure = async () => {
    setSaving(true);
    try {
      await api.put(`/HierarchyMaster/${hierarchy.id}/structure`, { structureJson: JSON.stringify(structure) });
      notify("Hierarchy structure saved!");
    } catch {
      notify("Failed to save structure.", "error");
    } finally {
      setSaving(false);
    }
  };

  function NodeCard({ node, isRoot }) {
    const children = childrenOf(node.id);
    return (
      <div>
        <div className={`node-card ${isRoot ? "root" : ""}`}>
          <div className="node-avatar">{node.name.charAt(0).toUpperCase()}</div>
          <div>
            <div className="node-name">{node.name}</div>
            {node.role && <div className="node-role">{node.role}</div>}
            {(node.fromDate || node.toDate) && (
              <div className="node-role" style={{ color: "#DB2777" }}>{node.fromDate || "…"} → {node.toDate || "…"}</div>
            )}
          </div>
          <div className="node-actions">
            <button type="button" title="Edit" onClick={(e) => { e.preventDefault(); e.stopPropagation(); openEditNode(node); }}>{Icon.edit}</button>
            <button type="button" title="Remove" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setConfirmDeleteId(node.id); }}>{Icon.trash}</button>
          </div>
        </div>
        <div className="node-children">
          {children.map(c => <NodeCard key={c.id} node={c} isRoot={false} />)}
          <div className="add-node-inline" onClick={(e) => { e.stopPropagation(); openAddNode(node.id); }}>{Icon.plus} Add report under {node.name}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-card">
      <div className="builder-toolbar">
        <div className="builder-toolbar-left">
          <button className="btn-icon-sm" onClick={onBack}>{Icon.back}</button>
          <div>
            <div className="builder-hname">{hierarchy.name}</div>
            {hierarchy.description && <div className="builder-hdesc">{hierarchy.description}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-outline" onClick={() => setShowJson(s => !s)}>{Icon.code} {showJson ? "Hide" : "View"} JSON</button>
          <button className="btn-primary" onClick={saveStructure} disabled={saving}>{Icon.save} {saving ? "Saving…" : "Save Structure"}</button>
        </div>
      </div>

      {loading ? <LoadingState /> : (
        <div className="builder-body">
          <div className="builder-canvas">
            {rootNodes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🗂️</div>
                No one added yet. Add the top of this hierarchy (e.g. the final approver) to begin.
                <div style={{ marginTop: 16 }}>
                  <button className="btn-primary" onClick={() => openAddNode(null)} style={{ margin: "0 auto" }}>{Icon.plus} Add Approver</button>
                </div>
              </div>
            ) : (
              rootNodes.map(n => <NodeCard key={n.id} node={n} isRoot />)
            )}
          </div>
          {showJson && (
            <div className="builder-side">
              <div className="side-title">Structure JSON</div>
              <pre className="json-view">{JSON.stringify(structure, null, 2)}</pre>
            </div>
          )}
        </div>
      )}

      {nodeModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setNodeModal(null)}>
          <div className="modal-box" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon">{Icon.tree}</div>
                <div>
                  <div className="modal-title">Organogram Assign</div>
                  <div className="modal-sub">{nodeModal.mode === "add" ? "Add one or more people to this hierarchy" : "Edit this person's placement"}</div>
                </div>
              </div>
              <button className="modal-close" onClick={() => setNodeModal(null)}>{Icon.x}</button>
            </div>
            <div className="modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>

              {/* Select Employee */}
              <div className="form-group">
                <label className="form-label" style={{ textTransform: "none", fontSize: 13, fontWeight: 700, color: "#0F172A" }}>Select Employee</label>
                <div style={{ fontSize: 11.5, color: "#94A3B8", marginTop: -3 }}>You can select multiple employees for assigning under another.</div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 4 }}>
                  <div className="form-group">
                    <label className="form-label">Role</label>
                    <select className="form-select" value={nodeModal.form.roleFilter} onChange={e => setNodeModal(m => ({ ...m, form: { ...m.form, roleFilter: e.target.value } }))} disabled={nodeModal.mode === "edit"}>
                      <option value="">All Roles</option>
                      {roleOptions.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Level</label>
                    <select className="form-select" value={nodeModal.form.levelFilter} onChange={e => setNodeModal(m => ({ ...m, form: { ...m.form, levelFilter: e.target.value } }))} disabled={nodeModal.mode === "edit"}>
                      <option value="">All Levels</option>
                      {levelOptions.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: 10 }}>
                  <label className="form-label">Select Employee</label>
                  <EmployeePicker
                    loading={usersLoading}
                    options={userOptions}
                    excludeIds={nodeModal.form.employees.map(e => e.userId)}
                    disabled={nodeModal.mode === "edit"}
                    roleFilter={nodeModal.form.roleFilter}
                    levelFilter={nodeModal.form.levelFilter}
                    onPick={(u) => setNodeModal(m => ({ ...m, form: { ...m.form, employees: [...m.form.employees, { userId: u.userId, name: u.fullName || u.email, role: u.roleMasterName || u.role || u.designation || m.form.roleFilter || "" }] } }))}
                  />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                  {nodeModal.form.employees.map((emp, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, background: "#FDF2F8", border: "1px solid #FBCFE8", borderRadius: 20, padding: "5px 8px 5px 6px" }}>
                      <div style={{ width: 20, height: 20, borderRadius: "50%", background: "linear-gradient(135deg,#DB2777,#EC4899)", color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{(emp.name || "?").charAt(0).toUpperCase()}</div>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: "#831843" }}>{emp.name}</span>
                      {nodeModal.mode === "add" && (
                        <span style={{ cursor: "pointer", color: "#9D174D", fontSize: 13, fontWeight: 700, lineHeight: 1 }}
                          onClick={() => setNodeModal(m => ({ ...m, form: { ...m.form, employees: m.form.employees.filter((_, j) => j !== i) } }))}>×</span>
                      )}
                    </div>
                  ))}
                  {nodeModal.form.employees.length === 0 && <div style={{ fontSize: 12, color: "#CBD5E1" }}>No employees selected yet.</div>}
                </div>
              </div>

              {/* Effective Date */}
              <div className="form-group">
                <label className="form-label" style={{ textTransform: "none", fontSize: 13, fontWeight: 700, color: "#0F172A" }}>Select Effective Date</label>
                <div style={{ fontSize: 11.5, color: "#94A3B8", marginTop: -3, lineHeight: 1.5 }}>
                  Please select the effective date that represents the employee graphically the relation of one official to another, or others, of a company.
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 4 }}>
                  <div className="form-group">
                    <label className="form-label">From date</label>
                    <input type="date" className="form-input" value={nodeModal.form.fromDate} onChange={e => setNodeModal(m => ({ ...m, form: { ...m.form, fromDate: e.target.value } }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">To date</label>
                    <input type="date" className="form-input" value={nodeModal.form.toDate} onChange={e => setNodeModal(m => ({ ...m, form: { ...m.form, toDate: e.target.value } }))} />
                  </div>
                </div>
              </div>

              {/* Select Senior Merit / Assign to */}
              <div className="form-group">
                <label className="form-label" style={{ textTransform: "none", fontSize: 13, fontWeight: 700, color: "#0F172A" }}>Select Senior Merit</label>
                <div style={{ fontSize: 11.5, color: "#94A3B8", marginTop: -3, lineHeight: 1.5 }}>
                  Please select an employee that is reported manager or senior of the selected employee. It is also used to show the relation of one department to another, or others, or of one function of an organization to another.
                </div>
                <div className="form-group" style={{ marginTop: 4 }}>
                  <label className="form-label">Assign to</label>
                  <AssignToPicker
                    options={allNodesFlat.filter(n => !nodeModal.node || n.id !== nodeModal.node.id)}
                    value={nodeModal.form.assignToNodeId}
                    onChange={(val) => setNodeModal(m => ({ ...m, form: { ...m.form, assignToNodeId: val } }))}
                  />
                  {!nodeModal.form.assignToNodeId && <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 4 }}>Leave empty to place at the top of this hierarchy.</div>}
                </div>
              </div>
            </div>
            <div className="modal-footer" style={{ justifyContent: "space-between" }}>
              <div />
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn-outline" onClick={() => setNodeModal(null)}>Cancel</button>
                <button className="btn-primary" onClick={saveNodeModal}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && setConfirmDeleteId(null)}>
          <div className="del-modal-box">
            <div className="del-modal-top">
              <div className="del-modal-icon">{Icon.trash}</div>
              <div className="del-modal-title">Remove this person?</div>
              <div className="del-modal-msg">Anyone reporting under them in this hierarchy will be removed too.</div>
            </div>
            <div className="del-modal-footer">
              <button className="btn-outline" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => removeNodeCascade(confirmDeleteId)}>Yes, Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// List View — named hierarchies (CRUD), matches Set Up look-and-feel
// ─────────────────────────────────────────────────────────────────────────────
function HierarchyListView({ onOpenBuilder, notify }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    api.get("/HierarchyMaster").then(({ data }) => setList(Array.isArray(data) ? data : []))
      .catch(() => notify("Failed to load hierarchies.", "error"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm({ name: "", description: "" }); setModalOpen(true); };
  const openEdit = (h) => { setEditing(h); setForm({ name: h.name, description: h.description || "" }); setModalOpen(true); };

  const save = async () => {
    if (!form.name.trim()) { notify("Hierarchy name is required.", "error"); return; }
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/HierarchyMaster/${editing.id}`, { name: form.name.trim(), description: form.description, active: editing.active });
        notify("Hierarchy updated!");
      } else {
        await api.post("/HierarchyMaster", { name: form.name.trim(), description: form.description, active: true });
        notify("Hierarchy added!");
      }
      setModalOpen(false);
      load();
    } catch {
      notify("Failed to save hierarchy.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (h) => {
    try {
      await api.put(`/HierarchyMaster/${h.id}`, { name: h.name, description: h.description, active: !h.active });
      load();
    } catch {
      notify("Failed to update status.", "error");
    }
  };

  const doDelete = async (id) => {
    try {
      await api.delete(`/HierarchyMaster/${id}`);
      notify("Hierarchy deleted!");
      load();
    } catch {
      notify("Failed to delete hierarchy.", "error");
    } finally {
      setConfirmDelete(null);
    }
  };

  return (
    <>
      <div className="main-card">
        <div className="info-alert">
          Names created here appear in the <b>Select Hierarchy</b> dropdown on the <b>Inventory Approval</b> tab (Organisation Setup),
          for any module set to route approvals via "Approval Hierarchy". Click a row to build its reporting tree.
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "16px 20px 0" }}>
          <button className="btn-primary" onClick={openAdd}>{Icon.plus} Add Hierarchy</button>
        </div>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Hierarchy Name</th>
                <th>Description</th>
                <th>Active</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={4}><LoadingState /></td></tr>
              )}
              {!loading && list.length === 0 && (
                <tr><td colSpan={4}>
                  <div className="empty-state">
                    <div className="empty-icon">🗂️</div>
                    No hierarchies yet. Click "Add Hierarchy" to create one.
                  </div>
                </td></tr>
              )}
              {!loading && list.map(h => (
                <tr key={h.id} style={{ cursor: "pointer" }} onClick={() => onOpenBuilder(h)}>
                  <td><b>{h.name}</b></td>
                  <td style={{ color: "#64748B" }}>{h.description || "—"}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <input type="checkbox" className="toggle-input" checked={!!h.active} onChange={() => toggleActive(h)} />
                    {" "}<Badge color={h.active ? "green" : "slate"}>{h.active ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className="actions-cell" style={{ justifyContent: "flex-end" }}>
                      <AuditWhoButton iconSize={14} style={{ width: 26, height: 26 }} onClick={() => setWhoModalRecord(h)} />
                      <button className="btn-icon-sm" title="Build Hierarchy" onClick={() => onOpenBuilder(h)}>{Icon.tree}</button>
                      <button className="btn-icon-sm" title="Edit" onClick={() => openEdit(h)}>{Icon.edit}</button>
                      <button className="btn-icon-sm danger" title="Delete" onClick={() => setConfirmDelete(h)}>{Icon.trash}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon">{Icon.tree}</div>
                <div>
                  <div className="modal-title">{editing ? "Edit Hierarchy" : "Add Hierarchy"}</div>
                  <div className="modal-sub">{editing ? `Editing: ${editing.name}` : "Create a new named approval hierarchy"}</div>
                </div>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}>{Icon.x}</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Hierarchy Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Reporting Hierarchy" autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="e.g. Zone-wise approval chain" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={save} disabled={saving}>{saving ? "Saving…" : editing ? "Save Changes" : "Add Hierarchy"}</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && setConfirmDelete(null)}>
          <div className="del-modal-box">
            <div className="del-modal-top">
              <div className="del-modal-icon">{Icon.trash}</div>
              <div className="del-modal-title">Delete "{confirmDelete.name}"?</div>
              <div className="del-modal-msg">Modules currently routed through this hierarchy will need to be reassigned to another one.</div>
            </div>
            <div className="del-modal-footer">
              <button className="btn-outline" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => doDelete(confirmDelete.id)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page shell
// ─────────────────────────────────────────────────────────────────────────────
export default function ApprovalHierarchy() {
  const [activeHierarchy, setActiveHierarchy] = useState(null);
  const { toast, notify, close } = useNotify();

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <div className="header-banner">
          <div className="header-left">
            <div className="header-icon-wrap">🗂️</div>
            <div>
              <div className="header-title">Approval Hierarchy</div>
              <div className="header-sub">Build named, multi-level approval hierarchies used across modules</div>
            </div>
          </div>
          <div className="header-right">
            {activeHierarchy && (
              <button className="btn-ghost-white" onClick={() => setActiveHierarchy(null)}>{Icon.back} All Hierarchies</button>
            )}
          </div>
        </div>

        {activeHierarchy ? (
          <HierarchyTreeBuilder hierarchy={activeHierarchy} onBack={() => setActiveHierarchy(null)} notify={notify} />
        ) : (
          <HierarchyListView onOpenBuilder={setActiveHierarchy} notify={notify} />
        )}
      </div>
      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={close} />}
    </>
  );
}