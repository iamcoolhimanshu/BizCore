import React, { useState, useEffect, useCallback } from "react";
import { CircularProgress } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TuneIcon from "@mui/icons-material/Tune";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import CampaignIcon from "@mui/icons-material/Campaign";
import API from "../../api/api";

export const leadSourceApi = {
  getAll:        ()         => API.get("/leadsource/master/getAll"),
  getById:       (id)       => API.get(`/leadsource/master/get/${id}`),
  getActive:     ()         => API.get("/leadsource/master/active"),
  byChannel:     (ch)       => API.get(`/leadsource/master/byChannel/${ch}`),
  create:        (data)     => API.post("/leadsource/master/add", data),
  update:        (id, data) => API.put(`/leadsource/master/update/${id}`, data),
  updateStatus:  (id, st)   => API.put(`/leadsource/master/status/${id}`, { sourceStatus: st }),
  delete:        (id)       => API.delete(`/leadsource/master/delete/${id}`),
  seedDefaults:  ()         => API.post("/leadsource/master/seed-defaults"),
  values: {
    leadSource:       ()    => API.get("/leadsource/master/values/lead-source"),
    leadSourceDetail: (ls)  => API.get("/leadsource/master/values/lead-source-detail", { params: ls ? { leadSource: ls } : {} }),
    leadChannel:      ()    => API.get("/leadsource/master/values/lead-channel"),
  },
};

const LEAD_SOURCE_OPTIONS = [
  "Website", "Referral", "Social Media", "Google Ads", "Google Organic",
  "Facebook Ads", "WhatsApp", "Phone Inquiry", "Cold Calling", "Cold Email",
  "Event or Trade Show", "Partner or Channel Partner", "Purchased List", "Other",
];
const LEAD_CHANNEL_OPTIONS = ["Paid", "Organic", "Offline", "Partner"];
const STATUS_OPTIONS       = ["Active", "Inactive"];

const TABS = [
  { key: "list",       label: "Lead Sources",  emoji: "📋", desc: "All lead source records" },
  { key: "utm",        label: "UTM Tracking",  emoji: "🔗", desc: "Digital attribution data" },
 // { key: "definition", label: "Field Guide",   emoji: "⚙️", desc: "CRM field reference" },
];

const CHANNEL_COLORS = {
  Paid:    { bg: "#EFF6FF", border: "#BFDBFE", color: "#1D4ED8", dot: "#1D4ED8" },
  Organic: { bg: "#F0FDF4", border: "#A7F3D0", color: "#059669", dot: "#059669" },
  Offline: { bg: "#FFF7ED", border: "#FED7AA", color: "#D97706", dot: "#D97706" },
  Partner: { bg: "#FAF5FF", border: "#DDD6FE", color: "#7C3AED", dot: "#7C3AED" },
};
const channelStyle = (ch) => CHANNEL_COLORS[ch] || { bg: "#F1F5F9", border: "#CBD5E1", color: "#475569", dot: "#475569" };

const avColors = ["#1D4ED8", "#0D9488", "#D97706", "#059669", "#DC2626", "#7C3AED"];
const avColor  = (s) => avColors[(s?.charCodeAt(0) || 0) % avColors.length];

const EMPTY_FORM = {
  leadSource: "", leadSourceDetail: "", leadChannel: "", campaignName: "",
  sourceVendor: "", utmSource: "", utmMedium: "", utmCampaign: "",
  utmTerm: "", utmContent: "", landingPage: "", sourceDate: "",
  sourceCost: "", sourceStatus: "Active", remarks: "",
};

