/**
 * UploadManagement.jsx — with error display, failed-count, and audit detail drawer
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useUploadManagement } from "../../api/useUploadManagement";

const Icon = {
  upload: (<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>),
  download: (<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>),
  refresh: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>),
  file: (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>),
  close: (<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>),
  spin: (<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" style={{animation:"spin 1s linear infinite"}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>),
  check: (<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>),
  info: (<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>),
  audit: (<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>),
  warnTriangle: (<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>),
  xCircle: (<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>),
};

const MODULE_OPTIONS = ["Leads","Deals","Sales Orders","Quotes"];
const MODULE_COLORS = {
  Leads:         {bg:"#EFF6FF",text:"#1D4ED8",dot:"#3B82F6"},
  Deals:         {bg:"#F0FDF4",text:"#15803D",dot:"#22C55E"},
  "Sales Orders":{bg:"#FFF7ED",text:"#C2410C",dot:"#F97316"},
  Quotes:        {bg:"#FAF5FF",text:"#7E22CE",dot:"#A855F7"},
};
const STATUS_CONFIG = {
  Completed:           {cls:"completed",  label:"Completed",       pulse:"#10B981"},
  Processing:          {cls:"processing", label:"Processing",      pulse:"#F59E0B"},
  CompletedWithErrors: {cls:"partial",    label:"Partial Success", pulse:"#F97316"},
  Failed:              {cls:"failed",     label:"Failed",          pulse:"#EF4444"},
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  @keyframes spin    {from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes fadeIn  {from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse   {0%,100%{opacity:1}50%{opacity:0.5}}
  @keyframes slideIn {from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
  @keyframes drawerIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
  .um-wrap{font-family:'DM Sans',sans-serif;padding:28px;width:100%;color:#0F172A}
  .um-header{background:linear-gradient(135deg,#1140A6 0%,#1652CC 40%,#1B6AE4 70%,#0F3D96 100%);border-radius:16px;padding:28px 32px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;margin-bottom:24px;box-shadow:0 8px 32px rgba(17,64,166,.30)}
  .um-header::before{content:'';position:absolute;top:-60px;right:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.06)}
  .um-header::after{content:'';position:absolute;bottom:-40px;right:120px;width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,.04)}
  .um-header-left{display:flex;align-items:center;gap:16px}
  .um-header-icon{width:52px;height:52px;background:rgba(255,255,255,.15);border-radius:14px;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.2);font-size:26px}
  .um-header-title{font-size:22px;font-weight:800;color:#fff;letter-spacing:-0.3px}
  .um-header-sub{font-size:13px;color:rgba(255,255,255,.70);margin-top:3px}
  .um-btn-upload{background:#fff;color:#1140A6;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;padding:10px 20px;border-radius:10px;border:none;cursor:pointer;display:flex;align-items:center;gap:7px;transition:all .18s;position:relative;z-index:1;box-shadow:0 2px 8px rgba(0,0,0,.12)}
  .um-btn-upload:hover{transform:translateY(-1px);box-shadow:0 4px 16px rgba(0,0,0,.16)}
  .um-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px;animation:fadeIn .4s ease}
  .um-stat-card{background:#fff;border-radius:12px;padding:16px 18px;border:1px solid #E2E8F0;box-shadow:0 1px 4px rgba(0,0,0,.04)}
  .um-stat-label{font-size:11.5px;font-weight:600;color:#94A3B8;text-transform:uppercase;letter-spacing:.5px}
  .um-stat-value{font-size:26px;font-weight:800;color:#0F172A;margin-top:4px;letter-spacing:-0.5px}
  .um-stat-sub{font-size:11.5px;color:#94A3B8;margin-top:2px}
  .um-toolbar{display:flex;align-items:center;gap:10px;margin-bottom:16px;flex-wrap:wrap}
  .um-filter-btn{padding:7px 14px;border-radius:8px;border:1.5px solid #E2E8F0;background:#fff;font-family:'DM Sans',sans-serif;font-size:12.5px;font-weight:600;color:#64748B;cursor:pointer;transition:all .15s}
  .um-filter-btn.active{background:#1652CC;border-color:#1652CC;color:#fff}
  .um-filter-btn:hover:not(.active){border-color:#94A3B8;color:#0F172A}
  .um-spacer{flex:1}
  .um-refresh-btn{width:34px;height:34px;border-radius:8px;border:1.5px solid #E2E8F0;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#64748B;transition:all .15s}
  .um-refresh-btn:hover{border-color:#1652CC;color:#1652CC}
  .um-table-wrap{background:#fff;border-radius:14px;border:1px solid #E2E8F0;box-shadow:0 2px 8px rgba(0,0,0,.04);overflow:hidden;animation:fadeIn .5s ease}
  .um-table{width:100%;border-collapse:collapse}
  .um-table th{background:#F8FAFC;padding:11px 16px;text-align:left;font-size:11.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.6px;border-bottom:1px solid #E2E8F0;white-space:nowrap}
  .um-table td{padding:11px 16px;font-size:13.5px;color:#334155;border-bottom:1px solid #F1F5F9;vertical-align:middle}
  .um-table tr:last-child td{border-bottom:none}
  .um-table tr.crow{cursor:pointer}
  .um-table tr.crow:hover td{background:#F0F4FF}
  .um-table td.mono{font-family:'DM Mono',monospace;font-size:12.5px}
  .um-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;font-size:11.5px;font-weight:700}
  .um-badge-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
  .um-status{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600}
  .um-status.processing{background:#FEF3C7;color:#B45309}
  .um-status.completed{background:#D1FAE5;color:#065F46}
  .um-status.partial{background:#FFF1E6;color:#C2410C}
  .um-status.failed{background:#FEE2E2;color:#991B1B}
  .um-status-pulse{width:7px;height:7px;border-radius:50%;flex-shrink:0}
  .um-status.processing .um-status-pulse{background:#F59E0B;animation:pulse 1.2s ease-in-out infinite}
  .um-err-chip{display:inline-flex;align-items:center;gap:3px;background:#FEE2E2;color:#991B1B;border-radius:5px;padding:2px 7px;font-size:10.5px;font-weight:600;margin-top:3px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .um-fail-chip{display:inline-flex;align-items:center;gap:3px;background:#FFF1E6;color:#C2410C;border-radius:5px;padding:2px 7px;font-size:10.5px;font-weight:600;margin-top:3px}
  .um-progress-wrap{display:flex;align-items:center;gap:8px}
  .um-progress-bar{height:6px;border-radius:3px;background:#E2E8F0;flex:1;overflow:hidden}
  .um-progress-fill{height:100%;border-radius:3px;transition:width .4s}
  .um-progress-pct{font-size:11.5px;font-weight:700;color:#64748B;min-width:32px;text-align:right;font-family:'DM Mono',monospace}
  .um-dl-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:8px;border:1.5px solid #1652CC;background:transparent;color:#1652CC;font-family:'DM Sans',sans-serif;font-size:11.5px;font-weight:700;cursor:pointer;transition:all .15s}
  .um-dl-btn:hover{background:#1652CC;color:#fff}
  .um-dl-btn:disabled{border-color:#CBD5E1;color:#CBD5E1;cursor:not-allowed}
  .um-audit-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:8px;border:1.5px solid #E2E8F0;background:#F8FAFC;color:#475569;font-family:'DM Sans',sans-serif;font-size:11.5px;font-weight:600;cursor:pointer;transition:all .15s}
  .um-audit-btn:hover{border-color:#1652CC;color:#1652CC;background:#EFF6FF}
  .um-action-cell{display:flex;gap:6px;align-items:center}
  .um-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 20px;color:#94A3B8;gap:12px}
  .um-empty-icon{opacity:.3}
  .um-empty-title{font-size:15px;font-weight:700;color:#64748B}
  .um-empty-sub{font-size:13px}
  .um-overlay{position:fixed;inset:0;background:rgba(15,23,42,.5);backdrop-filter:blur(3px);z-index:1000;display:flex;align-items:center;justify-content:center;animation:fadeIn .2s ease}
  .um-modal{background:#fff;border-radius:18px;padding:32px;width:480px;max-width:95vw;box-shadow:0 24px 64px rgba(0,0,0,.18);animation:slideIn .25s ease}
  .um-modal-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:24px}
  .um-modal-title{font-size:18px;font-weight:800;color:#0F172A}
  .um-modal-close{width:32px;height:32px;border-radius:8px;border:none;background:#F1F5F9;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#64748B}
  .um-modal-close:hover{background:#E2E8F0}
  .um-field{margin-bottom:18px}
  .um-label{font-size:12.5px;font-weight:700;color:#374151;margin-bottom:7px;display:block}
  .um-select{width:100%;padding:10px 14px;border-radius:10px;border:1.5px solid #E2E8F0;font-family:'DM Sans',sans-serif;font-size:14px;color:#0F172A;background:#fff;outline:none;transition:border .15s}
  .um-select:focus{border-color:#1652CC}
  .um-dropzone{border:2px dashed #CBD5E1;border-radius:12px;padding:32px;text-align:center;cursor:pointer;transition:all .2s;background:#F8FAFC}
  .um-dropzone.drag{border-color:#1652CC;background:#EFF6FF}
  .um-dropzone.has-file{border-color:#22C55E;background:#F0FDF4;border-style:solid}
  .um-dz-icon{font-size:32px;margin-bottom:8px}
  .um-dz-text{font-size:13.5px;font-weight:600;color:#64748B}
  .um-dz-sub{font-size:12px;color:#94A3B8;margin-top:4px}
  .um-file-name{font-size:13px;font-weight:700;color:#15803D;display:flex;align-items:center;gap:6px;justify-content:center}
  .um-upload-progress{margin-top:14px}
  .um-upload-bar{height:8px;background:#E2E8F0;border-radius:4px;overflow:hidden}
  .um-upload-fill{height:100%;border-radius:4px;background:linear-gradient(90deg,#1652CC,#3B82F6);transition:width .3s}
  .um-modal-actions{display:flex;gap:10px;margin-top:24px}
  .um-btn-primary{flex:1;padding:11px;border-radius:10px;border:none;background:linear-gradient(135deg,#1652CC,#1B6AE4);color:#fff;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:700;cursor:pointer;transition:all .18s;display:flex;align-items:center;justify-content:center;gap:8px}
  .um-btn-primary:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 4px 16px rgba(22,82,204,.4)}
  .um-btn-primary:disabled{opacity:.55;cursor:not-allowed}
  .um-btn-cancel{padding:11px 20px;border-radius:10px;border:1.5px solid #E2E8F0;background:#fff;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;color:#64748B;cursor:pointer;transition:all .15s}
  .um-btn-cancel:hover{border-color:#94A3B8}

  /* Drawer */
  .um-dr-overlay{position:fixed;inset:0;background:rgba(15,23,42,.35);backdrop-filter:blur(2px);z-index:1100}
  .um-drawer{position:fixed;top:0;right:0;width:500px;max-width:96vw;height:100vh;background:#fff;box-shadow:-8px 0 40px rgba(0,0,0,.14);z-index:1101;display:flex;flex-direction:column;animation:drawerIn .28s cubic-bezier(0.4,0,0.2,1)}
  .um-dr-head{padding:20px 22px;border-bottom:1px solid #E2E8F0;display:flex;align-items:flex-start;justify-content:space-between;flex-shrink:0}
  .um-dr-title{font-size:16px;font-weight:800;color:#0F172A}
  .um-dr-sub{font-size:12px;color:#64748B;margin-top:3px}
  .um-dr-close{width:32px;height:32px;border-radius:8px;border:none;background:#F1F5F9;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#64748B;flex-shrink:0}
  .um-dr-close:hover{background:#E2E8F0}
  .um-dr-meta{padding:12px 22px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;display:flex;gap:18px;flex-wrap:wrap;flex-shrink:0}
  .um-dr-mi{display:flex;flex-direction:column;gap:2px}
  .um-dr-ml{font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.5px}
  .um-dr-mv{font-size:12.5px;font-weight:700;color:#0F172A}
  .um-dr-err-banner{margin:12px 22px 0;background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;padding:11px 13px;display:flex;gap:9px;align-items:flex-start;flex-shrink:0}
  .um-dr-err-banner svg{flex-shrink:0;margin-top:1px;color:#DC2626}
  .um-dr-err-txt{font-size:12px;color:#991B1B;font-weight:600;line-height:1.5}
  .um-dr-summary{padding:12px 22px;display:flex;gap:8px;flex-shrink:0}
  .um-pill{display:flex;align-items:center;gap:5px;padding:6px 12px;border-radius:20px;font-size:12px;font-weight:700}
  .um-pill.s{background:#D1FAE5;color:#065F46}
  .um-pill.f{background:#FEE2E2;color:#991B1B}
  .um-pill.t{background:#EFF6FF;color:#1D4ED8}
  .um-dr-body{flex:1;overflow-y:auto;padding:0 22px 22px}
  .um-at{width:100%;border-collapse:collapse}
  .um-at th{background:#F8FAFC;padding:9px 11px;text-align:left;font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #E2E8F0;position:sticky;top:0;z-index:1}
  .um-at td{padding:8px 11px;font-size:12px;color:#334155;border-bottom:1px solid #F1F5F9;vertical-align:top}
  .um-at tr:last-child td{border-bottom:none}
  .um-at-s{display:inline-flex;align-items:center;gap:3px;background:#D1FAE5;color:#065F46;border-radius:4px;padding:2px 6px;font-size:10.5px;font-weight:700}
  .um-at-f{display:inline-flex;align-items:center;gap:3px;background:#FEE2E2;color:#991B1B;border-radius:4px;padding:2px 6px;font-size:10.5px;font-weight:700}
  .um-at-err{color:#DC2626;font-size:11.5px;word-break:break-word}
  .um-no-audit{text-align:center;padding:40px 20px;color:#94A3B8;font-size:13px}

  .um-toast{position:fixed;bottom:24px;right:24px;z-index:2000}
  .um-toast-item{display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:13.5px;font-weight:600;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.15);animation:slideIn .25s ease;margin-top:8px}
  .um-toast-item.success{background:#10B981}
  .um-toast-item.error{background:#EF4444}
  .um-toast-item.info{background:#1652CC}
`;

function fmtDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleString("en-IN", {day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
}
function pct(proc, total) {
  if (!total) return 0;
  return Math.min(100, Math.round((proc / total) * 100));
}
function parseAudit(auditLog) {
  if (!auditLog) return null;
  try { const p = typeof auditLog === "string" ? JSON.parse(auditLog) : auditLog; return Array.isArray(p) ? p : null; }
  catch { return null; }
}
function progressBg(status, progress) {
  if (status === "Failed") return "#EF4444";
  if (status === "CompletedWithErrors") return "linear-gradient(90deg,#F97316,#FB923C)";
  if (progress === 100) return "linear-gradient(90deg,#10B981,#22C55E)";
  return "linear-gradient(90deg,#1652CC,#3B82F6)";
}

function AuditDrawer({ rec, onClose }) {
  const audit = parseAudit(rec.auditLog);
  const sc = STATUS_CONFIG[rec.status] || STATUS_CONFIG["Completed"];
  const successCount = rec.successRecords != null ? rec.successRecords : (audit ? audit.filter(r=>r.status==="Success").length : rec.processedRecords);
  const failedCount  = rec.failedRecords  != null ? rec.failedRecords  : (audit ? audit.filter(r=>r.status==="Failed").length  : 0);
  return (
    <>
      <div className="um-dr-overlay" onClick={onClose}/>
      <div className="um-drawer">
        <div className="um-dr-head">
          <div>
            <div className="um-dr-title">Upload Audit Details</div>
            <div className="um-dr-sub">{rec.fileName}</div>
          </div>
          <button className="um-dr-close" onClick={onClose}>{Icon.close}</button>
        </div>
        <div className="um-dr-meta">
          <div className="um-dr-mi"><span className="um-dr-ml">Module</span><span className="um-dr-mv">{rec.moduleName}</span></div>
          <div className="um-dr-mi"><span className="um-dr-ml">Uploaded By</span><span className="um-dr-mv">{rec.uploadedBy||"—"}</span></div>
          <div className="um-dr-mi"><span className="um-dr-ml">Uploaded At</span><span className="um-dr-mv">{fmtDate(rec.uploadedAt)}</span></div>
          <div className="um-dr-mi">
            <span className="um-dr-ml">Status</span>
            <span className={`um-status ${sc.cls}`} style={{marginTop:0}}>
              <span className="um-status-pulse" style={{background:sc.pulse}}/>
              {sc.label}
            </span>
          </div>
        </div>
        {rec.errorMessage && (
          <div className="um-dr-err-banner">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <div className="um-dr-err-txt"><strong>Upload Error:</strong> {rec.errorMessage}</div>
          </div>
        )}
        <div className="um-dr-summary">
          <span className="um-pill t">📄 {rec.totalRecords||0} Total</span>
          <span className="um-pill s">✓ {successCount} Success</span>
          {failedCount>0 && <span className="um-pill f">✕ {failedCount} Failed</span>}
        </div>
        <div className="um-dr-body">
          {!audit ? (
            <div className="um-no-audit">
              {rec.errorMessage
                ? "The upload failed before row processing began. See the error above."
                : "No row-level audit data available for this upload."}
            </div>
          ) : (
            <table className="um-at">
              <thead><tr><th>Row #</th><th>Identifier</th><th>Status</th><th>Error / Reason</th></tr></thead>
              <tbody>
                {audit.map((entry,idx)=>(
                  <tr key={idx}>
                    <td style={{fontFamily:"'DM Mono',monospace",color:"#94A3B8"}}>{entry.row ?? idx+2}</td>
                    <td style={{maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{entry.identifier||"—"}</td>
                    <td>{entry.status==="Success" ? <span className="um-at-s">✓ Success</span> : <span className="um-at-f">✕ Failed</span>}</td>
                    <td>{entry.error ? <span className="um-at-err">{entry.error}</span> : <span style={{color:"#94A3B8"}}>—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

export default function UploadManagement() {
  const { records, loading, error, fetchAll, uploadFile, downloadProcessed } = useUploadManagement();
  const [activeFilter, setActiveFilter]     = useState("All");
  const [showModal, setShowModal]           = useState(false);
  const [moduleName, setModuleName]         = useState("Leads");
  const [selectedFile, setSelectedFile]     = useState(null);
  const [uploading, setUploading]           = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragging, setDragging]             = useState(false);
  const [toasts, setToasts]                 = useState([]);
  const [downloadingId, setDownloadingId]   = useState(null);
  const [auditRec, setAuditRec]             = useState(null);
  const fileInputRef = useRef();
  const pollRef      = useRef(null);

  const toast = useCallback((msg, type="info") => {
    const id = Date.now();
    setToasts(t=>[...t,{id,msg,type}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3500);
  },[]);

  useEffect(()=>{ fetchAll(); return ()=>clearInterval(pollRef.current); },[]);
  useEffect(()=>{
    clearInterval(pollRef.current);
    if (records.some(r=>r.status==="Processing")) {
      pollRef.current = setInterval(()=>fetchAll(),4000);
    }
    return ()=>clearInterval(pollRef.current);
  },[records]);

  const filtered = activeFilter==="All" ? records : records.filter(r=>r.moduleName===activeFilter);
  const stats = {
    total:      records.length,
    processing: records.filter(r=>r.status==="Processing").length,
    completed:  records.filter(r=>["Completed","CompletedWithErrors"].includes(r.status)).length,
    totalRecords: records.reduce((s,r)=>s+(r.totalRecords||0),0),
  };

  function onDrop(e) { e.preventDefault(); setDragging(false); const f=e.dataTransfer.files[0]; if(f) setSelectedFile(f); }

  async function handleUpload() {
    if (!selectedFile||!moduleName) return;
    setUploading(true); setUploadProgress(0);
    try {
      await uploadFile(moduleName,selectedFile,setUploadProgress);
      toast(`"${selectedFile.name}" uploaded successfully`,"success");
      setShowModal(false); setSelectedFile(null); setUploadProgress(0);
      await fetchAll();
    } catch(e) { toast(e?.response?.data?.error||"Upload failed","error"); }
    finally { setUploading(false); }
  }

  async function handleDownload(e, rec) {
    e.stopPropagation();
    setDownloadingId(rec.id);
    try { await downloadProcessed(rec.id,rec.fileName); toast("Download started","success"); }
    catch { toast("Download failed","error"); }
    finally { setDownloadingId(null); }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="um-wrap">
        {/* Header */}
        <div className="um-header">
          <div className="um-header-left">
            <div className="um-header-icon">📤</div>
            <div>
              <div className="um-header-title">Upload Management</div>
              <div className="um-header-sub">Track and manage all bulk data imports across modules</div>
            </div>
          </div>
          <button className="um-btn-upload" onClick={()=>setShowModal(true)}>{Icon.upload} New Upload</button>
        </div>

        {/* Stats */}
        <div className="um-stats">
          <div className="um-stat-card"><div className="um-stat-label">Total Uploads</div><div className="um-stat-value">{stats.total}</div><div className="um-stat-sub">All modules</div></div>
          <div className="um-stat-card"><div className="um-stat-label">Processing</div><div className="um-stat-value" style={{color:"#B45309"}}>{stats.processing}</div><div className="um-stat-sub">In progress</div></div>
          <div className="um-stat-card"><div className="um-stat-label">Completed</div><div className="um-stat-value" style={{color:"#065F46"}}>{stats.completed}</div><div className="um-stat-sub">Success / Partial</div></div>
          <div className="um-stat-card"><div className="um-stat-label">Total Records</div><div className="um-stat-value">{stats.totalRecords.toLocaleString()}</div><div className="um-stat-sub">Across all uploads</div></div>
        </div>

        {/* Toolbar */}
        <div className="um-toolbar">
          {["All",...MODULE_OPTIONS].map(m=>(
            <button key={m} className={`um-filter-btn${activeFilter===m?" active":""}`} onClick={()=>setActiveFilter(m)}>{m}</button>
          ))}
          <div className="um-spacer"/>
          <button className="um-refresh-btn" onClick={()=>fetchAll()} title="Refresh">{Icon.refresh}</button>
        </div>

        {/* Table */}
        <div className="um-table-wrap">
          {loading&&records.length===0 ? (
            <div className="um-empty"><div style={{animation:"spin 1s linear infinite",color:"#1652CC"}}>{Icon.spin}</div><div className="um-empty-title">Loading uploads…</div></div>
          ) : filtered.length===0 ? (
            <div className="um-empty"><div className="um-empty-icon">{Icon.info}</div><div className="um-empty-title">No uploads found</div><div className="um-empty-sub">{activeFilter!=="All"?`No ${activeFilter} uploads yet.`:"Click 'New Upload' to get started."}</div></div>
          ) : (
            <table className="um-table">
              <thead>
                <tr>
                  <th>#</th><th>Module</th><th>File Name</th><th>Uploaded By</th>
                  <th>Uploaded At</th><th>Total</th><th>Progress</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec,i)=>{
                  const mc  = MODULE_COLORS[rec.moduleName]||{bg:"#F1F5F9",text:"#475569",dot:"#94A3B8"};
                  const progress = pct(rec.processedRecords,rec.totalRecords);
                  const sc  = STATUS_CONFIG[rec.status]||STATUS_CONFIG["Completed"];
                  const canDl = ["Completed","CompletedWithErrors"].includes(rec.status);
                  const isDl  = downloadingId===rec.id;
                  const failedCount = rec.failedRecords||0;
                  return (
                    <tr key={rec.id} className="crow" onClick={()=>setAuditRec(rec)} title="Click to view audit details">
                      <td className="mono" style={{color:"#94A3B8"}}>{i+1}</td>
                      <td>
                        <span className="um-badge" style={{background:mc.bg,color:mc.text}}>
                          <span className="um-badge-dot" style={{background:mc.dot}}/>{rec.moduleName}
                        </span>
                      </td>
                      <td>
                        <div style={{display:"flex",alignItems:"flex-start",gap:6,color:"#334155"}}>
                          <span style={{marginTop:2,flexShrink:0}}>{Icon.file}</span>
                          <div>
                            <div style={{fontWeight:600,maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{rec.fileName}</div>
                            {failedCount>0 && (
                              <span className="um-fail-chip">{Icon.warnTriangle} {failedCount} row{failedCount>1?"s":""} failed</span>
                            )}
                            {rec.errorMessage && (
                              <span className="um-err-chip" title={rec.errorMessage}>{Icon.xCircle} {rec.errorMessage}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{color:"#64748B"}}>{rec.uploadedBy||"—"}</td>
                      <td className="mono" style={{color:"#64748B",fontSize:"12px"}}>{fmtDate(rec.uploadedAt)}</td>
                      <td style={{fontWeight:700}}>
                        <div>{(rec.totalRecords||0).toLocaleString()}</div>
                        {failedCount>0 && rec.successRecords!=null && (
                          <div style={{fontSize:10.5,color:"#94A3B8",marginTop:2}}>{rec.successRecords} ok · {failedCount} fail</div>
                        )}
                      </td>
                      <td style={{minWidth:130}}>
                        <div className="um-progress-wrap">
                          <div className="um-progress-bar">
                            <div className="um-progress-fill" style={{width:`${progress}%`,background:progressBg(rec.status,progress)}}/>
                          </div>
                          <span className="um-progress-pct">{progress}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`um-status ${sc.cls}`}>
                          <span className="um-status-pulse" style={{background:sc.pulse}}/>
                          {sc.label}
                        </span>
                      </td>
                      <td onClick={e=>e.stopPropagation()}>
                        <div className="um-action-cell">
                          <button className="um-audit-btn" onClick={e=>{e.stopPropagation();setAuditRec(rec);}} title="View audit details">{Icon.audit} Details</button>
                          <button className="um-dl-btn" disabled={!canDl||isDl} onClick={e=>handleDownload(e,rec)} title={canDl?"Download processed file":"Not available"}>
                            {isDl?Icon.spin:Icon.download}{isDl?"…":"Download"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Upload Modal */}
        {showModal && (
          <div className="um-overlay" onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
            <div className="um-modal">
              <div className="um-modal-header">
                <div className="um-modal-title">New Bulk Upload</div>
                <button className="um-modal-close" onClick={()=>setShowModal(false)}>{Icon.close}</button>
              </div>
              <div className="um-field">
                <label className="um-label">Module Name</label>
                <select className="um-select" value={moduleName} onChange={e=>setModuleName(e.target.value)}>
                  {MODULE_OPTIONS.map(m=><option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="um-field">
                <label className="um-label">Upload File (XLSX or CSV)</label>
                <div className={`um-dropzone${dragging?" drag":""}${selectedFile?" has-file":""}`}
                  onClick={()=>fileInputRef.current?.click()}
                  onDragOver={e=>{e.preventDefault();setDragging(true);}}
                  onDragLeave={()=>setDragging(false)}
                  onDrop={onDrop}>
                  {selectedFile ? (
                    <div className="um-file-name">{Icon.check}{selectedFile.name}</div>
                  ) : (
                    <><div className="um-dz-icon">📂</div><div className="um-dz-text">Click to browse or drag & drop</div><div className="um-dz-sub">Supports .xlsx and .csv files</div></>
                  )}
                  <input ref={fileInputRef} type="file" accept=".xlsx,.csv" style={{display:"none"}} onChange={e=>setSelectedFile(e.target.files[0]||null)}/>
                </div>
                {uploading && (
                  <div className="um-upload-progress">
                    <div className="um-upload-bar"><div className="um-upload-fill" style={{width:`${uploadProgress}%`}}/></div>
                    <div style={{textAlign:"center",marginTop:6,fontSize:12,color:"#64748B"}}>Uploading… {uploadProgress}%</div>
                  </div>
                )}
              </div>
              <div style={{background:"#F0F9FF",border:"1px solid #BAE6FD",borderRadius:10,padding:"11px 14px",fontSize:12.5,color:"#0369A1",lineHeight:1.5,marginBottom:4}}>
                💡 Once uploaded, the file will be processed automatically. You can download the result file (with <strong>Result</strong> &amp; <strong>Reason</strong> columns) after processing completes.
              </div>
              <div className="um-modal-actions">
                <button className="um-btn-cancel" onClick={()=>setShowModal(false)}>Cancel</button>
                <button className="um-btn-primary" disabled={!selectedFile||uploading} onClick={handleUpload}>
                  {uploading?<>{Icon.spin} Uploading…</>:<>{Icon.upload} Upload File</>}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Audit Drawer */}
        {auditRec && <AuditDrawer rec={auditRec} onClose={()=>setAuditRec(null)}/>}

        {/* Toasts */}
        <div className="um-toast">
          {toasts.map(t=>(
            <div key={t.id} className={`um-toast-item ${t.type}`}>
              {t.type==="success"?"✓":t.type==="error"?"✕":"ℹ"} {t.msg}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}