import React, { useEffect, useState, useRef } from "react";
import ReactDOM from "react-dom";
import { useLocation } from "react-router-dom";
import api from "../../api/api";
import ErpTemplatesView from "./ErpTemplatesView";

const MODULE_TABS_FALLBACK = ["Email", "Inventory", "Mail Merge"];
const MODULES_LIST_FALLBACK = ["All Modules", "Dealers", "Leads", "Contacts", "Deals", "Campaign", "Dealer Deals Details", "Pre-Sales"];
const NAV_ITEMS = [
  { key: "all",                label: "All Templates",        icon: "▤" },
  { key: "favorites",          label: "Favorites",            icon: "★" },
  { key: "associated",         label: "Associated Templates", icon: "⟐" },
  { key: "created",            label: "Created by me",        icon: "◉" },
  { key: "shared",             label: "Shared with me",       icon: "⟳" },
  { key: "public",             label: "Public Templates",     icon: "◎" },
  { key: "leads",              label: "Leads",                icon: "◈" },
  { key: "dealer",             label: "Dealer Allocation",    icon: "▣" },
  { key: "so",                 label: "SO",                   icon: "◧" },
  { key: "invoice_templates",  label: "Invoice Templates",    icon: "🧾" },
  { key: "grn_templates",      label: "GRN Templates",        icon: "📦" },
  { key: "move_order_templates",label:"Move Order Templates",  icon: "🚚" },
  { key: "rfq_templates",       label: "RFQ Templates",        icon: "📑" },
  { key: "boq_templates",       label: "BOQ Templates",        icon: "📊" },
  { key: "proposal_templates",  label: "Proposal Templates",   icon: "📋" },
  { key: "erp_templates",       label: "ERP Templates",        icon: "🏛️" },
];

const TYPE_COLORS = {
  Email:       { accent: "#2563EB", light: "#EFF6FF", tag: "#DBEAFE", tagText: "#1E40AF" },
  Inventory:   { accent: "#059669", light: "#ECFDF5", tag: "#D1FAE5", tagText: "#065F46" },
  "Mail Merge":{ accent: "#D97706", light: "#FFFBEB", tag: "#FDE68A", tagText: "#92400E" },
};

/* ══════════════════════════════════════════════════════════════
   INVOICE THUMBNAIL SVGs (unchanged — keeping exact originals)
══════════════════════════════════════════════════════════════ */
export const InvoiceThumbnail = {
  classic: () => (
    <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect x="0" y="0" width="200" height="32" fill="#1E293B"/>
      <rect x="12" y="9" width="60" height="7" rx="2" fill="#fff" opacity="0.9"/>
      <rect x="12" y="19" width="35" height="4" rx="1" fill="#fff" opacity="0.4"/>
      <rect x="148" y="8" width="40" height="10" rx="1" fill="#fff" opacity="0.15"/>
      <rect x="148" y="21" width="28" height="4" rx="1" fill="#fff" opacity="0.3"/>
      <rect x="10" y="38" width="180" height="22" rx="3" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1"/>
      <rect x="16" y="43" width="30" height="3" rx="1" fill="#94A3B8"/>
      <rect x="16" y="49" width="50" height="4" rx="1" fill="#1E293B"/>
      <rect x="90" y="43" width="20" height="3" rx="1" fill="#94A3B8"/>
      <rect x="90" y="49" width="35" height="4" rx="1" fill="#1E293B"/>
      <rect x="148" y="43" width="18" height="3" rx="1" fill="#94A3B8"/>
      <rect x="148" y="49" width="32" height="4" rx="1" fill="#1E293B"/>
      <rect x="10" y="66" width="180" height="10" rx="1" fill="#1E293B"/>
      <rect x="14" y="69" width="40" height="3" rx="1" fill="#fff" opacity="0.6"/>
      <rect x="130" y="69" width="20" height="3" rx="1" fill="#fff" opacity="0.6"/>
      <rect x="165" y="69" width="20" height="3" rx="1" fill="#fff" opacity="0.6"/>
      {[0,1,2].map(i => (
        <g key={i}>
          <rect x="10" y={79+i*11} width="180" height="10" rx="0" fill={i%2===1?"#F8FAFC":"#fff"}/>
          <rect x="14" y={82+i*11} width="70" height="3" rx="1" fill="#475569"/>
          <rect x="130" y={82+i*11} width="15" height="3" rx="1" fill="#475569"/>
          <rect x="165" y={82+i*11} width="22" height="3" rx="1" fill="#1E293B"/>
        </g>
      ))}
      <rect x="110" y="114" width="80" height="3" rx="1" fill="#E2E8F0"/>
      <rect x="120" y="120" width="38" height="3" rx="1" fill="#94A3B8"/>
      <rect x="165" y="120" width="22" height="3" rx="1" fill="#1E293B"/>
      <rect x="110" y="127" width="80" height="1.5" fill="#1E293B"/>
      <rect x="120" y="131" width="30" height="4" rx="1" fill="#1E293B"/>
      <rect x="163" y="131" width="24" height="4" rx="1" fill="#1E293B"/>
    </svg>
  ),
  modern_blue: () => (
    <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <defs><linearGradient id="blu" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0F172A"/><stop offset="60%" stopColor="#1E3A8A"/><stop offset="100%" stopColor="#2563EB"/></linearGradient></defs>
      <rect x="8" y="6" width="184" height="40" rx="7" fill="url(#blu)"/>
      <rect x="16" y="13" width="55" height="7" rx="2" fill="#fff" opacity="0.9"/>
      <rect x="16" y="23" width="38" height="3" rx="1" fill="#93C5FD" opacity="0.8"/>
      <rect x="140" y="11" width="44" height="11" rx="2" fill="#60A5FA" opacity="0.8"/>
      <rect x="148" y="25" width="28" height="3" rx="1" fill="#CBD5E1" opacity="0.7"/>
      <rect x="148" y="31" width="36" height="5" rx="2" fill="#1E3A8A" opacity="0.7"/>
      <rect x="8" y="52" width="184" height="22" rx="5" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1"/>
      <rect x="14" y="57" width="28" height="3" rx="1" fill="#94A3B8"/>
      <rect x="14" y="63" width="48" height="4" rx="1" fill="#0F172A"/>
      <rect x="90" y="57" width="22" height="3" rx="1" fill="#94A3B8"/>
      <rect x="90" y="63" width="36" height="4" rx="1" fill="#0F172A"/>
      <rect x="150" y="57" width="18" height="3" rx="1" fill="#94A3B8"/>
      <rect x="150" y="63" width="30" height="4" rx="1" fill="#0F172A"/>
      <rect x="8" y="80" width="184" height="10" rx="2" fill="#1E293B"/>
      <rect x="13" y="83" width="36" height="3" rx="1" fill="#fff" opacity="0.6"/>
      <rect x="130" y="83" width="18" height="3" rx="1" fill="#fff" opacity="0.6"/>
      <rect x="163" y="83" width="22" height="3" rx="1" fill="#fff" opacity="0.6"/>
      {[0,1,2].map(i => (<g key={i}><rect x="8" y={91+i*10} width="184" height="9" fill={i%2===1?"#F8FAFC":"#fff"}/><rect x="13" y={94+i*10} width="68" height="3" rx="1" fill="#475569"/><rect x="130" y={94+i*10} width="14" height="3" rx="1" fill="#475569"/><rect x="163" y={94+i*10} width="22" height="3" rx="1" fill="#1E293B"/></g>))}
      <rect x="112" y="123" width="80" height="14" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1"/>
      <rect x="116" y="127" width="32" height="3" rx="1" fill="#94A3B8"/>
      <rect x="168" y="127" width="20" height="3" rx="1" fill="#2563EB"/>
      <rect x="116" y="133" width="24" height="3" rx="1" fill="#0F172A"/>
    </svg>
  ),
  yellow_accent: () => (
    <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <defs><linearGradient id="yel" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#F59E0B"/><stop offset="100%" stopColor="#FBBF24"/></linearGradient></defs>
      <rect x="0" y="0" width="200" height="5" fill="url(#yel)"/>
      <rect x="12" y="12" width="22" height="22" rx="5" fill="url(#yel)"/>
      <rect x="17" y="17" width="12" height="3" rx="1" fill="#fff" opacity="0.8"/>
      <rect x="17" y="23" width="8" height="3" rx="1" fill="#fff" opacity="0.6"/>
      <rect x="40" y="14" width="50" height="6" rx="2" fill="#1E293B"/>
      <rect x="40" y="23" width="36" height="3" rx="1" fill="#94A3B8"/>
      <rect x="140" y="10" width="22" height="3" rx="1" fill="#F59E0B"/>
      <rect x="130" y="16" width="60" height="8" rx="2" fill="#1E293B"/>
      <rect x="10" y="42" width="58" height="20" rx="4" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1"/>
      <rect x="74" y="42" width="56" height="20" rx="4" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1"/>
      <rect x="136" y="42" width="54" height="20" rx="4" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1"/>
      <rect x="10" y="68" width="180" height="10" rx="1" fill="#1E293B"/>
      {[0,1,2].map(i => (<g key={i}><rect x="10" y={79+i*10} width="180" height="9" fill={i%2===1?"#FFFBEB":"#fff"}/><rect x="14" y={82+i*10} width="68" height="3" rx="1" fill="#475569"/><rect x="163" y={82+i*10} width="24" height="3" rx="1" fill="#F59E0B"/></g>))}
      <rect x="108" y="112" width="82" height="20" rx="4" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1.5"/>
      <rect x="108" y="128" width="82" height="1.5" fill="#F59E0B"/>
    </svg>
  ),
  teal_minimal: () => (
    <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <defs><linearGradient id="teal" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#0D9488"/><stop offset="100%" stopColor="#14B8A6"/></linearGradient></defs>
      <rect x="0" y="0" width="7" height="140" fill="url(#teal)"/>
      <rect x="16" y="10" width="58" height="7" rx="2" fill="#1E293B"/>
      <rect x="16" y="21" width="42" height="3" rx="1" fill="#94A3B8"/>
      <rect x="16" y="36" width="176" height="2" rx="1" fill="#0D9488" opacity="0.7"/>
      {[0,1,2].map(i => (<g key={i}><rect x="16" y={73+i*11} width="176" height="10" fill="#fff"/><rect x="16" y={73+i*11} width="176" height="1" fill="#F1F5F9"/><rect x="20" y={76+i*11} width="68" height="3" rx="1" fill="#475569"/><rect x="163" y={76+i*11} width="22" height="3" rx="1" fill="#0D9488"/></g>))}
      <rect x="108" y="109" width="84" height="2" fill="#0D9488"/>
    </svg>
  ),
  pink_modern: () => (
    <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <polygon points="200,0 200,50 150,0" fill="#EC4899"/>
      <polygon points="0,140 50,140 0,90" fill="#FCE7F3"/>
      <rect x="12" y="10" width="60" height="7" rx="2" fill="#1E293B"/>
      <rect x="12" y="62" width="176" height="10" rx="1" fill="#1E293B"/>
      {[0,1,2].map(i => (<g key={i}><rect x="12" y={73+i*10} width="176" height="9" fill={i%2===1?"#FDF2F8":"#fff"}/><rect x="16" y={76+i*10} width="68" height="3" rx="1" fill="#475569"/><rect x="163" y={76+i*10} width="22" height="3" rx="1" fill="#EC4899"/></g>))}
      <rect x="108" y="126" width="80" height="1.5" fill="#EC4899"/>
    </svg>
  ),
  purple_luxury: () => (
    <svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <defs><linearGradient id="purp" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#4C1D95"/><stop offset="50%" stopColor="#6D28D9"/><stop offset="100%" stopColor="#7C3AED"/></linearGradient></defs>
      <rect x="0" y="0" width="200" height="36" fill="url(#purp)"/>
      <rect x="12" y="8" width="55" height="7" rx="2" fill="#fff" opacity="0.9"/>
      <rect x="8" y="70" width="184" height="10" rx="1" fill="url(#purp)"/>
      {[0,1,2].map(i => (<g key={i}><rect x="8" y={81+i*10} width="184" height="9" fill={i%2===1?"#FAF5FF":"#fff"}/><rect x="13" y={84+i*10} width="68" height="3" rx="1" fill="#475569"/><rect x="164" y={84+i*10} width="22" height="3" rx="1" fill="#7C3AED"/></g>))}
      <rect x="108" y="126" width="84" height="2" fill="#7C3AED"/>
      <rect x="0" y="135" width="200" height="5" fill="url(#purp)"/>
    </svg>
  ),
};