/* ─── CSS ─────────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .ls-app {
    padding: 16px; margin: 0; width: 100%; max-width: 100%;
    font-family: 'DM Sans', sans-serif; color: #0F172A;
    background: #F0F4FA; min-height: 100vh;
  }

  /* ── Banner ── */
  .ls-banner {
    background: linear-gradient(135deg, #0A1628 0%, #0D3260 35%, #1A73E8 70%, #1557B0 100%);
    border-radius: 14px; padding: 22px 28px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: visible; margin-bottom: 16px;
    box-shadow: 0 10px 36px rgba(10,22,40,0.38);
    border: 1px solid rgba(255,255,255,0.06);
  }
  .ls-banner-deco { position:absolute; inset:0; border-radius:14px; overflow:hidden; pointer-events:none; z-index:0; }
  .ls-banner-deco::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; border-radius:50%; background:rgba(255,255,255,0.05); }
  .ls-banner-deco::after  { content:''; position:absolute; bottom:-40px; right:180px; width:140px; height:140px; border-radius:50%; background:rgba(26,115,232,0.15); }
  .banner-left  { display:flex; align-items:center; gap:18px; position:relative; z-index:1; }
  .banner-icon-wrap { width:52px; height:52px; background:rgba(255,255,255,0.12); border-radius:14px; display:flex; align-items:center; justify-content:center; border:1px solid rgba(255,255,255,0.18); color:#fff; font-size:26px; }
  .banner-title { font-size:22px; font-weight:800; color:#fff; letter-spacing:-0.4px; }
  .banner-sub   { font-size:13px; color:rgba(255,255,255,0.6); margin-top:3px; }
  .banner-right { display:flex; align-items:center; gap:10px; position:relative; z-index:2; }
  .banner-date  { background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.2); border-radius:10px; padding:8px 16px; font-size:12px; font-weight:600; color:rgba(255,255,255,0.9); }
  .btn-seed { background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.28); border-radius:9px; padding:8px 16px; font-size:12px; font-weight:700; color:#fff; cursor:pointer; transition:all 0.15s; font-family:'DM Sans',sans-serif; display:flex; align-items:center; gap:6px; }
  .btn-seed:hover { background:rgba(255,255,255,0.22); }

  /* ── KPI ── */
  .kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:16px; }
  .kpi { border-radius:12px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; position:relative; overflow:hidden; transition:transform 0.18s,box-shadow 0.18s; cursor:default; }
  .kpi:hover { transform:translateY(-2px); }
  .kpi.blue   { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 20px rgba(37,99,235,0.28); }
  .kpi.teal   { background:linear-gradient(135deg,#134E4A,#0D9488); box-shadow:0 4px 20px rgba(13,148,136,0.28); }
  .kpi.amber  { background:linear-gradient(135deg,#92400E,#D97706); box-shadow:0 4px 20px rgba(217,119,6,0.28); }
  .kpi.green  { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 20px rgba(5,150,105,0.28); }
  .kpi::after { content:''; position:absolute; right:-14px; bottom:-14px; width:64px; height:64px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-label  { font-size:9px; font-weight:700; color:rgba(255,255,255,0.65); text-transform:uppercase; letter-spacing:0.08em; margin-bottom:4px; }
  .kpi-value  { font-size:24px; font-weight:800; color:#fff; line-height:1; }
  .kpi-icon   { width:36px; height:36px; background:rgba(255,255,255,0.16); border-radius:10px; display:flex; align-items:center; justify-content:center; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.2); flex-shrink:0; }

  /* ── Layout ── */
  .ls-layout { display:flex; gap:0; background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 12px rgba(0,0,0,0.06); overflow:hidden; min-height:calc(100vh - 220px); }

  /* ── Sidebar ── */
  .ls-sidebar { width:210px; min-width:210px; background:#fff; border-right:1px solid #E8EDF5; display:flex; flex-direction:column; }
  .ls-sidebar-header { padding:18px 16px 10px; border-bottom:1px solid #F1F5F9; }
  .ls-sidebar-title  { font-size:14px; font-weight:800; color:#0F172A; display:flex; align-items:center; gap:8px; }
  .ls-sidebar-sub    { font-size:11px; color:#94A3B8; margin-top:3px; }
  .ls-sidebar-section { padding:10px 8px 4px; }
  .ls-sidebar-label  { font-size:9.5px; font-weight:800; color:#94A3B8; text-transform:uppercase; letter-spacing:0.1em; padding:0 8px; margin-bottom:4px; }
  .ls-sidebar-divider { height:1px; background:#F1F5F9; margin:8px 12px; }

  .tab-btn {
    width:100%; display:flex; align-items:center; gap:9px; padding:9px 12px; border-radius:9px;
    font-family:'DM Sans',sans-serif; font-size:12.5px; font-weight:600; color:#475569;
    background:none; border:none; cursor:pointer; transition:all 0.14s; text-align:left; margin-bottom:2px;
  }
  .tab-btn:hover { background:#EFF6FF; color:#1D4ED8; }
  .tab-btn.active { background:linear-gradient(135deg,#EFF6FF,#DBEAFE); color:#1D4ED8; }
  .tab-icon-wrap { width:26px; height:26px; border-radius:7px; display:flex; align-items:center; justify-content:center; background:#F8FAFC; flex-shrink:0; font-size:14px; transition:all 0.14s; }
  .tab-btn.active .tab-icon-wrap { background:#1A73E8; color:#fff; }
  .tab-btn:hover .tab-icon-wrap  { background:#DBEAFE; }
  .tab-badge { background:#DBEAFE; color:#1D4ED8; font-size:10px; font-weight:700; padding:2px 7px; border-radius:20px; line-height:1.4; margin-left:auto; flex-shrink:0; }
  .tab-btn.active .tab-badge { background:#1A73E8; color:#fff; }

  /* ── Content ── */
  .ls-content { flex:1; min-width:0; background:#FAFBFD; }

  /* ── Section header ── */
  .sec-hdr { display:flex; justify-content:space-between; align-items:center; padding:14px 20px; border-bottom:1px solid #F1F5F9; }
  .sec-title { font-size:14px; font-weight:700; color:#0F172A; display:flex; align-items:center; gap:8px; }
  .sec-title-icon { width:30px; height:30px; background:linear-gradient(135deg,#EFF6FF,#DBEAFE); border-radius:8px; display:flex; align-items:center; justify-content:center; color:#1D4ED8; }
  .sec-right { display:flex; align-items:center; gap:10px; }

  /* ── Search ── */
  .search-wrap { position:relative; }
  .search-wrap svg { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; }
  .search-input { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#F8FAFC; border:1.5px solid #E2E8F0; border-radius:9px; padding:7px 12px 7px 34px; outline:none; width:220px; transition:border 0.15s; }
  .search-input:focus { border-color:#1A73E8; background:#fff; box-shadow:0 0 0 3px rgba(26,115,232,0.08); }
  .search-input::placeholder { color:#94A3B8; }

  /* ── Buttons ── */
  .btn-primary { background:#1A73E8; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:8px 16px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; white-space:nowrap; }
  .btn-primary:hover { background:#1557B0; transform:translateY(-1px); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:7px 14px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }
  .btn-icon-sm { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:5px; border-radius:7px; transition:background 0.12s; }
  .btn-icon-sm:hover { background:#F1F5F9; }
  .btn-icon-sm.edit:hover { background:#EFF6FF; }
  .btn-icon-sm.del:hover  { background:#FEF2F2; }

  /* ── Mini KPI strip ── */
  .mini-kpi-strip { display:flex; gap:10px; padding:14px 20px; border-bottom:1px solid #F1F5F9; }
  .mini-kpi { border-radius:10px; padding:10px 16px; display:flex; align-items:center; gap:10px; flex:1; }
  .mini-kpi-icon { width:32px; height:32px; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:14px; font-weight:800; flex-shrink:0; }
  .mini-kpi-label { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; }
  .mini-kpi-value { font-size:22px; font-weight:800; color:#0F172A; }

  /* ── Table ── */
  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; }
  thead { background:#F8FAFC; }
  th { font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.07em; padding:10px 16px; text-align:left; border-bottom:1px solid #E8EDF5; white-space:nowrap; }
  td { font-size:13px; color:#1E293B; padding:11px 16px; border-bottom:1px solid #F1F5F9; vertical-align:middle; }
  tr:last-child td { border-bottom:none; }
  tr:hover td { background:#FAFBFF; }
  .mono { font-family:'DM Mono',monospace; font-size:11.5px; }
  .actions-cell { display:flex; gap:4px; align-items:center; }
  .num-cell { color:#CBD5E1; font-size:11px; }
  .name-cell { display:flex; align-items:center; gap:10px; }
  .name-av   { width:34px; height:34px; border-radius:9px; font-size:13px; font-weight:800; color:#fff; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .name-text { font-weight:700; font-size:13px; color:#0F172A; }
  .name-sub  { font-size:11px; color:#94A3B8; }

  /* ── Badges ── */
  .badge { display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:20px; white-space:nowrap; }
  .badge-green  { background:#ECFDF5; color:#059669; border:1px solid #A7F3D0; }
  .badge-red    { background:#FEF2F2; color:#DC2626; border:1px solid #FECACA; }
  .badge-blue   { background:#EFF6FF; color:#1D4ED8; border:1px solid #BFDBFE; }
  .badge-slate  { background:#F1F5F9; color:#475569; border:1px solid #CBD5E1; }
  .badge-dot    { width:5px; height:5px; border-radius:50%; }

  /* ── Modal ── */
  .modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.55); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(4px); padding:20px; }
  .modal-box { background:#fff; border-radius:18px; width:100%; box-shadow:0 24px 64px rgba(0,0,0,0.22); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; max-height:92vh; }
  .modal-box.sm { max-width:420px; }
  .modal-box.md { max-width:560px; }
  .modal-box.lg { max-width:720px; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-header { background:linear-gradient(135deg,#0A1628 0%,#0D3260 60%,#1A73E8 100%); padding:18px 22px; display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
  .modal-hdr-left  { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon  { width:38px; height:38px; background:rgba(255,255,255,0.14); border-radius:10px; display:flex; align-items:center; justify-content:center; color:#fff; border:1px solid rgba(255,255,255,0.2); font-size:18px; }
  .modal-hdr-title { font-size:14px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.55); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.6); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.12); color:#fff; }
  .modal-body   { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 22px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── Form ── */
  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:11px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.05em; }
  .form-label span { color:#EF4444; margin-left:3px; }
  .form-input, .form-select {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff;
    border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 12px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s;
  }
  .form-input:focus, .form-select:focus { border-color:#1A73E8; box-shadow:0 0 0 3px rgba(26,115,232,0.09); }
  .form-input::placeholder { color:#94A3B8; }
  .form-input.error, .form-select.error { border-color:#EF4444 !important; }
  .field-error { font-size:10px; color:#EF4444; font-weight:600; margin-top:2px; }
  select.form-select {
    appearance:none;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; cursor:pointer;
  }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-full   { margin-bottom:14px; }
  .sec-divider { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:14px; display:flex; align-items:center; gap:8px; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  textarea.form-input { resize:vertical; min-height:72px; }

  /* ── Delete dialog ── */
  .del-header { background:#FEF2F2; padding:24px; text-align:center; }
  .del-icon-wrap { width:52px; height:52px; border-radius:50%; background:#FEE2E2; display:flex; align-items:center; justify-content:center; margin:0 auto 12px; color:#DC2626; }
  .del-title { font-size:15px; font-weight:700; color:#1E293B; margin-bottom:4px; }
  .del-desc  { font-size:13px; color:#64748B; line-height:1.5; }
  .del-footer { padding:14px 20px; display:flex; gap:12px; border-top:1px solid #FEE2E2; }
  .btn-cancel { flex:1; background:#fff; color:#64748B; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:9px; border-radius:9px; border:1.5px solid #E2E8F0; cursor:pointer; transition:all 0.15s; }
  .btn-cancel:hover { background:#F8FAFC; }
  .btn-danger { flex:1; background:linear-gradient(135deg,#DC2626,#EF4444); color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px; border-radius:9px; border:none; cursor:pointer; }
  .btn-danger:hover { background:linear-gradient(135deg,#B91C1C,#DC2626); }
  .btn-spinner { width:13px; height:13px; border:2px solid rgba(255,255,255,0.35); border-top-color:#fff; border-radius:50%; animation:spin 0.6s linear infinite; flex-shrink:0; }

  /* ── Empty / Loading ── */
  .empty-state { text-align:center; padding:52px 20px; }
  .empty-icon-wrap { width:60px; height:60px; border-radius:14px; background:#F1F5F9; display:flex; align-items:center; justify-content:center; margin:0 auto 14px; color:#CBD5E1; font-size:28px; }
  .empty-title { font-size:14px; font-weight:600; color:#94A3B8; margin-bottom:4px; }
  .loading-state { display:flex; align-items:center; justify-content:center; gap:8px; padding:48px 20px; color:#94A3B8; font-size:13px; }
  @keyframes spin { to { transform:rotate(360deg); } }

  /* ── Toast ── */
  .toast { position:fixed; bottom:24px; right:24px; z-index:2000; padding:12px 20px; border-radius:12px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.18); animation:toastIn 0.2s ease; display:flex; align-items:center; gap:8px; }
  .toast.success { background:#059669; color:#fff; }
  .toast.error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }

  /* ── Definition Panel ── */
  .def-panel { padding:24px; max-width:760px; }
  .def-info-box { background:linear-gradient(135deg,#EFF6FF,#DBEAFE); border:1px solid #BFDBFE; border-radius:12px; padding:14px 18px; margin-bottom:22px; display:flex; gap:12px; align-items:flex-start; }
  .def-info-icon { font-size:20px; flex-shrink:0; margin-top:1px; }
  .def-info-text { font-size:12.5px; color:#1D4ED8; line-height:1.6; }
  .def-info-text strong { font-weight:700; }
  .def-section { margin-bottom:28px; }
  .def-section-title { font-size:11px; font-weight:800; color:#64748B; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:14px; display:flex; align-items:center; gap:8px; }
  .def-section-title::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .def-field-row { display:flex; align-items:center; gap:12px; padding:12px 14px; border-radius:10px; background:#fff; border:1.5px solid #E2E8F0; margin-bottom:8px; }
  .def-field-emoji { width:34px; height:34px; border-radius:9px; background:#F1F5F9; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; }
  .def-field-name { font-size:13px; font-weight:700; color:#0F172A; }
  .def-field-desc { font-size:11px; color:#94A3B8; margin-top:2px; }
  .def-field-type { font-family:'DM Mono',monospace; font-size:10px; background:#F1F5F9; color:#64748B; border:1px solid #E2E8F0; padding:2px 8px; border-radius:5px; margin-left:auto; white-space:nowrap; flex-shrink:0; }
  .def-field-example { font-size:11px; color:#64748B; font-style:italic; margin-top:1px; }
  .source-tag { display:inline-flex; align-items:center; gap:5px; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:5px 12px; font-size:12px; font-weight:600; color:#1D4ED8; margin:4px; }
  .channel-tag { display:inline-flex; align-items:center; gap:5px; border-radius:8px; padding:5px 12px; font-size:12px; font-weight:600; margin:4px; }

  /* ── UTM tab ── */
  .utm-card { background:#fff; border:1.5px solid #E2E8F0; border-radius:12px; padding:16px; margin-bottom:12px; }
  .utm-card:hover { border-color:#BFDBFE; }
  .utm-card-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
  .utm-card-source { font-size:14px; font-weight:700; color:#0F172A; display:flex; align-items:center; gap:8px; }
  .utm-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
  .utm-field { background:#F8FAFC; border:1px solid #F1F5F9; border-radius:8px; padding:8px 12px; }
  .utm-field-label { font-size:9px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:2px; }
  .utm-field-value { font-family:'DM Mono',monospace; font-size:12px; color:#1E293B; font-weight:500; }
  .utm-field-value.empty { color:#CBD5E1; font-style:italic; font-family:'DM Sans',sans-serif; }
`;

/* ─── SVG Icons ───────────────────────────────────────────────────── */
const IcSearch = <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const IcPlus   = <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IcX      = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IcWarn   = <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;

/* ─── Shared UI components ────────────────────────────────────────── */
function KpiCard({ label, value, color, icon }) {
  return (
    <div className={`kpi ${color}`}>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value ?? "—"}</div>
      </div>
      <div className="kpi-icon">{icon}</div>
    </div>
  );
}

function FG({ label, req, children, error }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span>*</span>}</label>
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
function FI({ name, value, onChange, placeholder, error, type }) {
  return <input className={`form-input${error ? " error" : ""}`} type={type || "text"} name={name} value={value || ""} onChange={onChange} placeholder={placeholder || ""}/>;
}
function FSelect({ value, onChange, options, placeholder, error }) {
  return (
    <select className={`form-select${error ? " error" : ""}`} value={value || ""} onChange={onChange}>
      <option value="">{placeholder || "Select…"}</option>
      {(options || []).map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
    </select>
  );
}

function Modal({ open, size = "md", onClose, iconEmoji, title, subtitle, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${size}`}>
        <div className="modal-header">
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">{iconEmoji}</div>
            <div>
              <div className="modal-hdr-title">{title}</div>
              {subtitle && <div className="modal-hdr-sub">{subtitle}</div>}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{IcX}</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

function DeleteDialog({ open, onClose, onConfirm, itemName }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box sm">
        <div className="del-header">
          <div className="del-icon-wrap">{IcWarn}</div>
          <div className="del-title">Delete Record?</div>
          <div className="del-desc"><strong>"{itemName}"</strong> will be permanently removed.</div>
        </div>
        <div className="del-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

function Toast({ msg, type, onHide }) {
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(onHide, 3200);
    return () => clearTimeout(t);
  }, [msg, onHide]);
  if (!msg) return null;
  return <div className={`toast ${type}`}>✓ {msg}</div>;
}

/* ═══════════════════════════════════════════════════════════════════
   LEAD SOURCE LIST TAB
═══════════════════════════════════════════════════════════════════ */
function LeadSourceListTab({ showToast }) {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [search, setSearch]     = useState("");
  const [filterChannel, setFilterChannel] = useState("ALL");
  const [filterStatus, setFilterStatus]   = useState("ALL");
  const [open, setOpen]         = useState(false);
  const [editing, setEditing]   = useState(null);
  const [submitting, setSub]    = useState(false);
  const [errors, setErrors]     = useState({});
  const [delTarget, setDelTarget] = useState(null);
  const [form, setForm]         = useState({ ...EMPTY_FORM });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await leadSourceApi.getAll();
      setRows(r.data || []);
    } catch { setRows([]); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const validate = () => {
    const e = {};
    if (!form.leadSource?.trim()) e.leadSource = "Lead Source is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    setSub(true);
    try {
      if (editing) {
        await leadSourceApi.update(editing.id, form);
        showToast("Lead source updated successfully.", "success");
      } else {
        await leadSourceApi.create(form);
        showToast("Lead source added successfully.", "success");
      }
      load(); setOpen(false); setEditing(null); setForm({ ...EMPTY_FORM }); setErrors({});
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Failed to save.";
      showToast(msg, "error");
    } finally { setSub(false); }
  };

  const del = async () => {
    if (!delTarget) return;
    try {
      await leadSourceApi.delete(delTarget.id);
      showToast("Lead source deleted.", "success");
      load(); setDelTarget(null);
    } catch { showToast("Failed to delete.", "error"); }
  };

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !q || r.leadSource?.toLowerCase().includes(q) || r.leadSourceDetail?.toLowerCase().includes(q) || r.campaignName?.toLowerCase().includes(q);
    const matchChannel = filterChannel === "ALL" || r.leadChannel === filterChannel;
    const matchStatus  = filterStatus  === "ALL" || r.sourceStatus === filterStatus;
    return matchSearch && matchChannel && matchStatus;
  });

  const activeCount   = rows.filter(r => r.sourceStatus === "Active").length;
  const paidCount     = rows.filter(r => r.leadChannel === "Paid").length;
  const organicCount  = rows.filter(r => r.leadChannel === "Organic").length;

  return (
    <div>
      {/* Mini KPI strip */}
      <div className="mini-kpi-strip">
        <div className="mini-kpi" style={{ background:"#EFF6FF", border:"1px solid #BFDBFE" }}>
          <div className="mini-kpi-icon" style={{ background:"#1A73E8" }}>📋</div>
          <div>
            <div className="mini-kpi-label" style={{ color:"#1D4ED8" }}>Total Sources</div>
            <div className="mini-kpi-value">{rows.length}</div>
          </div>
        </div>
        <div className="mini-kpi" style={{ background:"#ECFDF5", border:"1px solid #A7F3D0" }}>
          <div className="mini-kpi-icon" style={{ background:"#059669" }}>✓</div>
          <div>
            <div className="mini-kpi-label" style={{ color:"#059669" }}>Active</div>
            <div className="mini-kpi-value">{activeCount}</div>
          </div>
        </div>
        <div className="mini-kpi" style={{ background:"#EFF6FF", border:"1px solid #BFDBFE" }}>
          <div className="mini-kpi-icon" style={{ background:"#2563EB" }}>💰</div>
          <div>
            <div className="mini-kpi-label" style={{ color:"#1D4ED8" }}>Paid</div>
            <div className="mini-kpi-value">{paidCount}</div>
          </div>
        </div>
        <div className="mini-kpi" style={{ background:"#F0FDF4", border:"1px solid #A7F3D0" }}>
          <div className="mini-kpi-icon" style={{ background:"#059669" }}>🌱</div>
          <div>
            <div className="mini-kpi-label" style={{ color:"#059669" }}>Organic</div>
            <div className="mini-kpi-value">{organicCount}</div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="sec-hdr">
        <div className="sec-title">
          <div className="sec-title-icon" style={{ fontSize:16 }}>📋</div>
          Lead Source Records
          <span className="tab-badge" style={{ marginLeft:6 }}>{filtered.length}</span>
        </div>
        <div className="sec-right">
          <div className="search-wrap">
            {IcSearch}
            <input className="search-input" placeholder="Search sources…" value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          <select className="btn-outline" style={{ padding:"7px 12px", fontSize:12 }}
            value={filterChannel} onChange={e => setFilterChannel(e.target.value)}>
            <option value="ALL">All Channels</option>
            {LEAD_CHANNEL_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="btn-outline" style={{ padding:"7px 12px", fontSize:12 }}
            value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="ALL">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button className="btn-primary" onClick={() => { setEditing(null); setForm({ ...EMPTY_FORM }); setErrors({}); setOpen(true); }}>
            {IcPlus} Add Source
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-state"><CircularProgress size={18} sx={{ color:"#94A3B8" }}/> Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon-wrap">📋</div>
          <div className="empty-title">No lead sources found</div>
          <p style={{ fontSize:12, color:"#CBD5E1", marginTop:4 }}>
            {rows.length === 0 ? "Use 'Seed Defaults' to add standard sources." : "Try adjusting your filters."}
          </p>
        </div>
      ) : (
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Lead Source</th>
                <th>Detail</th>
                <th>Channel</th>
                <th>Campaign</th>
                <th>Vendor</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => {
                const cs = channelStyle(row.leadChannel);
                return (
                  <tr key={row.id}>
                    <td className="num-cell">{i + 1}</td>
                    <td>
                      <div className="name-cell">
                        <div className="name-av" style={{ background: avColor(row.leadSource) }}>
                          {row.leadSource?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div className="name-text">{row.leadSource}</div>
                          {row.sourceDate && <div className="name-sub">{row.sourceDate}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ color: row.leadSourceDetail ? "#1E293B" : "#CBD5E1" }}>
                      {row.leadSourceDetail || "—"}
                    </td>
                    <td>
                      {row.leadChannel ? (
                        <span className="badge" style={{ background: cs.bg, color: cs.color, border:`1px solid ${cs.border}` }}>
                          <span className="badge-dot" style={{ background: cs.dot }}/>
                          {row.leadChannel}
                        </span>
                      ) : <span style={{ color:"#CBD5E1" }}>—</span>}
                    </td>
                    <td style={{ color: row.campaignName ? "#1E293B" : "#CBD5E1", fontSize:12 }}>
                      {row.campaignName || "—"}
                    </td>
                    <td className="mono" style={{ color: row.sourceVendor ? "#1E293B" : "#CBD5E1" }}>
                      {row.sourceVendor || "—"}
                    </td>
                    <td>
                      <span className={`badge badge-${row.sourceStatus === "Active" ? "green" : "red"}`}>
                        <span className="badge-dot" style={{ background: row.sourceStatus === "Active" ? "#059669" : "#DC2626" }}/>
                        {row.sourceStatus}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon-sm edit" title="Edit"
                          onClick={() => { setEditing(row); setForm({ ...EMPTY_FORM, ...row, sourceDate: row.sourceDate || "", sourceCost: row.sourceCost ?? "" }); setErrors({}); setOpen(true); }}>
                          <EditIcon sx={{ fontSize:16, color:"#1A73E8" }}/>
                        </button>
                        <button className="btn-icon-sm del" title="Delete" onClick={() => setDelTarget(row)}>
                          <DeleteIcon sx={{ fontSize:16, color:"#DC2626" }}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={open} size="lg" onClose={() => setOpen(false)}
        iconEmoji="📋"
        title={editing ? "Edit Lead Source" : "Add Lead Source"}
        subtitle={editing ? "Update lead source details" : "Create a new lead source record"}
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={submitting}>
              {submitting && <span className="btn-spinner"/>}
              {editing ? "Save Changes" : "Add Lead Source"}
            </button>
          </>
        }
      >
        {/* Core */}
        <div className="sec-divider">Core Details</div>
        <div className="form-grid-2">
          <FG label="Lead Source" req error={errors.leadSource}>
            <FSelect value={form.leadSource} onChange={f("leadSource")}
              options={LEAD_SOURCE_OPTIONS} placeholder="Select lead source…" error={errors.leadSource}/>
          </FG>
          <FG label="Lead Channel">
            <FSelect value={form.leadChannel} onChange={f("leadChannel")}
              options={LEAD_CHANNEL_OPTIONS} placeholder="Select channel…"/>
          </FG>
        </div>
        <div className="form-grid-2">
          <FG label="Lead Source Detail">
            <FI name="leadSourceDetail" value={form.leadSourceDetail} onChange={f("leadSourceDetail")} placeholder="e.g. Facebook Ad, Google Organic"/>
          </FG>
          <FG label="Source Status">
            <FSelect value={form.sourceStatus} onChange={f("sourceStatus")}
              options={STATUS_OPTIONS} placeholder="Select status…"/>
          </FG>
        </div>

        {/* Campaign & Vendor */}
        <div className="sec-divider">Campaign & Vendor</div>
        <div className="form-grid-2">
          <FG label="Campaign Name">
            <FI name="campaignName" value={form.campaignName} onChange={f("campaignName")} placeholder="e.g. Monsoon CRM Offer"/>
          </FG>
          <FG label="Source / Vendor">
            <FI name="sourceVendor" value={form.sourceVendor} onChange={f("sourceVendor")} placeholder="e.g. Meta, Google, Justdial"/>
          </FG>
        </div>
        <div className="form-grid-2">
          <FG label="Landing Page">
            <FI name="landingPage" value={form.landingPage} onChange={f("landingPage")} placeholder="/free-demo"/>
          </FG>
          <FG label="Source Date">
            <FI type="date" name="sourceDate" value={form.sourceDate} onChange={f("sourceDate")}/>
          </FG>
        </div>
        <div className="form-full">
          <FG label="Source Cost (₹)">
            <FI type="number" name="sourceCost" value={form.sourceCost} onChange={f("sourceCost")} placeholder="0.00"/>
          </FG>
        </div>

        {/* UTM */}
        <div className="sec-divider">UTM / Digital Attribution</div>
        <div className="form-grid-3">
          <FG label="UTM Source">
            <FI name="utmSource" value={form.utmSource} onChange={f("utmSource")} placeholder="facebook"/>
          </FG>
          <FG label="UTM Medium">
            <FI name="utmMedium" value={form.utmMedium} onChange={f("utmMedium")} placeholder="cpc"/>
          </FG>
          <FG label="UTM Campaign">
            <FI name="utmCampaign" value={form.utmCampaign} onChange={f("utmCampaign")} placeholder="lead-gen-june"/>
          </FG>
        </div>
        <div className="form-grid-2">
          <FG label="UTM Term">
            <FI name="utmTerm" value={form.utmTerm} onChange={f("utmTerm")} placeholder="crm software"/>
          </FG>
          <FG label="UTM Content">
            <FI name="utmContent" value={form.utmContent} onChange={f("utmContent")} placeholder="banner-1"/>
          </FG>
        </div>

        {/* Remarks */}
        <div className="sec-divider">Notes</div>
        <div className="form-full">
          <FG label="Remarks">
            <textarea className="form-input" name="remarks" value={form.remarks || ""} onChange={f("remarks")} placeholder="Optional notes about this lead source…"/>
          </FG>
        </div>
      </Modal>

      <DeleteDialog open={!!delTarget} onClose={() => setDelTarget(null)} onConfirm={del}
        itemName={delTarget?.leadSource}/>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   UTM TRACKING TAB — shows all records that have UTM data
═══════════════════════════════════════════════════════════════════ */
function UtmTrackingTab() {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch]   = useState("");

  useEffect(() => {
    setLoading(true);
    leadSourceApi.getAll()
      .then(r => setRows(r.data || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  const withUtm = rows.filter(r =>
    r.utmSource || r.utmMedium || r.utmCampaign || r.utmTerm || r.utmContent
  );
  const filtered = withUtm.filter(r => {
    const q = search.toLowerCase();
    return !q || r.leadSource?.toLowerCase().includes(q) || r.utmSource?.toLowerCase().includes(q) || r.utmCampaign?.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="mini-kpi-strip">
        <div className="mini-kpi" style={{ background:"#EFF6FF", border:"1px solid #BFDBFE" }}>
          <div className="mini-kpi-icon" style={{ background:"#1A73E8" }}>🔗</div>
          <div>
            <div className="mini-kpi-label" style={{ color:"#1D4ED8" }}>With UTM Data</div>
            <div className="mini-kpi-value">{withUtm.length}</div>
          </div>
        </div>
        <div className="mini-kpi" style={{ background:"#F0FDF4", border:"1px solid #A7F3D0" }}>
          <div className="mini-kpi-icon" style={{ background:"#059669" }}>📊</div>
          <div>
            <div className="mini-kpi-label" style={{ color:"#059669" }}>Total Sources</div>
            <div className="mini-kpi-value">{rows.length}</div>
          </div>
        </div>
        <div className="mini-kpi" style={{ background:"#FFF7ED", border:"1px solid #FED7AA" }}>
          <div className="mini-kpi-icon" style={{ background:"#D97706" }}>⚠️</div>
          <div>
            <div className="mini-kpi-label" style={{ color:"#D97706" }}>Without UTM</div>
            <div className="mini-kpi-value">{rows.length - withUtm.length}</div>
          </div>
        </div>
      </div>

      <div className="sec-hdr">
        <div className="sec-title">
          <div className="sec-title-icon" style={{ fontSize:16 }}>🔗</div>
          UTM Attribution Data
          <span className="tab-badge" style={{ marginLeft:6 }}>{filtered.length}</span>
        </div>
        <div className="sec-right">
          <div className="search-wrap">
            {IcSearch}
            <input className="search-input" placeholder="Search by source or UTM…" value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-state"><CircularProgress size={18} sx={{ color:"#94A3B8" }}/> Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon-wrap">🔗</div>
          <div className="empty-title">{withUtm.length === 0 ? "No UTM data recorded yet" : "No results found"}</div>
          <p style={{ fontSize:12, color:"#CBD5E1", marginTop:4 }}>Add UTM fields when creating or editing a lead source.</p>
        </div>
      ) : (
        <div style={{ padding:"16px 20px" }}>
          {filtered.map(row => {
            const cs = channelStyle(row.leadChannel);
            return (
              <div key={row.id} className="utm-card">
                <div className="utm-card-header">
                  <div className="utm-card-source">
                    <div className="name-av" style={{ background: avColor(row.leadSource), width:30, height:30, fontSize:12, borderRadius:8 }}>
                      {row.leadSource?.[0]?.toUpperCase()}
                    </div>
                    {row.leadSource}
                    {row.leadSourceDetail && (
                      <span style={{ fontSize:11, color:"#94A3B8", fontWeight:500 }}>· {row.leadSourceDetail}</span>
                    )}
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    {row.leadChannel && (
                      <span className="badge" style={{ background: cs.bg, color: cs.color, border:`1px solid ${cs.border}` }}>
                        {row.leadChannel}
                      </span>
                    )}
                    <span className={`badge badge-${row.sourceStatus === "Active" ? "green" : "red"}`}>
                      {row.sourceStatus}
                    </span>
                  </div>
                </div>
                <div className="utm-grid">
                  {[
                    { label:"utm_source",   value: row.utmSource },
                    { label:"utm_medium",   value: row.utmMedium },
                    { label:"utm_campaign", value: row.utmCampaign },
                    { label:"utm_term",     value: row.utmTerm },
                    { label:"utm_content",  value: row.utmContent },
                    { label:"landing_page", value: row.landingPage },
                  ].map(({ label, value }) => (
                    <div key={label} className="utm-field">
                      <div className="utm-field-label">{label}</div>
                      <div className={`utm-field-value${!value ? " empty" : ""}`}>{value || "not set"}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   FIELD GUIDE TAB — reference for the MD spec
═══════════════════════════════════════════════════════════════════ */
const FIELD_GUIDE = [
  { emoji:"📌", name:"Lead Source",        type:"Dropdown",  example:"Website",           desc:"Main source category — the top-level channel where the lead came from." },
  { emoji:"🔍", name:"Lead Source Detail",  type:"Text",      example:"Facebook Ad",       desc:"Specific source within the main category for deeper attribution." },
  { emoji:"📡", name:"Lead Channel",        type:"Dropdown",  example:"Paid",              desc:"Higher-level reporting bucket: Paid, Organic, Offline, or Partner." },
  { emoji:"📣", name:"Campaign Name",       type:"Text",      example:"Monsoon CRM Offer", desc:"Campaign-level label for marketing spend tracking." },
  { emoji:"🏢", name:"Source / Vendor",     type:"Text",      example:"Meta, Google",      desc:"Platform or vendor name for multi-platform tracking." },
  { emoji:"🔗", name:"UTM Source",          type:"Text",      example:"facebook",          desc:"Digital source tag passed via URL parameter." },
  { emoji:"📶", name:"UTM Medium",          type:"Text",      example:"cpc",               desc:"Traffic medium, e.g. cpc, email, organic." },
  { emoji:"🎯", name:"UTM Campaign",        type:"Text",      example:"lead-gen-june",     desc:"Campaign identifier for attribution reporting." },
  { emoji:"🔑", name:"UTM Term",            type:"Text",      example:"crm software",      desc:"Keyword that triggered the ad (paid search)." },
  { emoji:"🖼️", name:"UTM Content",         type:"Text",      example:"banner-1",          desc:"Ad creative identifier for A/B testing." },
  { emoji:"🌐", name:"Landing Page",        type:"URL",       example:"/free-demo",        desc:"First page the lead visited after clicking the source." },
  { emoji:"📅", name:"Source Date",         type:"Date",      example:"2026-06-15",        desc:"Date when the lead source was captured or set up." },
  { emoji:"💰", name:"Source Cost",         type:"Currency",  example:"₹500",              desc:"Optional spend amount for ROI calculations." },
  { emoji:"🔘", name:"Source Status",       type:"Dropdown",  example:"Active",            desc:"Active/Inactive flag to manage your source list." },
];

/* ═══════════════════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════════════════ */
export default function LeadSourceMaster() {
  const [tab, setTab]     = useState(0);
  const [rows, setRows]   = useState([]);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "success" });

  const hideToast = useCallback(() => setToast({ msg: "", type: "success" }), []);
  const showToast = useCallback((msg, type = "success") => setToast({ msg, type }), []);

  // Load counts for KPI cards
  useEffect(() => {
    leadSourceApi.getAll().then(r => setRows(r.data || [])).catch(() => {});
  }, [tab]);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const r = await leadSourceApi.seedDefaults();
      const count = r.data?.createdCount ?? 0;
      showToast(`${count} default lead sources seeded successfully.`, "success");
      leadSourceApi.getAll().then(r2 => setRows(r2.data || []));
    } catch (err) {
      showToast(err?.response?.data?.message || "Seed failed.", "error");
    } finally { setSeeding(false); }
  };

  const activeCount  = rows.filter(r => r.sourceStatus === "Active").length;
  const paidCount    = rows.filter(r => r.leadChannel === "Paid").length;
  const organicCount = rows.filter(r => r.leadChannel === "Organic").length;

  return (
    <>
      <style>{CSS}</style>
      <div className="ls-app">

        {/* ── Banner ── */}
        <div className="ls-banner">
          <div className="ls-banner-deco"/>
          <div className="banner-left">
            <div className="banner-icon-wrap">📊</div>
            <div>
              <div className="banner-title">Lead Sources Master</div>
              <div className="banner-sub">SURE CRM · Track where your leads come from</div>
            </div>
          </div>
          <div className="banner-right">
            <button className="btn-seed" onClick={handleSeedDefaults} disabled={seeding}>
              {seeding ? <span className="btn-spinner"/> : "🌱"} Seed Defaults
            </button>
            <div className="banner-date">
              {new Date().toLocaleDateString("en-IN", { weekday:"short", day:"2-digit", month:"short", year:"numeric" })}
            </div>
          </div>
        </div>

        {/* ── KPI Grid ── */}
        <div className="kpi-grid">
          <KpiCard label="Total Sources" value={rows.length} color="blue"    icon={<span style={{ fontSize:18 }}>📋</span>}/>
          <KpiCard label="Active"        value={activeCount}  color="green"   icon={<span style={{ fontSize:18 }}>✅</span>}/>
          <KpiCard label="Paid Channel"  value={paidCount}    color="blue"    icon={<span style={{ fontSize:18 }}>💰</span>}/>
          <KpiCard label="Organic"       value={organicCount} color="teal"    icon={<span style={{ fontSize:18 }}>🌱</span>}/>
        </div>

        {/* ── Main Layout ── */}
        <div className="ls-layout">

          {/* ── Left Sidebar ── */}
          <div className="ls-sidebar">
            <div className="ls-sidebar-header">
              <div className="ls-sidebar-title"><span style={{ fontSize:20 }}>📊</span> Lead Source</div>
              <div className="ls-sidebar-sub">Source management</div>
            </div>

            <div className="ls-sidebar-section">
              <div className="ls-sidebar-label">Views</div>
              {TABS.map((t, i) => (
                <button key={t.key} className={`tab-btn ${tab === i ? "active" : ""}`} onClick={() => setTab(i)}>
                  <span className="tab-icon-wrap">{t.emoji}</span>
                  {t.label}
                  {i === 0 && rows.length > 0 && (
                    <span className="tab-badge">{rows.length}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="ls-sidebar-divider"/>

            {/* Channel summary */}
            <div style={{ padding:"12px 16px" }}>
              <div style={{ fontSize:10, fontWeight:700, color:"#94A3B8", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:10 }}>Channel Breakdown</div>
              {LEAD_CHANNEL_OPTIONS.map(ch => {
                const cs = channelStyle(ch);
                const count = rows.filter(r => r.leadChannel === ch).length;
                return (
                  <div key={ch} style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
                    <span style={{ width:8, height:8, borderRadius:"50%", background: cs.dot, flexShrink:0 }}/>
                    <span style={{ fontSize:11, color:"#64748B", fontWeight:600, flex:1 }}>{ch}</span>
                    <span style={{ fontSize:11, color:"#94A3B8", fontWeight:700 }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Content Area ── */}
          <div className="ls-content">
            {tab === 0 && <LeadSourceListTab showToast={showToast}/>}
            {tab === 1 && <UtmTrackingTab/>}
            {tab === 2 && <FieldGuideTab/>}
          </div>
        </div>
      </div>

      <Toast msg={toast.msg} type={toast.type} onHide={hideToast}/>
    </>
  );
}