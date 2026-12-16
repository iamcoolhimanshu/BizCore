import React, { useState, useEffect } from "react";
import {
  Box, Typography, Button, TextField, Select, MenuItem,
  FormControl, InputLabel, IconButton, Table, TableBody,
  TableCell, TableHead, TableRow, Snackbar, Alert, Divider,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "../../api/api";
import { useNavigate, useLocation } from "react-router-dom";

const C = { primary: "#059669", border: "#DADCE0", bg: "#F1F5F9", text: "#202124", textSub: "#5F6368" };
const inputSx = { "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13.5px", background: "#fff", "& fieldset": { borderColor: "#CFD8DC" }, "&:hover fieldset": { borderColor: "#6EE7B7" }, "&.Mui-focused fieldset": { borderColor: C.primary } } };
const Lbl = ({ c, children }) => <Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: c || C.textSub, mb: "4px", textTransform: "uppercase", letterSpacing: ".03em" }}>{children}</Typography>;
const FField = ({ label, req, c, children }) => <Box sx={{ display: "flex", flexDirection: "column" }}><Lbl c={req ? "#EF4444" : c}>{label}{req && " *"}</Lbl>{children}</Box>;
const SectionCard = ({ title, bg, titleColor, children }) => (
  <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", mb: 2.5, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
    <Box sx={{ px: 2.5, py: 1.5, background: bg, borderBottom: "1px solid #DADCE0" }}>
      <Typography sx={{ fontSize: "13px", fontWeight: 800, color: titleColor }}>{title}</Typography>
    </Box>
    <Box sx={{ p: 2.5 }}>{children}</Box>
  </Box>
);
const G2 = ({ children }) => <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>{children}</Box>;

const STATUS_OPTIONS = ["Sent for Approval", "Approved", "Rejected", "Draft", "Cancelled"];
const SCOPE_OPTIONS = ["-None-", "Full", "Partial", "AMC", "SIM"];
const NONE_OPTIONS = ["-None-"];

