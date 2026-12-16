import React, { useEffect, useRef, useState } from "react";
import { getDropdownValues } from "../../data/dropdownService";
import api from "../../api/api";

const emptyGroup = { id:null,group_name:"",wa_number:"",account_name:"",deal_stage:"",owner:"",region:"",status:"",group_type:"",description:"" };
const emptyMsg   = { id:null,group_id:"",sender_name:"",message_text:"",message_category:"",priority:"",message_date:"",response_status:"",assigned_to:"",notes:"" };
const emptyTask  = { id:null,task_title:"",group_id:"",assigned_to:"",due_date:"",priority:"",status:"",source_message:"",notes:"" };
const emptyInsight={ id:null,group_id:"",insight_type:"",summary:"",action_items:"",risk_level:"",buying_signal:"",sentiment:"",generated_date:"" };
const emptySeq   = { id:null,sequence_name:"",wa_number:"",trigger_type:"",status:"",description:"" };
const emptyWAStep= { id:null,sequence_id:"",message_text:"",send_delay_days:"",step_order:"",template_id:"",notes:"" };

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body,#root{font-family:'DM Sans',sans-serif;background:#EEF2F7;min-height:100vh;color:#0F172A}
  .wa-app{padding:28px;max-width:1380px;margin:0 auto}
  .wa-header{background:linear-gradient(135deg,#064E3B 0%,#059669 45%,#25D366 80%,#5EE6A8 100%);border-radius:16px;padding:22px 28px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;margin-bottom:22px;box-shadow:0 8px 32px rgba(6,78,59,.28)}
  .wa-header::before{content:'';position:absolute;top:-60px;right:-60px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.06)}
  .hdr-left{display:flex;align-items:center;gap:14px;position:relative;z-index:1}
  .hdr-icon{width:46px;height:46px;background:rgba(255,255,255,.16);border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:22px;border:1px solid rgba(255,255,255,.24)}
  .hdr-title{font-size:20px;font-weight:800;color:#fff;line-height:1.2}
  .hdr-sub{font-size:12px;color:rgba(255,255,255,.68);margin-top:3px}
  .kpi-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
  .kpi-card{border-radius:13px;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden;transition:transform .18s}
  .kpi-card:hover{transform:translateY(-2px)}
  .kpi-card::after{content:'';position:absolute;right:-16px;bottom:-16px;width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.08)}
  .kpi-emerald{background:linear-gradient(135deg,#064E3B,#059669);box-shadow:0 4px 16px rgba(5,150,105,.3)}
  .kpi-green{background:linear-gradient(135deg,#14532D,#22C55E);box-shadow:0 4px 16px rgba(34,197,94,.28)}
  .kpi-blue{background:linear-gradient(135deg,#1E3A8A,#2563EB);box-shadow:0 4px 16px rgba(37,99,235,.28)}
  .kpi-amber{background:linear-gradient(135deg,#92400E,#D97706);box-shadow:0 4px 16px rgba(217,119,6,.28)}
  .kpi-icon{width:40px;height:40px;background:rgba(255,255,255,.16);border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;position:relative;z-index:1;border:1px solid rgba(255,255,255,.2)}
  .kpi-label{font-size:9px;font-weight:700;color:rgba(255,255,255,.72);text-transform:uppercase;letter-spacing:.07em;margin-bottom:5px}
  .kpi-value{font-size:28px;font-weight:800;color:#fff;line-height:1}
  .main-card{background:#fff;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 2px 8px rgba(0,0,0,.05);overflow:hidden}
  .tab-bar{display:flex;border-bottom:1px solid #E8EDF5;padding:0 4px;background:#FAFBFD;flex-wrap:wrap}
  .tab-btn{padding:12px 16px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;color:#64748B;background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s;margin-bottom:-1px;white-space:nowrap}
  .tab-btn:hover{color:#25D366}
  .tab-btn.active{color:#25D366;border-bottom-color:#25D366}
  .toolbar{padding:14px 20px;border-bottom:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  .toolbar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .search-wrap{position:relative}
  .search-icon{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none;display:flex}
  .search-input{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:9px;padding:8px 12px 8px 34px;outline:none;width:220px;transition:all .15s}
  .search-input:focus{background:#fff;border-color:#25D366;box-shadow:0 0 0 3px rgba(37,211,102,.1)}
  .tbl-wrap{overflow-x:auto}
  table{width:100%;border-collapse:collapse}
  thead{background:#F8FAFC}
  th{font-size:10px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.07em;padding:10px 14px;text-align:left;border-bottom:1px solid #E8EDF5;white-space:nowrap}
  td{font-size:13px;color:#1E293B;padding:11px 14px;border-bottom:1px solid #F1F5F9;vertical-align:middle}
  tr:last-child td{border-bottom:none}
  tr:hover td{background:#F0FDF4}
  .mono{font-family:'DM Mono',monospace;font-size:11.5px}
  .wa-avatar{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#25D366,#128C7E);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0}
  .badge{display:inline-flex;align-items:center;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:6px;white-space:nowrap}
  .act-btn{background:none;border:none;cursor:pointer;padding:5px;border-radius:6px;display:flex;align-items:center;transition:all .12s;color:#94A3B8}
  .act-btn.edit{color:#2563EB}.act-btn.edit:hover{background:#EFF6FF}
  .act-btn.del{color:#DC2626}.act-btn.del:hover{background:#FEF2F2}
  .act-btn.go{color:#059669}.act-btn.go:hover{background:#ECFDF5}
  .act-btn.send-wa{color:#25D366}.act-btn.send-wa:hover{background:#F0FDF4}
  .act-btns{display:flex;gap:3px}
  .spinner-wrap{display:flex;align-items:center;justify-content:center;padding:52px}
  .spinner{width:26px;height:26px;border:3px solid #E2E8F0;border-top-color:#25D366;border-radius:50%;animation:spin .7s linear infinite}
  .btn-spinner{width:13px;height:13px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite;display:inline-block}
  @keyframes spin{to{transform:rotate(360deg)}}
  .empty-state{text-align:center;padding:52px 20px;color:#94A3B8;font-size:13px}
  .empty-icon{font-size:38px;margin-bottom:10px}
  .wa-toast{position:fixed;bottom:24px;right:24px;z-index:3000;padding:12px 18px;border-radius:10px;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.15);display:flex;align-items:center;gap:8px;animation:toastIn .2s ease;font-family:'DM Sans',sans-serif}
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
  .hdr-wa{background:linear-gradient(135deg,#064E3B 0%,#059669 45%,#25D366 100%)}
  .hdr-blue{background:linear-gradient(135deg,#1E3A8A 0%,#2563EB 100%)}
  .hdr-purple{background:linear-gradient(135deg,#4C1D95 0%,#7C3AED 100%)}
  .hdr-amber{background:linear-gradient(135deg,#92400E 0%,#D97706 100%)}
  .hdr-teal{background:linear-gradient(135deg,#134E4A 0%,#0D9488 100%)}
  .sec-divider{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-bottom:12px;display:flex;align-items:center;gap:8px}
  .sec-divider.green{color:#25D366}.sec-divider.blue{color:#2563EB}.sec-divider.purple{color:#7C3AED}.sec-divider.amber{color:#D97706}.sec-divider.teal{color:#0D9488}
  .sec-divider::after{content:'';flex:1;height:1px;background:#E2E8F0}
  .sec-block{margin-bottom:18px}
  .form-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
  .form-grid-1{margin-bottom:14px}
  .form-group{display:flex;flex-direction:column;gap:5px}
  .form-label{font-size:10.5px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.06em}
  .form-label .req{color:#EF4444;margin-left:3px}
  .form-input,.form-select,.form-textarea{font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#fff;border:1.5px solid #E2E8F0;border-radius:9px;padding:10px 13px;width:100%;outline:none;transition:border .15s,box-shadow .15s}
  .form-input:focus,.form-select:focus,.form-textarea:focus{border-color:#25D366;box-shadow:0 0 0 3px rgba(37,211,102,.1)}
  .form-textarea{resize:vertical;min-height:80px}
  select.form-select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:30px}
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
  .btn-wa{background:linear-gradient(135deg,#25D366,#128C7E)}
  .btn-blue{background:linear-gradient(135deg,#2563EB,#1D4ED8)}
  .btn-purple{background:linear-gradient(135deg,#7C3AED,#6D28D9)}
  .btn-amber{background:linear-gradient(135deg,#D97706,#B45309)}
  .btn-teal{background:linear-gradient(135deg,#0D9488,#0F766E)}
  .btn-red{background:#DC2626}.btn-red:hover{background:#B91C1C}
  .btn-outline{background:#fff;color:#475569;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;padding:8px 16px;border-radius:8px;border:1.5px solid #CBD5E1;cursor:pointer;transition:all .15s}
  .btn-outline:hover{border-color:#94A3B8;background:#F8FAFC}
  .btn-ghost{background:none;border:none;cursor:pointer;font-size:12px;font-weight:600;color:#059669;padding:4px 8px;border-radius:6px;transition:all .12s;display:inline-flex;align-items:center;gap:4px}
  .btn-ghost:hover{background:#F0FDF4}
  .info-banner{background:#ECFDF5;border:1px solid #A7F3D0;border-radius:10px;padding:10px 14px;font-size:12px;color:#065F46;margin-bottom:14px;display:flex;align-items:center;gap:8px}

  /* ── CHAT PANEL ── */
  .chat-panel{display:flex;flex-direction:column;height:calc(100vh - 64px - 80px);max-height:600px}
  .chat-header{padding:12px 20px;background:#F0FDF4;border-bottom:1px solid #D1FAE5;display:flex;align-items:center;gap:10px;flex-shrink:0}
  .chat-wa-num{font-family:'DM Mono',monospace;font-size:12px;color:#065F46;font-weight:700}
  .chat-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#ECE5DD}
  .bubble-wrap-out{display:flex;justify-content:flex-end}
  .bubble-wrap-in{display:flex;justify-content:flex-start}
  .bubble{max-width:72%;padding:9px 13px;border-radius:10px;font-size:13px;line-height:1.5;position:relative}
  .bubble-out{background:#DCF8C6;border-radius:10px 10px 2px 10px;color:#0F172A}
  .bubble-in{background:#fff;border-radius:10px 10px 10px 2px;color:#0F172A}
  .bubble-meta{font-size:10px;color:#94A3B8;margin-top:4px;display:flex;align-items:center;gap:4px;justify-content:flex-end}
  .bubble-status{font-size:11px}
  .chat-input-row{padding:12px 16px;background:#F0FDF4;border-top:1px solid #D1FAE5;display:flex;gap:8px;align-items:flex-end;flex-shrink:0}
  .chat-textarea{flex:1;font-family:'DM Sans',sans-serif;font-size:13px;color:#0F172A;background:#fff;border:1.5px solid #D1FAE5;border-radius:9px;padding:9px 12px;outline:none;resize:none;min-height:40px;max-height:100px;transition:border .15s}
  .chat-textarea:focus{border-color:#25D366;box-shadow:0 0 0 3px rgba(37,211,102,.1)}
  .template-bar{padding:8px 16px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
  .tmpl-chip{font-size:11px;font-weight:600;padding:4px 9px;border-radius:20px;background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0;cursor:pointer;transition:all .12s}
  .tmpl-chip:hover{background:#D1FAE5}

  /* ── WA SEQUENCE DRIP ── */
  .wa-drip-timeline{position:relative;padding-left:32px}
  .wa-drip-line{position:absolute;left:11px;top:0;bottom:0;width:2px;background:linear-gradient(180deg,#25D366,#059669);border-radius:2px}
  .wa-drip-step{position:relative;margin-bottom:16px}
  .wa-drip-dot{position:absolute;left:-26px;top:10px;width:14px;height:14px;border-radius:50%;background:#25D366;border:2px solid #fff;box-shadow:0 0 0 2px #25D366;z-index:1}
  .wa-drip-card{background:#fff;border-radius:10px;border:1px solid #E2E8F0;padding:12px 14px;box-shadow:0 2px 6px rgba(0,0,0,.04)}
  .wa-drip-day{font-size:10px;font-weight:700;color:#25D366;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}
  .wa-drip-text{font-size:13px;color:#0F172A;line-height:1.5}

  /* ── DELIVERY STATUS ── */
  .del-sent{color:#94A3B8}.del-delivered{color:#25D366}.del-read{color:#25D366;font-weight:700}.del-failed{color:#DC2626}

  @media (max-width:700px){.kpi-row{grid-template-columns:1fr 1fr}.form-grid-2{grid-template-columns:1fr}}
`;

const Ico = {
  wa:<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>,
  group:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  msg:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  task:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  bot:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><line x1="12" y1="3" x2="12" y2="7"/><circle cx="12" cy="3" r="1"/></svg>,
  seq:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  chat:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="9" y1="10" x2="15" y2="10"/><line x1="9" y1="14" x2="13" y2="14"/></svg>,
  send:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  plus:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  search:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  x:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  broadcast:<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
};

const STATUS_MAPS={
  group:{Active:{c:"#16A34A",bg:"#DCFCE7"},Inactive:{c:"#DC2626",bg:"#FEE2E2"},Archived:{c:"#B45309",bg:"#FEF3C7"}},
  msg:{Responded:{c:"#16A34A",bg:"#DCFCE7"},Pending:{c:"#D97706",bg:"#FEF3C7"},Escalated:{c:"#DC2626",bg:"#FEE2E2"},Missed:{c:"#7C3AED",bg:"#F5F3FF"}},
  task:{Open:{c:"#2563EB",bg:"#DBEAFE"},"In Progress":{c:"#D97706",bg:"#FEF3C7"},Completed:{c:"#16A34A",bg:"#DCFCE7"},Overdue:{c:"#DC2626",bg:"#FEE2E2"}},
  risk:{High:{c:"#DC2626",bg:"#FEE2E2"},Medium:{c:"#D97706",bg:"#FEF3C7"},Low:{c:"#16A34A",bg:"#DCFCE7"}},
  delivery:{sent:{c:"#94A3B8",label:"✓ Sent"},delivered:{c:"#25D366",label:"✓✓ Delivered"},read:{c:"#25D366",label:"✓✓ Read"},failed:{c:"#DC2626",label:"✗ Failed"}},
};
function getBadge(map,key){return map[key]||{c:"#64748B",bg:"#F1F5F9"}}
function Badge({label,map,mapKey}){const s=getBadge(map,mapKey||label);return <span className="badge" style={{background:s.bg,color:s.c}}>{label||"—"}</span>}

const WA_TEMPLATES=[
  {id:1,name:"Follow Up",text:"Hi {{name}}, following up on our conversation. Are you available for a quick call this week?"},
  {id:2,name:"Demo Invite",text:"Hi {{name}}, I'd love to give you a 15-min demo of SURE CRM. Would tomorrow work?"},
  {id:3,name:"Proposal Sent",text:"Hi {{name}}, I've sent the proposal to your email. Let me know if you have questions!"},
  {id:4,name:"Check-In",text:"Hi {{name}}, just checking in — how are things going on your end?"},
  {id:5,name:"Meeting Confirm",text:"Hi {{name}}, confirming our meeting scheduled for {{time}}. Looking forward to it!"},
];

function Toast({msg,type,onClose}){useEffect(()=>{const t=setTimeout(onClose,3500);return()=>clearTimeout(t)},[onClose]);return <div className={`wa-toast toast-${type}`}>{type==="success"?"✓":type==="warning"?"🗑":"✕"} {msg}</div>}
function useToast(){const[toast,setToast]=useState(null);const notify=(msg,type="success")=>setToast({msg,type,key:Date.now()});return{toast,notify,clearToast:()=>setToast(null)}}

function FG({label,req,children}){return <div className="form-group"><label className="form-label">{label}{req&&<span className="req">*</span>}</label>{children}</div>}
function FInput({form,set,name,placeholder,type="text"}){return <input className="form-input" type={type} value={form[name]||""} placeholder={placeholder} onChange={e=>set(p=>({...p,[name]:e.target.value}))} style={type==="date"?{colorScheme:"light"}:undefined}/>}
function FTextarea({form,set,name,placeholder,rows=3}){return <textarea className="form-textarea" rows={rows} value={form[name]||""} placeholder={placeholder} onChange={e=>set(p=>({...p,[name]:e.target.value}))}/>}
function FSelect({form,set,name,opts,placeholder}){return <select className="form-select" value={form[name]||""} onChange={e=>set(p=>({...p,[name]:e.target.value}))}><option value="">{placeholder}</option>{opts.map(o=><option key={o} value={o}>{o}</option>)}</select>}

function ConfirmDelete({open,label,onCancel,onConfirm}){
  if(!open)return null;
  return <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onCancel()}><div className="confirm-box"><div className="confirm-body"><div className="confirm-icon">🗑️</div><div className="confirm-title">Delete {label}?</div><div className="confirm-desc">This action cannot be undone.</div></div><div className="confirm-footer"><button className="btn-outline" onClick={onCancel}>Cancel</button><button className="btn-primary btn-red" onClick={onConfirm}>Delete</button></div></div></div>;
}
function SaveBtn({saving,onClick,cls,label,savingLabel}){return <button className={`btn-primary ${cls}`} onClick={onClick} disabled={saving}>{saving?<><span className="btn-spinner"/>{savingLabel||"Saving…"}</>:label}</button>}

function priorityColor(p){return p==="High"?"#DC2626":p==="Medium"?"#D97706":"#16A34A"}

/* ── Live Chat Panel ── */
function ChatPanel({open,group,onClose,notify}){
  const[msgs,setMsgs]=useState([]);
  const[text,setText]=useState("");
  const[sending,setSending]=useState(false);
  const[loading,setLoading]=useState(false);
  const bottomRef=useRef(null);

  useEffect(()=>{if(open&&group){loadMsgs()}},[open,group]);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"})},[msgs]);

  const loadMsgs=async()=>{
    setLoading(true);
    try{const r=await api.get(`/WhatsApp/messages?group_id=${group.id}`);setMsgs(r.data||[])}
    catch{setMsgs([])}finally{setLoading(false)}
  };

  const sendMsg=async()=>{
    if(!text.trim()){return}
    setSending(true);
    const payload={group_id:group.id,wa_number:group.wa_number,message:text.trim()};
    try{
      const r=await api.post("/WhatsApp/send",payload);
      const newMsg={id:Date.now(),sender_name:"Me",message_text:text.trim(),delivery_status:"sent",sent_at:new Date().toISOString(),direction:"out"};
      setMsgs(p=>[...p,newMsg]);
      setText("");
      notify("Message sent via WhatsApp");
    }catch{notify("Failed to send message","error")}
    finally{setSending(false)}
  };

  if(!open||!group)return null;
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal-box modal-box-lg" style={{maxWidth:600}}>
        <div className="modal-hdr hdr-wa">
          <div className="modal-hdr-left"><div className="modal-hdr-icon">💬</div><div><div className="modal-hdr-title">{group.group_name}</div><div className="modal-hdr-sub chat-wa-num">{group.wa_number} · {group.account_name||"No account"}</div></div></div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>
        <div className="template-bar">
          <span style={{fontSize:10,fontWeight:700,color:"#64748B",marginRight:4}}>QUICK TEMPLATES:</span>
          {WA_TEMPLATES.map(t=><button key={t.id} className="tmpl-chip" onClick={()=>setText(t.text)}>{t.name}</button>)}
        </div>
        <div className="chat-msgs">
          {loading?<div style={{textAlign:"center",color:"#94A3B8",padding:20}}>Loading messages…</div>:
           msgs.length===0?<div style={{textAlign:"center",color:"#94A3B8",padding:20,fontSize:13}}>No messages yet. Send the first one!</div>:
           msgs.map((m,i)=>{
            const isOut=m.direction==="out"||m.sender_name==="Me";
            const ds=STATUS_MAPS.delivery[m.delivery_status]||{c:"#94A3B8",label:""};
            return(
              <div key={m.id||i} className={isOut?"bubble-wrap-out":"bubble-wrap-in"}>
                <div className={`bubble ${isOut?"bubble-out":"bubble-in"}`}>
                  {!isOut&&<div style={{fontSize:10,fontWeight:700,color:"#25D366",marginBottom:3}}>{m.sender_name}</div>}
                  {m.message_text}
                  <div className="bubble-meta">
                    <span>{m.sent_at?new Date(m.sent_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):""}</span>
                    {isOut&&<span className="bubble-status" style={{color:ds.c}}>{ds.label}</span>}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef}/>
        </div>
        <div className="chat-input-row">
          <textarea className="chat-textarea" rows={1} placeholder="Type a message…" value={text} onChange={e=>setText(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMsg()}}}/>
          <button className="btn-primary btn-wa" onClick={sendMsg} disabled={sending||!text.trim()}>
            {sending?<span className="btn-spinner"/>:Ico.send}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── WA Sequence Drip Modal ── */
function WaDripModal({open,seq,steps,onClose}){
  if(!open||!seq)return null;
  const seqSteps=[...steps].filter(s=>String(s.sequence_id)===String(seq.id)).sort((a,b)=>(a.step_order||0)-(b.step_order||0));
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal-box modal-box-lg">
        <div className="modal-hdr hdr-teal"><div className="modal-hdr-left"><div className="modal-hdr-icon">📊</div><div><div className="modal-hdr-title">WA Drip — {seq.sequence_name}</div><div className="modal-hdr-sub">{seqSteps.length} step{seqSteps.length!==1?"s":""}</div></div></div><button className="modal-close" onClick={onClose}>{Ico.x}</button></div>
        <div style={{padding:"20px 24px",overflow:"auto",background:"#F0FDF4",flex:1}}>
          {seqSteps.length===0?<div style={{textAlign:"center",padding:40,color:"#94A3B8"}}>No steps yet. Add via WA Steps tab.</div>:(
            <div className="wa-drip-timeline">
              <div className="wa-drip-line"/>
              {seqSteps.map((s,idx)=>(
                <div key={s.id} className="wa-drip-step">
                  <div className="wa-drip-dot"/>
                  <div className="wa-drip-card">
                    <div className="wa-drip-day">{idx===0?"🚀 Day 0 — Trigger":`📅 Day ${s.send_delay_days||"?"} — Step ${idx+1}`}</div>
                    <div className="wa-drip-text">{s.message_text||"(No message)"}</div>
                    {s.template_id&&<span className="badge" style={{marginTop:6,background:"#ECFDF5",color:"#065F46"}}>Template #{s.template_id}</span>}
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

/* ── Broadcast Modal ── */
function BroadcastModal({open,group,onClose,notify}){
  const[text,setText]=useState("");
  const[sending,setSending]=useState(false);
  if(!open||!group)return null;
  const send=async()=>{
    if(!text.trim()){notify("Enter a message","error");return}
    setSending(true);
    try{await api.post("/WhatsApp/broadcast",{group_id:group.id,wa_number:group.wa_number,message:text.trim()});notify(`Broadcast sent to ${group.group_name}`);setText("");onClose()}
    catch{notify("Broadcast failed","error")}finally{setSending(false)}
  };
  return(
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal-box" style={{maxWidth:520}}>
        <div className="modal-hdr hdr-wa"><div className="modal-hdr-left"><div className="modal-hdr-icon">📢</div><div><div className="modal-hdr-title">Broadcast to {group.group_name}</div><div className="modal-hdr-sub">{group.wa_number} — sends to all group members</div></div></div><button className="modal-close" onClick={onClose}>{Ico.x}</button></div>
        <div className="modal-body">
          <div className="info-banner">📢 Broadcast sends this message to all members of the WhatsApp group via the configured API.</div>
          <div className="template-bar" style={{margin:"-4px -4px 12px",padding:"8px 4px"}}>
            <span style={{fontSize:10,fontWeight:700,color:"#64748B",marginRight:4}}>TEMPLATES:</span>
            {WA_TEMPLATES.map(t=><button key={t.id} className="tmpl-chip" onClick={()=>setText(t.text)}>{t.name}</button>)}
          </div>
          <FG label="Message"><textarea className="form-textarea" rows={5} value={text} onChange={e=>setText(e.target.value)} placeholder="Type your broadcast message here…"/></FG>
        </div>
        <div className="modal-footer"><button className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary btn-wa" onClick={send} disabled={sending}>{sending?<><span className="btn-spinner"/>Sending…</>:<>{Ico.broadcast} Send Broadcast</>}</button></div>
      </div>
    </div>
  );
}

export default function WhatsAppOperations(){
  const GROUP_STATUSES=getDropdownValues("WA_GROUP_STATUS");
  const GROUP_TYPES=getDropdownValues("WA_GROUP_TYPE");
  const DEAL_STAGES=getDropdownValues("WA_DEAL_STAGE");
  const REGIONS=getDropdownValues("WA_REGION");
  const MSG_CATEGORIES=getDropdownValues("WA_MSG_CATEGORY");
  const PRIORITIES=getDropdownValues("WA_PRIORITY");
  const RESP_STATUSES=getDropdownValues("WA_RESP_STATUS");
  const TASK_PRIORITIES=getDropdownValues("WA_TASK_PRIORITY");
  const TASK_STATUSES=getDropdownValues("WA_TASK_STATUS");
  const INSIGHT_TYPES=getDropdownValues("WA_INSIGHT_TYPE");
  const RISK_LEVELS=getDropdownValues("WA_RISK_LEVEL");
  const SENTIMENTS=getDropdownValues("WA_SENTIMENT");
  const SEQ_STATUSES=getDropdownValues("WA_SEQ_STATUS");
  const SEQ_TRIGGERS=getDropdownValues("WA_SEQ_TRIGGER");

  const[tab,setTab]=useState(0);
  const{toast,notify,clearToast}=useToast();
  const[saving,setSaving]=useState(false);

  // Groups
  const[groups,setGroups]=useState([]);
  const[groupForm,setGroupForm]=useState(emptyGroup);
  const[groupOpen,setGroupOpen]=useState(false);
  const[groupEdit,setGroupEdit]=useState(false);
  const[groupSearch,setGroupSearch]=useState("");
  const[groupDel,setGroupDel]=useState({open:false,id:null});
  const[chatGroup,setChatGroup]=useState(null);
  const[broadcastGroup,setBroadcastGroup]=useState(null);

  // Messages
  const[msgs,setMsgs]=useState([]);
  const[msgForm,setMsgForm]=useState(emptyMsg);
  const[msgOpen,setMsgOpen]=useState(false);
  const[msgEdit,setMsgEdit]=useState(false);
  const[msgSearch,setMsgSearch]=useState("");
  const[msgDel,setMsgDel]=useState({open:false,id:null});

  // Tasks
  const[tasks,setTasks]=useState([]);
  const[taskForm,setTaskForm]=useState(emptyTask);
  const[taskOpen,setTaskOpen]=useState(false);
  const[taskEdit,setTaskEdit]=useState(false);
  const[taskSearch,setTaskSearch]=useState("");
  const[taskDel,setTaskDel]=useState({open:false,id:null});

  // Insights
  const[insights,setInsights]=useState([]);
  const[insightForm,setInsightForm]=useState(emptyInsight);
  const[insightOpen,setInsightOpen]=useState(false);
  const[insightEdit,setInsightEdit]=useState(false);
  const[insightSearch,setInsightSearch]=useState("");
  const[insightDel,setInsightDel]=useState({open:false,id:null});

  // WA Sequences
  const[waSeqs,setWaSeqs]=useState([]);
  const[waSeqForm,setWaSeqForm]=useState(emptySeq);
  const[waSeqOpen,setWaSeqOpen]=useState(false);
  const[waSeqEdit,setWaSeqEdit]=useState(false);
  const[waSeqDel,setWaSeqDel]=useState({open:false,id:null});
  const[dripSeq,setDripSeq]=useState(null);

  // WA Steps
  const[waSteps,setWaSteps]=useState([]);
  const[waStepForm,setWaStepForm]=useState(emptyWAStep);
  const[waStepOpen,setWaStepOpen]=useState(false);
  const[waStepEdit,setWaStepEdit]=useState(false);
  const[waStepDel,setWaStepDel]=useState({open:false,id:null});

  useEffect(()=>{loadGroups();loadMsgs();loadTasks();loadInsights();loadWaSeqs();loadWaSteps()},[]);

  const loadGroups=async()=>{try{const r=await api.get("/WhatsAppGroup");setGroups(r.data||[])}catch{setGroups([])}};
  const loadMsgs=async()=>{try{const r=await api.get("/WhatsAppMessage");setMsgs(r.data||[])}catch{setMsgs([])}};
  const loadTasks=async()=>{try{const r=await api.get("/WhatsAppTask");setTasks(r.data||[])}catch{setTasks([])}};
  const loadInsights=async()=>{try{const r=await api.get("/WhatsAppInsight");setInsights(r.data||[])}catch{setInsights([])}};
  const loadWaSeqs=async()=>{try{const r=await api.get("/WhatsAppSequence");setWaSeqs(r.data||[])}catch{setWaSeqs([])}};
  const loadWaSteps=async()=>{try{const r=await api.get("/WhatsAppSequenceStep");setWaSteps(r.data||[])}catch{setWaSteps([])}};

  const saveGroup=async()=>{if(saving)return;if(!groupForm.group_name?.trim()){notify("Group name required","error");return}if(!groupForm.wa_number?.trim()){notify("WA number required","error");return}if(!groupForm.status?.trim()){notify("Status required","error");return}setSaving(true);try{groupEdit?await api.put(`/WhatsAppGroup/${groupForm.id}`,groupForm):await api.post("/WhatsAppGroup",groupForm);notify(groupEdit?"Group updated":"Group added");setGroupOpen(false);loadGroups()}catch{notify("Save failed","error")}finally{setSaving(false)}};
  const saveMsg=async()=>{if(saving)return;if(!msgForm.sender_name?.trim()){notify("Sender required","error");return}if(!msgForm.message_category?.trim()){notify("Category required","error");return}if(!msgForm.message_date?.trim()){notify("Date required","error");return}setSaving(true);try{msgEdit?await api.put(`/WhatsAppMessage/${msgForm.id}`,msgForm):await api.post("/WhatsAppMessage",msgForm);notify(msgEdit?"Message updated":"Message logged");setMsgOpen(false);loadMsgs()}catch{notify("Save failed","error")}finally{setSaving(false)}};
  const saveTask=async()=>{if(saving)return;if(!taskForm.task_title?.trim()){notify("Title required","error");return}if(!taskForm.assigned_to?.trim()){notify("Assigned to required","error");return}if(!taskForm.due_date?.trim()){notify("Due date required","error");return}setSaving(true);try{taskEdit?await api.put(`/WhatsAppTask/${taskForm.id}`,taskForm):await api.post("/WhatsAppTask",taskForm);notify(taskEdit?"Task updated":"Task created");setTaskOpen(false);loadTasks()}catch{notify("Save failed","error")}finally{setSaving(false)}};
  const saveInsight=async()=>{if(saving)return;if(!insightForm.group_id?.trim()){notify("Group required","error");return}if(!insightForm.insight_type?.trim()){notify("Insight type required","error");return}if(!insightForm.summary?.trim()){notify("Summary required","error");return}setSaving(true);try{insightEdit?await api.put(`/WhatsAppInsight/${insightForm.id}`,insightForm):await api.post("/WhatsAppInsight",insightForm);notify(insightEdit?"Insight updated":"Insight added");setInsightOpen(false);loadInsights()}catch{notify("Save failed","error")}finally{setSaving(false)}};
  const saveWaSeq=async()=>{if(saving)return;if(!waSeqForm.sequence_name?.trim()){notify("Name required","error");return}setSaving(true);try{waSeqEdit?await api.put(`/WhatsAppSequence/${waSeqForm.id}`,waSeqForm):await api.post("/WhatsAppSequence",waSeqForm);notify(waSeqEdit?"Sequence updated":"Sequence created");setWaSeqOpen(false);loadWaSeqs()}catch{notify("Save failed","error")}finally{setSaving(false)}};
  const saveWaStep=async()=>{if(saving)return;if(!waStepForm.message_text?.trim()){notify("Message required","error");return}if(!waStepForm.sequence_id?.toString().trim()){notify("Sequence required","error");return}setSaving(true);try{waStepEdit?await api.put(`/WhatsAppSequenceStep/${waStepForm.id}`,waStepForm):await api.post("/WhatsAppSequenceStep",waStepForm);notify(waStepEdit?"Step updated":"Step added");setWaStepOpen(false);loadWaSteps()}catch{notify("Save failed","error")}finally{setSaving(false)}};

  const delGroup=async id=>{try{await api.delete(`/WhatsAppGroup/${id}`);notify("Deleted","warning");loadGroups()}catch{notify("Delete failed","error")}};
  const delMsg=async id=>{try{await api.delete(`/WhatsAppMessage/${id}`);notify("Deleted","warning");loadMsgs()}catch{notify("Delete failed","error")}};
  const delTask=async id=>{try{await api.delete(`/WhatsAppTask/${id}`);notify("Deleted","warning");loadTasks()}catch{notify("Delete failed","error")}};
  const delInsight=async id=>{try{await api.delete(`/WhatsAppInsight/${id}`);notify("Deleted","warning");loadInsights()}catch{notify("Delete failed","error")}};
  const delWaSeq=async id=>{try{await api.delete(`/WhatsAppSequence/${id}`);notify("Deleted","warning");loadWaSeqs()}catch{notify("Delete failed","error")}};
  const delWaStep=async id=>{try{await api.delete(`/WhatsAppSequenceStep/${id}`);notify("Deleted","warning");loadWaSteps()}catch{notify("Delete failed","error")}};

  const markResponded=async(m)=>{try{await api.put(`/WhatsAppMessage/${m.id}`,{...m,response_status:"Responded"});notify("Marked as Responded");loadMsgs()}catch{notify("Update failed","error")}};

  const fGroups=groups.filter(g=>(g.group_name||"").toLowerCase().includes(groupSearch.toLowerCase()));
  const fMsgs=msgs.filter(m=>(m.sender_name||"").toLowerCase().includes(msgSearch.toLowerCase()));
  const fTasks=tasks.filter(t=>(t.task_title||"").toLowerCase().includes(taskSearch.toLowerCase()));
  const fInsights=insights.filter(i=>(i.summary||"").toLowerCase().includes(insightSearch.toLowerCase()));

  const kpi=[
    {label:"WA Groups",value:groups.length,cls:"kpi-emerald",icon:"👥"},
    {label:"Active Groups",value:groups.filter(g=>g.status==="Active").length,cls:"kpi-green",icon:"✅"},
    {label:"Open Tasks",value:tasks.filter(t=>t.status==="Open").length,cls:"kpi-blue",icon:"📋"},
    {label:"WA Sequences",value:waSeqs.length,cls:"kpi-amber",icon:"🔄"},
  ];

  const tabs=[[0,Ico.group,"Groups"],[1,Ico.msg,"Messages"],[2,Ico.task,"Tasks"],[3,Ico.bot,"AI Insights"],[4,Ico.seq,"WA Sequences"],[5,Ico.chat,"WA Steps"]];

  return(
    <>
      <style>{css}</style>
      <div className="wa-app">
        <div className="wa-header">
          <div className="hdr-left"><div className="hdr-icon">{Ico.wa}</div><div><div className="hdr-title">WhatsApp Operations</div><div className="hdr-sub">Real-time send · Drip sequences · Chat panel · Broadcast · Reply tracking</div></div></div>
        </div>
        <div className="kpi-row">{kpi.map((k,i)=><div key={i} className={`kpi-card ${k.cls}`}><div><div className="kpi-label">{k.label}</div><div className="kpi-value">{k.value}</div></div><div className="kpi-icon">{k.icon}</div></div>)}</div>
        <div className="main-card">
          <div className="tab-bar">{tabs.map(([i,ico,lbl])=><button key={i} className={`tab-btn${tab===i?" active":""}`} onClick={()=>setTab(i)}>{ico} {lbl}</button>)}</div>

          {/* ── Tab 0: Groups ── */}
          {tab===0&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search groups…" value={groupSearch} onChange={e=>setGroupSearch(e.target.value)}/></div>
              <button className="btn-primary btn-wa" onClick={()=>{setGroupForm(emptyGroup);setGroupEdit(false);setGroupOpen(true)}}>{Ico.plus} Add Group</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Group Name","WA Number","Account","Deal Stage","Owner","Region","Type","Status","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fGroups.length===0?<tr><td colSpan={9}><div className="empty-state"><div className="empty-icon">👥</div>No groups found.</div></td></tr>:fGroups.map(g=>(
                  <tr key={g.id}>
                    <td><div style={{display:"flex",alignItems:"center",gap:8}}><div className="wa-avatar">{(g.group_name||"G")[0]}</div><span style={{fontWeight:600}}>{g.group_name}</span></div></td>
                    <td><span className="mono">{g.wa_number}</span></td>
                    <td>{g.account_name||"—"}</td><td>{g.deal_stage||"—"}</td><td>{g.owner||"—"}</td><td>{g.region||"—"}</td><td>{g.group_type||"—"}</td>
                    <td><Badge label={g.status||"—"} map={STATUS_MAPS.group} mapKey={g.status}/></td>
                    <td><div className="act-btns">
                      <button className="act-btn send-wa" title="Open Chat" onClick={()=>setChatGroup(g)}>{Ico.chat}</button>
                      <button className="act-btn go" title="Broadcast" onClick={()=>setBroadcastGroup(g)}>{Ico.broadcast}</button>
                      <button className="act-btn edit" title="Edit" onClick={()=>{setGroupForm(g);setGroupEdit(true);setGroupOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" title="Delete" onClick={()=>setGroupDel({open:true,id:g.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 1: Messages ── */}
          {tab===1&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search messages…" value={msgSearch} onChange={e=>setMsgSearch(e.target.value)}/></div>
              <button className="btn-primary btn-blue" onClick={()=>{setMsgForm(emptyMsg);setMsgEdit(false);setMsgOpen(true)}}>{Ico.plus} Log Message</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Sender","Category","Priority","Date","Status","Assigned","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fMsgs.length===0?<tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">💬</div>No messages logged yet.</div></td></tr>:fMsgs.map(m=>(
                  <tr key={m.id}>
                    <td style={{fontWeight:600}}>{m.sender_name}</td>
                    <td><span className="badge" style={{background:"#DBEAFE",color:"#1E40AF"}}>{m.message_category||"—"}</span></td>
                    <td><span style={{fontSize:12,fontWeight:700,color:priorityColor(m.priority)}}>{m.priority||"—"}</span></td>
                    <td><span className="mono">{m.message_date||"—"}</span></td>
                    <td><Badge label={m.response_status||"—"} map={STATUS_MAPS.msg} mapKey={m.response_status}/></td>
                    <td>{m.assigned_to||"—"}</td>
                    <td><div className="act-btns">
                      {m.response_status!=="Responded"&&<button className="act-btn go" title="Mark Responded" onClick={()=>markResponded(m)}>✓</button>}
                      <button className="act-btn edit" title="Edit" onClick={()=>{setMsgForm(m);setMsgEdit(true);setMsgOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" title="Delete" onClick={()=>setMsgDel({open:true,id:m.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 2: Tasks ── */}
          {tab===2&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search tasks…" value={taskSearch} onChange={e=>setTaskSearch(e.target.value)}/></div>
              <button className="btn-primary btn-purple" onClick={()=>{setTaskForm(emptyTask);setTaskEdit(false);setTaskOpen(true)}}>{Ico.plus} Create Task</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Task Title","Group","Assigned To","Due Date","Priority","Status","Source Message","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fTasks.length===0?<tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">📋</div>No tasks yet.</div></td></tr>:fTasks.map(t=>(
                  <tr key={t.id}>
                    <td style={{fontWeight:600}}>{t.task_title}</td>
                    <td>{t.group_id||"—"}</td><td>{t.assigned_to||"—"}</td>
                    <td><span className="mono">{t.due_date||"—"}</span></td>
                    <td><span style={{fontSize:12,fontWeight:700,color:priorityColor(t.priority)}}>{t.priority||"—"}</span></td>
                    <td><Badge label={t.status||"—"} map={STATUS_MAPS.task} mapKey={t.status}/></td>
                    <td style={{maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.source_message||"—"}</td>
                    <td><div className="act-btns">
                      <button className="act-btn edit" title="Edit" onClick={()=>{setTaskForm(t);setTaskEdit(true);setTaskOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" title="Delete" onClick={()=>setTaskDel({open:true,id:t.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 3: AI Insights ── */}
          {tab===3&&(<>
            <div className="toolbar">
              <div className="search-wrap"><span className="search-icon">{Ico.search}</span><input className="search-input" placeholder="Search insights…" value={insightSearch} onChange={e=>setInsightSearch(e.target.value)}/></div>
              <button className="btn-primary btn-amber" onClick={()=>{setInsightForm(emptyInsight);setInsightEdit(false);setInsightOpen(true)}}>{Ico.plus} Add Insight</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Group","Insight Type","Risk","Sentiment","Buying Signal","Summary","Date","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {fInsights.length===0?<tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">🤖</div>No AI insights yet.</div></td></tr>:fInsights.map(ins=>{
                  const sc=ins.sentiment==="Positive"?"#16A34A":ins.sentiment==="Negative"?"#DC2626":"#D97706";
                  return(<tr key={ins.id}>
                    <td><span className="mono" style={{fontSize:11}}>{ins.group_id||"—"}</span></td>
                    <td><span className="badge" style={{background:"#F5F3FF",color:"#7C3AED"}}>{ins.insight_type||"—"}</span></td>
                    <td><Badge label={ins.risk_level||"—"} map={STATUS_MAPS.risk} mapKey={ins.risk_level}/></td>
                    <td><span style={{fontSize:12,fontWeight:700,color:sc}}>{ins.sentiment||"—"}</span></td>
                    <td>{ins.buying_signal||"—"}</td>
                    <td style={{maxWidth:200,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{ins.summary||"—"}</td>
                    <td><span className="mono">{ins.generated_date||"—"}</span></td>
                    <td><div className="act-btns">
                      <button className="act-btn edit" onClick={()=>{setInsightForm(ins);setInsightEdit(true);setInsightOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" onClick={()=>setInsightDel({open:true,id:ins.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>);
                })}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 4: WA Sequences ── */}
          {tab===4&&(<>
            <div className="toolbar">
              <div style={{fontSize:13,color:"#64748B"}}>Build WhatsApp drip sequences — multi-step message flows</div>
              <button className="btn-primary btn-teal" onClick={()=>{setWaSeqForm(emptySeq);setWaSeqEdit(false);setWaSeqOpen(true)}}>{Ico.plus} New WA Sequence</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["Sequence Name","WA Number","Trigger","Status","Steps","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {waSeqs.length===0?<tr><td colSpan={6}><div className="empty-state"><div className="empty-icon">🔄</div>No WA sequences yet.</div></td></tr>:waSeqs.map(s=>{
                  const sc=waSteps.filter(st=>String(st.sequence_id)===String(s.id)).length;
                  return(<tr key={s.id}>
                    <td style={{fontWeight:600}}>{s.sequence_name}</td>
                    <td><span className="mono">{s.wa_number||"—"}</span></td>
                    <td>{s.trigger_type||"—"}</td>
                    <td><span className="badge" style={{background:s.status==="Active"?"#DCFCE7":"#F1F5F9",color:s.status==="Active"?"#16A34A":"#64748B"}}>{s.status||"—"}</span></td>
                    <td><span className="badge" style={{background:"#ECFDF5",color:"#065F46"}}>{sc} step{sc!==1?"s":""}</span></td>
                    <td><div className="act-btns">
                      <button className="act-btn go" title="Drip Timeline" onClick={()=>setDripSeq(s)}>{Ico.seq}</button>
                      <button className="act-btn edit" onClick={()=>{setWaSeqForm(s);setWaSeqEdit(true);setWaSeqOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" onClick={()=>setWaSeqDel({open:true,id:s.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>);
                })}
              </tbody>
            </table></div>
          </>)}

          {/* ── Tab 5: WA Steps ── */}
          {tab===5&&(<>
            <div className="toolbar">
              <div style={{fontSize:13,color:"#64748B"}}>Add message steps to your WA sequences</div>
              <button className="btn-primary btn-wa" onClick={()=>{setWaStepForm(emptyWAStep);setWaStepEdit(false);setWaStepOpen(true)}}>{Ico.plus} Add WA Step</button>
            </div>
            <div className="tbl-wrap"><table>
              <thead><tr>{["#","Sequence","Delay(d)","Template","Message Preview","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {waSteps.length===0?<tr><td colSpan={6}><div className="empty-state"><div className="empty-icon">💬</div>No WA steps yet.</div></td></tr>:waSteps.map((s,i)=>{
                  const sName=waSeqs.find(sq=>String(sq.id)===String(s.sequence_id))?.sequence_name;
                  return(<tr key={s.id}>
                    <td><span style={{fontWeight:700,color:"#25D366"}}>{s.step_order||i+1}</span></td>
                    <td><span className="mono" style={{fontSize:11}}>{sName||s.sequence_id||"—"}</span></td>
                    <td>{s.send_delay_days??"—"}</td>
                    <td>{s.template_id?<span className="badge" style={{background:"#ECFDF5",color:"#065F46"}}>#{s.template_id}</span>:"—"}</td>
                    <td style={{maxWidth:260,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontSize:12,color:"#475569"}}>{s.message_text||"—"}</td>
                    <td><div className="act-btns">
                      <button className="act-btn edit" onClick={()=>{setWaStepForm(s);setWaStepEdit(true);setWaStepOpen(true)}}>{Ico.edit}</button>
                      <button className="act-btn del" onClick={()=>setWaStepDel({open:true,id:s.id})}>{Ico.trash}</button>
                    </div></td>
                  </tr>);
                })}
              </tbody>
            </table></div>
          </>)}
        </div>

        {/* ── Special Modals ── */}
        <ChatPanel open={!!chatGroup} group={chatGroup} onClose={()=>setChatGroup(null)} notify={notify}/>
        <BroadcastModal open={!!broadcastGroup} group={broadcastGroup} onClose={()=>setBroadcastGroup(null)} notify={notify}/>
        <WaDripModal open={!!dripSeq} seq={dripSeq} steps={waSteps} onClose={()=>setDripSeq(null)}/>

        {/* Group Modal */}
        {groupOpen&&(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setGroupOpen(false)}>
          <div className="modal-box">
            <div className="modal-hdr hdr-wa"><div className="modal-hdr-left"><div className="modal-hdr-icon">👥</div><div><div className="modal-hdr-title">{groupEdit?"Edit":"Add"} WhatsApp Group</div><div className="modal-hdr-sub">Register a group for real-time messaging</div></div></div><button className="modal-close" onClick={()=>!saving&&setGroupOpen(false)}>{Ico.x}</button></div>
            <div className="modal-body">
              <div className="info-banner">💡 After adding a group, use the 💬 Chat button to send real-time messages or 📢 Broadcast to message all members.</div>
              <div className="sec-block"><div className="sec-divider green">Group Info <span/>
                </div>
                <div className="form-grid-2"><FG label="Group Name" req><FInput form={groupForm} set={setGroupForm} name="group_name" placeholder="e.g. SURE - Deal Discussion"/></FG><FG label="WhatsApp Number" req><FInput form={groupForm} set={setGroupForm} name="wa_number" placeholder="+91 9876543210"/></FG></div>
                <div className="form-grid-2"><FG label="Account Name"><FInput form={groupForm} set={setGroupForm} name="account_name" placeholder="e.g. Acme Corp"/></FG><FG label="Deal Stage"><FSelect form={groupForm} set={setGroupForm} name="deal_stage" opts={DEAL_STAGES} placeholder="Select deal stage"/></FG></div>
                <div className="form-grid-2"><FG label="Owner"><FInput form={groupForm} set={setGroupForm} name="owner" placeholder="Owner name"/></FG><FG label="Region"><FSelect form={groupForm} set={setGroupForm} name="region" opts={REGIONS} placeholder="Select region"/></FG></div>
                <div className="form-grid-2"><FG label="Group Type"><FSelect form={groupForm} set={setGroupForm} name="group_type" opts={GROUP_TYPES} placeholder="Select type"/></FG><FG label="Status" req><FSelect form={groupForm} set={setGroupForm} name="status" opts={GROUP_STATUSES} placeholder="Select status"/></FG></div>
              </div>
              <div className="sec-block"><div className="sec-divider green">Description <span/></div><FG label="Description"><textarea className="form-textarea" rows={2} value={groupForm.description||""} onChange={e=>setGroupForm(p=>({...p,description:e.target.value}))} placeholder="Group purpose…"/></FG></div>
            </div>
            <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setGroupOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveGroup} cls="btn-wa" label={<>{groupEdit?"Update":"Add"} Group</>} savingLabel={groupEdit?"Updating…":"Adding…"}/></div>
          </div>
        </div>)}

        {/* Message Modal */}
        {msgOpen&&(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setMsgOpen(false)}>
          <div className="modal-box">
            <div className="modal-hdr hdr-blue"><div className="modal-hdr-left"><div className="modal-hdr-icon">💬</div><div><div className="modal-hdr-title">{msgEdit?"Edit":"Log"} Message</div><div className="modal-hdr-sub">Record a WhatsApp conversation message</div></div></div><button className="modal-close" onClick={()=>!saving&&setMsgOpen(false)}>{Ico.x}</button></div>
            <div className="modal-body">
              <div className="sec-block"><div className="sec-divider blue">Message Info <span/></div>
                <div className="form-grid-2"><FG label="Sender Name" req><FInput form={msgForm} set={setMsgForm} name="sender_name" placeholder="e.g. Rahul Sharma"/></FG><FG label="Group ID"><FInput form={msgForm} set={setMsgForm} name="group_id" placeholder="Group ID"/></FG></div>
                <div className="form-grid-2"><FG label="Message Category" req><FSelect form={msgForm} set={setMsgForm} name="message_category" opts={MSG_CATEGORIES} placeholder="Select category"/></FG><FG label="Priority"><FSelect form={msgForm} set={setMsgForm} name="priority" opts={PRIORITIES} placeholder="Select priority"/></FG></div>
                <div className="form-grid-2"><FG label="Message Date" req><FInput form={msgForm} set={setMsgForm} name="message_date" type="date"/></FG><FG label="Response Status"><FSelect form={msgForm} set={setMsgForm} name="response_status" opts={RESP_STATUSES} placeholder="Select status"/></FG></div>
                <div className="form-grid-1"><FG label="Assigned To"><FInput form={msgForm} set={setMsgForm} name="assigned_to" placeholder="Team member"/></FG></div>
              </div>
              <div className="sec-block"><div className="sec-divider blue">Content <span/></div>
                <FG label="Message Text"><textarea className="form-textarea" rows={3} value={msgForm.message_text||""} onChange={e=>setMsgForm(p=>({...p,message_text:e.target.value}))} placeholder="Message content…"/></FG>
                <div style={{marginTop:10}}><FG label="Notes"><textarea className="form-textarea" rows={2} value={msgForm.notes||""} onChange={e=>setMsgForm(p=>({...p,notes:e.target.value}))} placeholder="Internal notes…"/></FG></div>
              </div>
            </div>
            <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setMsgOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveMsg} cls="btn-blue" label={<>{msgEdit?"Update":"Log"} Message</>} savingLabel={msgEdit?"Updating…":"Logging…"}/></div>
          </div>
        </div>)}

        {/* Task Modal */}
        {taskOpen&&(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setTaskOpen(false)}>
          <div className="modal-box">
            <div className="modal-hdr hdr-purple"><div className="modal-hdr-left"><div className="modal-hdr-icon">✅</div><div><div className="modal-hdr-title">{taskEdit?"Edit":"Create"} Task</div><div className="modal-hdr-sub">Assign follow-ups from WA messages</div></div></div><button className="modal-close" onClick={()=>!saving&&setTaskOpen(false)}>{Ico.x}</button></div>
            <div className="modal-body">
              <div className="sec-block"><div className="sec-divider purple">Task Details <span/></div>
                <div className="form-grid-2"><FG label="Task Title" req><FInput form={taskForm} set={setTaskForm} name="task_title" placeholder="e.g. Send revised pricing"/></FG><FG label="Group ID"><FInput form={taskForm} set={setTaskForm} name="group_id" placeholder="Group ID"/></FG></div>
                <div className="form-grid-2"><FG label="Assigned To" req><FInput form={taskForm} set={setTaskForm} name="assigned_to" placeholder="Team member"/></FG><FG label="Due Date" req><FInput form={taskForm} set={setTaskForm} name="due_date" type="date"/></FG></div>
                <div className="form-grid-2"><FG label="Priority"><FSelect form={taskForm} set={setTaskForm} name="priority" opts={TASK_PRIORITIES} placeholder="Priority"/></FG><FG label="Status"><FSelect form={taskForm} set={setTaskForm} name="status" opts={TASK_STATUSES} placeholder="Status"/></FG></div>
              </div>
              <div className="sec-block"><div className="sec-divider purple">Context <span/></div>
                <FG label="Source Message"><textarea className="form-textarea" rows={2} value={taskForm.source_message||""} onChange={e=>setTaskForm(p=>({...p,source_message:e.target.value}))} placeholder="Triggering message…"/></FG>
                <div style={{marginTop:10}}><FG label="Notes"><textarea className="form-textarea" rows={2} value={taskForm.notes||""} onChange={e=>setTaskForm(p=>({...p,notes:e.target.value}))} placeholder="Additional notes…"/></FG></div>
              </div>
            </div>
            <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setTaskOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveTask} cls="btn-purple" label={<>{taskEdit?"Update":"Create"} Task</>} savingLabel={taskEdit?"Updating…":"Creating…"}/></div>
          </div>
        </div>)}

        {/* Insight Modal */}
        {insightOpen&&(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setInsightOpen(false)}>
          <div className="modal-box">
            <div className="modal-hdr hdr-amber"><div className="modal-hdr-left"><div className="modal-hdr-icon">🤖</div><div><div className="modal-hdr-title">{insightEdit?"Edit":"Add"} AI Insight</div><div className="modal-hdr-sub">Log AI-generated conversation analysis</div></div></div><button className="modal-close" onClick={()=>!saving&&setInsightOpen(false)}>{Ico.x}</button></div>
            <div className="modal-body">
              <div className="sec-block"><div className="sec-divider amber">Insight Info <span/></div>
                <div className="form-grid-2"><FG label="Group ID" req><FInput form={insightForm} set={setInsightForm} name="group_id" placeholder="Group ID"/></FG><FG label="Insight Type" req><FSelect form={insightForm} set={setInsightForm} name="insight_type" opts={INSIGHT_TYPES} placeholder="Select type"/></FG></div>
                <div className="form-grid-2"><FG label="Risk Level"><FSelect form={insightForm} set={setInsightForm} name="risk_level" opts={RISK_LEVELS} placeholder="Risk"/></FG><FG label="Sentiment"><FSelect form={insightForm} set={setInsightForm} name="sentiment" opts={SENTIMENTS} placeholder="Sentiment"/></FG></div>
                <div className="form-grid-2"><FG label="Buying Signal"><FInput form={insightForm} set={setInsightForm} name="buying_signal" placeholder="e.g. Asked for demo"/></FG><FG label="Generated Date"><FInput form={insightForm} set={setInsightForm} name="generated_date" type="date"/></FG></div>
              </div>
              <div className="sec-block"><div className="sec-divider amber">Analysis <span/></div>
                <FG label="Summary" req><textarea className="form-textarea" rows={3} value={insightForm.summary||""} onChange={e=>setInsightForm(p=>({...p,summary:e.target.value}))} placeholder="AI-generated summary…"/></FG>
                <div style={{marginTop:10}}><FG label="Action Items"><textarea className="form-textarea" rows={2} value={insightForm.action_items||""} onChange={e=>setInsightForm(p=>({...p,action_items:e.target.value}))} placeholder="Recommended actions…"/></FG></div>
              </div>
            </div>
            <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setInsightOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveInsight} cls="btn-amber" label={<>{insightEdit?"Update":"Add"} Insight</>} savingLabel={insightEdit?"Updating…":"Adding…"}/></div>
          </div>
        </div>)}

        {/* WA Sequence Modal */}
        {waSeqOpen&&(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setWaSeqOpen(false)}>
          <div className="modal-box">
            <div className="modal-hdr hdr-teal"><div className="modal-hdr-left"><div className="modal-hdr-icon">🔄</div><div><div className="modal-hdr-title">{waSeqEdit?"Edit":"New"} WA Sequence</div><div className="modal-hdr-sub">Build a drip WhatsApp sequence</div></div></div><button className="modal-close" onClick={()=>!saving&&setWaSeqOpen(false)}>{Ico.x}</button></div>
            <div className="modal-body">
              <div className="info-banner">💡 Add message steps in the "WA Steps" tab after creating this sequence.</div>
              <div className="sec-block"><div className="sec-divider teal">Sequence Info <span/></div>
                <div className="form-grid-2"><FG label="Sequence Name" req><FInput form={waSeqForm} set={setWaSeqForm} name="sequence_name" placeholder="e.g. Post-Demo Follow Up"/></FG><FG label="WhatsApp Number"><FInput form={waSeqForm} set={setWaSeqForm} name="wa_number" placeholder="+91 9876543210"/></FG></div>
                <div className="form-grid-2"><FG label="Trigger Type"><FSelect form={waSeqForm} set={setWaSeqForm} name="trigger_type" opts={SEQ_TRIGGERS} placeholder="Select trigger"/></FG><FG label="Status"><FSelect form={waSeqForm} set={setWaSeqForm} name="status" opts={SEQ_STATUSES} placeholder="Select status"/></FG></div>
              </div>
              <div className="sec-block"><div className="sec-divider teal">Description <span/></div><FG label="Description"><textarea className="form-textarea" rows={2} value={waSeqForm.description||""} onChange={e=>setWaSeqForm(p=>({...p,description:e.target.value}))} placeholder="Sequence purpose…"/></FG></div>
            </div>
            <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setWaSeqOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveWaSeq} cls="btn-teal" label={<>{waSeqEdit?"Update":"Create"} WA Sequence</>} savingLabel={waSeqEdit?"Updating…":"Creating…"}/></div>
          </div>
        </div>)}

        {/* WA Step Modal */}
        {waStepOpen&&(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&!saving&&setWaStepOpen(false)}>
          <div className="modal-box">
            <div className="modal-hdr hdr-wa"><div className="modal-hdr-left"><div className="modal-hdr-icon">💬</div><div><div className="modal-hdr-title">{waStepEdit?"Edit":"Add"} WA Step</div><div className="modal-hdr-sub">Configure a drip message step</div></div></div><button className="modal-close" onClick={()=>!saving&&setWaStepOpen(false)}>{Ico.x}</button></div>
            <div className="modal-body">
              <div className="sec-block"><div className="sec-divider green">Step Info <span/></div>
                <div className="form-grid-2">
                  <FG label="Sequence" req>
                    <select className="form-select" value={waStepForm.sequence_id||""} onChange={e=>setWaStepForm(p=>({...p,sequence_id:e.target.value}))}>
                      <option value="">Select sequence</option>
                      {waSeqs.map(s=><option key={s.id} value={s.id}>{s.sequence_name}</option>)}
                    </select>
                  </FG>
                  <FG label="Step Order"><FInput form={waStepForm} set={setWaStepForm} name="step_order" placeholder="e.g. 1" type="number"/></FG>
                </div>
                <div className="form-grid-2"><FG label="Send Delay (Days)"><FInput form={waStepForm} set={setWaStepForm} name="send_delay_days" placeholder="e.g. 2" type="number"/></FG><FG label="Template ID (optional)"><FInput form={waStepForm} set={setWaStepForm} name="template_id" placeholder="Pre-approved template ID"/></FG></div>
              </div>
              <div className="sec-block"><div className="sec-divider green">Message <span/></div>
                <FG label="Message Text" req><textarea className="form-textarea" rows={4} value={waStepForm.message_text||""} onChange={e=>setWaStepForm(p=>({...p,message_text:e.target.value}))} placeholder="Hi {{name}}, just following up…"/></FG>
                <div style={{marginTop:6,display:"flex",gap:6,flexWrap:"wrap"}}>
                  {["{{name}}","{{company}}","{{phone}}"].map(t=><button key={t} type="button" onClick={()=>setWaStepForm(p=>({...p,message_text:(p.message_text||"")+t}))} style={{fontSize:10,padding:"3px 7px",background:"#ECFDF5",color:"#065F46",borderRadius:4,fontWeight:700,border:"1px solid #A7F3D0",cursor:"pointer"}}>{t}</button>)}
                </div>
              </div>
              <div className="sec-block"><div className="sec-divider green">Notes <span/></div><FG label="Internal Notes"><textarea className="form-textarea" rows={2} value={waStepForm.notes||""} onChange={e=>setWaStepForm(p=>({...p,notes:e.target.value}))} placeholder="Internal notes…"/></FG></div>
            </div>
            <div className="modal-footer"><button className="btn-outline" onClick={()=>!saving&&setWaStepOpen(false)} disabled={saving}>Cancel</button><SaveBtn saving={saving} onClick={saveWaStep} cls="btn-wa" label={<>{waStepEdit?"Update":"Add"} WA Step</>} savingLabel={waStepEdit?"Updating…":"Adding…"}/></div>
          </div>
        </div>)}

        <ConfirmDelete open={groupDel.open} label="Group" onCancel={()=>setGroupDel({open:false,id:null})} onConfirm={()=>{delGroup(groupDel.id);setGroupDel({open:false,id:null})}}/>
        <ConfirmDelete open={msgDel.open} label="Message" onCancel={()=>setMsgDel({open:false,id:null})} onConfirm={()=>{delMsg(msgDel.id);setMsgDel({open:false,id:null})}}/>
        <ConfirmDelete open={taskDel.open} label="Task" onCancel={()=>setTaskDel({open:false,id:null})} onConfirm={()=>{delTask(taskDel.id);setTaskDel({open:false,id:null})}}/>
        <ConfirmDelete open={insightDel.open} label="Insight" onCancel={()=>setInsightDel({open:false,id:null})} onConfirm={()=>{delInsight(insightDel.id);setInsightDel({open:false,id:null})}}/>
        <ConfirmDelete open={waSeqDel.open} label="WA Sequence" onCancel={()=>setWaSeqDel({open:false,id:null})} onConfirm={()=>{delWaSeq(waSeqDel.id);setWaSeqDel({open:false,id:null})}}/>
        <ConfirmDelete open={waStepDel.open} label="WA Step" onCancel={()=>setWaStepDel({open:false,id:null})} onConfirm={()=>{delWaStep(waStepDel.id);setWaStepDel({open:false,id:null})}}/>

        {toast&&<Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={clearToast}/>}
      </div>
    </>
  );
}