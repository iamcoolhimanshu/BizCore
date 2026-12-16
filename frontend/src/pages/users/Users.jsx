import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import UserOverviewPanel from "./UserOverviewPanel";
import UserProfile360Modal from "./UserProfile360Modal";
import { Shield, SlidersHorizontal, X as LucideX } from "lucide-react";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function isCurrentUserAdmin() {
  try {
    const roles = JSON.parse(localStorage.getItem("roles") || "[]");
    if (roles.some(r => (r.name || r.roleName || r || "").toString().toUpperCase().includes("ADMIN"))) return true;
  } catch { /* ignore */ }
  return (localStorage.getItem("roleName") || "").toUpperCase().includes("ADMIN");
}

// ─── Validation Rules ─────────────────────────────────────────────────────────
const VALIDATORS = {
  first_name: (v) => {
    if (!v.trim()) return "First name is required";
    if (!/^[A-Za-z\s]+$/.test(v)) return "Only alphabets allowed";
    return "";
  },
  last_name: (v) => {
    if (!v.trim()) return "Last name is required";
    if (!/^[A-Za-z\s]+$/.test(v)) return "Only alphabets allowed";
    return "";
  },
  email: (v, existingEmails = [], editingEmail = "") => {
    if (!v.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Invalid email format";
    if (existingEmails.includes(v.toLowerCase()) && v.toLowerCase() !== editingEmail.toLowerCase()) return "Email already exists";
    return "";
  },
  username: (v) => {
    if (!v) return ""; // optional field
    if (v.length < 3 || v.length > 30) return "Username must be 3–30 characters";
    if (!/^[a-zA-Z0-9_.]+$/.test(v)) return "Only letters, numbers, _ and . allowed";
    if (v.includes("@")) return "Username cannot contain @";
    return "";
  },
  mob_no: (v) => {
    if (!v) return "";
    const digits = v.replace(/\D/g, "");
    if (digits.length !== 10) return "Must be exactly 10 digits";
    return "";
  },
  new_password: (v, isEdit = false) => {
    if (!v && isEdit) return ""; // optional on edit
    if (!v) return "Password is required";
    if (v.length < 8) return "At least 8 characters";
    if (!/[A-Z]/.test(v)) return "Include at least 1 uppercase letter";
    if (!/[0-9]/.test(v)) return "Include at least 1 number";
    if (!/[!@#$%^&*]/.test(v)) return "Include at least 1 special character (!@#$%^&*)";
    return "";
  },
  confirm_password: (v, pw) => {
    if (!v && !pw) return "";
    if (!v) return "Please confirm password";
    if (v !== pw) return "Passwords do not match";
    return "";
  },
};

// Password strength meter
function pwStrength(pw) {
  if (!pw) return { level: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[!@#$%^&*]/.test(pw)) score++;
  if (pw.length >= 12) score++;
  if (score <= 1) return { level: 1, label: "Weak", color: "#DC2626" };
  if (score <= 2) return { level: 2, label: "Fair", color: "#D97706" };
  if (score <= 3) return { level: 3, label: "Good", color: "#0891B2" };
  return { level: 4, label: "Strong", color: "#059669" };
}

// ─── Photo URL helper ──────────────────────────────────────────────────────
function empPhotoUrl(url) {
  if (!url) return null;
  return url.startsWith("http") ? url : `${api.defaults.baseURL}${url}`;
}

// ─── CSS ─────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body, #root {
    font-family: 'DM Sans', sans-serif;
    background: #EEF2F7;
    min-height: 100vh;
    color: #0F172A;
  }

  .app { padding: 28px 32px; width: 100%; }

  /* ── HEADER ── */
  .header-banner {
    background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 45%, #0891B2 100%);
    border-radius: 16px;
    padding: 28px 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    margin-bottom: 24px;
    box-shadow: 0 8px 32px rgba(37, 99, 235, 0.28);
  }
  .header-banner::before {
    content: '';
    position: absolute; top: -60px; right: -60px;
    width: 220px; height: 220px; border-radius: 50%;
    background: rgba(255,255,255,0.06);
  }
  .header-banner::after {
    content: '';
    position: absolute; bottom: -40px; right: 120px;
    width: 140px; height: 140px; border-radius: 50%;
    background: rgba(255,255,255,0.04);
  }
  .header-left { display: flex; align-items: center; gap: 16px; }
  .header-icon-wrap {
    width: 52px; height: 52px;
    background: rgba(255,255,255,0.15);
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.2);
    font-size: 24px;
  }
  .header-title { font-size: 22px; font-weight: 800; color: #fff; letter-spacing: -0.3px; line-height: 1.2; }
  .header-sub { font-size: 13px; color: rgba(255,255,255,0.68); margin-top: 3px; }

  .btn-new {
    background: #fff; color: #1E3A8A;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 700;
    padding: 10px 20px; border-radius: 10px; border: none; cursor: pointer;
    display: flex; align-items: center; gap: 6px;
    position: relative; z-index: 1;
    box-shadow: 0 2px 8px rgba(0,0,0,0.12);
    transition: all 0.18s;
  }
  .btn-new:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.16); }

  /* ── KPI ── */
  .kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
  .kpi-card {
    border-radius: 14px; padding: 20px 22px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden;
  }
  .kpi-card.blue  { background: linear-gradient(135deg, #1E3A8A, #2563EB); box-shadow: 0 4px 20px rgba(30,58,138,0.30); }
  .kpi-card.green { background: linear-gradient(135deg, #065F46, #059669); box-shadow: 0 4px 20px rgba(5,150,105,0.28); }
  .kpi-card.purple{ background: linear-gradient(135deg, #4C1D95, #7C3AED); box-shadow: 0 4px 20px rgba(124,58,237,0.28); }
  .kpi-card::after {
    content: ''; position: absolute; right: -20px; bottom: -20px;
    width: 90px; height: 90px; border-radius: 50%;
    background: rgba(255,255,255,0.08);
  }
  .kpi-label { font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.72); text-transform: uppercase; letter-spacing: 0.07em; }
  .kpi-value { font-size: 32px; font-weight: 800; color: #fff; line-height: 1; margin: 6px 0 4px; }
  .kpi-sub   { font-size: 11px; color: rgba(255,255,255,0.58); display: flex; align-items: center; gap: 4px; }
  .kpi-icon-wrap {
    width: 44px; height: 44px;
    background: rgba(255,255,255,0.16);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    position: relative; z-index: 1;
    border: 1px solid rgba(255,255,255,0.2);
  }

  /* ── MAIN CARD ── */
  .main-card {
    background: #fff; border-radius: 16px;
    border: 1px solid #E2E8F0;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    overflow: hidden;
  }
  .card-toolbar {
    padding: 14px 20px; border-bottom: 1px solid #F1F5F9;
    display: flex; align-items: center; justify-content: space-between;
  }
  .toolbar-left { display: flex; align-items: center; gap: 8px; }
  .toolbar-title { font-size: 14px; font-weight: 700; color: #0F172A; }
  .count-badge {
    background: #EDE9FE; color: #7C3AED;
    font-size: 10px; font-weight: 700;
    padding: 2px 8px; border-radius: 20px;
  }
  .search-input {
    font-family: 'DM Sans', sans-serif; font-size: 13px; color: #0F172A;
    background: #F8FAFC; border: 1.5px solid #E2E8F0;
    border-radius: 9px; padding: 8px 12px 8px 36px;
    outline: none; width: 240px;
    transition: border 0.15s;
  }
  .search-input:focus { border-color: #2563EB; background: #fff; }
  .search-wrap { position: relative; }
  .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #94A3B8; pointer-events: none; }

  /* ── TABLE ── */
  .tbl-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  thead { background: #F8FAFC; }
  th { font-size: 10px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.07em; padding: 10px 16px; text-align: left; border-bottom: 1px solid #E8EDF5; white-space: nowrap; }
  th.right { text-align: right; }
  td { font-size: 13px; color: #1E293B; padding: 12px 16px; border-bottom: 1px solid #F1F5F9; vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: #FAFBFF; }
  .mono { font-family: 'DM Mono', monospace; font-size: 12px; }
  .td-right { text-align: right; }

  /* ── AVATAR ── */
  .avatar {
    width: 34px; height: 34px; border-radius: 50%;
    font-size: 13px; font-weight: 700; color: #fff;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .user-cell { display: flex; align-items: center; gap: 10px; }
  .user-name { font-weight: 600; font-size: 13px; }
  .active-badge { display: inline-flex; background: #D1FAE5; color: #059669; font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 5px; margin-top: 3px; }
  .username-tag { display: inline-flex; background: #EFF6FF; color: #2563EB; font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 6px; }

  /* ── ACTION BUTTONS ── */
  .actions-cell { display: flex; gap: 6px; justify-content: flex-end; align-items: center; }
  .btn-icon-sm {
    width: 28px; height: 28px;
    background: #F8FAFC;
    border: 1.5px solid #CBD5E1;
    border-radius: 8px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #475569;
    box-shadow: 0 1px 2px rgba(0,0,0,0.04);
    transition: all 0.18s ease-in-out;
  }
  .btn-icon-sm:hover { background: #EEF2FF; border-color: #6366F1; color: #4F46E5; transform: translateY(-1px); }
  .btn-icon-sm.sec:hover { background: #EFF6FF; border-color: #2563EB; color: #2563EB; transform: translateY(-1px); }
  .btn-icon-sm.edit:hover { background: #EFF6FF; border-color: #2563EB; color: #2563EB; transform: translateY(-1px); }
  .btn-icon-sm.del:hover { background: #FEF2F2; border-color: #EF4444; color: #DC2626; transform: translateY(-1px); }

  /* ── PAGINATION ── */
  .pagination {
    display: flex; align-items: center; justify-content: between;
    padding: 12px 20px; border-top: 1px solid #F1F5F9;
    font-size: 12px; color: #64748B; gap: 12px;
  }
  .pagination-info { flex: 1; }
  .pagination-controls { display: flex; align-items: center; gap: 6px; }
  .page-btn {
    background: none; border: 1px solid #E2E8F0; color: #475569;
    font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; cursor: pointer;
    transition: all 0.12s;
  }
  .page-btn:hover:not(:disabled) { background: #F1F5F9; border-color: #CBD5E1; }
  .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .page-btn.active { background: #2563EB; color: #fff; border-color: #2563EB; }
  .rpp-select {
    font-family: 'DM Sans', sans-serif; font-size: 12px; color: #475569;
    border: 1px solid #E2E8F0; border-radius: 6px; padding: 4px 8px;
    background: #fff; outline: none; cursor: pointer;
  }

  /* ── BUTTONS ── */
  .btn-primary {
    background: #2563EB; color: #fff;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
    padding: 9px 18px; border-radius: 8px; border: none; cursor: pointer;
    display: flex; align-items: center; gap: 6px; transition: all 0.15s;
  }
  .btn-primary:hover { background: #1D4ED8; transform: translateY(-1px); }
  .btn-primary:disabled { background: #93C5FD; cursor: not-allowed; transform: none; }
  .btn-primary.purple { background: linear-gradient(135deg, #4C1D95, #7C3AED); }
  .btn-primary.purple:hover { background: linear-gradient(135deg, #3B0764, #6D28D9); }
  .btn-primary.red { background: #DC2626; }
  .btn-primary.red:hover { background: #B91C1C; }
  .btn-primary.amber { background: #D97706; }
  .btn-primary.amber:hover { background: #B45309; }
  .btn-outline {
    background: #fff; color: #475569;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
    padding: 8px 16px; border-radius: 8px; border: 1.5px solid #CBD5E1; cursor: pointer;
    transition: all 0.15s;
  }
  .btn-outline:hover { border-color: #94A3B8; background: #F8FAFC; }

  /* ── SPINNER ── */
  .spinner-wrap { display: flex; align-items: center; justify-content: center; padding: 48px 20px; }
  .spinner { width: 28px; height: 28px; border: 3px solid #E2E8F0; border-top-color: #2563EB; border-radius: 50%; animation: spin 0.7s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── EMPTY ── */
  .empty-state { text-align: center; padding: 48px 20px; color: #94A3B8; font-size: 13px; }
  .empty-icon { font-size: 36px; margin-bottom: 10px; }

  /* ── TOAST ── */
  .toast {
    position: fixed; bottom: 24px; right: 24px; z-index: 3000;
    padding: 12px 18px; border-radius: 10px; font-size: 13px; font-weight: 600;
    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
    display: flex; align-items: center; gap: 8px;
    animation: toastIn 0.2s ease;
  }
  .toast-success { background: #059669; color: #fff; }
  .toast-error   { background: #DC2626; color: #fff; }
  @keyframes toastIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }

  /* ── MODAL ── */
  .modal-overlay {
    position: fixed; inset: 0;
    background: rgba(15,23,42,0.55);
    display: flex; align-items: center; justify-content: center;
    z-index: 99999; backdrop-filter: blur(4px); padding: 20px;
  }
  .modal-box {
    background: #fff; border-radius: 16px;
    width: 100%; max-width: 560px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.25);
    overflow: hidden; animation: modalIn 0.18s ease;
    max-height: calc(100vh - 40px); display: flex; flex-direction: column;
    margin: auto;
  }
  @keyframes modalIn { from { opacity:0; transform:scale(0.95) translateY(8px); } to { opacity:1; transform:scale(1) translateY(0); } }
  .modal-header-gradient {
    background: linear-gradient(135deg, #4C1D95, #7C3AED, #2563EB);
    padding: 18px 24px;
    display: flex; align-items: center; justify-content: space-between;
    flex-shrink: 0;
  }
  .modal-header-left { display: flex; align-items: center; gap: 12px; }
  .modal-icon-wrap {
    width: 38px; height: 38px;
    background: rgba(255,255,255,0.2);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .modal-title { font-size: 14px; font-weight: 700; color: #fff; }
  .modal-sub   { font-size: 11px; color: rgba(255,255,255,0.65); margin-top: 2px; }
  .modal-close-btn { background: none; border: none; cursor: pointer; color: rgba(255,255,255,0.7); display:flex; padding: 4px; border-radius: 6px; transition: all 0.12s; }
  .modal-close-btn:hover { background: rgba(255,255,255,0.15); color: #fff; }
  .modal-body { padding: 20px 24px; overflow-y: auto; background: #F8FAFC; flex: 1; }
  .modal-footer { padding: 14px 24px; border-top: 1px solid #E2E8F0; display: flex; justify-content: flex-end; gap: 10px; background: #fff; flex-shrink: 0; }

  /* ── CONFIRM MODAL (delete / unauth) ── */
  .confirm-modal-box {
    background: #fff; border-radius: 16px;
    width: 100%; max-width: 380px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.18);
    overflow: hidden; animation: modalIn 0.18s ease;
  }
  .confirm-body { padding: 32px 28px 20px; text-align: center; }
  .confirm-icon-circle {
    width: 56px; height: 56px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 24px; margin: 0 auto 16px;
  }
  .confirm-icon-circle.red    { background: #FEE2E2; }
  .confirm-icon-circle.amber  { background: #FEF3C7; }
  .confirm-title { font-size: 16px; font-weight: 700; color: #0F172A; margin-bottom: 6px; }
  .confirm-desc  { font-size: 13px; color: #64748B; }
  .confirm-footer { padding: 14px 24px 24px; display: flex; gap: 10px; }
  .confirm-footer button { flex: 1; }

  /* ── FORM FIELDS ── */
  .section-divider { font-size: 10px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
  .section-divider.blue { color: #2563EB; }
  .section-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
  .form-group { display: flex; flex-direction: column; gap: 5px; }
  .form-label { font-size: 10.5px; font-weight: 700; color: #64748B; text-transform: uppercase; letter-spacing: 0.06em; }
  .form-label .req { color: #EF4444; margin-left: 3px; }
  .form-input, .form-select {
    font-family: 'DM Sans', sans-serif; font-size: 13px; color: #0F172A;
    background: #fff; border: 1.5px solid #E2E8F0; border-radius: 9px;
    padding: 10px 13px; width: 100%; outline: none;
    transition: border 0.15s, box-shadow 0.15s;
  }
  .form-input:focus { border-color: #2563EB; box-shadow: 0 0 0 3px rgba(37,99,235,0.10); }
  .form-input.error { border-color: #EF4444; box-shadow: 0 0 0 3px rgba(239,68,68,0.08); }
  .form-input.success { border-color: #10B981; }
  .form-input:disabled { background: #F1F5F9; color: #94A3B8; cursor: not-allowed; }
  .form-input-wrap { position: relative; }
  .input-icon-left  { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #94A3B8; pointer-events: none; display:flex; }
  .input-icon-right { position: absolute; right: 11px; top: 50%; transform: translateY(-50%); cursor: pointer; color: #94A3B8; display:flex; background:none; border:none; padding:2px; }
  .form-input.has-icon-left  { padding-left: 34px; }
  .form-input.has-icon-right { padding-right: 34px; }
  .field-error   { font-size: 11px; color: #EF4444; font-weight: 500; margin-top: 2px; display: flex; align-items: center; gap: 3px; }
  .field-success { font-size: 11px; color: #10B981; font-weight: 500; margin-top: 2px; display: flex; align-items: center; gap: 3px; }

  /* ── PASSWORD STRENGTH ── */
  .pw-strength-row { display: flex; gap: 3px; margin-top: 6px; }
  .pw-strength-bar { height: 3px; flex: 1; border-radius: 4px; background: #E2E8F0; transition: background 0.2s; }
  .pw-strength-label { font-size: 10px; font-weight: 700; margin-top: 3px; }

  @media (max-width: 700px) {
    .kpi-row { grid-template-columns: 1fr; }
    .form-grid-2 { grid-template-columns: 1fr; }
  }
`;

// ─── SVG Icons ───────────────────────────────────────────────────────────────
const IcoPlus     = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IcoEdit     = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const IcoTrash    = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>;
const IcoSearch   = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const IcoX        = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IcoEye      = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const IcoEyeOff   = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
const IcoLock     = () => <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const IcoTrend    = () => <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;
const IcoUsers    = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const IcoCheck    = () => <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>;
const IcoWarn     = () => <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
const IcoBlock    = () => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>;

// ─── Tiny helpers ─────────────────────────────────────────────────────────────
const AC = ["#2563EB","#7C3AED","#059669","#D97706","#DC2626","#0891B2"];
const avatarColor = n => AC[(n?.charCodeAt(0) || 0) % AC.length];

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={`toast toast-${type}`}>
      {type === "success" ? <IcoCheck /> : <IcoWarn />} {msg}
    </div>
  );
}

function useToast() {
  const [toast, setToast] = useState(null);
  const notify = useCallback((msg, type = "success") => setToast({ msg, type, key: Date.now() }), []);
  return { toast, notify, clearToast: () => setToast(null) };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ── Field Helper Component (defined outside Users to preserve DOM node identity and input focus) ──
function F({ label, req, err, ok, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}{req && <span className="req">*</span>}</label>
      {children}
      {err && <div className="field-error"><IcoWarn /> {err}</div>}
      {ok  && !err && <div className="field-success"><IcoCheck /> Looks good</div>}
    </div>
  );
}

const EMPTY_FORM = { 
  first_name: "", last_name: "", email: "", username: "", mob_no: "", new_password: "", confirm_password: "", 
  level: "", roleMasterId: "", department: "", isSupplier: false, isDealer: false, serviceEngineer: false, isServiceUser: false,
  isDeliveryBoy: false, vehicleType: "BIKE", vehicleNumber: "", drivingLicenseNumber: "", baseLocation: "",
  deliveryZoneId: "", deliverySupervisor: "", emergencyContact: "", joiningDate: "", availabilityStatus: "ONLINE",
  documentVerificationStatus: "PENDING", profilePhoto: "", drivingLicenseDoc: "", vehicleRcDoc: "", identityDoc: ""
};
const EMPTY_ERR  = { first_name: "", last_name: "", email: "", username: "", mob_no: "", new_password: "", confirm_password: "" };

export default function Users() {
  const navigate = useNavigate();
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [search,  setSearch]  = useState("");
  const [page,    setPage]    = useState(0);
  const [rpp,     setRpp]     = useState(10);

  // Modals
  const [formOpen,  setFormOpen]  = useState(false);
  const [delOpen,   setDelOpen]   = useState(false);
  const [unAuthOpen,setUnAuthOpen]= useState(false);
  const [delId,     setDelId]     = useState(null);
  const [editing,   setEditing]   = useState(null);
  const [saving,    setSaving]    = useState(false);

  // Form state
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [errors,  setErrors]  = useState(EMPTY_ERR);
  const [touched, setTouched] = useState({});
  const [showPw,  setShowPw]  = useState(false);
  const [showCpw, setShowCpw] = useState(false);

  // Role / Level / Department / Supplier masters
  const [roleOptions,       setRoleOptions]       = useState([]);
  const [levelOptions,      setLevelOptions]      = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [supplierOptions,   setSupplierOptions]   = useState([]);
  const [zoneOptions,       setZoneOptions]       = useState([]);
  const [uploadingDoc,      setUploadingDoc]      = useState(false);

  // Employee photo
  const [photoFile,    setPhotoFile]    = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  const handleDocUpload = async (field, file) => {
    if (!file) return;
    setUploadingDoc(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/api/delivery/upload?category=docs", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res?.data?.fileUrl) {
        setForm(f => ({ ...f, [field]: res.data.fileUrl }));
        notify("Document uploaded successfully!");
      }
    } catch (e) {
      notify("Document upload failed: " + (e?.response?.data?.message || e.message), "error");
    } finally {
      setUploadingDoc(false);
    }
  };

  const { toast, notify, clearToast } = useToast();
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  // Enterprise Overview & User 360 state
  const [overviewStats, setOverviewStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [orgFilter, setOrgFilter] = useState("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [profile360User, setProfile360User] = useState(null);

  const accountId    = localStorage.getItem("accountId") || "";
  const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
  const isAdmin      = isCurrentUserAdmin();

  // ── Load users & overview stats ──
  const load = useCallback(async () => {
    setLoading(true);
    setStatsLoading(true);
    try {
      const toList = d => Array.isArray(d) ? d : Array.isArray(d?.users) ? d.users : Array.isArray(d?.content) ? d.content : [];
      const endpoint = (isSuperAdmin || !accountId)
        ? `/api/manage-users/my-org?_t=${Date.now()}`
        : `/api/manage-users/${accountId}?_t=${Date.now()}`;
      const statsEndpoint = (isSuperAdmin || !accountId)
        ? `/api/manage-users/overview-stats?_t=${Date.now()}`
        : `/api/manage-users/overview-stats?accountId=${accountId}&_t=${Date.now()}`;

      const [r, sr] = await Promise.allSettled([api.get(endpoint), api.get(statsEndpoint)]);
      setUsers(r.status === "fulfilled" ? toList(r.value.data) : []);
      setOverviewStats(sr.status === "fulfilled" ? sr.value.data : null);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
      setStatsLoading(false);
    }
  }, [accountId, isSuperAdmin]);

  useEffect(() => { load(); }, [load]);

  const DEFAULT_ROLES = [
    { id: 1, name: "Admin" },
    { id: 2, name: "Manager" },
    { id: 3, name: "Sales Executive" },
    { id: 4, name: "Support Rep" },
    { id: 5, name: "Accountant" },
    { id: 6, name: "RIS_USERS" }
  ];

  const DEFAULT_LEVELS = [
    { id: 1, name: "Level 1" },
    { id: 2, name: "Level 2" },
    { id: 3, name: "Level 3" },
    { id: 4, name: "Level 4" },
    { id: 5, name: "Level 5" }
  ];

  const DEFAULT_DEPARTMENTS = [
    { id: 1, departmentName: "Sales", departmentCode: "DEPT-101" },
    { id: 2, departmentName: "Operations", departmentCode: "DEPT-102" },
    { id: 3, departmentName: "Marketing", departmentCode: "DEPT-103" },
    { id: 4, departmentName: "IT / Tech", departmentCode: "DEPT-104" },
    { id: 5, departmentName: "HR & Admin", departmentCode: "DEPT-105" }
  ];

  useEffect(() => {
    const fetchMasterOptions = async () => {
      try {
        let r = await api.get("/RoleMaster/active");
        let data = Array.isArray(r.data) ? r.data : [];
        if (data.length === 0) {
          let r2 = await api.get("/RoleMaster");
          data = Array.isArray(r2.data) ? r2.data : [];
        }
        setRoleOptions(data.length > 0 ? data : DEFAULT_ROLES);
      } catch {
        setRoleOptions(DEFAULT_ROLES);
      }

      try {
        let l = await api.get("/LevelMaster/active");
        let data = Array.isArray(l.data) ? l.data : [];
        if (data.length === 0) {
          let l2 = await api.get("/LevelMaster");
          data = Array.isArray(l2.data) ? l2.data : [];
        }
        setLevelOptions(data.length > 0 ? data : DEFAULT_LEVELS);
      } catch {
        setLevelOptions(DEFAULT_LEVELS);
      }

      try {
        let d = await api.get("/api/department/active");
        let data = Array.isArray(d.data) ? d.data : [];
        if (data.length === 0) {
          let d2 = await api.get("/api/department");
          data = Array.isArray(d2.data) ? d2.data : [];
        }
        setDepartmentOptions(data.length > 0 ? data : DEFAULT_DEPARTMENTS);
      } catch {
        setDepartmentOptions(DEFAULT_DEPARTMENTS);
      }

      try {
        let s = await api.get("/inventory/suppliers");
        let data = Array.isArray(s.data) ? s.data : [];
        setSupplierOptions(data);
      } catch {
        setSupplierOptions([]);
      }

      try {
        let z = await api.get("/api/delivery/zones/active");
        let zdata = Array.isArray(z.data) ? z.data : [];
        setZoneOptions(zdata);
      } catch {
        setZoneOptions([]);
      }
    };

    fetchMasterOptions();
  }, []);

  // ── Validate single field ──
  const validateField = useCallback((name, value) => {
    const emails = users.map(u => (u.email || "").toLowerCase());
    const editingEmail = editing?.email || "";
    switch (name) {
      case "first_name":       return VALIDATORS.first_name(value);
      case "last_name":        return VALIDATORS.last_name(value);
      case "email":            return VALIDATORS.email(value, emails, editingEmail);
      case "username":         return VALIDATORS.username(value);
      case "mob_no":           return VALIDATORS.mob_no(value);
      case "new_password":     return VALIDATORS.new_password(value, !!editing);
      case "confirm_password": return VALIDATORS.confirm_password(value, form.new_password);
      case "supplierId":       return form.isSupplier && !value ? "Supplier selection is required" : "";
      default: return "";
    }
  }, [users, editing, form.new_password]);

  // ── Handle field change ──
  const handleChange = (name, value) => {
    setForm(f => ({ ...f, [name]: value }));
    setTouched(t => ({ ...t, [name]: true }));
    const err = validateField(name, value);
    setErrors(e => ({ ...e, [name]: err }));
    // re-validate confirm_password if password changes
    if (name === "new_password") {
      const cpErr = VALIDATORS.confirm_password(form.confirm_password, value);
      setErrors(e => ({ ...e, confirm_password: cpErr }));
    }
  };

  // ── Photo select ──
  const handlePhotoSelect = (file) => {
    if (!file) return;
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
      notify("Invalid file type. Allowed: JPG, JPEG, PNG, WEBP", "error");
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = e => setPhotoPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  // ── Validate all ──
  const validateAll = () => {
    const fields = ["first_name","last_name","email","username","mob_no","new_password","confirm_password"];
    const newErrors = {};
    fields.forEach(f => { newErrors[f] = validateField(f, form[f]); });
    setErrors(newErrors);
    setTouched(fields.reduce((a, f) => ({ ...a, [f]: true }), {}));
    return Object.values(newErrors).every(e => !e);
  };

  // ── Open Add (full-page redirect) ──
  const openAdd = () => {
    if (!isAdmin) { setUnAuthOpen(true); return; }
    navigate("/users/new");
  };

  // ── Open Edit (full-page redirect) ──
  const openEdit = (u) => {
    navigate(`/users/edit/${u.userId}`, { state: { user: u } });
  };

  // ── Legacy modal state kept inert ──
  const openEditLegacy_unused = (u) => {
    setEditing(u);
    // FIX: username sanitize — agar backend ne email ya invalid value store ki hai
    // toh username field blank rakho taaki validation fail na ho on open
    const rawUsername = u.username || "";
    const safeUsername = /^[a-zA-Z0-9_.]{3,30}$/.test(rawUsername) ? rawUsername : "";
    setForm({
      first_name:       u.fullName?.split(" ")[0] || "",
      last_name:        u.fullName?.split(" ").slice(1).join(" ") || "",
      email:            u.email || "",
      username:         safeUsername,
      mob_no:           u.mob_no != null ? String(u.mob_no) : "",
      new_password:     "",
      confirm_password: "",
      level:            u.level || "",
      roleMasterId:     u.roleMasterId != null ? String(u.roleMasterId) : "",
      department:       u.department || "",
      isSupplier:       Boolean(u.isSupplier === true || u.isSupplier === "true" || u.supplierId != null || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("SUPPLIER")))),
      isDealer:         Boolean(u.isDealer === true || u.isDealer === "true" || u.dealerId != null || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("DEALER")))),
      serviceEngineer:  Boolean(u.serviceEngineer === true || u.serviceEngineer === "true" || u.isServiceUser === true || u.isServiceUser === "true" || u.serviceManagementUser === true || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("SERVICE")))),
      isServiceUser:    Boolean(u.serviceEngineer === true || u.serviceEngineer === "true" || u.isServiceUser === true || u.isServiceUser === "true" || u.serviceManagementUser === true || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("SERVICE")))),
      isDeliveryBoy:    Boolean(u.isDeliveryBoy === true || u.isDeliveryBoy === "true" || u.deliveryBoyId != null || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("DELIVERY")))),
      vehicleType:      "BIKE",
      vehicleNumber:    "",
      drivingLicenseNumber: "",
      baseLocation:     "",
      deliveryZoneId:   "",
      deliverySupervisor: "",
      emergencyContact: "",
      joiningDate:      "",
      availabilityStatus: "ONLINE",
      documentVerificationStatus: "PENDING",
      profilePhoto:     "",
      drivingLicenseDoc: "",
      vehicleRcDoc:     "",
      identityDoc:      "",
    });
    setErrors(EMPTY_ERR);
    setTouched({});
    setShowPw(false); setShowCpw(false);
    setPhotoFile(null); setPhotoPreview(null);
    setFormOpen(true);

    if (u.userId) {
      api.get(`/api/delivery/boys/user/${u.userId}`).then(res => {
        if (res.data) {
          const d = res.data;
          setForm(prev => ({
            ...prev,
            isDeliveryBoy: true,
            vehicleType: d.vehicleType || "BIKE",
            vehicleNumber: d.vehicleNumber || "",
            drivingLicenseNumber: d.drivingLicenseNumber || "",
            baseLocation: d.baseLocation || "",
            deliveryZoneId: d.zoneId != null ? String(d.zoneId) : "",
            deliverySupervisor: d.supervisorName || "",
            emergencyContact: d.emergencyContact || "",
            joiningDate: d.joiningDate ? String(d.joiningDate).slice(0, 10) : "",
            availabilityStatus: d.availabilityStatus || "ONLINE",
            documentVerificationStatus: d.documentVerificationStatus || "PENDING",
            profilePhoto: d.profilePhoto || "",
            drivingLicenseDoc: d.drivingLicenseDoc || "",
            vehicleRcDoc: d.vehicleRcDoc || "",
            identityDoc: d.identityDoc || "",
          }));
        }
      }).catch(() => {});
    }
  };

  // ── Save ──
  const save = async () => {
    if (!validateAll()) return;
    setSaving(true);
    try {
      let targetUserId = editing?.userId;

      if (editing) {
        const payload = {
          fullName: (form.first_name + " " + form.last_name).trim(),
          email: form.email,
          mob_no: form.mob_no ? Number(form.mob_no) : null,
          username: form.username || "",
          level: form.level || null,
          roleMasterId: form.roleMasterId ? Number(form.roleMasterId) : null,
          department: form.department || null,
          isSupplier: form.isSupplier,
          isDealer: form.isDealer,
          serviceEngineer: form.serviceEngineer || form.isServiceUser,
          isServiceUser: form.serviceEngineer || form.isServiceUser,
          serviceManagementUser: form.serviceEngineer || form.isServiceUser,
          isDeliveryBoy: Boolean(form.isDeliveryBoy),
        };
        if (form.new_password?.trim()) payload.userPassw = form.new_password;
        await api.put(`/api/updateAppUserDto/${editing.userId}`, payload);
        notify("User updated successfully!");
      } else {
        const currentAccountId = localStorage.getItem("accountId") || accountId;
        const res = await api.post("/api/addOneAppUser", {
          account_id:       currentAccountId ? Number(currentAccountId) : null,
          accountId:        currentAccountId ? Number(currentAccountId) : null,
          first_name:       form.first_name,
          last_name:        form.last_name,
          email:            form.email,
          new_password:     form.new_password,
          confirm_password: form.confirm_password,
          mob_no:           form.mob_no ? Number(form.mob_no) : null,
          level:            form.level || null,
          roleMasterId:     form.roleMasterId ? Number(form.roleMasterId) : null,
          department:       form.department || null,
          isSupplier:       form.isSupplier,
          isDealer:         form.isDealer,
          serviceEngineer:  form.serviceEngineer || form.isServiceUser,
          isServiceUser:    form.serviceEngineer || form.isServiceUser,
          serviceManagementUser: form.serviceEngineer || form.isServiceUser,
          isDeliveryBoy:    Boolean(form.isDeliveryBoy),
        });
        targetUserId = res?.data?.userId;
        notify("User created successfully!");
      }

      // Sync Delivery Boy profile if enabled
      if (form.isDeliveryBoy && targetUserId) {
        try {
          await api.post("/api/delivery/boys", {
            userId: targetUserId,
            firstName: form.first_name,
            lastName: form.last_name,
            email: form.email,
            phone: form.mob_no,
            vehicleType: form.vehicleType,
            vehicleNumber: form.vehicleNumber,
            drivingLicenseNumber: form.drivingLicenseNumber,
            baseLocation: form.baseLocation,
            zoneId: form.deliveryZoneId ? Number(form.deliveryZoneId) : null,
            supervisorName: form.deliverySupervisor,
            emergencyContact: form.emergencyContact,
            joiningDate: form.joiningDate || null,
            availabilityStatus: form.availabilityStatus || "ONLINE",
            profilePhoto: form.profilePhoto || null,
            drivingLicenseDoc: form.drivingLicenseDoc || null,
            vehicleRcDoc: form.vehicleRcDoc || null,
            identityDoc: form.identityDoc || null,
            documentVerificationStatus: form.documentVerificationStatus || "PENDING",
          });
        } catch (err) {
          console.error("Delivery boy profile sync failed", err);
        }
      }

      // Upload employee photo, if one was selected, now that we have a userId
      if (photoFile && targetUserId) {
        setPhotoUploading(true);
        try {
          const fd = new FormData();
          fd.append("file", photoFile);
          await api.post(`/api/manage-users/${targetUserId}/upload-photo`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        } catch (e) {
          notify(e?.response?.data?.error || "Photo upload failed", "error");
        } finally {
          setPhotoUploading(false);
        }
      }

      setFormOpen(false);
      setPhotoFile(null); setPhotoPreview(null);
      load();
    } catch (e) {
      notify(e?.response?.data?.message || "Error saving user", "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ──
  const confirmDel = async () => {
    try {
      await api.delete(`/api/delete_usr/${delId}`);
      notify("User deleted successfully!");
      load();
    } catch (e) {
      notify(e?.response?.data?.message || "Delete failed", "error");
    } finally {
      setDelOpen(false); setDelId(null);
    }
  };

  // ── Derived values ──
  const thirtyDaysAgoMs = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (u.fullName || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.username || "").toLowerCase().includes(q);
    if (!matchSearch) return false;

    const uStatus = u.statusCategory || (u.isBlocked ? "LOCKED" : (!u.active ? "INACTIVE" : "ACTIVE"));
    if (statusFilter === "RECENT") {
      if (!u.createdate || new Date(u.createdate).getTime() < thirtyDaysAgoMs) return false;
    } else if (statusFilter !== "ALL" && uStatus !== statusFilter) {
      return false;
    }

    const uRole = u.roleMasterName || u.usrGrpName || "Unassigned";
    if (roleFilter !== "ALL" && uRole !== roleFilter) return false;

    const uDept = u.department || "Unassigned";
    if (deptFilter !== "ALL" && uDept !== deptFilter) return false;

    const uOrg = u.account?.companyName || u.account?.workspace || "Unassigned";
    if (orgFilter !== "ALL" && uOrg !== orgFilter) return false;

    return true;
  });
  const paged = filtered.slice(page * rpp, page * rpp + rpp);
  const str   = pwStrength(form.new_password);
  const distinctRoles = Array.from(new Set(users.map(u => u.roleMasterName || u.usrGrpName || "Unassigned")));
  const distinctDepts = Array.from(new Set(users.map(u => u.department || "Unassigned")));
  const distinctOrgs = Array.from(new Set(users.map(u => u.account?.companyName || u.account?.workspace || "Unassigned")));

  // ── Field props helper ──
  const fProps = (name) => ({
    err: touched[name] && errors[name],
    ok: touched[name] && !errors[name] && form[name]
  });

  const inputClass = (name) =>
    `form-input${touched[name] && errors[name] ? " error" : ""}${touched[name] && !errors[name] && form[name] ? " success" : ""}`;

  return (
    <>
      <style>{css}</style>
      <div className="app">

        {/* ── Header Banner ── */}
        <div className="header-banner">
          <div className="header-left">
            <div className="header-icon-wrap">👥</div>
            <div>
              <div className="header-title">Users</div>
              <div className="header-sub">Manage all CRM users &amp; access</div>
            </div>
          </div>
          <button className="btn-new" onClick={openAdd}><IcoPlus /> Add User</button>
        </div>

        {/* ── Enterprise User Overview Dashboard ── */}
        <UserOverviewPanel
          stats={overviewStats}
          loading={statsLoading}
          activeStatusFilter={statusFilter}
          onSelectKpiFilter={(k) => { setStatusFilter(k); setPage(0); }}
          onOpenUser360={(uid) => {
            const found = users.find(x => x.userId === uid);
            if (found) setProfile360User(found);
          }}
        />

        {/* ── Main Card ── */}
        <div className="main-card">
          <div className="card-toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
            <div className="toolbar-left">
              <span style={{ color: "#2563EB", display:"flex" }}><IcoUsers /></span>
              <span className="toolbar-title">User Directory</span>
              <span className="count-badge">{filtered.length}</span>
              {statusFilter !== "ALL" && (
                <button
                  type="button"
                  onClick={() => { setStatusFilter("ALL"); setPage(0); }}
                  style={{
                    background: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE",
                    borderRadius: 99, padding: "2px 10px", fontSize: 11, fontWeight: 700,
                    cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4
                  }}
                >
                  Status: {statusFilter} <LucideX size={12} />
                </button>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setFiltersOpen(f => !f)}
                style={{
                  background: filtersOpen ? "#EFF6FF" : "#F8FAFC",
                  color: filtersOpen ? "#2563EB" : "#475569",
                  border: "1.5px solid #E2E8F0",
                  borderRadius: 9, padding: "7px 12px", fontSize: 12.5, fontWeight: 700,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit"
                }}
              >
                <SlidersHorizontal size={14} /> Filters
              </button>
              <div className="search-wrap">
                <span className="search-icon"><IcoSearch /></span>
                <input className="search-input" placeholder="Search name, email, username…" value={search}
                  onChange={e => { setSearch(e.target.value); setPage(0); }} />
              </div>
            </div>
          </div>

          {/* Collapsible Advanced Filter Bar */}
          {filtersOpen && (
            <div style={{ padding: "12px 20px", background: "#F8FAFC", borderBottom: "1px solid #E2E8F0", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <select className="rpp-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0); }}>
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="PENDING">Pending Invitation</option>
                <option value="LOCKED">Locked</option>
                <option value="RECENT">Recently Added (30d)</option>
              </select>
              <select className="rpp-select" value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(0); }}>
                <option value="ALL">All Roles</option>
                {distinctRoles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <select className="rpp-select" value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(0); }}>
                <option value="ALL">All Departments</option>
                {distinctDepts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select className="rpp-select" value={orgFilter} onChange={e => { setOrgFilter(e.target.value); setPage(0); }}>
                <option value="ALL">All Organizations</option>
                {distinctOrgs.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              {(statusFilter !== "ALL" || roleFilter !== "ALL" || deptFilter !== "ALL" || orgFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => { setStatusFilter("ALL"); setRoleFilter("ALL"); setDeptFilter("ALL"); setOrgFilter("ALL"); setPage(0); }}
                  style={{ background: "none", border: "none", color: "#2563EB", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                >
                  Clear All
                </button>
              )}
            </div>
          )}

          {loading ? <div className="spinner-wrap"><div className="spinner" /></div> : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Username</th>
                    <th>Mobile</th>
                    <th className="right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.length === 0 ? (
                    <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon">👤</div>No users found</div></td></tr>
                  ) : paged.map(u => (
                    <tr key={u.userId}>
                      <td>
                        <div className="user-cell">
                          <div className="avatar" style={{ background: avatarColor(u.fullName), overflow: "hidden", padding: 0 }}>
                            {u.empPhotoUrl ? (
                              <img src={empPhotoUrl(u.empPhotoUrl)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              (u.fullName || "?").charAt(0).toUpperCase()
                            )}
                          </div>
                          <div>
                            <div
                              className="user-name"
                              style={{ cursor: "pointer", color: "#0F172A" }}
                              onClick={() => setProfile360User(u)}
                              title="Open User 360 · Security & Audit"
                            >
                              {u.fullName}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
                              {u.isBlocked ? (
                                <span style={{ display: "inline-flex", background: "#FEE2E2", color: "#B91C1C", fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 5 }}>Locked</span>
                              ) : !u.active ? (
                                <span style={{ display: "inline-flex", background: "#F1F5F9", color: "#475569", fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 5 }}>Inactive</span>
                              ) : (
                                <span className="active-badge">Active</span>
                              )}
                              {(u.isSupplier || u.supplierId) && (
                                <span style={{
                                  display: "inline-flex", alignItems: "center", gap: 3,
                                  background: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE",
                                  padding: "1px 7px", borderRadius: 6, fontSize: 11, fontWeight: 700
                                }}>
                                  🏭 Supplier User
                                </span>
                              )}
                              {(u.isDealer || u.dealerId) && (
                                <span style={{
                                  display: "inline-flex", alignItems: "center", gap: 3,
                                  background: "#FDF2F8", color: "#9D174D", border: "1px solid #FBCFE8",
                                  padding: "1px 7px", borderRadius: 6, fontSize: 11, fontWeight: 700
                                }}>
                                  🏢 Dealer User
                                </span>
                              )}
                              {(u.serviceEngineer || u.isServiceUser) && (
                                <span style={{
                                  display: "inline-flex", alignItems: "center", gap: 3,
                                  background: "#F0FDF4", color: "#166534", border: "1px solid #BBF7D0",
                                  padding: "1px 7px", borderRadius: 6, fontSize: 11, fontWeight: 700
                                }}>
                                  🔧 Service Engineer
                                </span>
                              )}
                              {(u.isDeliveryBoy || u.deliveryBoyId) && (
                                <span style={{
                                  display: "inline-flex", alignItems: "center", gap: 3,
                                  background: "#EEF2FF", color: "#4338CA", border: "1px solid #C7D2FE",
                                  padding: "1px 7px", borderRadius: 6, fontSize: 11, fontWeight: 700
                                }}>
                                  🛵 Delivery Boy
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: "#475569" }}>{u.email}</td>
                      <td><span className="username-tag mono">@{u.username}</span></td>
                      <td style={{ color: "#475569" }}>{u.mob_no || "—"}</td>
                      <td className="td-right">
                        <div className="actions-cell">
                          <button
                            className="btn-icon-sm sec"
                            title="User 360 · Security & Audit Logs"
                            style={{ color: "#2563EB" }}
                            onClick={() => setProfile360User(u)}
                          >
                            <Shield size={14} />
                          </button>
                          <AuditWhoButton iconSize={14} style={{ width: 28, height: 28 }} onClick={() => setWhoModalRecord(u)} />
                          <button className="btn-icon-sm edit" title="Edit" onClick={() => openEdit(u)}>
                            <IcoEdit />
                          </button>
                          <button className="btn-icon-sm del" title="Delete"
                            style={{ color: "#DC2626" }}
                            onClick={() => { setDelId(u.userId); setDelOpen(true); }}>
                            <IcoTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="pagination">
            <div className="pagination-info">
              Showing {Math.min(page * rpp + 1, filtered.length)}–{Math.min(page * rpp + rpp, filtered.length)} of {filtered.length}
              &nbsp;&nbsp;
              <select className="rpp-select" value={rpp} onChange={e => { setRpp(+e.target.value); setPage(0); }}>
                {[10, 25, 50].map(n => <option key={n} value={n}>{n} / page</option>)}
              </select>
            </div>
            <div className="pagination-controls">
              <button className="page-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
              {Array.from({ length: Math.ceil(filtered.length / rpp) }, (_, i) => (
                <button key={i} className={`page-btn${i === page ? " active" : ""}`} onClick={() => setPage(i)}>
                  {i + 1}
                </button>
              )).slice(Math.max(0, page - 1), page + 4)}
              <button className="page-btn" disabled={page >= Math.ceil(filtered.length / rpp) - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          </div>
        </div>

        {/* ─────────── ADD / EDIT MODAL ─────────── */}
        {formOpen && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setFormOpen(false)}>
            <div className="modal-box">
              {/* Gradient header */}
              <div className="modal-header-gradient">
                <div className="modal-header-left">
                  <div className="modal-icon-wrap">👥</div>
                  <div>
                    <div className="modal-title">{editing ? "Edit User" : "Create New User"}</div>
                    <div className="modal-sub">{editing ? "Update user profile" : "Register a new CRM user"}</div>
                  </div>
                </div>
                <button className="modal-close-btn" onClick={() => setFormOpen(false)}><IcoX /></button>
              </div>

              {/* Body */}
              <div className="modal-body">
                <div className="section-divider blue">Profile <span /></div>

                {/* Employee photo upload */}
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label className="form-label">Employee Photo</label>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{
                      width: 64, height: 64, borderRadius: "50%", overflow: "hidden",
                      background: "#EEF2F7", display: "flex", alignItems: "center", justifyContent: "center",
                      border: "2px solid #E2E8F0", flexShrink: 0,
                    }}>
                      {photoPreview || (editing && empPhotoUrl(editing.empPhotoUrl)) ? (
                        <img
                          src={photoPreview || empPhotoUrl(editing.empPhotoUrl)}
                          alt="Employee"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <span style={{ fontSize: 22, color: "#94A3B8" }}>
                          {(form.first_name || "?").charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <label className="btn-outline" style={{ display: "inline-flex", cursor: "pointer", fontSize: 12 }}>
                        {photoUploading ? "Uploading…" : "Choose Photo"}
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          style={{ display: "none" }}
                          onChange={e => handlePhotoSelect(e.target.files?.[0])}
                        />
                      </label>
                      <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 6 }}>
                        JPG, PNG or WEBP
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-grid-2">
                  <F label="First Name" req {...fProps("first_name")}>
                    <input className={inputClass("first_name")} placeholder="e.g. Rahul"
                      value={form.first_name}
                      onChange={e => handleChange("first_name", e.target.value)}
                      onBlur={() => setTouched(t => ({ ...t, first_name: true }))} />
                  </F>
                  <F label="Last Name" req {...fProps("last_name")}>
                    <input className={inputClass("last_name")} placeholder="e.g. Sharma"
                      value={form.last_name}
                      onChange={e => handleChange("last_name", e.target.value)}
                      onBlur={() => setTouched(t => ({ ...t, last_name: true }))} />
                  </F>
                </div>

                <div className="form-grid-2">
                  <F label="Email Address" req {...fProps("email")}>
                    <input className={inputClass("email")} placeholder="user@example.com" type="email"
                      value={form.email}
                      onChange={e => handleChange("email", e.target.value)}
                      onBlur={() => setTouched(t => ({ ...t, email: true }))} />
                  </F>
                  <F label="Username" {...fProps("username")}>
                    <input className={inputClass("username")} placeholder="Optional"
                      value={form.username}
                      onChange={e => handleChange("username", e.target.value)}
                      onBlur={() => setTouched(t => ({ ...t, username: true }))} />
                  </F>
                </div>

                <div className="section-divider" style={{ marginTop: 4 }}>Role &amp; Level <span /></div>

                <div className="form-grid-2">
                  <F label="Role" {...fProps("roleMasterId")}>
                    <select className="form-input" value={form.roleMasterId || ""}
                      onChange={e => handleChange("roleMasterId", e.target.value)}>
                      <option value="">Select role</option>
                      {roleOptions.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                    </select>
                  </F>
                  <F label="Level" {...fProps("level")}>
                    <select className="form-input" value={form.level || ""}
                      onChange={e => handleChange("level", e.target.value)}>
                      <option value="">Select level</option>
                      {levelOptions.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                    </select>
                  </F>
                </div>

                <div className="form-grid-2" style={{ marginTop: 12 }}>
                  <F label="Department" {...fProps("department")}>
                    <select className="form-input" value={form.department || ""}
                      onChange={e => handleChange("department", e.target.value)}>
                      <option value="">Select department</option>
                      {departmentOptions.map(d => (
                        <option key={d.id} value={d.departmentName}>{d.departmentName} ({d.departmentCode})</option>
                      ))}
                    </select>
                  </F>
                </div>

                <div className="section-divider" style={{ marginTop: 12 }}>User Capabilities & Attributes <span /></div>

                <div className="form-grid-2" style={{ marginBottom: 12 }}>
                  <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "12px 16px", background: "#F8FAFC", borderRadius: 10,
                    border: "1px solid #E2E8F0"
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>Supplier User</div>
                      <div style={{ fontSize: 11, color: "#64748B" }}>Enable this toggle to flag this account as a Supplier user</div>
                    </div>
                    <label style={{ position: "relative", display: "inline-block", width: 44, height: 24, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={!!form.isSupplier}
                        onChange={e => setForm(f => ({ ...f, isSupplier: e.target.checked }))}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: "absolute", inset: 0, backgroundColor: form.isSupplier ? "#2563EB" : "#CBD5E1",
                        borderRadius: 24, transition: "0.2s"
                      }}>
                        <span style={{
                          position: "absolute", height: 18, width: 18, left: form.isSupplier ? 22 : 3, bottom: 3,
                          backgroundColor: "#FFFFFF", borderRadius: "50%", transition: "0.2s"
                        }} />
                      </span>
                    </label>
                  </div>

                  <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "12px 16px", background: "#F8FAFC", borderRadius: 10,
                    border: "1px solid #E2E8F0"
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>Dealer User</div>
                      <div style={{ fontSize: 11, color: "#64748B" }}>Enable this toggle to flag this account as a Dealer user</div>
                    </div>
                    <label style={{ position: "relative", display: "inline-block", width: 44, height: 24, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={!!form.isDealer}
                        onChange={e => setForm(f => ({ ...f, isDealer: e.target.checked }))}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: "absolute", inset: 0, backgroundColor: form.isDealer ? "#2563EB" : "#CBD5E1",
                        borderRadius: 24, transition: "0.2s"
                      }}>
                        <span style={{
                          position: "absolute", height: 18, width: 18, left: form.isDealer ? 22 : 3, bottom: 3,
                          backgroundColor: "#FFFFFF", borderRadius: "50%", transition: "0.2s"
                        }} />
                      </span>
                    </label>
                  </div>

                  <div style={{
                    gridColumn: "1 / -1",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "12px 16px", background: "#F8FAFC", borderRadius: 10,
                    border: "1px solid #E2E8F0"
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>Service Engineer</div>
                      <div style={{ fontSize: 11, color: "#64748B" }}>Enable this toggle to identify this user as a Service Engineer.</div>
                    </div>
                    <label style={{ position: "relative", display: "inline-block", width: 44, height: 24, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={!!(form.serviceEngineer || form.isServiceUser)}
                        onChange={e => setForm(f => ({ ...f, serviceEngineer: e.target.checked, isServiceUser: e.target.checked }))}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: "absolute", inset: 0, backgroundColor: (form.serviceEngineer || form.isServiceUser) ? "#2563EB" : "#CBD5E1",
                        borderRadius: 24, transition: "0.2s"
                      }}>
                        <span style={{
                          position: "absolute", height: 18, width: 18, left: (form.serviceEngineer || form.isServiceUser) ? 22 : 3, bottom: 3,
                          backgroundColor: "#FFFFFF", borderRadius: "50%", transition: "0.2s"
                        }} />
                      </span>
                    </label>
                  </div>

                  {/* Delivery Boy Toggle */}
                  <div style={{
                    gridColumn: "1 / -1",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "12px 16px", background: "#EEF2FF", borderRadius: 10,
                    border: "1px solid #C7D2FE"
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#3730A3" }}>🛵 Delivery Boy</div>
                      <div style={{ fontSize: 11, color: "#6366F1" }}>Enable this toggle to flag this account as an eCommerce Delivery Boy partner</div>
                    </div>
                    <label style={{ position: "relative", display: "inline-block", width: 44, height: 24, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={!!form.isDeliveryBoy}
                        onChange={e => setForm(f => ({ ...f, isDeliveryBoy: e.target.checked }))}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: "absolute", inset: 0, backgroundColor: form.isDeliveryBoy ? "#4F46E5" : "#CBD5E1",
                        borderRadius: 24, transition: "0.2s"
                      }}>
                        <span style={{
                          position: "absolute", height: 18, width: 18, left: form.isDeliveryBoy ? 22 : 3, bottom: 3,
                          backgroundColor: "#FFFFFF", borderRadius: "50%", transition: "0.2s"
                        }} />
                      </span>
                    </label>
                  </div>

                  {/* Dynamic Delivery Boy Information & Documents */}
                  {form.isDeliveryBoy && (
                    <>
                      <div style={{ gridColumn: "1 / -1", marginTop: 8 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                          Delivery Boy Information
                        </div>
                      </div>

                      <F label="Vehicle Type">
                        <select className="form-select" value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}>
                          <option value="BIKE">Motorcycle / Bike</option>
                          <option value="SCOOTER">Scooter / Moped</option>
                          <option value="VAN">Delivery Van / Truck</option>
                          <option value="OTHER">Other Vehicle</option>
                        </select>
                      </F>

                      <F label="Vehicle Number">
                        <input className="form-input" placeholder="e.g. MH-02-AB-1234" value={form.vehicleNumber}
                          onChange={e => setForm(f => ({ ...f, vehicleNumber: e.target.value.toUpperCase() }))} />
                      </F>

                      <F label="Driving License Number">
                        <input className="form-input" placeholder="e.g. DL-0420110012345" value={form.drivingLicenseNumber}
                          onChange={e => setForm(f => ({ ...f, drivingLicenseNumber: e.target.value.toUpperCase() }))} />
                      </F>

                      <F label="Base Location">
                        <input className="form-input" placeholder="e.g. Central Hub / Andheri West" value={form.baseLocation}
                          onChange={e => setForm(f => ({ ...f, baseLocation: e.target.value }))} />
                      </F>

                      <F label="Delivery Zone / Service Area">
                        <select className="form-select" value={form.deliveryZoneId} onChange={e => setForm(f => ({ ...f, deliveryZoneId: e.target.value }))}>
                          <option value="">Select Zone / All Zones</option>
                          {zoneOptions.map(z => (
                            <option key={z.id} value={z.id}>{z.zoneName} ({z.zoneCode}) - {z.city || ""}</option>
                          ))}
                        </select>
                      </F>

                      <F label="Supervisor / Report To">
                        <input className="form-input" placeholder="e.g. Dispatch Manager" value={form.deliverySupervisor}
                          onChange={e => setForm(f => ({ ...f, deliverySupervisor: e.target.value }))} />
                      </F>

                      <F label="Emergency Contact">
                        <input className="form-input" placeholder="e.g. 9876543210" value={form.emergencyContact}
                          onChange={e => setForm(f => ({ ...f, emergencyContact: e.target.value }))} />
                      </F>

                      <F label="Joining Date">
                        <input type="date" className="form-input" value={form.joiningDate}
                          onChange={e => setForm(f => ({ ...f, joiningDate: e.target.value }))} />
                      </F>

                      <F label="Availability Status">
                        <select className="form-select" value={form.availabilityStatus} onChange={e => setForm(f => ({ ...f, availabilityStatus: e.target.value }))}>
                          <option value="ONLINE">Online (Available)</option>
                          <option value="ON_DUTY">On Duty (Executing Order)</option>
                          <option value="OFFLINE">Offline</option>
                        </select>
                      </F>

                      <F label="Document Verification Status">
                        <select className="form-select" value={form.documentVerificationStatus} onChange={e => setForm(f => ({ ...f, documentVerificationStatus: e.target.value }))}>
                          <option value="PENDING">PENDING</option>
                          <option value="VERIFIED">VERIFIED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </F>

                      <div style={{ gridColumn: "1 / -1", marginTop: 8 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                          Documents &amp; Verification Uploads
                        </div>
                      </div>

                      <div style={{ padding: "10px 14px", background: "#F8FAFC", borderRadius: 8, border: "1px dashed #CBD5E1" }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#1E293B", marginBottom: 4 }}>Driving License Doc</div>
                        <input type="file" accept="image/*,.pdf" onChange={e => handleDocUpload("drivingLicenseDoc", e.target.files[0])} />
                        {form.drivingLicenseDoc && (
                          <div style={{ fontSize: 11, color: "#059669", marginTop: 4 }}>
                            ✓ Uploaded: <a href={form.drivingLicenseDoc} target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "underline" }}>View Document</a>
                          </div>
                        )}
                      </div>

                      <div style={{ padding: "10px 14px", background: "#F8FAFC", borderRadius: 8, border: "1px dashed #CBD5E1" }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#1E293B", marginBottom: 4 }}>Vehicle RC Document</div>
                        <input type="file" accept="image/*,.pdf" onChange={e => handleDocUpload("vehicleRcDoc", e.target.files[0])} />
                        {form.vehicleRcDoc && (
                          <div style={{ fontSize: 11, color: "#059669", marginTop: 4 }}>
                            ✓ Uploaded: <a href={form.vehicleRcDoc} target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "underline" }}>View Document</a>
                          </div>
                        )}
                      </div>

                      <div style={{ gridColumn: "1 / -1", padding: "10px 14px", background: "#F8FAFC", borderRadius: 8, border: "1px dashed #CBD5E1" }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#1E293B", marginBottom: 4 }}>Identity Document (Aadhaar / Passport / Voter ID)</div>
                        <input type="file" accept="image/*,.pdf" onChange={e => handleDocUpload("identityDoc", e.target.files[0])} />
                        {form.identityDoc && (
                          <div style={{ fontSize: 11, color: "#059669", marginTop: 4 }}>
                            ✓ Uploaded: <a href={form.identityDoc} target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "underline" }}>View Document</a>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="section-divider" style={{ marginTop: 4 }}>Contact &amp; Security <span /></div>

                <div className="form-grid-2">
                  <F label="Mobile Number" {...fProps("mob_no")}>
                    <input className={inputClass("mob_no")} placeholder="10-digit number"
                      value={form.mob_no}
                      onChange={e => handleChange("mob_no", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      onBlur={() => setTouched(t => ({ ...t, mob_no: true }))} />
                  </F>

                  <F label={editing ? "New Password (optional)" : "Password"} req={!editing} {...fProps("new_password")}>
                    <div className="form-input-wrap">
                      <span className="input-icon-left"><IcoLock /></span>
                      <input
                        className={`${inputClass("new_password")} has-icon-left has-icon-right`}
                        type={showPw ? "text" : "password"}
                        placeholder={editing ? "Leave blank to keep" : "Min 8 chars"}
                        value={form.new_password}
                        onChange={e => handleChange("new_password", e.target.value)}
                        onBlur={() => setTouched(t => ({ ...t, new_password: true }))} />
                      <button className="input-icon-right" type="button" onClick={() => setShowPw(p => !p)}>
                        {showPw ? <IcoEyeOff /> : <IcoEye />}
                      </button>
                    </div>
                    {/* Strength meter */}
                    {form.new_password && (
                      <>
                        <div className="pw-strength-row">
                          {[1,2,3,4].map(l => (
                            <div key={l} className="pw-strength-bar"
                              style={{ background: l <= str.level ? str.color : "#E2E8F0" }} />
                          ))}
                        </div>
                        <div className="pw-strength-label" style={{ color: str.color }}>{str.label}</div>
                      </>
                    )}
                  </F>
                </div>

                <div className="form-grid-2">
                  <F label="Confirm Password" req={!editing && !!form.new_password} {...fProps("confirm_password")}>
                    <div className="form-input-wrap">
                      <span className="input-icon-left"><IcoLock /></span>
                      <input
                        className={`${inputClass("confirm_password")} has-icon-left has-icon-right`}
                        type={showCpw ? "text" : "password"}
                        placeholder="Re-enter password"
                        value={form.confirm_password}
                        onChange={e => handleChange("confirm_password", e.target.value)}
                        onBlur={() => setTouched(t => ({ ...t, confirm_password: true }))} />
                      <button className="input-icon-right" type="button" onClick={() => setShowCpw(p => !p)}>
                        {showCpw ? <IcoEyeOff /> : <IcoEye />}
                      </button>
                    </div>
                  </F>
                  {/* empty cell to keep 2-col grid balanced */}
                  <div />
                </div>
              </div>

              {/* Footer */}
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setFormOpen(false)}>Cancel</button>
                <button className="btn-primary purple" onClick={save} disabled={saving}>
                  {saving ? "Saving…" : editing ? "Update User" : "Create User"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─────────── DELETE CONFIRM ─────────── */}
        {delOpen && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDelOpen(false)}>
            <div className="confirm-modal-box">
              <div className="confirm-body">
                <div className="confirm-icon-circle red">🗑️</div>
                <div className="confirm-title">Delete User?</div>
                <div className="confirm-desc">This action cannot be undone. The user will be permanently removed.</div>
              </div>
              <div className="confirm-footer">
                <button className="btn-outline" onClick={() => setDelOpen(false)}>Cancel</button>
                <button className="btn-primary red" onClick={confirmDel}>Delete</button>
              </div>
            </div>
          </div>
        )}

        {/* ─────────── NOT AUTHORIZED ─────────── */}
        {unAuthOpen && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setUnAuthOpen(false)}>
            <div className="confirm-modal-box">
              <div className="confirm-body">
                <div className="confirm-icon-circle amber">🚫</div>
                <div className="confirm-title">Not Authorized</div>
                <div className="confirm-desc">Only administrators can add new users. Please contact your admin.</div>
              </div>
              <div className="confirm-footer">
                <button className="btn-primary amber" style={{ flex: 1 }} onClick={() => setUnAuthOpen(false)}>OK, Got It</button>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast} />}
        <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
        <UserProfile360Modal
          user={profile360User}
          open={!!profile360User}
          onClose={() => setProfile360User(null)}
          onEditUser={openEdit}
          onRefreshDirectory={load}
          isAdmin={isAdmin}
          notify={notify}
        />
      </div>
    </>
  );
}