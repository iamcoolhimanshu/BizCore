import React, { useState } from "react";
import {
  Box, Typography, Button, TextField, Select, MenuItem,
  FormControl, IconButton, Snackbar, Alert,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import api from "../../api/api";
import { useNavigate, useLocation } from "react-router-dom";

const C = { primary: "#059669", border: "#DADCE0", bg: "#F1F5F9", text: "#202124", textSub: "#5F6368" };
const inputSx = { "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13.5px", background: "#fff", "& fieldset": { borderColor: "#CFD8DC" }, "&:hover fieldset": { borderColor: "#6EE7B7" }, "&.Mui-focused fieldset": { borderColor: C.primary } } };
const Lbl = ({ req, c, children }) => <Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: req ? "#EF4444" : c || C.textSub, mb: "4px", textTransform: "uppercase", letterSpacing: ".03em" }}>{children}{req && " *"}</Typography>;
const FField = ({ label, req, c, children }) => <Box sx={{ display: "flex", flexDirection: "column" }}><Lbl req={req} c={c}>{label}</Lbl>{children}</Box>;
const SectionCard = ({ title, bg, titleColor, children }) => (
  <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "12px", mb: 2.5, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,.06)" }}>
    <Box sx={{ px: 2.5, py: 1.5, background: bg, borderBottom: "1px solid #DADCE0" }}>
      <Typography sx={{ fontSize: "13px", fontWeight: 800, color: titleColor }}>{title}</Typography>
    </Box>
    <Box sx={{ p: 2.5 }}>{children}</Box>
  </Box>
);
const G2 = ({ children }) => <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: 2 }}>{children}</Box>;

