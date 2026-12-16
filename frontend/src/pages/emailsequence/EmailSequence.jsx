import React, { useEffect, useRef, useState } from "react";
import { getDropdownValues } from "../../data/dropdownService";
import api from "../../api/api";

const emptySeq = { id:null,sequence_name:"",campaign_id:"",from_name:"",from_email:"",reply_to_email:"",status:"",trigger_type:"",description:"",is_ab_test:false,ab_test_variant:"" };
const emptyEmail = { id:null,sequence_id:"",email_subject:"",email_body:"",send_delay_days:"",trigger_type:"",email_order:"",from_name:"",from_email:"",is_active:true,notes:"" };
const emptyContact = { id:null,list_name:"",list_id:"",recipient_email:"",first_name:"",last_name:"",company:"",phone:"",custom_fields:"",status:"" };
const emptyRun = { id:null,sequence_id:"",list_id:"",run_name:"",scheduled_at:"",status:"",send_limit_per_day:"",notes:"" };

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body,#root{font-family:'DM Sans',sans-serif;background:#EEF2F7;min-height:100vh;color:#0F172A}
  .es-app{padding:28px;max-width:1380px;margin:0 auto}
  .es-header{background:linear-gradient(135deg,#4C1D95 0%,#7C3AED 45%,#A78BFA 80%,#C4B5FD 100%);border-radius:16px;padding:22px 28px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;margin-bottom:22px;box-shadow:0 8px 32px rgba(76,29,149,.28)}
  .es-header::before{content:'';position:absolute;top:-60px;right:-60px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.06)}
  .hdr-left{display:flex;align-items:center;gap:14px;position:relative;z-index:1}
  .hdr-icon{width:46px;height:46px;background:rgba(255,255,255,.16);border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:22px;border:1px solid rgba(255,255,255,.24)}
  .hdr-title{font-size:20px;font-weight:800;color:#fff;line-height:1.2}
  .hdr-sub{font-size:12px;color:rgba(255,255,255,.68);margin-top:3px}
  .kpi-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
  .kpi-card{border-radius:13px;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;transition:transform .18s,box-shadow .18s}
  .kpi-card:hover{transform:translateY(-2px)}
  .kpi-card::after{content:'';position:absolute;right:-16px;bottom:-16px;width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.08)}
  .kpi-purple{background:linear-gradient(135deg,#4C1D95,#7C3AED);box-shadow:0 4px 16px rgba(124,58,237,.3)}
  .kpi-green{background:linear-gradient(135deg,#14532D,#22C55E);box-shadow:0 4px 16px rgba(34,197,94,.28)}
  .kpi-blue{background:linear-gradient(135deg,#1E3A8A,#2563EB);box-shadow:0 4px 16px rgba(37,99,235,.28)}
  .kpi-red{background:linear-gradient(135deg,#7F1D1D,#DC2626);box-shadow:0 4px 16px rgba(220,38,38,.28)}
  .kpi-icon{width:40px;height:40px;background:rgba(255,255,255,.16);border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;position:relative;z-index:1;border:1px solid rgba(255,255,255,.2)}
  .kpi-label{font-size:9px;font-weight:700;color:rgba(255,255,255,.72);text-transform:uppercase;letter-spacing:.07em;margin-bottom:5px}
  .kpi-value{font-size:28px;font-weight:800;color:#fff;line-height:1}
  .main-card{background:#fff;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 2px 8px rgba(0,0,0,.05);overflow:hidden}
  .tab-bar{display:flex;border-bottom:1px solid #E8EDF5;padding:0 4px;background:#FAFBFD}
  .tab-btn{padding:13px 18px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;color:#64748B;background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s;margin-bottom:-1px;white-space:nowrap}
  .tab-btn:hover{color:#7C3AED}
  .tab-btn.active{color:#7C3AED;border-bottom-color:#7C3AED}
  .toolbar{padding:14px 20px;border-bottom:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  .toolbar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .search-wrap{position:relative}
  .search-icon{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;display:flex}
  .search-input{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:9px;padding:8px 12px 8px 34px;outline:none;width:240px;transition:all .15s}
  .search-input:focus{background:#fff;border-color:#7C3AED;box-shadow:0 0 0 3px rgba(124,58,237,.1)}
  .tbl-wrap{overflow-x:auto}
  table{width:100%;border-collapse:collapse}
  thead{background:#F8FAFC}
  th{font-size:10px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.07em;padding:10px 14px;text-align:left;border-bottom:1px solid #E8EDF5;white-space:nowrap}
  td{font-size:13px;color:#1E293B;padding:11px 14px;border-bottom:1px solid #F1F5F9;vertical-align:middle}
  tr:last-child td{border-bottom:none}
  tr:hover td{background:#F5F3FF}
  .mono{font-family:'DM Mono',monospace;font-size:11.5px}
  .es-avatar{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#4C1D95);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0}
  .badge{display:inline-flex;align-items:center;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:6px;white-space:nowrap}
  .toggle-wrap{display:flex;align-items:center;gap:8px;height:38px}
  .toggle{position:relative;width:36px;height:20px}
  .toggle input{opacity:0;width:0;height:0}
  .toggle-slider{position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background:#CBD5E1;border-radius:20px;transition:.2s}
  .toggle-slider:before{position:absolute;content:"";height:14px;width:14px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:.2s}
  .toggle input:checked + .toggle-slider{background:#7C3AED}
  .toggle input:checked + .toggle-slider:before{transform:translateX(16px)}
  .toggle-lbl{font-size:13px;color:#1E293B}
  .act-btn{background:none;border:none;cursor:pointer;padding:5px;border-radius:6px;display:flex;align-items:center;transition:all .12s;color:#94A3B8}
  .act-btn.edit{color:#2563EB}.act-btn.edit:hover{background:#EFF6FF}
  .act-btn.del{color:#DC2626}.act-btn.del:hover{background:#FEF2F2}
  .act-btn.clone{color:#7C3AED}.act-btn.clone:hover{background:#F5F3FF}
  .act-btn.go{color:#059669}.act-btn.go:hover{background:#ECFDF5}
  .act-btns{display:flex;gap:3px}
  .expand-row td{background:#F5F3FF;padding:0}
  .expand-inner{padding:16px 20px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .expand-label{font-size:10px;font-weight:700;color:#7C3AED;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
  .expand-body{font-size:12.5px;color:#334155;background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:12px;max-height:140px;overflow-y:auto;line-height:1.6}
  .empty-state{text-align:center;padding:52px 20px;color:#94A3B8;font-size:13px}
  .empty-icon{font-size:38px;margin-bottom:10px}
  .es-toast{position:fixed;bottom:24px;right:24px;z-index:3000;padding:12px 18px;border-radius:10px;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.15);display:flex;align-items:center;gap:8px;animation:toastIn .2s ease;font-family:'DM Sans',sans-serif}
  .toast-success{background:#059669;color:#fff}.toast-warning{background:#D97706;color:#fff}.toast-error{background:#DC2626;color:#fff}
  @keyframes toastIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
  .modal-overlay{position:fixed;top:64px;left:0;right:0;bottom:0;background:rgba(15,23,42,.48);display:flex;align-items:center;justify-content:center;z-index:1000;backdrop-filter:blur(3px);padding:20px}
  .modal-box{background:#fff;border-radius:16px;width:100%;max-width:680px;max-height:calc(100vh - 64px - 40px);box-shadow:0 24px 60px rgba(0,0,0,.2);overflow:hidden;animation:modalIn .18s ease;display:flex;flex-direction:column}
  .modal-box-lg{max-width:860px}
  @keyframes modalIn{from{opacity:0;transform:scale(.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
  .modal-hdr{padding:18px 24px;flex-shrink:0;display:flex;align-items:center;justify-content:space-between}
  .modal-hdr-left{display:flex;align-items:center;gap:12px}
  .modal-hdr-icon{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.16)}
  .modal-hdr-title{font-size:15px;font-weight:700;color:#fff}
  .modal-hdr-sub{font-size:11px;color:rgba(255,255,255,.62);margin-top:2px}
  .modal-close{background:none;border:none;cursor:pointer;color:rgba(255,255,255,.7);display:flex;padding:5px;border-radius:7px;transition:all .12s}
  .modal-close:hover{background:rgba(255,255,255,.14);color:#fff}
  .modal-body{padding:20px 24px;overflow-y:auto;background:#F8FAFC;flex:1}
  .modal-footer{padding:14px 24px;border-top:1px solid #E2E8F0;display:flex;justify-content:flex-end;gap:10px;background:#fff;flex-shrink:0}
  .hdr-purple{background:linear-gradient(135deg,#4C1D95 0%,#7C3AED 100%)}
  .hdr-blue{background:linear-gradient(135deg,#1E3A8A 0%,#2563EB 100%)}
  .hdr-green{background:linear-gradient(135deg,#14532D 0%,#22C55E 100%)}
  .hdr-amber{background:linear-gradient(135deg,#92400E 0%,#D97706 100%)}
  .hdr-teal{background:linear-gradient(135deg,#134E4A 0%,#0D9488 100%)}
  .sec-divider{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-bottom:12px;display:flex;align-items:center;gap:8px}
  .sec-divider.purple{color:#7C3AED}.sec-divider.blue{color:#2563EB}.sec-divider.green{color:#22C55E}.sec-divider.amber{color:#D97706}.sec-divider.teal{color:#0D9488}
  .sec-divider::after{content:'';flex:1;height:1px;background:#E2E8F0}
  .sec-block{margin-bottom:18px}
  .form-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
  .form-grid-1{margin-bottom:14px}
  .form-group{display:flex;flex-direction:column;gap:5px}
  .form-label{font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.06em}
  .form-label .req{color:#EF4444;margin-left:3px}
  .form-input,.form-select,.form-textarea{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#fff;border:1.5px solid #E2E8F0;border-radius:9px;padding:10px 13px;width:100%;outline:none;transition:border .15s,box-shadow .15s}
  .form-input:focus,.form-select:focus,.form-textarea:focus{border-color:#7C3AED;box-shadow:0 0 0 3px rgba(124,58,237,.1)}
  .form-textarea{resize:vertical;min-height:80px}
  select.form-select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:30px}
  .rich-editor-wrap{border:1.5px solid #E2E8F0;border-radius:9px;overflow:hidden;background:#fff;transition:border .15s}
  .rich-editor-wrap:focus-within{border-color:#7C3AED;box-shadow:0 0 0 3px rgba(124,58,237,.1)}
  .rich-toolbar{display:flex;align-items:center;gap:2px;padding:6px 8px;background:#F8FAFC;border-bottom:1px solid #E8EDF5;flex-wrap:wrap}
  .rich-tool{background:none;border:none;cursor:pointer;padding:4px 7px;border-radius:5px;font-size:12px;font-weight:600;color:#475569;transition:all .12s}
  .rich-tool:hover{background:#E2E8F0;color:#0F172A}
  .rich-tool-sep{width:1px;height:16px;background:#E2E8F0;margin:0 3px;display:inline-block}
  .rich-token{font-size:10px;padding:3px 6px;background:#EDE9FE;color:#7C3AED;border-radius:4px;cursor:pointer;font-weight:700;border:none}
  .rich-token:hover{background:#DDD6FE}
  .rich-content{min-height:140px;padding:12px 14px;font-size:13px;color:#0F172A;outline:none;line-height:1.7}
  .drip-modal-body{padding:20px 24px;overflow-y:auto;background:#F0FDF4;flex:1}
  .drip-timeline{position:relative;padding-left:32px}
  .drip-line{position:absolute;left:11px;top:0;bottom:0;width:2px;background:linear-gradient(180deg,#7C3AED,#22C55E);border-radius:2px}
  .drip-step{position:relative;margin-bottom:18px}
  .drip-dot{position:absolute;left:-26px;top:12px;width:14px;height:14px;border-radius:50%;background:#7C3AED;border:2px solid #fff;box-shadow:0 0 0 2px #7C3AED;z-index:1}
  .drip-dot.trigger{background:#2563EB;box-shadow:0 0 0 2px #2563EB}
  .drip-card{background:#fff;border-radius:10px;border:1px solid #E2E8F0;padding:12px 14px;box-shadow:0 2px 6px rgba(0,0,0,.04)}
  .drip-day-label{font-size:10px;font-weight:700;color:#7C3AED;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}
  .drip-subject{font-size:13px;font-weight:700;color:#0F172A;margin-bottom:4px}
  .drip-meta{display:flex;gap:8px;flex-wrap:wrap}
  .drip-chip{font-size:10px;padding:2px 7px;border-radius:5px;font-weight:600}
  .drip-empty{text-align:center;padding:40px;color:#94A3B8;font-size:13px}
  .run-live-badge{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:3px 9px;border-radius:20px}
  .run-live-dot{width:7px;height:7px;border-radius:50%}
  .run-live-dot.animate{animation:pulse 1.2s infinite}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
  .preview-subject-bar{padding:12px 20px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B}
  .preview-subject-bar strong{color:#0F172A;font-size:13px}
  .preview-send-row{padding:14px 20px;background:#F8FAFC;border-top:1px solid #E2E8F0;display:flex;align-items:center;gap:10px}
  .preview-send-row .form-input{flex:1}
  .confirm-box{background:#fff;border-radius:16px;width:100%;max-width:380px;box-shadow:0 24px 60px rgba(0,0,0,.18);overflow:hidden;animation:modalIn .18s ease}
  .confirm-body{padding:28px 26px 18px;text-align:center}
  .confirm-icon{width:52px;height:52px;border-radius:50%;background:#FEE2E2;display:flex;align-items:center;justify-content:center;font-size:22px;margin:0 auto 14px}
  .confirm-title{font-size:16px;font-weight:700;color:#0F172A;margin-bottom:6px}
  .confirm-desc{font-size:13px;color:#64748B}
  .confirm-footer{padding:14px 24px 22px;display:flex;gap:10px}
  .confirm-footer button{flex:1}
  .btn-primary{color:#fff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:9px 18px;border-radius:8px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s}
  .btn-primary:hover{filter:brightness(.9);transform:translateY(-1px)}
  .btn-primary:disabled{opacity:.55;cursor:not-allowed;transform:none;pointer-events:none}
  .btn-purple{background:linear-gradient(135deg,#7C3AED,#4C1D95)}
  .btn-blue{background:linear-gradient(135deg,#2563EB,#1D4ED8)}
  .btn-green{background:linear-gradient(135deg,#22C55E,#15803D)}
  .btn-amber{background:linear-gradient(135deg,#D97706,#B45309)}
  .btn-teal{background:linear-gradient(135deg,#0D9488,#0F766E)}
  .btn-red{background:#DC2626}.btn-red:hover{background:#B91C1C}
  .btn-outline{background:#fff;color:#475569;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;padding:8px 16px;border-radius:8px;border:1.5px solid #CBD5E1;cursor:pointer;transition:all .15s}
  .btn-outline:hover{border-color:#94A3B8;background:#F8FAFC}
  .btn-ghost{background:none;border:none;cursor:pointer;font-size:13px;font-weight:600;color:#7C3AED;padding:4px 6px;border-radius:6px;transition:all .12s;display:inline-flex;align-items:center;gap:4px}
  .btn-ghost:hover{background:#F5F3FF}
  .btn-spinner{width:13px;height:13px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite;display:inline-block}
  @keyframes spin{to{transform:rotate(360deg)}}
  .info-banner{background:#EDE9FE;border:1px solid #DDD6FE;border-radius:10px;padding:10px 14px;font-size:12px;color:#5B21B6;margin-bottom:14px;display:flex;align-items:center;gap:8px}
  @media (max-width:700px){.kpi-row{grid-template-columns:1fr 1fr}.form-grid-2{grid-template-columns:1fr}.expand-inner{grid-template-columns:1fr}}
`;

const Ico = {
  email:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  seq:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  step:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  contacts:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  run:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  plus:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  search:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  x:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  clone:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  drip:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  eye:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  play:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  pause:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
  send:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  chev:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>,
};

const STATUS_MAPS = {
  seq:{Active:{c:"#16A34A",bg:"#DCFCE7"},Draft:{c:"#D97706",bg:"#FEF3C7"},Paused:{c:"#7C3AED",bg:"#F5F3FF"},Archived:{c:"#64748B",bg:"#F1F5F9"}},
  run:{Scheduled:{c:"#2563EB",bg:"#DBEAFE"},Running:{c:"#16A34A",bg:"#DCFCE7"},Completed:{c:"#64748B",bg:"#F1F5F9"},Paused:{c:"#D97706",bg:"#FEF3C7"},Failed:{c:"#DC2626",bg:"#FEE2E2"}},
  contact:{Active:{c:"#16A34A",bg:"#DCFCE7"},Unsubscribed:{c:"#DC2626",bg:"#FEE2E2"},Bounced:{c:"#B45309",bg:"#FEF3C7"}},
};
function getBadge(map,key){return map[key]||{c:"#64748B",bg:"#F1F5F9"}}
function Badge({label,map,mapKey}){const s=getBadge(map,mapKey||label);return <span className="badge" style={{background:s.bg,color:s.c}}>{label||"—"}</span>}

function Toast({msg,type,onClose}){useEffect(()=>{const t=setTimeout(onClose,3500);return()=>clearTimeout(t)},[onClose]);return <div className={`es-toast toast-${type}`}>{type==="success"?"✓":type==="warning"?"🗑":"✕"} {msg}</div>}
function useToast(){const [toast,setToast]=useState(null);const notify=(msg,type="success")=>setToast({msg,type,key:Date.now()});return{toast,notify,clearToast:()=>setToast(null)}}

function FG({label,req,children}){return <div className="form-group"><label className="form-label">{label}{req&&<span className="req">*</span>}</label>{children}</div>}
function FInput({form,set,name,placeholder,type="text"}){return <input className="form-input" type={type} value={form[name]||""} placeholder={placeholder} onChange={e=>set(p=>({...p,[name]:e.target.value}))} style={type==="date"||type==="datetime-local"?{colorScheme:"light"}:undefined}/>}
function FTextarea({form,set,name,placeholder,rows=3}){return <textarea className="form-textarea" rows={rows} value={form[name]||""} placeholder={placeholder} onChange={e=>set(p=>({...p,[name]:e.target.value}))}/>}
function FSelect({form,set,name,opts,placeholder}){return <select className="form-select" value={form[name]||""} onChange={e=>set(p=>({...p,[name]:e.target.value}))}><option value="">{placeholder}</option>{opts.map(o=><option key={o} value={o}>{o}</option>)}</select>}
function FToggle({form,set,name,label}){return <div className="toggle-wrap"><label className="toggle"><input type="checkbox" checked={!!form[name]} onChange={e=>set(p=>({...p,[name]:e.target.checked}))}/><span className="toggle-slider"/></label><span className="toggle-lbl">{form[name]?(label?.on||"Enabled"):(label?.off||"Disabled")}</span></div>}

const TOKENS=["{{first_name}}","{{last_name}}","{{company}}","{{email}}"];
function RichEmailEditor({value,onChange}){
  const ref=useRef(null);
  const inited=useRef(false);
  useEffect(()=>{if(ref.current&&!inited.current){ref.current.innerHTML=value||"";inited.current=true}},[]);
  const exec=cmd=>{document.execCommand(cmd,false,null);ref.current.focus()};
  const insertToken=tok=>{ref.current.focus();document.execCommand("insertText",false,tok)};
  return(
    <div className="rich-editor-wrap">
      <div className="rich-toolbar">
        <button type="button" className="rich-tool" onClick={()=>exec("bold")}><b>B</b></button>
        <button type="button" className="rich-tool" onClick={()=>exec("italic")} style={{fontStyle:"italic"}}>I</button>
        <button type="button" className="rich-tool" onClick={()=>exec("underline")} style={{textDecoration:"underline"}}>U</button>
        <span className="rich-tool-sep"/>
        <button type="button" className="rich-tool" onClick={()=>{const u=prompt("Enter URL:","https://");if(u)document.execCommand("createLink",false,u)}}>🔗 Link</button>
        <button type="button" className="rich-tool" onClick={()=>exec("insertUnorderedList")}>• List</button>
        <span className="rich-tool-sep"/>
        <span style={{fontSize:10,color:"#94A3B8",fontWeight:600}}>TOKENS: </span>
        {TOKENS.map(t=><button key={t} type="button" className="rich-token" onClick={()=>insertToken(t)}>{t.replace(/[{}]/g,"")}</button>)}
      </div>
      <div ref={ref} className="rich-content" contentEditable suppressContentEditableWarning onInput={()=>onChange(ref.current.innerHTML)}/>
    </div>
  );
}

function DripModal({open,seq,steps,onClose}){
  if(!open||!seq)return null;
  const seqSteps=[...steps].filter(s=>String(s.sequence_id)===String(seq.id)).sort((a,b)=>(a.email_order||0)-(b.email_order||0));
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal-box modal-box-lg">
        <div className="modal-hdr hdr-teal">
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">📊</div>
            <div><div className="modal-hdr-title">Drip Sequence — {seq.sequence_name}</div><div className="modal-hdr-sub">{seqSteps.length} step{seqSteps.length!==1?"s":""} · From: {seq.from_email}</div></div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>
        <div className="drip-modal-body">
          {seqSteps.length===0?<div className="drip-empty">📭 No steps yet. Add steps in the Email Steps tab.</div>:(
            <div className="drip-timeline">
              <div className="drip-line"/>
              {seqSteps.map((step,idx)=>(
                <div key={step.id} className="drip-step">
                  <div className={`drip-dot${idx===0?" trigger":""}`}/>
                  <div className="drip-card">
                    <div className="drip-day-label">{idx===0?"🚀 Day 0 — Trigger":`📅 Day ${step.send_delay_days||"?"} — Step ${idx+1}`}</div>
                    <div className="drip-subject">{step.email_subject||"(No Subject)"}</div>
                    <div className="drip-meta">
                      {step.trigger_type&&<span className="drip-chip" style={{background:"#DBEAFE",color:"#1E40AF"}}>{step.trigger_type}</span>}
                      {step.from_email&&<span className="drip-chip" style={{background:"#F1F5F9",color:"#475569"}}>From: {step.from_email}</span>}
                      <span className="drip-chip" style={{background:step.is_active?"#DCFCE7":"#F1F5F9",color:step.is_active?"#16A34A":"#64748B"}}>{step.is_active?"Active":"Inactive"}</span>
                    </div>
                    {step.email_body&&<div style={{marginTop:8,fontSize:11.5,color:"#64748B",background:"#F8FAFC",border:"1px solid #E2E8F0",borderRadius:6,padding:"6px 10px",maxHeight:60,overflow:"hidden"}} dangerouslySetInnerHTML={{__html:step.email_body}}/>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer"><button className="btn-outline" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}

function PreviewModal({open,step,onClose,notify}){
  const [to,setTo]=useState("");
  const [sending,setSending]=useState(false);
  if(!open||!step)return null;
  const send=async()=>{
    if(!to.trim()){notify("Enter recipient email","error");return}
    setSending(true);
    try{await api.post("/EmailStep/preview",{email:to.trim(),subject:step.email_subject,body:step.email_body});notify(`Preview sent to ${to}`);onClose()}
    catch{notify("Preview send failed","error")}
    finally{setSending(false)}
  };
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal-box modal-box-lg" style={{maxWidth:720}}>
        <div className="modal-hdr hdr-green">
          <div className="modal-hdr-left"><div className="modal-hdr-icon">👁️</div><div><div className="modal-hdr-title">Email Preview</div><div className="modal-hdr-sub">Send a test to any inbox</div></div></div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden"}}>
          <div className="preview-subject-bar"><strong>Subject:</strong> {step.email_subject||"(none)"}&nbsp;·&nbsp;<strong>From:</strong> {step.from_name?`${step.from_name} <${step.from_email}>`:step.from_email||"—"}</div>
          <iframe srcDoc={step.email_body||"<p style='color:#94A3B8;font-family:sans-serif;padding:20px'>No body.</p>"} title="preview" sandbox="allow-same-origin" style={{flex:1,border:"none",minHeight:320,background:"#fff"}}/>
          <div className="preview-send-row">
            <input className="form-input" type="email" placeholder="Send preview to: test@company.com" value={to} onChange={e=>setTo(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}/>
            <button className="btn-primary btn-green" onClick={send} disabled={sending}>{sending?<><span className="btn-spinner"/>Sending…</>:<>{Ico.send} Send Preview</>}</button>
          </div>
        </div>
        <div className="modal-footer"><button className="btn-outline" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}

function ConfirmDelete({open,label,onCancel,onConfirm}){
  if(!open)return null;
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onCancel()}>
      <div className="confirm-box">
        <div className="confirm-body"><div className="confirm-icon">🗑️</div><div className="confirm-title">Delete {label}?</div><div className="confirm-desc">This action cannot be undone.</div></div>
        <div className="confirm-footer"><button className="btn-outline" onClick={onCancel}>Cancel</button><button className="btn-primary btn-red" onClick={onConfirm}>Delete</button></div>
      </div>
    </div>
  );
}

function SaveBtn({saving,onClick,cls,label,savingLabel}){
  return <button className={`btn-primary ${cls}`} onClick={onClick} disabled={saving}>{saving?<><span className="btn-spinner"/>{savingLabel||"Saving…"}</>:label}</button>;
}

function RunBadge({status}){
  const cfg={Running:{bg:"#DCFCE7",c:"#16A34A",dot:"#16A34A",anim:true},Scheduled:{bg:"#DBEAFE",c:"#2563EB",dot:"#2563EB"},Paused:{bg:"#FEF3C7",c:"#D97706",dot:"#D97706"},Completed:{bg:"#F1F5F9",c:"#64748B",dot:"#64748B"},Failed:{bg:"#FEE2E2",c:"#DC2626",dot:"#DC2626"}}[status]||{bg:"#F1F5F9",c:"#64748B",dot:"#64748B"};
  return <span className="run-live-badge" style={{background:cfg.bg,color:cfg.c}}><span className={`run-live-dot${cfg.anim?" animate":""}`} style={{background:cfg.dot}}/>{status||"—"}</span>;
}

export default function EmailSequence(){
  const SEQ_STATUSES=getDropdownValues("EMAIL_SEQ_STATUS");
  const SEQ_TRIGGERS=getDropdownValues("EMAIL_SEQ_TRIGGER");
  const EMAIL_TRIGGERS=getDropdownValues("EMAIL_EMAIL_TRIGGER");
  const CONTACT_STATUSES=getDropdownValues("EMAIL_CONTACT_STATUS");
  const RUN_STATUSES=getDropdownValues("EMAIL_RUN_STATUS");

  const[tab,setTab]=useState(0);
  const{toast,notify,clearToast}=useToast();
  const[saving,setSaving]=useState(false);

  const[sequences,setSequences]=useState([]);
  const[seqForm,setSeqForm]=useState(emptySeq);
  const[seqOpen,setSeqOpen]=useState(false);
  const[seqEdit,setSeqEdit]=useState(false);
  const[seqSearch,setSeqSearch]=useState("");
  const[seqDel,setSeqDel]=useState({open:false,id:null});
  const[dripSeq,setDripSeq]=useState(null);

  const[emails,setEmails]=useState([]);
  const[emailForm,setEmailForm]=useState(emptyEmail);
  const[emailOpen,setEmailOpen]=useState(false);
  const[emailEdit,setEmailEdit]=useState(false);
  const[emailSearch,setEmailSearch]=useState("");
  const[emailDel,setEmailDel]=useState({open:false,id:null});
  const[expandStep,setExpandStep]=useState(null);
  const[previewStep,setPreviewStep]=useState(null);

  const[contacts,setContacts]=useState([]);
  const[contactForm,setContactForm]=useState(emptyContact);
  const[contactOpen,setContactOpen]=useState(false);
  const[contactEdit,setContactEdit]=useState(false);
  const[contactSearch,setContactSearch]=useState("");
  const[contactDel,setContactDel]=useState({open:false,id:null});

  const[runs,setRuns]=useState([]);
  const[runForm,setRunForm]=useState(emptyRun);
  const[runOpen,setRunOpen]=useState(false);
  const[runEdit,setRunEdit]=useState(false);
  const[runSearch,setRunSearch]=useState("");
  const[runDel,setRunDel]=useState({open:false,id:null});

  const pollRef=useRef(null);

  useEffect(()=>{loadSeq();loadEmails();loadContacts();loadRuns()},[]);
  useEffect(()=>{
    const hasRunning=runs.some(r=>r.status==="Running");
    if(hasRunning){pollRef.current=setInterval(()=>loadRuns(),5000)}
    else clearInterval(pollRef.current);
    return()=>clearInterval(pollRef.current);
  },[runs]);

  const loadSeq=async()=>{try{const r=await api.get("/EmailSequence");setSequences(r.data||[])}catch{setSequences([])}};
  const loadEmails=async()=>{try{const r=await api.get("/EmailStep");setEmails(r.data||[])}catch{setEmails([])}};
  const loadContacts=async()=>{try{const r=await api.get("/EmailContact");setContacts(r.data||[])}catch{setContacts([])}};
  const loadRuns=async()=>{try{const r=await api.get("/EmailCampaignRun");setRuns(r.data||[])}catch{setRuns([])}};

  const saveSeq=async()=>{
    if(saving)return;
    if(!seqForm.sequence_name?.trim()){notify("Sequence name required","error");return}
    if(!seqForm.from_email?.trim()){notify("From email required","error");return}
    if(!seqForm.status?.trim()){notify("Status required","error");return}
    setSaving(true);
    try{seqEdit?await api.put(`/EmailSequence/${seqForm.id}`,seqForm):await api.post("/EmailSequence",seqForm);notify(seqEdit?"Sequence updated":"Sequence created");setSeqOpen(false);loadSeq()}
    catch{notify("Save failed","error")}finally{setSaving(false)}
  };
  const cloneSeq=async(seq)=>{try{await api.post("/EmailSequence",{...seq,id:null,sequence_name:`${seq.sequence_name} (Copy)`,status:"Draft"});notify("Cloned as Draft");loadSeq()}catch{notify("Clone failed","error")}};

  const saveEmail=async()=>{
    if(saving)return;
    if(!emailForm.email_subject?.trim()){notify("Subject required","error");return}
    if(!emailForm.sequence_id?.toString().trim()){notify("Sequence required","error");return}
    setSaving(true);
    try{emailEdit?await api.put(`/EmailStep/${emailForm.id}`,emailForm):await api.post("/EmailStep",emailForm);notify(emailEdit?"Step updated":"Step added");setEmailOpen(false);loadEmails()}
    catch{notify("Save failed","error")}finally{setSaving(false)}
  };

  const saveContact=async()=>{
    if(saving)return;
    if(!contactForm.recipient_email?.trim()){notify("Email required","error");return}
    setSaving(true);
    try{contactEdit?await api.put(`/EmailContact/${contactForm.id}`,contactForm):await api.post("/EmailContact",contactForm);notify(contactEdit?"Contact updated":"Contact added");setContactOpen(false);loadContacts()}
    catch{notify("Save failed","error")}finally{setSaving(false)}
  };

  const saveRun=async()=>{
    if(saving)return;
    if(!runForm.sequence_id?.toString().trim()){notify("Sequence required","error");return}
    if(!runForm.run_name?.trim()){notify("Run name required","error");return}
    setSaving(true);
    try{runEdit?await api.put(`/EmailCampaignRun/${runForm.id}`,runForm):await api.post("/EmailCampaignRun",runForm);notify(runEdit?"Run updated":"Run scheduled");setRunOpen(false);loadRuns()}
    catch{notify("Save failed","error")}finally{setSaving(false)}
  };

  const executeRun=async(run)=>{try{await api.post(`/EmailCampaignRun/${run.id}/execute`);notify(`"${run.run_name}" launched! Emails being sent.`);loadRuns()}catch{notify("Launch failed","error")}};
  const pauseRun=async(run)=>{try{await api.put(`/EmailCampaignRun/${run.id}`,{...run,status:"Paused"});notify("Run paused","warning");loadRuns()}catch{notify("Pause failed","error")}};

  const delSeq=async id=>{try{await api.delete(`/EmailSequence/${id}`);notify("Deleted","warning");loadSeq()}catch{notify("Delete failed","error")}};
  const delEmail=async id=>{try{await api.delete(`/EmailStep/${id}`);notify("Deleted","warning");loadEmails()}catch{notify("Delete failed","error")}};
  const delContact=async id=>{try{await api.delete(`/EmailContact/${id}`);notify("Deleted","warning");loadContacts()}catch{notify("Delete failed","error")}};
  const delRun=async id=>{try{await api.delete(`/EmailCampaignRun/${id}`);notify("Deleted","warning");loadRuns()}catch{notify("Delete failed","error")}};

  const fSeq=sequences.filter(s=>(s.sequence_name||"").toLowerCase().includes(seqSearch.toLowerCase()));
  const fEmails=emails.filter(e=>(e.email_subject||"").toLowerCase().includes(emailSearch.toLowerCase()));
  const fContacts=contacts.filter(c=>(c.recipient_email||"").toLowerCase().includes(contactSearch.toLowerCase()));
  const fRuns=runs.filter(r=>(r.run_name||"").toLowerCase().includes(runSearch.toLowerCase()));

  const kpi=[
    {label:"Total Sequences",value:sequences.length,cls:"kpi-purple",icon:"📧"},
    {label:"Active Sequences",value:sequences.filter(s=>s.status==="Active").length,cls:"kpi-green",icon:"✅"},
    {label:"Email Steps",value:emails.length,cls:"kpi-blue",icon:"📩"},
    {label:"Active Contacts",value:contacts.filter(c=>c.status==="Active").length,cls:"kpi-red",icon:"👥"},
  ];

  return(
    <>
      <style>{css}</style>
      <div className="es-app">
        <div className="es-header">
          <div className="hdr-left">
            <div className="hdr-icon">{Ico.email}</div>
            <div>
              <div className="hdr-title">Email Sequence & Drip Engine</div>
              <div className="hdr-sub">Build multi-step drip campaigns · Real SMTP send · Live run tracking</div>
            </div>
          </div>
        </div>
        <div className="kpi-row">{kpi.map((k,i)=><div key={i} className={`kpi-card ${k.cls}`}><div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div><div className="kpi-icon">{k.icon}</div></div>)}</div>
        <div className="main-card">
          <div className="tab-bar">
            {[[0,Ico.seq,"Sequences"],[1,Ico.step,"Email Steps"],[2,Ico.contacts,"Contacts"],[3,Ico.run,"Campaign Runs"]].map(([i,ico,lbl])=>(
              <button key={i} className={`tab-btn${tab===i?" active":""}`} onClick={()=>setTab(i)}>{ico} {lbl}</button>
            ))}
          </div>

          {/* ── Tab 0: Sequences ── */}
          {tab===0&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search sequences…" value={seqSearch} onChange={e=>setSeqSearch(e.target.value)}/></div>
              <button className="btn-primary btn-purple" onClick={()=>{setSeqForm(emptySeq);setSeqEdit(false);setSeqOpen(true)}}>{Ico.plus} New Sequence</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Sequence Name","From Email","Trigger","Status","Steps","A/B","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fSeq.length===0?<tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">📧</div>No sequences yet.</div></td></tr>:fSeq.map(s=>{
                  const sc=emails.filter(e=>String(e.sequence_id)===String(s.id)).length;
                  return(<tr key={s.id}>
                    <td><div style={{display:"flex",alignItems:"center",gap:8}}><div className="es-avatar">{(s.sequence_name||"S")[0]}</div><span style={{fontWeight:600}}>{s.sequence_name}</span></div></td>
                    <td>{s.from_email||"—"}</td><td>{s.trigger_type||"—"}</td>
                    <td><Badge label={s.status||"—"} map={STATUS_MAPS.seq} mapKey={s.status}/></td>
                    <td><span className="badge" style={{background:"#EDE9FE",color:"#7C3AED"}}>{sc} step{sc!==1?"s":""}</span></td>
                    <td><span className="badge" style={{background:s.is_ab_test?"#F5F3FF":"#F1F5F9",color:s.is_ab_test?"#7C3AED":"#64748B"}}>{s.is_ab_test?"Yes":"No"}</span></td>
                    <td><div className="act-btns">
                      <button className="act-btn go" title="Drip Timeline" onClick={()=>setDripSeq(s)}>{Ico.drip}</button>
                      <button className="act-btn edit" title="Edit" onClick={()=>{setSeqForm(s);setSeqEdit(true);setSeqOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn clone" title="Clone" onClick={()=>cloneSeq(s)}>{Ico.clone}</button>
                      <button className="act-btn del" title="Delete" onClick={()=>setSeqDel({open:true,id:s.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>);
                })}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 1: Email Steps ── */}
          {tab===1&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search steps…" value={emailSearch} onChange={e=>setEmailSearch(e.target.value)}/></div>
              <button className="btn-primary btn-blue" onClick={()=>{setEmailForm(emptyEmail);setEmailEdit(false);setEmailOpen(true)}}>{Ico.plus} Add Email Step</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["#","Subject","Sequence","Delay(d)","Trigger","From","Active","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fEmails.length===0?<tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">📩</div>No email steps yet.</div></td></tr>:fEmails.map((e,i)=>{
                  const sName=sequences.find(s=>String(s.id)===String(e.sequence_id))?.sequence_name;
                  const isExp=expandStep===e.id;
                  return(<React.Fragment key={e.id}>
                    <tr>
                      <td><span style={{fontWeight:700,color:"#7C3AED"}}>{e.email_order||i+1}</span></td>
                      <td style={{maxWidth:200}}><button className="btn-ghost" onClick={()=>setExpandStep(isExp?null:e.id)}>{e.email_subject||"(no subject)"} <span style={{display:"inline-block",transform:isExp?"rotate(180deg)":"none",transition:"transform .2s"}}>{Ico.chev}</span></button></td>
                      <td><span className="mono" style={{fontSize:11}}>{sName||e.sequence_id||"—"}</span></td>
                      <td>{e.send_delay_days??"—"}</td>
                      <td><span className="badge" style={{background:"#EFF6FF",color:"#2563EB"}}>{e.trigger_type||"—"}</span></td>
                      <td>{e.from_email||"—"}</td>
                      <td><span className="badge" style={{background:e.is_active?"#DCFCE7":"#F1F5F9",color:e.is_active?"#16A34A":"#64748B"}}>{e.is_active?"Active":"Inactive"}</span></td>
                      <td><div className="act-btns">
                        <button className="act-btn go" title="Preview" onClick={()=>setPreviewStep(e)}>{Ico.eye}</button>
                        <button className="act-btn edit" title="Edit" onClick={()=>{setEmailForm({...e});setEmailEdit(true);setEmailOpen(true)}}>{Ico.edit}</button>
                        <button className="act-btn del" title="Delete" onClick={()=>setEmailDel({open:true,id:e.id})}>{Ico.trash}</button>
                      </div></td>
                    </tr>
                    {isExp&&<tr className="expand-row"><td colSpan={8}><div className="expand-inner">
                      <div><div className="expand-label">Email Body</div><div className="expand-body" dangerouslySetInnerHTML={{__html:e.email_body||"<em>No body</em>"}}/></div>
                      <div><div className="expand-label">Notes</div><div className="expand-body">{e.notes||"—"}</div></div>
                    </div></td></tr>}
                  </React.Fragment>);
                })}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 2: Contacts ── */}
          {tab===2&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search contacts…" value={contactSearch} onChange={e=>setContactSearch(e.target.value)}/></div>
              <button className="btn-primary btn-green" onClick={()=>{setContactForm(emptyContact);setContactEdit(false);setContactOpen(true)}}>{Ico.plus} Add Contact</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Email","First Name","Last Name","Company","List","Status","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fContacts.length===0?<tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">👥</div>No contacts yet.</div></td></tr>:fContacts.map(c=>(
                  <tr key={c.id}>
                    <td><div style={{display:"flex",alignItems:"center",gap:8}}><div className="es-avatar" style={{background:"linear-gradient(135deg,#22C55E,#15803D)"}}>{(c.first_name||c.recipient_email||"?")[0].toUpperCase()}</div><span style={{fontWeight:600}}>{c.recipient_email}</span></div></td>
                    <td>{c.first_name||"—"}</td><td>{c.last_name||"—"}</td><td>{c.company||"—"}</td><td>{c.list_name||c.list_id||"—"}</td>
                    <td><Badge label={c.status||"—"} map={STATUS_MAPS.contact} mapKey={c.status}/></td>
                    <td><div className="act-btns">
                      <button className="act-btn edit" title="Edit" onClick={()=>{setContactForm(c);setContactEdit(true);setContactOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" title="Delete" onClick={()=>setContactDel({open:true,id:c.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 3: Campaign Runs ── */}
          {tab===3&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search runs…" value={runSearch} onChange={e=>setRunSearch(e.target.value)}/></div>
              <div className="toolbar-right">
                {runs.some(r=>r.status==="Running")&&<span style={{fontSize:11,color:"#16A34A",fontWeight:700,display:"flex",alignItems:"center",gap:4}}><span style={{width:7,height:7,borderRadius:"50%",background:"#16A34A",display:"inline-block",animation:"pulse 1.2s infinite"}}/>Live polling</span>}
                <button className="btn-primary btn-amber" onClick={()=>{setRunForm(emptyRun);setRunEdit(false);setRunOpen(true)}}>{Ico.plus} Schedule Run</button>
              </div>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Run Name","Sequence","Scheduled At","Daily Limit","Status","Progress","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fRuns.length===0?<tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">▶️</div>No campaign runs yet. Schedule one to start sending drip emails.</div></td></tr>:fRuns.map(r=>{
                  const sName=sequences.find(s=>String(s.id)===String(r.sequence_id))?.sequence_name;
                  return(<tr key={r.id}>
                    <td style={{fontWeight:600}}>{r.run_name}</td>
                    <td><span className="mono" style={{fontSize:11}}>{sName||r.sequence_id||"—"}</span></td>
                    <td><span className="mono">{r.scheduled_at||"—"}</span></td>
                    <td>{r.send_limit_per_day??"—"}</td>
                    <td><RunBadge status={r.status}/></td>
                    <td style={{maxWidth:180,fontSize:11.5,color:"#64748B",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.notes||"—"}</td>
                    <td><div className="act-btns">
                      {r.status==="Scheduled"&&<button className="act-btn go" title="Execute Now" onClick={()=>executeRun(r)}>{Ico.play}</button>}
                      {r.status==="Running"&&<button className="act-btn clone" title="Pause" onClick={()=>pauseRun(r)}>{Ico.pause}</button>}
                      {r.status==="Paused"&&<button className="act-btn go" title="Resume" onClick={()=>executeRun(r)}>{Ico.play}</button>}
                      <button className="act-btn edit" title="Edit" onClick={()=>{setRunForm(r);setRunEdit(true);setRunOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" title="Delete" onClick={()=>setRunDel({open:true,id:r.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>);
                })}
              </tbody>
            </table></div>
          </>)}
        </div>

        {/* ── Modals ── */}
        <DripModal open={!!dripSeq} seq={dripSeq} steps={emails} onClose={()=>setDripSeq(null)}/>
        <PreviewModal open={!!previewStep} step={previewStep} onClose={()=>setPreviewStep(null)} notify={notify}/>

        {seqOpen&&(
          <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setSeqOpen(false)}>
            <div className="modal-box">
              <div className="modal-hdr hdr-purple"><div className="modal-hdr-left"><div className="modal-hdr-icon">📧</div><div><div className="modal-hdr-title">{seqEdit?"Edit":"New"} Email Sequence</div><div className="modal-hdr-sub">{seqEdit?"Update":"Create a drip email sequence"}</div></div></div><button className="modal-close" onClick={()=>!saving&&setSeqOpen(false)}>{Ico.x}</button></div>
              <div className="modal-body">
                <div className="info-banner">💡 After creating, add steps in "Email Steps" tab, then launch a Campaign Run to send.</div>
                <div className="sec-block"><div className="sec-divider purple">Sequence Info <span/></div>
                  <div className="form-grid-2"><FG label="Sequence Name" req><FInput form={seqForm} set={setSeqForm} name="sequence_name" placeholder="e.g. SaaS Outreach Q3"/></FG><FG label="Campaign ID"><FInput form={seqForm} set={setSeqForm} name="campaign_id" placeholder="Campaign ID"/></FG></div>
                  <div className="form-grid-2"><FG label="From Name"><FInput form={seqForm} set={setSeqForm} name="from_name" placeholder="e.g. Rahul from SURE"/></FG><FG label="From Email" req><FInput form={seqForm} set={setSeqForm} name="from_email" placeholder="rahul@company.com"/></FG></div>
                  <div className="form-grid-2"><FG label="Reply-To Email"><FInput form={seqForm} set={setSeqForm} name="reply_to_email" placeholder="reply@company.com"/></FG><FG label="Status" req><FSelect form={seqForm} set={setSeqForm} name="status" opts={SEQ_STATUSES} placeholder="Select status"/></FG></div>
                  <div className="form-grid-2"><FG label="Trigger Type"><FSelect form={seqForm} set={setSeqForm} name="trigger_type" opts={SEQ_TRIGGERS} placeholder="Select trigger"/></FG><FG label="A/B Test"><FToggle form={seqForm} set={setSeqForm} name="is_ab_test" label={{on:"Enabled",off:"Disabled"}}/></FG></div>
                  {seqForm.is_ab_test&&<div className="form-grid-1"><FG label="A/B Variant"><FInput form={seqForm} set={setSeqForm} name="ab_test_variant" placeholder="e.g. Variant A: Short subject"/></FG></div>}
                </div>
                <div className="sec-block"><div className="sec-divider purple">Description <span/></div><FG label="Description"><FTextarea form={seqForm} set={setSeqForm} name="description" placeholder="Sequence goal and audience…" rows={2}/></FG></div>
              </div>
              <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setSeqOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveSeq} cls="btn-purple" label={<>{seqEdit?"Update":"Create"} Sequence</>} savingLabel={seqEdit?"Updating…":"Creating…"}/></div>
            </div>
          </div>
        )}

        {emailOpen&&(
          <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setEmailOpen(false)}>
            <div className="modal-box modal-box-lg">
              <div className="modal-hdr hdr-blue"><div className="modal-hdr-left"><div className="modal-hdr-icon">📩</div><div><div className="modal-hdr-title">{emailEdit?"Edit":"Add"} Email Step</div><div className="modal-hdr-sub">Configure a drip step with rich HTML body</div></div></div><button className="modal-close" onClick={()=>!saving&&setEmailOpen(false)}>{Ico.x}</button></div>
              <div className="modal-body">
                <div className="sec-block"><div className="sec-divider blue">Step Info <span/></div>
                  <div className="form-grid-2">
                    <FG label="Email Subject" req><FInput form={emailForm} set={setEmailForm} name="email_subject" placeholder="e.g. Following up…"/></FG>
                    <FG label="Sequence" req>
                      <select className="form-select" value={emailForm.sequence_id||""} onChange={e=>setEmailForm(p=>({...p,sequence_id:e.target.value}))}>
                        <option value="">Select sequence</option>
                        {sequences.map(s=><option key={s.id} value={s.id}>{s.sequence_name}</option>)}
                      </select>
                    </FG>
                  </div>
                  <div className="form-grid-2"><FG label="Send Delay (Days)"><FInput form={emailForm} set={setEmailForm} name="send_delay_days" placeholder="e.g. 3" type="number"/></FG><FG label="Email Order"><FInput form={emailForm} set={setEmailForm} name="email_order" placeholder="e.g. 1" type="number"/></FG></div>
                  <div className="form-grid-2"><FG label="Trigger Type"><FSelect form={emailForm} set={setEmailForm} name="trigger_type" opts={EMAIL_TRIGGERS} placeholder="Select trigger"/></FG><FG label="From Email"><FInput form={emailForm} set={setEmailForm} name="from_email" placeholder="sender@company.com"/></FG></div>
                  <div className="form-grid-2"><FG label="From Name"><FInput form={emailForm} set={setEmailForm} name="from_name" placeholder="Sender name"/></FG><FG label="Active"><FToggle form={emailForm} set={setEmailForm} name="is_active" label={{on:"Active",off:"Inactive"}}/></FG></div>
                </div>
                <div className="sec-block"><div className="sec-divider blue">Email Body <span/></div>
                  <FG label="HTML Body (Rich Editor)">
                    <RichEmailEditor value={emailForm.email_body||""} onChange={html=>setEmailForm(p=>({...p,email_body:html}))}/>
                  </FG>
                </div>
                <div className="sec-block"><div className="sec-divider blue">Notes <span/></div><FG label="Internal Notes"><FTextarea form={emailForm} set={setEmailForm} name="notes" placeholder="Internal notes…" rows={2}/></FG></div>
              </div>
              <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setEmailOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveEmail} cls="btn-blue" label={<>{emailEdit?"Update":"Add"} Email Step</>} savingLabel={emailEdit?"Updating…":"Adding…"}/></div>
            </div>
          </div>
        )}

        {contactOpen&&(
          <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setContactOpen(false)}>
            <div className="modal-box">
              <div className="modal-hdr hdr-green"><div className="modal-hdr-left"><div className="modal-hdr-icon">👥</div><div><div className="modal-hdr-title">{contactEdit?"Edit":"Add"} Contact</div><div className="modal-hdr-sub">Add to email list</div></div></div><button className="modal-close" onClick={()=>!saving&&setContactOpen(false)}>{Ico.x}</button></div>
              <div className="modal-body">
                <div className="sec-block"><div className="sec-divider green">Contact Info <span/></div>
                  <div className="form-grid-2"><FG label="Recipient Email" req><FInput form={contactForm} set={setContactForm} name="recipient_email" placeholder="contact@company.com"/></FG><FG label="List Name"><FInput form={contactForm} set={setContactForm} name="list_name" placeholder="e.g. SaaS Prospects Q3"/></FG></div>
                  <div className="form-grid-2"><FG label="First Name"><FInput form={contactForm} set={setContactForm} name="first_name" placeholder="First"/></FG><FG label="Last Name"><FInput form={contactForm} set={setContactForm} name="last_name" placeholder="Last"/></FG></div>
                  <div className="form-grid-2"><FG label="Company"><FInput form={contactForm} set={setContactForm} name="company" placeholder="Company"/></FG><FG label="Phone"><FInput form={contactForm} set={setContactForm} name="phone" placeholder="+91 9876543210"/></FG></div>
                  <div className="form-grid-2"><FG label="Status"><FSelect form={contactForm} set={setContactForm} name="status" opts={CONTACT_STATUSES} placeholder="Select status"/></FG><FG label="List ID"><FInput form={contactForm} set={setContactForm} name="list_id" placeholder="List ID"/></FG></div>
                </div>
                <div className="sec-block"><div className="sec-divider green">Additional <span/></div><FG label="Custom Fields (JSON)"><FTextarea form={contactForm} set={setContactForm} name="custom_fields" placeholder='{"industry":"SaaS"}' rows={2}/></FG></div>
              </div>
              <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setContactOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveContact} cls="btn-green" label={<>{contactEdit?"Update":"Add"} Contact</>} savingLabel={contactEdit?"Updating…":"Adding…"}/></div>
            </div>
          </div>
        )}

        {runOpen&&(
          <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setRunOpen(false)}>
            <div className="modal-box">
              <div className="modal-hdr hdr-amber"><div className="modal-hdr-left"><div className="modal-hdr-icon">▶️</div><div><div className="modal-hdr-title">{runEdit?"Edit":"Schedule"} Campaign Run</div><div className="modal-hdr-sub">Then click ▶ Play to execute and send real emails</div></div></div><button className="modal-close" onClick={()=>!saving&&setRunOpen(false)}>{Ico.x}</button></div>
              <div className="modal-body">
                <div className="info-banner">🚀 Save first, then click the ▶ Play button in the table to trigger real SMTP email delivery via the backend.</div>
                <div className="sec-block"><div className="sec-divider amber">Run Details <span/></div>
                  <div className="form-grid-2">
                    <FG label="Run Name" req><FInput form={runForm} set={setRunForm} name="run_name" placeholder="e.g. Q3 SaaS Wave 1"/></FG>
                    <FG label="Sequence" req>
                      <select className="form-select" value={runForm.sequence_id||""} onChange={e=>setRunForm(p=>({...p,sequence_id:e.target.value}))}>
                        <option value="">Select sequence</option>
                        {sequences.map(s=><option key={s.id} value={s.id}>{s.sequence_name}</option>)}
                      </select>
                    </FG>
                  </div>
                  <div className="form-grid-2"><FG label="Contact List ID"><FInput form={runForm} set={setRunForm} name="list_id" placeholder="List ID"/></FG><FG label="Daily Send Limit"><FInput form={runForm} set={setRunForm} name="send_limit_per_day" placeholder="e.g. 200" type="number"/></FG></div>
                  <div className="form-grid-2"><FG label="Scheduled At"><FInput form={runForm} set={setRunForm} name="scheduled_at" type="datetime-local"/></FG><FG label="Status"><FSelect form={runForm} set={setRunForm} name="status" opts={RUN_STATUSES} placeholder="Select status"/></FG></div>
                </div>
                <div className="sec-block"><div className="sec-divider amber">Notes <span/></div><FG label="Notes"><FTextarea form={runForm} set={setRunForm} name="notes" placeholder="Internal notes…" rows={2}/></FG></div>
              </div>
              <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setRunOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveRun} cls="btn-amber" label={<>{runEdit?"Update":"Schedule"} Run</>} savingLabel={runEdit?"Updating…":"Scheduling…"}/></div>
            </div>
          </div>
        )}

        <ConfirmDelete open={seqDel.open} label="Sequence" onCancel={()=>setSeqDel({open:false,id:null})} onConfirm={()=>{delSeq(seqDel.id);setSeqDel({open:false,id:null})}}/>
        <ConfirmDelete open={emailDel.open} label="Email Step" onCancel={()=>setEmailDel({open:false,id:null})} onConfirm={()=>{delEmail(emailDel.id);setEmailDel({open:false,id:null})}}/>
        <ConfirmDelete open={contactDel.open} label="Contact" onCancel={()=>setContactDel({open:false,id:null})} onConfirm={()=>{delContact(contactDel.id);setContactDel({open:false,id:null})}}/>
        <ConfirmDelete open={runDel.open} label="Run" onCancel={()=>setRunDel({open:false,id:null})} onConfirm={()=>{delRun(runDel.id);setRunDel({open:false,id:null})}}/>

        {toast&&<Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast}/>}
      </div>
    </>
  );
}