import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import StorageIcon from "@mui/icons-material/Storage";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import MapIcon from "@mui/icons-material/Map";
import CloseIcon from "@mui/icons-material/Close";
import databankApi from "./databankApi";

const EMPTY_FORM = {
  databankName: "",
  name: "",
  description: "",
  source: "GOOGLE_MAPS",
  keyword: "",
  category: "",
  city: "",
  state: "",
  country: "",
  numberOfLeads: 50,
};

function StatusPill({ status }) {
  const map = {
    READY: { bg: "#E6F7EE", color: "#0F8A4D" },
    CREATING: { bg: "#FFF3E0", color: "#B26A00" },
    FAILED: { bg: "#FDEAEA", color: "#C62828" },
  };
  const s = map[status] || { bg: "#EEF1F6", color: "#5A6472" };
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, letterSpacing: 0.3 }}>
      {status || "UNKNOWN"}
    </span>
  );
}

export default function DataBankList() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null); // { id, name } | null
  const [deleting, setDeleting] = useState(false);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await databankApi.getAll();
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      notify("Failed to load DataBanks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openGoogleMaps = () => {
    const q = [form.keyword, form.category, form.city, form.state, form.country].filter(Boolean).join(" ");
    if (!q) {
      notify("Enter a keyword or city first");
      return;
    }
    window.open(`https://www.google.com/maps/search/${encodeURIComponent(q)}`, "_blank");
  };

  const createDataBank = async () => {
    setError("");
    if (!form.keyword.trim()) {
      setError("Keyword is required");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, numberOfLeads: Number(form.numberOfLeads) || 50 };
      const res = await databankApi.create(payload);
      notify(`DataBank "${res.data.databankName}" created with ${res.data.totalRecords || 0} records`);
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to create DataBank");
    } finally {
      setSaving(false);
    }
  };

  const remove = (id) => {
    const target = items.find((it) => it.id === id);
    setConfirmTarget({ id, name: target?.databankName || "this DataBank" });
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await databankApi.delete(confirmTarget.id);
      notify("DataBank deleted");
      setConfirmTarget(null);
      load();
    } catch (e) {
      notify("Failed to delete DataBank");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ padding: 16, width: "100%", fontFamily: "'DM Sans', sans-serif", background: "#F0F4FA", minHeight: "100vh" }}>
      <style>{CSS}</style>

      <div className="db-header">
        <div className="db-header-icon"><StorageIcon /></div>
        <div style={{ flex: 1 }}>
          <div className="db-header-title">DataBank</div>
          <div className="db-header-sub">
            Scraped company lists, kept separate from CRM Leads. Review, scrape full details, then convert selected records manually.
          </div>
        </div>
        <button className="btn-primary btn-outline" onClick={load}><RefreshIcon sx={{ fontSize: 16 }} />Refresh</button>
        <button className="btn-primary btn-emerald" onClick={() => setShowForm((v) => !v)}>
          <AddIcon sx={{ fontSize: 16 }} />Create DataBank
        </button>
      </div>

      {toast && <div className="db-toast">{toast}</div>}

      {showForm && (
        <div className="db-card">
          <div className="db-card-title">Create DataBank</div>
          <div className="db-form-grid">
            <label className="db-field">
              <span>Name</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Q3 Electronics Prospects" />
            </label>
            <label className="db-field">
              <span>Source</span>
              <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                <option value="GOOGLE_MAPS">Google Maps</option>
                <option value="DIRECTORY">Directory</option>
                <option value="LINKEDIN">LinkedIn</option>
              </select>
            </label>
            <label className="db-field">
              <span>Keyword *</span>
              <input value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} placeholder="e.g. Electronics" />
            </label>
            <label className="db-field">
              <span>Category</span>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Manufacturing" />
            </label>
            <label className="db-field">
              <span>City</span>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Lucknow" />
            </label>
            <label className="db-field">
              <span>State</span>
              <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </label>
            <label className="db-field">
              <span>Country</span>
              <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </label>
            <label className="db-field">
              <span>Number of records</span>
              <input type="number" min={1} max={200} value={form.numberOfLeads} onChange={(e) => setForm({ ...form, numberOfLeads: e.target.value })} />
            </label>
            <label className="db-field" style={{ gridColumn: "1 / -1" }}>
              <span>Description</span>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional notes about this DataBank (purpose, campaign, etc.)"
                rows={3}
                style={{ padding: "9px 11px", borderRadius: 8, border: "1px solid #DCE3EE", fontSize: 13, fontFamily: "'DM Sans',sans-serif", color: "#14213D", resize: "vertical" }}
              />
            </label>
          </div>

          {error && <div className="db-error">{error}</div>}

          <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <button className="btn-primary btn-outline" onClick={openGoogleMaps}><MapIcon sx={{ fontSize: 16 }} />Open Google Maps</button>
            <button className="btn-primary btn-emerald" disabled={saving} onClick={createDataBank}>
              {saving ? "Creating..." : "Create DataBank"}
            </button>
            <button className="btn-primary btn-ghost" onClick={() => { setShowForm(false); setForm(EMPTY_FORM); setError(""); }}>
              <CloseIcon sx={{ fontSize: 16 }} />Cancel
            </button>
          </div>
        </div>
      )}

      <div className="db-card">
        <div className="db-card-title">DataBank Master</div>
        {loading ? (
          <div className="db-empty">Loading...</div>
        ) : items.length === 0 ? (
          <div className="db-empty">No DataBanks yet. Create one to start collecting a company list.</div>
        ) : (
          <div className="db-grid">
            {items.map((it) => (
              <div className="db-tile" key={it.id}>
                <div className="db-tile-top">
                  <div className="db-tile-name">{it.name || it.databankName}</div>
                  <StatusPill status={it.status} />
                </div>
                {it.description && <div className="db-tile-desc">{it.description}</div>}
                <div className="db-tile-meta">
                  <div><b>Source:</b> {it.source}</div>
                  {it.keyword && <div><b>Keyword:</b> {it.keyword}</div>}
                  {it.city && <div><b>City:</b> {it.city}</div>}
                  <div><b>Total Records:</b> {it.totalRecords ?? 0}</div>
                </div>
                {it.errorMessage && <div className="db-error" style={{ marginTop: 8 }}>{it.errorMessage}</div>}
                <div className="db-tile-actions">
                  <button className="btn-primary btn-blue" onClick={() => navigate(`/databank/${it.id}`)}>
                    <OpenInNewIcon sx={{ fontSize: 15 }} />Open
                  </button>
                  <button className="btn-primary btn-danger" onClick={() => remove(it.id)}>
                    <DeleteOutlineIcon sx={{ fontSize: 15 }} />Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmTarget && (
        <div className="db-modal-overlay" onClick={() => !deleting && setConfirmTarget(null)}>
          <div className="db-modal" onClick={(e) => e.stopPropagation()}>
            <div className="db-modal-icon"><DeleteOutlineIcon sx={{ fontSize: 22 }} /></div>
            <div className="db-modal-title">Delete DataBank?</div>
            <div className="db-modal-body">
              Delete <b>"{confirmTarget.name}"</b> and all its stored company records? This cannot be undone.
            </div>
            <div className="db-modal-actions">
              <button className="btn-primary btn-ghost" disabled={deleting} onClick={() => setConfirmTarget(null)}>
                Cancel
              </button>
              <button className="btn-primary btn-danger" disabled={deleting} onClick={confirmDelete}>
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const CSS = `
.db-header{background:linear-gradient(135deg,#0A1628 0%,#0D3260 35%,#1A73E8 70%,#1557B0 100%);border-radius:14px;padding:20px 24px;display:flex;align-items:center;gap:16px;margin-bottom:16px;box-shadow:0 10px 36px rgba(10,22,40,.38);flex-wrap:wrap}
.db-header-icon{width:50px;height:50px;background:rgba(255,255,255,.12);border-radius:14px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.18);color:#fff}
.db-header-title{font-size:21px;font-weight:800;color:#fff;letter-spacing:-.4px}
.db-header-sub{font-size:12.5px;color:rgba(255,255,255,.68);margin-top:3px;max-width:560px}
.db-toast{background:#0F8A4D;color:#fff;padding:10px 16px;border-radius:8px;margin-bottom:14px;font-size:13px;font-weight:600}
.db-card{background:#fff;border-radius:14px;padding:20px 22px;margin-bottom:16px;box-shadow:0 2px 10px rgba(20,30,60,.06)}
.db-card-title{font-size:16px;font-weight:800;color:#14213D;margin-bottom:14px}
.db-form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.db-field{display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:#5A6472;font-weight:600}
.db-field input,.db-field select{padding:9px 11px;border-radius:8px;border:1px solid #DCE3EE;font-size:13px;font-family:'DM Sans',sans-serif;color:#14213D}
.db-field input:focus,.db-field select:focus{outline:none;border-color:#1A73E8}
.db-error{color:#C62828;background:#FDEAEA;padding:8px 12px;border-radius:8px;font-size:12.5px;margin-top:10px;font-weight:600}
.db-empty{color:#8A93A6;font-size:13px;padding:30px 0;text-align:center}
.db-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.db-tile{border:1px solid #E7ECF4;border-radius:12px;padding:16px;background:#FAFBFD}
.db-tile-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px}
.db-tile-name{font-size:14.5px;font-weight:800;color:#14213D}
.db-tile-desc{font-size:12px;color:#8A93A6;margin-bottom:8px;line-height:1.4}
.db-tile-meta{font-size:12px;color:#5A6472;display:flex;flex-direction:column;gap:3px}
.db-tile-actions{display:flex;gap:8px;margin-top:14px}
.btn-primary{color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 16px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s}
.btn-primary:hover{filter:brightness(.94);transform:translateY(-1px)}
.btn-primary:disabled{opacity:.65;cursor:not-allowed;transform:none}
.btn-emerald{background:linear-gradient(135deg,#12B76A,#0E9F5C)}
.btn-blue{background:linear-gradient(135deg,#1A73E8,#1557B0)}
.btn-danger{background:linear-gradient(135deg,#E24C4C,#C62828)}
.btn-outline{background:#fff;color:#1A73E8;border:1px solid #C7D6EF}
.btn-ghost{background:#EEF1F6;color:#5A6472}
.db-modal-overlay{position:fixed;inset:0;background:rgba(10,22,40,.55);display:flex;align-items:center;justify-content:center;z-index:1000;backdrop-filter:blur(2px)}
.db-modal{background:#fff;border-radius:14px;padding:24px 26px;width:100%;max-width:380px;box-shadow:0 20px 60px rgba(10,22,40,.35);text-align:center}
.db-modal-icon{width:44px;height:44px;border-radius:50%;background:#FDEAEA;color:#C62828;display:flex;align-items:center;justify-content:center;margin:0 auto 14px}
.db-modal-title{font-size:16.5px;font-weight:800;color:#14213D;margin-bottom:8px}
.db-modal-body{font-size:13px;color:#5A6472;line-height:1.5;margin-bottom:20px}
.db-modal-actions{display:flex;gap:10px;justify-content:center}
`;