import React, { useEffect, useState, useMemo } from "react";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import api from "../../api/api";
import { getDropdownValues } from "../../data/dropdownService";

const P = {
  referral: { grad: "linear-gradient(135deg,#4338CA,#6D28D9)", light: "#EDE9FE", text: "#4C1D95", border: "#C4B5FD", chip: "#5B21B6" },
  channel:  { grad: "linear-gradient(135deg,#065F46,#047857)", light: "#ECFDF5", text: "#064E3B", border: "#6EE7B7", chip: "#065F46" },
  store:    { grad: "linear-gradient(135deg,#C2410C,#EA580C)", light: "#FFF7ED", text: "#7C2D12", border: "#FED7AA", chip: "#C2410C" },
};

const EMPTY_RP = { referralPartnerName:"", referralCode:"", partnerType:"Individual", contactPerson:"", mobileNumber:"", email:"", address:"", city:"", state:"", country:"India", notificationPreference:"Both", creditWindowDays:"", commissionType:"Percentage", commissionValue:"", bankDetails:"", panOrTaxId:"", status:"Active", notes:"" };
const EMPTY_CP = { channelPartnerName:"", partnerType:"Distributor", businessFunction:"Sales", enterprisePartnerManager:"", partnerManager:"", parentChannelPartner:"", company:"", contactPerson:"", mobileNumber:"", email:"", address:"", gstNumber:"", panNumber:"", territory:"", channelCode:"", agreementStartDate:"", agreementEndDate:"", status:"Active", activityNotes:"" };
const EMPTY_ST = { storeCode:"", storeName:"", storeType:"Retail Store", ownerName:"", contactPerson:"", mobileNumber:"", email:"", address:"", city:"", state:"", pincode:"", gpsLatitude:"", gpsLongitude:"", territory:"", beatName:"", openingDate:"", gstNumber:"", status:"Active", notes:"" };

// ─── Status options are now dynamically loaded from DB via useLookup ───

const statusColor = (s) => {
  const m = {
    Active:"#059669", Approved:"#059669", Onboarding:"#0891B2", Confirmed:"#0891B2",
    Inactive:"#94A3B8", Closed:"#94A3B8", "Under Setup":"#94A3B8", "Temporarily Closed":"#94A3B8",
    "Pending Approval":"#D97706", Suspended:"#D97706",
    Blocked:"#DC2626", Terminated:"#DC2626",
  };
  return m[s] || "#64748B";
};

