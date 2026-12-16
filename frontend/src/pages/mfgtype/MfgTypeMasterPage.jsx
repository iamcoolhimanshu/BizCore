import React, { useState, useEffect, useCallback, useMemo } from "react";
import API from "../../api/api";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

const Icon = {
  plus: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  edit: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  trash: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  ),
  refresh: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M23 4v6h-6" />
      <path d="M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  spin: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  ),
};

const pageStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800;900&display=swap');
  .mfg-app { padding: 28px; width: 100%; box-sizing: border-box; font-family:'DM Sans',sans-serif; color:#0F172A; }
  .mfg-banner { border-radius: 16px; padding: 28px 32px; display: flex; align-items: center; justify-content: space-between; position: relative; overflow: hidden; margin-bottom: 24px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); }
  .mfg-banner-left { display:flex; align-items:center; gap:16px; }
  .mfg-icon-wrap { width:52px; height:52px; background:rgba(255,255,255,0.15); border-radius:14px; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.2); font-size:24px; color:#fff; }
  .mfg-title { font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.3px; line-height:1.2; }
  .mfg-sub { font-size:13px; color:rgba(255,255,255,0.72); margin-top:3px; }
  .mfg-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  
  .mfg-toolbar { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid #F1F5F9; gap: 12px; flex-wrap: wrap; }
  .mfg-search-box { display: flex; align-items: center; gap: 8px; background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 9px; padding: 7px 12px; width: 280px; transition: all 0.15s; }
  .mfg-search-box:focus-within { border-color: #2563EB; background: #fff; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
  .mfg-search-input { border: none; background: transparent; outline: none; font-size: 13px; font-family: 'DM Sans', sans-serif; color: #0F172A; width: 100%; }
  
  .mfg-tbl-wrap { overflow-x:auto; }
  .mfg-app table { width:100%; border-collapse:collapse; }
  .mfg-app thead { background:#F8FAFC; }
  .mfg-app th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:12px 20px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  .mfg-app td { font-size:13px; color:#1E293B; padding:13px 20px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  .mfg-app tr:last-child td { border-bottom:none; }
  .mfg-app tr:hover td { background:#FAFBFC; }
  
  .mfg-badge { display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .mfg-badge-green { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .mfg-badge-slate { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .mfg-code-badge { font-family: monospace; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 6px; background: #EFF6FF; color: #1E40AF; border: 1px solid #BFDBFE; display: inline-block; }
  
  .mfg-actions { display:flex; gap:4px; justify-content:flex-end; }
  .mfg-btn-icon { background:none; border:1px solid #E2E8F0; color:#64748B; border-radius:7px; padding:6px; cursor:pointer; display:flex; align-items:center; transition:all 0.12s; }
  .mfg-btn-icon:hover { background:#F1F5F9; color:#0F172A; }
  .mfg-btn-icon.danger:hover { background:#FEF2F2; color:#DC2626; border-color:#FECACA; }
  
  .mfg-toggle { width:36px; height:20px; appearance:none; background:#CBD5E1; border-radius:20px; position:relative; cursor:pointer; transition:background 0.2s; outline:none; }
  .mfg-toggle:checked { background: var(--mfg-accent, #2563EB); }
  .mfg-toggle::after { content:''; position:absolute; top:3px; left:3px; width:14px; height:14px; background:#fff; border-radius:50%; transition:transform 0.2s; box-shadow:0 1px 3px rgba(0,0,0,0.2); }
  .mfg-toggle:checked::after { transform:translateX(16px); }
  
  .mfg-empty { text-align:center; padding:52px 20px; color:#94A3B8; font-size:13px; }
  .mfg-loading { display:flex; align-items:center; justify-content:center; gap:8px; padding:52px 20px; color:#94A3B8; font-size:13px; }
  @keyframes mfgspin { to { transform:rotate(360deg); } }
  .mfg-spin { animation:mfgspin 0.8s linear infinite; display:inline-flex; }
  
  /* 560px Compact Intake Modal */
  .mfg-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1500; backdrop-filter:blur(4px); padding:20px; }
  .mfg-modal-box { background:#fff; border-radius:18px; width:100%; max-width:560px; box-shadow:0 24px 60px rgba(0,0,0,0.22); overflow:hidden; animation: mfgModalIn 0.18s ease-out; }
  @keyframes mfgModalIn { from { opacity:0; transform:scale(0.96) translateY(6px); } to { opacity:1; transform:scale(1) translateY(0); } }
  .mfg-modal-header { padding:20px 24px 16px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; }
  .mfg-modal-header-left { display:flex; align-items:center; gap:12px; }
  .mfg-modal-icon { width:42px; height:42px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:20px; color:#fff; background: var(--mfg-accent, #2563EB); }
  .mfg-modal-title { font-size:16px; font-weight:800; color:#0F172A; }
  .mfg-modal-sub { font-size:12px; color:#64748B; margin-top:2px; }
  .mfg-modal-close { background:none; border:none; cursor:pointer; color:#94A3B8; display:flex; padding:4px; border-radius:6px; transition:all 0.15s; }
  .mfg-modal-close:hover { background:#F1F5F9; color:#0F172A; }
  
  .mfg-modal-body { padding:22px 24px; display:flex; flex-direction:column; gap:16px; }
  .mfg-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
  @media (max-width: 520px) { .mfg-grid-2 { grid-template-columns: 1fr; } }
  .mfg-form-group { display:flex; flex-direction:column; gap:6px; }
  .mfg-form-group.col-span-2 { grid-column: span 2; }
  @media (max-width: 520px) { .mfg-form-group.col-span-2 { grid-column: span 1; } }
  .mfg-form-label { font-size:11.5px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.04em; }
  .mfg-form-input { font-family:'DM Sans',sans-serif; font-size:13.5px; color:#0F172A; background:#fff; border:1.5px solid #CBD5E1; border-radius:9px; padding:10px 13px; width:100%; box-sizing:border-box; outline:none; transition:border 0.15s, box-shadow 0.15s; }
  .mfg-form-input:focus { border-color: var(--mfg-accent, #2563EB); box-shadow:0 0 0 3px rgba(37,99,235,0.12); }
  .mfg-form-textarea { min-height: 80px; resize: vertical; }
  
  .mfg-modal-footer { padding:14px 24px; border-top:1px solid #F1F5F9; display:flex; justify-content:flex-end; gap:10px; background:#FAFBFC; }
  .mfg-btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; background: var(--mfg-accent, #2563EB); }
  .mfg-btn-primary:hover { filter:brightness(0.92); transform:translateY(-1px); }
  .mfg-btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .mfg-btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; border:1px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .mfg-btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  
  /* Delete Confirmation Dialog */
  .mfg-del-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.50); display:flex; align-items:center; justify-content:center; z-index:1600; backdrop-filter:blur(4px); padding:20px; }
  .mfg-del-box { background:#fff; border-radius:16px; width:100%; max-width:420px; box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation: mfgModalIn 0.18s ease-out; }
  .mfg-del-top { padding:26px 24px 16px; display:flex; flex-direction:column; align-items:center; gap:12px; text-align:center; }
  .mfg-del-icon { width:52px; height:52px; border-radius:50%; background:#FEF2F2; display:flex; align-items:center; justify-content:center; }
  .mfg-del-icon svg { color:#DC2626; }
  .mfg-del-title { font-size:16px; font-weight:800; color:#0F172A; }
  .mfg-del-msg { font-size:13px; color:#64748B; line-height:1.55; }
  .mfg-del-footer { padding:14px 24px 20px; display:flex; justify-content:center; gap:10px; background:#FAFBFC; }
  .mfg-btn-danger { background:#DC2626; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; transition:all 0.15s; }
  .mfg-btn-danger:hover { background:#B91C1C; }
  
  /* Floating Toast */
  .mfg-toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:8px; box-shadow:0 8px 24px rgba(0,0,0,0.14); }
  .mfg-toast.success { background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; }
  .mfg-toast.error { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }
`;

function Toast({ msg, severity, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className={`mfg-toast ${severity}`}>{msg}</div>;
}

export default function MfgTypeMasterPage() {
  const accent = "#2563EB";
  const accentSoft = `${accent}1A`;

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | ACTIVE | INACTIVE

  // Intake modal state (560px compact)
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ mfgTypeCode: "", mfgTypeName: "", description: "", isActive: true });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete dialog state
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast & Audit
  const [toast, setToast] = useState(null);
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  const notify = (msg, severity = "success") => setToast({ msg, severity });

  const fetchTypes = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await API.get("/token/mfg-types");
      setList(Array.isArray(res.data) ? res.data : []);
    } catch {
      try {
        const res2 = await API.get("/api/mfg-types");
        setList(Array.isArray(res2.data) ? res2.data : []);
      } catch (err) {
        notify("Failed to load MFG Types: " + (err.response?.data?.error || err.message || "Network error"), "error");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  const openAdd = () => {
    setEditing(null);
    setForm({ mfgTypeCode: "", mfgTypeName: "", description: "", isActive: true });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      mfgTypeCode: item.mfgTypeCode || "",
      mfgTypeName: item.mfgTypeName || "",
      description: item.description || "",
      isActive: item.isActive !== false,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!form.mfgTypeCode.trim()) {
      setFormError("MFG Type Code is required");
      return;
    }
    if (!form.mfgTypeName.trim()) {
      setFormError("MFG Type Name is required");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const payload = {
        mfgTypeCode: form.mfgTypeCode.trim().toUpperCase(),
        mfgTypeName: form.mfgTypeName.trim(),
        description: form.description?.trim() || "",
        isActive: form.isActive,
      };

      if (editing) {
        await API.put(`/token/mfg-types/${editing.id}`, payload);
        notify(`MFG Type '${payload.mfgTypeName}' updated successfully!`);
      } else {
        await API.post("/token/mfg-types", payload);
        notify(`MFG Type '${payload.mfgTypeName}' created successfully!`);
      }
      setModalOpen(false);
      fetchTypes(true);
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || err.message || "Failed to save MFG Type";
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      await API.patch(`/token/mfg-types/${item.id}/status`);
      notify(`Status for '${item.mfgTypeName}' updated!`);
      fetchTypes(true);
    } catch (err) {
      notify(err.response?.data?.error || "Failed to update status", "error");
    }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await API.delete(`/token/mfg-types/${confirmDelete.id}`);
      notify(`MFG Type '${confirmDelete.mfgTypeName}' deleted successfully!`);
      setConfirmDelete(null);
      fetchTypes(true);
    } catch (err) {
      notify(err.response?.data?.error || err.response?.data?.message || "Cannot delete MFG Type in use.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((item) => {
      const matchSearch =
        !q ||
        (item.mfgTypeCode || "").toLowerCase().includes(q) ||
        (item.mfgTypeName || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q);

      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && item.isActive) ||
        (statusFilter === "INACTIVE" && !item.isActive);

      return matchSearch && matchStatus;
    });
  }, [list, search, statusFilter]);

  return (
    <>
      <style>{pageStyles}</style>
      <div className="mfg-app" style={{ "--mfg-accent": accent, "--mfg-accent-soft": accentSoft }}>
        {/* Full-Width Aurora Banner matching Role Master */}
        <div className="mfg-banner" style={{ background: `linear-gradient(135deg, ${accent}CC 0%, ${accent} 60%, ${accent}EE 100%)` }}>
          <div className="mfg-banner-left">
            <div className="mfg-icon-wrap">
              <PrecisionManufacturingIcon sx={{ fontSize: 28, color: "#fff" }} />
            </div>
            <div>
              <div className="mfg-title">Manufacturing Type Master</div>
              <div className="mfg-sub">Configure Discrete, Process, Project and custom manufacturing types</div>
            </div>
          </div>
        </div>

        {/* Full-Width Data Card */}
        <div className="mfg-card">
          {/* Action Toolbar */}
          <div className="mfg-toolbar">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div className="mfg-search-box">
                <span style={{ color: "#94A3B8", display: "flex" }}>{Icon.search}</span>
                <input
                  type="text"
                  className="mfg-search-input"
                  placeholder="Search by code, name, description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#94A3B8", padding: 0 }}
                  >
                    {Icon.x}
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  padding: "8px 12px",
                  borderRadius: "9px",
                  border: "1.5px solid #E2E8F0",
                  background: "#fff",
                  fontSize: "12.5px",
                  fontFamily: "'DM Sans', sans-serif",
                  color: "#475569",
                  fontWeight: 600,
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Only</option>
                <option value="INACTIVE">Inactive Only</option>
              </select>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                className="mfg-btn-icon"
                title="Refresh"
                onClick={() => fetchTypes()}
                style={{ padding: "8px" }}
              >
                {Icon.refresh}
              </button>
              <button className="mfg-btn-primary" onClick={openAdd}>
                {Icon.plus} Add MFG Type
              </button>
            </div>
          </div>

          {/* Table Wrap */}
          <div className="mfg-tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>MFG Type Code</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Active</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={5}>
                      <div className="mfg-loading">
                        <span className="mfg-spin">{Icon.spin}</span> Loading manufacturing types...
                      </div>
                    </td>
                  </tr>
                )}
                {!loading && filteredList.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <div className="mfg-empty">
                        {list.length === 0
                          ? 'No manufacturing type entries yet. Click "Add MFG Type" to create one.'
                          : `No manufacturing types matching "${search}".`}
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  filteredList.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className="mfg-code-badge">{item.mfgTypeCode}</span>
                      </td>
                      <td>
                        <b>{item.mfgTypeName}</b>
                      </td>
                      <td style={{ color: "#64748B", maxWidth: "340px" }}>{item.description || "—"}</td>
                      <td>
                        <input
                          type="checkbox"
                          className="mfg-toggle"
                          checked={!!item.isActive}
                          onChange={() => toggleActive(item)}
                        />{" "}
                        <span className={`mfg-badge ${item.isActive ? "mfg-badge-green" : "mfg-badge-slate"}`}>
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="mfg-actions">
                          <AuditWhoButton
                            iconSize={14}
                            style={{ width: 28, height: 28 }}
                            onClick={() => setWhoModalRecord(item)}
                          />
                          <button
                            className="mfg-btn-icon"
                            title="Edit"
                            onClick={() => openEdit(item)}
                          >
                            {Icon.edit}
                          </button>
                          <button
                            className="mfg-btn-icon danger"
                            title="Delete"
                            onClick={() => setConfirmDelete(item)}
                          >
                            {Icon.trash}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 560px Compact Intake Modal */}
      {modalOpen && (
        <div className="mfg-modal-overlay" onClick={() => !saving && setModalOpen(false)}>
          <div className="mfg-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="mfg-modal-header">
              <div className="mfg-modal-header-left">
                <div className="mfg-modal-icon">
                  <PrecisionManufacturingIcon sx={{ fontSize: 22, color: "#fff" }} />
                </div>
                <div>
                  <div className="mfg-modal-title">
                    {editing ? "Edit Manufacturing Type" : "Add Manufacturing Type"}
                  </div>
                  <div className="mfg-modal-sub">
                    {editing
                      ? `Updating configuration for ${editing.mfgTypeCode}`
                      : "Create a new discrete, process or project manufacturing classification"}
                  </div>
                </div>
              </div>
              <button
                className="mfg-modal-close"
                onClick={() => !saving && setModalOpen(false)}
                title="Close"
              >
                {Icon.x}
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="mfg-modal-body">
                {formError && (
                  <div
                    style={{
                      background: "#FEF2F2",
                      border: "1px solid #FECACA",
                      color: "#991B1B",
                      padding: "10px 14px",
                      borderRadius: "8px",
                      fontSize: "12.5px",
                      fontWeight: 600,
                    }}
                  >
                    {formError}
                  </div>
                )}

                <div className="mfg-grid-2">
                  <div className="mfg-form-group">
                    <label className="mfg-form-label">
                      MFG Type Code <span style={{ color: "#EF4444" }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="mfg-form-input"
                      placeholder="e.g. DISCRETE"
                      value={form.mfgTypeCode}
                      onChange={(e) => setForm((p) => ({ ...p, mfgTypeCode: e.target.value.toUpperCase() }))}
                      disabled={saving}
                      autoFocus
                    />
                  </div>

                  <div className="mfg-form-group">
                    <label className="mfg-form-label">
                      MFG Type Name <span style={{ color: "#EF4444" }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="mfg-form-input"
                      placeholder="e.g. Discrete Manufacturing"
                      value={form.mfgTypeName}
                      onChange={(e) => setForm((p) => ({ ...p, mfgTypeName: e.target.value }))}
                      disabled={saving}
                    />
                  </div>

                  <div className="mfg-form-group col-span-2">
                    <label className="mfg-form-label">Description</label>
                    <textarea
                      className="mfg-form-input mfg-form-textarea"
                      placeholder="e.g. Assembly of distinct items, bill of materials, discrete production work orders"
                      value={form.description}
                      onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                      disabled={saving}
                    />
                  </div>

                  <div className="mfg-form-group col-span-2" style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 }}>
                    <input
                      type="checkbox"
                      id="mfgActiveToggle"
                      className="mfg-toggle"
                      checked={form.isActive}
                      onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    />
                    <label htmlFor="mfgActiveToggle" style={{ fontSize: "13px", fontWeight: 600, color: "#334155", cursor: "pointer" }}>
                      Active Status (Available in Organization drop-down)
                    </label>
                  </div>
                </div>
              </div>

              <div className="mfg-modal-footer">
                <button
                  type="button"
                  className="mfg-btn-outline"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="mfg-btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <span className="mfg-spin">{Icon.spin}</span> Saving...
                    </>
                  ) : editing ? (
                    "Save Changes"
                  ) : (
                    "Create MFG Type"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div className="mfg-del-overlay" onClick={() => !deleting && setConfirmDelete(null)}>
          <div className="mfg-del-box" onClick={(e) => e.stopPropagation()}>
            <div className="mfg-del-top">
              <div className="mfg-del-icon">{Icon.trash}</div>
              <div className="mfg-del-title">Delete Manufacturing Type?</div>
              <div className="mfg-del-msg">
                Are you sure you want to delete <strong>{confirmDelete.mfgTypeName}</strong> (
                <code>{confirmDelete.mfgTypeCode}</code>)? This action cannot be undone.
              </div>
            </div>
            <div className="mfg-del-footer">
              <button
                type="button"
                className="mfg-btn-outline"
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="mfg-btn-danger"
                onClick={doDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Who Modal */}
      {whoModalRecord && (
        <AuditWhoModal
          open={!!whoModalRecord}
          onClose={() => setWhoModalRecord(null)}
          title={`Audit Trail — ${whoModalRecord.mfgTypeName}`}
          entityType="MfgType"
          record={whoModalRecord}
        />
      )}

      {/* Toast Notification */}
      {toast && <Toast msg={toast.msg} severity={toast.severity} onClose={() => setToast(null)} />}
    </>
  );
}
