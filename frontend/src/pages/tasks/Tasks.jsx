import React, { useEffect, useState } from "react";
import { getDropdownValues } from "../../data/dropdownService";
import api from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

const empty = {
  id:null, company:"", status:"", description:"", due_date:"",
  presales:"", priority:"", subject:"", task_owner:"",
  contact:"", reminder:false, repeat:false,
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body, #root { font-family: 'DM Sans', sans-serif; background: #EEF2F7; min-height: 100vh; color: #0F172A; }

  .tk-app { padding: 28px; max-width: 1380px; margin: 0 auto; }

  /* ── HEADER ── */
  .tk-header {
    background: linear-gradient(135deg, #4C1D95 0%, #7C3AED 50%, #2563EB 100%);
    border-radius: 16px; padding: 22px 28px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden; margin-bottom: 22px;
    box-shadow: 0 8px 32px rgba(76,29,149,0.28);
  }
  .tk-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .tk-header::after  { content:''; position:absolute; bottom:-40px; right:160px; width:120px; height:120px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .hdr-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon  { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }
  .hdr-right { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }
  .hdr-search-wrap { position:relative; }
  .hdr-search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:rgba(255,255,255,0.60); pointer-events:none; display:flex; }
  .hdr-search { font-family:'DM Sans',sans-serif; font-size:13px; background:rgba(255,255,255,0.15); border:1.5px solid rgba(255,255,255,0.28); border-radius:9px; padding:8px 12px 8px 34px; outline:none; color:#fff; width:240px; transition:all 0.15s; }
  .hdr-search::placeholder { color:rgba(255,255,255,0.60); }
  .hdr-search:focus { background:rgba(255,255,255,0.22); border-color:rgba(255,255,255,0.50); }

  /* ── KPI ROW ── */
  .kpi-row { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card {
    border-radius:13px; padding:18px 20px;
    display:flex; align-items:center; justify-content:space-between;
    position:relative; overflow:hidden;
    transition:transform 0.18s, box-shadow 0.18s;
  }
  .kpi-card:hover { transform:translateY(-2px); }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-blue   { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 16px rgba(37,99,235,0.28); }
  .kpi-green  { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 16px rgba(5,150,105,0.28); }
  .kpi-amber  { background:linear-gradient(135deg,#92400E,#D97706); box-shadow:0 4px 16px rgba(217,119,6,0.28); }
  .kpi-purple { background:linear-gradient(135deg,#4C1D95,#7C3AED); box-shadow:0 4px 16px rgba(124,58,237,0.28); }
  .kpi-icon  { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .kpi-value { font-size:30px; font-weight:800; color:#fff; line-height:1; }

  /* ── MAIN CARD ── */
  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }

  /* ── CARD HEADER ── */
  .card-hdr { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; }
  .card-hdr-title { font-size:14px; font-weight:700; color:#0F172A; display:flex; align-items:center; gap:8px; }
  .count-badge { background:#EDE9FE; color:#7C3AED; font-size:10px; font-weight:700; padding:2px 8px; border-radius:20px; }

  /* ── TABLE ── */
  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 14px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  th.right { text-align:right; }
  td { font-size:13px; color:#1E293B; padding:12px 14px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FAF5FF; }

  /* ── AVATAR ── */
  .tk-avatar { width:32px; height:32px; border-radius:50%; background:linear-gradient(135deg,#7C3AED,#6D28D9); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; color:#fff; flex-shrink:0; }

  /* ── BADGES ── */
  .badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }

  /* ── ACTION BUTTONS ── */
  .act-btn { background:none; border:none; cursor:pointer; padding:5px; border-radius:6px; display:flex; align-items:center; transition:all 0.12s; color:#94A3B8; }
  .act-btn.edit:hover  { background:#F5F3FF; color:#7C3AED; }
  .act-btn.del:hover   { background:#FEF2F2; color:#DC2626; }
  .act-btns { display:flex; gap:3px; justify-content:flex-end; }

  /* ── PAGINATION ── */
  .pagination { display:flex; align-items:center; padding:12px 20px; border-top:1px solid #F1F5F9; gap:10px; font-size:12px; color:#64748B; }
  .pagination-info { flex:1; }
  .pagination-controls { display:flex; align-items:center; gap:6px; }
  .page-btn { background:#fff; border:1.5px solid #E2E8F0; color:#475569; font-size:12px; font-weight:600; padding:4px 11px; border-radius:7px; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.12s; }
  .page-btn:hover:not(:disabled) { background:#F5F3FF; border-color:#C4B5FD; color:#7C3AED; }
  .page-btn:disabled { opacity:0.4; cursor:not-allowed; }
  .page-btn.active { background:#7C3AED; color:#fff; border-color:#7C3AED; }
  .rpp-select { font-family:'DM Sans',sans-serif; font-size:12px; color:#475569; border:1.5px solid #E2E8F0; border-radius:7px; padding:4px 8px; background:#fff; outline:none; cursor:pointer; }

  /* ── EMPTY ── */
  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon  { font-size:38px; margin-bottom:10px; }

  /* ── TOAST ── */
  .tk-toast { position:fixed; top:20px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; font-family:'DM Sans',sans-serif; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)} }

  /* ── MODAL ── */
  .modal-overlay { position:fixed; top:64px; left:0; right:0; bottom:0; background:rgba(15,23,42,0.48); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:600px; max-height:calc(100vh - 64px - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { background:linear-gradient(135deg,#4C1D95 0%,#7C3AED 55%,#2563EB 100%); padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; }
  .modal-hdr-left  { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon  { width:38px; height:38px; background:rgba(255,255,255,0.15); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.22); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.62); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body   { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── FORM ── */
  .sec-divider { font-size:10px; font-weight:700; color:#7C3AED; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:12px; display:flex; align-items:center; gap:8px; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .sec-block { margin-bottom:18px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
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
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#7C3AED; box-shadow:0 0 0 3px rgba(124,58,237,0.10); }
  .form-textarea { resize:vertical; min-height:90px; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }

  /* ── TOGGLE CARDS ── */
  .toggle-card { background:#fff; border:1.5px solid #E2E8F0; border-radius:10px; padding:12px 14px; display:flex; align-items:center; justify-content:space-between; transition:border 0.15s; }
  .toggle-card:hover { border-color:#C4B5FD; }
  .toggle-label { font-size:13px; font-weight:600; color:#475569; }
  .toggle-switch { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:20px; position:relative; cursor:pointer; transition:background 0.2s; outline:none; flex-shrink:0; }
  .toggle-switch:checked { background:#7C3AED; }
  .toggle-switch::after { content:''; position:absolute; top:3px; left:3px; width:14px; height:14px; background:#fff; border-radius:50%; transition:transform 0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.2); }
  .toggle-switch:checked::after { transform:translateX(16px); }

  /* ── BUTTONS ── */
  .btn-primary { background:linear-gradient(135deg,#4C1D95,#7C3AED); color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { filter:brightness(0.90); transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.55; cursor:not-allowed; transform:none; }
  .btn-ghost { background:rgba(255,255,255,0.18); color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px 18px; border-radius:9px; border:1px solid rgba(255,255,255,0.32); cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; position:relative; z-index:1; }
  .btn-ghost:hover { background:rgba(255,255,255,0.28); }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  /* ── CONFIRM MODAL ── */
  .confirm-box { background:#fff; border-radius:16px; width:100%; max-width:380px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; animation:modalIn 0.18s ease; }
  .confirm-body { padding:28px 26px 18px; text-align:center; }
  .confirm-icon { width:52px; height:52px; border-radius:50%; background:#FEE2E2; display:flex; align-items:center; justify-content:center; font-size:22px; margin:0 auto 14px; }
  .confirm-title { font-size:16px; font-weight:700; color:#0F172A; margin-bottom:6px; }
  .confirm-desc  { font-size:13px; color:#64748B; }
  .confirm-footer { padding:14px 24px 22px; display:flex; gap:10px; }
  .confirm-footer button { flex:1; }
  .btn-red { background:#DC2626; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; transition:all 0.15s; }
  .btn-red:hover { background:#B91C1C; }

  @media (max-width:700px) {
    .kpi-row { grid-template-columns:1fr; }
    .form-grid-2 { grid-template-columns:1fr; }
  }
`;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
  task:   <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  plus:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  search: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  x:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
};

// ─── Status / Priority badge maps ─────────────────────────────────────────────
const PM = { High:{c:"#DC2626",bg:"#FEE2E2"}, Medium:{c:"#D97706",bg:"#FEF3C7"}, Low:{c:"#059669",bg:"#D1FAE5"} };
const SM = { "In Progress":{c:"#2563EB",bg:"#DBEAFE"}, Completed:{c:"#059669",bg:"#D1FAE5"}, Pending:{c:"#D97706",bg:"#FEF3C7"} };
const getPM = p => PM[p]  || { c:"#64748B", bg:"#F1F5F9" };
const getSM = s => SM[s]  || { c:"#64748B", bg:"#F1F5F9" };

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(()=>{ const t=setTimeout(onClose,3500); return ()=>clearTimeout(t); },[onClose]);
  return <div className={`tk-toast toast-${type}`}>{type==="success"?"✓":type==="warning"?"🗑":"✕"} {msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type="success") => setToast({msg,type,key:Date.now()});
  return { toast, notify, clearToast:()=>setToast(null) };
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

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function Tasks() {
  const TASK_PRIORITIES = getDropdownValues("TASK_PRIORITY");
  const TASK_STATUSES   = getDropdownValues("TASK_STATUS");

  const [tasks,  setTasks]  = useState([]);
  const [form,   setForm]   = useState({...empty});
  const [open,   setOpen]   = useState(false);
  const [edit,   setEdit]   = useState(false);
  const [search, setSearch] = useState("");
  const [page,   setPage]   = useState(0);
  const [rpp,    setRpp]    = useState(10);
  const [delDlg, setDelDlg] = useState({ open:false, id:null });
  const [saving, setSaving] = useState(false);
  const { toast, notify, clearToast } = useToast();
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  // ── API calls (unchanged) ──
  useEffect(()=>{ load(); },[]);
  const load = async () => { try { const r=await api.get("/Tasks"); setTasks(r.data||[]); } catch { setTasks([]); } };

  const ch  = e      => setForm(p=>({...p,[e.target.name]:e.target.value}));
  const csl = (k,v)  => setForm(p=>({...p,[k]:v}));

  const save = async () => {
    setSaving(true);
    try {
      edit ? await api.put(`/Tasks/${form.id}`,form) : await api.post("/Tasks",form);
      notify(edit?"Updated":"Created"); setOpen(false); load();
    } catch { notify("Error","error"); } finally { setSaving(false); }
  };

  const doDel = async id => {
    try { await api.delete(`/Tasks/${id}`); notify("Deleted","warning"); load(); }
    catch { notify("Error","error"); }
  };

  // ── Derived ──
  const filtered = tasks.filter(t=>(t.subject||"").toLowerCase().includes(search.toLowerCase()));
  const paged    = filtered.slice(page*rpp, page*rpp+rpp);
  const totalPages = Math.ceil(filtered.length/rpp);

  // KPI — from live API data
  const kpi = [
    { label:"Total Tasks", value:tasks.length, cls:"kpi-blue", icon:"📋" },
    { label:"Completed",   value:tasks.filter(t=>t.status==="Completed").length, cls:"kpi-green", icon:"✅" },
    { label:"Pending",     value:tasks.filter(t=>t.status==="Pending").length,   cls:"kpi-amber", icon:"⏳" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="tk-app">

        {/* ── Header Banner ── */}
        <div className="tk-header">
          <div className="hdr-left">
            <div className="hdr-icon">{Ico.task}</div>
            <div>
              <div className="hdr-title">Tasks</div>
              <div className="hdr-sub">Manage and track your work tasks</div>
            </div>
          </div>
          <div className="hdr-right">
            <div className="hdr-search-wrap">
              <span className="hdr-search-icon">{Ico.search}</span>
              <input className="hdr-search" placeholder="Search tasks…" value={search} onChange={e=>{ setSearch(e.target.value); setPage(0); }} />
            </div>
            <button className="btn-ghost" onClick={()=>{ setEdit(false); setForm({...empty}); setOpen(true); }}>
              {Ico.plus} New Task
            </button>
          </div>
        </div>

        {/* ── KPI Cards ── */}
        <div className="kpi-row">
          {kpi.map((k,i)=>(
            <div key={i} className={`kpi-card ${k.cls}`}>
              <div>
                <div className="kpi-label">{k.label}</div>
                <div className="kpi-value">{k.value}</div>
              </div>
              <div className="kpi-icon">{k.icon}</div>
            </div>
          ))}
        </div>

        {/* ── Main Table Card ── */}
        <div className="main-card">
          <div className="card-hdr">
            <div className="card-hdr-title">
              {Ico.task}
              All Tasks
              <span className="count-badge">{filtered.length}</span>
            </div>
          </div>

          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>Task Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length===0 ? (
                  <tr><td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-icon">📋</div>
                      No tasks found. Create your first task to get started.
                    </div>
                  </td></tr>
                ) : paged.map(t=>{
                  const pp=getPM(t.priority);
                  const ss=getSM(t.status);
                  return (
                    <tr key={t.id}>
                      <td>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <div className="tk-avatar">{(t.subject||"T").charAt(0).toUpperCase()}</div>
                          <span style={{ fontWeight:600, fontSize:13 }}>{t.subject}</span>
                        </div>
                      </td>
                      <td style={{ color:"#475569" }}>{t.contact||"—"}</td>
                      <td style={{ color:"#475569" }}>{t.company||"—"}</td>
                      <td style={{ color:"#64748B" }}>
                        {t.due_date ? new Date(t.due_date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "—"}
                      </td>
                      <td>
                        <span className="badge" style={{ background:pp.bg, color:pp.c }}>{t.priority||"—"}</span>
                      </td>
                      <td>
                        <span className="badge" style={{ background:ss.bg, color:ss.c }}>{t.status||"—"}</span>
                      </td>
                      <td>
                        <div className="act-btns">
                          <button className="act-btn edit" title="Edit" onClick={()=>{ setEdit(true); setForm(t); setOpen(true); }}>{Ico.edit}</button>
                          <button className="act-btn del"  title="Delete" onClick={()=>setDelDlg({open:true,id:t.id})}>{Ico.trash}</button>
                          <AuditWhoButton iconSize={13} style={{ width: 25, height: 25 }} onClick={() => setWhoModalRecord(t)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <div className="pagination-info">
              Showing {Math.min(page*rpp+1,filtered.length)}–{Math.min(page*rpp+rpp,filtered.length)} of {filtered.length}
              &nbsp;&nbsp;
              <select className="rpp-select" value={rpp} onChange={e=>{ setRpp(+e.target.value); setPage(0); }}>
                {[10,25,50].map(n=><option key={n} value={n}>{n} / page</option>)}
              </select>
            </div>
            <div className="pagination-controls">
              <button className="page-btn" disabled={page===0} onClick={()=>setPage(p=>p-1)}>← Prev</button>
              {Array.from({length:totalPages},(_,i)=>i)
                .slice(Math.max(0,page-1), page+4)
                .map(i=>(
                  <button key={i} className={`page-btn${i===page?" active":""}`} onClick={()=>setPage(i)}>{i+1}</button>
                ))}
              <button className="page-btn" disabled={page>=totalPages-1} onClick={()=>setPage(p=>p+1)}>Next →</button>
            </div>
          </div>
        </div>

        {/* ════════ FORM MODAL ════════ */}
        {open && (
          <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setOpen(false)}>
            <div className="modal-box">
              {/* Header */}
              <div className="modal-hdr">
                <div className="modal-hdr-left">
                  <div className="modal-hdr-icon">✅</div>
                  <div>
                    <div className="modal-hdr-title">{edit?"Edit Task":"Create New Task"}</div>
                    <div className="modal-hdr-sub">{edit?"Update task details":"Fill in the task information"}</div>
                  </div>
                </div>
                <button className="modal-close" onClick={()=>setOpen(false)}>{Ico.x}</button>
              </div>

              {/* Body */}
              <div className="modal-body">

                {/* Task Details */}
                <div className="sec-block">
                  <div className="sec-divider">Task Details <span /></div>
                  <div className="form-grid-1">
                    <FG label="Subject" req>
                      <input className="form-input" name="subject" value={form.subject||""} onChange={ch} placeholder="Task subject" />
                    </FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Contact">
                      <input className="form-input" name="contact" value={form.contact||""} onChange={ch} placeholder="Contact name" />
                    </FG>
                    <FG label="Company">
                      <input className="form-input" name="company" value={form.company||""} onChange={ch} placeholder="Company name" />
                    </FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Task Owner">
                      <input className="form-input" name="task_owner" value={form.task_owner||""} onChange={ch} placeholder="Owner" />
                    </FG>
                    <FG label="Presales">
                      <input className="form-input" name="presales" value={form.presales||""} onChange={ch} placeholder="Presales" />
                    </FG>
                  </div>
                  <div className="form-grid-2">
                    <FG label="Priority">
                      <select className="form-select" value={form.priority||""} onChange={e=>csl("priority",e.target.value)}>
                        <option value="">Select priority</option>
                        {TASK_PRIORITIES.map(o=><option key={o} value={o}>{o}</option>)}
                      </select>
                    </FG>
                    <FG label="Status">
                      <select className="form-select" value={form.status||""} onChange={e=>csl("status",e.target.value)}>
                        <option value="">Select status</option>
                        {TASK_STATUSES.map(o=><option key={o} value={o}>{o}</option>)}
                      </select>
                    </FG>
                  </div>
                  <div className="form-grid-1">
                    <FG label="Task Date">
                      <input className="form-input" type="date" name="due_date" value={form.due_date||""} onChange={ch} style={{ colorScheme:"light" }} />
                    </FG>
                  </div>
                  <div className="form-grid-1">
                    <FG label="Description">
                      <textarea className="form-textarea" name="description" rows={3} value={form.description||""} onChange={ch} placeholder="Task description…" />
                    </FG>
                  </div>
                </div>

                {/* Options */}
                <div className="sec-block">
                  <div className="sec-divider">Options <span /></div>
                  <div className="form-grid-2">
                    <div className="toggle-card">
                      <span className="toggle-label">🔔 Reminder</span>
                      <input type="checkbox" className="toggle-switch" checked={!!form.reminder} onChange={()=>setForm(p=>({...p,reminder:!p.reminder}))} />
                    </div>
                    <div className="toggle-card">
                      <span className="toggle-label">🔁 Repeat</span>
                      <input type="checkbox" className="toggle-switch" checked={!!form.repeat} onChange={()=>setForm(p=>({...p,repeat:!p.repeat}))} />
                    </div>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="modal-footer">
                <button className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button>
                <button className="btn-primary" onClick={save} disabled={saving}>
                  {saving ? "Saving…" : edit ? "Update Task" : "Create Task"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════════ DELETE CONFIRM ════════ */}
        {delDlg.open && (
          <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setDelDlg({open:false,id:null})}>
            <div className="confirm-box">
              <div className="confirm-body">
                <div className="confirm-icon">🗑️</div>
                <div className="confirm-title">Delete Task?</div>
                <div className="confirm-desc">This action cannot be undone.</div>
              </div>
              <div className="confirm-footer">
                <button className="btn-outline" onClick={()=>setDelDlg({open:false,id:null})}>Cancel</button>
                <button className="btn-red" onClick={()=>{ doDel(delDlg.id); setDelDlg({open:false,id:null}); }}>Delete</button>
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