import React, { useState, useEffect } from "react";
import {
  Box, Typography, Paper, Grid, Button, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Dialog,
  DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem, Select, FormControl, InputLabel, IconButton,
  Snackbar, Alert, CircularProgress, InputAdornment, Tabs, Tab,
  LinearProgress, Divider, Tooltip, Switch, FormControlLabel
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LoyaltyIcon from "@mui/icons-material/Loyalty";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import SearchIcon from "@mui/icons-material/Search";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import CloseIcon from "@mui/icons-material/Close";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import QrCodeIcon from "@mui/icons-material/QrCode";
import CampaignIcon from "@mui/icons-material/Campaign";
import BarChartIcon from "@mui/icons-material/BarChart";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import StampIcon from "@mui/icons-material/Approval";
import UpgradeIcon from "@mui/icons-material/Upgrade";
import API from "../../api/api";
import { getDropdownValues } from "../../data/dropdownService";

/* ─── Design Tokens ─────────────────────────────────────────── */
const C = {
  bg:       "#F0F2F8",
  surface:  "#FFFFFF",
  navy:     "#0B1437",
  navyMid:  "#1B2B65",
  blue:     "#2152FF",
  blueHov:  "#1A42D4",
  muted:    "#8F9BB3",
  border:   "#E4E8F0",
  text:     "#1B2559",
  sub:      "#A3AED0",
  green:    "#12B76A",
  orange:   "#F79009",
  red:      "#F04438",
  purple:   "#7C3AED",
};

const TIER_META = {
  Bronze:   { color: "#CD7C2F", light: "#FDF1E7", dark: "#7A4718" },
  Silver:   { color: "#718096", light: "#EDF2F7", dark: "#2D3748" },
  Gold:     { color: "#D69E2E", light: "#FFFFF0", dark: "#744210" },
  Platinum: { color: "#805AD5", light: "#FAF5FF", dark: "#44337A" },
};
const DEFAULT_TIER_META = { color: "#2152FF", light: "#EEF2FF", dark: "#1A42D4" };

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px", fontSize: 13,
    fontFamily: "'DM Sans', sans-serif", background: "#F8FAFF",
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: "#A3AED0" },
    "&.Mui-focused fieldset": { borderColor: C.blue, borderWidth: 1.5 },
  },
  "& .MuiInputLabel-root": { fontSize: 13, color: C.muted, fontFamily: "'DM Sans', sans-serif" },
  "& .MuiInputLabel-root.Mui-focused": { color: C.blue },
};

/* ─── Rule Builder Constants ─────────────────────────────────── */
const TRIGGER_OPTIONS = [
  { group: "Purchase",    items: ["First Purchase", "Every Purchase", "Purchase Above Amount", "Specific Product Purchase", "Category Purchase"] },
  { group: "Customer",    items: ["Registration", "Account Activation", "Membership Upgrade", "Membership Renewal"] },
  { group: "Engagement",  items: ["Survey Completion", "Feedback Submission", "Review Submission", "Social Share"] },
  { group: "Special",     items: ["Birthday", "Anniversary", "Festival", "Seasonal Event"] },
];

const CONDITION_FIELDS = [
  { label: "Customer Tier",     value: "customer.tier" },
  { label: "Membership Type",   value: "customer.membership_type" },
  { label: "Visit Count",       value: "customer.visit_count" },
  { label: "Spend Amount",      value: "customer.spend_amount" },
  { label: "Last Visit Date",   value: "customer.last_visit" },
  { label: "Branch Name",       value: "branch.name" },
  { label: "Region",            value: "branch.region" },
  { label: "Product Purchased", value: "product.name" },
  { label: "Product Category",  value: "product.category" },
  { label: "Date",              value: "time.date" },
  { label: "Day of Week",       value: "time.day" },
  { label: "Month",             value: "time.month" },
  { label: "Time Range",        value: "time.range" },
];

const OPERATORS = ["Equals", "Not Equals", "Greater Than", "Less Than", "Contains", "Between"];

const ACTION_OPTIONS = [
  { group: "Loyalty",       items: ["Issue Points", "Issue Stamp", "Upgrade Tier", "Add Bonus Reward"] },
  { group: "Voucher",       items: ["Generate Voucher", "Send Coupon"] },
  { group: "Membership",    items: ["Upgrade Membership", "Extend Membership"] },
  { group: "Communication", items: ["Push Notification", "Email", "SMS", "WhatsApp"] },
  { group: "Engagement",    items: ["Birthday Greeting", "Referral Reward", "Cashback Reward"] },
];

const RULE_CATEGORIES = ["Loyalty", "Voucher", "Membership", "Referral", "Rewards", "Campaign", "Notification", "Birthday", "Anniversary"];

/* ─── Voucher Constants ──────────────────────────────────────── */
const VOUCHER_TYPES = ["Percentage Discount", "Fixed Amount Discount", "Free Item", "Free Delivery"];
const VOUCHER_ELIGIBILITY = ["Customer Tier", "Minimum Spend", "Product Purchase", "Branch"];

/* ─── StatCard ───────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, grad }) {
  const [c1, c2] = grad;
  return (
    <Paper elevation={0} sx={{
      flex: 1, minWidth: 150, borderRadius: "18px", overflow: "hidden",
      background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`,
      p: 2.5, position: "relative",
    }}>
      <Box sx={{ position: "absolute", top: -16, right: -16, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.12)" }} />
      <Box sx={{ width: 38, height: 38, borderRadius: "12px", background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", mb: 1.5 }}>
        <Icon sx={{ color: "#fff", fontSize: 20 }} />
      </Box>
      <Typography sx={{ color: "#fff", fontSize: 24, fontWeight: 800, lineHeight: 1, fontFamily: "'DM Sans', sans-serif" }}>{value}</Typography>
      <Typography sx={{ color: "rgba(255,255,255,0.78)", fontSize: 11, fontWeight: 500, mt: 0.4, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</Typography>
    </Paper>
  );
}

/* ─── SectionLabel ───────────────────────────────────────────── */
const SectionLabel = ({ children }) => (
  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "1px", mb: 1.5, mt: 1 }}>
    {children}
  </Typography>
);

/* ─── TabPanel ───────────────────────────────────────────────── */
function TabPanel({ children, value, index }) {
  return value === index ? <Box sx={{ pt: 3 }}>{children}</Box> : null;
}

