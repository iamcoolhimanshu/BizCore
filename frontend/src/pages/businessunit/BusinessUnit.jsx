import React, { useEffect, useState, useCallback } from "react";
import api from "../../api/api";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body, #root { font-family:'DM Sans',sans-serif; background:#EEF2F7; min-height:100vh; color:#0F172A; }
  .bu-app { padding:28px; width:100%; min-height:100vh; }

  /* Header */
  .bu-header { background:linear-gradient(135deg,#1E3A8A 0%,#2563EB 55%,#06B6D4 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; box-shadow:0 8px 32px rgba(37,99,235,0.28); position:relative; overflow:hidden; }
  .bu-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .hdr-left { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }
  .hdr-right { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }

  /* KPI */
  .kpi-row { display:grid; grid-template-columns:repeat(5,1fr); gap:14px; margin-bottom:22px; }
  .kpi-card { border-radius:13px; padding:18px 20px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; cursor:pointer; transition:transform 0.15s; }
  .kpi-card:hover { transform:translateY(-2px); }
  .kpi-card::after { content:''; position:absolute; right:-16px; bottom:-16px; width:72px; height:72px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-blue   { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 16px rgba(37,99,235,0.28); }
  .kpi-green  { background:linear-gradient(135deg,#14532D,#22C55E); box-shadow:0 4px 16px rgba(34,197,94,0.28); }
  .kpi-orange { background:linear-gradient(135deg,#92400E,#F59E0B); box-shadow:0 4px 16px rgba(245,158,11,0.28); }
  .kpi-purple { background:linear-gradient(135deg,#4C1D95,#7C3AED); box-shadow:0 4px 16px rgba(124,58,237,0.28); }
  .kpi-cyan   { background:linear-gradient(135deg,#164E63,#06B6D4); box-shadow:0 4px 16px rgba(6,182,212,0.28); }
  .kpi-icon { width:40px; height:40px; background:rgba(255,255,255,0.16); border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); }
  .kpi-label { font-size:9px; font-weight:700; color:rgba(255,255,255,0.72); text-transform:uppercase; letter-spacing:0.07em; margin-bottom:5px; }
  .kpi-value { font-size:28px; font-weight:800; color:#fff; }

  /* Main card */
  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .toolbar { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
  .filter-bar { display:flex; gap:6px; flex-wrap:wrap; }
  .filter-btn { font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; padding:5px 12px; border-radius:7px; border:1.5px solid #E2E8F0; color:#64748B; background:#fff; cursor:pointer; transition:all 0.12s; }
  .filter-btn.active      { background:#EFF6FF; border-color:#2563EB; color:#1E3A8A; }
  .filter-btn.active.active-green  { background:#D1FAE5; border-color:#059669; color:#14532D; }
  .filter-btn.active.active-orange { background:#FEF3C7; border-color:#F59E0B; color:#92400E; }
  .filter-btn.active.active-purple { background:#F3E8FF; border-color:#7C3AED; color:#4C1D95; }
  .filter-btn.active.active-red    { background:#FEE2E2; border-color:#DC2626; color:#7F1D1D; }

  .toolbar-right { display:flex; align-items:center; gap:8px; }
  .search-box { font-family:'DM Sans',sans-serif; font-size:12px; padding:6px 12px; border:1.5px solid #E2E8F0; border-radius:8px; outline:none; color:#0F172A; width:200px; }
  .search-box:focus { border-color:#2563EB; }
  .add-btn { font-family:'DM Sans',sans-serif; font-size:12px; font-weight:700; padding:7px 16px; border-radius:8px; border:none; background:linear-gradient(135deg,#2563EB,#06B6D4); color:#fff; cursor:pointer; display:flex; align-items:center; gap:5px; box-shadow:0 3px 10px rgba(37,99,235,0.3); transition:opacity 0.12s; }
  .add-btn:hover { opacity:0.88; }

  /* Table */
  .bu-table { width:100%; border-collapse:collapse; }
  .bu-table thead tr { background:#F8FAFC; border-bottom:2px solid #E2E8F0; }
  .bu-table th { padding:11px 16px; font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; text-align:left; white-space:nowrap; }
  .bu-table tbody tr { border-bottom:1px solid #F1F5F9; transition:background 0.1s; }
  .bu-table tbody tr:last-child { border-bottom:none; }
  .bu-table tbody tr:hover { background:#F8FAFC; }
  .bu-table td { padding:13px 16px; font-size:13px; color:#1E293B; vertical-align:middle; }

  /* BU Name cell */
  .bu-name-cell { display:flex; align-items:center; gap:10px; }
  .bu-avatar { width:34px; height:34px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:800; flex-shrink:0; }
  .bu-name-text { font-weight:700; color:#0F172A; font-size:13px; }
  .bu-code-text { font-size:10px; color:#94A3B8; font-family:'DM Mono',monospace; margin-top:2px; }

  /* Badges */
  .badge { display:inline-flex; align-items:center; font-size:10px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }
  .badge-active   { background:#D1FAE5; color:#065F46; }
  .badge-inactive { background:#F1F5F9; color:#64748B; }
  .type-pill { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:600; padding:3px 9px; border-radius:6px; background:#EFF6FF; color:#1E40AF; }

  /* Action buttons */
  .row-actions { display:flex; gap:5px; }
  .act-btn { font-family:'DM Sans',sans-serif; font-size:10px; font-weight:700; padding:4px 10px; border-radius:6px; border:1.5px solid; cursor:pointer; transition:all 0.12s; background:#fff; white-space:nowrap; }
  .act-edit { border-color:#2563EB; color:#2563EB; }
  .act-edit:hover { background:#EFF6FF; }
  .act-del  { border-color:#DC2626; color:#DC2626; }
  .act-del:hover  { background:#FEE2E2; }
  .act-view { border-color:#059669; color:#059669; }
  .act-view:hover { background:#D1FAE5; }

  .empty-state { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon  { font-size:38px; margin-bottom:10px; }

  /* Modal */
  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.5); z-index:2000; display:flex; align-items:center; justify-content:center; padding:20px; }
  .modal-box { background:#fff; border-radius:20px; width:100%; max-width:780px; max-height:90vh; overflow-y:auto; box-shadow:0 24px 64px rgba(0,0,0,0.22); }
  .modal-header { padding:22px 28px 18px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#fff; z-index:10; border-radius:20px 20px 0 0; }
  .modal-header-form { background:linear-gradient(135deg,#1E3A8A 0%,#2563EB 55%,#06B6D4 100%); border-bottom:none; box-shadow:0 4px 16px rgba(37,99,235,0.18); position:relative; overflow:hidden; }
  .modal-header-form::before { content:''; position:absolute; top:-50px; right:-50px; width:160px; height:160px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .modal-header-form .modal-title { color:#fff; position:relative; z-index:1; }
  .modal-header-form .modal-close { background:rgba(255,255,255,0.14); border-color:rgba(255,255,255,0.3); color:#fff; position:relative; z-index:1; }
  .modal-header-form .modal-close:hover { background:#FEE2E2; border-color:#DC2626; color:#DC2626; }
  .modal-title { font-size:17px; font-weight:800; color:#0F172A; }
  .modal-close { width:32px; height:32px; border-radius:8px; border:1.5px solid #E2E8F0; background:#fff; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:16px; color:#64748B; transition:all 0.12s; }
  .modal-close:hover { background:#FEE2E2; border-color:#DC2626; color:#DC2626; }
  .modal-body { padding:24px 28px; }
  .modal-footer { padding:18px 28px; border-top:1px solid #F1F5F9; display:flex; justify-content:flex-end; gap:10px; background:#fff; border-radius:0 0 20px 20px; }

  /* Section groups */
  .form-section { margin-bottom:24px; }
  .section-label { font-size:10px; font-weight:800; color:#64748B; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:12px; padding-bottom:8px; border-bottom:1.5px solid #F1F5F9; display:flex; align-items:center; gap:6px; }
  .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; }
  .form-grid-full { grid-column:1/-1; }
  .field-group { display:flex; flex-direction:column; gap:5px; }
  .field-label { font-size:11px; font-weight:600; color:#475569; }
  .field-label .req { color:#DC2626; }
  .field-input { font-family:'DM Sans',sans-serif; font-size:13px; padding:9px 12px; border:1.5px solid #E2E8F0; border-radius:9px; outline:none; color:#0F172A; transition:border-color 0.12s; width:100%; }
  .field-input:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.08); }
  .field-select { font-family:'DM Sans',sans-serif; font-size:13px; padding:9px 12px; border:1.5px solid #E2E8F0; border-radius:9px; outline:none; color:#0F172A; background:#fff; cursor:pointer; width:100%; }
  .field-select:focus { border-color:#2563EB; }
  .field-textarea { font-family:'DM Sans',sans-serif; font-size:13px; padding:9px 12px; border:1.5px solid #E2E8F0; border-radius:9px; outline:none; color:#0F172A; width:100%; resize:vertical; min-height:72px; }
  .field-textarea:focus { border-color:#2563EB; }

  /* Buttons */
  .btn-cancel { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 20px; border-radius:9px; border:1.5px solid #E2E8F0; color:#64748B; background:#fff; cursor:pointer; transition:all 0.12s; }
  .btn-cancel:hover { background:#F8FAFC; }
  .btn-save { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px 24px; border-radius:9px; border:none; background:linear-gradient(135deg,#2563EB,#06B6D4); color:#fff; cursor:pointer; box-shadow:0 3px 10px rgba(37,99,235,0.3); transition:opacity 0.12s; }
  .btn-save:hover { opacity:0.88; }
  .btn-save:disabled { opacity:0.55; cursor:not-allowed; }

  /* View detail modal */
  .detail-section { margin-bottom:20px; }
  .detail-section-title { font-size:10px; font-weight:800; color:#64748B; text-transform:uppercase; letter-spacing:0.1em; margin-bottom:10px; padding-bottom:6px; border-bottom:1.5px solid #F1F5F9; }
  .detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .detail-item { display:flex; flex-direction:column; gap:2px; }
  .detail-key { font-size:10px; font-weight:600; color:#94A3B8; text-transform:uppercase; letter-spacing:0.05em; }
  .detail-val { font-size:13px; color:#1E293B; font-weight:500; }
  .detail-val.empty { color:#CBD5E1; font-style:italic; }

  .field-input:disabled, .field-input[readonly] { background:#F1F5F9; color:#64748B; cursor:not-allowed; }
  .field-select:disabled { background:#F1F5F9; color:#94A3B8; cursor:not-allowed; }
  .field-hint { font-size:10px; color:#94A3B8; margin-top:2px; }

  /* Loading overlay inside fullscreen form */
  .form-loading-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.35); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; z-index:2100; font-size:13px; font-weight:700; color:#fff; }

  /* Delete confirmation modal */
  .confirm-box { background:#fff; border-radius:16px; width:100%; max-width:420px; box-shadow:0 24px 64px rgba(0,0,0,0.22); padding:28px 26px; text-align:center; }
  .confirm-icon { width:52px; height:52px; border-radius:50%; background:#FEE2E2; color:#DC2626; display:flex; align-items:center; justify-content:center; font-size:24px; margin:0 auto 14px; }
  .confirm-title { font-size:16px; font-weight:800; color:#0F172A; margin-bottom:6px; }
  .confirm-msg { font-size:13px; color:#64748B; margin-bottom:22px; line-height:1.5; }
  .confirm-actions { display:flex; gap:10px; justify-content:center; }
  .btn-danger { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px 22px; border-radius:9px; border:none; background:linear-gradient(135deg,#DC2626,#F87171); color:#fff; cursor:pointer; box-shadow:0 3px 10px rgba(220,38,38,0.3); transition:opacity 0.12s; display:flex; align-items:center; gap:6px; justify-content:center; }
  .btn-danger:hover { opacity:0.88; }
  .btn-danger:disabled { opacity:0.55; cursor:not-allowed; }

  /* Toast */
  .cp-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  /* Loading */
  .spinner { width:20px; height:20px; border:2px solid #E2E8F0; border-top-color:#2563EB; border-radius:50%; animation:spin 0.7s linear infinite; display:inline-block; }
  @keyframes spin { to{transform:rotate(360deg)} }

  @media(max-width:900px) { .kpi-row{grid-template-columns:repeat(3,1fr);} .form-grid{grid-template-columns:1fr;} .form-grid-3{grid-template-columns:1fr 1fr;} }
  @media(max-width:600px) { .kpi-row{grid-template-columns:1fr 1fr;} .bu-app{padding:14px;} .form-grid-3{grid-template-columns:1fr;} }
`;

// ---- BU type avatar colors ----
const BU_COLORS = {
  Sales:     { bg:"#DBEAFE", color:"#1E40AF", emoji:"📊" },
  Marketing: { bg:"#FEF3C7", color:"#92400E", emoji:"📢" },
  Support:   { bg:"#D1FAE5", color:"#065F46", emoji:"🎧" },
  Finance:   { bg:"#F3E8FF", color:"#4C1D95", emoji:"💰" },
  HR:        { bg:"#FFF1F2", color:"#9F1239", emoji:"👥" },
  IT:        { bg:"#E0F2FE", color:"#0369A1", emoji:"💻" },
  Operations:{ bg:"#FEF9C3", color:"#713F12", emoji:"⚙️"  },
  Default:   { bg:"#F1F5F9", color:"#475569", emoji:"🏢" },
};

function getBuColor(buType) {
  return BU_COLORS[buType] || BU_COLORS.Default;
}

// ---- Toast ----
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3200); return () => clearTimeout(t); }, [onClose]);
  return <div className={`cp-toast toast-${type}`}>{msg}</div>;
}

// ---- View Detail Modal ----
function ViewModal({ bu, onClose }) {
  if (!bu) return null;
  const col = getBuColor(bu.buType);
  const row = (label, val) => (
    <div className="detail-item">
      <span className="detail-key">{label}</span>
      <span className={`detail-val ${!val ? "empty" : ""}`}>{val || "—"}</span>
    </div>
  );
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header modal-header-form">
          <div style={{ display:"flex", alignItems:"center", gap:12, position:"relative", zIndex:1 }}>
            <div className="bu-avatar" style={{ background:"rgba(255,255,255,0.18)", color:"#fff", width:40, height:40, borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, border:"1px solid rgba(255,255,255,0.28)" }}>
              {col.emoji}
            </div>
            <div>
              <div className="modal-title">{bu.buName}</div>
              <span style={{ fontSize:10, fontFamily:"'DM Mono',monospace", color:"rgba(255,255,255,0.78)" }}>{bu.buCode}</span>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">

          <div className="detail-section">
            <div className="detail-section-title">🏷️ Basic Information</div>
            <div className="detail-grid">
              {row("BU Name", bu.buName)}
              {row("BU Code", bu.buCode)}
              {row("Parent BU", bu.parentBu)}
              {row("BU Type", bu.buType)}
              {row("Status", bu.status)}
              {row("Description", bu.description)}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">🏛️ Organizational Information</div>
            <div className="detail-grid">
              {row("Division", bu.division)}
              {row("Department", bu.department)}
              {row("Region", bu.region)}
              {row("Branch", bu.branch)}
              {row("Cost Center", bu.costCenter)}
              {row("Manager Name", bu.managerName)}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">📞 Contact Information</div>
            <div className="detail-grid">
              {row("Email", bu.email)}
              {row("Phone", bu.phone)}
              {row("Website", bu.website)}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">📍 Address Information</div>
            <div className="detail-grid">
              {row("Address Line 1", bu.addressLine1)}
              {row("Address Line 2", bu.addressLine2)}
              {row("City", bu.city)}
              {row("State", bu.state)}
              {row("Country", bu.country)}
              {row("Postal Code", bu.postalCode)}
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">🛡️ Security & Access</div>
            <div className="detail-grid">
              {row("Default Security Role", bu.defaultSecurityRole)}
              {row("Team Link", bu.teamLink)}
              {row("Access Scope", bu.accessScope)}
              {row("Approval Manager", bu.approvalManager)}
              {row("Effective From", bu.effectiveFrom)}
              {row("Effective To", bu.effectiveTo)}
              {row("Currency", bu.currency)}
              {row("Time Zone", bu.timeZone)}
            </div>
          </div>

        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ---- Auto BU Code generator ----
const TYPE_PREFIX = {
  Sales:"SAL", Marketing:"MKT", Support:"SUP", Finance:"FIN",
  HR:"HRD", IT:"ITD", Operations:"OPS", Other:"GEN",
};

function generateBuCode(buName, buType) {
  const prefix = TYPE_PREFIX[buType] || "GEN";
  const namePart = (buName || "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(w => w.slice(0, 3))
    .join("_")
    .slice(0, 12);
  const suffix = Math.floor(100 + Math.random() * 900);
  return namePart ? `${prefix}_${namePart}_${suffix}` : `${prefix}_BU_${suffix}`;
}

// ---- Confirm Delete Modal ----
function ConfirmModal({ title, message, confirmLabel, loading, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && !loading && onCancel()}>
      <div className="confirm-box">
        <div className="confirm-icon">🗑️</div>
        <div className="confirm-title">{title}</div>
        <div className="confirm-msg">{message}</div>
        <div className="confirm-actions">
          <button className="btn-cancel" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <><span className="spinner" style={{ width:14, height:14, borderWidth:2, borderTopColor:"#fff", borderColor:"rgba(255,255,255,0.4)" }} /> Deleting…</> : confirmLabel || "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}


// ---- Form Modal ----
const BLANK = {
  buName:"", buCode:"", parentBu:"", buType:"Sales", status:"Active", description:"",
  division:"", department:"", region:"", branch:"", costCenter:"", managerName:"",
  email:"", phone:"", website:"",
  addressLine1:"", addressLine2:"", city:"", state:"", country:"", postalCode:"",
  effectiveFrom:"", effectiveTo:"", currency:"INR", timeZone:"Asia/Kolkata",
  defaultSecurityRole:"", teamLink:"", accessScope:"", approvalManager:"",
};

function FormModal({ initial, onClose, onSaved, notify, allBUs }) {
  const isEdit = !!(initial && initial.id);
  const [form, setForm] = useState(() => {
    if (initial) return initial;
    return { ...BLANK, buCode: generateBuCode("", "Sales") };
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false); // reserved for async prefill / parent BU list load

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Auto (re)generate BU Code whenever name/type changes — only for new BUs
  useEffect(() => {
    if (isEdit) return;
    setForm(f => ({ ...f, buCode: generateBuCode(f.buName, f.buType) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.buName, form.buType, isEdit]);

  const handleSave = async () => {
    if (!form.buName.trim()) { notify("BU Name is required", "error"); return; }
    if (!form.buCode.trim()) { notify("BU Code is required", "error"); return; }
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/BusinessUnit/${initial.id}`, form);
        notify("Business Unit updated ✓");
      } else {
        await api.post("/BusinessUnit", form);
        notify("Business Unit created ✓");
      }
      onSaved();
      onClose();
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to save", "error");
    } finally { setSaving(false); }
  };

  const inp = (label, key, required, placeholder) => (
    <div className="field-group">
      <label className="field-label">{label} {required && <span className="req">*</span>}</label>
      <input className="field-input" value={form[key] || ""} onChange={e => set(key, e.target.value)} placeholder={placeholder || label} />
    </div>
  );

  const sel = (label, key, options) => (
    <div className="field-group">
      <label className="field-label">{label}</label>
      <select className="field-select" value={form[key] || ""} onChange={e => set(key, e.target.value)}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  const dateInp = (label, key, required) => (
    <div className="field-group">
      <label className="field-label">{label} {required && <span className="req">*</span>}</label>
      <input type="date" className="field-input" value={form[key] || ""} onChange={e => set(key, e.target.value)} />
    </div>
  );

  const parentOptions = allBUs.filter(b => b.id !== (initial && initial.id)).map(b => b.buName);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && !saving && onClose()}>
      <div className="modal-box">

        {saving && (
          <div className="form-loading-overlay">
            <span className="spinner" style={{ width:32, height:32 }} />
            <span>{isEdit ? "Updating Business Unit…" : "Creating Business Unit…"}</span>
          </div>
        )}

        <div className="modal-header modal-header-form">
          <div className="modal-title">{isEdit ? "✏️ Edit Business Unit" : "➕ New Business Unit"}</div>
          <button className="modal-close" onClick={onClose} disabled={saving}>✕</button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="empty-state">
              <div className="spinner" style={{ width:32, height:32, margin:"0 auto 12px" }} />
              Loading…
            </div>
          ) : (
          <div>

          {/* Section 1 */}
          <div className="form-section">
            <div className="section-label">🏷️ Basic Information</div>
            <div className="form-grid">
              {inp("BU Name", "buName", true, "e.g. Varanasi Sales")}
              <div className="field-group">
                <label className="field-label">BU Code <span className="req">*</span></label>
                <input className="field-input" value={form.buCode || ""} readOnly disabled />
                <span className="field-hint">⚡ Auto-generated based on BU name &amp; type — not editable</span>
              </div>
              <div className="field-group">
                <label className="field-label">Parent BU</label>
                <select className="field-select" value={form.parentBu || ""} onChange={e => set("parentBu", e.target.value)}>
                  <option value="">— None (Root BU) —</option>
                  {parentOptions.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                {parentOptions.length === 0 && (
                  <span className="field-hint">No other Business Units exist yet — this will be a Root BU.</span>
                )}
              </div>
              {sel("BU Type", "buType", ["Sales","Marketing","Support","Finance","HR","IT","Operations","Other"])}
              {sel("Status", "status", ["Active","Inactive","Draft"])}
              <div className="field-group form-grid-full" style={{ gridColumn:"1/-1" }}>
                <label className="field-label">Description</label>
                <textarea className="field-textarea" value={form.description || ""} onChange={e => set("description", e.target.value)} placeholder="Brief purpose and scope of this business unit" />
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div className="form-section">
            <div className="section-label">🏛️ Organizational Information</div>
            <div className="form-grid">
              {inp("Division", "division", false, "e.g. North India")}
              {inp("Department", "department", false, "e.g. Field Sales")}
              {inp("Region / Territory", "region", false, "e.g. East UP")}
              {inp("Branch", "branch", false, "e.g. Varanasi Branch")}
              {inp("Cost Center", "costCenter", false, "e.g. CC-2024")}
              {inp("Manager Name", "managerName", false, "BU Head / Manager")}
            </div>
          </div>

          {/* Section 3 */}
          <div className="form-section">
            <div className="section-label">📞 Contact Information</div>
            <div className="form-grid">
              {inp("Email", "email", false, "bu@company.com")}
              {inp("Phone", "phone", false, "+91-XXXXXXXXXX")}
              {inp("Website", "website", false, "https://...")}
            </div>
          </div>

          {/* Section 4 */}
          <div className="form-section">
            <div className="section-label">📍 Address Information</div>
            <div className="form-grid">
              {inp("Address Line 1", "addressLine1", false, "Street / Area")}
              {inp("Address Line 2", "addressLine2", false, "Building / Floor")}
              {inp("City", "city", false, "e.g. Varanasi")}
              {inp("State / Province", "state", false, "e.g. Uttar Pradesh")}
              {inp("Country", "country", false, "e.g. India")}
              {inp("Postal Code", "postalCode", false, "e.g. 221001")}
            </div>
          </div>

          {/* Section 5 */}
          <div className="form-section">
            <div className="section-label">⚙️ Control & Audit</div>
            <div className="form-grid">
              {dateInp("Effective From", "effectiveFrom")}
              {dateInp("Effective To", "effectiveTo")}
              {sel("Currency", "currency", ["INR","USD","EUR","GBP","AED","SGD","AUD"])}
              {inp("Time Zone", "timeZone", false, "e.g. Asia/Kolkata")}
            </div>
          </div>

          {/* Section 6 */}
          <div className="form-section">
            <div className="section-label">🛡️ Security & Access</div>
            <div className="form-grid">
              {inp("Default Security Role", "defaultSecurityRole", false, "e.g. Sales Rep")}
              {inp("Team Link", "teamLink", false, "Team name or ID")}
              {sel("Access Scope", "accessScope", ["","BU Only","BU & Sub-BUs","All"])}
              {inp("Approval Manager", "approvalManager", false, "Manager for approvals")}
            </div>
          </div>

        </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-save" onClick={handleSave} disabled={saving}>
            {saving ? <><span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> Saving…</> : isEdit ? "Save Changes" : "Create BU"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Main Component ----
export default function BusinessUnit() {
  const [bus, setBus]           = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState("ALL");
  const [search, setSearch]     = useState("");
  const [formModal, setFormModal] = useState(null); // null | {mode:"new"|"edit", data?}
  const [viewModal, setViewModal] = useState(null); // null | buObject
  const [deleteTarget, setDeleteTarget] = useState(null); // null | buObject
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast]       = useState(null);

  const notify = useCallback((msg, type = "success") => {
    setToast({ msg, type, key: Date.now() });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/BusinessUnit");
      setBus(res.data || []);
    } catch {
      notify("Failed to load Business Units", "error");
    } finally { setLoading(false); }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/BusinessUnit/${deleteTarget.id}`);
      notify("Business Unit deleted", "warning");
      setDeleteTarget(null);
      load();
    } catch {
      notify("Delete failed", "error");
    } finally { setDeleting(false); }
  };

  // Filter logic
  const FILTERS = [
    ["ALL",        "All BUs",      ""],
    ["Active",     "Active",       "active-green"],
    ["Inactive",   "Inactive",     "active-red"],
    ["Sales",      "Sales",        "active-orange"],
    ["Marketing",  "Marketing",    "active-purple"],
    ["Support",    "Support",      ""],
  ];

  const filtered = bus.filter(b => {
    const matchFilter =
      filter === "ALL"      ? true :
      filter === "Active"   ? b.status === "Active" :
      filter === "Inactive" ? b.status === "Inactive" :
      b.buType === filter;

    const q = search.toLowerCase();
    const matchSearch = !q || [b.buName, b.buCode, b.region, b.managerName, b.city, b.division]
      .some(v => v && v.toLowerCase().includes(q));

    return matchFilter && matchSearch;
  });

  const kpi = [
    { label:"Total BUs",   value: bus.length,                                     cls:"kpi-blue",   icon:"🏢" },
    { label:"Active",      value: bus.filter(b => b.status === "Active").length,  cls:"kpi-green",  icon:"✅" },
    { label:"Inactive",    value: bus.filter(b => b.status === "Inactive").length,cls:"kpi-orange", icon:"⏸️" },
    { label:"Divisions",   value: [...new Set(bus.map(b=>b.division).filter(Boolean))].length, cls:"kpi-purple", icon:"🗂️" },
    { label:"Regions",     value: [...new Set(bus.map(b=>b.region).filter(Boolean))].length,  cls:"kpi-cyan",   icon:"🌏" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="bu-app">

        {/* Header */}
        <div className="bu-header">
          <div className="hdr-left">
            <div className="hdr-icon">🏢</div>
            <div>
              <div className="hdr-title">Business Units</div>
              <div className="hdr-sub">Manage departments, regions, and divisions </div>
            </div>
          </div>
          <div className="hdr-right">
            <span className="badge" style={{ background:"rgba(255,255,255,0.22)", color:"#fff", fontSize:13, padding:"6px 14px" }}>
              {bus.filter(b=>b.status==="Active").length} active
            </span>
            <button className="add-btn" onClick={() => setFormModal({ mode:"new" })}>
              ＋ New BU
            </button>
          </div>
        </div>

        {/* KPI row */}
        <div className="kpi-row">
          {kpi.map((k, i) => (
            <div key={i} className={`kpi-card ${k.cls}`}>
              <div>
                <div className="kpi-label">{k.label}</div>
                <div className="kpi-value">{loading ? "—" : k.value}</div>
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
            <div className="toolbar-right">
              <input
                className="search-box"
                placeholder="🔍 Search BU name, code, city…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <span style={{ fontSize:12, color:"#94A3B8" }}>{filtered.length} BU{filtered.length !== 1 ? "s" : ""}</span>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="spinner" style={{ width:32, height:32, margin:"0 auto 12px" }} />
              Loading…
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏢</div>
              {bus.length === 0 ? "No Business Units found. Create your first one!" : "No BUs match this filter."}
            </div>
          ) : (
            <table className="bu-table">
              <thead>
                <tr>
                  <th>Business Unit</th>
                  <th>Type / Division</th>
                  <th>Region</th>
                  <th>Manager</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => {
                  const col = getBuColor(b.buType);
                  return (
                    <tr key={b.id}>
                      <td>
                        <div className="bu-name-cell">
                          <div className="bu-avatar" style={{ background:col.bg, color:col.color }}>
                            {col.emoji}
                          </div>
                          <div>
                            <div className="bu-name-text">{b.buName}</div>
                            <div className="bu-code-text">{b.buCode || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <span className="type-pill" style={{ background:col.bg, color:col.color }}>
                            {col.emoji} {b.buType || "—"}
                          </span>
                          {b.division && <div style={{ fontSize:11, color:"#94A3B8", marginTop:4 }}>{b.division}</div>}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize:13, color:"#1E293B" }}>{b.region || "—"}</div>
                        {b.city && <div style={{ fontSize:11, color:"#94A3B8" }}>📍 {b.city}{b.state ? `, ${b.state}` : ""}</div>}
                      </td>
                      <td>
                        <div style={{ fontSize:13, color:"#1E293B" }}>{b.managerName || "—"}</div>
                        {b.parentBu && <div style={{ fontSize:11, color:"#94A3B8", marginTop:2 }}>↳ {b.parentBu}</div>}
                      </td>
                      <td>
                        {b.email && <div style={{ fontSize:11, color:"#475569" }}>✉️ {b.email}</div>}
                        {b.phone && <div style={{ fontSize:11, color:"#475569" }}>📞 {b.phone}</div>}
                        {!b.email && !b.phone && <span style={{ color:"#CBD5E1", fontSize:12 }}>—</span>}
                      </td>
                      <td>
                        <span className={`badge ${b.status === "Active" ? "badge-active" : "badge-inactive"}`}>
                          {b.status === "Active" ? "✓" : "○"} {b.status || "—"}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="act-btn act-view" onClick={() => setViewModal(b)}>View</button>
                          <button className="act-btn act-edit" onClick={() => setFormModal({ mode:"edit", data:b })}>Edit</button>
                          <button className="act-btn act-del" onClick={() => setDeleteTarget(b)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Form Modal */}
        {formModal && (
          <FormModal
            initial={formModal.mode === "edit" ? formModal.data : null}
            onClose={() => setFormModal(null)}
            onSaved={load}
            notify={notify}
            allBUs={bus}
          />
        )}

        {/* View Modal */}
        {viewModal && (
          <ViewModal
            bu={viewModal}
            onClose={() => setViewModal(null)}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <ConfirmModal
            title="Delete Business Unit?"
            message={<>Are you sure you want to delete <strong>{deleteTarget.buName}</strong> ({deleteTarget.buCode || "—"})? This action cannot be undone.</>}
            confirmLabel="Delete"
            loading={deleting}
            onConfirm={confirmDelete}
            onCancel={() => !deleting && setDeleteTarget(null)}
          />
        )}

        {/* Toast */}
        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </>
  );
}