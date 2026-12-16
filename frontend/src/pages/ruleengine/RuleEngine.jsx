import React, { useEffect, useState, useCallback } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField,
  IconButton, Snackbar, Alert, Chip, Dialog,
  DialogContent, DialogActions, Select, MenuItem,
  FormControl, InputLabel, Switch, Tabs, Tab,
  Tooltip, CircularProgress,
} from "@mui/material";
import AddIcon          from "@mui/icons-material/Add";
import EditIcon         from "@mui/icons-material/Edit";
import DeleteIcon       from "@mui/icons-material/Delete";
import PlayArrowIcon    from "@mui/icons-material/PlayArrow";
import CheckCircleIcon  from "@mui/icons-material/CheckCircle";
import CancelIcon       from "@mui/icons-material/Cancel";
import RefreshIcon      from "@mui/icons-material/Refresh";
import ArrowUpwardIcon  from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import api from "../../api/api";

const ENTITIES     = ["deal", "lead"];
const SUB_ENTITIES = ["Task", "Invoice", "Quote", "SalesOrder", "Call", "Note", "Attachment", "StageChange", "Deal"];
const ACTIONS      = ["added", "updated"];
const STEP_TYPES   = ["email", "whatsapp", "webhook", "update_field"];

const C = {
  primary:      "#059669",
  primaryDark:  "#047857",
  primaryLight: "#D1FAE5",
  danger:       "#DC2626",
  dangerLight:  "#FEF2F2",
  border:       "#E2E8F0",
  bg:           "#F0F4F8",
  text:         "#1A202C",
  textSub:      "#4A5568",
  textMuted:    "#718096",
  purple:       "#6D28D9",
  purpleLight:  "#EDE9FE",
  card:         "#FFFFFF",
  kpi1: { from: "#2563EB", to: "#1D4ED8" },
  kpi2: { from: "#059669", to: "#047857" },
  kpi3: { from: "#7C3AED", to: "#6D28D9" },
  kpi4: { from: "#D97706", to: "#B45309" },
  headerFrom:   "#0EA5E9",
  headerTo:     "#0284C7",
};

const EMPTY_RULE = {
  ruleName: "", entity: "deal", subEntity: "Task",
  action: "added", description: "", isActive: true, workflowId: "",
};

// ── Shared input / select styles ──────────────────────────────────────────────
const mkInputSx = (fc) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px", fontSize: "13px", background: "#F8FAFC",
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: "#94A3B8" },
    "&.Mui-focused fieldset": { borderColor: fc },
  },
  "& .MuiInputLabel-root": { fontSize: "13px", color: C.textMuted },
  "& .MuiInputLabel-root.Mui-focused": { color: fc },
});
const mkSelSx = (fc) => ({
  borderRadius: "10px", fontSize: "13px", background: "#F8FAFC",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: C.border },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94A3B8" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: fc },
});

const inputGreen  = mkInputSx(C.primary);
const inputPurple = mkInputSx(C.purple);
const selGreen    = mkSelSx(C.primary);
const selPurple   = mkSelSx(C.purple);

// ── Step helpers ──────────────────────────────────────────────────────────────
const stepIcon = (t) => ({ email: "📧", whatsapp: "💬", webhook: "🔗", update_field: "🔄" }[t] || "⚡");

const newStep = (n) => ({
  _id: Date.now() + Math.random(),
  step: n, type: "email", template: "", url: "", field: "", value: "",
});

const parseSteps = (raw) => {
  try {
    const arr = typeof raw === "string" ? JSON.parse(raw) : (Array.isArray(raw) ? raw : []);
    return arr.map((s, i) => ({
      _id: Date.now() + i + Math.random(),
      template: "", url: "", field: "", value: "", ...s,
    }));
  } catch { return []; }
};

// Serialize step objects → clean JSON string for backend (steps column is TEXT)
const serializeSteps = (steps) => {
  const clean = steps.map(({ _id, ...rest }) => {
    const s = { step: rest.step, type: rest.type };
    if (rest.type === "email" || rest.type === "whatsapp") s.template = rest.template || "";
    if (rest.type === "webhook")      s.url   = rest.url   || "";
    if (rest.type === "update_field") { s.field = rest.field || ""; s.value = rest.value || ""; }
    return s;
  });
  return JSON.stringify(clean);
};

const reNumber = (arr) => arr.map((s, i) => ({ ...s, step: i + 1 }));

