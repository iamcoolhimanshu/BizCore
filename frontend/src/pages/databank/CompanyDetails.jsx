import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import ScienceIcon from "@mui/icons-material/Science";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BusinessIcon from "@mui/icons-material/Business";
import databankApi from "./databankApi";

const FIELDS = [
  { key: "companyName", label: "Company Name" },
  { key: "contactName", label: "Contact Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "website", label: "Website" },
  { key: "city", label: "City" },
  { key: "address", label: "Address" },
];

export default function CompanyDetails() {
  const { id: databankId, documentId } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await databankApi.getDocument(documentId);
      setDoc(res.data);
      setForm(res.data);
    } catch (e) {
      setError("Failed to load company record");
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    load();
  }, [load]);

  const saveManualEdits = async () => {
    setSaving(true);
    try {
      const res = await databankApi.updateDocument(documentId, form);
      setDoc(res.data);
      notify("Saved");
    } catch (e) {
      notify("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const scrape = async () => {
    setScraping(true);
    setError("");
    try {
      const res = await databankApi.scrapeDocument(documentId);
      setDoc(res.data);
      setForm(res.data);
      notify("Full details scraped and saved as JSON document");
    } catch (e) {
      setError(e?.response?.data?.message || "Scrape failed");
    } finally {
      setScraping(false);
    }
  };

  const convert = async () => {
    if (!window.confirm("Convert this record into a CRM Lead? This cannot be undone.")) return;
    setConverting(true);
    setError("");
    try {
      await databankApi.convertToLead(documentId);
      notify("Converted to Lead");
      load();
    } catch (e) {
      setError(e?.response?.data?.message || "Convert failed");
    } finally {
      setConverting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 24, fontFamily: "'DM Sans', sans-serif" }}>Loading...</div>;
  }

  return (
    <div style={{ padding: 16, width: "100%", fontFamily: "'DM Sans', sans-serif", background: "#F0F4FA", minHeight: "100vh" }}>
      <style>{CSS}</style>

      <div className="cd-header">
        <button className="btn-icon" onClick={() => navigate(`/databank/${databankId}`)}><ArrowBackIcon /></button>
        <div className="cd-header-icon"><BusinessIcon /></div>
        <div style={{ flex: 1 }}>
          <div className="cd-header-title">{doc?.companyName || "Company Details"}</div>
          <div className="cd-header-sub">
            {doc?.scraped ? "Full details scraped" : "Basic record - not yet scraped"}
            {doc?.convertedLeadId ? ` · Converted to Lead #${doc.convertedLeadId}` : ""}
          </div>
        </div>
        <button className="btn-primary btn-outline" onClick={load}><RefreshIcon sx={{ fontSize: 16 }} />Refresh</button>
      </div>

      {toast && <div className="cd-toast">{toast}</div>}
      {error && <div className="cd-error">{error}</div>}

      <div className="cd-card">
        <div className="cd-card-title">Details</div>
        <div className="cd-form-grid">
          {FIELDS.map((f) => (
            <label className="cd-field" key={f.key}>
              <span>{f.label}</span>
              <input
                value={form[f.key] || ""}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                disabled={f.key === "companyName" && !!doc?.convertedLeadId}
              />
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          <button className="btn-primary btn-blue" disabled={saving} onClick={saveManualEdits}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button className="btn-primary btn-emerald" disabled={scraping} onClick={scrape}>
            <ScienceIcon sx={{ fontSize: 16 }} />{scraping ? "Scraping..." : "SCRAPE"}
          </button>
          <button className="btn-primary btn-purple" disabled={converting || !!doc?.convertedLeadId} onClick={convert}>
            <CheckCircleIcon sx={{ fontSize: 16 }} />
            {doc?.convertedLeadId ? "Already Converted" : converting ? "Converting..." : "CONVERT TO LEAD"}
          </button>
        </div>
      </div>

      {doc?.jsonData && (
        <div className="cd-card">
          <div className="cd-card-title">Saved JSON Document</div>
          <pre className="cd-json">{formatJson(doc.jsonData)}</pre>
        </div>
      )}
    </div>
  );
}

function formatJson(raw) {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch (e) {
    return raw;
  }
}

const CSS = `
.cd-header{background:linear-gradient(135deg,#0A1628 0%,#0D3260 35%,#1A73E8 70%,#1557B0 100%);border-radius:14px;padding:16px 22px;display:flex;align-items:center;gap:14px;margin-bottom:16px;box-shadow:0 10px 36px rgba(10,22,40,.38);flex-wrap:wrap}
.btn-icon{width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.cd-header-icon{width:44px;height:44px;background:rgba(255,255,255,.12);border-radius:12px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.18);color:#fff}
.cd-header-title{font-size:19px;font-weight:800;color:#fff;letter-spacing:-.3px}
.cd-header-sub{font-size:12px;color:rgba(255,255,255,.68);margin-top:2px}
.cd-toast{background:#0F8A4D;color:#fff;padding:10px 16px;border-radius:8px;margin-bottom:14px;font-size:13px;font-weight:600}
.cd-error{color:#C62828;background:#FDEAEA;padding:10px 14px;border-radius:8px;font-size:12.5px;margin-bottom:14px;font-weight:600}
.cd-card{background:#fff;border-radius:14px;padding:18px 20px;margin-bottom:16px;box-shadow:0 2px 10px rgba(20,30,60,.06)}
.cd-card-title{font-size:15px;font-weight:800;color:#14213D;margin-bottom:14px}
.cd-form-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.cd-field{display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:#5A6472;font-weight:600}
.cd-field input{padding:9px 11px;border-radius:8px;border:1px solid #DCE3EE;font-size:13px;font-family:'DM Sans',sans-serif;color:#14213D}
.cd-field input:focus{outline:none;border-color:#1A73E8}
.cd-field input:disabled{background:#F5F7FA;color:#8A93A6}
.cd-json{background:#0D1420;color:#B9E6C9;font-size:12px;padding:16px;border-radius:10px;overflow:auto;max-height:360px}
.btn-primary{color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 18px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px}
.btn-primary:disabled{opacity:.6;cursor:not-allowed}
.btn-emerald{background:linear-gradient(135deg,#12B76A,#0E9F5C)}
.btn-blue{background:linear-gradient(135deg,#1A73E8,#1557B0)}
.btn-purple{background:linear-gradient(135deg,#7C4DFF,#5E35B1)}
.btn-outline{background:#fff;color:#1A73E8;border:1px solid #C7D6EF}
`;