const avColor = (name="") => {
  const cs = ["#4F46E5","#0891B2","#059669","#D97706","#DC2626","#7C3AED","#DB2777","#065F46"];
  return cs[(name||"").charCodeAt(0) % cs.length];
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body,#root{font-family:'DM Sans',sans-serif;background:#EEF2F7;color:#0F172A}
.pm-wrap{padding:24px;width:100%;font-family:'DM Sans',sans-serif}

/* ── Banner Header (matches Companies style) ── */
.pm-banner{
  border-radius:16px;
  padding:26px 32px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:20px;
  position:relative;
  overflow:hidden;
  min-height:90px;
}
.pm-banner::before{
  content:'';position:absolute;
  top:-60px;right:-60px;
  width:220px;height:220px;border-radius:50%;
  background:rgba(255,255,255,0.06);
}
.pm-banner::after{
  content:'';position:absolute;
  bottom:-40px;right:160px;
  width:120px;height:120px;border-radius:50%;
  background:rgba(255,255,255,0.04);
}
.pm-banner-left{display:flex;align-items:center;gap:16px;position:relative;z-index:1}
.pm-banner-icon{
  width:52px;height:52px;
  background:rgba(255,255,255,0.15);
  border:1.5px solid rgba(255,255,255,0.3);
  border-radius:14px;
  display:flex;align-items:center;justify-content:center;
  font-size:24px;
  backdrop-filter:blur(4px);
}
.pm-banner-title{font-size:22px;font-weight:800;color:#fff;line-height:1.2;letter-spacing:-0.3px}
.pm-banner-sub{font-size:12.5px;color:rgba(255,255,255,0.65);margin-top:4px;font-weight:400}
.pm-banner-right{position:relative;z-index:1}
.pm-btn-add{
  background:rgba(255,255,255,0.18);
  border:1.5px solid rgba(255,255,255,0.4);
  color:#fff;
  font-family:'DM Sans',sans-serif;
  font-size:13.5px;font-weight:700;
  padding:10px 22px;
  border-radius:10px;
  cursor:pointer;
  display:flex;align-items:center;gap:7px;
  transition:all .15s;
  backdrop-filter:blur(4px);
  letter-spacing:0.1px;
}
.pm-btn-add:hover{background:rgba(255,255,255,0.28);transform:translateY(-1px)}

/* ── KPI Row (matches screenshot style) ── */
.pm-kpi-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px}
.pm-kpi{
  border-radius:14px;
  padding:20px 22px;
  display:flex;align-items:center;justify-content:space-between;
  position:relative;overflow:hidden;
  box-shadow:0 4px 20px rgba(0,0,0,0.18);
  min-height:90px;
}
.pm-kpi::before{
  content:'';position:absolute;
  right:-20px;top:-20px;
  width:90px;height:90px;border-radius:50%;
  background:rgba(255,255,255,0.08);
}
.pm-kpi-text{position:relative;z-index:1}
.pm-kpi-lbl{font-size:10px;font-weight:700;color:rgba(255,255,255,0.75);text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px}
.pm-kpi-val{font-size:34px;font-weight:800;color:#fff;line-height:1;letter-spacing:-1px}
.pm-kpi-hint{font-size:10.5px;color:rgba(255,255,255,0.6);margin-top:4px;display:flex;align-items:center;gap:4px}
.pm-kpi-icon-wrap{
  width:46px;height:46px;
  background:rgba(255,255,255,0.18);
  border:1.5px solid rgba(255,255,255,0.25);
  border-radius:12px;
  display:flex;align-items:center;justify-content:center;
  font-size:20px;
  position:relative;z-index:1;
  flex-shrink:0;
}

/* ── Tabs ── */
.pm-tabs{
  display:flex;gap:2px;
  background:#fff;
  border-radius:13px;
  border:1px solid #E2E8F0;
  padding:5px;
  margin-bottom:20px;
  box-shadow:0 1px 4px rgba(0,0,0,.04);
}
.pm-tab{
  flex:1;padding:10px 16px;
  border:none;background:none;cursor:pointer;
  font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;
  color:#64748B;border-radius:9px;
  transition:all .18s;
  display:flex;align-items:center;justify-content:center;gap:8px;
}
.pm-tab:hover{background:#F8FAFC;color:#1E293B}
.pm-tab.active{color:#fff;font-weight:700;box-shadow:0 2px 10px rgba(0,0,0,.15)}
.pm-tab-badge{
  font-size:10.5px;font-weight:700;
  padding:2px 8px;border-radius:20px;
  background:rgba(255,255,255,0.25);
  color:inherit;
  min-width:22px;text-align:center;
}
.pm-tab:not(.active) .pm-tab-badge{background:#F1F5F9;color:#64748B}

/* ── Main card ── */
.pm-card{background:#fff;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 2px 8px rgba(0,0,0,.04);overflow:hidden}
.pm-toolbar{
  padding:12px 18px;
  border-bottom:1px solid #F1F5F9;
  display:flex;align-items:center;justify-content:space-between;
  gap:10px;flex-wrap:wrap;
}
.pm-toolbar-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.pm-search-wrap{position:relative}
.pm-search-input{
  font-family:'DM Sans',sans-serif;font-size:13px;
  background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:9px;
  padding:7px 12px 7px 36px;outline:none;width:230px;
  transition:all .15s;color:#0F172A;
}
.pm-search-input:focus{background:#fff;border-color:#4F46E5;box-shadow:0 0 0 3px rgba(79,70,229,.09)}
.pm-search-icon{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;font-size:14px}
.pm-count-badge{font-size:12px;font-weight:700;background:#EFF6FF;color:#2563EB;padding:3px 10px;border-radius:6px}
.pm-status-filter{
  font-family:'DM Sans',sans-serif;font-size:12.5px;
  border:1.5px solid #E2E8F0;border-radius:8px;
  padding:6px 10px;outline:none;
  background:#F8FAFC;color:#374151;cursor:pointer;
}

/* ── Table ── */
.pm-tbl-wrap{overflow-x:auto}
.pm-tbl{width:100%;border-collapse:collapse}
.pm-tbl thead{background:#F8FAFC}
.pm-tbl th{
  font-size:10px;font-weight:700;color:#64748B;
  text-transform:uppercase;letter-spacing:.07em;
  padding:10px 16px;text-align:left;
  border-bottom:2px solid #E2E8F0;white-space:nowrap;
}
.pm-tbl td{
  font-size:13px;color:#1E293B;
  padding:12px 16px;
  border-bottom:1px solid #F1F5F9;
  vertical-align:middle;
}
.pm-tbl tr:last-child td{border-bottom:none}
.pm-tbl tbody tr:hover td{background:#FAFBFF}
.pm-mono{font-family:monospace;font-size:11px;background:#F1F5F9;padding:2px 7px;border-radius:4px;color:#475569;letter-spacing:.02em}
.pm-avatar{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0}
.pm-status-chip{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px}
.pm-act-btns{display:flex;gap:4px;align-items:center;justify-content:flex-end}
.pm-act-btn{
  background:none;border:none;cursor:pointer;
  padding:6px 8px;border-radius:7px;
  display:flex;align-items:center;
  font-size:14px;transition:all .12s;
  color:#64748B;
}
.pm-act-btn.edit:hover{background:#EFF6FF;color:#2563EB}
.pm-act-btn.del:hover{background:#FEF2F2;color:#DC2626}

/* ── Empty ── */
.pm-empty{text-align:center;padding:60px 20px;color:#94A3B8}
.pm-empty-icon{font-size:42px;margin-bottom:12px;opacity:.7}
.pm-empty-text{font-size:14px;font-weight:700;color:#64748B;margin-bottom:5px}
.pm-empty-sub{font-size:12px;color:#94A3B8}

/* ── Pagination ── */
.pm-pagination{
  display:flex;align-items:center;justify-content:space-between;
  padding:11px 18px;border-top:1px solid #F1F5F9;flex-wrap:wrap;gap:8px;
}
.pm-pag-info{font-size:12px;color:#94A3B8}
.pm-pag-btns{display:flex;gap:4px}
.pm-pag-btn{
  font-family:'DM Sans',sans-serif;font-size:12.5px;font-weight:600;
  padding:5px 11px;border-radius:7px;
  border:1.5px solid #E2E8F0;background:#fff;color:#374151;
  cursor:pointer;transition:all .12s;
}
.pm-pag-btn:hover:not(:disabled){background:#F8FAFC}
.pm-pag-btn.active{color:#fff;border-color:transparent}
.pm-pag-btn:disabled{opacity:.4;cursor:not-allowed}

/* ── Modal ── */
.pm-overlay{
  position:fixed;inset:0;
  background:rgba(15,23,42,0.55);
  z-index:1200;
  display:flex;align-items:center;justify-content:center;
  padding:16px;backdrop-filter:blur(3px);
}
.pm-modal{
  background:#fff;border-radius:18px;
  width:100%;max-width:800px;max-height:92vh;
  display:flex;flex-direction:column;
  box-shadow:0 32px 80px rgba(0,0,0,0.35);
  overflow:hidden;
}
.pm-modal-hdr{padding:20px 26px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.pm-modal-title{font-size:15px;font-weight:800;color:#fff;letter-spacing:-0.2px}
.pm-modal-close{
  background:rgba(255,255,255,0.18);border:none;color:#fff;
  width:32px;height:32px;border-radius:9px;cursor:pointer;
  font-size:16px;display:flex;align-items:center;justify-content:center;
  transition:background .13s;
}
.pm-modal-close:hover{background:rgba(255,255,255,0.3)}
.pm-modal-body{overflow-y:auto;padding:24px 26px;flex:1}
.pm-modal-footer{
  padding:14px 26px;background:#F8FAFC;
  border-top:1px solid #E2E8F0;
  display:flex;justify-content:flex-end;gap:10px;flex-shrink:0;
}

/* ── Form ── */
.pm-section-title{
  font-size:10.5px;font-weight:800;
  text-transform:uppercase;letter-spacing:.08em;
  margin-bottom:14px;padding-bottom:8px;
  border-bottom:2px solid #F1F5F9;
  display:flex;align-items:center;gap:6px;
}
.pm-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px 20px;margin-bottom:22px}
.pm-grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px 20px;margin-bottom:22px}
.pm-lbl{font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px}
.pm-lbl.req::after{content:" *";color:#EF4444}
.pm-input,.pm-select,.pm-textarea{
  font-family:'DM Sans',sans-serif;font-size:13px;
  width:100%;border:1.5px solid #E2E8F0;border-radius:9px;
  padding:8.5px 12px;outline:none;background:#fff;color:#0F172A;
  transition:border-color .15s,box-shadow .15s;
}
.pm-input:focus,.pm-select:focus,.pm-textarea:focus{
  border-color:#4F46E5;box-shadow:0 0 0 3px rgba(79,70,229,.09);
}
.pm-textarea{resize:vertical;min-height:76px}
.pm-select{cursor:pointer}

/* ── Buttons ── */
.pm-btn{
  font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;
  padding:9px 22px;border-radius:10px;border:none;cursor:pointer;
  transition:all .15s;display:inline-flex;align-items:center;gap:6px;
}
.pm-btn-primary{color:#fff}
.pm-btn-primary:hover{opacity:.88;transform:translateY(-1px)}
.pm-btn-secondary{background:#fff;color:#64748B;border:1.5px solid #E2E8F0}
.pm-btn-secondary:hover{background:#F8FAFC}

/* ── Toast ── */
.pm-toast{
  position:fixed;bottom:24px;right:24px;z-index:2000;
  padding:13px 20px;border-radius:12px;
  font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:600;color:#fff;
  box-shadow:0 8px 28px rgba(0,0,0,.2);
  animation:pm-toast-in .25s cubic-bezier(.34,1.56,.64,1);
}
@keyframes pm-toast-in{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}

/* ── Delete confirm ── */
.pm-del-confirm{
  background:#fff;border-radius:18px;
  padding:36px 32px;max-width:380px;width:100%;
  text-align:center;box-shadow:0 32px 80px rgba(0,0,0,.35);
}
`;

const ROWS = 10;

const Lbl = ({ ch, req }) => <div className={`pm-lbl${req?" req":""}`}>{ch}</div>;
const Inp = ({ label, req, value, onChange, type="text", placeholder="" }) => (
  <div>
    <Lbl ch={label} req={req} />
    <input className="pm-input" type={type} value={value||""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} />
  </div>
);
const Sel = ({ label, req, value, onChange, options }) => (
  <div>
    <Lbl ch={label} req={req} />
    <select className="pm-select" value={value||""} onChange={e=>onChange(e.target.value)}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);
const Txt = ({ label, value, onChange, placeholder="" }) => (
  <div>
    <Lbl ch={label} />
    <textarea className="pm-textarea" value={value||""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} />
  </div>
);

function Toast({ msg, sev }) {
  if (!msg) return null;
  const bg = sev==="error" ? "#DC2626" : sev==="warning" ? "#D97706" : "#059669";
  return <div className="pm-toast" style={{ background: bg }}>{msg}</div>;
}

function DeleteConfirm({ name, onConfirm, onCancel }) {
  return (
    <div className="pm-overlay" onClick={onCancel}>
      <div className="pm-del-confirm" onClick={e=>e.stopPropagation()}>
        <div style={{ fontSize:42,marginBottom:12 }}>🗑️</div>
        <div style={{ fontSize:17,fontWeight:800,color:"#1E293B",marginBottom:6 }}>Delete record?</div>
        <div style={{ fontSize:13,color:"#64748B",marginBottom:26,lineHeight:1.6 }}>
          <strong style={{ color:"#1E293B" }}>{name}</strong> will be permanently removed and cannot be recovered.
        </div>
        <div style={{ display:"flex",gap:10,justifyContent:"center" }}>
          <button className="pm-btn pm-btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="pm-btn pm-btn-primary" style={{ background:"#DC2626" }} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

function ListPanel({ palette, records, cols, onAdd, onEdit, onDelete, loading, accentGrad, onAudit }) {
  const [search, setSearch]           = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage]               = useState(1);
  const [delTarget, setDelTarget]     = useState(null);

  const allStatuses = ["All", ...new Set((records||[]).map(r=>r.status).filter(Boolean))];

  const filtered = useMemo(() => {
    let list = records || [];
    if (statusFilter !== "All") list = list.filter(r => r.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(r => Object.values(r).some(v => String(v||"").toLowerCase().includes(q)));
    }
    return list;
  }, [records, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS));
  const paginated  = filtered.slice((page-1)*ROWS, page*ROWS);
  const active     = (records||[]).filter(r=>r.status==="Active").length;
  const thisMonth  = (records||[]).filter(r=>r.createdAt && new Date(r.createdAt).getMonth()===new Date().getMonth()).length;

  const kpis = [
    { label:"Total", val: records.length,         hint:"All registered",        icon:"📋", bg:"linear-gradient(135deg,#1E40AF,#2563EB)" },
    { label:"Active", val: active,                hint:"Currently active",       icon:"✅", bg:"linear-gradient(135deg,#065F46,#059669)" },
    { label:"Inactive",val: records.length-active, hint:"Awaiting activation",   icon:"⏸️", bg:"linear-gradient(135deg,#B45309,#D97706)" },
    { label:"This Month",val: thisMonth,           hint:"Added this month",      icon:"📅", bg:"linear-gradient(135deg,#7C2D12,#C2410C)" },
  ];

  return (
    <div>
      {/* KPI Cards */}
      <div className="pm-kpi-row">
        {kpis.map(k => (
          <div key={k.label} className="pm-kpi" style={{ background: k.bg }}>
            <div className="pm-kpi-text">
              <div className="pm-kpi-lbl">{k.label}</div>
              <div className="pm-kpi-val">{k.val}</div>
              <div className="pm-kpi-hint">↗ {k.hint}</div>
            </div>
            <div className="pm-kpi-icon-wrap">{k.icon}</div>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <div className="pm-card">
        <div className="pm-toolbar">
          <div className="pm-toolbar-left">
            <div className="pm-search-wrap">
              <span className="pm-search-icon">🔍</span>
              <input
                className="pm-search-input"
                placeholder="Search…"
                value={search}
                onChange={e=>{setSearch(e.target.value);setPage(1);}}
              />
            </div>
            <select className="pm-status-filter" value={statusFilter} onChange={e=>{setStatusFilter(e.target.value);setPage(1);}}>
              {allStatuses.map(s=><option key={s}>{s}</option>)}
            </select>
            <span className="pm-count-badge">{filtered.length} records</span>
          </div>
        </div>

        <div className="pm-tbl-wrap">
          {loading ? (
            <div className="pm-empty">
              <div className="pm-empty-icon">⏳</div>
              <div className="pm-empty-text">Loading…</div>
            </div>
          ) : paginated.length === 0 ? (
            <div className="pm-empty">
              <div className="pm-empty-icon">📭</div>
              <div className="pm-empty-text">No records found</div>
              <div className="pm-empty-sub">Try adjusting your search or add a new record</div>
            </div>
          ) : (
            <table className="pm-tbl">
              <thead>
                <tr>
                  {cols.map(c=><th key={c.key}>{c.label}</th>)}
                  <th style={{textAlign:"right"}}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(row => (
                  <tr key={row.id}>
                    {cols.map(c => (
                      <td key={c.key}>
                        {c.key==="status" ? (
                          <span className="pm-status-chip" style={{ background:statusColor(row[c.key])+"18", color:statusColor(row[c.key]) }}>
                            <span style={{ width:6,height:6,borderRadius:"50%",background:statusColor(row[c.key]),display:"inline-block" }} />
                            {row[c.key]||"—"}
                          </span>
                        ) : c.mono ? (
                          <span className="pm-mono">{row[c.key]||"—"}</span>
                        ) : c.avatar ? (
                          <div style={{ display:"flex",alignItems:"center",gap:9 }}>
                            <div className="pm-avatar" style={{ background:avColor(row[c.key]) }}>
                              {(row[c.key]||"?").charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontWeight:600,color:"#0F172A" }}>{row[c.key]||"—"}</span>
                          </div>
                        ) : (
                          <span style={{ color:"#334155" }}>{row[c.key]||"—"}</span>
                        )}
                      </td>
                    ))}
                    {/* Actions — stopPropagation not needed since row click is gone */}
                    <td>
                      <div className="pm-act-btns">
                        <button className="pm-act-btn edit" title="Edit" onClick={()=>onEdit(row)}>✏️</button>
                        <AuditWhoButton iconSize={14} style={{ width: 26, height: 26 }} onClick={() => onAudit && onAudit(row)} />
                        <button className="pm-act-btn del"  title="Delete" onClick={()=>setDelTarget(row)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="pm-pagination">
          <div className="pm-pag-info">
            Showing {filtered.length===0 ? "0" : `${(page-1)*ROWS+1}–${Math.min(page*ROWS,filtered.length)}`} of {filtered.length}
          </div>
          <div className="pm-pag-btns">
            <button className="pm-pag-btn" disabled={page===1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
            {Array.from({length:totalPages},(_,i)=>i+1)
              .slice(Math.max(0,page-2), page+3)
              .map(n=>(
                <button key={n}
                  className={`pm-pag-btn${n===page?" active":""}`}
                  style={n===page ? { background:palette.chip } : {}}
                  onClick={()=>setPage(n)}>
                  {n}
                </button>
              ))
            }
            <button className="pm-pag-btn" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next →</button>
          </div>
        </div>
      </div>

      {delTarget && (
        <DeleteConfirm
          name={delTarget.referralPartnerName || delTarget.channelPartnerName || delTarget.storeName || "Record"}
          onConfirm={()=>{ onDelete(delTarget.id); setDelTarget(null); }}
          onCancel={()=>setDelTarget(null)}
        />
      )}
    </div>
  );
}

/* ─────────────────── FORMS ─────────────────── */

function ReferralForm({ form, setForm, onSave, onClose, saving }) {
  const partnerTypes             = getDropdownValues("PARTNER_TYPE");
  const partnerStatuses          = getDropdownValues("PARTNER_STATUS");
  const notificationPreferences  = getDropdownValues("NOTIFICATION_PREFERENCE");
  const commissionTypes          = getDropdownValues("COMMISSION_TYPE");

  const f = (k,v) => setForm(p=>({...p,[k]:v}));
  return (
    <div className="pm-overlay">
      <div className="pm-modal">
        <div className="pm-modal-hdr" style={{ background: P.referral.grad }}>
          <span className="pm-modal-title">{form.id?"Edit":"New"} Referral Partner</span>
          <button className="pm-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="pm-modal-body">
          <div className="pm-section-title" style={{ color: P.referral.text }}>🆔 Partner Identity</div>
          <div className="pm-grid-2">
            <Inp label="Partner Name" req value={form.referralPartnerName} onChange={v=>f("referralPartnerName",v)} />
            <Inp label="Referral Code" req value={form.referralCode} onChange={v=>f("referralCode",v)} placeholder="e.g. SHARMA01" />
            <Sel label="Partner Type" value={form.partnerType} onChange={v=>f("partnerType",v)} options={partnerTypes} />
            <Sel label="Status" value={form.status} onChange={v=>f("status",v)} options={partnerStatuses} />
          </div>
          <div className="pm-section-title" style={{ color: P.referral.text }}>📞 Contact</div>
          <div className="pm-grid-2">
            <Inp label="Contact Person" value={form.contactPerson} onChange={v=>f("contactPerson",v)} />
            <Inp label="Mobile Number" value={form.mobileNumber} onChange={v=>f("mobileNumber",v)} placeholder="+91XXXXXXXXXX" />
            <Inp label="Email" type="email" value={form.email} onChange={v=>f("email",v)} />
            <Inp label="Address" value={form.address} onChange={v=>f("address",v)} />
          </div>
          <div className="pm-grid-3">
            <Inp label="City" value={form.city} onChange={v=>f("city",v)} />
            <Inp label="State" value={form.state} onChange={v=>f("state",v)} />
            <Inp label="Country" value={form.country} onChange={v=>f("country",v)} />
          </div>
          <div className="pm-section-title" style={{ color: P.referral.text }}>💰 Commission & Compliance</div>
          <div className="pm-grid-2">
            <Sel label="Notification Preference" value={form.notificationPreference} onChange={v=>f("notificationPreference",v)} options={notificationPreferences} />
            <Inp label="Credit Window Days" type="number" value={form.creditWindowDays} onChange={v=>f("creditWindowDays",v)} placeholder="e.g. 30" />
            <Sel label="Commission Type" value={form.commissionType} onChange={v=>f("commissionType",v)} options={commissionTypes} />
            <Inp label="Commission Value" value={form.commissionValue} onChange={v=>f("commissionValue",v)} placeholder="e.g. 5% or ₹500" />
            <Inp label="Bank Details" value={form.bankDetails} onChange={v=>f("bankDetails",v)} placeholder="Bank / Account No." />
            <Inp label="PAN / Tax ID" value={form.panOrTaxId} onChange={v=>f("panOrTaxId",v)} placeholder="ABCDE1234F" />
          </div>
          <Txt label="Notes" value={form.notes} onChange={v=>f("notes",v)} placeholder="Internal remarks…" />
        </div>
        <div className="pm-modal-footer">
          <button className="pm-btn pm-btn-secondary" onClick={onClose}>Cancel</button>
          <button className="pm-btn pm-btn-primary" style={{ background: P.referral.chip }} onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : (form.id ? "Update Partner" : "Save Partner")}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChannelForm({ form, setForm, onSave, onClose, saving }) {
  const partnerTypes       = getDropdownValues("PARTNER_TYPE");
  const businessFunctions  = getDropdownValues("BUSINESS_FUNCTION");
  const partnerStatuses    = getDropdownValues("PARTNER_STATUS");

  const f = (k,v) => setForm(p=>({...p,[k]:v}));
  return (
    <div className="pm-overlay">
      <div className="pm-modal">
        <div className="pm-modal-hdr" style={{ background: P.channel.grad }}>
          <span className="pm-modal-title">{form.id?"Edit":"New"} Channel Partner</span>
          <button className="pm-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="pm-modal-body">
          <div className="pm-section-title" style={{ color: P.channel.text }}>🏢 Partner Identity</div>
          <div className="pm-grid-2">
            <Inp label="Partner Name" req value={form.channelPartnerName} onChange={v=>f("channelPartnerName",v)} />
            <Inp label="Channel Code" value={form.channelCode} onChange={v=>f("channelCode",v)} placeholder="e.g. EASTUP01" />
            <Sel label="Partner Type" value={form.partnerType} onChange={v=>f("partnerType",v)} options={partnerTypes} />
            <Sel label="Business Function" value={form.businessFunction} onChange={v=>f("businessFunction",v)} options={businessFunctions} />
            <Inp label="Company" value={form.company} onChange={v=>f("company",v)} />
            <Inp label="Parent Channel Partner" value={form.parentChannelPartner} onChange={v=>f("parentChannelPartner",v)} placeholder="Parent hierarchy" />
            <Sel label="Status" value={form.status} onChange={v=>f("status",v)} options={partnerStatuses} />
            <Inp label="Territory" value={form.territory} onChange={v=>f("territory",v)} placeholder="e.g. East UP" />
          </div>
          <div className="pm-section-title" style={{ color: P.channel.text }}>👤 Contacts & Managers</div>
          <div className="pm-grid-2">
            <Inp label="Contact Person" value={form.contactPerson} onChange={v=>f("contactPerson",v)} />
            <Inp label="Mobile Number" value={form.mobileNumber} onChange={v=>f("mobileNumber",v)} placeholder="+91XXXXXXXXXX" />
            <Inp label="Email" type="email" value={form.email} onChange={v=>f("email",v)} />
            <Inp label="Address" value={form.address} onChange={v=>f("address",v)} />
            <Inp label="Enterprise Partner Manager" value={form.enterprisePartnerManager} onChange={v=>f("enterprisePartnerManager",v)} />
            <Inp label="Partner Manager" value={form.partnerManager} onChange={v=>f("partnerManager",v)} />
          </div>
          <div className="pm-section-title" style={{ color: P.channel.text }}>📋 Agreement & Compliance</div>
          <div className="pm-grid-2">
            <Inp label="Agreement Start Date" type="date" value={form.agreementStartDate} onChange={v=>f("agreementStartDate",v)} />
            <Inp label="Agreement End Date" type="date" value={form.agreementEndDate} onChange={v=>f("agreementEndDate",v)} />
            <Inp label="GST Number" value={form.gstNumber} onChange={v=>f("gstNumber",v)} placeholder="09ABCDE1234F1Z5" />
            <Inp label="PAN Number" value={form.panNumber} onChange={v=>f("panNumber",v)} placeholder="ABCDE1234F" />
          </div>
          <Txt label="Activity Notes" value={form.activityNotes} onChange={v=>f("activityNotes",v)} placeholder="Updates and remarks…" />
        </div>
        <div className="pm-modal-footer">
          <button className="pm-btn pm-btn-secondary" onClick={onClose}>Cancel</button>
          <button className="pm-btn pm-btn-primary" style={{ background: P.channel.chip }} onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : (form.id ? "Update Partner" : "Save Partner")}
          </button>
        </div>
      </div>
    </div>
  );
}

function StoreForm({ form, setForm, onSave, onClose, saving }) {
  const storeTypes    = getDropdownValues("STORE_TYPE");
  const storeStatuses = getDropdownValues("PARTNER_STATUS");

  const f = (k,v) => setForm(p=>({...p,[k]:v}));
  return (
    <div className="pm-overlay">
      <div className="pm-modal">
        <div className="pm-modal-hdr" style={{ background: P.store.grad }}>
          <span className="pm-modal-title">{form.id?"Edit":"New"} B2C Store</span>
          <button className="pm-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="pm-modal-body">
          <div className="pm-section-title" style={{ color: P.store.text }}>🏪 Store Identity</div>
          <div className="pm-grid-2">
            <Inp label="Store Name" req value={form.storeName} onChange={v=>f("storeName",v)} />
            <Inp label="Store Code" value={form.storeCode} onChange={v=>f("storeCode",v)} placeholder="e.g. VNS001" />
            <Sel label="Store Type" value={form.storeType} onChange={v=>f("storeType",v)} options={storeTypes} />
            <Sel label="Status" value={form.status} onChange={v=>f("status",v)} options={storeStatuses} />
            <Inp label="Owner Name" value={form.ownerName} onChange={v=>f("ownerName",v)} />
            <Inp label="Opening Date" type="date" value={form.openingDate} onChange={v=>f("openingDate",v)} />
          </div>
          <div className="pm-section-title" style={{ color: P.store.text }}>📞 Contact</div>
          <div className="pm-grid-2">
            <Inp label="Contact Person" value={form.contactPerson} onChange={v=>f("contactPerson",v)} />
            <Inp label="Mobile Number" value={form.mobileNumber} onChange={v=>f("mobileNumber",v)} placeholder="+91XXXXXXXXXX" />
            <Inp label="Email" type="email" value={form.email} onChange={v=>f("email",v)} />
            <Inp label="GST Number" value={form.gstNumber} onChange={v=>f("gstNumber",v)} placeholder="09ABCDE1234F1Z5" />
          </div>
          <div className="pm-section-title" style={{ color: P.store.text }}>📍 Location</div>
          <div className="pm-grid-2">
            <Inp label="Address" value={form.address} onChange={v=>f("address",v)} />
            <Inp label="City" value={form.city} onChange={v=>f("city",v)} />
            <Inp label="State" value={form.state} onChange={v=>f("state",v)} />
            <Inp label="Pincode" value={form.pincode} onChange={v=>f("pincode",v)} />
            <Inp label="GPS Latitude" type="number" value={form.gpsLatitude} onChange={v=>f("gpsLatitude",v)} placeholder="e.g. 25.2677" />
            <Inp label="GPS Longitude" type="number" value={form.gpsLongitude} onChange={v=>f("gpsLongitude",v)} placeholder="e.g. 82.9913" />
            <Inp label="Territory" value={form.territory} onChange={v=>f("territory",v)} placeholder="e.g. Varanasi Urban" />
            <Inp label="Beat Name" value={form.beatName} onChange={v=>f("beatName",v)} placeholder="e.g. South Varanasi" />
          </div>
          <Txt label="Notes" value={form.notes} onChange={v=>f("notes",v)} placeholder="High footfall location…" />
        </div>
        <div className="pm-modal-footer">
          <button className="pm-btn pm-btn-secondary" onClick={onClose}>Cancel</button>
          <button className="pm-btn pm-btn-primary" style={{ background: P.store.chip }} onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : (form.id ? "Update Store" : "Save Store")}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── ROOT ─────────────────── */

const BANNER_GRADS = {
  referral: "linear-gradient(130deg,#312E81 0%,#4338CA 45%,#6D28D9 100%)",
  channel:  "linear-gradient(130deg,#064E3B 0%,#065F46 45%,#047857 100%)",
  store:    "linear-gradient(130deg,#7C2D12 0%,#C2410C 45%,#EA580C 100%)",
};

const TAB_META = [
  { key:"referral", label:"B2B Referral Partners", emoji:"🤝", palette: P.referral },
  { key:"channel",  label:"Channel Partners",      emoji:"🏢", palette: P.channel  },
  { key:"store",    label:"B2C Store Master",       emoji:"🏪", palette: P.store    },
];

export default function PartnerStoreMaster() {
  const [activeTab, setActiveTab] = useState("referral");
  const [notify, setNotify]       = useState({ msg:"", sev:"success" });
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  const [referrals, setReferrals] = useState([]);
  const [rpLoading, setRpLoading] = useState(false);
  const [rpModal, setRpModal]     = useState(false);
  const [rpForm, setRpForm]       = useState(EMPTY_RP);
  const [rpSaving, setRpSaving]   = useState(false);

  const [channels, setChannels]   = useState([]);
  const [cpLoading, setCpLoading] = useState(false);
  const [cpModal, setCpModal]     = useState(false);
  const [cpForm, setCpForm]       = useState(EMPTY_CP);
  const [cpSaving, setCpSaving]   = useState(false);

  const [stores, setStores]       = useState([]);
  const [stLoading, setStLoading] = useState(false);
  const [stModal, setStModal]     = useState(false);
  const [stForm, setStForm]       = useState(EMPTY_ST);
  const [stSaving, setStSaving]   = useState(false);

  const show = (msg, sev="success") => {
    setNotify({ msg, sev });
    setTimeout(()=>setNotify({ msg:"", sev:"success" }), 3000);
  };

  useEffect(()=>{ loadReferrals(); loadChannels(); loadStores(); }, []);

  const loadReferrals = async () => {
    setRpLoading(true);
    try { const r = await api.get("/api/referral-partners"); setReferrals(r.data||[]); } catch { setReferrals([]); }
    setRpLoading(false);
  };
  const loadChannels = async () => {
    setCpLoading(true);
    try { const r = await api.get("/api/channel-partners"); setChannels(r.data||[]); } catch { setChannels([]); }
    setCpLoading(false);
  };
  const loadStores = async () => {
    setStLoading(true);
    try { const r = await api.get("/api/store-masters"); setStores(r.data||[]); } catch { setStores([]); }
    setStLoading(false);
  };

  // Referral CRUD
  const openAddRP  = () => { setRpForm({...EMPTY_RP}); setRpModal(true); };
  const openEditRP = (row) => { setRpForm({...row}); setRpModal(true); };
  const saveRP = async () => {
    if (!rpForm.referralPartnerName?.trim()) { show("Partner name is required","error"); return; }
    setRpSaving(true);
    try {
      rpForm.id
        ? await api.put(`/api/referral-partners/${rpForm.id}`, rpForm)
        : await api.post("/api/referral-partners", rpForm);
      show(rpForm.id ? "Referral Partner updated!" : "Referral Partner created!");
      setRpModal(false); loadReferrals();
    } catch { show("Save failed","error"); }
    setRpSaving(false);
  };
  const deleteRP = async (id) => {
    try { await api.delete(`/api/referral-partners/${id}`); show("Deleted","warning"); loadReferrals(); }
    catch { show("Delete failed","error"); }
  };

  // Channel CRUD
  const openAddCP  = () => { setCpForm({...EMPTY_CP}); setCpModal(true); };
  const openEditCP = (row) => { setCpForm({...row}); setCpModal(true); };
  const saveCP = async () => {
    if (!cpForm.channelPartnerName?.trim()) { show("Partner name is required","error"); return; }
    setCpSaving(true);
    try {
      cpForm.id
        ? await api.put(`/api/channel-partners/${cpForm.id}`, cpForm)
        : await api.post("/api/channel-partners", cpForm);
      show(cpForm.id ? "Channel Partner updated!" : "Channel Partner created!");
      setCpModal(false); loadChannels();
    } catch { show("Save failed","error"); }
    setCpSaving(false);
  };
  const deleteCP = async (id) => {
    try { await api.delete(`/api/channel-partners/${id}`); show("Deleted","warning"); loadChannels(); }
    catch { show("Delete failed","error"); }
  };

  // Store CRUD
  const openAddST  = () => { setStForm({...EMPTY_ST}); setStModal(true); };
  const openEditST = (row) => { setStForm({...row}); setStModal(true); };
  const saveST = async () => {
    if (!stForm.storeName?.trim()) { show("Store name is required","error"); return; }
    setStSaving(true);
    try {
      stForm.id
        ? await api.put(`/api/store-masters/${stForm.id}`, stForm)
        : await api.post("/api/store-masters", stForm);
      show(stForm.id ? "Store updated!" : "Store created!");
      setStModal(false); loadStores();
    } catch { show("Save failed","error"); }
    setStSaving(false);
  };
  const deleteST = async (id) => {
    try { await api.delete(`/api/store-masters/${id}`); show("Deleted","warning"); loadStores(); }
    catch { show("Delete failed","error"); }
  };

  const RP_COLS = [
    { key:"referralPartnerId",   label:"Partner ID",  mono:true },
    { key:"referralPartnerName", label:"Name",        avatar:true },
    { key:"referralCode",        label:"Ref Code",    mono:true },
    { key:"partnerType",         label:"Type" },
    { key:"mobileNumber",        label:"Mobile" },
    { key:"commissionType",      label:"Commission" },
    { key:"city",                label:"City" },
    { key:"status",              label:"Status" },
  ];
  const CP_COLS = [
    { key:"channelPartnerId",       label:"Partner ID",     mono:true },
    { key:"channelPartnerName",     label:"Name",           avatar:true },
    { key:"partnerType",            label:"Type" },
    { key:"businessFunction",       label:"Function" },
    { key:"territory",              label:"Territory" },
    { key:"enterprisePartnerManager",label:"Manager" },
    { key:"agreementEndDate",       label:"Agreement End" },
    { key:"status",                 label:"Status" },
  ];
  const ST_COLS = [
    { key:"storeId",   label:"Store ID",   mono:true },
    { key:"storeName", label:"Store Name", avatar:true },
    { key:"storeCode", label:"Code",       mono:true },
    { key:"storeType", label:"Type" },
    { key:"city",      label:"City" },
    { key:"territory", label:"Territory" },
    { key:"beatName",  label:"Beat" },
    { key:"status",    label:"Status" },
  ];

  const currentTab = TAB_META.find(t=>t.key===activeTab);
  const addHandler = activeTab==="referral" ? openAddRP : activeTab==="channel" ? openAddCP : openAddST;
  const addLabel   = activeTab==="store" ? "New Store" : "New Partner";

  return (
    <>
      <style>{CSS}</style>
      <div className="pm-wrap">

        {/* ── Banner Header ── */}
        <div className="pm-banner" style={{ background: BANNER_GRADS[activeTab] }}>
          <div className="pm-banner-left">
            <div className="pm-banner-icon">
              {currentTab.emoji}
            </div>
            <div>
              <div className="pm-banner-title">Partner & Store Master</div>
              <div className="pm-banner-sub">Manage Referral Partners · Channel Partners · B2C Stores</div>
            </div>
          </div>
          <div className="pm-banner-right">
            <button className="pm-btn-add" onClick={addHandler}>
              + {addLabel}
            </button>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="pm-tabs">
          {TAB_META.map(t => (
            <button
              key={t.key}
              className={`pm-tab${activeTab===t.key?" active":""}`}
              style={activeTab===t.key ? { background: t.palette.chip } : {}}
              onClick={()=>setActiveTab(t.key)}
            >
              {t.emoji} {t.label}
              <span className="pm-tab-badge">
                {t.key==="referral" ? referrals.length : t.key==="channel" ? channels.length : stores.length}
              </span>
            </button>
          ))}
        </div>

        {/* ── Panels ── */}
        {activeTab==="referral" && (
          <ListPanel
            palette={P.referral} accentGrad={BANNER_GRADS.referral}
            records={referrals} cols={RP_COLS} loading={rpLoading}
            onAdd={openAddRP} onEdit={openEditRP} onDelete={deleteRP}
            onAudit={setWhoModalRecord}
          />
        )}
        {activeTab==="channel" && (
          <ListPanel
            palette={P.channel} accentGrad={BANNER_GRADS.channel}
            records={channels} cols={CP_COLS} loading={cpLoading}
            onAdd={openAddCP} onEdit={openEditCP} onDelete={deleteCP}
            onAudit={setWhoModalRecord}
          />
        )}
        {activeTab==="store" && (
          <ListPanel
            palette={P.store} accentGrad={BANNER_GRADS.store}
            records={stores} cols={ST_COLS} loading={stLoading}
            onAdd={openAddST} onEdit={openEditST} onDelete={deleteST}
            onAudit={setWhoModalRecord}
          />
        )}

        {/* ── Modals ── */}
        {rpModal && <ReferralForm form={rpForm} setForm={setRpForm} onSave={saveRP} onClose={()=>setRpModal(false)} saving={rpSaving} />}
        {cpModal && <ChannelForm  form={cpForm} setForm={setCpForm} onSave={saveCP} onClose={()=>setCpModal(false)} saving={cpSaving} />}
        {stModal && <StoreForm    form={stForm} setForm={setStForm} onSave={saveST} onClose={()=>setStModal(false)} saving={stSaving} />}

        <Toast msg={notify.msg} sev={notify.sev} />

        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
      </div>
    </>
  );
}