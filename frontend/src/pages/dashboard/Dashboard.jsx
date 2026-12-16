import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/api";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import CampaignRoundedIcon from "@mui/icons-material/CampaignRounded";
import ContactsRoundedIcon from "@mui/icons-material/ContactsRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";

/* ─── B2B SaaS Enterprise Styles (Crisp Flat Hairline — Zero Neumorphism) ─── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  @keyframes saasFadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes saasSpin { to { transform: rotate(360deg); } }
  @keyframes saasShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

  .saas-dash * { box-sizing: border-box; }
  .saas-dash {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: linear-gradient(180deg, #F3F6FD 0%, #F7F9FC 60%, #F4F7FB 100%);
    min-height: calc(100vh - 64px);
    color: #0F172A;
    padding: 20px 26px 40px;
    -webkit-font-smoothing: antialiased;
  }

  .saas-num { font-variant-numeric: tabular-nums; }

  .saas-card {
    background: #FFFFFF;
    border: 1px solid #E5E7EB;
    border-radius: 14px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }
  .saas-card-click { cursor: pointer; }
  .saas-card-click:hover {
    border-color: #CBD5E1;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  }

  .saas-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 600;
    font-family: inherit;
    padding: 7px 13px;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
  }
  .saas-btn-white {
    background: #FFFFFF;
    color: #334155;
    border: 1px solid #E2E8F0;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  }
  .saas-btn-white:hover:not(:disabled) {
    background: #F8FAFC;
    border-color: #CBD5E1;
    color: #0F172A;
  }
  .saas-btn-dark {
    background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%);
    color: #FFFFFF;
    border: 1px solid #4F46E5;
    box-shadow: 0 2px 8px rgba(79, 70, 229, 0.28);
  }
  .saas-btn-dark:hover:not(:disabled) {
    background: linear-gradient(135deg, #4338CA 0%, #4F46E5 100%);
    box-shadow: 0 4px 12px rgba(79, 70, 229, 0.36);
  }

  .saas-table { width: 100%; border-collapse: collapse; }
  .saas-table th {
    font-size: 11px;
    font-weight: 600;
    color: #64748B;
    text-align: left;
    padding: 10px 12px;
    border-bottom: 1px solid #F1F5F9;
    background: #FAFBFD;
    white-space: nowrap;
  }
  .saas-table td {
    padding: 11px 12px;
    font-size: 12.5px;
    color: #334155;
    border-bottom: 1px solid #F1F5F9;
    vertical-align: middle;
  }
  .saas-table tbody tr:last-child td { border-bottom: none; }
  .saas-table tbody tr:hover td { background: #F8FAFC; }

  .saas-row {
    transition: background 0.14s ease;
    border-radius: 10px;
  }
  .saas-row:hover { background: #F8FAFC; }

  .saas-shimmer {
    background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
    background-size: 200% 100%;
    animation: saasShimmer 1.4s infinite;
    border-radius: 10px;
  }

  .saas-modal-overlay {
    position: fixed; inset: 0;
    background: rgba(15, 23, 42, 0.42);
    backdrop-filter: blur(4px);
    z-index: 9000;
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
    animation: saasFadeIn 0.15s ease both;
  }
  .saas-modal-panel {
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 16px;
    width: 100%; max-width: 840px; max-height: 85vh;
    display: flex; flex-direction: column;
    box-shadow: 0 24px 64px rgba(15, 23, 42, 0.18);
    overflow: hidden;
  }

  @media (max-width: 1220px) {
    .saas-main-layout { grid-template-columns: 1fr !important; }
  }
  @media (max-width: 900px) {
    .saas-kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
    .saas-two-col { grid-template-columns: 1fr !important; }
    .saas-three-col { grid-template-columns: 1fr !important; }
  }
  @media (max-width: 600px) {
    .saas-dash { padding: 14px 12px 32px; }
    .saas-kpi-grid { grid-template-columns: 1fr !important; }
  }
`;

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const fmt = (n) => {
  n = Number(n) || 0;
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const AV_COLORS = ["#0F172A", "#2563EB", "#0D9488", "#4F46E5", "#D97706", "#0284C7", "#7C3AED"];
const avBg = (s = "") => AV_COLORS[(s || "?").charCodeAt(0) % AV_COLORS.length];
const initials = (s = "") =>
  (s || "").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";

const STAGE_STYLES = {
  Won: { bg: "#ECFDF5", c: "#047857", dot: "#10B981" },
  Lost: { bg: "#FEF2F2", c: "#B91C1C", dot: "#EF4444" },
  "PO received": { bg: "#ECFDF5", c: "#047857", dot: "#10B981" },
  "Under Negotiation": { bg: "#FFFBEB", c: "#B45309", dot: "#F59E0B" },
  "Proposal Submitted": { bg: "#EFF6FF", c: "#1D4ED8", dot: "#3B82F6" },
  "Site assessment": { bg: "#F0F9FF", c: "#0369A1", dot: "#0EA5E9" },
  "Implementation done": { bg: "#F0FDFA", c: "#0F766E", dot: "#14B8A6" },
  New: { bg: "#EFF6FF", c: "#1D4ED8", dot: "#3B82F6" },
  Qualified: { bg: "#FFFBEB", c: "#B45309", dot: "#F59E0B" },
  Contacted: { bg: "#F0F9FF", c: "#0369A1", dot: "#0EA5E9" },
  Converted: { bg: "#ECFDF5", c: "#047857", dot: "#10B981" },
};
const stOf = (s) => STAGE_STYLES[s] || { bg: "#F1F5F9", c: "#475569", dot: "#64748B" };

const fmtDate = (s) => {
  if (!s) return "—";
  try {
    const d = new Date(s);
    return isNaN(d) ? s : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return s;
  }
};

/* ─── Micro Components ────────────────────────────────────────────────────── */
function Av({ name = "", size = 30 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: avBg(name),
        color: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: Math.round(size * 0.36),
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {initials(name)}
    </div>
  );
}

function Pill({ label, bg = "#F1F5F9", c = "#334155", dot }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        background: bg,
        color: c,
        fontSize: 11,
        fontWeight: 600,
        padding: "3px 9px",
        borderRadius: 6,
        whiteSpace: "nowrap",
      }}
    >
      {dot && <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot }} />}
      {label}
    </span>
  );
}

function DeltaPill({ text, tone = "positive" }) {
  const tones = {
    positive: { bg: "#ECFDF5", c: "#059669" },
    negative: { bg: "#FEF2F2", c: "#DC2626" },
    neutral: { bg: "#F1F5F9", c: "#475569" },
    info: { bg: "#EFF6FF", c: "#2563EB" },
  }[tone] || { bg: "#F1F5F9", c: "#475569" };

  return (
    <span
      className="saas-num"
      style={{
        background: tones.bg,
        color: tones.c,
        fontSize: 11,
        fontWeight: 600,
        padding: "2px 8px",
        borderRadius: 99,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </span>
  );
}

function EmptyBox({ icon, title = "No records yet", subtitle }) {
  return (
    <div style={{ textAlign: "center", padding: "32px 16px", color: "#64748B" }}>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: "#F8FAFC",
          border: "1px solid #E5E7EB",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 10px",
          color: "#94A3B8",
        }}
      >
        {icon}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#334155" }}>{title}</div>
      {subtitle && <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 3 }}>{subtitle}</div>}
    </div>
  );
}

