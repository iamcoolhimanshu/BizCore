import React, { useState, useEffect } from "react";
import { leadScrapingApi } from "./LeadScraping";


export default function FormKeysPanel() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState("");
  const [allowedOrigins, setAllowedOrigins] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [issuing, setIssuing] = useState(false);

  const publicFormBaseUrl = `${window.location.origin}/request-demo`;

  // Common origin suggestions - shown as a native browser dropdown (datalist)
  // and as quick-add chips. Helps avoid typos like missing "https://" or
  // trailing slashes, which would silently make the allow-list reject
  // legitimate submissions.
  const currentOrigin = window.location.origin; // e.g. http://localhost:2003
  const originSuggestions = Array.from(
    new Set([
      currentOrigin,
      "http://localhost:3000",
      "http://localhost:2003",
      "https://",
      "https://www.",
    ])
  );

  const addOriginSuggestion = (value) => {
    setAllowedOrigins((prev) => {
      const parts = prev.split(",").map((p) => p.trim()).filter(Boolean);
      if (parts.includes(value)) return prev; // avoid duplicates
      return parts.length ? `${parts.join(", ")}, ${value}` : value;
    });
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await leadScrapingApi.formKeys.getAll();
      setKeys(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const issueKey = async () => {
    if (!label.trim()) return alert("Give this form key a label, e.g. 'Website - Request Demo'");
    setIssuing(true);
    try {
      await leadScrapingApi.formKeys.create({ label, allowedOrigins, leadSourceCode: "WEB_FORM" });
      setLabel("");
      setAllowedOrigins("");
      await load();
    } catch (e) {
      alert(e?.response?.data?.message || "Could not issue key");
    } finally {
      setIssuing(false);
    }
  };

  const toggleKey = async (key) => {
    try {
      if (key.active) await leadScrapingApi.formKeys.revoke(key.id);
      else await leadScrapingApi.formKeys.reactivate(key.id);
      load();
    } catch {
      alert("Could not update key");
    }
  };

  /** navigator.clipboard only works on secure (https / localhost) origins - on a plain http server it's
   *  either undefined or silently throws. Fall back to the classic textarea + execCommand trick so
   *  "Copy link" still works when this CRM is served over http. */
  const copyTextFallback = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  };

  const copyUrl = async (key) => {
    const url = `${publicFormBaseUrl}?key=${key.formKey}`;
    let copied = false;

    if (window.isSecureContext && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch (e) {
        copied = false;
      }
    }

    if (!copied) {
      copied = copyTextFallback(url);
    }

    if (copied) {
      setCopiedId(key.id);
      setTimeout(() => setCopiedId(null), 1800);
    } else {
      // last resort - let the user copy it manually
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <div style={s.card}>
      <style>{`@keyframes fk-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={s.head}>
        <div style={s.title}>Public Form Keys ({keys.length})</div>
      </div>

      <div style={s.formRow}>
        <input style={s.input} placeholder="Label (e.g. Website - Request Demo)" value={label} onChange={(e) => setLabel(e.target.value)} />
        <input
          style={s.input}
          placeholder="Allowed origins, comma separated (optional, e.g. https://example.com)"
          value={allowedOrigins}
          onChange={(e) => setAllowedOrigins(e.target.value)}
          list="origin-suggestions"
          autoComplete="off"
        />
        <datalist id="origin-suggestions">
          {originSuggestions.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
        <button style={{ ...s.btnPrimary, ...(issuing ? s.btnPrimaryDisabled : {}) }} onClick={issueKey} disabled={issuing}>
          {issuing ? (
            <span style={s.spinnerWrap}>
              <span style={s.spinner} /> Issuing…
            </span>
          ) : (
            "+ Issue Key"
          )}
        </button>
      </div>

      <div style={s.chipRow}>
        <span style={s.chipLabel}>Quick add:</span>
        {originSuggestions.map((o) => (
          <button key={o} type="button" style={s.chip} onClick={() => addOriginSuggestion(o)}>
            {o}
          </button>
        ))}
      </div>

      {loading && <div style={s.muted}>Loading…</div>}

      <div style={{ overflowX: "auto" }}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Label</th>
              <th style={s.th}>Public form URL</th>
              <th style={s.th}>Status</th>
              <th style={s.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && keys.length === 0 && (
              <tr><td colSpan={4} style={s.empty}>No form keys yet. Issue one to embed your public lead form anywhere.</td></tr>
            )}
            {keys.map((k) => (
              <tr key={k.id}>
                <td style={s.td}><strong>{k.label || "Untitled"}</strong></td>
                <td style={s.td}>
                  <code style={s.code}>{publicFormBaseUrl}?key={k.formKey.slice(0, 10)}…</code>
                  <button style={s.copyBtn} onClick={() => copyUrl(k)}>{copiedId === k.id ? "Copied!" : "Copy link"}</button>
                </td>
                <td style={s.td}>
                  <span style={{ ...s.pill, ...(k.active ? s.pillOn : s.pillOff) }}>{k.active ? "Active" : "Revoked"}</span>
                </td>
                <td style={s.td}>
                  <button style={s.smallBtn} onClick={() => toggleKey(k)}>{k.active ? "Revoke" : "Reactivate"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const s = {
  card: { background: "#fff", border: "1px solid #E2E8F0", borderRadius: 14, padding: 18, marginBottom: 16, fontFamily: "'DM Sans', sans-serif" },
  head: { display: "flex", justifyContent: "space-between", marginBottom: 14 },
  title: { fontSize: 15, fontWeight: 800, color: "#0F172A" },
  formRow: { display: "flex", gap: 10, marginBottom: 10, flexWrap: "wrap" },
  chipRow: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 16 },
  chipLabel: { fontSize: 11.5, color: "#94A3B8", fontWeight: 600, marginRight: 2 },
  chip: { background: "#F5F3FF", border: "1px solid #DDD6FE", color: "#6D28D9", borderRadius: 20, padding: "4px 11px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" },
  input: { flex: 1, minWidth: 220, border: "1px solid #CBD5E1", borderRadius: 8, padding: "9px 12px", fontSize: 13 },
  btnPrimary: { background: "#1A73E8", color: "#fff", border: "none", borderRadius: 9, padding: "9px 16px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", minWidth: 110 },
  btnPrimaryDisabled: { opacity: 0.75, cursor: "not-allowed" },
  spinnerWrap: { display: "inline-flex", alignItems: "center", gap: 7 },
  spinner: { width: 12, height: 12, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", animation: "fk-spin 0.7s linear infinite", display: "inline-block" },
  muted: { color: "#64748B", fontSize: 13, padding: "10px 0" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { textAlign: "left", fontSize: 11, textTransform: "uppercase", letterSpacing: ".04em", color: "#64748B", padding: "10px 12px", borderBottom: "1px solid #E2E8F0" },
  td: { padding: "10px 12px", borderBottom: "1px solid #F1F5F9", verticalAlign: "middle" },
  empty: { textAlign: "center", color: "#94A3B8", padding: 24 },
  code: { background: "#F1F5F9", padding: "3px 8px", borderRadius: 6, fontSize: 11.5, marginRight: 8 },
  copyBtn: { background: "#F1F5F9", border: "1px solid #E2E8F0", borderRadius: 7, padding: "4px 10px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" },
  pill: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 },
  pillOn: { background: "#F0FDF4", color: "#059669" },
  pillOff: { background: "#FEF2F2", color: "#DC2626" },
  smallBtn: { background: "#fff", border: "1px solid #E2E8F0", borderRadius: 7, padding: "5px 12px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" },
};