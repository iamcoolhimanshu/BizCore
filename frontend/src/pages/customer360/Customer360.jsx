import React, { useState, useEffect, useRef } from "react";
import API from "../../api/api";

/* ═══════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════ */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

  .c360-root * { box-sizing: border-box; margin: 0; padding: 0; }

  .c360-root {
    --font: 'Plus Jakarta Sans', 'Google Sans', 'Segoe UI', sans-serif;

    /* Brand palette */
    --navy:        #0A1628;
    --navy-mid:    #0F2144;
    --navy-light:  #162D5A;
    --blue:        #2563EB;
    --blue-glow:   #3B82F6;
    --blue-pale:   #EFF6FF;
    --blue-pale2:  #DBEAFE;

    /* Surface */
    --bg:          #F1F5F9;
    --surface:     #FFFFFF;
    --surface2:    #F8FAFF;
    --border:      #E2E8F0;
    --border2:     #CBD5E1;

    /* Text */
    --text-1:      #0F172A;
    --text-2:      #334155;
    --text-3:      #64748B;
    --text-4:      #94A3B8;

    /* Tier colors */
    --gold-bg:     #FFFBEB; --gold-text: #92400E; --gold-dot: #F59E0B;
    --silver-bg:   #F1F5F9; --silver-text: #475569; --silver-dot: #94A3B8;
    --platinum-bg: #F5F3FF; --platinum-text: #5B21B6; --platinum-dot: #8B5CF6;
    --bronze-bg:   #FFF7ED; --bronze-text: #9A3412; --bronze-dot: #EA580C;

    /* Status */
    --green-bg: #DCFCE7; --green-text: #166534; --green-dot: #22C55E;
    --red-bg:   #FEF2F2; --red-text:   #991B1B; --red-dot: #EF4444;
    --amber-bg: #FFFBEB; --amber-text: #92400E; --amber-dot: #F59E0B;
    --indigo-bg:#EEF2FF; --indigo-text:#3730A3; --indigo-dot: #6366F1;

    font-family: var(--font);
    background: var(--bg);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    -webkit-font-smoothing: antialiased;
  }

  /* ── Header ── */
  .c360-header {
    background: linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 60%, var(--navy-light) 100%);
    padding: 0 28px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,0.07);
    flex-shrink: 0;
    position: relative;
    overflow: hidden;
  }
  .c360-header::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse 60% 80% at 80% 50%, rgba(37,99,235,0.18) 0%, transparent 70%);
    pointer-events: none;
  }
  .c360-header-left {
    display: flex;
    align-items: center;
    gap: 14px;
    position: relative;
  }
  .c360-header-icon {
    width: 40px; height: 40px;
    border-radius: 11px;
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.16);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .c360-header-icon svg { color: #fff; }
  .c360-header-title {
    font-size: 17px; font-weight: 700;
    color: #fff; letter-spacing: -0.3px; line-height: 1.2;
  }
  .c360-header-sub {
    font-size: 12px; color: rgba(255,255,255,0.5);
    font-weight: 400; margin-top: 1px;
  }
  .c360-header-right {
    display: flex; align-items: center; gap: 8px;
    position: relative;
  }
  .c360-stat-pill {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 10px;
    padding: 6px 14px;
  }
  .c360-stat-pill-num {
    font-size: 17px; font-weight: 700; color: #fff;
  }
  .c360-stat-pill-label {
    font-size: 11px; color: rgba(255,255,255,0.5);
    font-weight: 500;
  }
  .c360-stat-divider {
    width: 1px; height: 28px;
    background: rgba(255,255,255,0.15);
  }

  /* ── Body ── */
  .c360-body {
    display: flex;
    gap: 20px;
    padding: 20px 24px;
    flex: 1;
    min-height: 0;
    max-width: 1440px;
    width: 100%;
    align-self: center;
  }

  /* ── Left Panel ── */
  .c360-left {
    width: 268px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 0;
    background: var(--surface);
    border-radius: 16px;
    border: 1px solid var(--border);
    overflow: hidden;
    align-self: flex-start;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  }
  .c360-list-head {
    padding: 16px 16px 12px;
    border-bottom: 1px solid var(--border);
  }
  .c360-list-title {
    font-size: 12px; font-weight: 700;
    color: var(--text-3);
    text-transform: uppercase;
    letter-spacing: 0.7px;
    margin-bottom: 10px;
  }
  .c360-search {
    position: relative;
  }
  .c360-search-icon {
    position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
    color: var(--text-4); pointer-events: none;
  }
  .c360-search input {
    width: 100%;
    height: 34px;
    padding: 0 12px 0 32px;
    font-family: var(--font);
    font-size: 13px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 9px;
    color: var(--text-1);
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .c360-search input::placeholder { color: var(--text-4); }
  .c360-search input:focus {
    border-color: var(--blue);
    box-shadow: 0 0 0 3px rgba(37,99,235,0.1);
  }
  .c360-list-body {
    overflow-y: auto;
    max-height: calc(100vh - 220px);
    padding: 8px;
  }
  .c360-list-body::-webkit-scrollbar { width: 4px; }
  .c360-list-body::-webkit-scrollbar-track { background: transparent; }
  .c360-list-body::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }

  .c360-customer-item {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 10px;
    border-radius: 10px;
    cursor: pointer;
    border: 1px solid transparent;
    transition: all 0.13s ease;
    margin-bottom: 2px;
  }
  .c360-customer-item:hover { background: var(--surface2); }
  .c360-customer-item.active {
    background: var(--blue-pale);
    border-color: rgba(37,99,235,0.2);
  }
  .c360-avatar {
    width: 34px; height: 34px;
    border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 800;
    color: #fff;
    flex-shrink: 0;
    text-transform: uppercase;
  }
  .c360-item-name {
    font-size: 13px; font-weight: 600;
    color: var(--text-1);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .c360-customer-item.active .c360-item-name { color: var(--blue); }
  .c360-item-email {
    font-size: 11px; color: var(--text-4);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    margin-top: 1px;
  }
  .c360-tier-badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 2px 7px;
    border-radius: 5px;
    font-size: 10px; font-weight: 700;
    margin-top: 3px;
    width: fit-content;
  }
  .c360-tier-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  /* ── Right Panel ── */
  .c360-right {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  /* ── Profile Card ── */
  .c360-profile-card {
    background: var(--surface);
    border-radius: 16px;
    border: 1px solid var(--border);
    box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    overflow: hidden;
  }
  .c360-profile-accent {
    height: 4px;
    background: linear-gradient(90deg, var(--blue) 0%, #60A5FA 50%, #A78BFA 100%);
  }
  .c360-profile-body {
    padding: 20px 24px;
  }
  .c360-profile-row {
    display: flex; align-items: flex-start; gap: 16px;
  }
  .c360-profile-avatar {
    width: 56px; height: 56px;
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; font-weight: 800; color: #fff;
    flex-shrink: 0;
    background: linear-gradient(135deg, var(--blue) 0%, #60A5FA 100%);
    text-transform: uppercase;
    box-shadow: 0 4px 12px rgba(37,99,235,0.3);
  }
  .c360-profile-info { flex: 1; min-width: 0; }
  .c360-profile-name-row {
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px;
  }
  .c360-profile-name {
    font-size: 20px; font-weight: 800;
    color: var(--text-1); letter-spacing: -0.4px;
  }
  .c360-profile-contact {
    font-size: 13px; color: var(--text-3);
    margin-bottom: 10px;
    display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  }
  .c360-profile-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--border2); }
  .c360-chips {
    display: flex; gap: 6px; flex-wrap: wrap; align-items: center;
  }
  .c360-chip {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px;
    border-radius: 7px;
    font-size: 11px; font-weight: 600;
  }
  .c360-chip svg { width: 12px; height: 12px; }

  /* Profile right meta */
  .c360-profile-meta {
    display: flex; flex-direction: column; gap: 12px;
    align-items: flex-end; flex-shrink: 0;
  }
  .c360-meta-block { text-align: right; }
  .c360-meta-label {
    display: flex; align-items: center; gap: 4px;
    font-size: 10px; font-weight: 600; color: var(--text-4);
    text-transform: uppercase; letter-spacing: 0.6px;
    justify-content: flex-end; margin-bottom: 2px;
  }
  .c360-meta-value {
    font-size: 14px; font-weight: 700; color: var(--blue);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.2px;
  }
  .c360-meta-value.mono { font-family: 'SF Mono', 'Fira Code', monospace; font-size: 13px; }

  /* Profile stats bar */
  .c360-stats-bar {
    display: flex; gap: 0;
    margin-top: 16px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 11px;
    overflow: hidden;
  }
  .c360-stat-item {
    flex: 1; padding: 10px 16px;
    border-right: 1px solid var(--border);
    position: relative;
  }
  .c360-stat-item:last-child { border-right: none; }
  .c360-stat-num {
    font-size: 18px; font-weight: 800;
    color: var(--text-1); letter-spacing: -0.5px;
  }
  .c360-stat-lbl {
    font-size: 11px; color: var(--text-4); font-weight: 500; margin-top: 1px;
  }

  /* ── Tab Panel ── */
  .c360-tab-card {
    background: var(--surface);
    border-radius: 16px;
    border: 1px solid var(--border);
    box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    overflow: hidden;
    flex: 1;
  }
  .c360-tabs {
    display: flex;
    border-bottom: 1px solid var(--border);
    padding: 0 4px;
    background: var(--surface2);
    gap: 2px;
  }
  .c360-tab {
    display: flex; align-items: center; gap: 6px;
    padding: 13px 16px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    font-size: 13px; font-weight: 600;
    color: var(--text-3);
    transition: all 0.13s;
    white-space: nowrap;
    border-radius: 0;
    margin-bottom: -1px;
    user-select: none;
  }
  .c360-tab:hover { color: var(--text-1); }
  .c360-tab.active {
    color: var(--blue);
    border-bottom-color: var(--blue);
    background: var(--surface);
  }
  .c360-tab svg { width: 15px; height: 15px; }
  .c360-tab-count {
    display: inline-flex; align-items: center; justify-content: center;
    min-width: 18px; height: 18px; padding: 0 5px;
    background: var(--border);
    border-radius: 9px;
    font-size: 10px; font-weight: 700; color: var(--text-3);
  }
  .c360-tab.active .c360-tab-count {
    background: var(--blue-pale2); color: var(--blue);
  }
  .c360-tab-content { padding: 20px 24px; }

  /* ── Table ── */
  .c360-table { width: 100%; border-collapse: collapse; }
  .c360-table thead tr { border-bottom: 1px solid var(--border); }
  .c360-table th {
    padding: 10px 14px;
    text-align: left;
    font-size: 11px; font-weight: 700;
    color: var(--text-4);
    text-transform: uppercase;
    letter-spacing: 0.6px;
    background: var(--surface2);
    white-space: nowrap;
  }
  .c360-table th:first-child { border-radius: 8px 0 0 8px; }
  .c360-table th:last-child  { border-radius: 0 8px 8px 0; }
  .c360-table td {
    padding: 12px 14px;
    font-size: 13px;
    color: var(--text-2);
    border-bottom: 1px solid var(--border);
    vertical-align: middle;
  }
  .c360-table tbody tr:last-child td { border-bottom: none; }
  .c360-table tbody tr:hover td { background: var(--surface2); }
  .c360-table .mono { font-family: 'SF Mono','Fira Code',monospace; font-size: 12px; color: var(--text-3); }
  .c360-table .bold { font-weight: 700; color: var(--text-1); }

  .c360-status {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 9px;
    border-radius: 6px;
    font-size: 11px; font-weight: 700;
  }
  .c360-status-dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }

  /* ── Empty / Loader ── */
  .c360-empty {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; padding: 52px 0; gap: 10px;
  }
  .c360-empty-icon {
    width: 48px; height: 48px; border-radius: 14px;
    background: var(--surface2); border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
  }
  .c360-empty-icon svg { color: var(--text-4); }
  .c360-empty-text { font-size: 13px; color: var(--text-4); font-weight: 500; }

  .c360-spinner {
    display: flex; align-items: center; justify-content: center; padding: 48px;
  }
  .c360-spin {
    width: 28px; height: 28px;
    border: 2.5px solid var(--border);
    border-top-color: var(--blue);
    border-radius: 50%;
    animation: c360spin 0.7s linear infinite;
  }
  @keyframes c360spin { to { transform: rotate(360deg); } }

  /* ── No selection state ── */
  .c360-no-selection {
    flex: 1; display: flex; align-items: center; justify-content: center;
    flex-direction: column; gap: 12px; padding: 48px;
  }
  .c360-no-selection-icon {
    width: 64px; height: 64px; border-radius: 20px;
    background: var(--surface); border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 4px;
  }
  .c360-no-selection-icon svg { color: var(--text-4); }
  .c360-no-selection h3 { font-size: 15px; font-weight: 700; color: var(--text-2); }
  .c360-no-selection p  { font-size: 13px; color: var(--text-4); }

  /* Loyalty progress bar */
  .c360-pts-bar {
    width: 100%; height: 5px; background: var(--border); border-radius: 3px; overflow: hidden;
  }
  .c360-pts-fill {
    height: 100%; border-radius: 3px;
    background: linear-gradient(90deg, var(--blue), #60A5FA);
    transition: width 0.5s ease;
  }

  /* State badge */
  .c360-state-badge {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 9px; border-radius: 20px;
    font-size: 11px; font-weight: 700;
  }
`;

/* ═══════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════ */
const AVATAR_COLORS = ["#2563EB", "#0891B2", "#059669", "#D97706", "#DC2626", "#7C3AED", "#DB2777", "#0284C7"];
const avatarColor = (str) => AVATAR_COLORS[(str || "").charCodeAt(0) % AVATAR_COLORS.length];

const TIER = {
  Gold: { bg: "var(--gold-bg)", text: "var(--gold-text)", dot: "var(--gold-dot)" },
  Silver: { bg: "var(--silver-bg)", text: "var(--silver-text)", dot: "var(--silver-dot)" },
  Platinum: { bg: "var(--platinum-bg)", text: "var(--platinum-text)", dot: "var(--platinum-dot)" },
  Bronze: { bg: "var(--bronze-bg)", text: "var(--bronze-text)", dot: "var(--bronze-dot)" },
};
const getTier = (t) => TIER[t] || { bg: "var(--indigo-bg)", text: "var(--indigo-text)", dot: "var(--indigo-dot)" };

const STATE = {
  "Repeat Purchase": { bg: "var(--green-bg)", text: "var(--green-text)", dot: "var(--green-dot)" },
  "Loyal": { bg: "var(--indigo-bg)", text: "var(--indigo-text)", dot: "var(--indigo-dot)" },
  "Churn Risk": { bg: "var(--red-bg)", text: "var(--red-text)", dot: "var(--red-dot)" },
  "First Purchase": { bg: "var(--amber-bg)", text: "var(--amber-text)", dot: "var(--amber-dot)" },
};
const getState = (s) => STATE[s] || { bg: "var(--silver-bg)", text: "var(--silver-text)", dot: "var(--silver-dot)" };

const STATUS_MAP = {
  // cart
  Converted: { bg: "var(--green-bg)", text: "var(--green-text)", dot: "var(--green-dot)" },
  Abandoned: { bg: "var(--red-bg)", text: "var(--red-text)", dot: "var(--red-dot)" },
  Active: { bg: "var(--indigo-bg)", text: "var(--indigo-text)", dot: "var(--indigo-dot)" },
  // returns
  Open: { bg: "var(--amber-bg)", text: "var(--amber-text)", dot: "var(--amber-dot)" },
  Approved: { bg: "var(--indigo-bg)", text: "var(--indigo-text)", dot: "var(--indigo-dot)" },
  Completed: { bg: "var(--green-bg)", text: "var(--green-text)", dot: "var(--green-dot)" },
  Rejected: { bg: "var(--red-bg)", text: "var(--red-text)", dot: "var(--red-dot)" },
  // tickets
  Assigned: { bg: "var(--indigo-bg)", text: "var(--indigo-text)", dot: "var(--indigo-dot)" },
  Escalated: { bg: "var(--red-bg)", text: "var(--red-text)", dot: "var(--red-dot)" },
  Resolved: { bg: "var(--green-bg)", text: "var(--green-text)", dot: "var(--green-dot)" },
  Closed: { bg: "var(--silver-bg)", text: "var(--silver-text)", dot: "var(--silver-dot)" },
};
const PRIORITY_MAP = {
  High: { bg: "var(--red-bg)", text: "var(--red-text)", dot: "var(--red-dot)" },
  Medium: { bg: "var(--amber-bg)", text: "var(--amber-text)", dot: "var(--amber-dot)" },
  Low: { bg: "var(--green-bg)", text: "var(--green-text)", dot: "var(--green-dot)" },
};
const getStatus = (s) => STATUS_MAP[s] || { bg: "var(--silver-bg)", text: "var(--silver-text)", dot: "var(--silver-dot)" };

const StatusBadge = ({ label, map }) => {
  const m = map ? map[label] : getStatus(label);
  if (!label) return <span style={{ color: "var(--text-4)", fontSize: 12 }}>—</span>;
  return (
    <span className="c360-status" style={{ background: m?.bg || "var(--silver-bg)", color: m?.text || "var(--silver-text)" }}>
      <span className="c360-status-dot" style={{ background: m?.dot || "var(--silver-dot)" }} />
      {label}
    </span>
  );
};

const TierBadge = ({ tier }) => {
  if (!tier) return null;
  const t = getTier(tier);
  return (
    <span className="c360-tier-badge" style={{ background: t.bg, color: t.text }}>
      <span className="c360-tier-dot" style={{ background: t.dot }} />
      {tier}
    </span>
  );
};

const Empty = ({ label }) => (
  <div className="c360-empty">
    <div className="c360-empty-icon">
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
    </div>
    <span className="c360-empty-text">{label}</span>
  </div>
);

/* ═══════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════ */
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d={d} />
  </svg>
);
const IconLoyalty = () => <Icon d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />;
const IconCart = () => <Icon d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />;
const IconReturn = () => <Icon d="M9 14l-4-4 4-4M5 10h11a4 4 0 010 8h-1" />;
const IconTicket = () => <Icon d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />;
const IconSearch = () => <Icon d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />;
const IconUser = () => <Icon d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />;
const IconBadge = () => <Icon d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />;
const IconCake = () => <Icon d="M21 15a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h14a2 2 0 012 2v8zM3 10h18M8 7V5m8 2V5M8 3h8" />;
const IconStore = () => <Icon d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10" />;
const IconWA = () => <Icon d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />;
const IconMail = () => <Icon d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" />;
const IconSMS = () => <Icon d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />;

/* ═══════════════════════════════════════════════════════
   TABS CONFIG
═══════════════════════════════════════════════════════ */
const TABS = [
  { key: "loyalty", label: "Loyalty", Icon: IconLoyalty },
  { key: "carts", label: "Carts", Icon: IconCart },
  { key: "returns", label: "Returns", Icon: IconReturn },
  { key: "tickets", label: "Tickets", Icon: IconTicket },
];

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════ */
export default function Customer360() {
  const [customers, setCustomers] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("loyalty");

  /* ── Load customer list ── */
  useEffect(() => {
    setLoadingList(true);
    API.get("/Customer360")
      .then(({ data }) => {
        const list = data || [];
        setCustomers(list);
        if (list.length > 0) pickCustomer(list[0]);
      })
      .catch(() => { })
      .finally(() => setLoadingList(false));
  }, []);

  /* ── Load detail for selected customer ── */
  const pickCustomer = (c) => {
    setSelected(c);
    setTab("loyalty");
    if (!c?.id) return;
    setLoadingDetail(true);
    setDetail(null);
    API.get(`/Customer360/${c.id}`)
      .then(({ data }) => setDetail(data))
      .catch(() => setDetail(null))
      .finally(() => setLoadingDetail(false));
  };

  /* ── Derived ── */
  const filtered = customers.filter(c =>
    (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const profile = detail?.profile || selected || {};
  const loyalty = detail?.loyalty || [];
  const carts = detail?.carts || [];
  const returns = detail?.returns || [];
  const tickets = detail?.tickets || [];

  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.name || "—";
  const initials = (fullName || "?").charAt(0).toUpperCase();
  const tabCounts = { loyalty: loyalty.length, carts: carts.length, returns: returns.length, tickets: tickets.length };

  /* ── Render ── */
  return (
    <div className="c360-root">
      <style>{CSS}</style>

      {/* ══════════ HEADER ══════════ */}
      <header className="c360-header">
        <div className="c360-header-left">
          <div className="c360-header-icon">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              <path d="M18 8a4 4 0 010 0M20 14a6 6 0 010 0" />
            </svg>
          </div>
          <div>
            <div className="c360-header-title">Customer 360°</div>
            <div className="c360-header-sub">Unified view — loyalty, carts, returns & support</div>
          </div>
        </div>

        <div className="c360-header-right">
          <div className="c360-stat-pill">
            <div>
              <div className="c360-stat-pill-num">{customers.length}</div>
              <div className="c360-stat-pill-label">Customers</div>
            </div>
            <div className="c360-stat-divider" />
            <div>
              <div className="c360-stat-pill-num">{customers.filter(c => c.loyalty_tier).length}</div>
              <div className="c360-stat-pill-label">With Loyalty</div>
            </div>
            <div className="c360-stat-divider" />
            <div>
              <div className="c360-stat-pill-num">{customers.filter(c => c.customer_state === "Churn Risk").length}</div>
              <div className="c360-stat-pill-label">Churn Risk</div>
            </div>
          </div>
        </div>
      </header>

      {/* ══════════ BODY ══════════ */}
      <div className="c360-body">

        {/* ── LEFT: Customer List ── */}
        <div className="c360-left">
          <div className="c360-list-head">
            <div className="c360-list-title">Customers</div>
            <div className="c360-search">
              <span className="c360-search-icon">
                <IconSearch />
              </span>
              <input
                type="text"
                placeholder="Search name or email…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="c360-list-body">
            {loadingList ? (
              <div className="c360-spinner"><div className="c360-spin" /></div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: "24px 12px", textAlign: "center", fontSize: 13, color: "var(--text-4)" }}>
                No customers found
              </div>
            ) : filtered.map((c, idx) => {
              const isActive = selected?.id === c.id;
              const color = avatarColor(c.name || "");
              return (
                <div
                  key={c.id}
                  className={`c360-customer-item${isActive ? " active" : ""}`}
                  onClick={() => pickCustomer(c)}
                >
                  <div className="c360-avatar" style={{ background: isActive ? "var(--blue)" : color }}>
                    {(c.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="c360-item-name">{c.name || "—"}</div>
                    <div className="c360-item-email">{c.email || "No email"}</div>
                    {c.loyalty_tier && <TierBadge tier={c.loyalty_tier} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── RIGHT: Detail ── */}
        {!selected ? (
          <div className="c360-no-selection">
            <div className="c360-no-selection-icon">
              <IconUser />
            </div>
            <h3>Select a customer</h3>
            <p>Choose from the list to view their 360° profile</p>
          </div>
        ) : (
          <div className="c360-right">

            {/* ── Profile Card ── */}
            <div className="c360-profile-card">
              <div className="c360-profile-accent" />
              <div className="c360-profile-body">
                <div className="c360-profile-row">
                  <div className="c360-profile-avatar">{initials}</div>
                  <div className="c360-profile-info">
                    <div className="c360-profile-name-row">
                      <span className="c360-profile-name">{fullName}</span>
                      {profile.loyalty_tier && <TierBadge tier={profile.loyalty_tier} />}
                      {profile.customer_state && (() => {
                        const s = getState(profile.customer_state);
                        return (
                          <span className="c360-state-badge" style={{ background: s.bg, color: s.text }}>
                            <span className="c360-status-dot" style={{ background: s.dot }} />
                            {profile.customer_state}
                          </span>
                        );
                      })()}
                    </div>
                    <div className="c360-profile-contact">
                      {profile.email && <span>{profile.email}</span>}
                      {profile.email && profile.phone && <span className="c360-profile-dot" />}
                      {profile.phone && <span>{profile.phone}</span>}
                      {profile.gender && <><span className="c360-profile-dot" /><span>{profile.gender}</span></>}
                    </div>
                    <div className="c360-chips">
                      {profile.consent_whatsapp === "true" && (
                        <span className="c360-chip" style={{ background: "var(--green-bg)", color: "var(--green-text)" }}>
                          <IconWA />WhatsApp
                        </span>
                      )}
                      {profile.consent_email === "true" && (
                        <span className="c360-chip" style={{ background: "var(--indigo-bg)", color: "var(--indigo-text)" }}>
                          <IconMail />Email
                        </span>
                      )}
                      {profile.consent_sms === "true" && (
                        <span className="c360-chip" style={{ background: "var(--amber-bg)", color: "var(--amber-text)" }}>
                          <IconSMS />SMS
                        </span>
                      )}
                      {profile.preferred_store && (
                        <span className="c360-chip" style={{ background: "var(--platinum-bg)", color: "var(--platinum-text)" }}>
                          <IconStore />{profile.preferred_store}
                        </span>
                      )}
                      {profile.customer_type && (
                        <span className="c360-chip" style={{ background: "var(--silver-bg)", color: "var(--silver-text)" }}>
                          <IconUser />{profile.customer_type}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Meta right */}
                  <div className="c360-profile-meta">
                    <div className="c360-meta-block">
                      <div className="c360-meta-label">
                        <IconBadge />Loyalty ID
                      </div>
                      <div className="c360-meta-value mono">{profile.loyalty_id || "—"}</div>
                    </div>
                    {profile.dob && (
                      <div className="c360-meta-block">
                        <div className="c360-meta-label">
                          <IconCake />Date of Birth
                        </div>
                        <div className="c360-meta-value" style={{ fontSize: 13, color: "var(--text-1)" }}>
                          {profile.dob}
                        </div>
                      </div>
                    )}
                    {profile.preferred_channel && (
                      <div className="c360-meta-block">
                        <div className="c360-meta-label">Channel</div>
                        <div className="c360-meta-value" style={{ fontSize: 12, color: "var(--text-2)" }}>
                          {profile.preferred_channel}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Stats bar */}
                {!loadingDetail && (
                  <div className="c360-stats-bar">
                    <div className="c360-stat-item">
                      <div className="c360-stat-num">{loyalty.reduce((s, l) => s + (l.points_balance || 0), 0).toLocaleString()}</div>
                      <div className="c360-stat-lbl">Loyalty Points</div>
                    </div>
                    <div className="c360-stat-item">
                      <div className="c360-stat-num">{carts.length}</div>
                      <div className="c360-stat-lbl">Carts</div>
                    </div>
                    <div className="c360-stat-item">
                      <div className="c360-stat-num">{returns.length}</div>
                      <div className="c360-stat-lbl">Returns</div>
                    </div>
                    <div className="c360-stat-item">
                      <div className="c360-stat-num">{tickets.length}</div>
                      <div className="c360-stat-lbl">Tickets</div>
                    </div>
                    <div className="c360-stat-item">
                      <div className="c360-stat-num">
                        ₹{carts.reduce((s, c) => s + (Number(c.cart_value) || 0), 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                      </div>
                      <div className="c360-stat-lbl">Cart Value</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── Tab Card ── */}
            <div className="c360-tab-card">
              <div className="c360-tabs">
                {TABS.map(({ key, label, Icon: TIcon }) => (
                  <div
                    key={key}
                    className={`c360-tab${tab === key ? " active" : ""}`}
                    onClick={() => setTab(key)}
                  >
                    <TIcon />
                    {label}
                    <span className="c360-tab-count">{tabCounts[key]}</span>
                  </div>
                ))}
              </div>

              {loadingDetail ? (
                <div className="c360-spinner"><div className="c360-spin" /></div>
              ) : (
                <div className="c360-tab-content">

                  {/* ── LOYALTY ── */}
                  {tab === "loyalty" && (
                    loyalty.length === 0
                      ? <Empty label="No loyalty records found" />
                      : <table className="c360-table">
                        <thead>
                          <tr>
                            <th>Loyalty ID</th>
                            <th>Current Tier</th>
                            <th>Points Balance</th>
                            <th>Total Earned</th>
                            <th>Total Redeemed</th>
                            <th>Progress</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loyalty.map(l => {
                            const pct = l.points_earned > 0 ? Math.min(100, Math.round((l.points_redeemed || 0) / l.points_earned * 100)) : 0;
                            return (
                              <tr key={l.id}>
                                <td className="mono">{l.loyalty_id || "—"}</td>
                                <td><TierBadge tier={l.current_tier} /></td>
                                <td className="bold">{(l.points_balance || 0).toLocaleString()}</td>
                                <td>{(l.points_earned || 0).toLocaleString()}</td>
                                <td>{(l.points_redeemed || 0).toLocaleString()}</td>
                                <td style={{ minWidth: 100 }}>
                                  <div className="c360-pts-bar">
                                    <div className="c360-pts-fill" style={{ width: pct + "%" }} />
                                  </div>
                                  <div style={{ fontSize: 10, color: "var(--text-4)", marginTop: 3 }}>{pct}% redeemed</div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                  )}

                  {/* ── CARTS ── */}
                  {tab === "carts" && (
                    carts.length === 0
                      ? <Empty label="No cart records found" />
                      : <table className="c360-table">
                        <thead>
                          <tr>
                            <th>Cart Ref</th>
                            <th>Channel</th>
                            <th>Items</th>
                            <th>Cart Value</th>
                            <th>Coupon</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {carts.map(c => (
                            <tr key={c.id}>
                              <td className="mono">{c.cart_ref || "—"}</td>
                              <td>{c.channel || "—"}</td>
                              <td>{c.item_count ?? "—"}</td>
                              <td className="bold">₹{Number(c.cart_value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</td>
                              <td>
                                {c.coupon_applied
                                  ? <span style={{ fontFamily: "monospace", fontSize: 11, background: "var(--indigo-bg)", color: "var(--indigo-text)", padding: "2px 7px", borderRadius: 5 }}>{c.coupon_applied}</span>
                                  : <span style={{ color: "var(--text-4)", fontSize: 12 }}>—</span>}
                              </td>
                              <td><StatusBadge label={c.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  )}

                  {/* ── RETURNS ── */}
                  {tab === "returns" && (
                    returns.length === 0
                      ? <Empty label="No return records found" />
                      : <table className="c360-table">
                        <thead>
                          <tr>
                            <th>Return Ref</th>
                            <th>Bill Ref</th>
                            <th>Type</th>
                            <th>Reason</th>
                            <th>Amount</th>
                            <th>Refund Mode</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {returns.map(r => (
                            <tr key={r.id}>
                              <td className="mono">{r.return_ref || "—"}</td>
                              <td className="mono">{r.bill_ref || "—"}</td>
                              <td>{r.return_type || "—"}</td>
                              <td>{r.reason || "—"}</td>
                              <td className="bold">₹{Number(r.amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</td>
                              <td>{r.refund_mode || "—"}</td>
                              <td><StatusBadge label={r.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  )}

                  {/* ── TICKETS ── */}
                  {tab === "tickets" && (
                    tickets.length === 0
                      ? <Empty label="No support tickets found" />
                      : <table className="c360-table">
                        <thead>
                          <tr>
                            <th>Ticket Ref</th>
                            <th>Issue</th>
                            <th>Category</th>
                            <th>Agent</th>
                            <th>Priority</th>
                            <th>SLA</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tickets.map(t => (
                            <tr key={t.id}>
                              <td className="mono">{t.ticket_ref || "—"}</td>
                              <td style={{ maxWidth: 200 }}>
                                <div style={{ fontWeight: 600, color: "var(--text-1)", fontSize: 13 }}>{t.issue_summary || "—"}</div>
                              </td>
                              <td>{t.category || "—"}</td>
                              <td>{t.assigned_agent || <span style={{ color: "var(--text-4)", fontSize: 12 }}>Unassigned</span>}</td>
                              <td><StatusBadge label={t.priority} map={PRIORITY_MAP} /></td>
                              <td style={{ fontSize: 12, color: "var(--text-3)" }}>{t.sla_hours || "—"}</td>
                              <td><StatusBadge label={t.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  )}

                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}