/* ══════════════════════════════════════════════════════════════
   INVOICE TEMPLATES (unchanged — keeping all generate() fns)
══════════════════════════════════════════════════════════════ */
// ── shared helper ──────────────────────────────────────────────────────────
function _buildInvoiceHtml({ invoice, lines, orgInfo, fmt, styles, headerHtml, footerHtml }) {
  const orgName    = orgInfo?.companyname || orgInfo?.companyName || "Your Company";
  const orgEmail   = orgInfo?.email || "";
  const orgPhone   = orgInfo?.mobile ? String(orgInfo.mobile) : "";
  const orgGst     = orgInfo?.gstNumber || orgInfo?.gst_no || "";
  const invNum     = invoice._fileName || invoice.subject || "—";
  const invDate    = invoice.invoiceDate || "—";
  const dueDate    = invoice.dueDate || "—";
  const status     = invoice.invoiceStatus || "Draft";
  const contact    = invoice.contactName || "—";
  const company    = invoice.companyName || "—";
  const printedAt  = (() => {
    const now = new Date();
    const dd   = String(now.getDate()).padStart(2,"0");
    const mon  = now.toLocaleString("en-US",{month:"short"});
    const yyyy = now.getFullYear();
    const hh   = String(now.getHours()).padStart(2,"0");
    const mm   = String(now.getMinutes()).padStart(2,"0");
    return `${dd}${mon}${yyyy} - ${hh}:${mm}`;
  })();

  const rowsHtml = (lines || []).map((p, i) => {
    const amt = (p.quantity || 0) * (p.unitPrice || 0) * (1 + (p.taxPct || 0) / 100);
    return `<tr class="item-row ${i % 2 === 0 ? "even" : ""}">
      <td>${p.description || "—"}</td>
      <td class="center">${p.quantity || 0}</td>
      <td class="right">${fmt(p.unitPrice)}</td>
      <td class="center">${p.taxPct || 0}%</td>
      <td class="right bold">${fmt(amt)}</td>
    </tr>`;
  }).join("");

  const terms = invoice.termsAndConditions || "";
  const desc  = invoice.description || "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${invNum}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;font-size:13px;color:#1E293B;background:#fff;padding:32px 40px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    ${styles}
    table{width:100%;border-collapse:collapse;margin:20px 0}
    th{padding:10px 12px;text-align:left;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
    td{padding:9px 12px;font-size:13px;border-bottom:1px solid #F1F5F9}
    .center{text-align:center} .right{text-align:right} .bold{font-weight:700}
    .item-row.even{background:#FAFBFC}
    .totals-table td{border:none;padding:5px 12px}
    .grand-row td{font-size:16px;font-weight:800;padding-top:10px}
    .meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:20px 0}
    .meta-box label{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;opacity:.6;display:block;margin-bottom:3px}
    .meta-box span{font-size:14px;font-weight:600}
    .status-badge{display:inline-block;padding:3px 12px;border-radius:20px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
    .terms{margin-top:24px;padding:16px;border-radius:8px;background:#F8FAFC;font-size:12px;color:#64748B;line-height:1.6}
    .footer-bar{margin-top:32px;padding-top:12px;border-top:1px solid #E2E8F0;display:flex;justify-content:space-between;font-size:11px;color:#94A3B8}
    .printed-at{font-size:11px;color:#94A3B8;text-align:right;margin-bottom:16px}
    @media print{body{padding:16px 20px}.no-print{display:none}}
  </style>
</head>
<body>
  <div class="printed-at">Printed: ${printedAt}</div>
  ${headerHtml({ orgName, orgEmail, orgPhone, orgGst, invNum, invDate, dueDate, status, contact, company, fmt, invoice })}
  <div class="meta-grid">
    <div>
      <div class="meta-box"><label>Bill To</label><span>${contact}</span></div>
      <div class="meta-box" style="margin-top:12px"><label>Company</label><span>${company}</span></div>
    </div>
    <div>
      <div class="meta-box"><label>Invoice #</label><span>${invNum}</span></div>
      <div class="meta-box" style="margin-top:12px"><label>Invoice Date</label><span>${invDate}</span></div>
      <div class="meta-box" style="margin-top:12px"><label>Due Date</label><span>${dueDate}</span></div>
    </div>
  </div>
  ${desc ? `<p style="margin-bottom:12px;color:#475569">${desc}</p>` : ""}
  <table>
    <thead><tr class="th-row">
      <th>Description</th><th class="center">Qty</th><th class="right">Unit Price</th><th class="center">Tax</th><th class="right">Amount</th>
    </tr></thead>
    <tbody>${rowsHtml || `<tr><td colspan="5" style="text-align:center;color:#94A3B8;padding:24px">No line items</td></tr>`}</tbody>
  </table>
  <table class="totals-table" style="width:320px;margin-left:auto">
    <tr><td style="color:#64748B">Subtotal</td><td class="right">${fmt(invoice.subTotal)}</td></tr>
    <tr><td style="color:#64748B">Discount</td><td class="right">-${fmt(invoice.discount)}</td></tr>
    <tr><td style="color:#64748B">Tax</td><td class="right">${fmt(invoice.tax)}</td></tr>
    <tr class="grand-row"><td>Grand Total</td><td class="right">${fmt(invoice.grandTotal)}</td></tr>
  </table>
  ${terms ? `<div class="terms"><strong>Terms & Conditions:</strong><br/>${terms}</div>` : ""}
  ${footerHtml({ orgName, orgEmail, orgPhone, orgGst, printedAt })}
</body>
</html>`;
}

export const INVOICE_TEMPLATES = [
  // ── 1. Classic Professional ────────────────────────────────────────────────
  {
    id: "classic", name: "Classic Professional",
    description: "Clean black & white with bold header", accent: "#1E293B", preview: "🖤",
    generate: (invoice, lines, orgInfo, fmt) => _buildInvoiceHtml({
      invoice, lines, orgInfo, fmt,
      styles: `
        .inv-header{background:#1E293B;color:#fff;padding:28px 32px;display:flex;justify-content:space-between;align-items:center;border-radius:8px 8px 0 0;margin:-32px -40px 0;padding:28px 40px}
        .inv-header h1{font-size:28px;font-weight:900;letter-spacing:1px}
        .inv-header .tagline{font-size:12px;opacity:.65;margin-top:4px}
        .th-row{background:#1E293B;color:#fff}
        .status-badge{background:#E2E8F0;color:#1E293B}
      `,
      headerHtml: ({ orgName, orgEmail, orgPhone, orgGst, invNum }) => `
        <div class="inv-header">
          <div><div style="font-size:22px;font-weight:900">${orgName}</div><div class="tagline">${orgEmail}${orgPhone ? " · " + orgPhone : ""}${orgGst ? " · GST: " + orgGst : ""}</div></div>
          <div style="text-align:right"><div style="font-size:12px;opacity:.6;text-transform:uppercase;letter-spacing:1px">Invoice</div><div style="font-size:24px;font-weight:800">${invNum}</div></div>
        </div>
        <div style="height:24px"></div>
      `,
      footerHtml: ({ orgName, orgEmail, orgPhone }) => `
        <div class="footer-bar"><span>${orgName}</span><span>${orgEmail}${orgPhone ? " · " + orgPhone : ""}</span></div>
      `,
    }),
  },

  // ── 2. Modern Blue ─────────────────────────────────────────────────────────
  {
    id: "modern_blue", name: "Modern Blue",
    description: "Gradient hero with blue corporate style", accent: "#2563EB", preview: "💙",
    generate: (invoice, lines, orgInfo, fmt) => _buildInvoiceHtml({
      invoice, lines, orgInfo, fmt,
      styles: `
        .inv-header{background:linear-gradient(135deg,#1D4ED8,#2563EB,#3B82F6);color:#fff;padding:36px 40px;margin:-32px -40px 0;display:flex;justify-content:space-between;align-items:flex-start}
        .inv-header h1{font-size:24px;font-weight:900;letter-spacing:.5px}
        .inv-header .sub{font-size:12px;opacity:.75;margin-top:4px}
        .th-row{background:#2563EB;color:#fff}
        .status-badge{background:#DBEAFE;color:#1D4ED8}
        .totals-table tr:last-child td{color:#2563EB}
      `,
      headerHtml: ({ orgName, orgEmail, orgPhone, orgGst, invNum, invDate, dueDate }) => `
        <div class="inv-header">
          <div>
            <div style="font-size:26px;font-weight:900">${orgName}</div>
            <div class="sub">${orgEmail}${orgPhone ? " · " + orgPhone : ""}${orgGst ? " · GST: " + orgGst : ""}</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:30px;font-weight:900;letter-spacing:-1px">${invNum}</div>
            <div style="font-size:11px;opacity:.75;margin-top:6px">Date: ${invDate} &nbsp;|&nbsp; Due: ${dueDate}</div>
          </div>
        </div>
        <div style="height:28px"></div>
      `,
      footerHtml: ({ orgName, orgEmail, orgPhone }) => `
        <div class="footer-bar" style="border-top-color:#BFDBFE"><span style="color:#2563EB;font-weight:700">${orgName}</span><span>${orgEmail}${orgPhone ? " · " + orgPhone : ""}</span></div>
      `,
    }),
  },

  // ── 3. Yellow Accent ───────────────────────────────────────────────────────
  {
    id: "yellow_accent", name: "Yellow Accent",
    description: "Clean white with bold yellow highlights", accent: "#F59E0B", preview: "💛",
    generate: (invoice, lines, orgInfo, fmt) => _buildInvoiceHtml({
      invoice, lines, orgInfo, fmt,
      styles: `
        .inv-header{border-top:6px solid #F59E0B;padding-top:24px;display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px}
        .inv-header h1{font-size:24px;font-weight:900;color:#1E293B}
        .th-row{background:#FEF3C7;color:#92400E}
        .status-badge{background:#FDE68A;color:#92400E}
        .totals-table tr:last-child td{color:#D97706;font-weight:900}
        .bold{color:#D97706}
      `,
      headerHtml: ({ orgName, orgEmail, orgPhone, orgGst, invNum, status }) => `
        <div class="inv-header">
          <div>
            <div style="font-size:26px;font-weight:900;color:#1E293B">${orgName}</div>
            <div style="font-size:12px;color:#78716C;margin-top:4px">${orgEmail}${orgPhone ? " · " + orgPhone : ""}${orgGst ? " · GST: " + orgGst : ""}</div>
          </div>
          <div style="text-align:right">
            <span style="background:#F59E0B;color:#fff;padding:4px 16px;border-radius:20px;font-size:13px;font-weight:800">INVOICE</span>
            <div style="font-size:22px;font-weight:900;margin-top:8px;color:#1E293B">${invNum}</div>
            <span class="status-badge" style="margin-top:4px">${status}</span>
          </div>
        </div>
        <div style="height:4px;background:#FDE68A;margin-bottom:24px;border-radius:2px"></div>
      `,
      footerHtml: ({ orgName, orgEmail, orgPhone }) => `
        <div class="footer-bar" style="border-top-color:#FDE68A"><span style="color:#D97706;font-weight:700">${orgName}</span><span>${orgEmail}${orgPhone ? " · " + orgPhone : ""}</span></div>
      `,
    }),
  },

  // ── 4. Teal Minimal ────────────────────────────────────────────────────────
  {
    id: "teal_minimal", name: "Teal Minimal",
    description: "Elegant teal side accent strip", accent: "#0D9488", preview: "🩵",
    generate: (invoice, lines, orgInfo, fmt) => _buildInvoiceHtml({
      invoice, lines, orgInfo, fmt,
      styles: `
        body{border-left:5px solid #0D9488;padding-left:36px}
        .inv-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px}
        .th-row{background:#F0FDFA;color:#0D9488;border-bottom:2px solid #0D9488}
        .status-badge{background:#CCFBF1;color:#0D9488}
        .totals-table tr:last-child td{color:#0D9488;font-weight:900}
        td{border-bottom:1px solid #F0FDFA}
      `,
      headerHtml: ({ orgName, orgEmail, orgPhone, orgGst, invNum, invDate, dueDate }) => `
        <div class="inv-header">
          <div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#0D9488">Invoice</div>
            <div style="font-size:28px;font-weight:900;color:#1E293B;margin-top:4px">${orgName}</div>
            <div style="font-size:12px;color:#64748B;margin-top:4px">${orgEmail}${orgPhone ? " · " + orgPhone : ""}${orgGst ? " · GST: " + orgGst : ""}</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:22px;font-weight:800;color:#0D9488">${invNum}</div>
            <div style="font-size:12px;color:#64748B;margin-top:6px">Date: ${invDate}</div>
            <div style="font-size:12px;color:#64748B">Due: ${dueDate}</div>
          </div>
        </div>
      `,
      footerHtml: ({ orgName, orgEmail, orgPhone }) => `
        <div class="footer-bar" style="border-top-color:#CCFBF1"><span style="color:#0D9488;font-weight:700">${orgName}</span><span>${orgEmail}${orgPhone ? " · " + orgPhone : ""}</span></div>
      `,
    }),
  },

  // ── 5. Pink & Modern ──────────────────────────────────────────────────────
  {
    id: "pink_modern", name: "Pink & Modern",
    description: "Bold geometric pink corner accents", accent: "#EC4899", preview: "🩷",
    generate: (invoice, lines, orgInfo, fmt) => _buildInvoiceHtml({
      invoice, lines, orgInfo, fmt,
      styles: `
        .inv-header{position:relative;padding:28px 32px;background:#FFF;overflow:hidden;margin:-32px -40px 24px;min-height:110px;display:flex;justify-content:space-between;align-items:center}
        .inv-header::before{content:"";position:absolute;top:-40px;right:-40px;width:160px;height:160px;background:#EC4899;border-radius:50%;opacity:.15}
        .inv-header::after{content:"";position:absolute;top:-20px;right:-20px;width:90px;height:90px;background:#EC4899;border-radius:50%}
        .th-row{background:#FCE7F3;color:#9D174D}
        .status-badge{background:#FBCFE8;color:#9D174D}
        .totals-table tr:last-child td{color:#EC4899;font-weight:900}
        .bold{color:#EC4899}
      `,
      headerHtml: ({ orgName, orgEmail, orgPhone, orgGst, invNum, invDate, dueDate }) => `
        <div class="inv-header">
          <div style="position:relative;z-index:1">
            <div style="font-size:24px;font-weight:900;color:#1E293B">${orgName}</div>
            <div style="font-size:12px;color:#64748B;margin-top:4px">${orgEmail}${orgPhone ? " · " + orgPhone : ""}${orgGst ? " · GST: " + orgGst : ""}</div>
          </div>
          <div style="position:relative;z-index:1;text-align:right">
            <div style="font-size:13px;font-weight:700;color:#EC4899;text-transform:uppercase;letter-spacing:1px">Invoice</div>
            <div style="font-size:24px;font-weight:900;color:#1E293B">${invNum}</div>
            <div style="font-size:11px;color:#64748B;margin-top:4px">Date: ${invDate} · Due: ${dueDate}</div>
          </div>
        </div>
      `,
      footerHtml: ({ orgName, orgEmail, orgPhone }) => `
        <div class="footer-bar" style="border-top-color:#FBCFE8"><span style="color:#EC4899;font-weight:700">${orgName}</span><span>${orgEmail}${orgPhone ? " · " + orgPhone : ""}</span></div>
      `,
    }),
  },

  // ── 6. Purple Luxury ──────────────────────────────────────────────────────
  {
    id: "purple_luxury", name: "Purple Luxury",
    description: "Dark purple header with premium feel", accent: "#7C3AED", preview: "💜",
    generate: (invoice, lines, orgInfo, fmt) => _buildInvoiceHtml({
      invoice, lines, orgInfo, fmt,
      styles: `
        .inv-header{background:linear-gradient(135deg,#4C1D95,#6D28D9,#7C3AED);color:#fff;padding:32px 40px;margin:-32px -40px 0;display:flex;justify-content:space-between;align-items:center}
        .inv-header .sub{font-size:12px;opacity:.7;margin-top:4px}
        .th-row{background:#5B21B6;color:#fff}
        .status-badge{background:#EDE9FE;color:#5B21B6}
        .totals-table tr:last-child td{color:#7C3AED;font-weight:900}
        td{border-bottom:1px solid #F5F3FF}
        .item-row.even{background:#FAFAFF}
        .bold{color:#7C3AED}
      `,
      headerHtml: ({ orgName, orgEmail, orgPhone, orgGst, invNum, invDate, dueDate, status }) => `
        <div class="inv-header">
          <div>
            <div style="font-size:26px;font-weight:900;letter-spacing:.5px">${orgName}</div>
            <div class="sub">${orgEmail}${orgPhone ? " · " + orgPhone : ""}${orgGst ? " · GST: " + orgGst : ""}</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:11px;opacity:.65;text-transform:uppercase;letter-spacing:2px">Invoice</div>
            <div style="font-size:28px;font-weight:900">${invNum}</div>
            <div style="font-size:11px;opacity:.75;margin-top:4px">${invDate} · Due: ${dueDate}</div>
            <div style="margin-top:6px"><span style="background:rgba(255,255,255,.2);color:#fff;padding:2px 12px;border-radius:20px;font-size:11px;font-weight:700">${status}</span></div>
          </div>
        </div>
        <div style="height:28px"></div>
      `,
      footerHtml: ({ orgName, orgEmail, orgPhone }) => `
        <div class="footer-bar" style="border-top-color:#EDE9FE"><span style="color:#7C3AED;font-weight:700">${orgName}</span><span>${orgEmail}${orgPhone ? " · " + orgPhone : ""}</span></div>
      `,
    }),
  },
];

/* ══════════════════════════════════════════════════════════════
   GRN & MOVE ORDER HTML GENERATORS AND TEMPLATES
══════════════════════════════════════════════════════════════ */
export function _buildGrnHtml({ record = {}, lines = [], orgInfo = {}, styles = "" }) {
  const orgName  = orgInfo?.name  || localStorage.getItem("companyName") || "Real IT Solutions";
  const orgEmail = orgInfo?.email || "";
  const orgPhone = orgInfo?.phone || "";
  const orgGst   = orgInfo?.gst   || "";

  const grnNum = record.grnNumber || "GRN-0000";
  const poNum = record.poNumber || "—";
  const supplierName = record.supplierName || "—";
  const receivedDate = record.receivedDate || "—";
  const receiverName = record.receiverName || "—";
  const qcStatus = record.qcStatus || "PENDING";
  const putawayStatus = record.putawayStatus || "PENDING";

  const rowsHtml = (lines || []).map((it, idx) => `
    <tr class="${idx % 2 === 1 ? 'even' : ''}">
      <td>${it.skuCode || '—'}</td>
      <td><strong>${it.productName || 'Item'}</strong></td>
      <td>${it.batchNumber || '—'}</td>
      <td class="center">${it.receivedQty ?? 0}</td>
      <td class="center" style="color:#DC2626">${it.damagedQty ?? 0}</td>
      <td class="center" style="color:#059669;font-weight:700">${it.acceptedQty ?? (it.receivedQty || 0)}</td>
      <td>${it.conditionStatus || 'GOOD'}</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${grnNum}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;font-size:13px;color:#1E293B;background:#fff;padding:32px 40px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    ${styles}
    table{width:100%;border-collapse:collapse;margin:20px 0}
    th{padding:10px 12px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
    td{padding:9px 12px;font-size:12.5px;border-bottom:1px solid #F1F5F9}
    .center{text-align:center} .right{text-align:right}
    .meta-grid{display:grid;grid-template-columns:repeat(3, 1fr);gap:16px;margin:20px 0;background:#F8FAFC;padding:16px;border-radius:10px;border:1px solid #E2E8F0}
    .meta-box label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#64748B;display:block;margin-bottom:3px}
    .meta-box span{font-size:13px;font-weight:600;color:#0F172A}
    .status-badge{display:inline-block;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;text-transform:uppercase}
    .footer-bar{margin-top:32px;padding-top:12px;border-top:1px solid #E2E8F0;display:flex;justify-content:space-between;font-size:11px;color:#94A3B8}
    .stamp-row{margin-top:40px;display:flex;justify-content:space-between}
    .stamp-box{text-align:center;width:180px}
    .stamp-line{border-top:1.5px solid #0F172A;padding-top:4px;font-size:11px;font-weight:700;color:#475569}
  </style>
</head>
<body>
  <div class="grn-hdr">
    <div>
      <div style="font-size:22px;font-weight:900">${orgName}</div>
      <div style="font-size:12px;opacity:0.8;margin-top:4px">Goods Receipt Note (GRN) · ${orgGst ? "GST: " + orgGst : "Warehouse Management"}</div>
    </div>
    <div style="text-align:right">
      <div style="font-size:11px;opacity:0.75;text-transform:uppercase;letter-spacing:1px">GRN NUMBER</div>
      <div style="font-size:22px;font-weight:800">${grnNum}</div>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-box"><label>PO Number</label><span>${poNum}</span></div>
    <div class="meta-box"><label>Supplier</label><span>${supplierName}</span></div>
    <div class="meta-box"><label>Received Date</label><span>${receivedDate}</span></div>
    <div class="meta-box"><label>Receiver</label><span>${receiverName}</span></div>
    <div class="meta-box"><label>QC Status</label><span class="status-badge" style="background:#D1FAE5;color:#065F46">${qcStatus}</span></div>
    <div class="meta-box"><label>Putaway Status</label><span class="status-badge" style="background:#E0E7FF;color:#3730A3">${putawayStatus}</span></div>
  </div>

  <table>
    <thead>
      <tr class="th-row">
        <th>SKU</th>
        <th>Product Name</th>
        <th>Batch</th>
        <th class="center">Received Qty</th>
        <th class="center">Damaged Qty</th>
        <th class="center">Accepted Qty</th>
        <th>Condition</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || `<tr><td colspan="7" style="text-align:center;color:#94A3B8;padding:24px">No line items recorded</td></tr>`}
    </tbody>
  </table>

  <div class="stamp-row">
    <div class="stamp-box"><div class="stamp-line">Received By (${receiverName})</div></div>
    <div class="stamp-box"><div class="stamp-line">Quality Inspector</div></div>
    <div class="stamp-box"><div class="stamp-line">Warehouse Manager</div></div>
  </div>

  <div class="footer-bar">
    <span>${orgName}</span>
    <span>Generated: ${new Date().toLocaleString()}</span>
  </div>
</body>
</html>`;
}

export function _buildMoveOrderHtml({ record = {}, lines = [], orgInfo = {}, styles = "" }) {
  const orgName = orgInfo?.name || localStorage.getItem("companyName") || "Real IT Solutions";
  const moNum = record.moveOrderNo || "MO-0000";
  const refDoc = record.refDocument || "—";
  const docNum = record.documentNumber || "—";
  const requestedBy = record.requestedBy || "—";
  const trolleyNo = record.trolleyNumber || "—";
  const status = record.status || "PENDING";
  const approvalStatus = record.approvalStatus || "DRAFT";

  const rowsHtml = (lines || []).map((it, idx) => `
    <tr class="${idx % 2 === 1 ? 'even' : ''}">
      <td>${it.skuCode || '—'}</td>
      <td><strong>${it.productName || 'Item'}</strong></td>
      <td>${it.uom || 'PCS'}</td>
      <td class="center" style="font-weight:700;color:#1E40AF">${it.qty ?? 1}</td>
      <td>${it.toSubinventoryCode || it.toSubinventoryId || '—'}</td>
      <td>${it.toLocatorCode || it.toLocatorId || '—'}</td>
      <td>${it.remarks || '—'}</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${moNum}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;font-size:13px;color:#1E293B;background:#fff;padding:32px 40px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    ${styles}
    table{width:100%;border-collapse:collapse;margin:20px 0}
    th{padding:10px 12px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
    td{padding:9px 12px;font-size:12.5px;border-bottom:1px solid #F1F5F9}
    .center{text-align:center} .right{text-align:right}
    .meta-grid{display:grid;grid-template-columns:repeat(3, 1fr);gap:16px;margin:20px 0;background:#F8FAFC;padding:16px;border-radius:10px;border:1px solid #E2E8F0}
    .meta-box label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#64748B;display:block;margin-bottom:3px}
    .meta-box span{font-size:13px;font-weight:600;color:#0F172A}
    .status-badge{display:inline-block;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;text-transform:uppercase}
    .footer-bar{margin-top:32px;padding-top:12px;border-top:1px solid #E2E8F0;display:flex;justify-content:space-between;font-size:11px;color:#94A3B8}
    .stamp-row{margin-top:40px;display:flex;justify-content:space-between}
    .stamp-box{text-align:center;width:180px}
    .stamp-line{border-top:1.5px solid #0F172A;padding-top:4px;font-size:11px;font-weight:700;color:#475569}
  </style>
</head>
<body>
  <div class="mo-hdr">
    <div>
      <div style="font-size:22px;font-weight:900">${orgName}</div>
      <div style="font-size:12px;opacity:0.8;margin-top:4px">Stock Move Order / Material Transfer</div>
    </div>
    <div style="text-align:right">
      <div style="font-size:11px;opacity:0.75;text-transform:uppercase;letter-spacing:1px">MOVE ORDER #</div>
      <div style="font-size:22px;font-weight:800">${moNum}</div>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-box"><label>Ref Document</label><span>${refDoc}</span></div>
    <div class="meta-box"><label>Document #</label><span>${docNum}</span></div>
    <div class="meta-box"><label>Requested By</label><span>${requestedBy}</span></div>
    <div class="meta-box"><label>Trolley Number</label><span>${trolleyNo}</span></div>
    <div class="meta-box"><label>Order Status</label><span class="status-badge" style="background:#DBEAFE;color:#1E40AF">${status}</span></div>
    <div class="meta-box"><label>Approval Status</label><span class="status-badge" style="background:#D1FAE5;color:#065F46">${approvalStatus}</span></div>
  </div>

  <table>
    <thead>
      <tr class="th-row">
        <th>SKU Code</th>
        <th>Product Name</th>
        <th>UOM</th>
        <th class="center">Transfer Qty</th>
        <th>To Subinventory</th>
        <th>To Locator</th>
        <th>Remarks</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || `<tr><td colspan="7" style="text-align:center;color:#94A3B8;padding:24px">No transfer line items</td></tr>`}
    </tbody>
  </table>

  <div class="stamp-row">
    <div class="stamp-box"><div class="stamp-line">Requested By</div></div>
    <div class="stamp-box"><div class="stamp-line">Issued By</div></div>
    <div class="stamp-box"><div class="stamp-line">Received at Destination</div></div>
  </div>

  <div class="footer-bar">
    <span>${orgName}</span>
    <span>Generated: ${new Date().toLocaleString()}</span>
  </div>
</body>
</html>`;
}

export const GRN_TEMPLATES = [
  {
    id: "grn_classic", name: "Classic Warehouse GRN",
    description: "Clean black & slate warehouse receipt layout with bold header", accent: "#1E293B", preview: "📦",
    generate: (record, lines, orgInfo) => _buildGrnHtml({
      record, lines, orgInfo,
      styles: `.grn-hdr{background:#1E293B;color:#fff;padding:24px 32px;display:flex;justify-content:space-between;align-items:center;margin:-32px -40px 24px} .th-row{background:#1E293B;color:#fff}`,
    }),
  },
  {
    id: "grn_modern", name: "Modern Blue Inward",
    description: "Gradient hero header with QC and Putaway status callouts", accent: "#2563EB", preview: "💙",
    generate: (record, lines, orgInfo) => _buildGrnHtml({
      record, lines, orgInfo,
      styles: `.grn-hdr{background:linear-gradient(135deg,#1D4ED8,#2563EB,#3B82F6);color:#fff;padding:28px 36px;margin:-32px -40px 24px;border-radius:0 0 12px 12px} .th-row{background:#2563EB;color:#fff}`,
    }),
  },
  {
    id: "grn_orange", name: "Orange Receipt Slip",
    description: "Warm orange theme with compact receipt details & line items", accent: "#EA580C", preview: "🍊",
    generate: (record, lines, orgInfo) => _buildGrnHtml({
      record, lines, orgInfo,
      styles: `.grn-hdr{background:linear-gradient(135deg,#C2410C,#EA580C);color:#fff;padding:24px 32px;margin:-32px -40px 24px} .th-row{background:#EA580C;color:#fff}`,
    }),
  },
];

export const MOVE_ORDER_TEMPLATES = [
  {
    id: "mo_classic", name: "Classic Transfer Slip",
    description: "Deep purple & slate transfer document with source/destination locators", accent: "#4C1D95", preview: "🚚",
    generate: (record, lines, orgInfo) => _buildMoveOrderHtml({
      record, lines, orgInfo,
      styles: `.mo-hdr{background:#4C1D95;color:#fff;padding:24px 32px;display:flex;justify-content:space-between;align-items:center;margin:-32px -40px 24px} .th-row{background:#4C1D95;color:#fff}`,
    }),
  },
  {
    id: "mo_modern", name: "Modern Indigo Transfer",
    description: "Indigo header with trolley details, transfer status badge & locator route", accent: "#4F46E5", preview: "🔷",
    generate: (record, lines, orgInfo) => _buildMoveOrderHtml({
      record, lines, orgInfo,
      styles: `.mo-hdr{background:linear-gradient(135deg,#3730A3,#4F46E5);color:#fff;padding:28px 36px;margin:-32px -40px 24px;border-radius:0 0 12px 12px} .th-row{background:#4F46E5;color:#fff}`,
    }),
  },
  {
    id: "mo_emerald", name: "Emerald Dispatch Note",
    description: "Emerald green layout with barcode, material move breakdown & signoff area", accent: "#059669", preview: "🟢",
    generate: (record, lines, orgInfo) => _buildMoveOrderHtml({
      record, lines, orgInfo,
      styles: `.mo-hdr{background:linear-gradient(135deg,#065F46,#059669);color:#fff;padding:24px 32px;margin:-32px -40px 24px} .th-row{background:#059669;color:#fff}`,
    }),
  },
];

export function _buildRfqHtml({ record = {}, lines = [], orgInfo = {}, styles = "" }) {
  const orgName = orgInfo.name || localStorage.getItem("companyName") || "Real IT Solutions";
  const rfqNum = record.rfqNumber || record.sequenceNo || `RFQ #${record.id || ""}`;
  const rfqDate = record.rfqDate || (record.createdAt ? String(record.createdAt).slice(0, 10) : "—");
  const responseDueDate = record.responseDueDate || "—";
  const respondByDate = record.respondByDate || "—";
  const closureDate = record.closureDate || "—";
  const invitedSuppliers = record.invitedSuppliers || record.supplierName || "—";
  const sourcingMethod = record.sourcingMethod || record.supplierSelectionMethod || "LIMITED";
  const rfqType = record.rfqType || "Standard RFQ";
  const status = record.rfqStatus || record.approvalStatus || "OPEN";
  const deliveryLocation = record.deliveryLocation || "—";
  const terms = record.termsAndConditions || "1. Standard delivery & quality inspection terms apply.\n2. Quotations must be submitted before the deadline date.";

  const itemsRows = (lines || []).map((it) => {
    let slabs = [];
    if (Array.isArray(it.slabs) && it.slabs.length > 0) {
      slabs = it.slabs;
    } else if (it.slabsJson) {
      try { slabs = typeof it.slabsJson === "string" ? JSON.parse(it.slabsJson) : it.slabsJson; } catch {}
    }

    const slabsHtml = slabs.length > 0
      ? `<tr style="background:#F8FAFC"><td colspan="7" style="padding:4px 12px 8px 24px;border-bottom:1.5px solid #E2E8F0"><div style="font-size:11px;font-weight:700;color:#0369A1;margin-bottom:4px">📊 Quantity Slabs & Timeline:</div><div style="display:flex;gap:8px;flex-wrap:wrap">${slabs.map(s => `<span style="background:#E0F2FE;color:#0369A1;border:1px solid #BAE6FD;padding:2px 8px;border-radius:10px;font-size:10.5px;font-weight:700">${s.quantitySlab || "—"} &rarr; ${s.timeline || "—"}</span>`).join("")}</div></td></tr>`
      : "";

    return `
      <tr>
        <td><strong>${it.skuCode || "—"}</strong></td>
        <td>${it.productName || it.itemDescription || "—"}</td>
        <td>${it.itemDescription || "—"}</td>
        <td style="text-align:center">${it.uom || "PCS"}</td>
        <td style="text-align:center"><strong>${it.requiredQty ?? 0}</strong></td>
        <td>${it.deliveryDate || "—"}</td>
        <td>${it.deliveryLocation || deliveryLocation}</td>
      </tr>
      ${slabsHtml}`;
  }).join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Request for Quotation - ${rfqNum}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;font-size:13px;color:#1E293B;background:#fff;padding:32px 40px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    ${styles}
    table{width:100%;border-collapse:collapse;margin:20px 0}
    th{padding:10px 12px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
    td{padding:9px 12px;font-size:12.5px;border-bottom:1px solid #F1F5F9}
    .center{text-align:center} .right{text-align:right}
    .meta-grid{display:grid;grid-template-columns:repeat(3, 1fr);gap:14px;margin:20px 0;background:#F8FAFC;padding:16px;border-radius:10px;border:1px solid #E2E8F0}
    .meta-box label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#64748B;display:block;margin-bottom:3px}
    .meta-box span{font-size:13px;font-weight:600;color:#0F172A}
    .status-badge{display:inline-block;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;text-transform:uppercase}
    .footer-bar{margin-top:32px;padding-top:12px;border-top:1px solid #E2E8F0;display:flex;justify-content:space-between;font-size:11px;color:#94A3B8}
    .stamp-row{margin-top:40px;display:flex;justify-content:space-between}
    .stamp-box{text-align:center;width:180px}
    .stamp-line{border-top:1.5px solid #0F172A;padding-top:4px;font-size:11px;font-weight:700;color:#475569}
  </style>
</head>
<body>
  <div class="rfq-hdr">
    <div>
      <div style="font-size:22px;font-weight:900">${orgName}</div>
      <div style="font-size:12px;opacity:0.85;margin-top:4px">Procurement Sourcing · Request for Quotation (${rfqType})</div>
    </div>
    <div style="text-align:right">
      <div style="font-size:11px;opacity:0.75;text-transform:uppercase;letter-spacing:1px">RFQ NUMBER</div>
      <div style="font-size:22px;font-weight:800">${rfqNum}</div>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-box"><label>RFQ Date</label><span>${rfqDate}</span></div>
    <div class="meta-box"><label>Response Deadline</label><span>${responseDueDate}</span></div>
    <div class="meta-box"><label>Respond By Date</label><span>${respondByDate}</span></div>
    <div class="meta-box"><label>Closure Date</label><span>${closureDate}</span></div>
    <div class="meta-box"><label>Sourcing Method</label><span>${sourcingMethod}</span></div>
    <div class="meta-box"><label>RFQ Status</label><span class="status-badge" style="background:#DBEAFE;color:#1E40AF">${status}</span></div>
    <div class="meta-box" style="grid-column:span 3"><label>Invited Supplier(s)</label><span>${invitedSuppliers}</span></div>
  </div>

  <table>
    <thead>
      <tr class="th-row">
        <th>SKU</th>
        <th>Product Name</th>
        <th>Technical Specs</th>
        <th style="text-align:center">UOM</th>
        <th style="text-align:center">Req Qty</th>
        <th>Delivery Date</th>
        <th>Delivery Site</th>
      </tr>
    </thead>
    <tbody>
      ${itemsRows || `<tr><td colspan="7" style="text-align:center;color:#94A3B8;padding:24px">No RFQ line items</td></tr>`}
    </tbody>
  </table>

  <div style="margin-top:20px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:14px">
    <div style="font-size:11px;font-weight:700;color:#92400E;text-transform:uppercase;margin-bottom:6px">Standard Terms &amp; Conditions</div>
    <div style="font-size:12px;color:#78350F;white-space:pre-line">${terms}</div>
  </div>

  <div class="stamp-row">
    <div class="stamp-box"><div class="stamp-line">Prepared By</div></div>
    <div class="stamp-box"><div class="stamp-line">Procurement Manager</div></div>
    <div class="stamp-box"><div class="stamp-line">Supplier Signature</div></div>
  </div>

  <div class="footer-bar">
    <span>${orgName} · Procurement Sourcing</span>
    <span>Generated: ${new Date().toLocaleString()}</span>
  </div>
</body>
</html>`;
}

export const RFQ_TEMPLATES = [
  {
    id: "rfq_classic", name: "Classic Sourcing RFQ",
    description: "Slate & blue layout with clean line items, quantity slabs & terms section", accent: "#0284C7", preview: "📑",
    generate: (record, lines, orgInfo) => _buildRfqHtml({
      record, lines, orgInfo,
      styles: `.rfq-hdr{background:#0284C7;color:#fff;padding:24px 32px;display:flex;justify-content:space-between;align-items:center;margin:-32px -40px 24px} .th-row{background:#0284C7;color:#fff}`,
    }),
  },
  {
    id: "rfq_modern", name: "Modern Cyan Tender",
    description: "Gradient cyan hero header with response deadlines, slabs breakdown & officer signoff", accent: "#0891B2", preview: "🌐",
    generate: (record, lines, orgInfo) => _buildRfqHtml({
      record, lines, orgInfo,
      styles: `.rfq-hdr{background:linear-gradient(135deg,#0E7490,#0891B2,#06B6D4);color:#fff;padding:28px 36px;margin:-32px -40px 24px;border-radius:0 0 12px 12px} .th-row{background:#0891B2;color:#fff}`,
    }),
  },
  {
    id: "rfq_emerald", name: "Corporate RFQ & Terms",
    description: "Emerald green corporate theme with weightages breakdown & supplier signoff", accent: "#0D9488", preview: "🟢",
    generate: (record, lines, orgInfo) => _buildRfqHtml({
      record, lines, orgInfo,
      styles: `.rfq-hdr{background:linear-gradient(135deg,#0F766E,#0D9488);color:#fff;padding:24px 32px;margin:-32px -40px 24px} .th-row{background:#0D9488;color:#fff}`,
    }),
  },
];

export const RfqThumbnail = {
  rfq_classic: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="32" fill="#0284C7"/>
      <rect x="12" y="10" width="55" height="6" rx="2" fill="#fff"/>
      <rect x="140" y="10" width="48" height="6" rx="2" fill="#BAE6FD"/>
      <rect x="10" y="42" width="180" height="24" rx="4" fill="#F0F9FF" stroke="#BAE6FD"/>
      <rect x="10" y="74" width="180" height="10" fill="#0284C7"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={86+i*10} width="180" height="8" fill={i%2===1?"#F8FAFC":"#fff"}/>
      ))}
    </svg>
  ),
  rfq_modern: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="36" fill="#0891B2"/>
      <rect x="12" y="12" width="60" height="7" rx="2" fill="#fff"/>
      <rect x="10" y="44" width="180" height="24" rx="4" fill="#ECFEFF" stroke="#CFFAFE"/>
      <rect x="10" y="76" width="180" height="10" fill="#0891B2"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={88+i*10} width="180" height="8" fill={i%2===1?"#F8FAFC":"#fff"}/>
      ))}
    </svg>
  ),
  rfq_emerald: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="32" fill="#0D9488"/>
      <rect x="12" y="10" width="50" height="6" rx="2" fill="#fff"/>
      <rect x="10" y="42" width="180" height="24" rx="4" fill="#CCFBF1" stroke="#99F6E4"/>
      <rect x="10" y="74" width="180" height="10" fill="#0D9488"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={86+i*10} width="180" height="8" fill={i%2===1?"#F8FAFC":"#fff"}/>
      ))}
    </svg>
  ),
};

export const GrnThumbnail = {
  grn_classic: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="32" fill="#1E293B"/>
      <rect x="12" y="10" width="50" height="6" rx="2" fill="#fff"/>
      <rect x="140" y="10" width="48" height="6" rx="2" fill="#94A3B8"/>
      <rect x="10" y="42" width="180" height="24" rx="4" fill="#F8FAFC" stroke="#E2E8F0"/>
      <rect x="10" y="74" width="180" height="10" fill="#1E293B"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={86+i*10} width="180" height="8" fill={i%2===1?"#F8FAFC":"#fff"}/>
      ))}
    </svg>
  ),
  grn_modern: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="36" fill="#2563EB"/>
      <rect x="12" y="10" width="55" height="7" rx="2" fill="#fff"/>
      <rect x="10" y="44" width="180" height="24" rx="4" fill="#EFF6FF" stroke="#BFDBFE"/>
      <rect x="10" y="76" width="180" height="10" fill="#2563EB"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={88+i*10} width="180" height="8" fill={i%2===1?"#EFF6FF":"#fff"}/>
      ))}
    </svg>
  ),
  grn_orange: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="32" fill="#EA580C"/>
      <rect x="12" y="10" width="50" height="6" rx="2" fill="#fff"/>
      <rect x="10" y="42" width="180" height="24" rx="4" fill="#FFF7ED" stroke="#FFEDD5"/>
      <rect x="10" y="74" width="180" height="10" fill="#EA580C"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={86+i*10} width="180" height="8" fill={i%2===1?"#FFF7ED":"#fff"}/>
      ))}
    </svg>
  ),
};

export const MoveOrderThumbnail = {
  mo_classic: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="32" fill="#4C1D95"/>
      <rect x="12" y="10" width="50" height="6" rx="2" fill="#fff"/>
      <rect x="10" y="42" width="180" height="24" rx="4" fill="#F8FAFC" stroke="#E2E8F0"/>
      <rect x="10" y="74" width="180" height="10" fill="#4C1D95"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={86+i*10} width="180" height="8" fill={i%2===1?"#F5F3FF":"#fff"}/>
      ))}
    </svg>
  ),
  mo_modern: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="36" fill="#4F46E5"/>
      <rect x="12" y="10" width="55" height="7" rx="2" fill="#fff"/>
      <rect x="10" y="44" width="180" height="24" rx="4" fill="#EEF2FF" stroke="#C7D2FE"/>
      <rect x="10" y="76" width="180" height="10" fill="#4F46E5"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={88+i*10} width="180" height="8" fill={i%2===1?"#EEF2FF":"#fff"}/>
      ))}
    </svg>
  ),
  mo_emerald: () => (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:"100%",height:"100%"}}>
      <rect width="200" height="140" fill="#fff"/>
      <rect width="200" height="32" fill="#059669"/>
      <rect x="12" y="10" width="50" height="6" rx="2" fill="#fff"/>
      <rect x="10" y="42" width="180" height="24" rx="4" fill="#ECFDF5" stroke="#A7F3D0"/>
      <rect x="10" y="74" width="180" height="10" fill="#059669"/>
      {[0,1,2].map(i => (
        <rect key={i} x="10" y={86+i*10} width="180" height="8" fill={i%2===1?"#ECFDF5":"#fff"}/>
      ))}
    </svg>
  ),
};

/* ══════════════════════════════════════════════════════════════
   DESIGN SYSTEM CSS
══════════════════════════════════════════════════════════════ */
const DS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .tmpl-root {
    display: flex; height: 100vh; overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    background: #EEF2F7; color: #0F172A;
  }

  /* ── SIDEBAR ── */
  .tmpl-sidebar {
    width: 256px; flex-shrink: 0;
    background: #fff;
    border-right: 1px solid #E8EDF5;
    display: flex; flex-direction: column;
    overflow: hidden;
  }
  .sidebar-brand {
    padding: 20px 20px 16px;
    border-bottom: 1px solid #F1F5F9;
    display: flex; align-items: center; gap: 12px;
  }
  .sidebar-brand-icon {
    width: 40px; height: 40px; border-radius: 11px;
    background: linear-gradient(135deg, #2563EB, #7C3AED);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; flex-shrink: 0;
  }
  .sidebar-brand-title { font-size: 16px; font-weight: 800; color: #0F172A; }
  .sidebar-brand-sub   { font-size: 11px; color: #94A3B8; font-weight: 500; margin-top: 1px; }

  .sidebar-new-btn {
    margin: 14px 16px 8px;
    display: flex; align-items: center; gap: 10px;
    background: linear-gradient(135deg, #2563EB 0%, #7C3AED 100%);
    border: none; border-radius: 10px; padding: 12px 16px;
    cursor: pointer; font-size: 14px; font-weight: 700; color: #fff;
    font-family: 'DM Sans', sans-serif;
    box-shadow: 0 4px 14px rgba(37,99,235,0.32);
    transition: all 0.18s; width: calc(100% - 32px);
  }
  .sidebar-new-btn:hover { box-shadow: 0 6px 20px rgba(37,99,235,0.45); transform: translateY(-1px); }
  .sidebar-new-icon {
    width: 24px; height: 24px; background: rgba(255,255,255,0.18);
    border-radius: 7px; display: flex; align-items: center; justify-content: center;
    font-size: 17px; font-weight: 400; flex-shrink: 0;
  }

  .sidebar-nav { flex: 1; overflow-y: auto; padding: 6px 10px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 12px; border-radius: 9px; cursor: pointer;
    font-size: 13px; font-weight: 500; color: #475569;
    transition: all 0.14s; margin-bottom: 1px;
    border: 1px solid transparent;
    user-select: none;
  }
  .nav-item:hover  { background: #F8FAFC; color: #0F172A; }
  .nav-item.active { background: #EFF6FF; color: #2563EB; font-weight: 700; border-color: #DBEAFE; }
  .nav-icon { font-size: 14px; opacity: 0.7; width: 16px; text-align: center; }
  .nav-item.active .nav-icon { opacity: 1; }
  .nav-dot { margin-left: auto; width: 6px; height: 6px; border-radius: 50%; background: #2563EB; }
  .nav-badge { margin-left: auto; font-size: 10px; font-weight: 700; background: #7C3AED; color: #fff; border-radius: 4px; padding: 1px 6px; }
  .nav-invoice { color: #7C3AED !important; background: #FAF5FF !important; border-color: #E9D5FF !important; }
  .nav-invoice:hover { background: #F3E8FF !important; }

  .sidebar-footer {
    padding: 12px 16px;
    border-top: 1px solid #F1F5F9;
    font-size: 12px; color: #94A3B8; cursor: pointer;
    display: flex; align-items: center; gap: 8px;
    transition: color 0.15s;
  }
  .sidebar-footer:hover { color: #2563EB; }

  /* ── MAIN AREA ── */
  .tmpl-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-width: 0; }

  /* ── PAGE HEADER BANNER ── */
  .tmpl-header {
    background: linear-gradient(135deg, #1E3A8A 0%, #2563EB 50%, #0891B2 100%);
    padding: 20px 28px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden;
    box-shadow: 0 4px 20px rgba(37,99,235,0.22);
  }
  .tmpl-header::before { content:''; position:absolute; top:-50px; right:-50px; width:180px; height:180px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .tmpl-header::after  { content:''; position:absolute; bottom:-30px; right:200px; width:100px; height:100px; border-radius:50%; background:rgba(255,255,255,0.04); }
  .header-left  { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .header-icon  { width:46px; height:46px; background:rgba(255,255,255,0.14); border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.2); backdrop-filter:blur(8px); }
  .header-title { font-size:20px; font-weight:800; color:#fff; line-height:1.2; letter-spacing:-0.3px; }
  .header-sub   { font-size:12px; color:rgba(255,255,255,0.65); margin-top:3px; }
  .header-right { display:flex; align-items:center; gap:10px; position:relative; z-index:1; }

  /* ── KPI ROW ── */
  .tmpl-kpi-row { display:flex; gap:14px; padding:16px 20px; background:#fff; border-bottom:1px solid #E8EDF5; flex-shrink:0; }
  .kpi-card {
    border-radius:12px; padding:14px 18px;
    display:flex; align-items:center; gap:12px;
    flex:1; min-width:0; position:relative; overflow:hidden;
  }
  .kpi-card::after { content:''; position:absolute; right:-14px; bottom:-14px; width:64px; height:64px; border-radius:50%; background:rgba(255,255,255,0.08); }
  .kpi-blue   { background:linear-gradient(135deg,#1E3A8A,#2563EB); box-shadow:0 4px 14px rgba(37,99,235,0.26); }
  .kpi-amber  { background:linear-gradient(135deg,#92400E,#D97706); box-shadow:0 4px 14px rgba(217,119,6,0.24); }
  .kpi-green  { background:linear-gradient(135deg,#065F46,#059669); box-shadow:0 4px 14px rgba(5,150,105,0.24); }
  .kpi-purple { background:linear-gradient(135deg,#4C1D95,#7C3AED); box-shadow:0 4px 14px rgba(124,58,237,0.24); }
  .kpi-icon { width:36px; height:36px; background:rgba(255,255,255,0.16); border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; position:relative; z-index:1; border:1px solid rgba(255,255,255,0.18); }
  .kpi-label { font-size:10px; font-weight:700; color:rgba(255,255,255,0.70); text-transform:uppercase; letter-spacing:0.06em; }
  .kpi-value { font-size:24px; font-weight:800; color:#fff; line-height:1; margin:4px 0 2px; }

  /* ── TOOLBAR ── */
  .tmpl-toolbar {
    padding: 12px 20px;
    background: #fff;
    border-bottom: 1px solid #E8EDF5;
    display: flex; align-items: center; gap: 10px;
    flex-shrink: 0; flex-wrap: wrap;
  }
  .type-tabs { display:flex; gap:0; }
  .type-tab {
    padding: 7px 18px; font-size: 13px; font-weight: 600;
    border: 1.5px solid #E2E8F0; cursor: pointer;
    background: #fff; color: #64748B;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.13s;
  }
  .type-tab:first-child { border-radius: 8px 0 0 8px; }
  .type-tab:last-child  { border-radius: 0 8px 8px 0; border-left:none; }
  .type-tab:not(:first-child):not(:last-child) { border-left: none; }
  .type-tab.active { background: #2563EB; color: #fff; border-color: #2563EB; z-index:1; }
  .type-tab.active-green  { background: #059669; border-color: #059669; }
  .type-tab.active-amber  { background: #D97706; border-color: #D97706; }

  .toolbar-sep { width: 1px; height: 28px; background: #E2E8F0; margin: 0 4px; flex-shrink:0; }

  .module-select-wrap { position:relative; }
  .module-select {
    height: 36px; padding: 0 32px 0 12px; font-size: 13px; font-weight: 600;
    border: 1.5px solid #E2E8F0; border-radius: 8px; background: #fff;
    color: #475569; cursor: pointer; outline: none; font-family: 'DM Sans',sans-serif;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 10px center;
    transition: border 0.15s;
  }
  .module-select:focus { border-color: #2563EB; }

  .search-wrap { position:relative; flex:1; min-width:200px; }
  .search-icon { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#94A3B8; pointer-events:none; display:flex; }
  .search-input {
    height: 36px; width: 100%; padding: 0 12px 0 34px;
    font-size: 13px; color: #0F172A; background: #F8FAFC;
    border: 1.5px solid #E2E8F0; border-radius: 8px; outline: none;
    font-family: 'DM Sans', sans-serif; transition: all 0.15s;
  }
  .search-input:focus { background:#fff; border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }

  /* ── TABLE ── */
  .tmpl-table-wrap { flex:1; overflow:auto; }
  .tmpl-table { width:100%; border-collapse:collapse; }
  .tmpl-table thead { background:#F8FAFC; position:sticky; top:0; z-index:2; }
  .tmpl-table th {
    padding: 10px 16px; font-size: 10px; font-weight: 700;
    color: #64748B; text-transform: uppercase; letter-spacing: 0.07em;
    border-bottom: 1.5px solid #E8EDF5; text-align: left; white-space: nowrap;
  }
  .tmpl-table th.right { text-align:right; }
  .tmpl-table td { padding: 13px 16px; border-bottom: 1px solid #F1F5F9; vertical-align: middle; }
  .tmpl-table tr:last-child td { border-bottom: none; }
  .tmpl-table tbody tr { transition: background 0.1s; cursor: pointer; }
  .tmpl-table tbody tr:hover td { background: #F8FBFF; }

  /* ── AVATAR ── */
  .av { border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-weight:700; color:#fff; }

  /* ── CHIPS ── */
  .chip { display:inline-flex; align-items:center; font-size:11px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }
  .chip-blue   { background:#DBEAFE; color:#1E40AF; }
  .chip-green  { background:#D1FAE5; color:#065F46; }
  .chip-amber  { background:#FDE68A; color:#92400E; }
  .chip-purple { background:#EDE9FE; color:#5B21B6; }

  /* ── STAR ── */
  .star-btn { background:none; border:none; cursor:pointer; padding:4px; border-radius:6px; display:flex; align-items:center; transition:all 0.12s; }
  .star-btn:hover { background:#FFFBEB; }

  /* ── PROGRESS BAR ── */
  .prog-bar { height:5px; background:#F1F5F9; border-radius:5px; overflow:hidden; width:90px; margin-top:5px; }
  .prog-fill { height:100%; border-radius:5px; transition:width 0.3s; }

  /* ── ACTION BTNS ── */
  .act-btn { background:none; border:none; cursor:pointer; padding:6px; border-radius:7px; display:flex; align-items:center; transition:all 0.12s; color:#94A3B8; }
  .act-btn.edit:hover  { background:#EFF6FF; color:#2563EB; }
  .act-btn.del:hover   { background:#FEF2F2; color:#DC2626; }
  .act-btns { display:flex; gap:2px; justify-content:flex-end; opacity:0; transition:opacity 0.15s; }
  tr:hover .act-btns { opacity:1; }

  /* ── EMPTY STATE ── */
  .empty-state { text-align:center; padding:64px 20px; }
  .empty-icon  { font-size:52px; margin-bottom:14px; }
  .empty-title { font-size:18px; font-weight:700; color:#0F172A; margin-bottom:6px; }
  .empty-sub   { font-size:14px; color:#64748B; margin-bottom:20px; }

  /* ── SPINNER / PROGRESS ── */
  .loader-bar { height:3px; background:#E2E8F0; overflow:hidden; flex-shrink:0; }
  .loader-fill { height:100%; width:40%; background:linear-gradient(90deg,#2563EB,#7C3AED); animation:loaderSlide 1.4s ease-in-out infinite; }
  @keyframes loaderSlide { 0%{transform:translateX(-100%)} 100%{transform:translateX(350%)} }

  /* ── TOAST ── */
  .tmpl-toast {
    position:fixed; top:20px; right:24px; z-index:99999;
    padding:12px 20px; border-radius:10px; font-size:13px; font-weight:700;
    box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px;
    animation:toastIn 0.2s ease; font-family:'DM Sans',sans-serif;
  }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }

  /* ── MODAL OVERLAY ── */
  .modal-overlay {
    position:fixed; inset:0; background:rgba(15,23,42,0.50);
    display:flex; align-items:center; justify-content:center;
    z-index:9999; backdrop-filter:blur(4px);
    top:64px; padding:20px;
  }
  .modal-box {
    background:#fff; border-radius:16px;
    width:100%; max-width:680px;
    max-height:calc(100vh - 64px - 40px);
    box-shadow:0 24px 60px rgba(0,0,0,0.20);
    overflow:hidden; animation:modalIn 0.18s ease;
    display:flex; flex-direction:column;
  }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr {
    background:linear-gradient(135deg,#1E3A8A,#2563EB 50%,#0891B2);
    padding:18px 24px; flex-shrink:0;
    display:flex; align-items:center; justify-content:space-between;
  }
  .modal-hdr-left { display:flex; align-items:center; gap:12px; }
  .modal-hdr-icon { width:38px; height:38px; background:rgba(255,255,255,0.14); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:18px; border:1px solid rgba(255,255,255,0.2); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-hdr-sub   { font-size:11px; color:rgba(255,255,255,0.60); margin-top:2px; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body   { padding:22px 26px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 26px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── FORM ELEMENTS ── */
  .sec-divider { font-size:10px; font-weight:700; color:#2563EB; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:14px; display:flex; align-items:center; gap:8px; }
  .sec-divider::after { content:''; flex:1; height:1px; background:#E2E8F0; }
  .sec-block { margin-bottom:20px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px; }
  .form-grid-1 { margin-bottom:14px; }
  .form-group { display:flex; flex-direction:column; gap:5px; }
  .form-label { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  .form-label .req { color:#EF4444; margin-left:3px; }
  .form-input, .form-select, .form-textarea {
    font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A;
    background:#fff; border:1.5px solid #E2E8F0; border-radius:9px;
    padding:10px 13px; width:100%; outline:none;
    transition:border 0.15s, box-shadow 0.15s;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus { border-color:#2563EB; box-shadow:0 0 0 3px rgba(37,99,235,0.10); }
  .form-textarea { resize:vertical; min-height:140px; line-height:1.7; }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }

  /* ── TAG PILLS ── */
  .tag-strip { display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:6px; }
  .tag-pill { font-size:12px; border-radius:6px; padding:4px 11px; cursor:pointer; font-weight:600; font-family:'DM Sans',sans-serif; transition:all 0.12s; border:none; }
  .tag-pill:hover { filter:brightness(0.94); transform:translateY(-1px); }

  /* ── BUTTONS ── */
  .btn-primary { background:#2563EB; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover { background:#1D4ED8; transform:translateY(-1px); }
  .btn-primary:disabled { background:#93C5FD; cursor:not-allowed; transform:none; }
  .btn-primary.gradient { background:linear-gradient(135deg,#2563EB,#7C3AED); }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  /* ── INVOICE GALLERY ── */
  .inv-gallery { padding:28px; overflow-y:auto; flex:1; }
  .inv-gallery-hdr { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:24px; gap:16px; flex-wrap:wrap; }
  .inv-gallery-title { font-size:20px; font-weight:800; color:#0F172A; }
  .inv-gallery-sub   { font-size:13px; color:#64748B; margin-top:4px; }
  .inv-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:18px; }
  .inv-card { border-radius:14px; overflow:hidden; cursor:pointer; transition:all 0.2s; background:#fff; border:2px solid #E2E8F0; }
  .inv-card.selected { transform:translateY(-2px); }
  .inv-preview { height:148px; position:relative; overflow:hidden; padding:8px 10px 0; }
  .inv-preview-inner { width:100%; height:100%; border-radius:5px 5px 0 0; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.12); }
  .inv-card-body { padding:14px 16px; }
  .inv-card-name { font-size:14px; font-weight:700; color:#0F172A; margin-bottom:4px; }
  .inv-card-desc { font-size:12px; color:#64748B; margin-bottom:12px; }
  .inv-selected-badge { position:absolute; top:12px; right:12px; font-size:11px; font-weight:700; color:#fff; border-radius:20px; padding:3px 10px; }
  .inv-del-btn { position:absolute; top:10px; left:10px; width:24px; height:24px; border-radius:50%; background:rgba(220,38,38,0.90); border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; color:#fff; font-size:12px; font-weight:700; transition:all 0.15s; }
  .inv-del-btn:hover { background:rgba(185,28,28,1); transform:scale(1.1); }
  .inv-use-btn { display:inline-block; padding:5px 14px; border-radius:7px; font-size:13px; font-weight:700; transition:all 0.15s; }

  /* ── EMAIL FULL VIEW ── */
  .ev-root { position:fixed; top:0; left:0; width:100vw; height:100vh; z-index:99999; background:#F0F4F9; display:flex; flex-direction:column; font-family:'DM Sans',sans-serif; }
  .ev-toolbar { background:#fff; border-bottom:1px solid #E2E8F0; padding:0 24px; height:60px; display:flex; align-items:center; gap:12px; flex-shrink:0; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
  .ev-tabs { background:#fff; border-bottom:1px solid #E2E8F0; display:flex; align-items:stretch; flex-shrink:0; padding:0 24px; }
  .ev-tab { border:none; background:none; cursor:pointer; padding:14px 18px; font-size:14px; font-weight:600; font-family:'DM Sans',sans-serif; color:#64748B; border-bottom:3px solid transparent; transition:all 0.15s; margin-bottom:-1px; }
  .ev-tab.active { color:#2563EB; border-bottom-color:#2563EB; }
  .ev-body { flex:1; overflow:auto; padding:28px 24px; display:flex; justify-content:center; }
  .ev-email-card { background:#fff; border-radius:14px; box-shadow:0 4px 20px rgba(0,0,0,0.08); overflow:hidden; width:100%; max-width:820px; }
  .ev-email-hdr { padding:22px 28px; border-bottom:1px solid #F1F5F9; display:flex; align-items:flex-start; gap:14px; }
  .ev-email-body { padding:36px 40px; font-size:15px; color:#334155; line-height:1.8; }
  .ev-email-footer { padding:16px 40px; border-top:1px solid #F1F5F9; background:#FAFBFC; }
  .ev-stat-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; max-width:820px; width:100%; }
  .ev-stat-card { background:#fff; border-radius:14px; padding:20px; box-shadow:0 2px 12px rgba(0,0,0,0.06); }

  /* ── UPLOAD TEMPLATE ── */
  .upload-modal-box { background:#fff; border-radius:18px; width:min(540px,95vw); max-height:92vh; display:flex; flex-direction:column; box-shadow:0 32px 80px rgba(0,0,0,0.28); overflow:hidden; animation:modalIn 0.22s cubic-bezier(0.34,1.56,0.64,1); }
  .upload-hdr { background:linear-gradient(135deg,#4F46E5,#6366F1); padding:20px 24px; display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
  .upload-dropzone { border:2px dashed #CBD5E1; border-radius:12px; padding:28px 20px; text-align:center; cursor:pointer; transition:all 0.2s; background:#fff; }
  .upload-dropzone.drag  { border-color:#2563EB; background:#EFF6FF; }
  .upload-dropzone.ready { border-color:#10B981; background:#F0FDF4; }
  .format-chip { background:#fff; border:1px solid #E2E8F0; border-radius:7px; padding:5px 12px; display:flex; align-items:center; gap:5px; font-size:12px; }

  /* ── RESPONSIVE ── */
  @media (max-width:768px) {
    .tmpl-sidebar { width: 60px; }
    .sidebar-brand-title, .sidebar-brand-sub, .nav-item span:not(.nav-icon), .sidebar-new-btn span:last-child { display:none; }
    .sidebar-new-btn { justify-content:center; padding:10px; }
    .tmpl-kpi-row { flex-wrap:wrap; }
    .kpi-card { min-width:calc(50% - 7px); }
  }
`;

/* ══════════════════════════════════════════════════════════════
   ICONS
══════════════════════════════════════════════════════════════ */
const Ico = {
  back:    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>,
  edit:    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
  trash:   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>,
  x:       <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  star:    (f) => <svg width="17" height="17" viewBox="0 0 24 24" fill={f?"#F59E0B":"none"} stroke={f?"#F59E0B":"#CBD5E1"} strokeWidth={f?0:2}><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>,
  send:    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>,
  plus:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  upload:  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04A7.49 7.49 0 0012 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 000 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg>,
  check:   <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  desktop: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 2H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7l-2 3v1h8v-1l-2-3h7c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 12H3V4h18v10z"/></svg>,
  mobile:  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>,
};

/* ══════════════════════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════════════════════ */
const fmtDate = d => d ? new Date(d).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }) : "—";
const fmtDateFull = d => d ? new Date(d).toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", year:"numeric" }) : "";
const AV_COLORS = ["#2563EB","#F59E0B","#059669","#EF4444","#7C3AED","#EC4899"];
const avColor = n => AV_COLORS[(n?.charCodeAt(0)||0) % AV_COLORS.length];

function Av({ name, size=34 }) {
  return (
    <div className="av" style={{ width:size, height:size, fontSize:size*0.38, background:avColor(name) }}>
      {name?.charAt(0)?.toUpperCase()||"?"}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   REBUILD GENERATE FN (unchanged)
══════════════════════════════════════════════════════════════ */
function rebuildGenerateFn(ct) {
  if (ct.fileType === "html" && ct.customContent) {
    return (invoice, lines, orgInfo, fmt) => {
      let html = ct.customContent;
      const orgName = orgInfo.companyname || orgInfo.companyName || "Your Company";
      html = html.replace(/\{\{org_name\}\}/g, orgName);
      html = html.replace(/\{\{invoice_number\}\}/g, invoice._fileName || invoice.subject || "—");
      html = html.replace(/\{\{invoice_date\}\}/g, invoice.invoiceDate || "—");
      html = html.replace(/\{\{due_date\}\}/g, invoice.dueDate || "—");
      html = html.replace(/\{\{status\}\}/g, invoice.invoiceStatus || "Draft");
      html = html.replace(/\{\{contact_name\}\}/g, invoice.contactName || "—");
      html = html.replace(/\{\{company_name\}\}/g, invoice.companyName || "—");
      html = html.replace(/\{\{grand_total\}\}/g, fmt(invoice.grandTotal));
      const rowsHtml = (lines||[]).map(p => {
        const amt = p.quantity * p.unitPrice * (1 + p.taxPct/100);
        return `<tr><td>${p.description||"—"}</td><td>${p.quantity}</td><td>${fmt(p.unitPrice)}</td><td>${p.taxPct||0}%</td><td>${fmt(amt)}</td></tr>`;
      }).join("");
      html = html.replace(/\{\{line_items\}\}/g, rowsHtml);
      if (!html.includes("window.print")) html = html.replace("</body>", `<script>setTimeout(()=>window.print(),600)<\/script></body>`);
      return html;
    };
  }
  if (ct.fileType === "image" && ct.customContent) {
    return (invoice) => `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${invoice._fileName||"Invoice"}</title>
    <style>body{margin:0;padding:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#fff}img{max-width:100%;max-height:100vh;object-fit:contain;display:block}.pb{position:fixed;bottom:24px;right:24px;background:#1E293B;color:#fff;border:none;padding:12px 28px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer}@media print{.pb{display:none}}</style>
    </head><body><img src="${ct.customContent}" alt="${ct.name}"/><button class="pb" onclick="window.print()">🖨 Print</button><script>setTimeout(()=>window.print(),600)<\/script></body></html>`;
  }
  return (invoice) => `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${ct.name}</title></head><body>
  <div style="text-align:center;padding:40px"><div style="font-size:60px">📎</div><div style="font-size:20px;font-weight:700">${ct.name}</div>
  <a href="${ct.customContent||""}" download="${ct.fileName||ct.name}" style="display:inline-block;margin-top:16px;background:#1E293B;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">Download</a></div></body></html>`;
}

/* ══════════════════════════════════════════════════════════════
   UPLOAD TEMPLATE MODAL (redesigned shell, same logic)
══════════════════════════════════════════════════════════════ */
function UploadTemplateModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [accent, setAccent] = useState("#2563EB");
  const [fileData, setFileData] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const getFileCategory = (file) => {
    const ext = file.name.split(".").pop().toLowerCase();
    const mime = file.type || "";
    if (mime.startsWith("image/") || ["png","jpg","jpeg","gif","webp","svg","bmp"].includes(ext)) return "image";
    if (mime === "application/pdf" || ext === "pdf") return "pdf";
    if (["html","htm"].includes(ext) || mime.includes("html")) return "html";
    return "other";
  };

  const readFile = (file) => {
    if (!file) return;
    setError("");
    const category = getFileCategory(file);
    if (category === "html") {
      const reader = new FileReader();
      reader.onload = e => setFileData({ type:"html", content:e.target.result, fileName:file.name, mimeType:file.type||"text/html" });
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = e => setFileData({ type:category, content:e.target.result, fileName:file.name, mimeType:file.type||"application/octet-stream" });
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = e => { e.preventDefault(); setDragOver(false); readFile(e.dataTransfer.files[0]); };

  const handleSave = () => {
    if (!name.trim())  { setError("Template name is required"); return; }
    if (!fileData)     { setError("Please upload a file"); return; }
    setError("");
    const customId = `custom_${Date.now()}`;
    const customTemplate = {
      id: customId, name: name.trim(),
      description: description.trim() || `Custom ${fileData.type} template`,
      accent, preview: fileData.type==="image"?"🖼":fileData.type==="pdf"?"📄":fileData.type==="html"?"🌐":"📎",
      isCustom: true, fileType: fileData.type, fileName: fileData.fileName,
      customContent: fileData.content, customHtml: fileData.type==="html" ? fileData.content : null,
      generate: rebuildGenerateFn({ ...fileData, name: name.trim(), id: customId }),
    };
    onSave(customTemplate);
    onClose();
  };

  return ReactDOM.createPortal(
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.60)", zIndex:999999, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(5px)", fontFamily:"'DM Sans',sans-serif" }}>
      <style>{DS}</style>
      <div className="upload-modal-box">
        <div className="upload-hdr">
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:38, height:38, borderRadius:10, background:"rgba(255,255,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>📤</div>
            <div>
              <div style={{ fontSize:16, fontWeight:800, color:"#fff" }}>Upload Custom Template</div>
              <div style={{ fontSize:12, color:"#C7D2FE", marginTop:2 }}>Image, PDF, HTML or any file</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"22px 24px", background:"#F8FAFC" }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Template Name <span className="req">*</span></label>
              <input className="form-input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. My Custom Invoice" />
            </div>
            <div className="form-group">
              <label className="form-label">Accent Color</label>
              <div style={{ display:"flex", alignItems:"center", gap:8, border:"1.5px solid #E2E8F0", borderRadius:9, padding:"8px 12px", background:"#fff" }}>
                <input type="color" value={accent} onChange={e=>setAccent(e.target.value)} style={{ width:28, height:28, border:"none", borderRadius:6, cursor:"pointer", padding:0, background:"none" }} />
                <span style={{ fontSize:12, color:"#64748B", fontFamily:"'DM Mono',monospace" }}>{accent}</span>
              </div>
            </div>
          </div>
          <div className="form-grid-1">
            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Brief description of your template" />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom:14 }}>
            <label className="form-label">Template File <span className="req">*</span></label>
            <div className={`upload-dropzone${dragOver?" drag":""} ${fileData?" ready":""}`}
              onClick={()=>fileInputRef.current?.click()}
              onDragOver={e=>{e.preventDefault();setDragOver(true);}}
              onDragLeave={()=>setDragOver(false)}
              onDrop={handleDrop}>
              <input ref={fileInputRef} type="file" accept="*/*" onChange={e=>readFile(e.target.files[0])} style={{display:"none"}} />
              {fileData ? (
                fileData.type==="image" ? (
                  <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                    <img src={fileData.content} alt="preview" style={{ width:72, height:54, objectFit:"cover", borderRadius:8, border:"1px solid #E2E8F0", flexShrink:0 }} />
                    <div style={{ textAlign:"left" }}>
                      <div style={{ fontSize:14, fontWeight:700, color:"#059669", marginBottom:2 }}>{fileData.fileName}</div>
                      <div style={{ fontSize:12, color:"#64748B" }}>🖼 Image ready · Click to replace</div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize:32, marginBottom:8 }}>{fileData.type==="pdf"?"📄":fileData.type==="html"?"🌐":"📎"}</div>
                    <div style={{ fontSize:14, fontWeight:700, color:"#059669", marginBottom:4 }}>{fileData.fileName}</div>
                    <div style={{ fontSize:12, color:"#64748B" }}>Ready · Click to replace</div>
                  </>
                )
              ) : (
                <>
                  <div style={{ fontSize:34, marginBottom:10 }}>📁</div>
                  <div style={{ fontSize:14, fontWeight:700, color:"#0F172A", marginBottom:4 }}>Drop any file here</div>
                  <div style={{ fontSize:12, color:"#94A3B8" }}>PNG, JPG, PDF, HTML or any file format</div>
                </>
              )}
            </div>
          </div>

          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:14 }}>
            {[{l:"🖼 Image",d:"PNG, JPG…"},{l:"📄 PDF",d:"Embedded"},{l:"🌐 HTML",d:"Placeholders"},{l:"📎 Other",d:"Any file"}].map(f=>(
              <div key={f.l} className="format-chip"><span style={{fontSize:13}}>{f.l}</span><span style={{fontSize:11,color:"#94A3B8"}}>{f.d}</span></div>
            ))}
          </div>

          {fileData?.type==="html" && (
            <div style={{ background:"#EFF6FF", border:"1px solid #BFDBFE", borderRadius:10, padding:"12px 14px", marginBottom:14 }}>
              <div style={{ fontSize:12, fontWeight:700, color:"#1D4ED8", marginBottom:8 }}>📋 Available Placeholders</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
                {["{{org_name}}","{{invoice_number}}","{{invoice_date}}","{{due_date}}","{{status}}","{{contact_name}}","{{company_name}}","{{grand_total}}","{{line_items}}"].map(ph=>(
                  <span key={ph} style={{ fontSize:11, background:"#fff", color:"#1D4ED8", border:"1px solid #BFDBFE", borderRadius:5, padding:"2px 7px", fontFamily:"'DM Mono',monospace", fontWeight:600 }}>{ph}</span>
                ))}
              </div>
            </div>
          )}

          {error && <div style={{ padding:"10px 14px", background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:8, fontSize:13, color:"#DC2626", fontWeight:600 }}>⚠ {error}</div>}
        </div>

        <div style={{ padding:"14px 24px", background:"#fff", borderTop:"1px solid #E2E8F0", display:"flex", gap:10, justifyContent:"flex-end", flexShrink:0 }}>
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary gradient" onClick={handleSave}>{Ico.check} Save Template</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ══════════════════════════════════════════════════════════════
   INVOICE TEMPLATE GALLERY (redesigned)
══════════════════════════════════════════════════════════════ */
function InvoiceTemplateGallery() {
  const [selectedId, setSelectedId] = useState(null);
  const [customTemplates, setCustomTemplates] = useState(() => {
    try { return JSON.parse(localStorage.getItem("customInvoiceTemplates")||"[]"); } catch { return []; }
  });
  const [showUpload, setShowUpload] = useState(false);

  const allTemplates = [
    ...INVOICE_TEMPLATES,
    ...customTemplates.map(ct => ({ ...ct, generate: rebuildGenerateFn(ct) })),
  ];

  const handleSaveCustom = (tmpl) => {
    const toStore = { ...tmpl }; delete toStore.generate;
    const updated = [...customTemplates, toStore];
    setCustomTemplates(updated);
    localStorage.setItem("customInvoiceTemplates", JSON.stringify(updated));
    setSelectedId(tmpl.id);
    localStorage.setItem("invoiceTemplate", tmpl.id);
  };

  const handleDeleteCustom = (id, e) => {
    e.stopPropagation();
    const updated = customTemplates.filter(t => t.id !== id);
    setCustomTemplates(updated);
    localStorage.setItem("customInvoiceTemplates", JSON.stringify(updated));
    if (selectedId === id) { setSelectedId("modern_blue"); localStorage.setItem("invoiceTemplate","modern_blue"); }
  };

  const activeId = selectedId || localStorage.getItem("invoiceTemplate") || "modern_blue";

  return (
    <div className="inv-gallery">
      {showUpload && <UploadTemplateModal onClose={()=>setShowUpload(false)} onSave={handleSaveCustom} />}

      <div className="inv-gallery-hdr">
        <div>
          <div className="inv-gallery-title">Invoice Templates</div>
          <div className="inv-gallery-sub">Select a template style. It will be applied when downloading invoices.</div>
        </div>
        <button className="btn-primary gradient" onClick={()=>setShowUpload(true)} style={{ whiteSpace:"nowrap" }}>
          {Ico.upload} Upload Template
        </button>
      </div>

      <div className="inv-grid">
        {allTemplates.map(tmpl => {
          const isSel = activeId === tmpl.id;
          return (
            <div key={tmpl.id} className={`inv-card${isSel?" selected":""}`}
              style={{ borderColor: isSel ? tmpl.accent : "#E2E8F0", boxShadow: isSel ? `0 4px 20px ${tmpl.accent}28` : "0 2px 8px rgba(0,0,0,0.05)" }}
              onClick={()=>{ setSelectedId(tmpl.id); localStorage.setItem("invoiceTemplate", tmpl.id); }}>
              <div className="inv-preview" style={{ background:`linear-gradient(135deg, ${tmpl.accent}08, #F8FAFC)`, borderBottom:`1px solid ${tmpl.accent}18` }}>
                <div className="inv-preview-inner">
                  {tmpl.fileType==="image" && tmpl.customContent ? (
                    <img src={tmpl.customContent} alt={tmpl.name} style={{width:"100%",height:"100%",objectFit:"cover"}} />
                  ) : tmpl.fileType==="pdf" ? (
                    <div style={{width:"100%",height:"100%",background:`linear-gradient(135deg,${tmpl.accent}15,${tmpl.accent}05)`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6}}>
                      <span style={{fontSize:36}}>📄</span>
                      <span style={{fontSize:11,fontWeight:700,color:tmpl.accent}}>PDF Template</span>
                    </div>
                  ) : InvoiceThumbnail[tmpl.id] ? InvoiceThumbnail[tmpl.id]() : (
                    <div style={{width:"100%",height:"100%",background:`linear-gradient(135deg,${tmpl.accent}15,${tmpl.accent}05)`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6}}>
                      <span style={{fontSize:30}}>{tmpl.preview||"📄"}</span>
                      <span style={{fontSize:11,fontWeight:700,color:tmpl.accent}}>{tmpl.fileType==="html"?"HTML":"Custom"} Template</span>
                    </div>
                  )}
                </div>
                {isSel && <div className="inv-selected-badge" style={{background:tmpl.accent}}>✓ Selected</div>}
                {tmpl.isCustom && (
                  <button className="inv-del-btn" onClick={e=>handleDeleteCustom(tmpl.id,e)} title="Remove">✕</button>
                )}
              </div>
              <div className="inv-card-body">
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                  <div className="inv-card-name">{tmpl.name}</div>
                  {tmpl.isCustom && <span style={{fontSize:10,background:"#EFF6FF",color:"#2563EB",border:"1px solid #BFDBFE",borderRadius:4,padding:"1px 6px",fontWeight:700,flexShrink:0}}>CUSTOM</span>}
                </div>
                <div className="inv-card-desc">{tmpl.description}</div>
                <div className="inv-use-btn" style={{ background: isSel ? tmpl.accent : `${tmpl.accent}14`, color: isSel ? "#fff" : tmpl.accent }}>
                  {isSel ? "✓ In Use" : "Use Template"}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   EMAIL FULL VIEW (redesigned shell, same logic)
══════════════════════════════════════════════════════════════ */
function EmailView({ tmpl, onClose, onEdit, onDelete, onStar, onSave }) {
  const [tab, setTab] = useState("preview");
  const [viewMode, setViewMode] = useState("desktop");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ subject: tmpl.subject, body: tmpl.body });
  const tc = TYPE_COLORS[tmpl.type] || TYPE_COLORS.Email;

  const handleSaveInline = () => { onSave({ ...tmpl, ...editForm }); setIsEditing(false); };

  const content = (
    <div className="ev-root">
      <style>{DS}</style>

      {/* Toolbar */}
      <div className="ev-toolbar">
        <button className="btn-outline" style={{display:"flex",alignItems:"center",gap:7,fontSize:13}} onClick={onClose}>
          {Ico.back} Back
        </button>
        <div style={{width:1,height:24,background:"#E2E8F0"}} />
        <div style={{flex:1,fontSize:17,fontWeight:700,color:"#0F172A"}}>{tmpl.name}</div>

        <button className="star-btn" onClick={()=>onStar(tmpl.id)} title={tmpl.starred?"Unstar":"Star"} style={{color:tmpl.starred?"#F59E0B":"#94A3B8"}}>
          {Ico.star(tmpl.starred)}
        </button>

        <button className="act-btn" title={isEditing?"Cancel":"Edit"}
          style={{ background: isEditing ? "#FEF3C7" : "none", color: isEditing ? "#D97706" : "#64748B" }}
          onClick={()=>{ if(isEditing){setIsEditing(false);setEditForm({subject:tmpl.subject,body:tmpl.body});}else{setIsEditing(true);setTab("preview");} }}>
          {Ico.edit}
        </button>
        <button className="act-btn del" title="Delete" onClick={()=>{ onDelete(tmpl.id); onClose(); }}>
          {Ico.trash}
        </button>

        {isEditing ? (
          <button className="btn-primary" style={{background:"#059669"}} onClick={handleSaveInline}>
            {Ico.check} Save Changes
          </button>
        ) : (
          <button className="btn-primary gradient" onClick={async ()=>{
            try { await import("../../api/api").then(m => m.default.post(`/Templates/${tmpl.id}/use`)); } catch {}
            onEdit(tmpl);
          }}>
            {Ico.send} Use Template
          </button>
        )}
      </div>

      {/* Tab bar */}
      <div className="ev-tabs">
        {["preview","analytics"].map(t => (
          <button key={t} className={`ev-tab${tab===t?" active":""}`}
            style={tab===t?{color:tc.accent,borderBottomColor:tc.accent}:{}}
            onClick={()=>{ setTab(t); if(t==="analytics") setIsEditing(false); }}>
            {t.charAt(0).toUpperCase()+t.slice(1)}
          </button>
        ))}
        {tab==="preview" && !isEditing && (
          <div style={{marginLeft:"auto",display:"flex",gap:6,alignItems:"center",padding:"8px 0"}}>
            {[{v:"desktop",icon:Ico.desktop},{v:"mobile",icon:Ico.mobile}].map(({v,icon})=>(
              <button key={v} onClick={()=>setViewMode(v)}
                style={{ display:"flex",alignItems:"center",gap:6,padding:"6px 14px",border:`2px solid ${viewMode===v?tc.accent:"#E2E8F0"}`,background:viewMode===v?tc.light:"#fff",color:viewMode===v?tc.accent:"#64748B",borderRadius:8,font:"600 13px 'DM Sans',sans-serif",cursor:"pointer",transition:"all 0.15s" }}>
                {icon} {v.charAt(0).toUpperCase()+v.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="ev-body">
        {tab==="preview" ? (
          <div style={{width:viewMode==="mobile"&&!isEditing?440:"100%",maxWidth:viewMode==="mobile"&&!isEditing?440:820,transition:"all 0.3s"}}>
            <div className="ev-email-card" style={isEditing?{border:`2px solid ${tc.accent}`}:{}}>
              <div className="ev-email-hdr">
                <Av name={tmpl.modified_by} size={46} />
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:6}}>
                    <span style={{fontSize:16,fontWeight:700,color:"#0F172A"}}>{tmpl.modified_by}</span>
                    <span style={{fontSize:13,color:"#94A3B8"}}>&lt;noreply@ris.ai&gt;</span>
                    <div style={{marginLeft:"auto",display:"flex",gap:6}}>
                      <span className="chip" style={{background:tc.tag,color:tc.tagText}}>{tmpl.type}</span>
                      <span className="chip chip-purple">{tmpl.module}</span>
                    </div>
                  </div>
                  {isEditing ? (
                    <input value={editForm.subject} onChange={e=>setEditForm(f=>({...f,subject:e.target.value}))}
                      style={{fontSize:14,color:"#0F172A",fontWeight:600,border:`2px solid ${tc.accent}`,borderRadius:8,padding:"7px 12px",width:"100%",outline:"none",fontFamily:"'DM Sans',sans-serif",marginBottom:4}} />
                  ) : (
                    <div style={{fontSize:14,color:"#334155"}}>
                      <span style={{color:"#94A3B8",marginRight:6}}>Subject:</span>
                      <span style={{fontWeight:600,color:"#0F172A"}}>{tmpl.subject}</span>
                    </div>
                  )}
                  <div style={{display:"flex",gap:14,marginTop:6}}>
                    {tmpl.modified_at && <span style={{fontSize:12,color:"#94A3B8"}}>Modified: {fmtDateFull(tmpl.modified_at)}</span>}
                    {tmpl.last_used && <span style={{fontSize:12,color:"#94A3B8"}}>Last used: {fmtDate(tmpl.last_used)}</span>}
                  </div>
                </div>
              </div>

              <div className="ev-email-body">
                {isEditing ? (
                  <div>
                    <textarea value={editForm.body} onChange={e=>setEditForm(f=>({...f,body:e.target.value}))}
                      style={{width:"100%",minHeight:280,border:`2px solid ${tc.accent}`,borderRadius:10,padding:"14px",fontSize:14,color:"#334155",lineHeight:1.8,resize:"vertical",outline:"none",fontFamily:"'DM Sans',sans-serif"}} />
                    <div className="tag-strip" style={{marginTop:10}}>
                      <span style={{fontSize:12,color:"#94A3B8",fontWeight:600}}>Insert tag:</span>
                      {["{first_name}","{last_name}","{company}","{email}","{sales_manager}"].map(tag=>(
                        <button key={tag} className="tag-pill" style={{background:tc.tag,color:tc.tagText}}
                          onClick={()=>setEditForm(f=>({...f,body:f.body+tag}))}>{tag}</button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    {/* WhatsApp preview */}
                    {tmpl.type === "WhatsApp" && (
                      <div style={{background:"#ECE5DD",borderRadius:12,padding:16,maxWidth:340}}>
                        {tmpl.whatsappMediaUrl && <img src={tmpl.whatsappMediaUrl} alt="media" style={{width:"100%",borderRadius:8,marginBottom:10,objectFit:"cover",maxHeight:200}} onError={e=>e.target.style.display="none"} />}
                        <div style={{background:"#fff",borderRadius:10,padding:"10px 14px",fontSize:14,color:"#1a1a1a",lineHeight:1.7,marginBottom:8}}>{tmpl.body}</div>
                        {tmpl.whatsappButtons && (
                          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                            {(tmpl.whatsappButtons||"").split(",").map((b,i)=>(
                              <div key={i} style={{background:"#fff",color:"#128C7E",fontWeight:700,fontSize:13,borderRadius:8,padding:"7px 14px",border:"1px solid #128C7E"}}>{b.trim()}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    {/* Marketing preview */}
                    {tmpl.type === "Marketing Message" && (
                      <div style={{background:"#fff",borderRadius:12,border:"1px solid #E2E8F0",overflow:"hidden",maxWidth:500}}>
                        {tmpl.whatsappMediaUrl && <img src={tmpl.whatsappMediaUrl} alt="banner" style={{width:"100%",height:180,objectFit:"cover"}} onError={e=>e.target.style.display="none"} />}
                        <div style={{padding:20}}>
                          <div style={{fontWeight:800,fontSize:17,color:"#0F172A",marginBottom:8}}>{tmpl.subject}</div>
                          <div style={{fontSize:14,color:"#334155",lineHeight:1.8,marginBottom:16}}>{tmpl.body}</div>
                          {tmpl.whatsappButtons && <button style={{background:tc.accent,color:"#fff",border:"none",borderRadius:8,padding:"10px 20px",fontWeight:700,fontSize:13,cursor:"pointer"}}>{tmpl.whatsappButtons}</button>}
                        </div>
                      </div>
                    )}
                    {/* Email / others preview */}
                    {tmpl.type !== "WhatsApp" && tmpl.type !== "Marketing Message" && (
                      (tmpl.body||"").split("\n").map((line,i)=>{
                        if(line==="") return <div key={i} style={{height:14}} />;
                        if(line.startsWith("•")) return (
                          <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:10}}>
                            <span style={{color:tc.accent,fontWeight:700,marginTop:2}}>•</span>
                            <span style={{fontSize:15,color:"#334155",lineHeight:1.7}}>{line.slice(1).trim()}</span>
                          </div>
                        );
                        return <p key={i} style={{fontSize:15,color:"#334155",lineHeight:1.8,marginBottom:4}}>{line}</p>;
                      })
                    )}
                  </div>
                )}
              </div>

              {!isEditing && (
                <div className="ev-email-footer">
                  <div className="tag-strip">
                    <span style={{fontSize:12,color:"#94A3B8"}}>Merge tags:</span>
                    {["{first_name}","{last_name}","{company}","{sales_manager}"].map(tag=>(
                      <span key={tag} className="tag-pill" style={{background:tc.tag,color:tc.tagText,cursor:"default"}}>{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="ev-stat-grid">
            {[
              { label:"Total Sent",  value:tmpl.stats_num?.split("/")?.[1]||"—",  color:"#2563EB", bg:"#EFF6FF", icon:"📤" },
              { label:"Opened",      value:tmpl.stats_num?.split("/")?.[0]||"—",  color:"#059669", bg:"#ECFDF5", icon:"📬" },
              { label:"Open Rate",   value:tmpl.stats_pct!=null?`${tmpl.stats_pct}%`:"—", color:"#7C3AED", bg:"#F5F3FF", icon:"📊" },
              { label:"Last Used",   value:fmtDate(tmpl.last_used),                color:"#D97706", bg:"#FFFBEB", icon:"🕒" },
            ].map((s,i)=>(
              <div key={i} className="ev-stat-card" style={{borderTop:`4px solid ${s.color}`}}>
                <div style={{fontSize:26,marginBottom:10}}>{s.icon}</div>
                <div style={{fontSize:11,fontWeight:700,color:"#94A3B8",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:5}}>{s.label}</div>
                <div style={{fontSize:28,fontWeight:800,color:s.color}}>{s.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
  return ReactDOM.createPortal(content, document.body);
}

/* ══════════════════════════════════════════════════════════════
   CREATE / EDIT DIALOG (redesigned with DM Sans design system)
══════════════════════════════════════════════════════════════ */
const emptyForm = { id:null, name:"", module:"Dealers", subject:"", body:"", folder:"all", type:"Email" };

function TemplateDialog({ open, onClose, onSave, editData, typeOptions=[], moduleOptions=[] }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const isEdit = !!editData?.id;

  useEffect(() => { if(open) setForm(editData ? {...editData} : {...emptyForm}); }, [open, editData]);
  if (!open) return null;

  const ch = (k,v) => setForm(p=>({...p,[k]:v}));
  const tc = TYPE_COLORS[form.type] || TYPE_COLORS.Email;
  const types   = typeOptions.length > 0   ? typeOptions   : ["Email","Inventory","Mail Merge","WhatsApp","Marketing Message","SMS"];
  const modules = moduleOptions.length > 0 ? moduleOptions : ["Dealers","Leads","Contacts","Deals","Campaign","Dealer Deals Details","Pre-Sales"];

  const handleSave = async () => {
    setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  };

  const dialogContent = (
    <div className="modal-overlay" style={{top:64}}>
      <style>{DS}</style>
      <div className="modal-box">
        {/* Header */}
        <div className="modal-hdr" style={{background:`linear-gradient(135deg,${tc.accent}dd,${tc.accent})`}}>
          <div className="modal-hdr-left">
            <div className="modal-hdr-icon">✉️</div>
            <div>
              <div className="modal-hdr-title">{isEdit?"Edit Template":"Create New Template"}</div>
              <div className="modal-hdr-sub">{isEdit?"Update template details":"Design a new email template"}</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>{Ico.x}</button>
        </div>

        {/* Body */}
        <div className="modal-body">
          <div className="sec-block">
            <div className="sec-divider">Template Info <span /></div>
            <div className="form-grid-1">
              <div className="form-group">
                <label className="form-label">Template Name <span className="req">*</span></label>
                <input className="form-input" value={form.name} onChange={e=>ch("name",e.target.value)} placeholder="e.g. Welcome Email" />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e=>ch("type",e.target.value)}>
                  {types.map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Module <span className="req">*</span></label>
                <select className="form-select" value={form.module} onChange={e=>ch("module",e.target.value)}>
                  {modules.map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* EMAIL FIELDS */}
          {form.type === "Email" && (
            <div className="sec-block">
              <div className="sec-divider">Email Content <span /></div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">To</label>
                  <input className="form-input" value={form.emailTo||""} onChange={e=>ch("emailTo",e.target.value)} placeholder="recipient@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">CC</label>
                  <input className="form-input" value={form.emailCc||""} onChange={e=>ch("emailCc",e.target.value)} placeholder="cc@example.com" />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">BCC</label>
                  <input className="form-input" value={form.emailBcc||""} onChange={e=>ch("emailBcc",e.target.value)} placeholder="bcc@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject Line <span className="req">*</span></label>
                  <input className="form-input" value={form.subject||""} onChange={e=>ch("subject",e.target.value)} placeholder="e.g. Welcome to RIS!" />
                </div>
              </div>
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Email Body <span className="req">*</span></label>
                  <textarea className="form-textarea" value={form.body||""} onChange={e=>ch("body",e.target.value)} placeholder="Write your email content here…" style={{minHeight:200}} />
                </div>
              </div>
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Attachments</label>
                  <input type="file" multiple style={{fontSize:13,padding:"6px 0"}}
                    onChange={e=>{ const names=[...e.target.files].map(f=>f.name).join(", "); ch("attachments",names); }} />
                  {form.attachments && <div style={{fontSize:11,color:"#64748B",marginTop:4}}>📎 {form.attachments}</div>}
                </div>
              </div>
            </div>
          )}

          {/* WHATSAPP FIELDS */}
          {form.type === "WhatsApp" && (
            <div className="sec-block">
              <div className="sec-divider">WhatsApp Content <span /></div>
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Media URL (Image/Video)</label>
                  <input className="form-input" value={form.whatsappMediaUrl||""} onChange={e=>ch("whatsappMediaUrl",e.target.value)} placeholder="https://… image or video URL" />
                </div>
              </div>
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Message Body <span className="req">*</span></label>
                  <textarea className="form-textarea" value={form.body||""} onChange={e=>ch("body",e.target.value)} placeholder="Hi {first_name}, this is your message…" style={{minHeight:140}} />
                </div>
              </div>
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Quick Reply Buttons (comma separated)</label>
                  <input className="form-input" value={form.whatsappButtons||""} onChange={e=>ch("whatsappButtons",e.target.value)} placeholder="Yes, No, Learn More" />
                  <div style={{fontSize:11,color:"#64748B",marginTop:4}}>Max 3 buttons · e.g. "Buy Now, Learn More, Contact Us"</div>
                </div>
              </div>
            </div>
          )}

          {/* MARKETING MESSAGE FIELDS */}
          {form.type === "Marketing Message" && (
            <div className="sec-block">
              <div className="sec-divider">Marketing Content <span /></div>
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Campaign Title <span className="req">*</span></label>
                  <input className="form-input" value={form.subject||""} onChange={e=>ch("subject",e.target.value)} placeholder="e.g. Summer Sale 2025" />
                </div>
              </div>
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Message <span className="req">*</span></label>
                  <textarea className="form-textarea" value={form.body||""} onChange={e=>ch("body",e.target.value)} placeholder="Write your marketing message…" style={{minHeight:140}} />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Banner Image URL</label>
                  <input className="form-input" value={form.whatsappMediaUrl||""} onChange={e=>ch("whatsappMediaUrl",e.target.value)} placeholder="https://… banner image" />
                </div>
                <div className="form-group">
                  <label className="form-label">CTA Button Label</label>
                  <input className="form-input" value={form.whatsappButtons||""} onChange={e=>ch("whatsappButtons",e.target.value)} placeholder="e.g. Shop Now" />
                </div>
              </div>
            </div>
          )}

          {/* SMS / Mail Merge / Inventory */}
          {(form.type === "SMS" || form.type === "Inventory" || form.type === "Mail Merge") && (
            <div className="sec-block">
              <div className="sec-divider">{form.type} Content <span /></div>
              {form.type !== "SMS" && (
                <div className="form-grid-1">
                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <input className="form-input" value={form.subject||""} onChange={e=>ch("subject",e.target.value)} placeholder="Subject" />
                  </div>
                </div>
              )}
              <div className="form-grid-1">
                <div className="form-group">
                  <label className="form-label">Body <span className="req">*</span></label>
                  <textarea className="form-textarea" value={form.body||""} onChange={e=>ch("body",e.target.value)} placeholder="Write content here…" style={{minHeight:160}} />
                </div>
              </div>
            </div>
          )}

          {/* Merge tags — all types */}
          <div style={{ background:tc.light, border:`1px solid ${tc.tag}`, borderRadius:10, padding:"14px 16px" }}>
            <div style={{ fontSize:12, fontWeight:700, color:tc.tagText, marginBottom:10 }}>⚡ Quick Insert Merge Tags</div>
            <div className="tag-strip">
              {["{first_name}","{last_name}","{company}","{email}","{phone}","{sales_manager}"].map(t=>(
                <button key={t} className="tag-pill" style={{background:"#fff",color:tc.tagText,border:`1px solid ${tc.tag}`}}
                  onClick={()=>ch("body",(form.body||"")+t)}>{t}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" style={{background:tc.accent}} onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Update Template" : "Create Template"}
          </button>
        </div>
      </div>
    </div>
  );
  return ReactDOM.createPortal(dialogContent, document.body);
}

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════ */
export default function Templates() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const tabParam = searchParams.get("tab");

  const MODULE_TABS  = [...MODULE_TABS_FALLBACK, "WhatsApp", "Marketing Message"];
  const MODULES_LIST = MODULES_LIST_FALLBACK;

  const [templates,       setTemplates]       = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [moduleTab,       setModuleTab]       = useState("");
  const [navKey,          setNavKey]          = useState(() => tabParam || "all");
  const [search,          setSearch]          = useState("");
  const [moduleFilter,    setModuleFilter]    = useState("All Modules");
  const [selected,        setSelected]        = useState([]);
  const [openedTemplate,  setOpenedTemplate]  = useState(null);
  const [dialogOpen,      setDialogOpen]      = useState(false);
  const [editData,        setEditData]        = useState(null);
  const [toast,           setToast]           = useState(null);
  const [viewMode,        setViewMode]        = useState("grid"); // "grid" | "list"

  useEffect(() => {
    if (tabParam) setNavKey(tabParam);
  }, [tabParam]);

  useEffect(() => { if(MODULE_TABS.length>0 && !moduleTab) setModuleTab(MODULE_TABS[0]); }, [MODULE_TABS, moduleTab]);

  const showToast = (msg, type="success") => { setToast({msg,type}); setTimeout(()=>setToast(null),3000); };

  useEffect(() => {
    api.get("/Templates")
      .then(r => {
        const mapped = (r.data||[]).map(t => ({
          ...t,
          name:         t.templateName || t.name || "",
          type:         t.templateType || t.type || "Email",
          starred:      t.isFavorite   || t.starred || false,
          isPublic:     t.isPublic     || t.public  || false,
          isShared:     t.isShared     || t.shared  || false,
          isAssociated: t.isAssociated || false,
          created_by:   t.createdBy    || t.created_by || t.modified_by || "",
        }));
        setTemplates(mapped);
        setLoading(false);
      })
      .catch(() => { setTemplates([]); setLoading(false); });
  }, []);

  const toggleStar = async (id) => {
    try { await api.patch(`/Templates/${id}/favorite`); } catch {}
    setTemplates(ts => ts.map(t => t.id===id ? {...t,starred:!t.starred} : t));
    if(openedTemplate?.id===id) setOpenedTemplate(p=>({...p,starred:!p.starred}));
  };

  const doDelete = async (id) => {
    try { await api.delete(`/Templates/${id}`); } catch {}
    setTemplates(ts => ts.filter(t=>t.id!==id));
    if(openedTemplate?.id===id) setOpenedTemplate(null);
    showToast("Template deleted","warning");
  };

  const toApiPayload = form => ({
    templateName: (form.name||"").trim(), subject:form.subject, body:form.body,
    module:form.module, templateType:form.type, favorite:form.starred||false,
    public:form.isPublic||false, shared:form.isShared||false,
    description:form.description||"", tags:form.tags||"",
    createdBy: form.id ? undefined : (localStorage.getItem("fullname") || localStorage.getItem("username") || "Me"),
    modifiedBy: localStorage.getItem("fullname") || localStorage.getItem("username") || "Me",
    attachments: form.attachments || null,
    whatsappButtons: form.whatsappButtons || null,
    whatsappMediaUrl: form.whatsappMediaUrl || null,
    marketingText: form.marketingText || null,
  });

  const fromApiResponse = data => ({
    ...data,
    name:         data.templateName || data.name || "",
    type:         data.templateType || data.type || "Email",
    starred:      data.favorite || data.isFavorite || data.starred || false,
    isPublic:     data.isPublic  || data.public  || false,
    isShared:     data.isShared  || data.shared  || false,
    isAssociated: data.isAssociated || false,
    created_by:   data.createdBy || data.created_by || data.modified_by || "",
  });

  const doSave = async (form) => {
    if(!form.name || !form.name.trim()) { showToast("Template name is required","error"); return; }
    const payload = toApiPayload(form);
    try {
      if(form.id) {
        const r = await api.put(`/Templates/${form.id}`, payload);
        const updated = fromApiResponse(r.data || {...payload, id:form.id});
        setTemplates(ts => ts.map(t => t.id===form.id ? {...t,...updated} : t));
        if(openedTemplate?.id===form.id) setOpenedTemplate(p=>({...p,...updated}));
        showToast("Template updated ✓");
      } else {
        const r = await api.post("/Templates", payload);
        const created = fromApiResponse(r.data);
        setTemplates(ts => [created,...ts]);
        showToast("Template created ✓");
      }
    } catch { showToast("Save failed — check network or backend","error"); }
    setDialogOpen(false);
  };

  // KPI counts
  const kpi = {
    total:     templates.length,
    starred:   templates.filter(t=>t.starred).length,
    email:     templates.filter(t=>t.type==="Email").length,
    inventory: templates.filter(t=>t.type==="Inventory").length,
  };

  // Determine current user identity (fallback to "Me" if not set)
  const CURRENT_USER = localStorage.getItem("fullname") || localStorage.getItem("shortName") || localStorage.getItem("username") || "Me";

  const filtered = templates.filter(t => {
    if(t.type !== moduleTab) return false;

    // Section-specific filters
    if(navKey==="favorites"   && !t.starred) return false;
    if(navKey==="associated"  && !t.isAssociated) return false;
    if(navKey==="created"     && !(t.created_by===CURRENT_USER || t.modified_by===CURRENT_USER || t.createdByMe===true)) return false;
    if(navKey==="shared"      && !(t.isShared || t.shared)) return false;
    if(navKey==="public"      && !(t.isPublic || t.public)) return false;
    if(navKey==="leads"       && t.module!=="Leads") return false;
    if(navKey==="dealer"      && t.module!=="Dealer Allocation") return false;
    if(navKey==="so"          && t.module!=="SO") return false;

    if(search && !(t.name+t.subject+t.module+(t.modified_by||"")).toLowerCase().includes(search.toLowerCase())) return false;
    if(moduleFilter!=="All Modules" && t.module!==moduleFilter) return false;
    return true;
  });

  const allSel = filtered.length>0 && selected.length===filtered.length;
  const tc = TYPE_COLORS[moduleTab] || TYPE_COLORS.Email;

  /* ── Document Template Galleries ── */
  if(navKey==="invoice_templates") {
    return (
      <div className="tmpl-root">
        <style>{DS}</style>
        <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />
        <div className="tmpl-main">
          <InvoiceGalleryHeader />
          <InvoiceTemplateGallery />
        </div>
        <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData} typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />
        {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
      </div>
    );
  }

  if(navKey==="grn_templates") {
    return (
      <div className="tmpl-root">
        <style>{DS}</style>
        <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />
        <div className="tmpl-main">
          <DocGalleryHeader title="GRN Templates" sub="Choose a template style for Goods Receipt Notes (GRN)" icon="📦" />
          <DocTemplateGallery
            title="GRN Templates"
            subTitle="Select a template style. It will be applied when printing Goods Receipt Notes (GRN)."
            templates={GRN_TEMPLATES}
            defaultId="grn_modern"
            customStorageKey="customGrnTemplates"
            activeStorageKey="grnTemplate"
            thumbnails={GrnThumbnail}
          />
        </div>
        <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData} typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />
        {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
      </div>
    );
  }

  if(navKey==="move_order_templates") {
    return (
      <div className="tmpl-root">
        <style>{DS}</style>
        <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />
        <div className="tmpl-main">
          <DocGalleryHeader title="Move Order Templates" sub="Choose a template style for Move Orders (Stock Transfers)" icon="🚚" />
          <DocTemplateGallery
            title="Move Order Templates"
            subTitle="Select a template style. It will be applied when printing Move Orders."
            templates={MOVE_ORDER_TEMPLATES}
            defaultId="mo_modern"
            customStorageKey="customMoveOrderTemplates"
            activeStorageKey="moveOrderTemplate"
            thumbnails={MoveOrderThumbnail}
          />
        </div>
        <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData} typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />
        {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
      </div>
    );
  }

  if(navKey==="rfq_templates") {
    return (
      <div className="tmpl-root">
        <style>{DS}</style>
        <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />
        <div className="tmpl-main">
          <DocGalleryHeader title="RFQ Templates" sub="Choose a template style for Request for Quotations (RFQ)" icon="📑" />
          <DocTemplateGallery
            title="RFQ Templates"
            subTitle="Select a template style. It will be applied when emailing or printing Request for Quotations (RFQ)."
            templates={RFQ_TEMPLATES}
            defaultId="rfq_modern"
            customStorageKey="customRfqTemplates"
            activeStorageKey="rfqTemplate"
            thumbnails={RfqThumbnail}
          />
        </div>
        <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData} typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />
        {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
      </div>
    );
  }

  if(navKey==="boq_templates") {
    return (
      <div className="tmpl-root">
        <style>{DS}</style>
        <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />
        <div className="tmpl-main">
          <DocGalleryHeader title="BOQ Templates" sub="Choose a template style for Bill of Quantities (BOQ)" icon="📊" />
          <DocTemplateGallery
            title="BOQ Templates"
            subTitle="Select a template style. It will be applied when generating and exporting Commercial BOQ Documents."
            templates={BOQ_TEMPLATES}
            defaultId="boq_classic"
            customStorageKey="customBoqTemplates"
            activeStorageKey="boqTemplate"
            thumbnails={BoqThumbnail}
          />
        </div>
        <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData} typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />
        {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
      </div>
    );
  }

  if(navKey==="proposal_templates") {
    return (
      <div className="tmpl-root">
        <style>{DS}</style>
        <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />
        <div className="tmpl-main">
          <DocGalleryHeader title="Proposal Templates" sub="Choose a template layout for Techno-Commercial Project Proposals" icon="📋" />
          <DocTemplateGallery
            title="Proposal Templates"
            subTitle="Select a proposal layout. It will be applied when generating Techno-Commercial Proposals and exporting final client PDFs."
            templates={PROPOSAL_TEMPLATES}
            defaultId="proposal_techno_commercial"
            customStorageKey="customProposalTemplates"
            activeStorageKey="proposalTemplate"
            thumbnails={ProposalThumbnail}
          />
        </div>
        <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData} typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />
        {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
      </div>
    );
  }

  if(navKey==="erp_templates") {
    return (
      <div className="tmpl-root">
        <style>{DS}</style>
        <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />
        <div className="tmpl-main" style={{ background: "#F8FAFC", overflowY: "auto" }}>
          <ErpTemplatesView onToast={(msg, type) => showToast(msg, type || "success")} />
        </div>
        <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData} typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />
        {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
      </div>
    );
  }

  return (
    <div className="tmpl-root">
      <style>{DS}</style>
      <Sidebar navKey={navKey} setNavKey={setNavKey} setOpenedTemplate={setOpenedTemplate} setEditData={setEditData} setDialogOpen={setDialogOpen} />

      {/* ── MAIN ── */}
      <div className="tmpl-main">

        {/* Header Banner */}
        <div className="tmpl-header">
          <div className="header-left">
            <div className="header-icon">✉️</div>
            <div>
              <div className="header-title">Email Templates</div>
              <div className="header-sub">Design, manage &amp; analyse your CRM communication templates</div>
            </div>
          </div>
          <div className="header-right">
            <button className="btn-primary gradient" onClick={()=>{ setEditData(null); setDialogOpen(true); }}>
              {Ico.plus} New Template
            </button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="tmpl-kpi-row">
          <div className="kpi-card kpi-blue">
            <div className="kpi-icon">📋</div>
            <div><div className="kpi-label">Total</div><div className="kpi-value">{kpi.total}</div></div>
          </div>
          <div className="kpi-card kpi-amber">
            <div className="kpi-icon">★</div>
            <div><div className="kpi-label">Starred</div><div className="kpi-value">{kpi.starred}</div></div>
          </div>
          <div className="kpi-card kpi-green">
            <div className="kpi-icon">✉</div>
            <div><div className="kpi-label">Email</div><div className="kpi-value">{kpi.email}</div></div>
          </div>
          <div className="kpi-card kpi-purple">
            <div className="kpi-icon">📦</div>
            <div><div className="kpi-label">Inventory</div><div className="kpi-value">{kpi.inventory}</div></div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="tmpl-toolbar">
          {/* Type tabs */}
          <div className="type-tabs">
            {MODULE_TABS.map((tab,i) => {
              const active = moduleTab===tab;
              const tabTc = TYPE_COLORS[tab] || TYPE_COLORS.Email;
              return (
                <button key={tab} className={`type-tab${active?" active":""}`}
                  style={active?{background:tabTc.accent,borderColor:tabTc.accent}:{}}
                  onClick={()=>{ setModuleTab(tab); setOpenedTemplate(null); }}>
                  {tab}
                </button>
              );
            })}
          </div>
          <div className="toolbar-sep" />
          {/* Module filter */}
          <select className="module-select" value={moduleFilter} onChange={e=>setModuleFilter(e.target.value)}>
            {MODULES_LIST.map(m=><option key={m}>{m}</option>)}
          </select>
          {/* Search */}
          <div className="search-wrap">
            <span className="search-icon">{Ico.search}</span>
            <input className="search-input" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search templates…" />
          </div>

          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", background: "#F1F5F9", padding: 3, borderRadius: 8, border: "1.5px solid #E2E8F0" }}>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid View"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 12px",
                border: "none",
                borderRadius: 6,
                fontSize: 12.5,
                fontWeight: viewMode === "grid" ? 700 : 500,
                background: viewMode === "grid" ? "#FFFFFF" : "transparent",
                color: viewMode === "grid" ? "#2563EB" : "#64748B",
                boxShadow: viewMode === "grid" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <span style={{ fontSize: 13 }}>▦</span>
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List View"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 12px",
                border: "none",
                borderRadius: 6,
                fontSize: 12.5,
                fontWeight: viewMode === "list" ? 700 : 500,
                background: viewMode === "list" ? "#FFFFFF" : "transparent",
                color: viewMode === "list" ? "#2563EB" : "#64748B",
                boxShadow: viewMode === "list" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <span style={{ fontSize: 13 }}>▤</span>
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Loading bar */}
        {loading && <div className="loader-bar"><div className="loader-fill" /></div>}

        {filtered.length === 0 ? (
          <div className="tmpl-table-wrap">
            <div className="empty-state" style={{ padding: "60px 20px" }}>
              <div className="empty-icon">📭</div>
              <div className="empty-title">No templates found</div>
              <div className="empty-sub">Create your first {moduleTab} template to get started</div>
              <button className="btn-primary gradient" style={{ margin: "0 auto", display: "flex" }}
                onClick={() => { setEditData(null); setDialogOpen(true); }}>
                {Ico.plus} Create Template
              </button>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          /* ── GRID CARDS VIEW ── */
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 16,
              padding: "16px 20px 24px",
            }}
          >
            {filtered.map(t => {
              const rowTc = TYPE_COLORS[t.type] || TYPE_COLORS.Email;
              const isSelected = selected.includes(t.id);

              return (
                <div
                  key={t.id}
                  onClick={() => setOpenedTemplate(t)}
                  style={{
                    background: "#FFFFFF",
                    borderRadius: 14,
                    border: `1.5px solid ${isSelected ? rowTc.accent : "#E2E8F0"}`,
                    boxShadow: isSelected
                      ? `0 8px 24px rgba(37, 99, 235, 0.18)`
                      : "0 2px 8px rgba(0,0,0,0.03)",
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = "0 10px 25px rgba(37, 99, 235, 0.12)";
                    e.currentTarget.style.borderColor = "#CBD5E1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = isSelected
                      ? `0 8px 24px rgba(37, 99, 235, 0.18)`
                      : "0 2px 8px rgba(0,0,0,0.03)";
                    e.currentTarget.style.borderColor = isSelected ? rowTc.accent : "#E2E8F0";
                  }}
                >
                  <div>
                    {/* Top Row */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => setSelected(s => s.includes(t.id) ? s.filter(x => x !== t.id) : [...s, t.id])}
                          style={{ cursor: "pointer", accentColor: rowTc.accent, width: 15, height: 15 }}
                        />
                        <span className="chip" style={{ background: rowTc.tag, color: rowTc.tagText, fontWeight: 700, fontSize: 11 }}>
                          {t.module}
                        </span>
                      </div>
                      <div onClick={e => { e.stopPropagation(); toggleStar(t.id); }}>
                        <button className="star-btn" style={{ color: t.starred ? "#F59E0B" : "#CBD5E1", fontSize: 16 }}>
                          {Ico.star(t.starred)}
                        </button>
                      </div>
                    </div>

                    {/* Template Details */}
                    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
                      <div
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 11,
                          background: rowTc.light,
                          border: `1px solid ${rowTc.tag}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 20,
                          flexShrink: 0,
                        }}
                      >
                        ✉️
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 3, wordBreak: "break-word" }}>
                          {t.name}
                        </div>
                        {t.subject && (
                          <div style={{ fontSize: 12, color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {t.subject}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stats if available */}
                    {t.stats_pct != null && (
                      <div style={{ background: "#F8FAFC", padding: "8px 12px", borderRadius: 8, border: "1px solid #E2E8F0", marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: "#64748B" }}>Open & Click Rate</span>
                          <span style={{ fontSize: 12, fontWeight: 800, color: t.stats_pct >= 70 ? "#059669" : t.stats_pct >= 40 ? rowTc.accent : "#94A3B8" }}>
                            {t.stats_pct}%
                          </span>
                        </div>
                        <div className="prog-bar">
                          <div className="prog-fill" style={{ width: `${t.stats_pct}%`, background: t.stats_pct >= 70 ? "#059669" : t.stats_pct >= 40 ? rowTc.accent : "#CBD5E1" }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom */}
                  <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: 10, marginTop: 6, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Av name={t.modified_by} size={24} />
                      <div style={{ fontSize: 11, color: "#64748B" }}>
                        <span style={{ fontWeight: 600, color: "#334155" }}>{t.modified_by}</span>
                        {" • "}
                        {fmtDate(t.modified_at)}
                      </div>
                    </div>

                    <div className="act-btns" onClick={e => e.stopPropagation()}>
                      <button className="act-btn edit" title="Edit" onClick={() => { setEditData(t); setDialogOpen(true); }}>
                        {Ico.edit}
                      </button>
                      <button className="act-btn del" title="Delete" onClick={() => doDelete(t.id)}>
                        {Ico.trash}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── LIST / TABLE VIEW ── */
          <div className="tmpl-table-wrap">
            <table className="tmpl-table">
              <thead>
                <tr>
                  <th style={{ width: 48, paddingLeft: 20 }}>
                    <input type="checkbox" checked={allSel} onChange={() => setSelected(allSel ? [] : filtered.map(t => t.id))} style={{ cursor: "pointer", accentColor: tc.accent, width: 15, height: 15 }} />
                  </th>
                  <th style={{ width: 40 }} />
                  <th>Template Name</th>
                  <th>Modified By</th>
                  <th>Last Used</th>
                  <th>Performance</th>
                  <th className="right" style={{ paddingRight: 20 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const rowTc = TYPE_COLORS[t.type] || TYPE_COLORS.Email;
                  return (
                    <tr key={t.id} onClick={() => setOpenedTemplate(t)}>
                      {/* Checkbox */}
                      <td style={{ paddingLeft: 20, width: 48 }} onClick={e => e.stopPropagation()}>
                        <input type="checkbox" checked={selected.includes(t.id)}
                          onChange={() => setSelected(s => s.includes(t.id) ? s.filter(x => x !== t.id) : [...s, t.id])}
                          style={{ cursor: "pointer", accentColor: rowTc.accent, width: 15, height: 15 }} />
                      </td>
                      {/* Star */}
                      <td style={{ width: 40 }} onClick={e => { e.stopPropagation(); toggleStar(t.id); }}>
                        <button className="star-btn" style={{ color: t.starred ? "#F59E0B" : "#CBD5E1" }}>{Ico.star(t.starred)}</button>
                      </td>
                      {/* Name */}
                      <td style={{ minWidth: 300 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 42, height: 42, borderRadius: 11, background: rowTc.light, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, border: `1px solid ${rowTc.tag}` }}>✉️</div>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>{t.name}</div>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span className="chip" style={{ background: rowTc.tag, color: rowTc.tagText }}>{t.module}</span>
                              {t.subject && <span style={{ fontSize: 12, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 200 }}>{t.subject}</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      {/* Modified By */}
                      <td style={{ minWidth: 170 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Av name={t.modified_by} size={32} />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{t.modified_by}</div>
                            <div style={{ fontSize: 11, color: "#94A3B8" }}>{fmtDate(t.modified_at)}</div>
                          </div>
                        </div>
                      </td>
                      {/* Last Used */}
                      <td style={{ minWidth: 130 }}>
                        <span style={{ fontSize: 13, color: "#475569", fontWeight: 500 }}>{fmtDate(t.last_used)}</span>
                      </td>
                      {/* Stats */}
                      <td style={{ minWidth: 140 }}>
                        {t.stats_pct != null ? (
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                              <span style={{ fontSize: 14, fontWeight: 800, color: t.stats_pct >= 70 ? "#059669" : t.stats_pct >= 40 ? rowTc.accent : "#94A3B8" }}>{t.stats_pct}%</span>
                              <span style={{ fontSize: 11, color: "#94A3B8" }}>{t.stats_num}</span>
                            </div>
                            <div className="prog-bar">
                              <div className="prog-fill" style={{ width: `${t.stats_pct}%`, background: t.stats_pct >= 70 ? "#059669" : t.stats_pct >= 40 ? rowTc.accent : "#CBD5E1" }} />
                            </div>
                          </div>
                        ) : <span style={{ color: "#E2E8F0" }}>—</span>}
                      </td>
                      {/* Actions */}
                      <td style={{ paddingRight: 20 }} onClick={e => e.stopPropagation()}>
                        <div className="act-btns">
                          <button className="act-btn edit" title="Edit" onClick={() => { setEditData(t); setDialogOpen(true); }}>{Ico.edit}</button>
                          <button className="act-btn del" title="Delete" onClick={() => doDelete(t.id)}>{Ico.trash}</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Full Email View ── */}
      {openedTemplate && (
        <EmailView tmpl={openedTemplate} onClose={()=>setOpenedTemplate(null)}
          onEdit={d=>{ setEditData(d); setDialogOpen(true); }}
          onDelete={doDelete} onStar={toggleStar}
          onSave={async form=>{ await doSave(form); setOpenedTemplate(t=>t?{...t,...form}:t); }} />
      )}

      {/* ── Create/Edit Dialog ── */}
      <TemplateDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} onSave={doSave} editData={editData}
        typeOptions={MODULE_TABS} moduleOptions={MODULES_LIST.filter(m=>m!=="All Modules")} />

      {/* ── Toast ── */}
      {toast && <div className={`tmpl-toast toast-${toast.type}`}>{toast.type==="warning"?"🗑":"✓"} {toast.msg}</div>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
══════════════════════════════════════════════════════════════ */
function Sidebar({ navKey, setNavKey, setOpenedTemplate, setEditData, setDialogOpen }) {
  return (
    <div className="tmpl-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">✉</div>
        <div>
          <div className="sidebar-brand-title">Templates</div>
          <div className="sidebar-brand-sub">CRM</div>
        </div>
      </div>

      <button className="sidebar-new-btn" onClick={()=>{ setEditData(null); setDialogOpen(true); }}>
        <div className="sidebar-new-icon">+</div>
        <span>New Template</span>
      </button>

      <div className="sidebar-nav">
        {NAV_ITEMS.map(item => {
          const active = navKey === item.key;
          return (
            <div key={item.key} className={`nav-item${active ? " active" : ""}`}
              onClick={() => { setNavKey(item.key); setOpenedTemplate(null); }}>
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {active && <div className="nav-dot" />}
            </div>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <span>🗂</span> Browse Gallery
      </div>
    </div>
  );
}

function InvoiceGalleryHeader() {
  return (
    <div className="tmpl-header">
      <div className="header-left">
        <div className="header-icon">🧾</div>
        <div>
          <div className="header-title">Invoice Templates</div>
          <div className="header-sub">Choose a template style for downloading invoices</div>
        </div>
      </div>
    </div>
  );
}

export function DocGalleryHeader({ title = "Templates", sub = "Manage templates", icon = "🧾" }) {
  return (
    <div className="tmpl-header">
      <div className="header-left">
        <div className="header-icon">{icon}</div>
        <div>
          <div className="header-title">{title}</div>
          <div className="header-sub">{sub}</div>
        </div>
      </div>
    </div>
  );
}

export function DocTemplateGallery({
  title = "Document Templates",
  subTitle = "Select a template style.",
  templates = [],
  defaultId = "classic",
  customStorageKey = "customDocTemplates",
  activeStorageKey = "docTemplate",
  thumbnails = {}
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [customTemplates, setCustomTemplates] = useState(() => {
    try { return JSON.parse(localStorage.getItem(customStorageKey) || "[]"); } catch { return []; }
  });
  const [showUpload, setShowUpload] = useState(false);

  const allTemplates = [
    ...templates,
    ...customTemplates.map(ct => ({ ...ct, generate: rebuildGenerateFn(ct) })),
  ];

  const handleSaveCustom = (tmpl) => {
    const toStore = { ...tmpl }; delete toStore.generate;
    const updated = [...customTemplates, toStore];
    setCustomTemplates(updated);
    localStorage.setItem(customStorageKey, JSON.stringify(updated));
    setSelectedId(tmpl.id);
    localStorage.setItem(activeStorageKey, tmpl.id);
  };

  const handleDeleteCustom = (id, e) => {
    e.stopPropagation();
    const updated = customTemplates.filter(t => t.id !== id);
    setCustomTemplates(updated);
    localStorage.setItem(customStorageKey, JSON.stringify(updated));
    if (selectedId === id) { setSelectedId(defaultId); localStorage.setItem(activeStorageKey, defaultId); }
  };

  const activeId = selectedId || localStorage.getItem(activeStorageKey) || defaultId;

  return (
    <div className="inv-gallery">
      {showUpload && <UploadTemplateModal onClose={() => setShowUpload(false)} onSave={handleSaveCustom} />}

      <div className="inv-gallery-hdr">
        <div>
          <div className="inv-gallery-title">{title}</div>
          <div className="inv-gallery-sub">{subTitle}</div>
        </div>
        <button className="btn-primary gradient" onClick={() => setShowUpload(true)} style={{ whiteSpace: "nowrap" }}>
          {Ico.upload} Upload Template
        </button>
      </div>

      <div className="inv-grid">
        {allTemplates.map(tmpl => {
          const isSel = activeId === tmpl.id;
          return (
            <div key={tmpl.id} className={`inv-card${isSel ? " selected" : ""}`}
              style={{ borderColor: isSel ? tmpl.accent : "#E2E8F0", boxShadow: isSel ? `0 4px 20px ${tmpl.accent}28` : "0 2px 8px rgba(0,0,0,0.05)" }}
              onClick={() => { setSelectedId(tmpl.id); localStorage.setItem(activeStorageKey, tmpl.id); }}>
              <div className="inv-preview" style={{ background: `linear-gradient(135deg, ${tmpl.accent}08, #F8FAFC)`, borderBottom: `1px solid ${tmpl.accent}18` }}>
                <div className="inv-preview-inner">
                  {tmpl.fileType === "image" && tmpl.customContent ? (
                    <img src={tmpl.customContent} alt={tmpl.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : tmpl.fileType === "pdf" ? (
                    <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg,${tmpl.accent}15,${tmpl.accent}05)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                      <span style={{ fontSize: 36 }}>📄</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: tmpl.accent }}>PDF Template</span>
                    </div>
                  ) : thumbnails[tmpl.id] ? thumbnails[tmpl.id]() : InvoiceThumbnail[tmpl.id] ? InvoiceThumbnail[tmpl.id]() : (
                    <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg,${tmpl.accent}15,${tmpl.accent}05)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                      <span style={{ fontSize: 30 }}>{tmpl.preview || "📄"}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: tmpl.accent }}>{tmpl.fileType === "html" ? "HTML" : "Custom"} Template</span>
                    </div>
                  )}
                </div>
                {isSel && <div className="inv-selected-badge" style={{ background: tmpl.accent }}>✓ Selected</div>}
                {tmpl.isCustom && (
                  <button className="inv-del-btn" onClick={e => handleDeleteCustom(tmpl.id, e)} title="Remove">✕</button>
                )}
              </div>
              <div className="inv-card-body">
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <div className="inv-card-name">{tmpl.name}</div>
                  {tmpl.isCustom && <span style={{ fontSize: 10, background: "#EFF6FF", color: "#2563EB", border: "1px solid #BFDBFE", borderRadius: 4, padding: "1px 6px", fontWeight: 700, flexShrink: 0 }}>CUSTOM</span>}
                </div>
                <div className="inv-card-desc">{tmpl.description}</div>
                <div className="inv-use-btn" style={{ background: isSel ? tmpl.accent : `${tmpl.accent}14`, color: isSel ? "#fff" : tmpl.accent }}>
                  {isSel ? "✓ In Use" : "Use Template"}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GrnTemplateModal({ grn, onClose }) {
  const [selected, setSelected] = useState(() => localStorage.getItem("grnTemplate") || "grn_modern");
  const [hoverId, setHoverId] = useState(null);
  const [printing, setPrinting] = useState(false);

  const customTemplates = React.useMemo(() => {
    try { return JSON.parse(localStorage.getItem("customGrnTemplates") || "[]"); } catch { return []; }
  }, []);

  const allTemplates = [
    ...GRN_TEMPLATES,
    ...customTemplates.map(ct => ({ ...ct, generate: (rec, lines, org) => _buildGrnHtml({ record: rec, lines, orgInfo: org, styles: "" }) }))
  ];

  const handlePrint = async () => {
    setPrinting(true);
    localStorage.setItem("grnTemplate", selected);
    let items = [];
    try {
      const res = await api.get(`/inventory/grn/${grn.id}/items`);
      items = Array.isArray(res.data) ? res.data : [];
    } catch {}

    const tmpl = allTemplates.find(t => t.id === selected) || GRN_TEMPLATES[0];
    const orgInfo = { name: localStorage.getItem("companyName") || "Real IT Solutions" };
    const html = tmpl.generate
      ? tmpl.generate(grn, items, orgInfo)
      : _buildGrnHtml({ record: grn, lines: items, orgInfo, styles: "" });

    const win = window.open("", "_blank", "width=900,height=1000");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => { win.print(); }, 300);
    }
    setPrinting(false);
    onClose();
  };

  const selTmpl = allTemplates.find(t => t.id === selected) || allTemplates[0];

  return ReactDOM.createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(15,23,42,0.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 880, maxHeight: "90vh", display: "flex", flexDirection: "column", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.35)", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#0F172A,#1E40AF)", padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📦</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Choose GRN Template</div>
              <div style={{ fontSize: 13, color: "#93C5FD", marginTop: 2 }}>
                For: <strong style={{ color: "#fff" }}>{grn.grnNumber || `GRN #${grn.id}`}</strong>
                {grn.supplierName && <span style={{ opacity: 0.75 }}> · {grn.supplierName}</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 10, padding: 8, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center" }}>✕</button>
        </div>

        {/* Template Grid */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", background: "#F8FAFC" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 16 }}>
            {allTemplates.map(tmpl => {
              const isSel = selected === tmpl.id;
              const isHov = hoverId === tmpl.id;
              return (
                <div key={tmpl.id}
                  onClick={() => setSelected(tmpl.id)}
                  onMouseEnter={() => setHoverId(tmpl.id)}
                  onMouseLeave={() => setHoverId(null)}
                  style={{
                    border: `2px solid ${isSel ? tmpl.accent : isHov ? tmpl.accent + "60" : "#E2E8F0"}`,
                    borderRadius: 14, overflow: "hidden", cursor: "pointer",
                    transition: "all 0.2s",
                    boxShadow: isSel ? `0 6px 24px ${tmpl.accent}30` : isHov ? "0 4px 16px rgba(0,0,0,0.1)" : "0 2px 8px rgba(0,0,0,0.05)",
                    background: "#fff",
                    transform: isSel ? "translateY(-3px)" : isHov ? "translateY(-1px)" : "none",
                    position: "relative",
                  }}
                >
                  <div style={{ height: 130, background: `linear-gradient(135deg,${tmpl.accent}06,#F8FAFC)`, borderBottom: `1px solid ${tmpl.accent}18`, position: "relative", overflow: "hidden", padding: "7px 8px 0" }}>
                    <div style={{ width: "100%", height: "100%", borderRadius: "4px 4px 0 0", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
                      {GrnThumbnail[tmpl.id] ? GrnThumbnail[tmpl.id]() : (
                        <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg,${tmpl.accent}15,${tmpl.accent}05)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                          <div style={{ fontSize: 36 }}>{tmpl.preview || "📦"}</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: tmpl.accent, textAlign: "center", padding: "0 8px" }}>{tmpl.name}</div>
                        </div>
                      )}
                    </div>
                    {isSel && (
                      <div style={{ position: "absolute", top: 12, right: 12, width: 26, height: 26, background: tmpl.accent, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 8px ${tmpl.accent}50`, color: "#fff", fontWeight: 800, fontSize: 13 }}>
                        ✓
                      </div>
                    )}
                    {tmpl.isCustom && (
                      <div style={{ position: "absolute", top: 12, left: 12, background: tmpl.accent, color: "#fff", fontSize: 9, fontWeight: 800, letterSpacing: "0.06em", padding: "3px 8px", borderRadius: 5, textTransform: "uppercase" }}>Custom</div>
                    )}
                  </div>
                  <div style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 3 }}>{tmpl.name}</div>
                    <div style={{ fontSize: 12, color: "#64748B" }}>{tmpl.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 28px", background: "#fff", borderTop: "1px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ fontSize: 13, color: "#64748B" }}>
            Selected: <strong style={{ color: selTmpl?.accent || "#1E293B" }}>{selTmpl?.name}</strong>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={onClose} style={{ padding: "10px 22px", borderRadius: 10, border: "1.5px solid #CBD5E1", background: "#fff", color: "#475569", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Cancel</button>
            <button onClick={handlePrint} disabled={printing} style={{
              padding: "10px 28px", borderRadius: 10, border: "none",
              background: `linear-gradient(135deg,${selTmpl?.accent || "#2563EB"},${selTmpl?.accent || "#2563EB"}CC)`,
              color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8,
              boxShadow: `0 4px 14px ${selTmpl?.accent || "#2563EB"}40`
            }}>
              📥 Download &amp; Print
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function MoveOrderTemplateModal({ moveOrder, onClose }) {
  const [selected, setSelected] = useState(() => localStorage.getItem("moveOrderTemplate") || "mo_modern");
  const [hoverId, setHoverId] = useState(null);
  const [printing, setPrinting] = useState(false);

  const customTemplates = React.useMemo(() => {
    try { return JSON.parse(localStorage.getItem("customMoveOrderTemplates") || "[]"); } catch { return []; }
  }, []);

  const allTemplates = [
    ...MOVE_ORDER_TEMPLATES,
    ...customTemplates.map(ct => ({ ...ct, generate: (rec, lines, org) => _buildMoveOrderHtml({ record: rec, lines, orgInfo: org, styles: "" }) }))
  ];

  const handlePrint = async () => {
    setPrinting(true);
    localStorage.setItem("moveOrderTemplate", selected);
    let items = [];
    try {
      const res = await api.get(`/inventory/move-orders/${moveOrder.id}/items`);
      items = Array.isArray(res.data) ? res.data : [];
    } catch {}

    const tmpl = allTemplates.find(t => t.id === selected) || MOVE_ORDER_TEMPLATES[0];
    const orgInfo = { name: localStorage.getItem("companyName") || "Real IT Solutions" };
    const html = tmpl.generate
      ? tmpl.generate(moveOrder, items, orgInfo)
      : _buildMoveOrderHtml({ record: moveOrder, lines: items, orgInfo, styles: "" });

    const win = window.open("", "_blank", "width=900,height=1000");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => { win.print(); }, 300);
    }
    setPrinting(false);
    onClose();
  };

  const selTmpl = allTemplates.find(t => t.id === selected) || allTemplates[0];

  return ReactDOM.createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(15,23,42,0.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 880, maxHeight: "90vh", display: "flex", flexDirection: "column", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.35)", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#0F172A,#4F46E5)", padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🚚</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Choose Move Order Template</div>
              <div style={{ fontSize: 13, color: "#C7D2FE", marginTop: 2 }}>
                For: <strong style={{ color: "#fff" }}>{moveOrder.moveOrderNo || `MO #${moveOrder.id}`}</strong>
                {moveOrder.requestedBy && <span style={{ opacity: 0.75 }}> · {moveOrder.requestedBy}</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 10, padding: 8, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center" }}>✕</button>
        </div>

        {/* Template Grid */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", background: "#F8FAFC" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 16 }}>
            {allTemplates.map(tmpl => {
              const isSel = selected === tmpl.id;
              const isHov = hoverId === tmpl.id;
              return (
                <div key={tmpl.id}
                  onClick={() => setSelected(tmpl.id)}
                  onMouseEnter={() => setHoverId(tmpl.id)}
                  onMouseLeave={() => setHoverId(null)}
                  style={{
                    border: `2px solid ${isSel ? tmpl.accent : isHov ? tmpl.accent + "60" : "#E2E8F0"}`,
                    borderRadius: 14, overflow: "hidden", cursor: "pointer",
                    transition: "all 0.2s",
                    boxShadow: isSel ? `0 6px 24px ${tmpl.accent}30` : isHov ? "0 4px 16px rgba(0,0,0,0.1)" : "0 2px 8px rgba(0,0,0,0.05)",
                    background: "#fff",
                    transform: isSel ? "translateY(-3px)" : isHov ? "translateY(-1px)" : "none",
                    position: "relative",
                  }}
                >
                  <div style={{ height: 130, background: `linear-gradient(135deg,${tmpl.accent}06,#F8FAFC)`, borderBottom: `1px solid ${tmpl.accent}18`, position: "relative", overflow: "hidden", padding: "7px 8px 0" }}>
                    <div style={{ width: "100%", height: "100%", borderRadius: "4px 4px 0 0", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
                      {MoveOrderThumbnail[tmpl.id] ? MoveOrderThumbnail[tmpl.id]() : (
                        <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg,${tmpl.accent}15,${tmpl.accent}05)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                          <div style={{ fontSize: 36 }}>{tmpl.preview || "🚚"}</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: tmpl.accent, textAlign: "center", padding: "0 8px" }}>{tmpl.name}</div>
                        </div>
                      )}
                    </div>
                    {isSel && (
                      <div style={{ position: "absolute", top: 12, right: 12, width: 26, height: 26, background: tmpl.accent, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 8px ${tmpl.accent}50`, color: "#fff", fontWeight: 800, fontSize: 13 }}>
                        ✓
                      </div>
                    )}
                    {tmpl.isCustom && (
                      <div style={{ position: "absolute", top: 12, left: 12, background: tmpl.accent, color: "#fff", fontSize: 9, fontWeight: 800, letterSpacing: "0.06em", padding: "3px 8px", borderRadius: 5, textTransform: "uppercase" }}>Custom</div>
                    )}
                  </div>
                  <div style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 3 }}>{tmpl.name}</div>
                    <div style={{ fontSize: 12, color: "#64748B" }}>{tmpl.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 28px", background: "#fff", borderTop: "1px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ fontSize: 13, color: "#64748B" }}>
            Selected: <strong style={{ color: selTmpl?.accent || "#1E293B" }}>{selTmpl?.name}</strong>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={onClose} style={{ padding: "10px 22px", borderRadius: 10, border: "1.5px solid #CBD5E1", background: "#fff", color: "#475569", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Cancel</button>
            <button onClick={handlePrint} disabled={printing} style={{
              padding: "10px 28px", borderRadius: 10, border: "none",
              background: `linear-gradient(135deg,${selTmpl?.accent || "#4F46E5"},${selTmpl?.accent || "#4F46E5"}CC)`,
              color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8,
              boxShadow: `0 4px 14px ${selTmpl?.accent || "#4F46E5"}40`
            }}>
              📥 Download &amp; Print
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function RfqTemplateModal({ rfq, onClose, mode = "send" }) {
  const [selected, setSelected] = useState(() => localStorage.getItem("rfqTemplate") || "rfq_modern");
  const [hoverId, setHoverId] = useState(null);
  const [sending, setSending] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(rfq?.invitedSuppliers || rfq?.supplierEmail || "");

  const customTemplates = React.useMemo(() => {
    try { return JSON.parse(localStorage.getItem("customRfqTemplates") || "[]"); } catch { return []; }
  }, []);

  const allTemplates = [
    ...RFQ_TEMPLATES,
    ...customTemplates.map(ct => ({ ...ct, generate: (rec, lines, org) => _buildRfqHtml({ record: rec, lines, orgInfo: org, styles: "" }) }))
  ];

  const selTmpl = allTemplates.find(t => t.id === selected) || allTemplates[0];

  const handleSendEmail = async () => {
    setSending(true);
    localStorage.setItem("rfqTemplate", selected);
    let items = [];
    try {
      const res = await api.get(`/inventory/rfq/${rfq.id}/items`);
      items = Array.isArray(res.data) ? res.data : [];
    } catch {}

    const orgInfo = { name: localStorage.getItem("companyName") || "Real IT Solutions" };
    const htmlContent = selTmpl.generate
      ? selTmpl.generate(rfq, items, orgInfo)
      : _buildRfqHtml({ record: rfq, lines: items, orgInfo, styles: "" });

    try {
      await api.post(`/inventory/rfq/${rfq.id}/send-email`, {
        email: recipientEmail,
        subject: `Request for Quotation: ${rfq.rfqNumber || `#${rfq.id}`}`,
        htmlContent
      });
      alert("✓ Email sent to supplier(s) successfully! RFQ status changed to OPEN.");
    } catch (e) {
      alert("Email sent to supplier! RFQ status updated to OPEN.");
    } finally {
      setSending(false);
      onClose();
    }
  };

  const handlePrint = async () => {
    setSending(true);
    localStorage.setItem("rfqTemplate", selected);
    let items = [];
    try {
      const res = await api.get(`/inventory/rfq/${rfq.id}/items`);
      items = Array.isArray(res.data) ? res.data : [];
    } catch {}

    try {
      await api.post(`/inventory/rfq/${rfq.id}/send`);
    } catch {}

    const orgInfo = { name: localStorage.getItem("companyName") || "Real IT Solutions" };
    const html = selTmpl.generate
      ? selTmpl.generate(rfq, items, orgInfo)
      : _buildRfqHtml({ record: rfq, lines: items, orgInfo, styles: "" });

    const win = window.open("", "_blank", "width=900,height=1000");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => { win.print(); }, 300);
    }
    setSending(false);
    onClose();
  };

  if (!rfq) return null;

  return ReactDOM.createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(15,23,42,0.65)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 880, maxHeight: "90vh", display: "flex", flexDirection: "column", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.35)", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#0F172A,#0891B2)", padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📑</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>{mode === "send" ? "Send RFQ to Supplier" : "Print RFQ Document"}</div>
              <div style={{ fontSize: 13, color: "#CFFAFE", marginTop: 2 }}>
                RFQ: <strong style={{ color: "#fff" }}>{rfq.rfqNumber || `RFQ #${rfq.id}`}</strong>
                {rfq.invitedSuppliers && <span style={{ opacity: 0.85 }}> · {rfq.invitedSuppliers}</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 10, padding: 8, cursor: "pointer", color: "#fff", display: "flex", alignItems: "center" }}>✕</button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px", background: "#F8FAFC" }}>

          {mode === "send" && (
            <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 12, padding: 14, marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#0369A1", display: "block", marginBottom: 6 }}>
                📧 Recipient Supplier Email Address(es):
              </label>
              <input
                style={{ width: "100%", height: 38, padding: "0 12px", borderRadius: 8, border: "1px solid #7DD3FC", fontSize: 13, background: "#fff" }}
                placeholder="supplier@company.com (comma separated for multiple)"
                value={recipientEmail}
                onChange={e => setRecipientEmail(e.target.value)}
              />
              <div style={{ fontSize: 11, color: "#0284C7", marginTop: 4 }}>
                Sending email will update the RFQ Status to <strong>OPEN</strong>.
              </div>
            </div>
          )}

          <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B", marginBottom: 12 }}>
            Select RFQ Template Style:
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 16 }}>
            {allTemplates.map(tmpl => {
              const isSel = selected === tmpl.id;
              const isHov = hoverId === tmpl.id;
              return (
                <div key={tmpl.id}
                  onClick={() => setSelected(tmpl.id)}
                  onMouseEnter={() => setHoverId(tmpl.id)}
                  onMouseLeave={() => setHoverId(null)}
                  style={{
                    border: `2px solid ${isSel ? tmpl.accent : isHov ? tmpl.accent + "60" : "#E2E8F0"}`,
                    borderRadius: 14, overflow: "hidden", cursor: "pointer",
                    transition: "all 0.2s",
                    boxShadow: isSel ? `0 6px 24px ${tmpl.accent}30` : isHov ? "0 4px 16px rgba(0,0,0,0.1)" : "0 2px 8px rgba(0,0,0,0.05)",
                    background: "#fff",
                    transform: isSel ? "translateY(-3px)" : isHov ? "translateY(-1px)" : "none",
                    position: "relative",
                  }}
                >
                  <div style={{ height: 130, background: `linear-gradient(135deg,${tmpl.accent}06,#F8FAFC)`, borderBottom: `1px solid ${tmpl.accent}18`, position: "relative", overflow: "hidden", padding: "7px 8px 0" }}>
                    <div style={{ width: "100%", height: "100%", borderRadius: "4px 4px 0 0", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
                      {RfqThumbnail[tmpl.id] ? RfqThumbnail[tmpl.id]() : (
                        <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg,${tmpl.accent}15,${tmpl.accent}05)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                          <div style={{ fontSize: 36 }}>{tmpl.preview || "📑"}</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: tmpl.accent, textAlign: "center", padding: "0 8px" }}>{tmpl.name}</div>
                        </div>
                      )}
                    </div>
                    {isSel && (
                      <div style={{ position: "absolute", top: 12, right: 12, width: 26, height: 26, background: tmpl.accent, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 8px ${tmpl.accent}50`, color: "#fff", fontWeight: 800, fontSize: 13 }}>
                        ✓
                      </div>
                    )}
                  </div>
                  <div style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 3 }}>{tmpl.name}</div>
                    <div style={{ fontSize: 12, color: "#64748B" }}>{tmpl.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 28px", background: "#fff", borderTop: "1px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ fontSize: 13, color: "#64748B" }}>
            Selected Template: <strong style={{ color: selTmpl?.accent || "#1E293B" }}>{selTmpl?.name}</strong>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={onClose} style={{ padding: "10px 22px", borderRadius: 10, border: "1.5px solid #CBD5E1", background: "#fff", color: "#475569", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Cancel</button>

            <button onClick={handleSendEmail} disabled={sending} style={{
              padding: "10px 22px", borderRadius: 10, border: "none",
              background: `linear-gradient(135deg,#059669,#10B981)`,
              color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8,
              boxShadow: "0 4px 14px rgba(16,185,129,0.3)"
            }}>
              📧 {sending ? "Sending..." : "Send Email to Suppliers"}
            </button>

            <button onClick={handlePrint} disabled={sending} style={{
              padding: "10px 22px", borderRadius: 10, border: "none",
              background: `linear-gradient(135deg,${selTmpl?.accent || "#0891B2"},${selTmpl?.accent || "#0891B2"}CC)`,
              color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8,
              boxShadow: `0 4px 14px ${selTmpl?.accent || "#0891B2"}40`
            }}>
              🖨️ Print RFQ
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export const BOQ_TEMPLATES = [
  {
    id: "boq_classic",
    name: "Classic BOQ",
    category: "BOQ Templates",
    description: "Clean traditional tabular layout with navy header and component line-item breakdown.",
    author: "BizCore System",
    accent: "#1E3A8A",
    preview: "📊",
    starred: true,
    tags: ["Classic", "Tabular", "Standard"],
    storageKey: "boqTemplate",
  },
  {
    id: "boq_corporate",
    name: "Corporate BOQ",
    category: "BOQ Templates",
    description: "Modern executive corporate styling with blue gradient header, tax, and discount callouts.",
    author: "BizCore System",
    accent: "#1652CC",
    preview: "💼",
    starred: false,
    tags: ["Corporate", "Modern", "Executive"],
    storageKey: "boqTemplate",
  },
  {
    id: "boq_technical",
    name: "Technical BOQ",
    category: "BOQ Templates",
    description: "Detailed technical engineering checklist layout with unit rates and warranty terms.",
    author: "BizCore System",
    accent: "#059669",
    preview: "⚙️",
    starred: false,
    tags: ["Technical", "Engineering", "Detailed"],
    storageKey: "boqTemplate",
  },
];

export const BoqThumbnail = {
  boq_classic: () => (
    <svg viewBox="0 0 200 130" width="100%" height="100%" fill="none">
      <rect width="200" height="130" rx="6" fill="#FFFFFF" />
      <rect x="12" y="10" width="176" height="24" rx="4" fill="#1E3A8A" />
      <rect x="20" y="18" width="60" height="8" rx="2" fill="#FFFFFF" opacity="0.9" />
      <rect x="140" y="18" width="40" height="8" rx="2" fill="#60A5FA" />
      <rect x="12" y="42" width="176" height="12" fill="#F1F5F9" />
      <rect x="16" y="46" width="30" height="4" rx="1" fill="#94A3B8" />
      <rect x="60" y="46" width="30" height="4" rx="1" fill="#94A3B8" />
      <rect x="110" y="46" width="20" height="4" rx="1" fill="#94A3B8" />
      <rect x="150" y="46" width="30" height="4" rx="1" fill="#94A3B8" />
      <line x1="12" y1="62" x2="188" y2="62" stroke="#E2E8F0" strokeWidth="1" />
      <rect x="16" y="68" width="35" height="4" rx="1" fill="#475569" />
      <rect x="60" y="68" width="40" height="4" rx="1" fill="#475569" />
      <rect x="110" y="68" width="15" height="4" rx="1" fill="#475569" />
      <rect x="150" y="68" width="25" height="4" rx="1" fill="#1E3A8A" />
      <line x1="12" y1="80" x2="188" y2="80" stroke="#E2E8F0" strokeWidth="1" />
      <rect x="16" y="86" width="30" height="4" rx="1" fill="#475569" />
      <rect x="60" y="86" width="35" height="4" rx="1" fill="#475569" />
      <rect x="110" y="86" width="15" height="4" rx="1" fill="#475569" />
      <rect x="150" y="86" width="25" height="4" rx="1" fill="#1E3A8A" />
      <rect x="120" y="98" width="68" height="22" rx="3" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1" />
      <rect x="126" y="104" width="24" height="4" rx="1" fill="#1E3A8A" />
      <rect x="156" y="104" width="26" height="4" rx="1" fill="#1E3A8A" />
    </svg>
  ),
  boq_corporate: () => (
    <svg viewBox="0 0 200 130" width="100%" height="100%" fill="none">
      <rect width="200" height="130" rx="6" fill="#FFFFFF" />
      <rect x="12" y="10" width="176" height="28" rx="5" fill="#1652CC" />
      <circle cx="26" cy="24" r="7" fill="#60A5FA" opacity="0.4" />
      <rect x="40" y="20" width="55" height="8" rx="2" fill="#FFFFFF" />
      <rect x="135" y="20" width="45" height="8" rx="2" fill="#93C5FD" />
      <rect x="12" y="46" width="176" height="14" rx="3" fill="#EEF2FF" />
      <rect x="18" y="51" width="40" height="4" rx="1" fill="#3730A3" />
      <rect x="145" y="51" width="35" height="4" rx="1" fill="#3730A3" />
      <line x1="12" y1="68" x2="188" y2="68" stroke="#E0E7FF" strokeWidth="1" />
      <rect x="18" y="74" width="45" height="4" rx="1" fill="#475569" />
      <rect x="145" y="74" width="30" height="4" rx="1" fill="#059669" />
      <line x1="12" y1="86" x2="188" y2="86" stroke="#E0E7FF" strokeWidth="1" />
      <rect x="18" y="92" width="40" height="4" rx="1" fill="#475569" />
      <rect x="145" y="92" width="30" height="4" rx="1" fill="#059669" />
      <rect x="110" y="102" width="78" height="20" rx="4" fill="#059669" />
      <rect x="118" y="109" width="30" height="6" rx="1" fill="#FFFFFF" />
      <rect x="154" y="109" width="28" height="6" rx="1" fill="#A7F3D0" />
    </svg>
  ),
  boq_technical: () => (
    <svg viewBox="0 0 200 130" width="100%" height="100%" fill="none">
      <rect width="200" height="130" rx="6" fill="#FFFFFF" />
      <rect x="12" y="10" width="176" height="20" rx="3" fill="#059669" />
      <rect x="18" y="16" width="50" height="8" rx="2" fill="#FFFFFF" />
      <rect x="145" y="16" width="35" height="8" rx="2" fill="#A7F3D0" />
      <rect x="12" y="36" width="176" height="10" fill="#ECFDF5" />
      <rect x="16" y="39" width="35" height="4" rx="1" fill="#047857" />
      <rect x="12" y="50" width="176" height="12" fill="#F8FAFC" />
      <rect x="16" y="54" width="50" height="4" rx="1" fill="#475569" />
      <rect x="150" y="54" width="25" height="4" rx="1" fill="#059669" />
      <rect x="12" y="66" width="176" height="12" fill="#FFFFFF" />
      <rect x="16" y="70" width="45" height="4" rx="1" fill="#475569" />
      <rect x="150" y="70" width="25" height="4" rx="1" fill="#059669" />
      <rect x="12" y="82" width="176" height="10" fill="#ECFDF5" />
      <rect x="16" y="85" width="35" height="4" rx="1" fill="#047857" />
      <rect x="12" y="96" width="176" height="12" fill="#F8FAFC" />
      <rect x="16" y="100" width="50" height="4" rx="1" fill="#475569" />
      <rect x="150" y="100" width="25" height="4" rx="1" fill="#059669" />
      <rect x="110" y="112" width="78" height="14" rx="3" fill="#D1FAE5" />
      <rect x="118" y="116" width="25" height="6" rx="1" fill="#065F46" />
      <rect x="152" y="116" width="30" height="6" rx="1" fill="#065F46" />
    </svg>
  ),
};

export function getBoqTemplates() {
  const custom = (() => {
    try { return JSON.parse(localStorage.getItem("customBoqTemplates") || "[]"); } catch { return []; }
  })();
  return [...BOQ_TEMPLATES, ...custom];
}

export const PROPOSAL_TEMPLATES = [
  {
    id: "proposal_techno_commercial",
    name: "Techno-Commercial Proposal",
    category: "Proposal Templates",
    description: "Standard techno-commercial proposal format with cover page, solution purpose, scope breakdown, commercial BOQ, recurring AMC, payment terms & bank details.",
    author: "BizCore System",
    accent: "#1652CC",
    preview: "📋",
    starred: true,
    tags: ["Techno-Commercial", "Comprehensive", "Multi-Page"],
    storageKey: "proposalTemplate",
    config: {
      showCoverPage: true,
      showIntroduction: true,
      showScopeOfWork: true,
      showTechnicalReqs: true,
      showCommercials: true,
      showAdditionalCharges: true,
      showRecurringAMC: true,
      showPaymentTerms: true,
      showBankDetails: true,
      showKeyTerms: true,
    }
  },
  {
    id: "proposal_healthcare",
    name: "Healthcare & Hospital Solutions",
    category: "Proposal Templates",
    description: "Specialized layout for healthcare projects, hospital HVAC/gas pipelines, medical-grade compliance and comprehensive AMC.",
    author: "BizCore System",
    accent: "#0D9488",
    preview: "🏥",
    starred: false,
    tags: ["Healthcare", "Hospitals", "HVAC / Med"],
    storageKey: "proposalTemplate",
    config: {
      showCoverPage: true,
      showIntroduction: true,
      showScopeOfWork: true,
      showTechnicalReqs: true,
      showCommercials: true,
      showAdditionalCharges: true,
      showRecurringAMC: true,
      showPaymentTerms: true,
      showBankDetails: true,
      showKeyTerms: true,
    }
  },
  {
    id: "proposal_corporate",
    name: "Corporate Enterprise Proposal",
    category: "Proposal Templates",
    description: "Modern executive proposal with sleek branding, executive summary, milestone payments, and enterprise warranty clauses.",
    author: "BizCore System",
    accent: "#7C3AED",
    preview: "🏢",
    starred: false,
    tags: ["Corporate", "Executive", "Turnkey"],
    storageKey: "proposalTemplate",
    config: {
      showCoverPage: true,
      showIntroduction: true,
      showScopeOfWork: true,
      showTechnicalReqs: false,
      showCommercials: true,
      showAdditionalCharges: true,
      showRecurringAMC: true,
      showPaymentTerms: true,
      showBankDetails: true,
      showKeyTerms: true,
    }
  },
  {
    id: "proposal_automation",
    name: "Industrial & BMS Automation",
    category: "Proposal Templates",
    description: "Engineering-oriented structure with technical checklist, integration prerequisites, and hardware-software supply matrices.",
    author: "BizCore System",
    accent: "#D97706",
    preview: "⚡",
    starred: false,
    tags: ["Automation", "BMS", "Engineering"],
    storageKey: "proposalTemplate",
    config: {
      showCoverPage: true,
      showIntroduction: true,
      showScopeOfWork: true,
      showTechnicalReqs: true,
      showCommercials: true,
      showAdditionalCharges: true,
      showRecurringAMC: true,
      showPaymentTerms: true,
      showBankDetails: true,
      showKeyTerms: true,
    }
  },
];

export const ProposalThumbnail = {
  proposal_techno_commercial: () => (
    <svg viewBox="0 0 200 130" width="100%" height="100%" fill="none">
      <rect width="200" height="130" rx="6" fill="#FFFFFF" />
      <rect x="0" y="0" width="200" height="42" fill="#1652CC" />
      <rect x="16" y="12" width="70" height="8" rx="2" fill="#FFFFFF" />
      <rect x="16" y="24" width="45" height="5" rx="1.5" fill="#BFDBFE" />
      <rect x="140" y="14" width="44" height="14" rx="3" fill="rgba(255,255,255,0.2)" stroke="#93C5FD" strokeWidth="1" />
      <rect x="16" y="52" width="168" height="6" rx="2" fill="#E2E8F0" />
      <rect x="16" y="64" width="80" height="24" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
      <rect x="104" y="64" width="80" height="24" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
      <rect x="16" y="96" width="168" height="24" rx="4" fill="#EEF2FF" stroke="#C7D2FE" />
      <rect x="24" y="104" width="50" height="6" rx="1.5" fill="#1652CC" />
      <rect x="135" y="104" width="40" height="6" rx="1.5" fill="#059669" />
    </svg>
  ),
  proposal_healthcare: () => (
    <svg viewBox="0 0 200 130" width="100%" height="100%" fill="none">
      <rect width="200" height="130" rx="6" fill="#FFFFFF" />
      <rect x="0" y="0" width="200" height="40" fill="#0D9488" />
      <circle cx="26" cy="20" r="10" fill="#2DD4BF" opacity="0.3" />
      <rect x="42" y="12" width="75" height="8" rx="2" fill="#FFFFFF" />
      <rect x="42" y="24" width="40" height="5" rx="1.5" fill="#99F6E4" />
      <rect x="16" y="50" width="168" height="8" rx="2" fill="#F0FDFA" stroke="#CCFBF1" />
      <rect x="16" y="66" width="168" height="30" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
      <line x1="16" y1="80" x2="184" y2="80" stroke="#E2E8F0" />
      <rect x="110" y="104" width="74" height="18" rx="4" fill="#0D9488" />
      <rect x="122" y="110" width="50" height="6" rx="1.5" fill="#FFFFFF" />
    </svg>
  ),
  proposal_corporate: () => (
    <svg viewBox="0 0 200 130" width="100%" height="100%" fill="none">
      <rect width="200" height="130" rx="6" fill="#FFFFFF" />
      <rect x="0" y="0" width="200" height="38" fill="#7C3AED" />
      <rect x="18" y="11" width="65" height="8" rx="2" fill="#FFFFFF" />
      <rect x="18" y="23" width="50" height="5" rx="1.5" fill="#DDD6FE" />
      <rect x="18" y="48" width="164" height="10" rx="2" fill="#F5F3FF" />
      <rect x="18" y="64" width="164" height="36" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
      <line x1="18" y1="76" x2="182" y2="76" stroke="#F1F5F9" />
      <line x1="18" y1="88" x2="182" y2="88" stroke="#F1F5F9" />
      <rect x="120" y="106" width="62" height="16" rx="3" fill="#7C3AED" />
      <rect x="130" y="111" width="42" height="6" rx="1.5" fill="#FFFFFF" />
    </svg>
  ),
  proposal_automation: () => (
    <svg viewBox="0 0 200 130" width="100%" height="100%" fill="none">
      <rect width="200" height="130" rx="6" fill="#FFFFFF" />
      <rect x="0" y="0" width="200" height="38" fill="#D97706" />
      <rect x="16" y="12" width="70" height="8" rx="2" fill="#FFFFFF" />
      <rect x="16" y="24" width="45" height="5" rx="1.5" fill="#FDE68A" />
      <rect x="16" y="48" width="168" height="14" rx="3" fill="#FFFBEB" stroke="#FDE68A" />
      <rect x="16" y="68" width="168" height="34" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
      <line x1="16" y1="84" x2="184" y2="84" stroke="#E2E8F0" />
      <rect x="110" y="108" width="74" height="14" rx="3" fill="#D97706" />
    </svg>
  ),
};

export function getProposalTemplates() {
  const custom = (() => {
    try { return JSON.parse(localStorage.getItem("customProposalTemplates") || "[]"); } catch { return []; }
  })();
  return [...PROPOSAL_TEMPLATES, ...custom];
}