// ── KPI Card ──────────────────────────────────────────────────────────────────
const KpiCard = ({ label, val, gradient, emoji }) => (
  <Box sx={{
    flex: 1,
    background: `linear-gradient(135deg, ${gradient.from}, ${gradient.to})`,
    borderRadius: "16px", p: "22px 24px",
    display: "flex", flexDirection: "column", gap: "10px",
    position: "relative", overflow: "hidden",
    boxShadow: `0 8px 24px ${gradient.from}40`,
    transition: "transform .18s, box-shadow .18s", cursor: "default",
    "&:hover": { transform: "translateY(-3px)", boxShadow: `0 14px 32px ${gradient.from}50` },
    "&::after":  { content: '""', position: "absolute", top: "-30%",  right: "-10%", width: "130px", height: "130px", borderRadius: "50%", background: "rgba(255,255,255,0.08)" },
    "&::before": { content: '""', position: "absolute", bottom: "-40%", right: "15%", width: "90px",  height: "90px",  borderRadius: "50%", background: "rgba(255,255,255,0.06)" },
  }}>
    <Typography sx={{ fontSize: "10.5px", fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", color: "rgba(255,255,255,0.75)" }}>{label}</Typography>
    <Typography sx={{ fontSize: "44px", fontWeight: 900, color: "#fff", lineHeight: 1, letterSpacing: "-2px", zIndex: 1 }}>{val}</Typography>
    <Box sx={{ position: "absolute", top: "18px", right: "20px", width: 42, height: 42, borderRadius: "12px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", backdropFilter: "blur(4px)", zIndex: 1 }}>{emoji}</Box>
  </Box>
);

// ── Pill ──────────────────────────────────────────────────────────────────────
const Pill = ({ label, bg = "#EFF6FF", color = "#1D4ED8", border = "#BFDBFE" }) => (
  <Box sx={{ display: "inline-flex", alignItems: "center", background: bg, color, border: `1px solid ${border}`, borderRadius: "6px", px: "8px", py: "2px", fontSize: "11px", fontWeight: 700, whiteSpace: "nowrap" }}>{label}</Box>
);

// ── Custom Confirm Dialog (replaces window.confirm) ───────────────────────────
const ConfirmDialog = ({ open, title, message, onConfirm, onCancel }) => (
  <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth
    PaperProps={{ sx: { borderRadius: "16px", boxShadow: "0 24px 64px rgba(0,0,0,.2)", overflow: "hidden" } }}>
    <Box sx={{ p: "32px 28px 0 28px", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
      <Box sx={{ width: 52, height: 52, borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <WarningAmberIcon sx={{ color: C.danger, fontSize: 28 }} />
      </Box>
      <Typography sx={{ fontSize: "16px", fontWeight: 800, color: C.text, textAlign: "center" }}>{title}</Typography>
      <Typography sx={{ fontSize: "13px", color: C.textMuted, textAlign: "center", lineHeight: 1.6, pb: "4px" }}>{message}</Typography>
    </Box>
    <DialogActions sx={{ p: "20px 28px 28px", gap: "10px", justifyContent: "center" }}>
      <Button onClick={onCancel}
        sx={{ textTransform: "none", borderRadius: "9px", color: C.textSub, fontWeight: 600, fontSize: "13px", border: `1px solid ${C.border}`, px: "24px", py: "8px", "&:hover": { background: "#F1F5F9" } }}>
        Cancel
      </Button>
      <Button onClick={onConfirm} variant="contained"
        sx={{ textTransform: "none", borderRadius: "9px", background: C.danger, fontWeight: 700, fontSize: "13px", px: "24px", py: "8px", boxShadow: "0 2px 10px rgba(220,38,38,.3)", "&:hover": { background: "#B91C1C" } }}>
        Delete
      </Button>
    </DialogActions>
  </Dialog>
);

// ── Single Step Row ───────────────────────────────────────────────────────────
const StepRow = ({ step, index, total, onChange, onDelete, onMoveUp, onMoveDown }) => {
  const upd = (key, val) => onChange({ ...step, [key]: val });
  return (
    <Box sx={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: "12px", p: "14px 16px", display: "flex", flexDirection: "column", gap: "12px", transition: "box-shadow .15s", "&:hover": { boxShadow: "0 4px 16px rgba(109,40,217,0.08)", borderColor: "#C4B5FD" } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {/* Badge */}
        <Box sx={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg,${C.purple},#5B21B6)`, color: "#fff", fontSize: "12px", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{index + 1}</Box>

        {/* Type */}
        <FormControl size="small" sx={{ minWidth: 155 }}>
          <Select value={step.type} onChange={e => upd("type", e.target.value)} sx={{ ...selPurple, fontSize: "12px" }}>
            {STEP_TYPES.map(t => <MenuItem key={t} value={t} sx={{ fontSize: "13px" }}>{stepIcon(t)}&nbsp; {t}</MenuItem>)}
          </Select>
        </FormControl>

        {/* Dynamic fields */}
        {(step.type === "email" || step.type === "whatsapp") && (
          <TextField label="Template" value={step.template} onChange={e => upd("template", e.target.value)} size="small" sx={{ ...inputPurple, flex: 1 }} placeholder="e.g. task_created_notification" />
        )}
        {step.type === "webhook" && (
          <TextField label="URL" value={step.url} onChange={e => upd("url", e.target.value)} size="small" sx={{ ...inputPurple, flex: 1 }} placeholder="https://your-endpoint.com/hook" />
        )}
        {step.type === "update_field" && (
          <>
            <TextField label="Field" value={step.field} onChange={e => upd("field", e.target.value)} size="small" sx={{ ...inputPurple, flex: 1 }} placeholder="e.g. status" />
            <TextField label="Value" value={step.value} onChange={e => upd("value", e.target.value)} size="small" sx={{ ...inputPurple, flex: 1 }} placeholder="e.g. active" />
          </>
        )}

        {/* Controls */}
        <Box sx={{ display: "flex", gap: "2px", ml: "auto", flexShrink: 0 }}>
          <IconButton size="small" onClick={onMoveUp} disabled={index === 0}
            sx={{ borderRadius: "7px", color: C.textMuted, "&:hover": { background: "#F1F5F9", color: C.text }, "&.Mui-disabled": { opacity: .25 } }}>
            <ArrowUpwardIcon sx={{ fontSize: 14 }} />
          </IconButton>
          <IconButton size="small" onClick={onMoveDown} disabled={index === total - 1}
            sx={{ borderRadius: "7px", color: C.textMuted, "&:hover": { background: "#F1F5F9", color: C.text }, "&.Mui-disabled": { opacity: .25 } }}>
            <ArrowDownwardIcon sx={{ fontSize: 14 }} />
          </IconButton>
          <IconButton size="small" onClick={onDelete}
            sx={{ borderRadius: "7px", color: C.danger, "&:hover": { background: C.dangerLight } }}>
            <DeleteIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
};

// ── Step Builder Panel ────────────────────────────────────────────────────────
const StepBuilder = ({ steps, onChange }) => {
  const addStep    = () => onChange([...steps, newStep(steps.length + 1)]);
  const updateStep = (idx, upd) => onChange(reNumber(steps.map((s, i) => i === idx ? upd : s)));
  const deleteStep = (idx) => onChange(reNumber(steps.filter((_, i) => i !== idx)));
  const moveUp     = (idx) => { if (idx === 0) return; const a = [...steps]; [a[idx-1],a[idx]]=[a[idx],a[idx-1]]; onChange(reNumber(a)); };
  const moveDown   = (idx) => { if (idx === steps.length-1) return; const a = [...steps]; [a[idx],a[idx+1]]=[a[idx+1],a[idx]]; onChange(reNumber(a)); };

  return (
    <Box sx={{ border: `1.5px solid #DDD6FE`, borderRadius: "12px", overflow: "hidden", background: "#FAFAFF" }}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: "16px", py: "11px", background: "linear-gradient(135deg,#EDE9FE,#F5F3FF)", borderBottom: `1px solid #DDD6FE` }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Typography sx={{ fontSize: "12px", fontWeight: 800, color: C.purple, letterSpacing: ".05em" }}>⚡ STEP BUILDER</Typography>
          <Box sx={{ px: "7px", py: "1px", borderRadius: "20px", background: C.purpleLight, fontSize: "11px", fontWeight: 700, color: C.purple, border: `1px solid #DDD6FE` }}>
            {steps.length} step{steps.length !== 1 ? "s" : ""}
          </Box>
        </Box>
        <Button size="small" startIcon={<AddIcon sx={{ fontSize: "13px !important" }} />} onClick={addStep}
          sx={{ textTransform: "none", fontSize: "12px", fontWeight: 700, color: C.purple, border: `1px solid #C4B5FD`, borderRadius: "8px", px: "12px", py: "4px", background: "#fff", "&:hover": { background: C.purpleLight, borderColor: C.purple } }}>
          Add Step
        </Button>
      </Box>

      {/* Steps list */}
      <Box sx={{ p: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
        {steps.length === 0 ? (
          <Box onClick={addStep} sx={{ textAlign: "center", py: "28px", border: `2px dashed #C4B5FD`, borderRadius: "10px", cursor: "pointer", background: "#fff", "&:hover": { background: "#F5F3FF" } }}>
            <Typography sx={{ fontSize: "26px", mb: "6px" }}>➕</Typography>
            <Typography sx={{ fontSize: "13px", fontWeight: 700, color: C.purple }}>Click to add your first step</Typography>
            <Typography sx={{ fontSize: "11px", color: C.textMuted, mt: "3px" }}>email · whatsapp · webhook · update_field</Typography>
          </Box>
        ) : (
          steps.map((step, idx) => (
            <React.Fragment key={step._id || idx}>
              <StepRow
                step={step} index={idx} total={steps.length}
                onChange={(u) => updateStep(idx, u)}
                onDelete={() => deleteStep(idx)}
                onMoveUp={() => moveUp(idx)}
                onMoveDown={() => moveDown(idx)}
              />
              {idx < steps.length - 1 && (
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                  <Box sx={{ width: 2, height: 14, background: "#C4B5FD", borderRadius: "2px" }} />
                </Box>
              )}
            </React.Fragment>
          ))
        )}
      </Box>

      {steps.length > 0 && (
        <Box sx={{ px: "16px", py: "10px", borderTop: `1px solid #EDE9FE`, background: "#F5F3FF" }}>
          <Typography sx={{ fontSize: "11px", color: C.textMuted }}>
            Types: <b>email</b> (template) · <b>whatsapp</b> (template) · <b>webhook</b> (url) · <b>update_field</b> (field, value)
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
export default function RuleEngine() {
  const [tab, setTab]               = useState(0);
  const [rules, setRules]           = useState([]);
  const [workflows, setWorkflows]   = useState([]);
  const [pending, setPending]       = useState([]);
  const [loading, setLoading]       = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const [ruleDialog, setRuleDialog] = useState(false);
  const [ruleForm, setRuleForm]     = useState(EMPTY_RULE);
  const [editRuleId, setEditRuleId] = useState(null);

  const [wfDialog, setWfDialog]     = useState(false);
  const [wfForm, setWfForm]         = useState({ name: "", steps: [], isActive: true });
  const [editWfId, setEditWfId]     = useState(null);

  const [engineRunning, setEngineRunning] = useState(false);

  // ── Custom confirm state ──
  const [confirm, setConfirm] = useState({ open: false, title: "", message: "", onConfirm: null });

  const toast = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  const showConfirm = (title, message, onConfirm) =>
    setConfirm({ open: true, title, message, onConfirm });

  const closeConfirm = () => setConfirm(p => ({ ...p, open: false, onConfirm: null }));

  // ── Fetchers ──────────────────────────────────────────────────────────────
  const fetchRules = useCallback(async () => {
    try { const r = await api.get("/rule-engine/rules"); setRules(r.data || []); }
    catch { toast("Failed to load rules", "error"); }
  }, []);

  const fetchWorkflows = useCallback(async () => {
    try { const r = await api.get("/rule-engine/workflows"); setWorkflows(r.data || []); }
    catch { toast("Failed to load workflows", "error"); }
  }, []);

  const fetchPending = useCallback(async () => {
    try { const r = await api.get("/deals/timeline/pending"); setPending(r.data || []); }
    catch { toast("Failed to load pending events", "error"); }
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchRules(), fetchWorkflows(), fetchPending()]).finally(() => setLoading(false));
  }, [fetchRules, fetchWorkflows, fetchPending]);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try { await Promise.all([fetchRules(), fetchWorkflows(), fetchPending()]); toast("Data refreshed"); }
    catch { toast("Refresh failed", "error"); }
    finally { setRefreshing(false); }
  }, [refreshing, fetchRules, fetchWorkflows, fetchPending]);

  // ── Rule CRUD ─────────────────────────────────────────────────────────────
  const openNewRule  = () => { setRuleForm(EMPTY_RULE); setEditRuleId(null); setRuleDialog(true); };
  const openEditRule = (r) => { setRuleForm({ ...r, workflowId: r.workflowId || "" }); setEditRuleId(r.id); setRuleDialog(true); };

  const saveRule = async () => {
    if (!ruleForm.ruleName.trim()) return toast("Rule name is required", "error");
    try {
      const payload = { ...ruleForm, workflowId: ruleForm.workflowId || null };
      if (editRuleId) { await api.put(`/rule-engine/rules/${editRuleId}`, payload); toast("Rule updated"); }
      else            { await api.post("/rule-engine/rules", payload); toast("Rule created"); }
      setRuleDialog(false); fetchRules();
    } catch (e) { toast(e.response?.data?.message || "Save failed", "error"); }
  };

  const deleteRule = (id) =>
    showConfirm(
      "Delete Rule?",
      "This rule will be permanently deleted and cannot be recovered.",
      async () => {
        closeConfirm();
        try { await api.delete(`/rule-engine/rules/${id}`); toast("Rule deleted"); fetchRules(); }
        catch { toast("Delete failed", "error"); }
      }
    );

  const toggleRule = async (id) => {
    try { await api.patch(`/rule-engine/rules/${id}/toggle`); fetchRules(); }
    catch { toast("Toggle failed", "error"); }
  };

  // ── Workflow CRUD ─────────────────────────────────────────────────────────
  const openNewWf  = () => { setWfForm({ name: "", steps: [], isActive: true }); setEditWfId(null); setWfDialog(true); };
  const openEditWf = (w) => { setWfForm({ ...w, steps: parseSteps(w.steps) }); setEditWfId(w.id); setWfDialog(true); };

  const saveWf = async () => {
    if (!wfForm.name.trim()) return toast("Workflow name is required", "error");
    if (wfForm.steps.length === 0) return toast("Add at least one step", "error");
    // Backend expects steps as JSON string (TEXT column)
    const payload = { name: wfForm.name, isActive: wfForm.isActive, steps: serializeSteps(wfForm.steps) };
    try {
      if (editWfId) { await api.put(`/rule-engine/workflows/${editWfId}`, payload); toast("Workflow updated"); }
      else          { await api.post("/rule-engine/workflows", payload); toast("Workflow created"); }
      setWfDialog(false); fetchWorkflows();
    } catch (e) { toast(e.response?.data?.message || "Save failed", "error"); }
  };

  const deleteWf = (id) =>
    showConfirm(
      "Delete Workflow?",
      "This workflow will be permanently deleted. Rules linked to it will lose their automation.",
      async () => {
        closeConfirm();
        try { await api.delete(`/rule-engine/workflows/${id}`); toast("Workflow deleted"); fetchWorkflows(); }
        catch { toast("Delete failed", "error"); }
      }
    );

  const runEngine = async () => {
    setEngineRunning(true);
    try { await api.post("/rule-engine/workflows/engine/run"); toast("✅ Workflow engine run complete"); fetchPending(); }
    catch { toast("Engine run failed", "error"); }
    finally { setEngineRunning(false); }
  };

  const wfName      = (id) => workflows.find(w => w.id === id)?.name || `Workflow #${id}`;
  const actionColor = (a) => a === "added"
    ? { bg: "#ECFDF5", color: "#059669", border: "#A7F3D0" }
    : { bg: "#FFF7ED", color: "#D97706", border: "#FED7AA" };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Box sx={{ background: C.bg, minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Custom Confirm Dialog ── */}
      <ConfirmDialog
        open={confirm.open}
        title={confirm.title}
        message={confirm.message}
        onConfirm={confirm.onConfirm}
        onCancel={closeConfirm}
      />

      {/* ── HEADER ── */}
      <Box sx={{
        background: `linear-gradient(135deg, ${C.headerFrom} 0%, ${C.headerTo} 100%)`,
        px: "32px", py: "20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 4px 20px rgba(14,165,233,0.3)",
        position: "relative", overflow: "hidden",
        "&::after":  { content: '""', position: "absolute", top: "-60%",  right: "-5%",  width: "220px", height: "220px", borderRadius: "50%", background: "rgba(255,255,255,0.08)", pointerEvents: "none" },
        "&::before": { content: '""', position: "absolute", bottom: "-70%", left: "30%", width: "150px", height: "150px", borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" },
      }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: "4px", zIndex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <Typography sx={{ fontSize: "11px", fontWeight: 600, color: "rgba(255,255,255,0.7)", letterSpacing: ".07em", textTransform: "uppercase" }}>CRM Automation</Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>›</Typography>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.9)", letterSpacing: ".07em", textTransform: "uppercase" }}>Rule Engine</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Box sx={{ width: 38, height: 38, borderRadius: "10px", background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", border: "1px solid rgba(255,255,255,0.25)" }}>⚙️</Box>
            <Typography sx={{ fontSize: "22px", fontWeight: 800, color: "#fff", letterSpacing: "-.4px" }}>Rule Engine</Typography>
            <Box sx={{ px: "10px", py: "3px", borderRadius: "6px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.25)", backdropFilter: "blur(4px)" }}>
              <Typography sx={{ fontSize: "10px", fontWeight: 800, color: "rgba(255,255,255,0.9)", letterSpacing: ".08em" }}>AUTOMATION</Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: "10px", alignItems: "center", zIndex: 1 }}>
          <Button variant="outlined"
            startIcon={refreshing ? <CircularProgress size={13} sx={{ color: "#fff" }} /> : <RefreshIcon sx={{ fontSize: "14px !important" }} />}
            onClick={handleRefresh} disabled={refreshing} size="small"
            sx={{ textTransform: "none", borderRadius: "9px", borderColor: "rgba(255,255,255,0.4)", color: "#fff", background: "rgba(255,255,255,0.12)", backdropFilter: "blur(4px)", fontSize: "12px", fontWeight: 600, px: "16px",
              "&:hover": { borderColor: "rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.22)" },
              "&.Mui-disabled": { color: "rgba(255,255,255,0.4)", borderColor: "rgba(255,255,255,0.2)" } }}>
            {refreshing ? "Refreshing…" : "Refresh"}
          </Button>

          <Tooltip title="Manually run the workflow engine (normally runs every 5 min)">
            <Button variant="contained"
              startIcon={engineRunning ? <CircularProgress size={13} sx={{ color: "#fff" }} /> : <PlayArrowIcon sx={{ fontSize: "15px !important" }} />}
              onClick={runEngine} disabled={engineRunning} size="small"
              sx={{ textTransform: "none", borderRadius: "9px", background: "rgba(255,255,255,0.22)", border: "1px solid rgba(255,255,255,0.4)", backdropFilter: "blur(4px)", color: "#fff", fontSize: "12px", fontWeight: 700, px: "18px", boxShadow: "0 2px 10px rgba(0,0,0,0.12)",
                "&:hover": { background: "rgba(255,255,255,0.32)" },
                "&.Mui-disabled": { background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" } }}>
              {engineRunning ? "Running…" : "Run Engine Now"}
            </Button>
          </Tooltip>
        </Box>
      </Box>

      {/* ── BODY ── */}
      <Box sx={{ px: "32px", py: "28px" }}>

        {/* KPIs */}
        <Box sx={{ display: "flex", gap: "18px", mb: "28px" }}>
          <KpiCard label="Total Rules"     val={rules.length}                         emoji="📋" gradient={C.kpi1} />
          <KpiCard label="Active Rules"    val={rules.filter(r => r.isActive).length} emoji="✅" gradient={C.kpi2} />
          <KpiCard label="Total Workflows" val={workflows.length}                     emoji="⚡" gradient={C.kpi3} />
          <KpiCard label="Pending Events"  val={pending.length}                       emoji="⏳" gradient={C.kpi4} />
        </Box>

        {/* Tab Panel */}
        <Box sx={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "16px", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
          <Box sx={{ borderBottom: `1px solid ${C.border}`, px: "24px" }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{
              "& .MuiTab-root": { textTransform: "none", fontWeight: 600, fontSize: "13px", color: C.textMuted, minHeight: "52px", px: "4px", mr: "24px" },
              "& .Mui-selected": { color: C.text, fontWeight: 700 },
              "& .MuiTabs-indicator": { background: C.primary, height: "2.5px", borderRadius: "2px" },
            }}>
              <Tab label={<Box sx={{ display:"flex", alignItems:"center", gap:"7px" }}><span>📋 Rules</span><Box sx={{ px:"7px", py:"1px", borderRadius:"20px", background:tab===0?C.primaryLight:"#F3F4F6", fontSize:"11px", fontWeight:700, color:tab===0?C.primary:C.textMuted }}>{rules.length}</Box></Box>} />
              <Tab label={<Box sx={{ display:"flex", alignItems:"center", gap:"7px" }}><span>⚡ Workflows</span><Box sx={{ px:"7px", py:"1px", borderRadius:"20px", background:tab===1?C.purpleLight:"#F3F4F6", fontSize:"11px", fontWeight:700, color:tab===1?C.purple:C.textMuted }}>{workflows.length}</Box></Box>} />
              <Tab label={<Box sx={{ display:"flex", alignItems:"center", gap:"7px" }}><span>⏳ Pending Events</span>{pending.length>0 && <Box sx={{ px:"7px", py:"1px", borderRadius:"20px", background:"#FEF3C7", fontSize:"11px", fontWeight:700, color:"#D97706" }}>{pending.length}</Box>}</Box>} />
            </Tabs>
          </Box>

          {/* ── TAB 0: Rules ── */}
          {tab === 0 && (
            <Box>
              <Box sx={{ px:"24px", py:"16px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <Typography sx={{ fontSize:"12.5px", color:C.textMuted, fontWeight:500 }}>Define triggers that link CRM events to automated workflows</Typography>
                <Button variant="contained" startIcon={<AddIcon sx={{ fontSize:"15px !important" }} />} onClick={openNewRule} size="small"
                  sx={{ background:`linear-gradient(135deg,${C.primary},${C.primaryDark})`, textTransform:"none", borderRadius:"9px", fontWeight:700, fontSize:"12px", px:"18px", boxShadow:"0 2px 10px rgba(5,150,105,.3)", "&:hover":{ background:C.primaryDark } }}>
                  New Rule
                </Button>
              </Box>

              {loading ? (
                <Box sx={{ display:"flex", justifyContent:"center", py:8 }}><CircularProgress sx={{ color:C.primary }} size={28} /></Box>
              ) : rules.length === 0 ? (
                <Box sx={{ textAlign:"center", py:"64px" }}>
                  <Box sx={{ fontSize:"44px", mb:"12px" }}>📋</Box>
                  <Typography sx={{ fontSize:"15px", fontWeight:700, color:C.text }}>No rules yet</Typography>
                  <Typography sx={{ fontSize:"12px", color:C.textMuted, mt:"4px" }}>Create your first rule to automate CRM workflows</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ background:"#F8FAFC" }}>
                        {["Rule Name","Entity","Sub-Entity","Action","Workflow","Status","Actions"].map(h => (
                          <TableCell key={h} sx={{ fontSize:"10.5px", fontWeight:800, color:C.textMuted, textTransform:"uppercase", letterSpacing:".07em", py:"12px", px:"20px", borderBottom:`1px solid ${C.border}` }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rules.map(r => {
                        const ac = actionColor(r.action);
                        return (
                          <TableRow key={r.id} hover sx={{ "& td":{ py:"13px", px:"20px", borderBottom:`1px solid ${C.border}` }, "&:last-child td":{ borderBottom:"none" }, "&:hover":{ background:"#F8FAFC" } }}>
                            <TableCell>
                              <Typography sx={{ fontSize:"13px", fontWeight:700, color:C.text }}>{r.ruleName}</Typography>
                              {r.description && <Typography sx={{ fontSize:"11px", color:C.textMuted, mt:"2px" }}>{r.description}</Typography>}
                            </TableCell>
                            <TableCell><Pill label={`🏢 ${r.entity}`} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" /></TableCell>
                            <TableCell><Pill label={`📂 ${r.subEntity}`} bg="#F0FDF4" color="#15803D" border="#BBF7D0" /></TableCell>
                            <TableCell><Pill label={r.action==="added"?`➕ ${r.action}`:`✏️ ${r.action}`} bg={ac.bg} color={ac.color} border={ac.border} /></TableCell>
                            <TableCell>
                              {r.workflowId
                                ? <Pill label={`⚡ ${wfName(r.workflowId)}`} bg={C.purpleLight} color={C.purple} border="#DDD6FE" />
                                : <Typography sx={{ fontSize:"11px", color:C.textMuted }}>—</Typography>}
                            </TableCell>
                            <TableCell>
                              <Chip label={r.isActive?"Active":"Inactive"} size="small"
                                icon={r.isActive?<CheckCircleIcon sx={{ fontSize:"11px !important" }}/>:<CancelIcon sx={{ fontSize:"11px !important" }}/>}
                                sx={{ fontSize:"11px", fontWeight:700, cursor:"pointer", borderRadius:"6px", height:"24px", background:r.isActive?"#ECFDF5":"#FEF2F2", color:r.isActive?"#059669":"#DC2626", border:`1px solid ${r.isActive?"#A7F3D0":"#FECACA"}` }}
                                onClick={() => toggleRule(r.id)} />
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display:"flex", gap:"4px" }}>
                                <IconButton size="small" onClick={() => openEditRule(r)} sx={{ color:"#2563EB", borderRadius:"7px", "&:hover":{ background:"#EFF6FF" } }}><EditIcon sx={{ fontSize:15 }} /></IconButton>
                                <IconButton size="small" onClick={() => deleteRule(r.id)} sx={{ color:C.danger, borderRadius:"7px", "&:hover":{ background:C.dangerLight } }}><DeleteIcon sx={{ fontSize:15 }} /></IconButton>
                              </Box>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* ── TAB 1: Workflows ── */}
          {tab === 1 && (
            <Box>
              <Box sx={{ px:"24px", py:"16px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <Typography sx={{ fontSize:"12.5px", color:C.textMuted, fontWeight:500 }}>Multi-step automations triggered by matching rules</Typography>
                <Button variant="contained" startIcon={<AddIcon sx={{ fontSize:"15px !important" }} />} onClick={openNewWf} size="small"
                  sx={{ background:`linear-gradient(135deg,${C.purple},#5B21B6)`, textTransform:"none", borderRadius:"9px", fontWeight:700, fontSize:"12px", px:"18px", boxShadow:"0 2px 10px rgba(109,40,217,.3)", "&:hover":{ background:"#5B21B6" } }}>
                  New Workflow
                </Button>
              </Box>

              {workflows.length === 0 ? (
                <Box sx={{ textAlign:"center", py:"64px" }}>
                  <Box sx={{ fontSize:"44px", mb:"12px" }}>⚡</Box>
                  <Typography sx={{ fontSize:"15px", fontWeight:700, color:C.text }}>No workflows yet</Typography>
                  <Typography sx={{ fontSize:"12px", color:C.textMuted, mt:"4px" }}>Build your first automated workflow</Typography>
                </Box>
              ) : (
                <Box sx={{ p:"20px", display:"flex", flexDirection:"column", gap:"12px" }}>
                  {workflows.map(w => {
                    let ps = [];
                    try { ps = JSON.parse(w.steps || "[]"); } catch {}
                    return (
                      <Box key={w.id} sx={{ background:"#FAFAFA", border:`1px solid ${C.border}`, borderRadius:"12px", p:"18px 20px", transition:"box-shadow .15s", "&:hover":{ boxShadow:"0 4px 18px rgba(0,0,0,.06)" } }}>
                        <Box sx={{ display:"flex", justifyContent:"space-between", alignItems:"center", mb:"14px" }}>
                          <Box sx={{ display:"flex", alignItems:"center", gap:"12px" }}>
                            <Box sx={{ width:36, height:36, borderRadius:"9px", background:C.purpleLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"17px" }}>⚡</Box>
                            <Box>
                              <Typography sx={{ fontSize:"14px", fontWeight:800, color:C.text }}>{w.name}</Typography>
                              <Typography sx={{ fontSize:"11px", color:C.textMuted }}>ID: {w.id} · {ps.length} step{ps.length!==1?"s":""}</Typography>
                            </Box>
                          </Box>
                          <Box sx={{ display:"flex", gap:"8px", alignItems:"center" }}>
                            <Chip label={w.isActive?"Active":"Inactive"} size="small"
                              sx={{ fontSize:"11px", fontWeight:700, borderRadius:"6px", height:"24px", background:w.isActive?"#ECFDF5":"#FEF2F2", color:w.isActive?"#059669":"#DC2626", border:`1px solid ${w.isActive?"#A7F3D0":"#FECACA"}` }} />
                            <IconButton size="small" onClick={() => openEditWf(w)} sx={{ color:"#2563EB", borderRadius:"7px", "&:hover":{ background:"#EFF6FF" } }}><EditIcon sx={{ fontSize:15 }} /></IconButton>
                            <IconButton size="small" onClick={() => deleteWf(w.id)} sx={{ color:C.danger, borderRadius:"7px", "&:hover":{ background:C.dangerLight } }}><DeleteIcon sx={{ fontSize:15 }} /></IconButton>
                          </Box>
                        </Box>
                        <Box sx={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                          {ps.map((s, si) => (
                            <Box key={si} sx={{ display:"flex", alignItems:"center", gap:"7px", background:"#fff", border:`1px solid ${C.border}`, borderRadius:"8px", px:"12px", py:"6px" }}>
                              <Box sx={{ width:18, height:18, borderRadius:"50%", background:C.purple, color:"#fff", fontSize:"10px", fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>{s.step}</Box>
                              <Typography sx={{ fontSize:"11.5px", fontWeight:600, color:C.text }}>
                                {s.type==="email"        && `📧 Email: ${s.template||""}`}
                                {s.type==="whatsapp"     && `💬 WhatsApp: ${s.template||""}`}
                                {s.type==="webhook"      && `🔗 Webhook: ${s.url||""}`}
                                {s.type==="update_field" && `🔄 Update ${s.field} = ${s.value}`}
                                {!["email","whatsapp","webhook","update_field"].includes(s.type) && s.type}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Box>
          )}

          {/* ── TAB 2: Pending Events ── */}
          {tab === 2 && (
            <Box>
              <Box sx={{ px:"24px", py:"16px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <Typography sx={{ fontSize:"12.5px", color:C.textMuted, fontWeight:500 }}>Events waiting to be processed by the workflow engine (wf_exec_flag IS NULL)</Typography>
                <Button size="small" startIcon={<RefreshIcon sx={{ fontSize:"13px !important" }} />} onClick={fetchPending}
                  sx={{ textTransform:"none", fontSize:"12px", fontWeight:600, color:C.primary, border:`1px solid ${C.primaryLight}`, borderRadius:"8px", px:"14px", "&:hover":{ background:"#F0FDF4" } }}>
                  Refresh
                </Button>
              </Box>

              {pending.length === 0 ? (
                <Box sx={{ textAlign:"center", py:"64px" }}>
                  <Box sx={{ fontSize:"44px", mb:"12px" }}>✅</Box>
                  <Typography sx={{ fontSize:"15px", fontWeight:700, color:C.text }}>All caught up!</Typography>
                  <Typography sx={{ fontSize:"12px", color:C.textMuted, mt:"4px" }}>No pending events — workflow engine is up to date</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ background:"#F8FAFC" }}>
                        {["ID","Deal ID","Entity","Sub-Entity","Action","Title","Occurred At"].map(h => (
                          <TableCell key={h} sx={{ fontSize:"10.5px", fontWeight:800, color:C.textMuted, textTransform:"uppercase", letterSpacing:".07em", py:"12px", px:"20px", borderBottom:`1px solid ${C.border}` }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {pending.map(e => (
                        <TableRow key={e.id} hover sx={{ "& td":{ py:"13px", px:"20px", borderBottom:`1px solid ${C.border}` }, "&:last-child td":{ borderBottom:"none" }, "&:hover":{ background:"#F8FAFC" } }}>
                          <TableCell><Typography sx={{ fontSize:"12px", fontWeight:700, color:C.textMuted }}>#{e.id}</Typography></TableCell>
                          <TableCell><Typography sx={{ fontSize:"12px", fontWeight:700, color:C.text }}>{e.dealId}</Typography></TableCell>
                          <TableCell><Pill label={`🏢 ${e.entity||"deal"}`} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" /></TableCell>
                          <TableCell><Pill label={`📂 ${e.subEntity||"—"}`} bg="#F0FDF4" color="#15803D" border="#BBF7D0" /></TableCell>
                          <TableCell>
                            {e.action
                              ? <Pill label={e.action==="added"?`➕ ${e.action}`:`✏️ ${e.action}`} {...actionColor(e.action)} />
                              : <Typography sx={{ fontSize:"11px", color:C.textMuted }}>—</Typography>}
                          </TableCell>
                          <TableCell><Typography sx={{ fontSize:"12.5px", color:C.text }}>{e.title}</Typography></TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize:"11.5px", color:C.textMuted }}>
                              {e.occurredAt ? new Date(e.occurredAt).toLocaleString("en-IN",{ day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit" }) : "—"}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}
        </Box>
      </Box>

      {/* ── Rule Dialog ── */}
      <Dialog open={ruleDialog} onClose={() => setRuleDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx:{ borderRadius:"18px", boxShadow:"0 24px 64px rgba(0,0,0,.16)", overflow:"hidden" } }}>
        <Box sx={{ background:`linear-gradient(135deg,${C.primary},${C.primaryDark})`, px:"28px", py:"22px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <Box>
            <Typography sx={{ fontSize:"17px", fontWeight:800, color:"#fff", letterSpacing:"-.2px" }}>{editRuleId?"✏️ Edit Rule":"➕ New Rule"}</Typography>
            <Typography sx={{ fontSize:"12px", color:"rgba(255,255,255,0.65)", mt:"3px" }}>{editRuleId?"Modify existing automation rule":"Define a new CRM automation trigger"}</Typography>
          </Box>
          <IconButton onClick={() => setRuleDialog(false)} sx={{ color:"rgba(255,255,255,0.75)", background:"rgba(255,255,255,0.12)", width:32, height:32, borderRadius:"8px", "&:hover":{ color:"#fff", background:"rgba(255,255,255,0.22)" } }}>✕</IconButton>
        </Box>
        <DialogContent sx={{ p:"28px", background:"#FAFBFC" }}>
          <Box sx={{ display:"flex", flexDirection:"column", gap:"20px" }}>
            <TextField label="Rule Name *" value={ruleForm.ruleName} onChange={e => setRuleForm(p=>({...p,ruleName:e.target.value}))} fullWidth size="small" sx={inputGreen} placeholder="e.g. Notify_On_Task_Create" />
            <Box sx={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"14px" }}>
              <FormControl size="small" fullWidth>
                <InputLabel sx={{ fontSize:"13px" }}>Entity *</InputLabel>
                <Select value={ruleForm.entity} onChange={e => setRuleForm(p=>({...p,entity:e.target.value}))} label="Entity *" sx={selGreen}>
                  {ENTITIES.map(v => <MenuItem key={v} value={v} sx={{ fontSize:"13px" }}>{v}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" fullWidth>
                <InputLabel sx={{ fontSize:"13px" }}>Sub-Entity *</InputLabel>
                <Select value={ruleForm.subEntity} onChange={e => setRuleForm(p=>({...p,subEntity:e.target.value}))} label="Sub-Entity *" sx={selGreen}>
                  {SUB_ENTITIES.map(v => <MenuItem key={v} value={v} sx={{ fontSize:"13px" }}>{v}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" fullWidth>
                <InputLabel sx={{ fontSize:"13px" }}>Action *</InputLabel>
                <Select value={ruleForm.action} onChange={e => setRuleForm(p=>({...p,action:e.target.value}))} label="Action *" sx={selGreen}>
                  {ACTIONS.map(v => <MenuItem key={v} value={v} sx={{ fontSize:"13px" }}>{v}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <FormControl size="small" fullWidth>
              <InputLabel sx={{ fontSize:"13px" }}>Linked Workflow</InputLabel>
              <Select value={ruleForm.workflowId} onChange={e => setRuleForm(p=>({...p,workflowId:e.target.value}))} label="Linked Workflow" sx={selGreen}>
                <MenuItem value="" sx={{ fontSize:"13px" }}><em style={{ color:"#94A3B8" }}>— None —</em></MenuItem>
                {workflows.map(w => <MenuItem key={w.id} value={w.id} sx={{ fontSize:"13px" }}>⚡ {w.name}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Description" value={ruleForm.description} onChange={e => setRuleForm(p=>({...p,description:e.target.value}))} fullWidth size="small" multiline rows={2} sx={inputGreen} placeholder="Optional: describe what this rule does" />
            <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"#fff", border:`1px solid ${C.border}`, borderRadius:"10px", px:"16px", py:"12px" }}>
              <Box>
                <Typography sx={{ fontSize:"13px", fontWeight:700, color:C.text }}>Active</Typography>
                <Typography sx={{ fontSize:"11px", color:C.textMuted, mt:"1px" }}>Rule will trigger when conditions are met</Typography>
              </Box>
              <Switch checked={ruleForm.isActive} onChange={e => setRuleForm(p=>({...p,isActive:e.target.checked}))} color="success" size="small" />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px:"28px", pb:"22px", pt:"4px", gap:"10px", background:"#FAFBFC", borderTop:`1px solid ${C.border}` }}>
          <Button onClick={() => setRuleDialog(false)} sx={{ textTransform:"none", borderRadius:"9px", color:C.textSub, fontWeight:600, fontSize:"13px", border:`1px solid ${C.border}`, px:"18px", "&:hover":{ background:"#F1F5F9" } }}>Cancel</Button>
          <Button variant="contained" onClick={saveRule} sx={{ textTransform:"none", borderRadius:"9px", background:`linear-gradient(135deg,${C.primary},${C.primaryDark})`, "&:hover":{ background:C.primaryDark }, fontWeight:700, fontSize:"13px", px:"24px", boxShadow:"0 2px 10px rgba(5,150,105,.3)" }}>
            {editRuleId ? "Update Rule" : "Create Rule"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Workflow Dialog ── */}
      <Dialog open={wfDialog} onClose={() => setWfDialog(false)} maxWidth="md" fullWidth
        PaperProps={{ sx:{ borderRadius:"18px", boxShadow:"0 24px 64px rgba(0,0,0,.16)", overflow:"hidden" } }}>
        <Box sx={{ background:`linear-gradient(135deg,${C.purple},#5B21B6)`, px:"28px", py:"22px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <Box>
            <Typography sx={{ fontSize:"17px", fontWeight:800, color:"#fff", letterSpacing:"-.2px" }}>{editWfId?"✏️ Edit Workflow":"➕ New Workflow"}</Typography>
            <Typography sx={{ fontSize:"12px", color:"rgba(255,255,255,0.65)", mt:"3px" }}>Build sequential automation steps visually</Typography>
          </Box>
          <IconButton onClick={() => setWfDialog(false)} sx={{ color:"rgba(255,255,255,0.75)", background:"rgba(255,255,255,0.12)", width:32, height:32, borderRadius:"8px", "&:hover":{ color:"#fff", background:"rgba(255,255,255,0.22)" } }}>✕</IconButton>
        </Box>
        <DialogContent sx={{ p:"28px", background:"#FAFBFC" }}>
          <Box sx={{ display:"flex", flexDirection:"column", gap:"20px" }}>
            <TextField label="Workflow Name *" value={wfForm.name} onChange={e => setWfForm(p=>({...p,name:e.target.value}))} fullWidth size="small" sx={inputPurple} placeholder="e.g. Task Created Notification" />
            <StepBuilder steps={wfForm.steps} onChange={(steps) => setWfForm(p=>({...p,steps}))} />
            <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"#fff", border:`1px solid ${C.border}`, borderRadius:"10px", px:"16px", py:"12px" }}>
              <Box>
                <Typography sx={{ fontSize:"13px", fontWeight:700, color:C.text }}>Active</Typography>
                <Typography sx={{ fontSize:"11px", color:C.textMuted, mt:"1px" }}>Workflow will execute when triggered</Typography>
              </Box>
              <Switch checked={wfForm.isActive} onChange={e => setWfForm(p=>({...p,isActive:e.target.checked}))} color="success" size="small" />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px:"28px", pb:"22px", pt:"4px", gap:"10px", background:"#FAFBFC", borderTop:`1px solid ${C.border}` }}>
          <Button onClick={() => setWfDialog(false)} sx={{ textTransform:"none", borderRadius:"9px", color:C.textSub, fontWeight:600, fontSize:"13px", border:`1px solid ${C.border}`, px:"18px", "&:hover":{ background:"#F1F5F9" } }}>Cancel</Button>
          <Button variant="contained" onClick={saveWf} sx={{ textTransform:"none", borderRadius:"9px", background:`linear-gradient(135deg,${C.purple},#5B21B6)`, "&:hover":{ background:"#5B21B6" }, fontWeight:700, fontSize:"13px", px:"24px", boxShadow:"0 2px 10px rgba(109,40,217,.3)" }}>
            {editWfId ? "Update Workflow" : "Create Workflow"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(p=>({...p,open:false}))} anchorOrigin={{ vertical:"bottom", horizontal:"right" }}>
        <Alert severity={snack.sev} sx={{ borderRadius:"10px", fontWeight:600, fontSize:"13px" }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}