export default function CreateBant() {
  const navigate = useNavigate();
  const location = useLocation();
  const { deal } = location.state || {};
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    company: deal?.company_name || "",
    bant_status: "-None-",
    bant_owner: deal?.deal_owner || "Pre-Sales",
    bant_owner2: "-None-",
    mobile: "",
    related_to_lead: "",
    industry: "",
    job_title: "",
    lead_email: "",
    source_name: "",
    company_name: deal?.company_name || "",
    iot_use_case: "None",
    is_decision_maker: "-None-",
    tor_buyers_persona: "-None-",
    turnover: "",
    employee_count: "",
    products_and_services: "",
    org_priorities: "",
    business_driving: "",
    why_now: "",
    iot_use_case_need: "",
    kras: "",
    challenges: "",
    improvement_kpis: "",
    tried_iot_before: "-None-",
  });

  const ch = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const show = (msg, type = "success") => setNotify({ open: true, msg, type });

  const save = async () => {
    if (!form.company_name?.trim()) { show("Company Name is required", "error"); return; }
    setSaving(true);
    try {
      await api.post(`/Deals/${deal?.id}/bants`, form);
      show("BANT created!");
      setTimeout(() => navigate(-1), 1200);
    } catch { show("Error saving BANT", "error"); }
    setSaving(false);
  };

  return (
    <Box sx={{ background: C.bg, minHeight: "100vh", fontFamily: "Google Sans, Roboto, sans-serif" }}>
      {/* Header */}
      <Box sx={{ background: "linear-gradient(135deg,#1E1B4B,#3B3087,#5B21B6)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <IconButton size="small" onClick={() => navigate(-1)} sx={{ border: "1.5px solid rgba(255,255,255,.4)", borderRadius: "8px", p: 0.5, color: "#fff", "&:hover": { background: "rgba(255,255,255,.15)" } }}>
            <ArrowBackIcon sx={{ fontSize: 16 }} />
          </IconButton>
          <Box>
            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>Create BANT</Typography>
            {deal && <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)" }}>for Deal: {deal.deal_name}</Typography>}
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button onClick={() => navigate(-1)} sx={{ textTransform: "none", borderRadius: "10px", border: "1.5px solid rgba(255,255,255,.45)", color: "#fff", px: 2.5, fontWeight: 600 }}>Cancel</Button>
          <Button onClick={save} disabled={saving} variant="contained" sx={{ textTransform: "none", borderRadius: "10px", background: "#fff", color: "#5B21B6", px: 3, fontWeight: 800, boxShadow: "0 4px 12px rgba(0,0,0,.2)", "&:hover": { background: "#F5F3FF" } }}>
            {saving ? "Saving…" : "Save"}
          </Button>
          <Button onClick={save} disabled={saving} variant="contained" sx={{ textTransform: "none", borderRadius: "10px", background: "rgba(255,255,255,.2)", border: "1.5px solid rgba(255,255,255,.45)", color: "#fff", px: 2.5, fontWeight: 700 }}>
            Save and New
          </Button>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1100, mx: "auto", p: 3 }}>
        {/* BANT Information */}
        <SectionCard title="📊 BANT Information" bg="linear-gradient(135deg,#F5F3FF,#EDE9FE)" titleColor="#5B21B6">
          <G2>
            <FField label="Company"><TextField name="company" value={form.company} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Related to Lead"><TextField name="related_to_lead" value={form.related_to_lead} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="BANT Status">
              <FormControl size="small" fullWidth><Select name="bant_status" value={form.bant_status} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Qualified", "Not Qualified", "In Progress"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Industry"><TextField name="industry" value={form.industry} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="BANT Owner">
              <FormControl size="small" fullWidth><Select name="bant_owner" value={form.bant_owner} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["Pre-Sales", "Sales", "Marketing", "Support"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Job Title"><TextField name="job_title" value={form.job_title} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="BANT Owner 2">
              <FormControl size="small" fullWidth><Select name="bant_owner2" value={form.bant_owner2} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Pre-Sales", "Sales", "Marketing", "Support"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Lead Email"><TextField name="lead_email" type="email" value={form.lead_email} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Mobile"><TextField name="mobile" value={form.mobile} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Source Name"><TextField name="source_name" value={form.source_name} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
          </G2>
        </SectionCard>

        {/* Org Level */}
        <SectionCard title="🏢 Org Level" bg="linear-gradient(135deg,#ECFDF5,#D1FAE5)" titleColor="#065F46">
          <G2>
            <FField label="Company Name" req><TextField name="company_name" value={form.company_name} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="IoT Use Case Fitment?">
              <FormControl size="small" fullWidth><Select name="iot_use_case" value={form.iot_use_case} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["None", "Tracking", "Monitoring", "Automation", "Predictive Maintenance"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Turnover (INR Cr)"><TextField name="turnover" value={form.turnover} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Is he the Decision Maker?">
              <FormControl size="small" fullWidth><Select name="is_decision_maker" value={form.is_decision_maker} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Yes", "No", "Influencer"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Employee Count"><TextField name="employee_count" value={form.employee_count} onChange={ch} size="small" fullWidth sx={inputSx} /></FField>
            <FField label="Tor Buyers Persona">
              <FormControl size="small" fullWidth><Select name="tor_buyers_persona" value={form.tor_buyers_persona} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Champion", "Economic Buyer", "End User", "Gatekeeper"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Products and Services"><TextField name="products_and_services" value={form.products_and_services} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
            <FField label="What are the KRAs of individual?"><TextField name="kras" value={form.kras} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
            <FField label="What are the priorities of the Org/BU?"><TextField name="org_priorities" value={form.org_priorities} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
            <FField label="What are the challenges to meeting the objective?"><TextField name="challenges" value={form.challenges} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
            <FField label="What in the business is driving these priorities?"><TextField name="business_driving" value={form.business_driving} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
            <FField label="Quantify pain and establish improvement KPIs"><TextField name="improvement_kpis" value={form.improvement_kpis} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
            <FField label="Why Now and not later?"><TextField name="why_now" value={form.why_now} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
            <FField label="Have they tried IoT with a vendor before? (Y/N)">
              <FormControl size="small" fullWidth><Select name="tried_iot_before" value={form.tried_iot_before} onChange={ch} sx={{ borderRadius: "8px", fontSize: "13.5px" }}>
                {["-None-", "Yes", "No"].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </Select></FormControl>
            </FField>
            <FField label="Mentions of IoT Use case as immediate need?"><TextField name="iot_use_case_need" value={form.iot_use_case_need} onChange={ch} size="small" fullWidth sx={inputSx} multiline rows={3} /></FField>
          </G2>
        </SectionCard>
      </Box>

      <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical: "top", horizontal: "right" }} onClose={() => setNotify(p => ({ ...p, open: false }))}>
        <Alert severity={notify.type} variant="filled" sx={{ borderRadius: "10px", fontWeight: 700 }}>{notify.msg}</Alert>
      </Snackbar>
    </Box>
  );
}