export default function CreateSalesOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { deal } = location.state || {};

  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });
  const [saving, setSaving] = useState(false);
  const [orderedItems, setOrderedItems] = useState([{ month: "", product_name: "", type_of_sale: "-None-", sap_item_code: "", sap_sku: "", description: "", qty: "", price: "" }]);
  const [form, setForm] = useState({
    so_owner: deal?.deal_owner || "Pre-Sales",
    quote_name: "",
    sap_customer_code: "",
    subject: "",
    so_creation_date: new Date().toISOString().slice(0, 10),
    currency: "INR",
    exchange_rate: "1",
    new_currency: "INR",
    segment1: "Logistics",
    segment2: "Motor Manufacturer",
    zone: "West",
    amc_sim_platform_date: "",
    payment_terms: "None",
    delivery_terms: "",
    freight_by: "-None-",
    new_delivery_terms: "-None-",
    scope: "-None-",
    type_of_invoicing: "-None-",
    customer_type: "-None-",
    new_scope: "-None-",
    purchase_order: "",
    po_date: "",
    po_copy: "",
    new_po_type: "None",
    sap_billing_address: "",
    sap_shipping_address: "",
    billing_address2: "",
    shipping_address2: "",
    commission_pct: "",
    terms_and_conditions: "",
    commission_terms: "",
    is_implementation: "-None-",
    implementation_terms: "",
    company: deal?.company_name || "",
    contact_name: deal?.contact_name || "",
    campaign: deal?.campaign_source || "",
    partner: "",
    bill_to: "",
    end_customer: "",
    referral_partner: "",
    due_date: "",
    status: "Sent for Approval",
    reason_for_approval: "",
    description: "",
    sap_so_number: "",
    reason_for_not_booking: "",
    all_items_correct: false,
  });

  const ch = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const show = (msg, type = "success") => setNotify({ open: true, msg, type });

  const subTotal = orderedItems.reduce((s, r) => s + (Number(r.price || 0) * Number(r.qty || 1)), 0);

  const save = async () => {
    if (!form.subject?.trim()) { show("Subject is required", "error"); return; }
    setSaving(true);
    try {
      const payload = { ...form, ordered_items_json: JSON.stringify(orderedItems), sub_total: subTotal, grand_total: subTotal - Number(form.discount || 0) + Number(form.adjustment || 0) };
      await api.post(`/Deals/${deal?.id}/salesorders`, payload);
      show("Sales Order created!");
      setTimeout(() => navigate("/deals"), 1200);
    } catch { show("Error saving Sales Order", "error"); }
    setSaving(false);
  };

  return (
    <Box sx={{ background: C.bg, minHeight: "100vh", fontFamily: "Google Sans, Roboto, sans-serif" }}>
      {/* Header */}
      <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669,#0891B2)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <IconButton size="small" onClick={() => navigate(-1)} sx={{ border: "1.5px solid rgba(255,255,255,.4)", borderRadius: "8px", p: 0.5, color: "#fff", "&:hover": { background: "rgba(255,255,255,.15)" } }}>
            <ArrowBackIcon sx={{ fontSize: 16 }} />
          </IconButton>
          <Box>
            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>Create Sales Order</Typography>
            {deal && <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)" }}>for Deal: {deal.deal_name}</Typography>}
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button onClick={() => navigate(-1)} sx={{ textTransform: "none", borderRadius: "10px", border: "1.5px solid rgba(255,255,255,.45)", color: "#fff", px: 2.5, fontWeight: 600 }}>Cancel</Button>
          <Button onClick={save} disabled={saving} variant="contained" sx={{ textTransform: "none", borderRadius: "10px", background: "#fff", color: "#065F46", px: 3, fontWeight: 800, boxShadow: "0 4px 12px rgba(0,0,0,.2)", "&:hover": { background: "#F0FFF4" } }}>
            {saving ? "Saving…" : "Save"}
          </Button>
          <Button onClick={save} disabled={saving} variant="contained" sx={{ textTransform: "none", borderRadius: "10px", background: "rgba(255,255,255,.2)", border: "1.5px solid rgba(255,255,255,.45)", color: "#fff", px: 2.5, fontWeight: 700 }}>
            Save and New
          </Button>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1100, mx: "auto", p: 3 }}>
        {/* Sales Order Information */}
        <SectionCard title="📋 Sales Order Information" bg="linear-gradient(135deg,#ECFDF5,#D1FAE5)" titleColor="#065F46">
          <G2>
            <FField label="Sales Order Owner"><TextField name="so_owner" value={form.so_owner} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Deal Name"><TextField value={deal?.deal_name || ""} size="small" fullWidth sx={inputSx} InputProps={{ readOnly: true }} /></FField>
            <FField label="Quote Name"><TextField name="quote_name" value={form.quote_name} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Campaign"><TextField name="campaign" value={form.campaign} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="SAP Customer Code"><TextField name="sap_customer_code" value={form.sap_customer_code} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Company"><TextField name="company" value={form.company} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Subject" req><TextField name="subject" value={form.subject} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Partner"><TextField name="partner" value={form.partner} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="SO Creation Date"><TextField name="so_creation_date" type="date" value={form.so_creation_date} onChange={ch} size="small" fullWidth sx={inputSx} InputLabelProps={{ shrink: true }} /></FField>
            <FField label="Bill To"><TextField name="bill_to" value={form.bill_to} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Currency">
              <FormControl size="small" fullWidth><Select name="currency" value={form.currency} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["INR", "USD", "EUR", "GBP"].map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="End Customer"><TextField name="end_customer" value={form.end_customer} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Exchange Rate"><TextField name="exchange_rate" value={form.exchange_rate} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Referral Partner"><TextField name="referral_partner" value={form.referral_partner} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Segment 1">
              <FormControl size="small" fullWidth><Select name="segment1" value={form.segment1} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["Logistics", "Manufacturing", "Retail", "Healthcare"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Due Date"><TextField name="due_date" type="date" value={form.due_date} onChange={ch} size="small" fullWidth sx={inputSx} InputLabelProps={{ shrink: true }} /></FField>
            <FField label="Segment 2">
              <FormControl size="small" fullWidth><Select name="segment2" value={form.segment2} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["Motor Manufacturer", "FMCG", "Pharma", "Auto"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Contact Name"><TextField name="contact_name" value={form.contact_name} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Zone"><TextField name="zone" value={form.zone} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Status">
              <FormControl size="small" fullWidth><Select name="status" value={form.status} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {STATUS_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="AMC/SIM/Platform Date"><TextField name="amc_sim_platform_date" type="date" value={form.amc_sim_platform_date} onChange={ch} size="small" fullWidth sx={inputSx} InputLabelProps={{ shrink: true }} /></FField>
            <FField label="Reason for Approval/Rejection"><TextField name="reason_for_approval" value={form.reason_for_approval} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
            <FField label="Payment Terms">
              <FormControl size="small" fullWidth><Select name="payment_terms" value={form.payment_terms} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["None", "Net 30", "Net 60", "Net 90", "Immediate"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Delivery Terms"><TextField name="delivery_terms" value={form.delivery_terms} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Freight By">
              <FormControl size="small" fullWidth><Select name="freight_by" value={form.freight_by} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Air", "Sea", "Road", "Courier"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Scope">
              <FormControl size="small" fullWidth><Select name="scope" value={form.scope} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {SCOPE_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Type of Invoicing">
              <FormControl size="small" fullWidth><Select name="type_of_invoicing" value={form.type_of_invoicing} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Monthly", "Milestone", "One-Time"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Customer Type">
              <FormControl size="small" fullWidth><Select name="customer_type" value={form.customer_type} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Direct", "Indirect", "Partner"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
          </G2>
        </SectionCard>

        {/* Purchase Details */}
        <SectionCard title="🛒 Purchase Details" bg="linear-gradient(135deg,#FFF7ED,#FED7AA)" titleColor="#9A3412">
          <G2>
            <FField label="Purchase Order"><TextField name="purchase_order" value={form.purchase_order} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="PO Copy"><TextField name="po_copy" value={form.po_copy} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="PO Date"><TextField name="po_date" type="date" value={form.po_date} onChange={ch} size="small" fullWidth sx={inputSx} InputLabelProps={{ shrink: true }} /></FField>
            <FField label="New PO Type">
              <FormControl size="small" fullWidth><Select name="new_po_type" value={form.new_po_type} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["None", "New", "Renewal", "Extension"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
          </G2>
        </SectionCard>

        {/* Address */}
        <SectionCard title="📍 Address Information" bg="linear-gradient(135deg,#EFF6FF,#DBEAFE)" titleColor="#1E40AF">
          <G2>
            <FField label="SAP Billing Address"><TextField name="sap_billing_address" value={form.sap_billing_address} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
            <FField label="SAP Shipping Address"><TextField name="sap_shipping_address" value={form.sap_shipping_address} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
            <FField label="Billing Address 2"><TextField name="billing_address2" value={form.billing_address2} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
            <FField label="Shipping Address 2"><TextField name="shipping_address2" value={form.shipping_address2} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
          </G2>
        </SectionCard>

        {/* Other Terms */}
        <SectionCard title="📄 Other Terms and Conditions" bg="linear-gradient(135deg,#F5F3FF,#EDE9FE)" titleColor="#5B21B6">
          <G2>
            <FField label="Commission %"><TextField name="commission_pct" value={form.commission_pct} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Terms and Conditions"><TextField name="terms_and_conditions" value={form.terms_and_conditions} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
            <FField label="Commission Terms & Conditions"><TextField name="commission_terms" value={form.commission_terms} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
            <FField label="Is Implementation Applicable?">
              <FormControl size="small" fullWidth><Select name="is_implementation" value={form.is_implementation} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Yes", "No"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Implementation Terms & Conditions"><TextField name="implementation_terms" value={form.implementation_terms} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={2} /></FField>
          </G2>
        </SectionCard>

        {/* Ordered Items */}
        <SectionCard title="📦 Ordered Items" bg="linear-gradient(135deg,#FEFCE8,#FEF9C3)" titleColor="#854D0E">
          <Box sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ "& th": { fontSize: "11.5px", fontWeight: 700, color: C.textSub, py: 1.5, background: "#FAFAFA", borderBottom: "1.5px solid #F3F4F6", textTransform: "uppercase" } }}>
                  <TableCell>Current Month</TableCell>
                  <TableCell sx={{ minWidth: 180 }}>Product Name</TableCell>
                  <TableCell>Type of Sale</TableCell>
                  <TableCell>SAP Item Code</TableCell>
                  <TableCell>SAP SKU Name</TableCell>
                  <TableCell>Qty</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orderedItems.map((row, i) => (
                  <TableRow key={i} sx={{ "& td": { py: 1, px: 1, borderBottom: "1px solid #F9FAFB" } }}>
                    <TableCell><TextField size="small" type="date" value={row.month} onChange={e => { const r = [...orderedItems]; r[i].month = e.target.value; setOrderedItems(r); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12px" }, width: 130 }} /></TableCell>
                    <TableCell><TextField size="small" value={row.product_name} onChange={e => { const r = [...orderedItems]; r[i].product_name = e.target.value; setOrderedItems(r); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12px" }, width: 160 }} /></TableCell>
                    <TableCell>
                      <FormControl size="small"><Select value={row.type_of_sale} onChange={e => { const r = [...orderedItems]; r[i].type_of_sale = e.target.value; setOrderedItems(r); }} sx={{ fontSize: "12px", borderRadius: "6px", minWidth: 100 }}>
                        {["-None-", "New", "Renewal", "Upgrade"].map(o => <MenuItem key={o} value={o} sx={{ fontSize: "12px" }}>{o}</MenuItem>)}
                      </Select></FormControl>
                    </TableCell>
                    <TableCell><TextField size="small" value={row.sap_item_code} onChange={e => { const r = [...orderedItems]; r[i].sap_item_code = e.target.value; setOrderedItems(r); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12px" }, width: 110 }} /></TableCell>
                    <TableCell><TextField size="small" value={row.sap_sku} onChange={e => { const r = [...orderedItems]; r[i].sap_sku = e.target.value; setOrderedItems(r); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12px" }, width: 110 }} /></TableCell>
                    <TableCell><TextField size="small" type="number" value={row.qty} onChange={e => { const r = [...orderedItems]; r[i].qty = e.target.value; setOrderedItems(r); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12px" }, width: 60 }} /></TableCell>
                    <TableCell><TextField size="small" type="number" value={row.price} onChange={e => { const r = [...orderedItems]; r[i].price = e.target.value; setOrderedItems(r); }} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12px" }, width: 90 }} /></TableCell>
                    <TableCell><TextField size="small" value={row.description} onChange={e => { const r = [...orderedItems]; r[i].description = e.target.value; setOrderedItems(r); }} multiline sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px", fontSize: "12px" }, width: 140 }} /></TableCell>
                    <TableCell><IconButton size="small" onClick={() => setOrderedItems(p => p.filter((_, j) => j !== i))} sx={{ color: "#EF4444" }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <Button startIcon={<AddIcon />} onClick={() => setOrderedItems(p => [...p, { month: "", product_name: "", type_of_sale: "-None-", sap_item_code: "", sap_sku: "", description: "", qty: "", price: "" }])}
            sx={{ mt: 1.5, textTransform: "none", fontSize: "13px", color: C.primary, borderRadius: "8px", border: "1px dashed #6EE7B7", px: 2, "&:hover": { background: "#ECFDF5" } }}>
            + Add row
          </Button>
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
            <Box sx={{ minWidth: 280 }}>
              {[["Sub Total (₹)", subTotal.toFixed(2)], ["Discount (₹)", "0"], ["Adjustment (₹)", ""], ["Grand Total (₹)", subTotal.toFixed(2)]].map(([l, v]) => (
                <Box key={l} sx={{ display: "flex", justifyContent: "space-between", py: 0.8, borderBottom: "1px solid #F3F4F6" }}>
                  <Typography sx={{ fontSize: "13px", color: C.textSub }}>{l}</Typography>
                  <Typography sx={{ fontSize: "13px", fontWeight: l.includes("Grand") ? 800 : 500, color: l.includes("Grand") ? "#059669" : C.text }}>{v || "—"}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </SectionCard>

        {/* Description */}
        <SectionCard title="📝 Description Information" bg="linear-gradient(135deg,#F0FDF4,#DCFCE7)" titleColor="#166534">
          <FField label="Description"><TextField name="description" value={form.description} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
        </SectionCard>

        {/* SAP Creation */}
        <SectionCard title="🔧 SAP Creation Details (Post Booking)" bg="linear-gradient(135deg,#FFF1F2,#FFE4E6)" titleColor="#9F1239">
          <G2>
            <FField label="SAP SO Number"><TextField name="sap_so_number" value={form.sap_so_number} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Reason for Not Booking"><TextField name="reason_for_not_booking" value={form.reason_for_not_booking} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
          </G2>
        </SectionCard>
      </Box>

      <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical: "top", horizontal: "right" }} onClose={() => setNotify(p => ({ ...p, open: false }))}>
        <Alert severity={notify.type} variant="filled" sx={{ borderRadius: "10px", fontWeight: 700 }}>{notify.msg}</Alert>
      </Snackbar>
    </Box>
  );
}
