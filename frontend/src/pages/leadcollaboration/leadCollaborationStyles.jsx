import React from "react";

export const LeadCollaborationStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

    *, *::before, *::after { box-sizing: border-box; }
    
    .lc-wrap {
      padding: 28px;
      width: 100%;
      background: #EEF2F7;
      min-height: calc(100vh - 64px);
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      color: #0F172A;
    }

    /* ── HIGH LEVEL CUSTOMER LOGIN PAGE ── */
    .auth-page-wrap {
      min-height: 100vh;
      width: 100vw;
      background: linear-gradient(135deg, #0B132B 0%, #1C2541 40%, #0F2942 70%, #07111E 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      position: relative;
      overflow: hidden;
      font-family: 'DM Sans', sans-serif;
    }

    .auth-bg-circle-1 {
      position: absolute;
      top: -100px;
      right: -100px;
      width: 450px;
      height: 450px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(22, 82, 204, 0.35) 0%, rgba(22, 82, 204, 0) 70%);
      filter: blur(40px);
    }
    .auth-bg-circle-2 {
      position: absolute;
      bottom: -120px;
      left: -120px;
      width: 500px;
      height: 500px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0) 70%);
      filter: blur(50px);
    }

    /* ── ANIMATED FLOATING PARTICLES ── */
    .auth-particle {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      opacity: 0.6;
      animation: floatParticle 8s ease-in-out infinite alternate;
    }
    .auth-p1 { top: 15%; left: 8%; width: 10px; height: 10px; background: #60A5FA; box-shadow: 0 0 14px #60A5FA; animation-duration: 6s; }
    .auth-p2 { top: 68%; left: 16%; width: 14px; height: 14px; background: #34D399; box-shadow: 0 0 18px #34D399; animation-duration: 9s; animation-delay: 1s; }
    .auth-p3 { top: 22%; right: 12%; width: 12px; height: 12px; background: #818CF8; box-shadow: 0 0 16px #818CF8; animation-duration: 7s; animation-delay: 2s; }
    .auth-p4 { bottom: 18%; right: 10%; width: 16px; height: 16px; background: #F59E0B; box-shadow: 0 0 20px #F59E0B; animation-duration: 10s; animation-delay: 0.5s; }
    .auth-p5 { top: 48%; left: 4%; width: 8px; height: 8px; background: #EC4899; box-shadow: 0 0 12px #EC4899; animation-duration: 8s; animation-delay: 3s; }
    .auth-p6 { top: 78%; right: 28%; width: 10px; height: 10px; background: #38BDF8; box-shadow: 0 0 14px #38BDF8; animation-duration: 11s; animation-delay: 1.5s; }

    @keyframes floatParticle {
      0% { transform: translateY(0) translateX(0) scale(1); opacity: 0.35; }
      50% { transform: translateY(-28px) translateX(14px) scale(1.25); opacity: 0.85; }
      100% { transform: translateY(-55px) translateX(-14px) scale(0.9); opacity: 0.35; }
    }

    .auth-card-split {
      width: 100%;
      max-width: 920px;
      background: rgba(255, 255, 255, 0.98);
      border-radius: 24px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.1);
      display: flex;
      overflow: hidden;
      position: relative;
      z-index: 10;
      min-height: 540px;
    }

    .auth-card-left {
      flex: 1;
      background: linear-gradient(145deg, #0F2942 0%, #1652CC 60%, #1B6AE4 100%);
      padding: 44px;
      color: #FFFFFF;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }
    .auth-card-left::after {
      content: '';
      position: absolute;
      right: -40px;
      bottom: -40px;
      width: 220px;
      height: 220px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.07);
    }

    .auth-logo-badge {
      width: 48px;
      height: 48px;
      background: rgba(255, 255, 255, 0.18);
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.25);
      font-size: 22px;
      font-weight: 800;
      color: #FFFFFF;
      margin-bottom: 24px;
    }

    .auth-left-title {
      font-size: 32px;
      font-weight: 800;
      letter-spacing: -0.5px;
      line-height: 1.15;
      color: #FFFFFF;
    }
    .auth-left-sub {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.8);
      margin-top: 10px;
      line-height: 1.5;
    }

    .auth-ws-pill {
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.25);
      padding: 12px 18px;
      border-radius: 14px;
      margin-top: 20px;
      backdrop-filter: blur(4px);
    }
    .auth-ws-lbl {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.7);
    }
    .auth-ws-val {
      font-size: 15px;
      font-weight: 800;
      color: #FFFFFF;
      margin-top: 2px;
    }

    .auth-feat-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 24px;
    }
    .auth-feat-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13.5px;
      color: rgba(255, 255, 255, 0.95);
      font-weight: 600;
      line-height: 1.3;
    }

    .auth-card-right {
      flex: 1.1;
      padding: 48px;
      background: #FFFFFF;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .auth-right-hdr {
      margin-bottom: 28px;
    }
    .auth-right-title {
      font-size: 24px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.3px;
    }
    .auth-right-sub {
      font-size: 13px;
      color: #64748B;
      margin-top: 4px;
    }

    .auth-input-grp {
      margin-bottom: 20px;
    }
    .auth-input-lbl {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .auth-input-ctrl {
      width: 100%;
      padding: 14px 18px;
      border-radius: 12px;
      border: 1.5px solid #E2E8F0;
      background: #F8FAFC;
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      font-weight: 600;
      color: #0F172A;
      outline: none;
      transition: all 0.2s ease;
    }
    .auth-input-ctrl:focus {
      border-color: #1652CC;
      background: #FFFFFF;
      box-shadow: 0 0 0 4px rgba(22, 82, 204, 0.12);
    }

    .auth-btn-submit {
      width: 100%;
      padding: 14px;
      border-radius: 12px;
      background: linear-gradient(135deg, #1140A6 0%, #1652CC 100%);
      color: #FFFFFF;
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      font-weight: 800;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 16px rgba(22, 82, 204, 0.35);
      transition: all 0.2s ease;
      margin-top: 10px;
    }
    .auth-btn-submit:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(22, 82, 204, 0.45);
      background: linear-gradient(135deg, #0F3D96 0%, #1140A6 100%);
    }
    .auth-btn-submit:disabled {
      opacity: 0.65;
      cursor: not-allowed;
      transform: none;
    }

    .auth-alert-info {
      background: #E0F2FE;
      border-left: 4px solid #0284C7;
      color: #0369A1;
      padding: 12px 16px;
      border-radius: 10px;
      font-size: 12.5px;
      margin-bottom: 20px;
    }
    .auth-alert-error {
      background: #FEE2E2;
      border-left: 4px solid #EF4444;
      color: #991B1B;
      padding: 12px 16px;
      border-radius: 10px;
      font-size: 12.5px;
      margin-bottom: 20px;
    }

    /* Loading Spinner */
    .spinner-sm {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: #FFFFFF;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @media (max-width: 768px) {
      .auth-card-split {
        flex-direction: column;
      }
      .auth-card-left {
        padding: 32px;
      }
      .auth-card-right {
        padding: 32px;
      }
    }

    /* ── HEADER BANNER ── */
    .header-banner {
      background: linear-gradient(135deg, #1140A6 0%, #1652CC 40%, #1B6AE4 70%, #0F3D96 100%);
      border-radius: 16px;
      padding: 28px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
      margin-bottom: 24px;
      box-shadow: 0 8px 32px rgba(17, 64, 166, 0.30);
    }
    .header-banner::before {
      content: '';
      position: absolute;
      top: -60px; right: -60px;
      width: 220px; height: 220px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.06);
    }
    .header-banner::after {
      content: '';
      position: absolute;
      bottom: -40px; right: 120px;
      width: 140px; height: 140px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.04);
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .header-icon-wrap {
      width: 52px;
      height: 52px;
      background: rgba(255, 255, 255, 0.15);
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #FFFFFF;
      font-size: 24px;
    }
    .header-title {
      font-size: 22px;
      font-weight: 800;
      color: #FFFFFF;
      letter-spacing: -0.3px;
      line-height: 1.2;
    }
    .header-sub {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.75);
      margin-top: 3px;
    }
    .btn-new {
      background: #FFFFFF;
      color: #1140A6;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      font-weight: 700;
      padding: 10px 20px;
      border-radius: 10px;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.18s ease;
      position: relative;
      z-index: 1;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
    }
    .btn-new:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
    }

    /* ── KPI CARDS ROW ── */
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 14px;
      margin-bottom: 24px;
    }
    @media (max-width: 1400px) {
      .kpi-row { grid-template-columns: repeat(3, 1fr); }
    }
    @media (max-width: 768px) {
      .kpi-row { grid-template-columns: repeat(2, 1fr); }
    }
    .kpi-card {
      border-radius: 14px;
      padding: 20px 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }
    .kpi-card.blue {
      background: linear-gradient(135deg, #1652CC, #1B72F0);
      box-shadow: 0 4px 20px rgba(22, 82, 204, 0.30);
    }
    .kpi-card.green {
      background: linear-gradient(135deg, #059669, #10B981);
      box-shadow: 0 4px 20px rgba(5, 150, 105, 0.28);
    }
    .kpi-card.amber {
      background: linear-gradient(135deg, #D97706, #F59E0B);
      box-shadow: 0 4px 20px rgba(217, 119, 6, 0.28);
    }
    .kpi-card.slate {
      background: linear-gradient(135deg, #475569, #64748B);
      box-shadow: 0 4px 20px rgba(71, 85, 105, 0.22);
    }
    .kpi-card.purple {
      background: linear-gradient(135deg, #7C3AED, #8B5CF6);
      box-shadow: 0 4px 20px rgba(124, 58, 237, 0.28);
    }
    .kpi-card.rose {
      background: linear-gradient(135deg, #E11D48, #F43F5E);
      box-shadow: 0 4px 20px rgba(225, 29, 72, 0.28);
    }
    .kpi-card::after {
      content: '';
      position: absolute;
      right: -20px;
      bottom: -20px;
      width: 90px;
      height: 90px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
    }
    .kpi-label {
      font-size: 10px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.75);
      text-transform: uppercase;
      letter-spacing: 0.07em;
    }
    .kpi-value {
      font-size: 32px;
      font-weight: 800;
      color: #FFFFFF;
      line-height: 1;
      margin: 6px 0 4px;
    }
    .kpi-sub {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.70);
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .kpi-icon-wrap {
      width: 44px;
      height: 44px;
      background: rgba(255, 255, 255, 0.16);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      position: relative;
      z-index: 1;
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #FFFFFF;
    }

    /* ── MAIN CARD & TABLES ── */
    .main-card, .lc-card {
      background: #FFFFFF;
      border-radius: 16px;
      border: 1px solid #E2E8F0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      overflow: hidden;
      margin-bottom: 24px;
    }
    .section-hdr, .lc-card-hdr {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #F1F5F9;
      background: #FAFBFD;
    }
    .section-hdr-title, .lc-card-title {
      font-size: 15px;
      font-weight: 800;
      color: #0F172A;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .tbl-wrap, .lc-tbl-wrap {
      overflow-x: auto;
    }
    table, .lc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    thead {
      background: #F8FAFC;
    }
    th, .lc-table th {
      font-size: 11px;
      font-weight: 700;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 12px 18px;
      text-align: left;
      border-bottom: 1px solid #E8EDF5;
      white-space: nowrap;
    }
    td, .lc-table td {
      font-size: 13px;
      color: #1E293B;
      padding: 14px 18px;
      border-bottom: 1px solid #F1F5F9;
      vertical-align: middle;
    }
    tr:last-child td {
      border-bottom: none;
    }
    tr:hover td, .lc-table tr:hover {
      background: #FAFBFF;
    }
    .mono {
      font-family: 'DM Mono', monospace;
      font-size: 12px;
    }

    /* ── BADGES & BUTTONS ── */
    .badge, .lc-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 10px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
      white-space: nowrap;
    }
    .badge-blue, .lc-badge-blue { background: #EEF2FF; color: #1652CC; border: 1px solid #C7D2FE; }
    .badge-green, .lc-badge-green { background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; }
    .badge-amber, .lc-badge-amber { background: #FFFBEB; color: #D97706; border: 1px solid #FDE68A; }
    .badge-slate, .lc-badge-gray { background: #F1F5F9; color: #475569; border: 1px solid #CBD5E1; }

    .btn-primary, .lc-btn-primary {
      background: #1652CC;
      color: #FFFFFF;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      font-weight: 600;
      padding: 10px 18px;
      border-radius: 8px;
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .btn-primary:hover, .lc-btn-primary:hover {
      background: #1140A6;
      transform: translateY(-1px);
    }
    .btn-outline, .lc-btn-secondary {
      background: #FFFFFF;
      color: #475569;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      font-weight: 600;
      padding: 9px 16px;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .btn-outline:hover, .lc-btn-secondary:hover {
      border-color: #94A3B8;
      background: #F8FAFC;
      color: #0F172A;
    }

    /* ── ENGAGEMENT SCORE GAUGE ── */
    .lc-gauge-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .lc-gauge-bar-bg {
      flex: 1;
      height: 8px;
      background: #E2E8F0;
      border-radius: 4px;
      overflow: hidden;
      min-width: 60px;
    }
    .lc-gauge-bar-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.4s ease;
    }

    /* ── MODAL STYLING (Standard Company.jsx Gradient Header) ── */
    .lc-modal-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .lc-modal-card {
      background: #FFFFFF;
      border-radius: 16px;
      width: 100%;
      max-width: 600px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      overflow: hidden;
    }
    .lc-modal-hdr-gradient {
      background: linear-gradient(135deg, #1140A6 0%, #1652CC 50%, #1B6AE4 100%);
      color: #FFFFFF;
      padding: 18px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .lc-modal-title {
      font-size: 16px;
      font-weight: 800;
    }
    .lc-modal-close {
      background: transparent;
      border: none;
      color: #FFFFFF;
      cursor: pointer;
      font-size: 20px;
      opacity: 0.8;
    }
    .lc-modal-close:hover {
      opacity: 1;
    }
    .lc-modal-body {
      padding: 24px;
    }
    .lc-form-grp {
      margin-bottom: 16px;
    }
    .lc-form-lbl {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .lc-form-ctrl {
      width: 100%;
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      color: #0F172A;
      outline: none;
      transition: border 0.15s ease;
    }
    .lc-form-ctrl:focus {
      border-color: #1652CC;
      box-shadow: 0 0 0 3px rgba(22, 82, 204, 0.15);
    }

    /* ── REAL FILE DROPZONE STYLING ── */
    .lc-file-dropzone {
      border: 2px dashed #CBD5E1;
      background: #F8FAFC;
      border-radius: 12px;
      padding: 24px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s ease;
      margin-bottom: 16px;
    }
    .lc-file-dropzone:hover {
      border-color: #1652CC;
      background: #EFF6FF;
    }
    .lc-file-preview {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #EEF2FF;
      border: 1px solid #C7D2FE;
      padding: 12px 16px;
      border-radius: 10px;
      margin-bottom: 16px;
    }

    /* ── 7-COLUMN KPI BAR ── */
    .kpi-row-7 {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }
    @media (max-width: 1300px) {
      .kpi-row-7 { grid-template-columns: repeat(4, 1fr); }
    }
    @media (max-width: 800px) {
      .kpi-row-7 { grid-template-columns: repeat(2, 1fr); }
    }

    .kpi-stat-card {
      background: #FFFFFF;
      border-radius: 14px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1px solid #E2E8F0;
      box-shadow: 0 2px 6px rgba(0,0,0,0.03);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
      position: relative;
      overflow: hidden;
    }
    .kpi-stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 14px rgba(0,0,0,0.06);
    }
    .kpi-stat-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .kpi-stat-title {
      font-size: 11px;
      font-weight: 700;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .kpi-stat-icon {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .kpi-stat-val {
      font-size: 24px;
      font-weight: 800;
      color: #0F172A;
      line-height: 1.1;
    }
    .kpi-stat-desc {
      font-size: 11px;
      color: #94A3B8;
      margin-top: 4px;
    }

    /* ── TAB BAR STYLES ── */
    .lc-tab-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      background: #FFFFFF;
      padding: 8px;
      border-radius: 14px;
      margin-bottom: 20px;
      border: 1px solid #E2E8F0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }
    .lc-tab-btn {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 8px 14px;
      border: 1px solid #E2E8F0;
      border-radius: 9px;
      background: #F8FAFC;
      color: #475569;
      font-weight: 700;
      font-size: 12.5px;
      cursor: pointer;
      transition: all 0.18s ease;
      white-space: nowrap;
    }
    .lc-tab-btn:hover {
      color: #0F172A;
      background: #EEF2FF;
      border-color: #C7D2FE;
    }
    .lc-tab-btn.active {
      background: linear-gradient(135deg, #1652CC 0%, #1140A6 100%);
      color: #FFFFFF;
      border-color: #1652CC;
      box-shadow: 0 4px 12px rgba(22, 82, 204, 0.28);
    }
    .lc-tab-btn.active svg {
      color: #FFFFFF !important;
    }
    .lc-tab-pill {
      font-size: 10px;
      padding: 2px 7px;
      border-radius: 10px;
      font-weight: 800;
      background: #E2E8F0;
      color: #475569;
    }
    .lc-tab-btn.active .lc-tab-pill {
      background: rgba(255, 255, 255, 0.25);
      color: #FFFFFF;
    }

    /* ── QUICK FILTER CHIPS ── */
    .lc-filter-chips {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .lc-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 20px;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      font-size: 12px;
      font-weight: 700;
      color: #475569;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .lc-chip:hover {
      border-color: #94A3B8;
      background: #F8FAFC;
    }
    .lc-chip.active {
      background: #1652CC;
      color: #FFFFFF;
      border-color: #1652CC;
      box-shadow: 0 2px 6px rgba(22, 82, 204, 0.25);
    }

    /* ── MULTI-FILTER TOOLBAR ── */
    .lc-filter-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      background: #FFFFFF;
      padding: 14px 18px;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      margin-bottom: 20px;
      align-items: center;
      justify-content: space-between;
    }
    .lc-select {
      padding: 7px 12px;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      font-size: 12px;
      font-weight: 600;
      color: #1E293B;
      background: #FFFFFF;
      outline: none;
      cursor: pointer;
    }
    .lc-select:focus {
      border-color: #1652CC;
    }

    /* ── CHRONOLOGICAL ACTIVITY TIMELINE ── */
    .lc-timeline-container {
      position: relative;
      padding-left: 28px;
      margin-top: 14px;
    }
    .lc-timeline-container::before {
      content: '';
      position: absolute;
      left: 10px;
      top: 10px;
      bottom: 10px;
      width: 2px;
      background: #CBD5E1;
    }
    .lc-timeline-date-hdr {
      font-size: 11px;
      font-weight: 800;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin: 22px 0 12px -28px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .lc-timeline-date-hdr::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #E2E8F0;
    }
    .lc-timeline-item {
      position: relative;
      margin-bottom: 16px;
      cursor: pointer;
    }
    .lc-timeline-dot {
      position: absolute;
      left: -28px;
      top: 14px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #FFFFFF;
      border: 3px solid #1652CC;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
    }
    .lc-timeline-card {
      background: #FFFFFF;
      border-radius: 12px;
      border: 1px solid #E2E8F0;
      padding: 16px 20px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.02);
      transition: all 0.18s ease;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }
    .lc-timeline-card:hover {
      border-color: #93C5FD;
      box-shadow: 0 6px 16px rgba(22, 82, 204, 0.08);
      transform: translateX(3px);
    }
    .lc-live-pulse {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10B981;
      box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
      animation: pulseGreen 1.8s infinite;
      margin-right: 6px;
    }
    @keyframes pulseGreen {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }

    /* ── RECOMMENDED NEXT ACTIONS ── */
    .lc-actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .lc-action-card {
      background: #FFFFFF;
      border-radius: 14px;
      border: 1px solid #E2E8F0;
      padding: 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: 0 2px 6px rgba(0,0,0,0.02);
      border-left: 5px solid #1652CC;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .lc-action-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 18px rgba(0,0,0,0.06);
    }
    .lc-action-card.high { border-left-color: #EF4444; }
    .lc-action-card.commercial { border-left-color: #10B981; }
    .lc-action-card.stakeholder { border-left-color: #8B5CF6; }

    /* ── BUYING COMMITTEE CARDS ── */
    .lc-committee-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .lc-committee-card {
      background: #FFFFFF;
      border-radius: 14px;
      border: 1px solid #E2E8F0;
      padding: 18px;
      transition: all 0.15s ease;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .lc-committee-card:hover {
      border-color: #93C5FD;
      box-shadow: 0 6px 16px rgba(0,0,0,0.05);
    }

    /* ── SLIDE-OVER DETAIL DRAWER ── */
    .lc-drawer-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(3px);
      z-index: 1050;
      display: flex;
      justify-content: flex-end;
    }
    .lc-drawer-panel {
      width: 100%;
      max-width: 520px;
      background: #FFFFFF;
      height: 100vh;
      box-shadow: -10px 0 30px rgba(0, 0, 0, 0.2);
      display: flex;
      flex-direction: column;
      animation: slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      overflow-y: auto;
    }
    @keyframes slideInRight {
      from { transform: translateX(100%); }
      to { transform: translateX(0); }
    }
    .lc-drawer-hdr {
      background: linear-gradient(135deg, #0F2942 0%, #1652CC 100%);
      color: #FFFFFF;
      padding: 24px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }
    .lc-drawer-body {
      padding: 24px;
      flex: 1;
    }
    .lc-drawer-footer {
      padding: 18px 24px;
      border-top: 1px solid #E2E8F0;
      background: #F8FAFC;
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    /* ── ENHANCED WORKSPACES GRID VIEW STYLES ── */
    .ws-toolbar {
      background: #FFFFFF;
      border-radius: 14px;
      border: 1px solid #E2E8F0;
      padding: 14px 18px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.03);
    }
    .ws-search-box {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 8px 14px;
      min-width: 280px;
      flex: 1;
    }
    .ws-search-input {
      border: none;
      background: transparent;
      outline: none;
      font-size: 13px;
      width: 100%;
      color: #0F172A;
      font-family: 'DM Sans', sans-serif;
    }
    .ws-view-toggle {
      display: flex;
      background: #F1F5F9;
      padding: 3px;
      border-radius: 8px;
      gap: 2px;
    }
    .ws-view-btn {
      border: none;
      background: transparent;
      padding: 6px 10px;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      font-weight: 700;
      color: #64748B;
      transition: all 0.15s ease;
    }
    .ws-view-btn.active {
      background: #FFFFFF;
      color: #1652CC;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .ws-grid-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 18px;
      margin-bottom: 24px;
    }
    .ws-card-item {
      background: #FFFFFF;
      border-radius: 16px;
      border: 1px solid #E2E8F0;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.2s ease;
      position: relative;
    }
    .ws-card-item:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 24px rgba(22, 82, 204, 0.10);
      border-color: #93C5FD;
    }
    .ws-card-hdr {
      padding: 18px 20px 14px;
      border-bottom: 1px solid #F1F5F9;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    .ws-card-body {
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
    }
    .ws-card-footer {
      padding: 12px 20px;
      border-top: 1px solid #F1F5F9;
      background: #FAFCFF;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ws-signal-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    .ws-signal-pill.high {
      background: #FEF2F2;
      color: #DC2626;
      border: 1px solid #FECACA;
    }
    .ws-signal-pill.commercial {
      background: #ECFDF5;
      color: #059669;
      border: 1px solid #A7F3D0;
    }
    .ws-signal-pill.active {
      background: #EFF6FF;
      color: #1652CC;
      border: 1px solid #BFDBFE;
    }
    .ws-signal-pill.risk {
      background: #FFFBEB;
      color: #D97706;
      border: 1px solid #FDE68A;
    }

    /* ── SEARCHABLE LEAD DROPDOWN ── */
    .searchable-select-wrap {
      position: relative;
      min-width: 320px;
    }
    .searchable-select-btn {
      background: #FFFFFF;
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 8px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      cursor: pointer;
      font-size: 13.5px;
      font-weight: 700;
      color: #0F172A;
      width: 100%;
      text-align: left;
      transition: all 0.15s ease;
    }
    .searchable-select-btn:hover {
      border-color: #1652CC;
      box-shadow: 0 0 0 3px rgba(22, 82, 204, 0.08);
    }
    .searchable-select-btn.active {
      border-color: #1652CC;
      box-shadow: 0 0 0 3px rgba(22, 82, 204, 0.12);
    }
    .searchable-select-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      width: 440px;
      max-width: 90vw;
      background: #FFFFFF;
      border-radius: 14px;
      border: 1px solid #CBD5E1;
      box-shadow: 0 16px 36px rgba(15, 23, 42, 0.18), 0 4px 12px rgba(0, 0, 0, 0.06);
      z-index: 1000;
      overflow: hidden;
      animation: fadeInDropdown 0.15s ease;
    }
    @keyframes fadeInDropdown {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .searchable-select-input-box {
      padding: 10px 12px;
      border-bottom: 1px solid #E2E8F0;
      display: flex;
      align-items: center;
      gap: 8px;
      background: #F8FAFC;
    }
    .searchable-select-input {
      border: none;
      background: transparent;
      outline: none;
      font-size: 13px;
      width: 100%;
      color: #0F172A;
      font-family: 'DM Sans', sans-serif;
    }
    .searchable-select-list {
      max-height: 280px;
      overflow-y: auto;
      padding: 6px;
    }
    .searchable-select-item {
      padding: 10px 12px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      transition: background 0.15s ease;
    }
    .searchable-select-item:hover {
      background: #F1F5F9;
    }
    .searchable-select-item.selected {
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
    }
  `}</style>
);