/* ─── Smooth SVG Spline Revenue Chart (Brisk / Stripe Grade) ─────────────── */
function RevenueSplineChart({ series, labels, totalRev, wonCount, range, setRange }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const W = 680;
  const H = 215;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxVal = Math.max(...series, 1);
  const niceMax = maxVal <= 1 ? 1000 : maxVal * 1.15;

  const points = series.map((v, i) => {
    const x = padL + (series.length > 1 ? (i / (series.length - 1)) * plotW : plotW / 2);
    const y = padT + plotH - (v / niceMax) * plotH;
    return { x, y, v, label: labels[i] };
  });

  // Smooth Catmull-Rom / cubic Bezier path
  const linePath = points.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1];
    const cx1 = prev.x + (pt.x - prev.x) * 0.42;
    const cx2 = pt.x - (pt.x - prev.x) * 0.42;
    return `${acc} C ${cx1} ${prev.y}, ${cx2} ${pt.y}, ${pt.x} ${pt.y}`;
  }, "");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padT + plotH} L ${points[0].x} ${padT + plotH} Z`
      : "";

  const activeIdx = hoverIdx !== null ? hoverIdx : points.length > 0 ? points.reduce((best, p, i) => (p.v > points[best].v ? i : best), 0) : null;
  const activePt = activeIdx !== null ? points[activeIdx] : null;
  const hasAnyData = series.some((v) => v > 0);

  return (
    <div className="saas-card" style={{ padding: "18px 20px 14px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "#64748B" }}>Revenue Analytics</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 4 }}>
            <span className="saas-num" style={{ fontSize: 26, fontWeight: 700, color: "#0F172A", letterSpacing: "-0.03em" }}>
              {fmt(totalRev)}
            </span>
            <DeltaPill text={`${wonCount} won deals`} tone="positive" />
          </div>
        </div>

        {/* Timeframe Switcher */}
        <div
          style={{
            display: "inline-flex",
            background: "#F8FAFC",
            border: "1px solid #E5E7EB",
            borderRadius: 8,
            padding: 2,
            gap: 2,
          }}
        >
          {["3M", "6M", "1Y"].map((r) => {
            const on = range === r;
            return (
              <button
                key={r}
                onClick={() => setRange(r)}
                style={{
                  border: "none",
                  background: on ? "#4F46E5" : "transparent",
                  color: on ? "#FFFFFF" : "#64748B",
                  boxShadow: on ? "0 1px 4px rgba(79,70,229,0.28)" : "none",
                  borderRadius: 6,
                  padding: "4px 10px",
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ position: "relative", width: "100%" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}>
          <defs>
            <linearGradient id="bcRevStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
            <linearGradient id="bcRevArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.24" />
              <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal dashed gridlines & Y ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
            const y = padT + plotH - t * plotH;
            const val = niceMax * t;
            return (
              <g key={idx}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#F1F5F9" strokeWidth="1" strokeDasharray={idx === 0 ? "none" : "3 3"} />
                <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="#94A3B8" fontWeight="500">
                  {val === 0 ? "₹0" : fmt(val)}
                </text>
              </g>
            );
          })}

          {/* Area + Spline */}
          {points.length > 1 && <path d={areaPath} fill="url(#bcRevArea)" />}
          {points.length > 1 && (
            <path d={linePath} fill="none" stroke="url(#bcRevStroke)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          )}

          {/* Active vertical crosshair + point */}
          {activePt && (
            <g>
              <line
                x1={activePt.x}
                y1={padT}
                x2={activePt.x}
                y2={padT + plotH}
                stroke="#6366F1"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <circle cx={activePt.x} cy={activePt.y} r="7.5" fill="#6366F1" fillOpacity="0.2" />
              <circle cx={activePt.x} cy={activePt.y} r="4" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="2.4" />

              {/* Dark Floating Tooltip (Brisk Style) */}
              {hasAnyData && (
                <g transform={`translate(${Math.min(Math.max(activePt.x - 56, padL), W - 126)}, ${Math.max(activePt.y - 54, 4)})`}>
                  <rect width="112" height="44" rx="9" fill="#1E1B4B" />
                  <circle cx="14" cy="14" r="3.2" fill="#34D399" />
                  <text x="22" y="17.5" fontSize="9.5" fill="#C7D2FE" fontWeight="600">
                    {activePt.label} {new Date().getFullYear()}
                  </text>
                  <text x="11" y="35" fontSize="13.5" fill="#FFFFFF" fontWeight="700">
                    {fmt(activePt.v)}
                  </text>
                </g>
              )}
            </g>
          )}

          {/* X-axis labels + Invisible hover columns */}
          {points.map((pt, i) => (
            <g key={i}>
              <text
                x={pt.x}
                y={H - 7}
                textAnchor="middle"
                fontSize="10.5"
                fill={activeIdx === i ? "#0F172A" : "#94A3B8"}
                fontWeight={activeIdx === i ? "700" : "500"}
              >
                {pt.label}
              </text>
              <rect
                x={pt.x - plotW / Math.max(points.length * 2, 2)}
                y={padT}
                width={plotW / Math.max(points.length, 1)}
                height={plotH + padB}
                fill="transparent"
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/* ─── Detail Drilldown Modal (Crisp SaaS Sheet) ───────────────────────────── */
function DetailModal({ type, data, onClose }) {
  const [search, setSearch] = useState("");
  const { deals, leads, contacts, tasks, meetings, campaigns, dealers, companies } = data;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const won = deals.filter((d) => d.stage === "Won");
  const open = deals.filter((d) => d.stage !== "Won" && d.stage !== "Lost");
  const openTasks = tasks.filter((t) => !["Completed", "Done", "Closed"].includes(t.status));

  const filterList = (list, fields) => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => fields.some((f) => String(item[f] || "").toLowerCase().includes(q)));
  };

  const configs = {
    won_revenue: {
      title: "Won Revenue",
      stats: [
        { label: "Won Deals", val: won.length },
        { label: "Total Revenue", val: fmt(won.reduce((s, d) => s + Number(d.amount || 0), 0)) },
        { label: "Avg Deal Size", val: won.length ? fmt(won.reduce((s, d) => s + Number(d.amount || 0), 0) / won.length) : "—" },
      ],
      rows: filterList(won, ["deal_name", "company_name", "stage"]),
      columns: ["Deal", "Company", "Amount", "Stage", "Close Date"],
      renderRow: (d) => [
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={d.deal_name} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{d.deal_name || "—"}</span></div>,
        d.company_name || "—",
        <span className="saas-num" style={{ fontWeight: 700, color: "#059669" }}>{d.amount ? fmt(d.amount) : "—"}</span>,
        <Pill label={d.stage || "Won"} {...stOf(d.stage)} />,
        fmtDate(d.closing_date),
      ],
    },
    open_pipeline: {
      title: "Active Pipeline",
      stats: [
        { label: "Open Deals", val: open.length },
        { label: "Pipeline Value", val: fmt(open.reduce((s, d) => s + Number(d.amount || 0), 0)) },
        { label: "Avg Deal", val: open.length ? fmt(open.reduce((s, d) => s + Number(d.amount || 0), 0) / open.length) : "—" },
      ],
      rows: filterList(open, ["deal_name", "company_name", "stage"]),
      columns: ["Deal", "Company", "Amount", "Stage", "Expected Close"],
      renderRow: (d) => [
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={d.deal_name} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{d.deal_name || "—"}</span></div>,
        d.company_name || "—",
        <span className="saas-num" style={{ fontWeight: 700, color: "#0F172A" }}>{d.amount ? fmt(d.amount) : "—"}</span>,
        <Pill label={d.stage || "Open"} {...stOf(d.stage)} />,
        fmtDate(d.closing_date),
      ],
    },
    leads: {
      title: "Leads",
      stats: [
        { label: "Total Leads", val: leads.length },
        { label: "Converted", val: leads.filter((l) => l.status === "Converted").length },
        { label: "Conversion Rate", val: `${pct(leads.filter((l) => l.status === "Converted").length, leads.length)}%` },
      ],
      rows: filterList(leads, ["lead_name", "company", "email", "status", "lead_source"]),
      columns: ["Lead", "Company", "Email", "Status", "Source"],
      renderRow: (l) => [
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={l.lead_name} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{l.lead_name || "—"}</span></div>,
        l.company || "—",
        l.email || "—",
        <Pill label={l.status || "New"} {...stOf(l.status)} />,
        l.lead_source || "—",
      ],
    },
    open_tasks: {
      title: "Open Tasks",
      stats: [
        { label: "Open", val: openTasks.length },
        { label: "High Priority", val: openTasks.filter((t) => t.priority === "High").length },
        { label: "Completed", val: tasks.length - openTasks.length },
      ],
      rows: filterList(openTasks, ["subject", "priority", "status", "assigned_to"]),
      columns: ["Task", "Priority", "Status", "Due Date", "Assignee"],
      renderRow: (t) => [
        <span style={{ fontWeight: 600, color: "#0F172A" }}>{t.subject || "—"}</span>,
        <Pill
          label={t.priority || "Normal"}
          bg={t.priority === "High" ? "#FEF2F2" : t.priority === "Medium" ? "#FFFBEB" : "#ECFDF5"}
          c={t.priority === "High" ? "#B91C1C" : t.priority === "Medium" ? "#B45309" : "#047857"}
          dot={t.priority === "High" ? "#EF4444" : t.priority === "Medium" ? "#F59E0B" : "#10B981"}
        />,
        t.status || "Open",
        fmtDate(t.due_date),
        t.assigned_to || "—",
      ],
    },
    contacts: {
      title: "Contacts",
      stats: [
        { label: "Total", val: contacts.length },
        { label: "With Email", val: contacts.filter((c) => c.email).length },
        { label: "With Phone", val: contacts.filter((c) => c.phone || c.mobile).length },
      ],
      rows: filterList(contacts, ["first_name", "last_name", "name", "email", "company_name"]),
      columns: ["Contact", "Company", "Email", "Phone"],
      renderRow: (c) => {
        const nm = c.name || [c.first_name, c.last_name].filter(Boolean).join(" ") || "—";
        return [
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={nm} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{nm}</span></div>,
          c.company_name || c.company || "—",
          c.email || "—",
          c.phone || c.mobile || "—",
        ];
      },
    },
    dealers: {
      title: "Dealers & Partners",
      stats: [
        { label: "Registered", val: dealers.length },
        { label: "Active", val: dealers.filter((d) => d.status !== "Inactive").length },
        { label: "Regions", val: new Set(dealers.map((d) => d.region || d.city).filter(Boolean)).size },
      ],
      rows: filterList(dealers, ["dealer_name", "company", "region", "city", "email"]),
      columns: ["Dealer", "Region / City", "Email", "Status"],
      renderRow: (d) => [
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={d.dealer_name || d.company} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{d.dealer_name || d.company || "—"}</span></div>,
        d.region || d.city || "—",
        d.email || "—",
        <Pill label={d.status || "Active"} bg="#ECFDF5" c="#047857" dot="#10B981" />,
      ],
    },
    companies: {
      title: "Companies",
      stats: [
        { label: "Total", val: companies.length },
        { label: "Industries", val: new Set(companies.map((c) => c.industry).filter(Boolean)).size },
        { label: "Locations", val: new Set(companies.map((c) => c.city || c.country).filter(Boolean)).size },
      ],
      rows: filterList(companies, ["company_name", "name", "industry", "city"]),
      columns: ["Company", "Industry", "Location", "Phone"],
      renderRow: (c) => [
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={c.company_name || c.name} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{c.company_name || c.name || "—"}</span></div>,
        c.industry || "—",
        c.city || c.country || "—",
        c.phone || "—",
      ],
    },
    meetings: {
      title: "Meetings",
      stats: [
        { label: "Scheduled", val: meetings.length },
        { label: "Upcoming", val: meetings.filter((m) => m.meeting_date && new Date(m.meeting_date) >= new Date()).length },
        { label: "Completed / Past", val: meetings.filter((m) => m.meeting_date && new Date(m.meeting_date) < new Date()).length },
      ],
      rows: filterList(meetings, ["title", "subject", "location", "status"]),
      columns: ["Title", "Date", "Duration", "Status"],
      renderRow: (m) => [
        <span style={{ fontWeight: 600, color: "#0F172A" }}>{m.title || m.subject || "Meeting"}</span>,
        fmtDate(m.meeting_date),
        m.duration ? `${m.duration} min` : "—",
        <Pill label={m.status || "Scheduled"} bg="#EFF6FF" c="#1D4ED8" dot="#3B82F6" />,
      ],
    },
    campaigns: {
      title: "Campaigns",
      stats: [
        { label: "Total", val: campaigns.length },
        { label: "Active", val: campaigns.filter((c) => (c.status || "").toLowerCase() === "active").length },
        { label: "Channels", val: new Set(campaigns.map((c) => c.type).filter(Boolean)).size },
      ],
      rows: filterList(campaigns, ["campaign_name", "name", "type", "status"]),
      columns: ["Campaign", "Type", "Status"],
      renderRow: (c) => [
        <span style={{ fontWeight: 600, color: "#0F172A" }}>{c.campaign_name || c.name || "Campaign"}</span>,
        c.type || "—",
        <Pill label={c.status || "Active"} bg="#ECFDF5" c="#047857" dot="#10B981" />,
      ],
    },
  };

  const cfg = configs[type];
  if (!cfg) return null;

  return (
    <div className="saas-modal-overlay" onClick={onClose}>
      <div className="saas-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: "16px 22px", borderBottom: "1px solid #E5E7EB", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#0F172A" }}>{cfg.title}</div>
            <div style={{ fontSize: 12, color: "#64748B", marginTop: 1 }}>{cfg.rows.length} records</div>
          </div>
          <button className="saas-btn saas-btn-white" onClick={onClose} style={{ padding: 6 }}>
            <CloseRoundedIcon sx={{ fontSize: 18 }} />
          </button>
        </div>

        <div style={{ padding: "16px 22px 22px", overflowY: "auto", flex: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 16 }}>
            {cfg.stats.map((s, i) => (
              <div key={i} style={{ background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 10, padding: "10px 14px" }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#64748B" }}>{s.label}</div>
                <div className="saas-num" style={{ fontSize: 20, fontWeight: 700, color: "#0F172A", marginTop: 2 }}>{s.val}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 9, padding: "8px 12px", marginBottom: 14 }}>
            <SearchRoundedIcon sx={{ fontSize: 17, color: "#94A3B8" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Filter ${cfg.title.toLowerCase()}…`}
              style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: 13, color: "#0F172A", fontFamily: "inherit" }}
            />
          </div>

          {cfg.rows.length === 0 ? (
            <EmptyBox icon={<SearchRoundedIcon sx={{ fontSize: 18 }} />} title={`No ${cfg.title.toLowerCase()} found`} />
          ) : (
            <div style={{ border: "1px solid #E5E7EB", borderRadius: 10, overflow: "hidden" }}>
              <table className="saas-table">
                <thead>
                  <tr>{cfg.columns.map((c) => <th key={c}>{c}</th>)}</tr>
                </thead>
                <tbody>
                  {cfg.rows.slice(0, 50).map((row, idx) => (
                    <tr key={idx}>
                      {cfg.renderRow(row).map((cell, ci) => <td key={ci}>{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Empty / New Workspace Screen (Crisp B2B SaaS) ───────────────────────── */
function NewUserDashboard({ fullname, orgName, hasNoOrg, loading, lastRef, onRefresh }) {
  const navigate = useNavigate();
  const quick = [
    { title: "Add First Lead", desc: "Capture inbound & outbound prospects", route: "/leads", icon: <GroupsRoundedIcon sx={{ fontSize: 18 }} /> },
    { title: "Create Deal", desc: "Track revenue pipeline & closing dates", route: "/deals", icon: <TrendingUpRoundedIcon sx={{ fontSize: 18 }} /> },
    { title: "Register Company", desc: "Organise B2B accounts & contacts", route: "/company", icon: <BusinessRoundedIcon sx={{ fontSize: 18 }} /> },
    { title: "Launch Campaign", desc: "Run email & WhatsApp outreach", route: "/campaign", icon: <CampaignRoundedIcon sx={{ fontSize: 18 }} /> },
  ];

  return (
    <div className="saas-dash">
      <style>{GLOBAL_CSS}</style>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0F172A", margin: 0, letterSpacing: "-0.025em" }}>
              Welcome, {fullname}
            </h1>
            <div style={{ fontSize: 12.5, color: "#64748B", marginTop: 4 }}>
              {orgName || "BizCore Workspace"} · Updated {lastRef || "just now"}
            </div>
          </div>
          <button className="saas-btn saas-btn-white" onClick={onRefresh} disabled={loading}>
            <RefreshRoundedIcon sx={{ fontSize: 16, animation: loading ? "saasSpin 0.9s linear infinite" : "none" }} />
            Refresh
          </button>
        </div>

        <div className="saas-card" style={{ padding: "24px 26px", marginBottom: 18, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
              {hasNoOrg ? "Awaiting Organisation Assignment" : "Your BizCore analytics workspace is ready"}
            </div>
            <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>
              {hasNoOrg
                ? "Contact your workspace Admin to link your account to an organisation."
                : "Create your first lead, deal, or company to populate live revenue and pipeline analytics."}
            </div>
          </div>
          {!hasNoOrg && (
            <button className="saas-btn saas-btn-dark" onClick={() => navigate("/leads")}>
              <AddRoundedIcon sx={{ fontSize: 16 }} /> Add First Lead
            </button>
          )}
        </div>

        {!hasNoOrg && (
          <div className="saas-two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
            {quick.map((q, i) => (
              <div
                key={i}
                className="saas-card saas-card-click"
                onClick={() => navigate(q.route)}
                style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 14 }}
              >
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "#F8FAFC", border: "1px solid #E5E7EB", display: "flex", alignItems: "center", justifyContent: "center", color: "#0F172A" }}>
                  {q.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "#0F172A" }}>{q.title}</div>
                  <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>{q.desc}</div>
                </div>
                <ArrowOutwardRoundedIcon sx={{ fontSize: 16, color: "#94A3B8" }} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN BIZCORE B2B SAAS ENTERPRISE DASHBOARD
   ═══════════════════════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [data, setData] = useState({
    deals: [], leads: [], contacts: [], tasks: [], calls: [],
    meetings: [], campaigns: [], dealers: [], companies: [], approvals: [], billing: [],
  });
  const [loading, setLoading] = useState(true);
  const [lastRef, setLastRef] = useState(null);
  const [tab, setTab] = useState("overview");
  const [isNewUser, setIsNewUser] = useState(false);
  const [detailModal, setDetailModal] = useState(null);

  // Interactive widget states
  const [revRange, setRevRange] = useState("1Y");
  const [leadSubTab, setLeadSubTab] = useState("status");
  const [dealFilter, setDealFilter] = useState("all");
  const [dealSearch, setDealSearch] = useState("");
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);

  const accountId = localStorage.getItem("accountId") || "";
  const orgName = localStorage.getItem("orgName") || "";
  const fullname = localStorage.getItem("fullname") || "User";
  const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
  const hasNoOrg = !isSuperAdmin && !accountId;

  const load = useCallback(async () => {
    if (hasNoOrg) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const r = await Promise.allSettled([
        api.get("/deals/getall"),
        api.get("/Leads"),
        api.get("/Contact"),
        api.get("/Tasks"),
        api.get("/Calls"),
        api.get("/Meetings"),
        api.get("/Campaign"),
        api.get("/Dealer"),
        api.get("/Company"),
        api.get("/ApprovalHistory/ApprovalHistory"),
        api.get("/billing/approval/getAll"),
      ]);
      const safe = (i) => (r[i].status === "fulfilled" && Array.isArray(r[i].value?.data) ? r[i].value.data : []);
      const loaded = {
        deals: safe(0), leads: safe(1), contacts: safe(2), tasks: safe(3), calls: safe(4),
        meetings: safe(5), campaigns: safe(6), dealers: safe(7), companies: safe(8),
        approvals: safe(9), billing: safe(10),
      };
      setData(loaded);
      const totalRecords = loaded.deals.length + loaded.leads.length + loaded.contacts.length + loaded.companies.length;
      setIsNewUser(!isSuperAdmin && accountId !== "1" && totalRecords === 0);
      setLastRef(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [accountId, hasNoOrg, isSuperAdmin]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (location?.state?.orgSwitched) load(); }, [location?.state?.orgSwitched, load]);

  const { deals, leads, contacts, tasks, calls, meetings, campaigns, dealers, companies, approvals, billing } = data;

  const metrics = useMemo(() => {
    const won = deals.filter((d) => d.stage === "Won");
    const lost = deals.filter((d) => d.stage === "Lost");
    const open = deals.filter((d) => d.stage !== "Won" && d.stage !== "Lost");
    const totalRev = deals.reduce((s, d) => s + Number(d.amount || 0), 0);
    const wonRev = won.reduce((s, d) => s + Number(d.amount || 0), 0);
    const openRev = open.reduce((s, d) => s + Number(d.amount || 0), 0);
    const lostRev = lost.reduce((s, d) => s + Number(d.amount || 0), 0);
    const convLeads = leads.filter((l) => l.status === "Converted");
    const openTasks = tasks.filter((t) => !["Completed", "Done", "Closed"].includes(t.status));
    const highTasks = openTasks.filter((t) => t.priority === "High");

    const monthlyRev = Array(12).fill(0);
    deals.forEach((d) => {
      if (d.closing_date && d.amount) {
        const m = new Date(d.closing_date).getMonth();
        if (!isNaN(m)) monthlyRev[m] += Number(d.amount || 0);
      }
    });

    const stageGroups = {};
    deals.forEach((d) => {
      const s = d.stage || "Unknown";
      if (!stageGroups[s]) stageGroups[s] = { count: 0, amount: 0 };
      stageGroups[s].count += 1;
      stageGroups[s].amount += Number(d.amount || 0);
    });

    const leadStatusMap = {};
    const leadSourceMap = {};
    leads.forEach((l) => {
      const st = l.status || "New";
      leadStatusMap[st] = (leadStatusMap[st] || 0) + 1;
      const src = l.lead_source || "Direct";
      leadSourceMap[src] = (leadSourceMap[src] || 0) + 1;
    });

    const upcomingTasks = [...openTasks]
      .sort((a, b) => (a.due_date || "").localeCompare(b.due_date || ""))
      .slice(0, 5);

    const topDeals = [...deals].sort((a, b) => Number(b.amount || 0) - Number(a.amount || 0));

    return {
      won, lost, open, totalRev, wonRev, openRev, lostRev,
      convLeads, openTasks, highTasks, monthlyRev, stageGroups,
      leadStatusMap, leadSourceMap, upcomingTasks, topDeals,
    };
  }, [deals, leads, tasks]);

  // Slice revenue series by range
  const { chartSeries, chartLabels } = useMemo(() => {
    const curM = new Date().getMonth();
    const count = revRange === "3M" ? 3 : revRange === "6M" ? 6 : 12;
    if (count === 12) return { chartSeries: metrics.monthlyRev, chartLabels: MONTHS };
    const s = [];
    const l = [];
    for (let i = count - 1; i >= 0; i--) {
      const idx = (curM - i + 12) % 12;
      s.push(metrics.monthlyRev[idx]);
      l.push(MONTHS[idx]);
    }
    return { chartSeries: s, chartLabels: l };
  }, [metrics.monthlyRev, revRange]);

  // Current week strip for right-rail calendar
  const weekDays = useMemo(() => {
    const today = new Date();
    return [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      return {
        offset,
        day: DAYS[d.getDay()],
        date: d.getDate(),
        iso: d.toISOString().slice(0, 10),
        isToday: offset === 0,
      };
    });
  }, []);

  // Export live summary CSV
  const handleExportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total Pipeline Value", metrics.totalRev],
      ["Won Revenue", metrics.wonRev],
      ["Open Pipeline", metrics.openRev],
      ["Total Deals", deals.length],
      ["Total Leads", leads.length],
      ["Converted Leads", metrics.convLeads.length],
      ["Contacts", contacts.length],
      ["Companies", companies.length],
      ["Open Tasks", metrics.openTasks.length],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bizcore-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (hasNoOrg || (!loading && isNewUser && !isSuperAdmin)) {
    return (
      <NewUserDashboard
        fullname={fullname}
        orgName={orgName}
        hasNoOrg={hasNoOrg}
        loading={loading}
        lastRef={lastRef}
        onRefresh={load}
      />
    );
  }

  const {
    won, lost, open, totalRev, wonRev, openRev, lostRev,
    convLeads, openTasks, highTasks, stageGroups,
    leadStatusMap, leadSourceMap, upcomingTasks, topDeals,
  } = metrics;

  const TABS = [
    { id: "overview", label: "Overview" },
    { id: "pipeline", label: "Pipeline", count: deals.length },
    { id: "leads", label: "Leads", count: leads.length },
    { id: "activity", label: "Activity", count: tasks.length + calls.length },
    { id: "billing", label: "Billing", count: approvals.length + billing.length },
  ];

  // Filtered deals for overview table
  const filteredDeals = topDeals.filter((d) => {
    if (dealFilter === "open" && (d.stage === "Won" || d.stage === "Lost")) return false;
    if (dealFilter === "won" && d.stage !== "Won") return false;
    if (dealFilter === "lost" && d.stage !== "Lost") return false;
    if (dealSearch.trim()) {
      const q = dealSearch.toLowerCase();
      return (
        String(d.deal_name || "").toLowerCase().includes(q) ||
        String(d.company_name || "").toLowerCase().includes(q) ||
        String(d.stage || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Lead Management 2x2 breakdown
  const leadBreakdownEntries = Object.entries(leadSubTab === "status" ? leadStatusMap : leadSourceMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);
  const LEAD_BAR_COLORS = ["#4F46E5", "#0EA5E9", "#10B981", "#F59E0B"];
  const LEAD_TILE_TINTS = ["#EEF2FF", "#F0F9FF", "#ECFDF5", "#FFFBEB"];

  // Combined right-rail schedule items (meetings + calls)
  const scheduleItems = [
    ...meetings.map((m) => ({
      id: `m-${m.id || m.title}`,
      kind: "Meeting",
      title: m.title || m.subject || "Scheduled Meeting",
      date: m.meeting_date,
      meta: m.duration ? `${m.duration} min` : m.location || "Video / Office",
      status: m.status || "Scheduled",
      accent: "#2563EB",
    })),
    ...calls.slice(-4).reverse().map((c) => ({
      id: `c-${c.id || c.contact_name}`,
      kind: "Call",
      title: c.contact_name || c.lead_name || "Client Call",
      date: c.call_date,
      meta: c.duration ? `${c.duration} min call` : "Logged call",
      status: c.status || "Scheduled",
      accent: "#0D9488",
    })),
  ].slice(0, 4);

  return (
    <div className="saas-dash">
      <style>{GLOBAL_CSS}</style>

      {/* ── TOP COMMAND HEADER ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0F172A", margin: 0, letterSpacing: "-0.025em" }}>
            Dashboard
          </h1>
          {/* Clean Segmented Tabs (LoopAI Style) */}
          <div
            style={{
              display: "inline-flex",
              background: "#FFFFFF",
              border: "1px solid #E5E7EB",
              borderRadius: 10,
              padding: 3,
              gap: 2,
            }}
          >
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    border: "none",
                    background: active ? "linear-gradient(135deg, #4F46E5, #6366F1)" : "transparent",
                    color: active ? "#FFFFFF" : "#64748B",
                    borderRadius: 7,
                    padding: "5px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontFamily: "inherit",
                    boxShadow: active ? "0 2px 6px rgba(79,70,229,0.28)" : "none",
                    transition: "all 0.15s ease",
                  }}
                >
                  {t.label}
                  {t.count !== undefined && (
                    <span
                      className="saas-num"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 600,
                        padding: "0.5px 6px",
                        borderRadius: 99,
                        background: active ? "rgba(255,255,255,0.18)" : "#F1F5F9",
                        color: active ? "#E2E8F0" : "#64748B",
                      }}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Action Strip (Brisk Style) */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11.5,
              fontWeight: 500,
              color: "#059669",
              marginRight: 4,
            }}
          >
            <CheckCircleOutlineRoundedIcon sx={{ fontSize: 15 }} />
            Updated {lastRef || "now"}
          </span>

          <button
            className="saas-btn saas-btn-white"
            onClick={() => navigate("/leads")}
            style={{ color: "#2563EB", borderColor: "#BFDBFE", background: "#EFF6FF" }}
          >
            <AddRoundedIcon sx={{ fontSize: 15 }} /> New Lead
          </button>

          <button className="saas-btn saas-btn-white" onClick={load} disabled={loading}>
            <RefreshRoundedIcon sx={{ fontSize: 15, animation: loading ? "saasSpin 0.9s linear infinite" : "none" }} />
            {loading ? "Syncing" : "Refresh"}
          </button>

          <button className="saas-btn saas-btn-dark" onClick={handleExportCsv}>
            <DownloadRoundedIcon sx={{ fontSize: 15 }} /> Export
          </button>
        </div>
      </div>

      {/* ════════════════ OVERVIEW TAB (B2B SAAS 2-COLUMN WORKSPACE) ════════════════ */}
      {tab === "overview" && (
        <div
          className="saas-main-layout"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 330px",
            gap: 16,
            alignItems: "start",
          }}
        >
          {/* ─── LEFT MAIN ANALYTICS COLUMN ─── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
            {/* Row 1: 4 Minimal Enterprise KPI Cards */}
            <div className="saas-kpi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
              {loading
                ? Array(4).fill(0).map((_, i) => <div key={i} className="saas-shimmer" style={{ height: 96 }} />)
                : [
                    {
                      label: "Total Pipeline",
                      value: fmt(totalRev),
                      sub: `${deals.length} total deals`,
                      delta: `${pct(won.length, deals.length)}% win`,
                      tone: "info",
                      accent: "#4F46E5",
                      tint: "#EEF2FF",
                      icon: <TrendingUpRoundedIcon sx={{ fontSize: 16 }} />,
                      onClick: () => setDetailModal("open_pipeline"),
                    },
                    {
                      label: "Won Revenue",
                      value: fmt(wonRev),
                      sub: `${won.length} deals closed`,
                      delta: won.length > 0 ? "Closed" : "0%",
                      tone: "positive",
                      accent: "#059669",
                      tint: "#ECFDF5",
                      icon: <CheckCircleOutlineRoundedIcon sx={{ fontSize: 16 }} />,
                      onClick: () => setDetailModal("won_revenue"),
                    },
                    {
                      label: "Total Leads",
                      value: leads.length,
                      sub: `${convLeads.length} converted`,
                      delta: `${pct(convLeads.length, leads.length)}% conv`,
                      tone: "info",
                      accent: "#EA580C",
                      tint: "#FFF7ED",
                      icon: <GroupsRoundedIcon sx={{ fontSize: 16 }} />,
                      onClick: () => setDetailModal("leads"),
                    },
                    {
                      label: "Open Tasks",
                      value: openTasks.length,
                      sub: `${highTasks.length} high priority`,
                      delta: highTasks.length > 0 ? `${highTasks.length} urgent` : "On track",
                      tone: highTasks.length > 0 ? "negative" : "positive",
                      accent: "#E11D48",
                      tint: "#FFF1F2",
                      icon: <TaskAltRoundedIcon sx={{ fontSize: 16 }} />,
                      onClick: () => setDetailModal("open_tasks"),
                    },
                  ].map((k, i) => (
                    <div
                      key={i}
                      className="saas-card saas-card-click"
                      onClick={k.onClick}
                      style={{
                        padding: "14px 16px",
                        borderTop: `3px solid ${k.accent}`,
                        position: "relative",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 10 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                          <span
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 7,
                              background: k.tint,
                              color: k.accent,
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {k.icon}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{k.label}</span>
                        </div>
                        <DeltaPill text={k.delta} tone={k.tone} />
                      </div>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                        <span className="saas-num" style={{ fontSize: 25, fontWeight: 700, color: "#0F172A", letterSpacing: "-0.03em", lineHeight: 1 }}>
                          {k.value}
                        </span>
                        <span style={{ fontSize: 11.5, color: "#64748B", fontWeight: 500 }}>{k.sub}</span>
                      </div>
                    </div>
                  ))}
            </div>

            {/* Row 2: Smooth SVG Spline Revenue Analytics */}
            {loading ? (
              <div className="saas-shimmer" style={{ height: 280 }} />
            ) : (
              <RevenueSplineChart
                series={chartSeries}
                labels={chartLabels}
                totalRev={totalRev}
                wonCount={won.length}
                range={revRange}
                setRange={setRevRange}
              />
            )}

            {/* Row 3: Leads Management + Pipeline Stage Breakdown */}
            <div className="saas-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {/* Leads Management (Brisk Style) */}
              <div className="saas-card" style={{ padding: "18px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Leads Management</div>
                  <div style={{ display: "inline-flex", gap: 2, background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 7, padding: 2 }}>
                    {[
                      { id: "status", label: "Status" },
                      { id: "source", label: "Sources" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setLeadSubTab(st.id)}
                        style={{
                          border: "none",
                          background: leadSubTab === st.id ? "#FFFFFF" : "transparent",
                          color: leadSubTab === st.id ? "#0F172A" : "#64748B",
                          boxShadow: leadSubTab === st.id ? "0 1px 2px rgba(15,23,42,0.06)" : "none",
                          borderRadius: 5,
                          padding: "3px 9px",
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer",
                          fontFamily: "inherit",
                        }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Segmented Distribution Bar */}
                <div style={{ display: "flex", gap: 3, height: 6, borderRadius: 99, overflow: "hidden", background: "#F1F5F9", marginBottom: 14 }}>
                  {leadBreakdownEntries.length > 0 ? (
                    leadBreakdownEntries.map(([name, cnt], i) => (
                      <div
                        key={name}
                        style={{
                          width: `${Math.max((cnt / Math.max(leads.length, 1)) * 100, 6)}%`,
                          background: LEAD_BAR_COLORS[i % LEAD_BAR_COLORS.length],
                          borderRadius: 99,
                        }}
                      />
                    ))
                  ) : (
                    <div style={{ width: "100%", background: "#E2E8F0" }} />
                  )}
                </div>

                {leadBreakdownEntries.length === 0 ? (
                  <EmptyBox icon={<GroupsRoundedIcon sx={{ fontSize: 18 }} />} title="No leads recorded yet" subtitle="Leads by status & source appear here" />
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {leadBreakdownEntries.map(([name, cnt], i) => (
                      <div
                        key={name}
                        className="saas-card-click"
                        onClick={() => setDetailModal("leads")}
                        style={{
                          border: `1px solid ${LEAD_BAR_COLORS[i % LEAD_BAR_COLORS.length]}28`,
                          background: LEAD_TILE_TINTS[i % LEAD_TILE_TINTS.length],
                          borderRadius: 10,
                          padding: "11px 13px",
                        }}
                      >
                        <div style={{ width: 24, height: 3.5, borderRadius: 99, background: LEAD_BAR_COLORS[i % LEAD_BAR_COLORS.length], marginBottom: 8 }} />
                        <div style={{ fontSize: 11.5, fontWeight: 600, color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {name}
                        </div>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
                          <span className="saas-num" style={{ fontSize: 19, fontWeight: 700, color: LEAD_BAR_COLORS[i % LEAD_BAR_COLORS.length] }}>{cnt}</span>
                          <span style={{ fontSize: 11, color: "#64748B" }}>leads · {pct(cnt, leads.length)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pipeline Conversion & Deal Health */}
              <div className="saas-card" style={{ padding: "18px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Pipeline Breakdown</div>
                    <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 1 }}>Deal value & count by outcome</div>
                  </div>
                  <DeltaPill text={`${pct(won.length, deals.length)}% Win Rate`} tone="positive" />
                </div>

                {/* Stacked Proportion Bar */}
                <div style={{ display: "flex", gap: 3, height: 8, borderRadius: 99, overflow: "hidden", background: "#F1F5F9", marginBottom: 16 }}>
                  <div style={{ width: `${totalRev ? (wonRev / totalRev) * 100 : 0}%`, background: "#0F766E" }} />
                  <div style={{ width: `${totalRev ? (openRev / totalRev) * 100 : 0}%`, background: "#2563EB" }} />
                  <div style={{ width: `${totalRev ? (lostRev / totalRev) * 100 : 0}%`, background: "#EF4444" }} />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { label: "Won Deals", count: won.length, rev: wonRev, color: "#059669", tint: "#ECFDF5", share: pct(wonRev, Math.max(totalRev, 1)) },
                    { label: "Open Pipeline", count: open.length, rev: openRev, color: "#4F46E5", tint: "#EEF2FF", share: pct(openRev, Math.max(totalRev, 1)) },
                    { label: "Lost Deals", count: lost.length, rev: lostRev, color: "#E11D48", tint: "#FFF1F2", share: pct(lostRev, Math.max(totalRev, 1)) },
                  ].map((row) => (
                    <div
                      key={row.label}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "9px 12px",
                        borderRadius: 10,
                        border: `1px solid ${row.color}22`,
                        background: row.tint,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: row.color }} />
                        <div>
                          <div style={{ fontSize: 12.5, fontWeight: 600, color: "#0F172A" }}>{row.label}</div>
                          <div style={{ fontSize: 11, color: "#64748B" }}>{row.count} deals</div>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div className="saas-num" style={{ fontSize: 13.5, fontWeight: 700, color: row.color }}>{fmt(row.rev)}</div>
                        <div className="saas-num" style={{ fontSize: 10.5, color: "#64748B" }}>{row.share}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 4: Manage Deals Table (LoopAI Style) */}
            <div className="saas-card" style={{ overflow: "hidden" }}>
              <div
                style={{
                  padding: "16px 20px",
                  borderBottom: "1px solid #F1F5F9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Active Deals</div>
                  <div style={{ display: "inline-flex", gap: 4 }}>
                    {[
                      { id: "all", label: "All", cnt: deals.length },
                      { id: "open", label: "Open", cnt: open.length },
                      { id: "won", label: "Won", cnt: won.length },
                      { id: "lost", label: "Lost", cnt: lost.length },
                    ].map((f) => {
                      const on = dealFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          onClick={() => setDealFilter(f.id)}
                          style={{
                            border: on ? "1px solid #4F46E5" : "1px solid #E5E7EB",
                            background: on ? "#4F46E5" : "#FFFFFF",
                            color: on ? "#FFFFFF" : "#64748B",
                            borderRadius: 99,
                            padding: "3px 10px",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          }}
                        >
                          {f.label} <span style={{ opacity: 0.75 }}>{f.cnt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 8, padding: "5px 10px", minWidth: 190 }}>
                  <SearchRoundedIcon sx={{ fontSize: 15, color: "#94A3B8" }} />
                  <input
                    value={dealSearch}
                    onChange={(e) => setDealSearch(e.target.value)}
                    placeholder="Search deals…"
                    style={{ border: "none", background: "transparent", outline: "none", fontSize: 12, color: "#0F172A", width: "100%", fontFamily: "inherit" }}
                  />
                </div>
              </div>

              {filteredDeals.length === 0 ? (
                <EmptyBox icon={<TrendingUpRoundedIcon sx={{ fontSize: 18 }} />} title="No deals to display" subtitle="Add deals in Enterprise Sales to track pipeline performance" />
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Deal</th>
                        <th>Company</th>
                        <th>Close Date</th>
                        <th>Amount</th>
                        <th>Stage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDeals.slice(0, 6).map((d, i) => (
                        <tr key={i} style={{ cursor: "pointer" }} onClick={() => setDetailModal(d.stage === "Won" ? "won_revenue" : "open_pipeline")}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                              <Av name={d.deal_name} size={28} />
                              <span style={{ fontWeight: 600, color: "#0F172A" }}>{d.deal_name || "—"}</span>
                            </div>
                          </td>
                          <td>{d.company_name || "—"}</td>
                          <td className="saas-num" style={{ color: "#64748B" }}>{fmtDate(d.closing_date)}</td>
                          <td className="saas-num" style={{ fontWeight: 700, color: "#0F172A" }}>{d.amount ? fmt(d.amount) : "—"}</td>
                          <td><Pill label={d.stage || "Open"} {...stOf(d.stage)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* ─── RIGHT RAIL (BRISK CALENDAR + LOOPAI PRIORITY TASKS + DIRECTORY) ─── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Calendar & Upcoming Schedule */}
            <div className="saas-card" style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Schedule</div>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: "#64748B", background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 7, padding: "3px 9px" }}>
                  {MONTHS[new Date().getMonth()]} {new Date().getFullYear()}
                </span>
              </div>

              {/* 7-day Strip */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 14, paddingBottom: 12, borderBottom: "1px solid #F1F5F9" }}>
                {weekDays.map((d) => {
                  const selected = selectedDayOffset === d.offset;
                  return (
                    <button
                      key={d.offset}
                      onClick={() => setSelectedDayOffset(d.offset)}
                      style={{
                        border: "none",
                        background: selected ? "linear-gradient(135deg, #4F46E5, #6366F1)" : "transparent",
                        color: selected ? "#FFFFFF" : "#64748B",
                        boxShadow: selected ? "0 2px 8px rgba(79,70,229,0.3)" : "none",
                        borderRadius: 9,
                        padding: "6px 2px",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 3,
                        fontFamily: "inherit",
                      }}
                    >
                      <span style={{ fontSize: 10, fontWeight: 500, opacity: selected ? 0.8 : 0.75 }}>{d.day}</span>
                      <span className="saas-num" style={{ fontSize: 12.5, fontWeight: 700, color: selected ? "#FFFFFF" : "#0F172A" }}>
                        {d.date}
                      </span>
                    </button>
                  );
                })}
              </div>

              {scheduleItems.length === 0 ? (
                <EmptyBox icon={<CalendarTodayRoundedIcon sx={{ fontSize: 16 }} />} title="Schedule is clear" subtitle="Meetings and calls appear here" />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {scheduleItems.map((ev) => (
                    <div
                      key={ev.id}
                      className="saas-row"
                      onClick={() => setDetailModal("meetings")}
                      style={{
                        padding: "10px 12px",
                        border: `1px solid ${ev.accent}22`,
                        borderLeft: `3.5px solid ${ev.accent}`,
                        background: ev.kind === "Meeting" ? "#F8FAFF" : "#F0FDFA",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                        <span style={{ fontSize: 12.5, fontWeight: 600, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {ev.title}
                        </span>
                        <Pill label={ev.kind} bg={ev.kind === "Meeting" ? "#EFF6FF" : "#F0FDFA"} c={ev.accent} />
                      </div>
                      <div style={{ fontSize: 11, color: "#64748B", marginTop: 4 }}>
                        {fmtDate(ev.date)} · {ev.meta}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Priority Tasks (LoopAI Style) */}
            <div className="saas-card" style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Priority Tasks</div>
                <button
                  onClick={() => setDetailModal("open_tasks")}
                  style={{ border: "none", background: "transparent", color: "#2563EB", fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
                >
                  See all
                </button>
              </div>

              {upcomingTasks.length === 0 ? (
                <EmptyBox icon={<TaskAltRoundedIcon sx={{ fontSize: 17 }} />} title="No open tasks" subtitle="You're all caught up" />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {upcomingTasks.map((t, i) => {
                    const pColor = { High: "#DC2626", Medium: "#D97706", Low: "#059669" }[t.priority] || "#64748B";
                    const overdue = t.due_date && new Date(t.due_date) < new Date();
                    return (
                      <div
                        key={i}
                        className="saas-row"
                        onClick={() => setDetailModal("open_tasks")}
                        style={{
                          padding: "9px 10px",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          border: "1px solid #F1F5F9",
                          cursor: "pointer",
                        }}
                      >
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: pColor, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 600, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {t.subject || "Untitled task"}
                          </div>
                          <div style={{ fontSize: 11, color: overdue ? "#DC2626" : "#94A3B8", marginTop: 2 }}>
                            {overdue ? "Overdue · " : ""}{fmtDate(t.due_date)}
                          </div>
                        </div>
                        <Pill
                          label={t.priority || "Normal"}
                          bg={t.priority === "High" ? "#FEF2F2" : t.priority === "Medium" ? "#FFFBEB" : "#ECFDF5"}
                          c={pColor}
                        />
                        <ChevronRightRoundedIcon sx={{ fontSize: 16, color: "#94A3B8" }} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Workspace Entities Directory */}
            <div className="saas-card" style={{ padding: "16px 18px" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 10 }}>Workspace Directory</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {[
                  { label: "Contacts", val: contacts.length, color: "#0284C7", bg: "#F0F9FF", icon: <ContactsRoundedIcon sx={{ fontSize: 15 }} />, modal: "contacts" },
                  { label: "Companies", val: companies.length, color: "#0D9488", bg: "#F0FDFA", icon: <BusinessRoundedIcon sx={{ fontSize: 15 }} />, modal: "companies" },
                  { label: "Dealers", val: dealers.length, color: "#7C3AED", bg: "#F5F3FF", icon: <StorefrontRoundedIcon sx={{ fontSize: 15 }} />, modal: "dealers" },
                  { label: "Campaigns", val: campaigns.length, color: "#D97706", bg: "#FFFBEB", icon: <CampaignRoundedIcon sx={{ fontSize: 15 }} />, modal: "campaigns" },
                  { label: "Calls Logged", val: calls.length, color: "#DB2777", bg: "#FDF2F8", icon: <CallRoundedIcon sx={{ fontSize: 15 }} />, modal: "meetings" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="saas-row"
                    onClick={() => setDetailModal(item.modal)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "7px 8px",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          background: item.bg,
                          color: item.color,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.icon}
                      </span>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: "#334155" }}>{item.label}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span className="saas-num" style={{ fontSize: 12.5, fontWeight: 700, color: item.color, background: item.bg, padding: "2px 8px", borderRadius: 99 }}>
                        {item.val}
                      </span>
                      <ChevronRightRoundedIcon sx={{ fontSize: 15, color: "#94A3B8" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ PIPELINE TAB ════════════════ */}
      {tab === "pipeline" && (
        <div className="saas-two-col" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>
          <div className="saas-card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: "#0F172A" }}>Top Deals by Value</div>
                <div style={{ fontSize: 12, color: "#64748B" }}>{deals.length} total deals in pipeline</div>
              </div>
              <button className="saas-btn saas-btn-white" onClick={() => navigate("/deals")}>Open Deals</button>
            </div>
            {topDeals.length === 0 ? (
              <EmptyBox icon={<TrendingUpRoundedIcon sx={{ fontSize: 18 }} />} title="No deals yet" />
            ) : (
              <table className="saas-table">
                <thead>
                  <tr>{["Deal", "Company", "Amount", "Stage", "Close"].map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {topDeals.slice(0, 12).map((d, i) => (
                    <tr key={i}>
                      <td><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={d.deal_name} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{d.deal_name || "—"}</span></div></td>
                      <td>{d.company_name || "—"}</td>
                      <td className="saas-num" style={{ fontWeight: 700, color: "#059669" }}>{d.amount ? fmt(d.amount) : "—"}</td>
                      <td><Pill label={d.stage || "Open"} {...stOf(d.stage)} /></td>
                      <td className="saas-num" style={{ color: "#64748B" }}>{fmtDate(d.closing_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="saas-card" style={{ padding: "16px 20px" }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>Pipeline by Stage</div>
            <div style={{ fontSize: 12, color: "#64748B", marginBottom: 16 }}>Deal count & value per stage</div>
            {Object.keys(stageGroups).length === 0 ? (
              <EmptyBox icon={<TrendingUpRoundedIcon sx={{ fontSize: 18 }} />} title="No stage data" />
            ) : (
              Object.entries(stageGroups)
                .sort(([, a], [, b]) => b.amount - a.amount)
                .map(([stage, info]) => {
                  const st = stOf(stage);
                  const maxCount = Math.max(...Object.values(stageGroups).map((v) => v.count), 1);
                  return (
                    <div key={stage} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                        <span style={{ fontWeight: 600, color: "#334155" }}>{stage}</span>
                        <span className="saas-num" style={{ color: "#0F172A", fontWeight: 700 }}>
                          {info.count} · {fmt(info.amount)}
                        </span>
                      </div>
                      <div style={{ height: 6, background: "#F1F5F9", borderRadius: 99, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(info.count / maxCount) * 100}%`, background: st.dot, borderRadius: 99 }} />
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}

      {/* ════════════════ LEADS TAB ════════════════ */}
      {tab === "leads" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="saas-kpi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              { label: "Total Leads", val: leads.length, delta: "All" },
              { label: "Converted", val: convLeads.length, delta: `${pct(convLeads.length, leads.length)}%` },
              { label: "Companies", val: companies.length, delta: "Accounts" },
              { label: "Contacts", val: contacts.length, delta: "People" },
            ].map((k) => (
              <div key={k.label} className="saas-card" style={{ padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#64748B" }}>{k.label}</span>
                  <DeltaPill text={k.delta} tone="neutral" />
                </div>
                <div className="saas-num" style={{ fontSize: 24, fontWeight: 700, color: "#0F172A" }}>{k.val}</div>
              </div>
            ))}
          </div>

          <div className="saas-card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: "#0F172A" }}>Recent Leads</div>
              <button className="saas-btn saas-btn-white" onClick={() => navigate("/leads")}>Manage Leads</button>
            </div>
            {leads.length === 0 ? (
              <EmptyBox icon={<GroupsRoundedIcon sx={{ fontSize: 18 }} />} title="No leads yet" />
            ) : (
              <table className="saas-table">
                <thead>
                  <tr>{["Lead", "Email", "Company", "Status", "Source"].map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {leads.slice(-15).reverse().map((l, i) => (
                    <tr key={i}>
                      <td><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Av name={l.lead_name} size={26} /><span style={{ fontWeight: 600, color: "#0F172A" }}>{l.lead_name || "—"}</span></div></td>
                      <td>{l.email || "—"}</td>
                      <td>{l.company || "—"}</td>
                      <td><Pill label={l.status || "New"} {...stOf(l.status)} /></td>
                      <td>{l.lead_source || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ════════════════ ACTIVITY TAB ════════════════ */}
      {tab === "activity" && (
        <div className="saas-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div className="saas-card" style={{ padding: "16px 20px" }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: "#0F172A", marginBottom: 14 }}>Recent Activity</div>
            {(() => {
              const items = [
                ...deals.slice(-3).reverse().map((d) => ({ title: d.deal_name || "Deal", sub: d.stage || "—", tag: "Deal", bg: "#ECFDF5", c: "#047857" })),
                ...leads.slice(-3).reverse().map((l) => ({ title: l.lead_name || "Lead", sub: l.status || "—", tag: "Lead", bg: "#EFF6FF", c: "#1D4ED8" })),
                ...calls.slice(-3).reverse().map((c) => ({ title: c.contact_name || "Call", sub: c.status || "—", tag: "Call", bg: "#FFFBEB", c: "#B45309" })),
              ];
              return items.length === 0 ? (
                <EmptyBox icon={<BoltRoundedIcon sx={{ fontSize: 18 }} />} title="No activity yet" />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {items.map((it, i) => (
                    <div key={i} className="saas-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 10px", border: "1px solid #F1F5F9" }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{it.title}</div>
                        <div style={{ fontSize: 11.5, color: "#64748B" }}>{it.sub}</div>
                      </div>
                      <Pill label={it.tag} bg={it.bg} c={it.c} />
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          <div className="saas-card" style={{ padding: "16px 20px" }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: "#0F172A", marginBottom: 14 }}>All Tasks ({tasks.length})</div>
            {tasks.length === 0 ? (
              <EmptyBox icon={<TaskAltRoundedIcon sx={{ fontSize: 18 }} />} title="No tasks recorded" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {tasks.slice(-8).reverse().map((t, i) => (
                  <div key={i} className="saas-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 10px", border: "1px solid #F1F5F9" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{t.subject || "—"}</div>
                      <div style={{ fontSize: 11.5, color: "#64748B" }}>Due: {fmtDate(t.due_date)}</div>
                    </div>
                    <Pill label={t.priority || "Normal"} bg="#F1F5F9" c="#334155" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════════════ BILLING TAB ════════════════ */}
      {tab === "billing" && (
        <div className="saas-two-col" style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16 }}>
          <div className="saas-card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #F1F5F9", fontSize: 14.5, fontWeight: 700, color: "#0F172A" }}>
              Approval History ({approvals.length})
            </div>
            {approvals.length === 0 ? (
              <EmptyBox icon={<ReceiptLongRoundedIcon sx={{ fontSize: 18 }} />} title="No approval records" />
            ) : (
              <table className="saas-table">
                <thead>
                  <tr>{["Document", "Actioned By", "Action", "Status"].map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {approvals.slice(-12).reverse().map((a, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600, color: "#0F172A" }}>{a.document_type || "—"} #{a.document_id || "—"}</td>
                      <td>{a.actioned_by || "—"}</td>
                      <td>{a.action || "—"}</td>
                      <td>
                        <Pill
                          label={a.approvalStatus || "Pending"}
                          bg={a.approvalStatus === "Approved" ? "#ECFDF5" : a.approvalStatus === "Rejected" ? "#FEF2F2" : "#FFFBEB"}
                          c={a.approvalStatus === "Approved" ? "#047857" : a.approvalStatus === "Rejected" ? "#B91C1C" : "#B45309"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="saas-card" style={{ padding: "16px 20px" }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: "#0F172A", marginBottom: 14 }}>Billing Queue ({billing.length})</div>
            {billing.length === 0 ? (
              <EmptyBox icon={<ReceiptLongRoundedIcon sx={{ fontSize: 18 }} />} title="Queue is empty" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {billing.slice(0, 8).map((b, i) => (
                  <div key={i} className="saas-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 10px", border: "1px solid #F1F5F9" }}>
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: "#0F172A" }}>{b.approver || "—"}</div>
                      <div style={{ fontSize: 11, color: "#64748B" }}>{b.actionType || "—"}</div>
                    </div>
                    <Pill label={b.actionTaken || "Pending"} bg="#FFFBEB" c="#B45309" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {detailModal && <DetailModal type={detailModal} data={data} onClose={() => setDetailModal(null)} />}
    </div>
  );
}