/* ═══════════════════════════════════════════════════════════════
   RULE BUILDER COMPONENT
═══════════════════════════════════════════════════════════════ */
function RuleBuilderTab() {
  const EMPTY_RULE = {
    rule_name: "", rule_description: "", rule_category: "Loyalty",
    rule_priority: 1, status: "Active",
    effective_date: "", expiry_date: "",
    trigger: "", logic: "AND",
    conditions: [{ field: "customer.tier", operator: "Equals", value: "", logic: "AND" }],
    actions: [{ type: "Issue Points", value: "" }],
  };

  const [rules, setRules]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [open, setOpen]         = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY_RULE);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snack, setSnack]       = useState({ open: false, msg: "", severity: "success" });

  const load = () => {
    setLoading(true);
    API.get("/LoyaltyRule")
      .then(({ data }) => setRules(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toast = (msg, severity = "success") => setSnack({ open: true, msg, severity });

  const handleOpen = (rec = null) => {
    setEditId(rec ? rec.id : null);
    if (rec) {
      let parsed = { ...rec };
      try { parsed.conditions = JSON.parse(rec.conditions_json || "[]"); } catch { parsed.conditions = [{ field: "customer.tier", operator: "Equals", value: "", logic: "AND" }]; }
      try { parsed.actions    = JSON.parse(rec.actions_json    || "[]"); } catch { parsed.actions    = [{ type: "Issue Points", value: "" }]; }
      setForm(parsed);
    } else {
      setForm(EMPTY_RULE);
    }
    setOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      ...form,
      conditions_json: JSON.stringify(form.conditions),
      actions_json:    JSON.stringify(form.actions),
    };
    setSaving(true);
    try {
      if (editId) await API.put(`/LoyaltyRule/${editId}`, payload);
      else        await API.post("/LoyaltyRule", payload);
      toast(editId ? "Rule updated!" : "Rule created!");
      setOpen(false);
      load();
    } catch { toast("Save failed.", "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await API.delete(`/LoyaltyRule/${deleteTarget.id}`);
      toast("Rule deleted.");
      setDeleteTarget(null);
      load();
    } catch { toast("Delete failed.", "error"); }
    finally { setDeleting(false); }
  };

  /* Condition helpers */
  const addCondition    = () => setForm(p => ({ ...p, conditions: [...p.conditions, { field: "customer.tier", operator: "Equals", value: "", logic: "AND" }] }));
  const removeCondition = (i) => setForm(p => ({ ...p, conditions: p.conditions.filter((_, idx) => idx !== i) }));
  const updateCondition = (i, key, val) => setForm(p => {
    const conds = [...p.conditions];
    conds[i] = { ...conds[i], [key]: val };
    return { ...p, conditions: conds };
  });

  /* Action helpers */
  const addAction    = () => setForm(p => ({ ...p, actions: [...p.actions, { type: "Issue Points", value: "" }] }));
  const removeAction = (i) => setForm(p => ({ ...p, actions: p.actions.filter((_, idx) => idx !== i) }));
  const updateAction = (i, key, val) => setForm(p => {
    const acts = [...p.actions];
    acts[i] = { ...acts[i], [key]: val };
    return { ...p, actions: acts };
  });

  const allTriggers = TRIGGER_OPTIONS.flatMap(g => g.items);
  const allActions  = ACTION_OPTIONS.flatMap(g => g.items);

  const STATUS_CHIP = { Active: { bg: "#D1FAE5", color: "#065F46" }, Inactive: { bg: "#FEE2E2", color: "#991B1B" }, Draft: { bg: "#FEF3C7", color: "#92400E" } };

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>Dynamic Rule Builder</Typography>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted, mt: 0.3 }}>Create no-code business rules: Trigger → Conditions → Actions</Typography>
        </Box>
        <Button startIcon={<AddIcon />} onClick={() => handleOpen()}
          sx={{ bgcolor: C.blue, color: "#fff", borderRadius: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, px: 2.5, py: 1, textTransform: "none", "&:hover": { bgcolor: C.blueHov } }}>
          New Rule
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ textAlign: "center", mt: 6 }}><CircularProgress sx={{ color: C.blue }} /></Box>
      ) : rules.length === 0 ? (
        <Paper elevation={0} sx={{ borderRadius: "18px", p: 6, textAlign: "center", bgcolor: C.surface, border: `1px solid ${C.border}` }}>
          <AccountTreeIcon sx={{ fontSize: 48, color: C.border, mb: 2 }} />
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: C.muted }}>No rules yet</Typography>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.sub, mt: 0.5 }}>Build your first loyalty rule to automate rewards</Typography>
        </Paper>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {rules.map(rule => {
            let conditions = [];
            let actions = [];
            try { conditions = JSON.parse(rule.conditions_json || "[]"); } catch {}
            try { actions    = JSON.parse(rule.actions_json    || "[]"); } catch {}
            const chipCfg = STATUS_CHIP[rule.status] || STATUS_CHIP.Draft;
            return (
              <Paper key={rule.id} elevation={0} sx={{ borderRadius: "16px", p: 2.5, bgcolor: C.surface, border: `1px solid ${C.border}`, "&:hover": { boxShadow: "0 6px 24px rgba(33,82,255,0.08)" }, transition: "box-shadow 0.2s" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                  <Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 0.5 }}>
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 14, color: C.text }}>{rule.rule_name}</Typography>
                      <Box sx={{ px: 1, py: 0.2, borderRadius: "6px", fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", bgcolor: chipCfg.bg, color: chipCfg.color }}>{rule.status}</Box>
                      <Box sx={{ px: 1, py: 0.2, borderRadius: "6px", fontSize: 10, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", bgcolor: "#EEF2FF", color: C.blue }}>{rule.rule_category}</Box>
                    </Box>
                    {rule.rule_description && (
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted }}>{rule.rule_description}</Typography>
                    )}
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    <IconButton size="small" onClick={() => handleOpen(rule)} sx={{ color: C.blue, bgcolor: "#EEF2FF", borderRadius: "8px", p: 0.7, "&:hover": { bgcolor: "#DDE5FF" } }}>
                      <EditOutlinedIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => setDeleteTarget(rule)} sx={{ color: C.red, bgcolor: "#FEF2F2", borderRadius: "8px", p: 0.7, "&:hover": { bgcolor: "#FEE2E2" } }}>
                      <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Box>
                </Box>

                {/* Rule summary: IF → AND/OR → THEN */}
                <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                    <Box sx={{ px: 1.2, py: 0.3, borderRadius: "6px", bgcolor: "#FEF3C7", color: "#92400E", fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>TRIGGER</Box>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.text, fontWeight: 600 }}>{rule.trigger || "—"}</Typography>
                  </Box>
                  <Typography sx={{ color: C.sub, fontSize: 12 }}>→</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                    <Box sx={{ px: 1.2, py: 0.3, borderRadius: "6px", bgcolor: "#EFF6FF", color: "#1D4ED8", fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>IF</Box>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.text }}>{conditions.length} condition{conditions.length !== 1 ? "s" : ""}</Typography>
                  </Box>
                  <Typography sx={{ color: C.sub, fontSize: 12 }}>→</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                    <Box sx={{ px: 1.2, py: 0.3, borderRadius: "6px", bgcolor: "#D1FAE5", color: "#065F46", fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>THEN</Box>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.text }}>{actions.map(a => a.type).join(", ") || "—"}</Typography>
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}

      {/* ── Rule Dialog ── */}
      <Dialog open={open} onClose={() => !saving && setOpen(false)} maxWidth="md" fullWidth
        PaperProps={{ elevation: 0, sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden", display: "flex", flexDirection: "column" } }}>
        {/* Header */}
        <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg, #12234F 0%, #3B5FDB 100%)", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", overflow: "hidden", flexShrink: 0 }}>
          <Box sx={{ position: "absolute", top: -25, right: 60, width: 110, height: 110, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, position: "relative", zIndex: 1 }}>
            <Box sx={{ width: 28, height: 28, borderRadius: "8px", bgcolor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <AccountTreeIcon sx={{ fontSize: 15, color: "#fff" }} />
            </Box>
            <Box>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: "#fff", lineHeight: 1.2 }}>{editId ? "Edit Rule" : "Create Rule"}</Typography>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.65)" }}>Trigger + Conditions + Actions</Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => !saving && setOpen(false)} sx={{ color: "rgba(255,255,255,0.7)", position: "relative", zIndex: 1, "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}><CloseIcon fontSize="small" /></IconButton>
        </Box>

        <DialogContent sx={{ px: 3, py: 2.5 }}>
          {/* Rule Info - strict 2x2 grid */}
          <SectionLabel>Rule Information</SectionLabel>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5, mb: 1.5 }}>
            <TextField size="small" label="Rule Name *" value={form.rule_name} onChange={e => setForm(p => ({ ...p, rule_name: e.target.value }))} fullWidth sx={inputSx} />
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Category</InputLabel>
              <Select value={form.rule_category} label="Category" onChange={e => setForm(p => ({ ...p, rule_category: e.target.value }))}>
                {RULE_CATEGORIES.map(c => <MenuItem key={c} value={c} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{c}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Status</InputLabel>
              <Select value={form.status} label="Status" onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                {["Active", "Inactive", "Draft"].map(s => <MenuItem key={s} value={s} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{s}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField size="small" label="Priority" type="number" value={form.rule_priority} onChange={e => setForm(p => ({ ...p, rule_priority: e.target.value }))} fullWidth sx={inputSx} />
            <TextField size="small" label="Description" value={form.rule_description} onChange={e => setForm(p => ({ ...p, rule_description: e.target.value }))} fullWidth sx={inputSx} sx={{ ...inputSx, gridColumn: "1 / -1" }} />
            <TextField size="small" label="Effective Date" type="date" value={form.effective_date} onChange={e => setForm(p => ({ ...p, effective_date: e.target.value }))} fullWidth sx={inputSx} InputLabelProps={{ shrink: true }} />
            <TextField size="small" label="Expiry Date" type="date" value={form.expiry_date} onChange={e => setForm(p => ({ ...p, expiry_date: e.target.value }))} fullWidth sx={inputSx} InputLabelProps={{ shrink: true }} />
          </Box>

          <Divider sx={{ my: 2, borderColor: C.border, borderStyle: "dashed" }} />

          {/* Trigger */}
          <SectionLabel>Trigger Event</SectionLabel>
          <FormControl size="small" fullWidth sx={{ ...inputSx, mb: 2.5 }}>
            <InputLabel>Select Trigger</InputLabel>
            <Select value={form.trigger} label="Select Trigger" onChange={e => setForm(p => ({ ...p, trigger: e.target.value }))}>
              {TRIGGER_OPTIONS.map(group => [
                <MenuItem key={group.group} disabled sx={{ fontSize: 11, fontWeight: 700, color: C.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.5px" }}>{group.group}</MenuItem>,
                ...group.items.map(item => <MenuItem key={item} value={item} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, pl: 3 }}>{item}</MenuItem>)
              ])}
            </Select>
          </FormControl>

          <Divider sx={{ my: 2, borderColor: C.border, borderStyle: "dashed" }} />

          {/* Conditions */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
            <SectionLabel>Conditions (IF)</SectionLabel>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: C.muted }}>Logic:</Typography>
              {["AND", "OR"].map(l => (
                <Box key={l} onClick={() => setForm(p => ({ ...p, logic: l }))}
                  sx={{ px: 1.5, py: 0.3, borderRadius: "6px", cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                    bgcolor: form.logic === l ? C.blue : C.bg, color: form.logic === l ? "#fff" : C.muted, border: `1px solid ${form.logic === l ? C.blue : C.border}` }}>
                  {l}
                </Box>
              ))}
            </Box>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2, mb: 1.5 }}>
            {form.conditions.map((cond, i) => (
              <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                {i > 0 && (
                  <Box sx={{ px: 1, py: 0.2, borderRadius: "6px", fontSize: 10, fontWeight: 700, bgcolor: "#EEF2FF", color: C.blue, minWidth: 32, textAlign: "center" }}>{form.logic}</Box>
                )}
                <FormControl size="small" sx={{ ...inputSx, flex: 2 }}>
                  <InputLabel>Field</InputLabel>
                  <Select value={cond.field} label="Field" onChange={e => updateCondition(i, "field", e.target.value)}>
                    {CONDITION_FIELDS.map(f => <MenuItem key={f.value} value={f.value} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{f.label}</MenuItem>)}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ ...inputSx, flex: 1.5 }}>
                  <InputLabel>Operator</InputLabel>
                  <Select value={cond.operator} label="Operator" onChange={e => updateCondition(i, "operator", e.target.value)}>
                    {OPERATORS.map(op => <MenuItem key={op} value={op} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{op}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField size="small" label="Value" value={cond.value} onChange={e => updateCondition(i, "value", e.target.value)} sx={{ ...inputSx, flex: 2 }} />
                <IconButton size="small" onClick={() => removeCondition(i)} sx={{ color: C.red, flexShrink: 0 }} disabled={form.conditions.length === 1}>
                  <RemoveCircleOutlineIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            ))}
          </Box>
          <Button size="small" startIcon={<AddCircleOutlineIcon />} onClick={addCondition}
            sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, color: C.blue, textTransform: "none", borderRadius: "8px", mb: 1 }}>
            Add Condition
          </Button>

          <Divider sx={{ my: 2, borderColor: C.border, borderStyle: "dashed" }} />

          {/* Actions */}
          <SectionLabel>Actions (THEN)</SectionLabel>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2, mb: 1.5 }}>
            {form.actions.map((act, i) => (
              <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <FormControl size="small" sx={{ ...inputSx, flex: 2 }}>
                  <InputLabel>Action Type</InputLabel>
                  <Select value={act.type} label="Action Type" onChange={e => updateAction(i, "type", e.target.value)}>
                    {ACTION_OPTIONS.map(group => [
                      <MenuItem key={group.group} disabled sx={{ fontSize: 11, fontWeight: 700, color: C.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.5px" }}>{group.group}</MenuItem>,
                      ...group.items.map(item => <MenuItem key={item} value={item} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, pl: 3 }}>{item}</MenuItem>)
                    ])}
                  </Select>
                </FormControl>
                <TextField size="small" label="Value / Parameter" value={act.value} onChange={e => updateAction(i, "value", e.target.value)} sx={{ ...inputSx, flex: 2 }} placeholder="e.g. 10 pts / GOLD / etc." />
                <IconButton size="small" onClick={() => removeAction(i)} sx={{ color: C.red, flexShrink: 0 }} disabled={form.actions.length === 1}>
                  <RemoveCircleOutlineIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            ))}
          </Box>
          <Button size="small" startIcon={<AddCircleOutlineIcon />} onClick={addAction}
            sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, color: C.blue, textTransform: "none", borderRadius: "8px" }}>
            Add Action
          </Button>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
          <Button onClick={() => !saving && setOpen(false)} disabled={saving} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", color: C.muted, borderRadius: "11px", px: 2.5, border: `1px solid ${C.border}` }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}
            sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textTransform: "none", bgcolor: C.blue, borderRadius: "11px", px: 3, boxShadow: "0 4px 16px rgba(33,82,255,0.35)", "&:hover": { bgcolor: C.blueHov }, minWidth: 130 }}>
            {saving ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />{editId ? "Saving..." : "Creating..."}</> : (editId ? "Save Changes" : "Create Rule")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ elevation: 0, sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden" } }}>
        <Box sx={{ background: "linear-gradient(135deg, #7F1D1D 0%, #F04438 100%)", px: 3, pt: 3, pb: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: "10px", bgcolor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <WarningAmberRoundedIcon sx={{ fontSize: 18, color: "#fff" }} />
            </Box>
            <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: "#fff" }}>Delete Rule?</Typography>
          </Box>
          <IconButton size="small" onClick={() => !deleting && setDeleteTarget(null)} sx={{ color: "rgba(255,255,255,0.7)", "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}><CloseIcon fontSize="small" /></IconButton>
        </Box>
        <DialogContent sx={{ px: 3, pt: 2.5, pb: 1, textAlign: "center" }}>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.muted }}>This will permanently remove <Box component="span" sx={{ fontWeight: 700, color: C.text }}>"{deleteTarget?.rule_name}"</Box>. This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1, justifyContent: "center" }}>
          <Button onClick={() => !deleting && setDeleteTarget(null)} disabled={deleting} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", color: C.muted, borderRadius: "11px", px: 2.5, flex: 1, border: `1px solid ${C.border}` }}>Keep it</Button>
          <Button variant="contained" onClick={handleDelete} disabled={deleting}
            sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textTransform: "none", bgcolor: C.red, borderRadius: "11px", px: 3, flex: 1, "&:hover": { bgcolor: "#C8312A" } }}>
            {deleting ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />Deleting...</> : "Yes, Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VOUCHER MODULE COMPONENT
═══════════════════════════════════════════════════════════════ */
function VoucherTab() {
  const EMPTY = {
    voucher_name: "", voucher_code: "", discount_type: "Percentage Discount",
    discount_value: "", expiry_date: "", eligibility_type: "Customer Tier",
    eligibility_value: "", min_spend: "", status: "Active", issued_count: 0, redeemed_count: 0,
  };

  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [open, setOpen]         = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snack, setSnack]       = useState({ open: false, msg: "", severity: "success" });

  const load = () => {
    setLoading(true);
    API.get("/Voucher")
      .then(({ data }) => setVouchers(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toast = (msg, sev = "success") => setSnack({ open: true, msg, severity: sev });

  const handleOpen = (rec = null) => {
    setEditId(rec ? rec.id : null);
    setForm(rec ? { ...rec } : EMPTY);
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editId) await API.put(`/Voucher/${editId}`, form);
      else        await API.post("/Voucher", form);
      toast(editId ? "Voucher updated!" : "Voucher created!");
      setOpen(false);
      load();
    } catch { toast("Save failed.", "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await API.delete(`/Voucher/${deleteTarget.id}`);
      toast("Voucher deleted.");
      setDeleteTarget(null);
      load();
    } catch { toast("Delete failed.", "error"); }
    finally { setDeleting(false); }
  };

  const ff = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const TYPE_CHIP = {
    "Percentage Discount":  { bg: "#D1FAE5", color: "#065F46" },
    "Fixed Amount Discount": { bg: "#DBEAFE", color: "#1D4ED8" },
    "Free Item":             { bg: "#F5F3FF", color: "#6D28D9" },
    "Free Delivery":         { bg: "#FEF3C7", color: "#92400E" },
  };

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>Voucher Management</Typography>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted, mt: 0.3 }}>Create and manage discount vouchers for customers</Typography>
        </Box>
        <Button startIcon={<AddIcon />} onClick={() => handleOpen()}
          sx={{ bgcolor: C.blue, color: "#fff", borderRadius: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, px: 2.5, py: 1, textTransform: "none", "&:hover": { bgcolor: C.blueHov } }}>
          New Voucher
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ textAlign: "center", mt: 6 }}><CircularProgress sx={{ color: C.blue }} /></Box>
      ) : vouchers.length === 0 ? (
        <Paper elevation={0} sx={{ borderRadius: "18px", p: 6, textAlign: "center", bgcolor: C.surface, border: `1px solid ${C.border}` }}>
          <CardGiftcardIcon sx={{ fontSize: 48, color: C.border, mb: 2 }} />
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: C.muted }}>No vouchers yet</Typography>
        </Paper>
      ) : (
        <Paper elevation={0} sx={{ borderRadius: "18px", bgcolor: C.surface, border: `1px solid ${C.border}`, overflow: "hidden" }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {["Voucher Name", "Code", "Type", "Discount", "Eligibility", "Issued/Redeemed", "Expiry", "Status", ""].map(h => (
                    <TableCell key={h} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: `1px solid ${C.border}`, py: 1.5 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {vouchers.map(v => {
                  const tc = TYPE_CHIP[v.discount_type] || { bg: "#EEF2FF", color: C.blue };
                  return (
                    <TableRow key={v.id} sx={{ "&:hover": { bgcolor: "#F8FAFF" } }}>
                      <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: C.text }}>{v.voucher_name}</TableCell>
                      <TableCell><Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontFamily: "monospace", fontSize: 12, fontWeight: 700, bgcolor: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE" }}>{v.voucher_code}</Box></TableCell>
                      <TableCell><Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700, bgcolor: tc.bg, color: tc.color, fontFamily: "'DM Sans', sans-serif" }}>{v.discount_type}</Box></TableCell>
                      <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: C.text }}>{v.discount_value}</TableCell>
                      <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted }}>{v.eligibility_type}: {v.eligibility_value}</TableCell>
                      <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.text }}>{v.issued_count || 0} / {v.redeemed_count || 0}</TableCell>
                      <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted }}>{v.expiry_date || "—"}</TableCell>
                      <TableCell>
                        <Box component="span" sx={{ px: 1, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                          bgcolor: v.status === "Active" ? "#D1FAE5" : "#FEE2E2",
                          color: v.status === "Active" ? "#065F46" : "#991B1B" }}>{v.status}</Box>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          <IconButton size="small" onClick={() => handleOpen(v)} sx={{ color: C.blue, bgcolor: "#EEF2FF", borderRadius: "8px", p: 0.7 }}><EditOutlinedIcon sx={{ fontSize: 15 }} /></IconButton>
                          <IconButton size="small" onClick={() => setDeleteTarget(v)} sx={{ color: C.red, bgcolor: "#FEF2F2", borderRadius: "8px", p: 0.7 }}><DeleteOutlineIcon sx={{ fontSize: 15 }} /></IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Add/Edit Voucher Dialog */}
      <Dialog open={open} onClose={() => !saving && setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ elevation: 0, sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden", display: "flex", flexDirection: "column" } }}>
        {/* Header */}
        <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg, #1A2E6C 0%, #7C3AED 100%)", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", overflow: "hidden", flexShrink: 0 }}>
          <Box sx={{ position: "absolute", top: -15, right: -10, width: 70, height: 70, borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, position: "relative", zIndex: 1 }}>
            <Box sx={{ width: 28, height: 28, borderRadius: "8px", bgcolor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CardGiftcardIcon sx={{ fontSize: 15, color: "#fff" }} />
            </Box>
            <Box>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: "#fff", lineHeight: 1.2 }}>{editId ? "Edit Voucher" : "New Voucher"}</Typography>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.65)" }}>{editId ? "Update voucher details" : "Create a new discount voucher"}</Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => !saving && setOpen(false)} sx={{ color: "rgba(255,255,255,0.7)", position: "relative", zIndex: 1, "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}><CloseIcon fontSize="small" /></IconButton>
        </Box>
        <DialogContent sx={{ px: 3, py: 2.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <TextField size="small" label="Voucher Name *" value={form.voucher_name} onChange={ff("voucher_name")} fullWidth sx={inputSx} />
            <TextField size="small" label="Voucher Code" value={form.voucher_code} onChange={ff("voucher_code")} fullWidth sx={inputSx} />
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Discount Type</InputLabel>
              <Select value={form.discount_type} label="Discount Type" onChange={ff("discount_type")}>
                {VOUCHER_TYPES.map(t => <MenuItem key={t} value={t} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{t}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField size="small" label="Discount Value" value={form.discount_value} onChange={ff("discount_value")} fullWidth sx={inputSx} placeholder="e.g. 20% or ₹150" />
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Eligibility Type</InputLabel>
              <Select value={form.eligibility_type} label="Eligibility Type" onChange={ff("eligibility_type")}>
                {VOUCHER_ELIGIBILITY.map(e => <MenuItem key={e} value={e} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{e}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField size="small" label="Eligibility Value" value={form.eligibility_value} onChange={ff("eligibility_value")} fullWidth sx={inputSx} placeholder="e.g. Gold / ₹500" />
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <TextField size="small" label="Min Spend (₹)" type="number" value={form.min_spend} onChange={ff("min_spend")} fullWidth sx={inputSx} />
            <TextField size="small" label="Expiry Date" type="date" value={form.expiry_date} onChange={ff("expiry_date")} fullWidth sx={inputSx} InputLabelProps={{ shrink: true }} />
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Status</InputLabel>
              <Select value={form.status} label="Status" onChange={ff("status")}>
                {["Active", "Inactive", "Expired"].map(s => <MenuItem key={s} value={s} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{s}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField size="small" label="Issued Count" type="number" value={form.issued_count} onChange={ff("issued_count")} fullWidth sx={inputSx} />
            <TextField size="small" label="Redeemed Count" type="number" value={form.redeemed_count} onChange={ff("redeemed_count")} fullWidth sx={inputSx} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => !saving && setOpen(false)} disabled={saving} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", color: C.muted, borderRadius: "11px", px: 2.5, border: `1px solid ${C.border}` }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textTransform: "none", bgcolor: C.blue, borderRadius: "11px", px: 3, "&:hover": { bgcolor: C.blueHov }, minWidth: 140 }}>
            {saving ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />{editId ? "Saving..." : "Creating..."}</> : (editId ? "Save Changes" : "Create Voucher")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ elevation: 0, sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden" } }}>
        <Box sx={{ background: "linear-gradient(135deg, #7F1D1D 0%, #F04438 100%)", px: 3, pt: 3, pb: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: "10px", bgcolor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <WarningAmberRoundedIcon sx={{ fontSize: 18, color: "#fff" }} />
            </Box>
            <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: "#fff" }}>Delete Voucher?</Typography>
          </Box>
          <IconButton size="small" onClick={() => !deleting && setDeleteTarget(null)} sx={{ color: "rgba(255,255,255,0.7)", "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}><CloseIcon fontSize="small" /></IconButton>
        </Box>
        <DialogContent sx={{ px: 3, pt: 2.5, pb: 1, textAlign: "center" }}>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.muted }}>This will permanently remove <Box component="span" sx={{ fontWeight: 700, color: C.text }}>"{deleteTarget?.voucher_name}"</Box>. This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1, justifyContent: "center" }}>
          <Button onClick={() => !deleting && setDeleteTarget(null)} disabled={deleting} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, textTransform: "none", color: C.muted, borderRadius: "11px", px: 2.5, flex: 1, border: `1px solid ${C.border}` }}>Keep it</Button>
          <Button variant="contained" onClick={handleDelete} disabled={deleting} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, textTransform: "none", bgcolor: C.red, borderRadius: "11px", px: 3, flex: 1, "&:hover": { bgcolor: "#C8312A" } }}>
            {deleting ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />Deleting...</> : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: "12px", fontWeight: 600 }}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ANALYTICS TAB
═══════════════════════════════════════════════════════════════ */
function AnalyticsTab({ records }) {
  const ledger   = records.filter(r => r.loyalty_id);
  const tierRules = records.filter(r => r.tier_name && !r.loyalty_id);

  const tierBreakdown = tierRules.map(tier => {
    const members = ledger.filter(l => l.current_tier === tier.tier_name).length;
    const points  = ledger.filter(l => l.current_tier === tier.tier_name).reduce((a, b) => a + (b.points_balance || 0), 0);
    const meta    = TIER_META[tier.tier_name] || DEFAULT_TIER_META;
    return { ...tier, members, points, meta };
  });

  const totalMembers  = ledger.length;
  const totalPoints   = records.reduce((a, b) => a + (b.points_balance  || 0), 0);
  const totalEarned   = records.reduce((a, b) => a + (b.points_earned   || 0), 0);
  const totalRedeemed = records.reduce((a, b) => a + (b.points_redeemed || 0), 0);
  const redemRate     = totalEarned ? Math.round((totalRedeemed / totalEarned) * 100) : 0;

  return (
    <>
      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: C.text, mb: 3 }}>Analytics & Performance</Typography>

      {/* KPI Row */}
      <Grid container spacing={2} mb={3}>
        {[
          { label: "Total Members",    value: totalMembers,                        color: C.blue  },
          { label: "Points Issued",    value: totalEarned.toLocaleString(),        color: C.orange },
          { label: "Points Redeemed",  value: totalRedeemed.toLocaleString(),      color: C.green  },
          { label: "Redemption Rate",  value: `${redemRate}%`,                    color: C.purple },
          { label: "Active Tiers",     value: tierRules.length,                    color: C.navy   },
        ].map(kpi => (
          <Grid item xs={6} sm={4} md key={kpi.label}>
            <Paper elevation={0} sx={{ borderRadius: "16px", p: 2.5, bgcolor: C.surface, border: `1px solid ${C.border}`, textAlign: "center" }}>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 28, color: kpi.color, lineHeight: 1 }}>{kpi.value}</Typography>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted, mt: 0.5 }}>{kpi.label}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Tier Breakdown */}
      {tierBreakdown.length > 0 && (
        <>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: C.text, mb: 1.5 }}>Tier Breakdown</Typography>
          <Grid container spacing={2} mb={3}>
            {tierBreakdown.map(tier => (
              <Grid item xs={12} sm={6} md={3} key={tier.id}>
                <Paper elevation={0} sx={{ borderRadius: "16px", p: 2.5, bgcolor: C.surface, border: `1px solid ${C.border}`, borderTop: `3px solid ${tier.meta.color}` }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                    <Box sx={{ px: 1.2, py: 0.3, borderRadius: "8px", bgcolor: tier.meta.light, color: tier.meta.dark, fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
                      {tier.tier_name}
                    </Box>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted, fontWeight: 600 }}>{tier.members} members</Typography>
                  </Box>
                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: "0.5px" }}>Points Balance</Typography>
                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 20, color: C.text }}>{tier.points.toLocaleString()}</Typography>
                  <Box sx={{ mt: 1.5, display: "flex", gap: 3 }}>
                    <Box>
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: C.muted }}>Earn Rate</Typography>
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: C.text }}>{tier.earn_rate} pts/₹100</Typography>
                    </Box>
                    <Box>
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: C.muted }}>Redeem</Typography>
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: C.text }}>{tier.redeem_rate} pts/₹100</Typography>
                    </Box>
                  </Box>
                  {/* mini progress bar */}
                  <Box sx={{ mt: 1.5 }}>
                    <Box sx={{ height: 5, borderRadius: 4, bgcolor: C.bg, overflow: "hidden" }}>
                      <Box sx={{ width: totalMembers ? `${Math.round((tier.members / totalMembers) * 100)}%` : "0%", height: "100%", background: tier.meta.color, borderRadius: 4, transition: "width 0.6s" }} />
                    </Box>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: C.muted, mt: 0.5 }}>
                      {totalMembers ? Math.round((tier.members / totalMembers) * 100) : 0}% of members
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {/* Redemption Rate Bar */}
      <Paper elevation={0} sx={{ borderRadius: "18px", p: 2.5, bgcolor: C.surface, border: `1px solid ${C.border}` }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: C.text }}>Overall Redemption Rate</Typography>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: C.blue }}>{redemRate}%</Typography>
        </Box>
        <Box sx={{ bgcolor: C.bg, borderRadius: 99, height: 10, overflow: "hidden" }}>
          <Box sx={{ width: `${redemRate}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${C.blue}, #21D4FD)`, transition: "width 0.8s" }} />
        </Box>
        <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted, mt: 0.8 }}>
          {totalRedeemed.toLocaleString()} redeemed out of {totalEarned.toLocaleString()} earned points
        </Typography>
      </Paper>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function LoyaltyProgram() {
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  /* Program Setup state */
  const [open, setOpen]         = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState({
    tier_name: "", tier_color: "#CD7C2F", spend_min: 0, spend_max: 4999,
    earn_rate: 2, redeem_rate: 5, expiry_months: 12,
    loyalty_id: "", contact_name: "", contact_id: "", current_tier: "",
    points_balance: 0, points_earned: 0, points_redeemed: 0,
  });
  const [filter, setFilter]       = useState("All");
  const [search, setSearch]       = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snack, setSnack]         = useState({ open: false, msg: "", severity: "success" });
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [syncing, setSyncing]     = useState(false);
  const [lastSync, setLastSync]   = useState(null);
  const [contacts, setContacts]   = useState([]);

  const tierNames = getDropdownValues("TIER_NAME_");

  useEffect(() => {
    API.get("/Contact").then(({ data }) => setContacts(data || [])).catch(() => {});
  }, []);

  const load = () => {
    setLoading(true);
    API.get("/LoyaltyProgram")
      .then(({ data }) => setRecords(data || []))
      .catch(() => setSnack({ open: true, msg: "Failed to load loyalty data", severity: "error" }))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data } = await API.post("/loyalty/sync");
      setLastSync(data);
      setSnack({ open: true, msg: `Sync done — ${data.created} created, ${data.updated} updated`, severity: "success" });
      load();
    } catch {
      setSnack({ open: true, msg: "Sync failed.", severity: "error" });
    } finally { setSyncing(false); }
  };

  const handleOpen = (rec = null) => {
    setEditId(rec ? rec.id : null);
    setForm(rec ? { ...rec } : { tier_name: tierNames[0] || "", current_tier: tierNames[0] || "", tier_color: "#CD7C2F", spend_min: 0, spend_max: 4999, earn_rate: 2, redeem_rate: 5, expiry_months: 12, loyalty_id: "", contact_name: "", contact_id: "", points_balance: 0, points_earned: 0, points_redeemed: 0 });
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editId) await API.put(`/LoyaltyProgram/${editId}`, form);
      else        await API.post("/LoyaltyProgram", form);
      setSnack({ open: true, msg: editId ? "Record updated!" : "Record created!", severity: "success" });
      setOpen(false);
      load();
    } catch { setSnack({ open: true, msg: "Save failed.", severity: "error" }); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await API.delete(`/LoyaltyProgram/${deleteTarget.id}`);
      setSnack({ open: true, msg: "Record deleted.", severity: "success" });
      setDeleteTarget(null);
      load();
    } catch { setSnack({ open: true, msg: "Delete failed.", severity: "error" }); }
    finally { setDeleting(false); }
  };

  const ff = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const tierRules = records.filter(r => r.tier_name && !r.loyalty_id);
  const ledger    = records.filter(r => r.loyalty_id);
  const FILTERS   = ["All", ...tierNames];

  const totalEarned   = records.reduce((a, b) => a + (b.points_earned   || 0), 0);
  const totalRedeemed = records.reduce((a, b) => a + (b.points_redeemed || 0), 0);
  const redemptionRate = totalEarned ? Math.round((totalRedeemed / totalEarned) * 100) : 0;

  const filteredLedger = ledger.filter(r => {
    const matchTier   = filter === "All" || r.current_tier === filter;
    const matchSearch = !search || [r.loyalty_id, r.contact_name].join(" ").toLowerCase().includes(search.toLowerCase());
    return matchTier && matchSearch;
  });

  /* Tab config */
  const TABS = [
    { label: "Program Setup",  icon: <LoyaltyIcon sx={{ fontSize: 16 }} /> },
    { label: "Rule Builder",   icon: <AccountTreeIcon sx={{ fontSize: 16 }} /> },
    { label: "Vouchers",       icon: <CardGiftcardIcon sx={{ fontSize: 16 }} /> },
    { label: "Analytics",      icon: <BarChartIcon sx={{ fontSize: 16 }} /> },
  ];

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      <Box sx={{ minHeight: "100vh", bgcolor: C.bg, fontFamily: "'DM Sans', sans-serif" }}>

        {/* ── Header ── */}
        <Box sx={{ background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyMid} 100%)`, px: { xs: 2, md: 4 }, pt: 2.5, pb: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ width: 42, height: 42, borderRadius: "13px", background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.18)" }}>
                <LoyaltyIcon sx={{ color: "#fff", fontSize: 22 }} />
              </Box>
              <Box>
                <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 18, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.2 }}>Loyalty Program</Typography>
                <Typography sx={{ color: "rgba(255,255,255,0.55)", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>Dynamic Loyalty & Rewards Platform</Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
              {lastSync && <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)" }}>Last sync: +{lastSync.created} / +{lastSync.updated}</Typography>}
              <Button onClick={handleSync} disabled={syncing}
                startIcon={syncing ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : <Box component="span" sx={{ fontSize: 16, lineHeight: 1 }}>⟳</Box>}
                sx={{ bgcolor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.22)", color: "#fff", borderRadius: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, px: 2, py: 1, textTransform: "none", "&:hover": { bgcolor: "rgba(255,255,255,0.2)" }, "&:disabled": { opacity: 0.6, color: "#fff" } }}>
                {syncing ? "Syncing..." : "Sync Now"}
              </Button>
              {activeTab === 0 && (
                <Button startIcon={<AddIcon />} onClick={() => handleOpen()}
                  sx={{ bgcolor: C.blue, color: "#fff", borderRadius: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, px: 2.5, py: 1, textTransform: "none", "&:hover": { bgcolor: C.blueHov }, boxShadow: "0 4px 20px rgba(33,82,255,0.4)" }}>
                  New Record
                </Button>
              )}
            </Box>
          </Box>

          {/* Tabs */}
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}
            sx={{
              "& .MuiTab-root": { color: "rgba(255,255,255,0.55)", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", minHeight: 42, py: 1 },
              "& .Mui-selected":  { color: "#fff !important" },
              "& .MuiTabs-indicator": { backgroundColor: "#fff", height: 2.5, borderRadius: "2px 2px 0 0" },
            }}>
            {TABS.map((t, i) => (
              <Tab key={i} label={t.label} icon={t.icon} iconPosition="start" />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ px: { xs: 2, md: 4 }, py: 3, maxWidth: 1300, mx: "auto" }}>

          {/* ══ TAB 0: Program Setup ══ */}
          <TabPanel value={activeTab} index={0}>
            {/* Stat Cards */}
            <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
              <StatCard icon={PeopleOutlineIcon} label="Total Members"         value={ledger.length}                    grad={["#4776E6","#8E54E9"]} />
              <StatCard icon={StarBorderIcon}     label="Points in Circulation" value={records.reduce((a,b)=>a+(b.points_balance||0),0).toLocaleString()} grad={["#F7971E","#FFD200"]} />
              <StatCard icon={LoyaltyIcon}        label="Total Redeemed"        value={totalRedeemed.toLocaleString()}   grad={["#11998e","#38ef7d"]} />
              <StatCard icon={TrendingUpIcon}     label="Redemption Rate"       value={`${redemptionRate}%`}            grad={["#ee0979","#ff6a00"]} />
              <StatCard icon={LayersOutlinedIcon} label="Active Tiers"          value={tierRules.length}                 grad={["#2152FF","#21D4FD"]} />
            </Box>

            {/* Redemption Bar */}
            <Paper elevation={0} sx={{ borderRadius: "18px", p: 2.5, mb: 3, bgcolor: C.surface }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: C.text }}>Redemption Rate</Typography>
                <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: C.blue }}>{redemptionRate}%</Typography>
              </Box>
              <Box sx={{ bgcolor: C.bg, borderRadius: 99, height: 7, overflow: "hidden" }}>
                <Box sx={{ width: `${redemptionRate}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${C.blue}, #21D4FD)`, transition: "width 0.6s" }} />
              </Box>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted, mt: 0.8 }}>
                {totalRedeemed.toLocaleString()} redeemed out of {totalEarned.toLocaleString()} earned
              </Typography>
            </Paper>

            {loading ? (
              <Box sx={{ textAlign: "center", mt: 8 }}><CircularProgress sx={{ color: C.blue }} /></Box>
            ) : (
              <>
                {/* Tier Config Cards */}
                {tierRules.length > 0 && (
                  <Box mb={3}>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: C.text, mb: 1.5 }}>Tier Configuration</Typography>
                    <Grid container spacing={2}>
                      {tierRules.map(tier => {
                        const meta = TIER_META[tier.tier_name] || DEFAULT_TIER_META;
                        return (
                          <Grid item xs={12} sm={6} md={3} key={tier.id}>
                            <Paper elevation={0} sx={{ borderRadius: "18px", p: 2.5, bgcolor: C.surface, border: `1px solid ${C.border}`, borderTop: `3px solid ${meta.color}`, "&:hover": { boxShadow: "0 8px 30px rgba(33,82,255,0.08)" }, transition: "box-shadow 0.2s" }}>
                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                                <Box sx={{ px: 1.2, py: 0.3, borderRadius: "8px", bgcolor: meta.light, color: meta.dark, fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{tier.tier_name}</Box>
                                <Box sx={{ display: "flex" }}>
                                  <IconButton size="small" onClick={() => handleOpen(tier)} sx={{ color: C.blue }}><EditOutlinedIcon sx={{ fontSize: 16 }} /></IconButton>
                                  <IconButton size="small" onClick={() => setDeleteTarget(tier)} sx={{ color: C.red }}><DeleteOutlineIcon sx={{ fontSize: 16 }} /></IconButton>
                                </Box>
                              </Box>
                              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: "0.5px" }}>Spend Range</Typography>
                              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: C.text, mb: 1.5 }}>
                                ₹{Number(tier.spend_min||0).toLocaleString()} {tier.spend_max ? `— ₹${Number(tier.spend_max).toLocaleString()}` : "+"}
                              </Typography>
                              <Box sx={{ display: "flex", gap: 3 }}>
                                <Box>
                                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: C.muted }}>Earn / ₹100</Typography>
                                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: C.text }}>{tier.earn_rate} pts</Typography>
                                </Box>
                                <Box>
                                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: C.muted }}>Expiry</Typography>
                                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: C.text }}>{tier.expiry_months} mo</Typography>
                                </Box>
                              </Box>
                            </Paper>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>
                )}

                {/* Member Ledger */}
                <Paper elevation={0} sx={{ borderRadius: "18px", bgcolor: C.surface, p: 2.5, border: `1px solid ${C.border}` }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 1.5 }}>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: C.text }}>Member Ledger</Typography>
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                      <Box sx={{ display: "flex", gap: 0.8, bgcolor: C.bg, borderRadius: "12px", p: 0.5 }}>
                        {FILTERS.map(f => (
                          <Box key={f} onClick={() => setFilter(f)}
                            sx={{ px: 1.5, py: 0.5, borderRadius: "9px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 12, transition: "all 0.15s",
                              ...(filter === f ? { bgcolor: C.blue, color: "#fff", boxShadow: "0 2px 8px rgba(33,82,255,0.3)" } : { color: C.muted, "&:hover": { color: C.text } }) }}>
                            {f}
                          </Box>
                        ))}
                      </Box>
                      <TextField size="small" placeholder="Search ID, name..." value={search} onChange={e => setSearch(e.target.value)}
                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: C.muted }} /></InputAdornment> }}
                        sx={{ width: 220, "& .MuiOutlinedInput-root": { borderRadius: "12px", fontSize: 13, fontFamily: "'DM Sans', sans-serif", background: C.bg, "& fieldset": { borderColor: "transparent" }, "&:hover fieldset": { borderColor: C.border }, "&.Mui-focused fieldset": { borderColor: C.blue } } }} />
                    </Box>
                  </Box>

                  {filteredLedger.length === 0 ? (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                      <LoyaltyIcon sx={{ fontSize: 40, color: C.border, mb: 1.5 }} />
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: C.muted, fontSize: 14 }}>No records found</Typography>
                    </Box>
                  ) : (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            {["Loyalty ID", "Member Name", "Tier", "Balance", "Earned", "Redeemed", ""].map((h, i) => (
                              <TableCell key={i} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.6px", borderBottom: `1px solid ${C.border}`, pb: 1.5 }}>{h}</TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredLedger.map(row => {
                            const meta = TIER_META[row.current_tier] || DEFAULT_TIER_META;
                            return (
                              <TableRow key={row.id} sx={{ "&:last-child td": { border: 0 }, "&:hover": { bgcolor: "#F8FAFF" }, transition: "background 0.15s" }}>
                                <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, color: C.blue }}>{row.loyalty_id}</TableCell>
                                <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, color: C.text }}>{row.contact_name}</TableCell>
                                <TableCell>
                                  <Box sx={{ display: "inline-flex", alignItems: "center", px: 1.2, py: 0.4, borderRadius: "8px", bgcolor: meta.light, color: meta.dark, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
                                    {row.current_tier}
                                  </Box>
                                </TableCell>
                                <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 13, color: C.text }}>{Number(row.points_balance||0).toLocaleString()}</TableCell>
                                <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.sub }}>{Number(row.points_earned||0).toLocaleString()}</TableCell>
                                <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.sub }}>{Number(row.points_redeemed||0).toLocaleString()}</TableCell>
                                <TableCell align="right">
                                  <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                                    <IconButton size="small" onClick={() => handleOpen(row)} sx={{ color: C.blue, bgcolor: "#EEF2FF", borderRadius: "8px", p: 0.7, "&:hover": { bgcolor: "#DDE5FF" } }}><EditOutlinedIcon sx={{ fontSize: 15 }} /></IconButton>
                                    <IconButton size="small" onClick={() => setDeleteTarget(row)} sx={{ color: C.red, bgcolor: "#FEF2F2", borderRadius: "8px", p: 0.7, "&:hover": { bgcolor: "#FEE2E2" } }}><DeleteOutlineIcon sx={{ fontSize: 15 }} /></IconButton>
                                  </Box>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Paper>
              </>
            )}
          </TabPanel>

          {/* ══ TAB 1: Rule Builder ══ */}
          <TabPanel value={activeTab} index={1}>
            <RuleBuilderTab />
          </TabPanel>

          {/* ══ TAB 2: Vouchers ══ */}
          <TabPanel value={activeTab} index={2}>
            <VoucherTab />
          </TabPanel>

          {/* ══ TAB 3: Analytics ══ */}
          <TabPanel value={activeTab} index={3}>
            <AnalyticsTab records={records} />
          </TabPanel>
        </Box>
      </Box>

      {/* ── Add/Edit Dialog ── */}
      <Dialog open={open} onClose={() => !saving && setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ elevation: 0, sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden", display: "flex", flexDirection: "column" } }}>
        {/* Header */}
        <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg, #1B2B65 0%, #2152FF 100%)", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", overflow: "hidden", flexShrink: 0 }}>
          <Box sx={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, position: "relative", zIndex: 1 }}>
            <Box sx={{ width: 28, height: 28, borderRadius: "8px", bgcolor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <LoyaltyIcon sx={{ fontSize: 15, color: "#fff" }} />
            </Box>
            <Box>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: "#fff", lineHeight: 1.2 }}>{editId ? "Edit Record" : "Add New Record"}</Typography>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.65)" }}>{editId ? "Update loyalty tier or member details" : "Create tier rule or member ledger entry"}</Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => !saving && setOpen(false)} sx={{ color: "rgba(255,255,255,0.7)", position: "relative", zIndex: 1, "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}><CloseIcon fontSize="small" /></IconButton>
        </Box>
        <DialogContent sx={{ px: 3, py: 2.5, display: "flex", flexDirection: "column", gap: 0 }}>
          <SectionLabel>Tier Settings</SectionLabel>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 2.5 }}>
            <FormControl size="small" fullWidth sx={inputSx}>
              <InputLabel>Tier Name</InputLabel>
              <Select value={form.tier_name || ""} label="Tier Name" onChange={ff("tier_name")}>
                {tierNames.map(t => <MenuItem key={t} value={t} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{t}</MenuItem>)}
              </Select>
            </FormControl>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <TextField size="small" label="Spend Min (₹)" type="number" value={form.spend_min ?? ""} onChange={ff("spend_min")} fullWidth sx={inputSx} />
              <TextField size="small" label="Spend Max (₹)" type="number" value={form.spend_max ?? ""} onChange={ff("spend_max")} fullWidth sx={inputSx} />
            </Box>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <TextField size="small" label="Earn Rate (pts/₹100)" type="number" value={form.earn_rate ?? ""} onChange={ff("earn_rate")} fullWidth sx={inputSx} />
              <TextField size="small" label="Redeem Rate (pts/₹100)" type="number" value={form.redeem_rate ?? ""} onChange={ff("redeem_rate")} fullWidth sx={inputSx} />
            </Box>
            <TextField size="small" label="Expiry (months)" type="number" value={form.expiry_months ?? ""} onChange={ff("expiry_months")} fullWidth sx={inputSx} />
          </Box>
          <Box sx={{ borderTop: `1px dashed ${C.border}`, pt: 2 }}>
            <SectionLabel>Member Ledger (optional)</SectionLabel>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <TextField size="small" label="Loyalty ID" value={form.loyalty_id ?? ""} onChange={ff("loyalty_id")} fullWidth sx={inputSx} />
                <FormControl size="small" fullWidth sx={inputSx}>
                  <InputLabel>Select Contact</InputLabel>
                  <Select value={form.contact_id ?? ""} label="Select Contact"
                    onChange={e => {
                      const c = contacts.find(x => String(x.id) === String(e.target.value));
                      setForm(p => ({ ...p, contact_id: String(e.target.value), contact_name: c ? `${c.first_name||""} ${c.last_name||""}`.trim() : "", current_tier: c?.loyalty_tier || p.current_tier }));
                    }}>
                    {contacts.map(c => (
                      <MenuItem key={c.id} value={String(c.id)} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
                        {`${c.first_name||""} ${c.last_name||""}`.trim() || c.email} {c.loyalty_tier ? `· ${c.loyalty_tier}` : ""}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <TextField size="small" label="Points Balance" type="number" value={form.points_balance ?? ""} onChange={ff("points_balance")} fullWidth sx={inputSx} />
                <TextField size="small" label="Points Earned"  type="number" value={form.points_earned  ?? ""} onChange={ff("points_earned")}  fullWidth sx={inputSx} />
                <TextField size="small" label="Points Redeemed" type="number" value={form.points_redeemed ?? ""} onChange={ff("points_redeemed")} fullWidth sx={inputSx} />
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
          <Button onClick={() => !saving && setOpen(false)} disabled={saving} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", color: C.muted, borderRadius: "11px", px: 2.5, border: `1px solid ${C.border}` }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textTransform: "none", bgcolor: C.blue, borderRadius: "11px", px: 3, boxShadow: "0 4px 16px rgba(33,82,255,0.35)", "&:hover": { bgcolor: C.blueHov }, minWidth: 130 }}>
            {saving ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />{editId ? "Saving..." : "Creating..."}</> : (editId ? "Save Changes" : "Create Record")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ elevation: 0, sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden" } }}>
        <Box sx={{ background: "linear-gradient(135deg, #7F1D1D 0%, #F04438 100%)", px: 3, pt: 3, pb: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: "10px", bgcolor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <WarningAmberRoundedIcon sx={{ fontSize: 18, color: "#fff" }} />
            </Box>
            <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: "#fff" }}>Delete Record?</Typography>
          </Box>
          <IconButton size="small" onClick={() => !deleting && setDeleteTarget(null)} sx={{ color: "rgba(255,255,255,0.7)", "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.1)" } }}><CloseIcon fontSize="small" /></IconButton>
        </Box>
        <DialogContent sx={{ px: 3, pt: 2.5, pb: 1, textAlign: "center" }}>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.muted }}>
            You're about to permanently delete <Box component="span" sx={{ fontWeight: 700, color: C.text }}>"{deleteTarget?.contact_name || deleteTarget?.tier_name || "this record"}"</Box>. This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1, justifyContent: "center" }}>
          <Button onClick={() => !deleting && setDeleteTarget(null)} disabled={deleting} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", color: C.muted, borderRadius: "11px", px: 2.5, flex: 1, border: `1px solid ${C.border}` }}>Keep it</Button>
          <Button variant="contained" onClick={handleDelete} disabled={deleting} sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textTransform: "none", bgcolor: C.red, borderRadius: "11px", px: 3, flex: 1, boxShadow: "0 4px 16px rgba(240,68,56,0.3)", "&:hover": { bgcolor: "#C8312A" } }}>
            {deleting ? <><CircularProgress size={14} sx={{ color: "#fff", mr: 1 }} />Deleting...</> : "Yes, Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}