import React, { useState, useEffect, useCallback } from "react";
import api from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../../pages/inventory/AuditWhoModal";

const Icon = {
  plus: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  edit: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
  trash: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>,
  x: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  spin: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg>,
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&display=swap');
  .smp-app { padding: 28px; width: 100%; font-family:'DM Sans',sans-serif; color:#0F172A; }
  .smp-banner { border-radius: 16px; padding: 28px 32px; display: flex; align-items: center; justify-content: space-between; position: relative; overflow: hidden; margin-bottom: 24px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); }
  .smp-banner-left { display:flex; align-items:center; gap:16px; }
  .smp-icon-wrap { width:52px; height:52px; background:rgba(255,255,255,0.15); border-radius:14px; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.2); font-size:24px; }
  .smp-title { font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.3px; line-height:1.2; }
  .smp-sub { font-size:13px; color:rgba(255,255,255,0.72); margin-top:3px; }
  .smp-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .smp-tbl-wrap { overflow-x:auto; }
  .smp-app table { width:100%; border-collapse:collapse; }
  .smp-app thead { background:#F8FAFC; }
  .smp-app th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:12px 20px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  .smp-app td { font-size:13px; color:#1E293B; padding:13px 20px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  .smp-app tr:last-child td { border-bottom:none; }
  .smp-app tr:hover td { background:#FAFBFC; }
  .smp-badge { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .smp-badge-green { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .smp-badge-slate { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .smp-actions { display:flex; gap:4px; justify-content:flex-end; }
  .smp-btn-icon { background:none; border:1px solid #E2E8F0; color:#64748B; border-radius:7px; padding:6px; cursor:pointer; display:flex; align-items:center; transition:all 0.12s; }
  .smp-btn-icon:hover { background:#F1F5F9; color:#0F172A; }
  .smp-btn-icon.danger:hover { background:#FEF2F2; color:#DC2626; border-color:#FECACA; }
  .smp-toggle { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:20px; position:relative; cursor:pointer; transition:background 0.2s; outline:none; }
  .smp-toggle:checked { background: var(--smp-accent, #2563EB); }
  .smp-toggle::after { content:''; position:absolute; top:3px; left:3px; width:14px; height:14px; background:#fff; border-radius:50%; transition:transform 0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.2); }
  .smp-toggle:checked::after { transform:translateX(16px); }
  .smp-empty { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .smp-loading { display:flex; align-items:center; justify-content:center; gap:8px; padding:52px 20px; color:#94A3B8; font-size:13px; }
  @keyframes smpspin { to { transform:rotate(360deg); } }
  .smp-spin { animation:smpspin 0.8s linear infinite; display:inline-flex; }
  .smp-form-group { display:flex; flex-direction:column; gap:5px; }
  .smp-form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .smp-form-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:10px 13px; width:100%; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .smp-form-input:focus { border-color: var(--smp-accent, #2563EB); box-shadow:0 0 0 3px var(--smp-accent-soft, rgba(37,99,235,0.10)); }
  .smp-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.45); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .smp-modal-box { background:#fff; border-radius:16px; width:100%; max-width:440px; box-shadow:0 24px 60px rgba(0,0,0,0.18); overflow:hidden; }
  .smp-modal-header { padding:20px 24px 16px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; }
  .smp-modal-header-left { display:flex; align-items:center; gap:12px; }
  .smp-modal-icon { width:40px; height:40px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; color:#fff; background: var(--smp-accent, #2563EB); }
  .smp-modal-title { font-size:15px; font-weight:700; color:#0F172A; }
  .smp-modal-sub { font-size:12px; color:#64748B; margin-top:2px; }
  .smp-modal-close { background:none; border:none; cursor:pointer; color:#94A3B8; display:flex; padding:4px; border-radius:6px; }
  .smp-modal-close:hover { background:#F1F5F9; color:#0F172A; }
  .smp-modal-body { padding:20px 24px; display:flex; flex-direction:column; gap:14px; }
  .smp-modal-footer { padding:14px 24px; border-top:1px solid #F1F5F9; display:flex; justify-content:flex-end; gap:10px; background:#FAFBFC; }
  .smp-btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; background: var(--smp-accent, #2563EB); }
  .smp-btn-primary:hover { filter:brightness(0.92); transform:translateY(-1px); }
  .smp-btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .smp-btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .smp-btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  .smp-btn-danger { background:#DC2626; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; }
  .smp-btn-danger:hover { background:#B91C1C; }
  .smp-del-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1200; backdrop-filter:blur(4px); padding:20px; }
  .smp-del-box { background:#fff; border-radius:16px; width:100%; max-width:400px; box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; }
  .smp-del-top { padding:24px 24px 16px; display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center; }
  .smp-del-icon { width:52px; height:52px; border-radius:50%; background:#FEF2F2; display:flex; align-items:center; justify-content:center; }
  .smp-del-icon svg { color:#DC2626; }
  .smp-del-title { font-size:16px; font-weight:700; color:#0F172A; }
  .smp-del-msg { font-size:13px; color:#64748B; line-height:1.55; }
  .smp-del-footer { padding:14px 24px 20px; display:flex; justify-content:center; gap:10px; }
  .smp-toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.14); }
  .smp-toast.success { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; }
  .smp-toast.error { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }
`;

function Toast({ msg, severity, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`smp-toast ${severity}`}>{msg}</div>;
}

/**
 * Generic reusable master screen for simple "name + description + active" lookup tables.
 * Used for: Role Master, Level Master.
 *
 * props:
 *  - endpoint: base API path, e.g. "/RoleMaster"
 *  - title / subtitle / icon
 *  - accent: hex color used for theming
 *  - extraFields: optional [{ key, label, type: "text"|"number", placeholder }]
 */
export default function SimpleMasterPage({ endpoint, title, subtitle, icon, accent = "#2563EB", extraFields = [] }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectOptions, setSelectOptions] = useState({}); // { [fieldKey]: [{value,label}] }
  const emptyForm = () => {
    const base = { name: "", description: "" };
    extraFields.forEach(f => { base[f.key] = ""; });
    return base;
  };
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const [whoModalRecord, setWhoModalRecord] = useState(null);
  const notify = (msg, severity = "success") => setToast({ msg, severity });

  // Load dropdown options for any extraField of type "select" that declares
  // an optionsEndpoint (e.g. Role's "Level" field pulls from /LevelMaster/active).
  useEffect(() => {
    extraFields.filter(f => f.type === "select" && f.optionsEndpoint).forEach(f => {
      api.get(f.optionsEndpoint).then(({ data }) => {
        const rows = Array.isArray(data) ? data : [];
        const valueKey = f.optionValueKey || "id";
        const labelKey = f.optionLabelKey || "name";
        setSelectOptions(prev => ({ ...prev, [f.key]: rows.map(r => ({ value: String(r[valueKey]), label: r[labelKey] })) }));
      }).catch(() => setSelectOptions(prev => ({ ...prev, [f.key]: [] })));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    api.get(endpoint).then(({ data }) => setList(Array.isArray(data) ? data : []))
      .catch(() => notify("Failed to load list.", "error"))
      .finally(() => setLoading(false));
  }, [endpoint]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setModalOpen(true); };
  const openEdit = (item) => {
    setEditing(item);
    const f = { name: item.name, description: item.description || "" };
    extraFields.forEach(fld => { f[fld.key] = item[fld.key] ?? ""; });
    setForm(f);
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) { notify(`${title} name is required.`, "error"); return; }
    setSaving(true);
    try {
      const payload = { name: form.name.trim(), description: form.description, active: editing ? editing.active : true };
      extraFields.forEach(f => { payload[f.key] = form[f.key] === "" ? null : form[f.key]; });
      if (editing) {
        await api.put(`${endpoint}/${editing.id}`, payload);
        notify(`${title} updated!`);
      } else {
        await api.post(endpoint, payload);
        notify(`${title} added!`);
      }
      setModalOpen(false);
      load();
    } catch {
      notify(`Failed to save ${title.toLowerCase()}.`, "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      const payload = { name: item.name, description: item.description, active: !item.active };
      extraFields.forEach(f => { payload[f.key] = item[f.key]; });
      await api.put(`${endpoint}/${item.id}`, payload);
      load();
    } catch {
      notify("Failed to update status.", "error");
    }
  };

  const doDelete = async (id) => {
    try {
      await api.delete(`${endpoint}/${id}`);
      notify(`${title} deleted!`);
      load();
    } catch {
      notify(`Failed to delete ${title.toLowerCase()}.`, "error");
    } finally {
      setConfirmDelete(null);
    }
  };

  const accentSoft = `${accent}1A`;

  return (
    <>
      <style>{css}</style>
      <div className="smp-app" style={{ "--smp-accent": accent, "--smp-accent-soft": accentSoft }}>
        <div className="smp-banner" style={{ background: `linear-gradient(135deg, ${accent}CC 0%, ${accent} 60%, ${accent}EE 100%)` }}>
          <div className="smp-banner-left">
            <div className="smp-icon-wrap">{icon}</div>
            <div>
              <div className="smp-title">{title}</div>
              <div className="smp-sub">{subtitle}</div>
            </div>
          </div>
        </div>

        <div className="smp-card">
          <div style={{ display: "flex", justifyContent: "flex-end", padding: "16px 20px 0" }}>
            <button className="smp-btn-primary" onClick={openAdd}>{Icon.plus} Add {title}</button>
          </div>
          <div className="smp-tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  {extraFields.map(f => <th key={f.key}>{f.label}</th>)}
                  <th>Active</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={4 + extraFields.length}><div className="smp-loading"><span className="smp-spin">{Icon.spin}</span> Loading...</div></td></tr>
                )}
                {!loading && list.length === 0 && (
                  <tr><td colSpan={4 + extraFields.length}>
                    <div className="smp-empty">No {title.toLowerCase()} entries yet. Click "Add {title}" to create one.</div>
                  </td></tr>
                )}
                {!loading && list.map(item => (
                  <tr key={item.id}>
                    <td><b>{item.name}</b></td>
                    <td style={{ color: "#64748B" }}>{item.description || "—"}</td>
                    {extraFields.map(f => (
                      <td key={f.key} style={{ color: "#64748B" }}>
                        {f.type === "select"
                          ? ((selectOptions[f.key] || []).find(o => o.value === String(item[f.key]))?.label ?? "—")
                          : (item[f.key] ?? "—")}
                      </td>
                    ))}
                    <td>
                      <input type="checkbox" className="smp-toggle" checked={!!item.active} onChange={() => toggleActive(item)} />
                      {" "}<span className={`smp-badge ${item.active ? "smp-badge-green" : "smp-badge-slate"}`}>{item.active ? "Active" : "Inactive"}</span>
                    </td>
                    <td>
                      <div className="smp-actions">
                        <AuditWhoButton iconSize={14} style={{ width: 28, height: 28 }} onClick={() => setWhoModalRecord(item)} />
                        <button className="smp-btn-icon" title="Edit" onClick={() => openEdit(item)}>{Icon.edit}</button>
                        <button className="smp-btn-icon danger" title="Delete" onClick={() => setConfirmDelete(item)}>{Icon.trash}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="smp-modal-overlay" onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="smp-modal-box">
            <div className="smp-modal-header">
              <div className="smp-modal-header-left">
                <div className="smp-modal-icon">{icon}</div>
                <div>
                  <div className="smp-modal-title">{editing ? `Edit ${title}` : `Add ${title}`}</div>
                  <div className="smp-modal-sub">{editing ? `Editing: ${editing.name}` : `Create a new ${title.toLowerCase()}`}</div>
                </div>
              </div>
              <button className="smp-modal-close" onClick={() => setModalOpen(false)}>{Icon.x}</button>
            </div>
            <div className="smp-modal-body">
              <div className="smp-form-group">
                <label className="smp-form-label">Name *</label>
                <input className="smp-form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder={`e.g. ${title === "Role" ? "Manager" : "L1"}`} autoFocus />
              </div>
              <div className="smp-form-group">
                <label className="smp-form-label">Description</label>
                <input className="smp-form-input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional description" />
              </div>
              {extraFields.map(f => (
                <div className="smp-form-group" key={f.key}>
                  <label className="smp-form-label">{f.label}</label>
                  {f.type === "select" ? (
                    <select
                      className="smp-form-input"
                      value={form[f.key] || ""}
                      onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    >
                      <option value="">{f.placeholder || `Select ${f.label.toLowerCase()}`}</option>
                      {(selectOptions[f.key] || []).map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input type={f.type || "text"} className="smp-form-input" value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder || ""} />
                  )}
                </div>
              ))}
            </div>
            <div className="smp-modal-footer">
              <button className="smp-btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="smp-btn-primary" onClick={save} disabled={saving}>{saving ? "Saving…" : editing ? "Save Changes" : `Add ${title}`}</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="smp-del-overlay" onClick={e => e.target === e.currentTarget && setConfirmDelete(null)}>
          <div className="smp-del-box">
            <div className="smp-del-top">
              <div className="smp-del-icon">{Icon.trash}</div>
              <div className="smp-del-title">Delete "{confirmDelete.name}"?</div>
              <div className="smp-del-msg">This {title.toLowerCase()} will no longer be available to select.</div>
            </div>
            <div className="smp-del-footer">
              <button className="smp-btn-outline" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="smp-btn-danger" onClick={() => doDelete(confirmDelete.id)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={() => setToast(null)} />}
      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </>
  );
}