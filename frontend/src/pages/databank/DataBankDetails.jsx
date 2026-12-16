import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import TableChartIcon from "@mui/icons-material/TableChart";
import DownloadForOfflineIcon from "@mui/icons-material/DownloadForOffline";
import databankApi from "./databankApi";

export default function DataBankDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [master, setMaster] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [scrapingAll, setScrapingAll] = useState(false);
  const [toast, setToast] = useState("");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [m, docs] = await Promise.all([databankApi.getById(id), databankApi.getDocuments(id)]);
      setMaster(m.data);
      setRows(Array.isArray(docs.data) ? docs.data : []);
    } catch (e) {
      // keep whatever we had
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const pendingCount = rows.filter((r) => !r.scraped).length;

  const scrapeAll = async () => {
    if (pendingCount === 0) {
      notify("Everything here is already scraped");
      return;
    }
    setScrapingAll(true);
    try {
      const res = await databankApi.scrapeAll(id);
      const { scrapedNow, failed } = res.data || {};
      notify(`Scraped ${scrapedNow ?? 0} record(s)${failed ? `, ${failed} failed` : ""}`);
      load();
    } catch (e) {
      notify(e?.response?.data?.message || "Scrape All failed");
    } finally {
      setScrapingAll(false);
    }
  };

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (r.companyName || "").toLowerCase().includes(q) || (r.city || "").toLowerCase().includes(q) || (r.email || "").toLowerCase().includes(q);
  });

  return (
    <div style={{ padding: 16, width: "100%", fontFamily: "'DM Sans', sans-serif", background: "#F0F4FA", minHeight: "100vh" }}>
      <style>{CSS}</style>

      <div className="dt-header">
        <button className="btn-icon" onClick={() => navigate("/databank")}><ArrowBackIcon /></button>
        <div className="dt-header-icon"><TableChartIcon /></div>
        <div style={{ flex: 1 }}>
          <div className="dt-header-title">{master?.databankName || "DataBank"}</div>
          <div className="dt-header-sub">
            {master ? `${master.source || ""} · ${master.totalRecords ?? rows.length} records${master.city ? " · " + master.city : ""}` : "Loading..."}
          </div>
        </div>
        <button className="btn-primary btn-emerald" disabled={scrapingAll || pendingCount === 0} onClick={scrapeAll}>
          <DownloadForOfflineIcon sx={{ fontSize: 16 }} />
          {scrapingAll ? "Scraping..." : `Scrape All (${pendingCount} pending)`}
        </button>
        <button className="btn-primary btn-outline" onClick={load}><RefreshIcon sx={{ fontSize: 16 }} />Refresh</button>
      </div>

      {toast && <div className="dt-toast">{toast}</div>}

      <div className="dt-card">
        <div className="dt-toolbar">
          <input
            className="dt-search"
            placeholder="Search company, city, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="dt-empty">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="dt-empty">No companies match.</div>
        ) : (
          <div className="dt-table-wrap">
            <table className="dt-table">
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>City</th>
                  <th>Email</th>
                  <th>Website</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td className="dt-strong">{r.companyName || "—"}</td>
                    <td>{r.city || "—"}</td>
                    <td>{r.email || "—"}</td>
                    <td>{r.website ? <a href={normalizeUrl(r.website)} target="_blank" rel="noreferrer">{r.website}</a> : "—"}</td>
                    <td>
                      {r.convertedLeadId ? (
                        <span className="dt-pill dt-pill-converted">Converted</span>
                      ) : r.scraped ? (
                        <span className="dt-pill dt-pill-scraped">Scraped</span>
                      ) : (
                        <span className="dt-pill dt-pill-pending">Pending</span>
                      )}
                    </td>
                    <td>
                      <button className="btn-primary btn-blue btn-sm" onClick={() => navigate(`/databank/${id}/document/${r.id}`)}>
                        <VisibilityIcon sx={{ fontSize: 14 }} />View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function normalizeUrl(url) {
  if (!url) return "#";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

const CSS = `
.dt-header{background:linear-gradient(135deg,#0A1628 0%,#0D3260 35%,#1A73E8 70%,#1557B0 100%);border-radius:14px;padding:16px 22px;display:flex;align-items:center;gap:14px;margin-bottom:16px;box-shadow:0 10px 36px rgba(10,22,40,.38);flex-wrap:wrap}
.btn-icon{width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.dt-header-icon{width:44px;height:44px;background:rgba(255,255,255,.12);border-radius:12px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.18);color:#fff}
.dt-header-title{font-size:19px;font-weight:800;color:#fff;letter-spacing:-.3px}
.dt-header-sub{font-size:12px;color:rgba(255,255,255,.68);margin-top:2px}
.dt-toast{background:#0F8A4D;color:#fff;padding:10px 16px;border-radius:8px;margin-bottom:14px;font-size:13px;font-weight:600}
.dt-card{background:#fff;border-radius:14px;padding:18px 20px;box-shadow:0 2px 10px rgba(20,30,60,.06)}
.dt-toolbar{margin-bottom:14px}
.dt-search{width:100%;max-width:360px;padding:10px 12px;border-radius:8px;border:1px solid #DCE3EE;font-size:13px;font-family:'DM Sans',sans-serif}
.dt-search:focus{outline:none;border-color:#1A73E8}
.dt-empty{color:#8A93A6;font-size:13px;padding:30px 0;text-align:center}
.dt-table-wrap{overflow-x:auto}
.dt-table{width:100%;border-collapse:collapse;font-size:13px}
.dt-table th{text-align:left;color:#5A6472;font-weight:700;font-size:11.5px;text-transform:uppercase;letter-spacing:.4px;padding:10px 12px;border-bottom:2px solid #EEF1F6}
.dt-table td{padding:11px 12px;border-bottom:1px solid #F0F3F8;color:#14213D}
.dt-strong{font-weight:700}
.dt-table a{color:#1A73E8;text-decoration:none}
.dt-pill{font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px}
.dt-pill-pending{background:#EEF1F6;color:#5A6472}
.dt-pill-scraped{background:#E8F0FE;color:#1557B0}
.dt-pill-converted{background:#E6F7EE;color:#0F8A4D}
.btn-primary{color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 16px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px}
.btn-primary.btn-sm{padding:6px 12px;font-size:12px}
.btn-blue{background:linear-gradient(135deg,#1A73E8,#1557B0)}
.btn-outline{background:#fff;color:#1A73E8;border:1px solid #C7D6EF}
`;