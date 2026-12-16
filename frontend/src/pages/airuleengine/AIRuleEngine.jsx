import React, { useEffect, useState, useCallback } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField,
  IconButton, Snackbar, Alert, Chip, Dialog,
  DialogContent, DialogActions, Select, MenuItem,
  FormControl, InputLabel, Switch, FormControlLabel,
  Tabs, Tab, Tooltip, CircularProgress, Avatar,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RefreshIcon from "@mui/icons-material/Refresh";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import ApiIcon from "@mui/icons-material/Api";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import GavelIcon from "@mui/icons-material/Gavel";
import ListAltIcon from "@mui/icons-material/ListAlt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import api from "../../api/api";

// ── Constants ────────────────────────────────────────────────────────────────
const ENTITY_TYPES = ["lead", "deal", "contact", "bant"];
const OUTPUT_TYPES = ["TEXT", "JSON", "DOCUMENT"];
const TRIGGER_SOURCES = ["scheduler", "timeline", "entity", "manual"];
const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
const AUTH_TYPES = ["bearer", "basic", "api_key", "custom", "none"];
const RESP_HANDLING = ["log", "store", "parse"];
const STEP_TYPES = ["agent", "action", "api"];
const ACTION_CODES = ["SEND_EMAIL", "CREATE_TASK", "UPDATE_ENTITY_FIELDS"];
const INPUT_SOURCES = ["entity+timeline+memory", "entity+memory", "entity+timeline", "entity", "memory", "timeline"];

const EMPTY_AGENT = {
  agentCode: "", agentName: "", description: "", supportedEntities: "lead",
  systemPrompt: "", handoverPrompt: "", outputType: "TEXT",
  referenceDocPaths: "", allowedFsPaths: "",
  allowFileRead: "N", allowFileWrite: "N", allowFileEdit: "N",
  allowApiCall: "N", allowMemoryRead: "Y", allowMemoryWrite: "Y",
  allowInternetResearch: "N", isActive: "Y"
};
const EMPTY_API = {
  apiName: "", description: "", baseUrl: "", endpointPath: "", httpMethod: "POST",
  authType: "bearer", tokenValue: "", headerTemplate: "", requestTemplate: "",
  matchKeywords: "", responseHandlingType: "log", isActive: "Y"
};
const EMPTY_WF = {
  workflowCode: "", workflowName: "", description: "", entityType: "lead",
  workflowStepsJson: '[{"seq":1,"step_type":"agent","agent_code":"LEAD_ANALYZER","input_source":"entity+timeline+memory"}]',
  postExecutionActionJson: "", isActive: "Y"
};
const EMPTY_RULE = {
  ruleCode: "", ruleName: "", description: "", entityType: "lead",
  triggerSource: "scheduler", triggerEventType: "", triggerAgeingMinutes: 4320,
  conditionJson: '{"entity_filters":{"status_in":["working","open"]},"timeline_filters":{"ageing_gt_minutes":4320},"execution_limits":{"max_followup_count":3}}',
  workflowId: "", runFrequencyMinutes: 300, activeFlag: "Y"
};

const EMPTY_STEP = {
  step_type: "agent",
  agent_code: "",
  action_code: "",
  api_code: "",
  input_source: "entity+timeline+memory",
};

// ── Theme ─────────────────────────────────────────────────────────────────
const T = {
  bg: "#F0F4FF",
  card: "#FFFFFF",
  border: "#E2E8F0",
  text: "#1A202C",
  sub: "#64748B",
  muted: "#94A3B8",
  ai: "#6366F1",
  aiDark: "#4F46E5",
  aiLight: "#EEF2FF",
  success: "#059669",
  danger: "#DC2626",
  warn: "#D97706",
  info: "#0EA5E9",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px", fontSize: "13px",
    "& fieldset": { borderColor: T.border },
    "&:hover fieldset": { borderColor: T.ai },
    "&.Mui-focused fieldset": { borderColor: T.ai },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: T.ai },
};
const selSx = {
  borderRadius: "10px", fontSize: "13px",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: T.border },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: T.ai },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: T.ai },
};
const menuProps = { PaperProps: { sx: { borderRadius: "12px", mt: 0.5 } } };

// ── Small helpers ─────────────────────────────────────────────────────────
const Pill = ({ label, bg = T.aiLight, color = T.ai, border = "#C7D2FE" }) => (
  <Box sx={{ display: "inline-flex", alignItems: "center", background: bg, color, border: `1px solid ${border}`, borderRadius: "20px", px: 1.2, py: "2px", fontSize: "11px", fontWeight: 700, whiteSpace: "nowrap" }}>
    {label}
  </Box>
);

const YNBadge = ({ val, yLabel = "Yes", nLabel = "No" }) => (
  <Chip
    label={val === "Y" ? yLabel : nLabel} size="small"
    icon={val === "Y" ? <CheckCircleIcon sx={{ fontSize: "12px !important" }} /> : <CancelIcon sx={{ fontSize: "12px !important" }} />}
    sx={{
      fontSize: "10.5px", fontWeight: 700, height: 22,
      background: val === "Y" ? "#ECFDF5" : "#FEF2F2",
      color: val === "Y" ? T.success : T.danger,
      border: `1px solid ${val === "Y" ? "#A7F3D0" : "#FECACA"}`,
    }}
  />
);

const StatusChip = ({ status }) => {
  const map = {
    SUCCESS: { bg: "#ECFDF5", color: T.success, border: "#A7F3D0" },
    FAILED: { bg: "#FEF2F2", color: T.danger, border: "#FECACA" },
    PENDING: { bg: "#FFF7ED", color: T.warn, border: "#FED7AA" },
    SKIPPED: { bg: "#F8FAFC", color: T.sub, border: T.border },
    PARTIAL: { bg: "#FFFBEB", color: "#92400E", border: "#FDE68A" },
  };
  const s = map[status] || map.SKIPPED;
  return <Pill label={status} bg={s.bg} color={s.color} border={s.border} />;
};

const ColHead = ({ children }) => (
  <TableCell sx={{ fontSize: "11px", fontWeight: 800, color: T.sub, textTransform: "uppercase", letterSpacing: ".05em", py: 1.5, background: "#F8FAFC", borderBottom: `2px solid ${T.border}` }}>
    {children}
  </TableCell>
);

const TRow = ({ children }) => (
  <TableRow hover sx={{ "&:hover": { background: "#FAFBFF" }, "& td": { py: 1.3, borderColor: T.border } }}>
    {children}
  </TableRow>
);

// ── KPI Card ─────────────────────────────────────────────────────────────
const KpiCard = ({ icon, label, value, sub, gradient, onClick }) => (
  <Box onClick={onClick} sx={{
    flex: 1, borderRadius: "18px", p: "22px 24px", cursor: onClick ? "pointer" : "default",
    background: gradient, position: "relative", overflow: "hidden",
    boxShadow: "0 4px 24px rgba(99,102,241,.13)",
    transition: "transform .18s, box-shadow .18s",
    "&:hover": onClick ? { transform: "translateY(-2px)", boxShadow: "0 8px 32px rgba(99,102,241,.22)" } : {},
  }}>
    <Box sx={{ position: "absolute", right: -18, top: -18, width: 90, height: 90, borderRadius: "50%", background: "rgba(255,255,255,.12)" }} />
    <Box sx={{ position: "absolute", right: 10, top: 10, width: 44, height: 44, borderRadius: "12px", background: "rgba(255,255,255,.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {React.cloneElement(icon, { sx: { fontSize: 22, color: "#fff" } })}
    </Box>
    <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "rgba(255,255,255,.75)", textTransform: "uppercase", letterSpacing: ".08em", mb: 0.5 }}>{label}</Typography>
    <Typography sx={{ fontSize: "34px", fontWeight: 900, color: "#fff", lineHeight: 1 }}>{value}</Typography>
    {sub && <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,.7)", mt: 0.5, fontWeight: 600 }}>{sub}</Typography>}
  </Box>
);

// ── Custom Confirm Dialog ─────────────────────────────────────────────────
function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: "20px", overflow: "hidden", boxShadow: "0 25px 60px rgba(220,38,38,.18)" } }}>
      <Box sx={{ height: "4px", background: "linear-gradient(90deg, #DC2626, #EF4444, #F87171)" }} />
      <DialogContent sx={{ p: "32px 28px 24px", textAlign: "center" }}>
        <Box sx={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, #FEF2F2, #FEE2E2)", border: "2px solid #FECACA", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2.5 }}>
          <WarningAmberIcon sx={{ fontSize: 30, color: "#DC2626" }} />
        </Box>
        <Typography sx={{ fontSize: "17px", fontWeight: 800, color: T.text, mb: 1 }}>{title || "Confirm Delete"}</Typography>
        <Typography sx={{ fontSize: "13.5px", color: T.sub, lineHeight: 1.6 }}>{message || "Are you sure you want to delete this item? This action cannot be undone."}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1.5, justifyContent: "center" }}>
        <Button onClick={onCancel} variant="outlined" sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 700, fontSize: "13px", px: 3, py: 1, border: `1.5px solid ${T.border}`, color: T.sub, "&:hover": { background: "#F8FAFC", border: `1.5px solid ${T.muted}` } }}>Cancel</Button>
        <Button onClick={onConfirm} variant="contained" sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 800, fontSize: "13px", px: 3, py: 1, background: "linear-gradient(135deg, #DC2626, #EF4444)", boxShadow: "0 4px 16px rgba(220,38,38,.35)", "&:hover": { background: "linear-gradient(135deg, #B91C1C, #DC2626)" } }}>Delete</Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Step type icon & color helpers ────────────────────────────────────────
const stepIcon = (type) => ({ agent: "🤖", action: "⚡", api: "🔌" }[type] || "▸");
const stepGradient = (type) => ({
  agent: "linear-gradient(135deg,#6366F1,#818CF8)",
  action: "linear-gradient(135deg,#059669,#34D399)",
  api: "linear-gradient(135deg,#0EA5E9,#38BDF8)",
}[type] || "linear-gradient(135deg,#94A3B8,#CBD5E1)");

const stepCodeValue = (step) => {
  if (step.step_type === "agent") return step.agent_code || "";
  if (step.step_type === "action") return step.action_code || "";
  if (step.step_type === "api") return step.api_code || "";
  return "";
};
const stepCodeKey = (type) => ({ agent: "agent_code", action: "action_code", api: "api_code" }[type] || "agent_code");

// ── Workflow Step Builder ─────────────────────────────────────────────────
function WorkflowStepBuilder({ steps, onChange }) {
  const updateStep = (idx, patch) => {
    const next = steps.map((s, i) => i === idx ? { ...s, ...patch } : s);
    onChange(next);
  };

  const addStep = () => {
    const next = [...steps, { ...EMPTY_STEP, seq: steps.length + 1 }];
    onChange(next);
  };

  const removeStep = (idx) => {
    const next = steps.filter((_, i) => i !== idx).map((s, i) => ({ ...s, seq: i + 1 }));
    onChange(next);
  };

  const moveStep = (idx, dir) => {
    const next = [...steps];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    onChange(next.map((s, i) => ({ ...s, seq: i + 1 })));
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "linear-gradient(135deg,#FFF7ED,#FFEDD5)",
        border: `1px solid #FED7AA`, borderRadius: "12px 12px 0 0",
        px: 2, py: 1.2,
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <AccountTreeIcon sx={{ fontSize: 16, color: T.warn }} />
          <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#92400E" }}>
            Step Builder ({steps.length} step{steps.length !== 1 ? "s" : ""})
          </Typography>
        </Box>
        <Button
          size="small" startIcon={<AddIcon sx={{ fontSize: "14px !important" }} />}
          onClick={addStep}
          sx={{
            textTransform: "none", fontSize: "12px", fontWeight: 700,
            color: T.warn, border: `1px solid #FED7AA`, borderRadius: "8px",
            px: 1.5, py: 0.4,
            "&:hover": { background: "#FEF3C7", border: `1px solid ${T.warn}` }
          }}
        >
           Add Step
        </Button>
      </Box>

      {/* Steps */}
      <Box sx={{
        border: `1px solid #FED7AA`, borderTop: "none",
        borderRadius: "0 0 12px 12px",
        background: "#FFFBF5",
        overflow: "hidden",
      }}>
        {steps.length === 0 && (
          <Box sx={{ py: 5, textAlign: "center" }}>
            <Typography sx={{ fontSize: "13px", color: T.muted }}>No steps yet. Click "+ Add Step" to begin.</Typography>
          </Box>
        )}

        {steps.map((step, idx) => (
          <Box key={idx} sx={{
            borderBottom: idx < steps.length - 1 ? `1px solid #FED7AA` : "none",
            p: 2,
            background: idx % 2 === 0 ? "#FFFBF5" : "#FFF8EE",
            transition: "background .15s",
            "&:hover": { background: "#FEF3C7" },
          }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>

              {/* Seq Badge */}
              <Box sx={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0, mt: 0.4,
                background: stepGradient(step.step_type),
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "11px", fontWeight: 900, color: "#fff",
                boxShadow: "0 2px 8px rgba(0,0,0,.15)",
              }}>
                {step.seq || idx + 1}
              </Box>

              {/* Fields */}
              <Box sx={{ flex: 1, display: "grid", gridTemplateColumns: "140px 1fr 1fr", gap: 1.5, alignItems: "center" }}>
                {/* Step Type */}
                <FormControl size="small" fullWidth>
                  <InputLabel sx={{ fontSize: "12px" }}>Step Type</InputLabel>
                  <Select
                    value={step.step_type || "agent"}
                    label="Step Type"
                    onChange={e => {
                      const t = e.target.value;
                      updateStep(idx, {
                        step_type: t, agent_code: "", action_code: "", api_code: "",
                        input_source: t === "action" ? "" : "entity+timeline+memory"
                      });
                    }}
                    sx={{ ...selSx, fontSize: "12px", "& .MuiSelect-select": { py: "7px" } }}
                    MenuProps={menuProps}
                  >
                    {STEP_TYPES.map(v => (
                      <MenuItem key={v} value={v} sx={{ fontSize: "13px" }}>
                        {stepIcon(v)} &nbsp; {v.charAt(0).toUpperCase() + v.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Code field */}
                {step.step_type === "action" ? (
                  <FormControl size="small" fullWidth>
                    <InputLabel sx={{ fontSize: "12px" }}>Action Code</InputLabel>
                    <Select
                      value={step.action_code || ""}
                      label="Action Code"
                      onChange={e => updateStep(idx, { action_code: e.target.value })}
                      sx={{ ...selSx, fontSize: "12px", "& .MuiSelect-select": { py: "7px" } }}
                      MenuProps={menuProps}
                    >
                      {ACTION_CODES.map(v => <MenuItem key={v} value={v} sx={{ fontSize: "13px", fontFamily: "monospace" }}>{v}</MenuItem>)}
                    </Select>
                  </FormControl>
                ) : (
                  <TextField
                    size="small"
                    label={step.step_type === "agent" ? "Agent Code" : "API Code"}
                    value={stepCodeValue(step)}
                    onChange={e => updateStep(idx, { [stepCodeKey(step.step_type)]: e.target.value.toUpperCase() })}
                    placeholder={step.step_type === "agent" ? "LEAD_ANALYZER" : "SEND_NOTIFICATION"}
                    sx={{ ...inputSx, "& input": { fontSize: "12px", fontFamily: "monospace", py: "7px" } }}
                  />
                )}

                {/* Input Source */}
                {step.step_type !== "action" ? (
                  <FormControl size="small" fullWidth>
                    <InputLabel sx={{ fontSize: "12px" }}>Input Source</InputLabel>
                    <Select
                      value={step.input_source || "entity+timeline+memory"}
                      label="Input Source"
                      onChange={e => updateStep(idx, { input_source: e.target.value })}
                      sx={{ ...selSx, fontSize: "12px", "& .MuiSelect-select": { py: "7px" } }}
                      MenuProps={menuProps}
                    >
                      {INPUT_SOURCES.map(v => <MenuItem key={v} value={v} sx={{ fontSize: "12px", fontFamily: "monospace" }}>{v}</MenuItem>)}
                    </Select>
                  </FormControl>
                ) : (
                  <Box /> // placeholder for grid alignment
                )}
              </Box>

              {/* Up / Down / Delete */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, flexShrink: 0, mt: 0.2 }}>
                <IconButton size="small" onClick={() => moveStep(idx, -1)} disabled={idx === 0}
                  sx={{ p: 0.3, color: T.sub, "&:hover": { color: "#7C3AED", background: "#F5F3FF" }, "&.Mui-disabled": { opacity: 0.3 } }}>
                  <KeyboardArrowUpIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <IconButton size="small" onClick={() => moveStep(idx, 1)} disabled={idx === steps.length - 1}
                  sx={{ p: 0.3, color: T.sub, "&:hover": { color: "#7C3AED", background: "#F5F3FF" }, "&.Mui-disabled": { opacity: 0.3 } }}>
                  <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
              <IconButton size="small" onClick={() => removeStep(idx)}
                sx={{ flexShrink: 0, mt: 0.3, color: T.danger, "&:hover": { background: "#FEF2F2" }, p: 0.5 }}>
                <DeleteIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Visual chain preview */}
      {steps.length > 0 && (
        <Box sx={{ mt: 1.5, display: "flex", gap: 0.8, flexWrap: "wrap", alignItems: "center", px: 0.5 }}>
          {steps.map((s, si) => (
            <React.Fragment key={si}>
              <Box sx={{
                display: "flex", alignItems: "center", gap: 0.7,
                background: "#F8FAFC", border: `1px solid ${T.border}`,
                borderRadius: "10px", px: 1.2, py: 0.6,
              }}>
                <Box sx={{
                  width: 18, height: 18, borderRadius: "50%",
                  background: stepGradient(s.step_type),
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "9px", fontWeight: 900, color: "#fff"
                }}>
                  {si + 1}
                </Box>
                <Typography sx={{ fontSize: "11px", fontWeight: 700, color: T.text }}>
                  {stepIcon(s.step_type)} {stepCodeValue(s) || `(${s.step_type})`}
                </Typography>
              </Box>
              {si < steps.length - 1 && (
                <Typography sx={{ color: T.muted, fontSize: 13, fontWeight: 700 }}>→</Typography>
              )}
            </React.Fragment>
          ))}
        </Box>
      )}
    </Box>
  );
}

// ── Parse steps helper ────────────────────────────────────────────────────
function parseSteps(json) {
  try {
    const parsed = JSON.parse(json || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// ── Main Component ────────────────────────────────────────────────────────
export default function AIRuleEngine() {
  const [tab, setTab] = useState(0);
  const [agents, setAgents] = useState([]);
  const [apis, setApis] = useState([]);
  const [wfs, setWfs] = useState([]);
  const [rules, setRules] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", sev: "success" });

  const [confirmDlg, setConfirmDlg] = useState({ open: false, title: "", message: "", onConfirm: null });

  const [agentDlg, setAgentDlg] = useState(false); const [agentForm, setAgentForm] = useState(EMPTY_AGENT); const [editAgentId, setEditAgentId] = useState(null);
  const [apiDlg, setApiDlg] = useState(false); const [apiForm, setApiForm] = useState(EMPTY_API); const [editApiId, setEditApiId] = useState(null);
  const [wfDlg, setWfDlg] = useState(false); const [wfForm, setWfForm] = useState(EMPTY_WF); const [editWfId, setEditWfId] = useState(null);
  // ── Workflow step builder state (parallel to wfForm.workflowStepsJson) ──
  const [wfSteps, setWfSteps] = useState(parseSteps(EMPTY_WF.workflowStepsJson));

  const [ruleDlg, setRuleDlg] = useState(false); const [ruleForm, setRuleForm] = useState(EMPTY_RULE); const [editRuleId, setEditRuleId] = useState(null);
  const [logDlg, setLogDlg] = useState(false); const [logDetail, setLogDetail] = useState(null);
  const [engineRunning, setEngineRunning] = useState(false);

  const toast = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  // ── Fetch ─────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [a, ap, w, r, l, s] = await Promise.all([
        api.get("/ai-rule-engine/agents"),
        api.get("/ai-rule-engine/api-tools"),
        api.get("/ai-rule-engine/workflows"),
        api.get("/ai-rule-engine/rules"),
        api.get("/ai-rule-engine/logs"),
        api.get("/ai-rule-engine/logs/stats"),
      ]);
      setAgents(a.data || []); setApis(ap.data || []); setWfs(w.data || []);
      setRules(r.data || []); setLogs(l.data || []); setStats(s.data || {});
    } catch { toast("Failed to load data", "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Engine Run ──────────────────────────────────────────────────────────
  const runEngine = async () => {
    setEngineRunning(true);
    try {
      const r = await api.post("/ai-rule-engine/rules/run");
      const d = r.data;
      toast(`Engine run complete — Processed: ${d.processed}, Skipped: ${d.skipped}, Failed: ${d.failed}`);
      fetchAll();
    } catch { toast("Engine run failed", "error"); }
    finally { setEngineRunning(false); }
  };

  // ── CRUD helpers ───────────────────────────────────────────────────────
  const save = async (url, form, editId, onDone, label) => {
    try {
      if (editId) await api.put(`${url}/${editId}`, form);
      else await api.post(url, form);
      toast(`${label} ${editId ? "updated" : "created"}`);
      onDone(); fetchAll();
    } catch (e) { toast(e.response?.data?.message || "Save failed", "error"); }
  };

  const del = (url, id, label) => {
    setConfirmDlg({
      open: true,
      title: `Delete ${label}`,
      message: `Are you sure you want to delete this ${label}? This action cannot be undone.`,
      onConfirm: async () => {
        setConfirmDlg(p => ({ ...p, open: false }));
        try {
          await api.delete(`${url}/${id}`);
          toast(`${label} deleted`);
          fetchAll();
        } catch { toast("Delete failed", "error"); }
      },
    });
  };

  const toggle = async (url, id) => {
    try { await api.patch(`${url}/${id}/toggle`); fetchAll(); }
    catch { toast("Toggle failed", "error"); }
  };

  const wfName = id => wfs.find(w => w.id === id)?.workflowName || (id ? `Workflow #${id}` : "—");

  // ── Workflow dialog open helpers ────────────────────────────────────────
  const openNewWf = () => {
    const initialSteps = parseSteps(EMPTY_WF.workflowStepsJson);
    setWfForm(EMPTY_WF);
    setWfSteps(initialSteps);
    setEditWfId(null);
    setWfDlg(true);
  };

  const openEditWf = (w) => {
    const steps = parseSteps(w.workflowStepsJson);
    setWfForm({ ...w });
    setWfSteps(steps);
    setEditWfId(w.id);
    setWfDlg(true);
  };

  // When steps change in builder, sync JSON to wfForm
  const handleWfStepsChange = (newSteps) => {
    setWfSteps(newSteps);
    setWfForm(p => ({ ...p, workflowStepsJson: JSON.stringify(newSteps) }));
  };

  // ── Save workflow ──────────────────────────────────────────────────────
  const saveWorkflow = () => {
    if (wfSteps.length === 0) {
      toast("Please add at least one workflow step", "error");
      return;
    }
    const invalidStep = wfSteps.find(s => !stepCodeValue(s));
    if (invalidStep) {
      toast(`Step ${invalidStep.seq}: please fill in the ${stepCodeKey(invalidStep.step_type).replace("_code", " code")}`, "error");
      return;
    }
    const finalForm = { ...wfForm, workflowStepsJson: JSON.stringify(wfSteps) };
    save("/ai-rule-engine/workflows", finalForm, editWfId, () => setWfDlg(false), "Workflow");
  };

  // ── Derived ────────────────────────────────────────────────────────────
  const activeRules = rules.filter(r => r.activeFlag === "Y").length;
  const activeAgents = agents.filter(a => a.isActive === "Y").length;

  return (
    <Box sx={{ minHeight: "100vh", background: T.bg }}>

      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <Box sx={{ background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #6366F1 100%)", px: 4, pt: 3.5, pb: 0, position: "relative", overflow: "hidden" }}>
        {[[-60, -60, 220], [400, -80, 160], [750, 30, 120]].map(([x, y, s], i) => (
          <Box key={i} sx={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: "rgba(255,255,255,.07)", pointerEvents: "none" }} />
        ))}

        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.8 }}>
              <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,.6)", fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase" }}>CRM Automation</Typography>
              <Box sx={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,.4)" }} />
              <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,.6)", fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase" }}>AI Rule Engine</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
              <Box sx={{ width: 44, height: 44, borderRadius: "14px", background: "rgba(255,255,255,.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <AutoAwesomeIcon sx={{ fontSize: 24, color: "#fff" }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "26px", fontWeight: 900, color: "#fff", lineHeight: 1.1 }}>AI Rule Engine</Typography>
                <Typography sx={{ fontSize: "13px", color: "rgba(255,255,255,.7)", fontWeight: 500 }}>Intelligent automation with memory, agents & multi-step workflows</Typography>
              </Box>
              <Box sx={{ ml: 1, px: 2, py: "4px", borderRadius: "20px", background: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.3)" }}>
                <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#fff", letterSpacing: ".06em" }}>AI POWERED</Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", pt: 0.5 }}>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={fetchAll}
              sx={{ textTransform: "none", borderRadius: "10px", border: "1.5px solid rgba(255,255,255,.4)", color: "#fff", fontWeight: 700, fontSize: "13px", px: 2, "&:hover": { background: "rgba(255,255,255,.12)", border: "1.5px solid rgba(255,255,255,.6)" } }}>
              Refresh
            </Button>
            <Button variant="contained"
              startIcon={engineRunning ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : <PlayArrowIcon />}
              onClick={runEngine} disabled={engineRunning}
              sx={{ textTransform: "none", borderRadius: "10px", background: "rgba(255,255,255,.2)", border: "1.5px solid rgba(255,255,255,.5)", backdropFilter: "blur(8px)", fontWeight: 800, fontSize: "13px", px: 2.5, color: "#fff", "&:hover": { background: "rgba(255,255,255,.3)" }, boxShadow: "none" }}>
              {engineRunning ? "Running…" : "▶ Run Engine Now"}
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 2, mt: 3, mx: -1, px: 1, pb: 0, position: "relative", zIndex: 1 }}>
          <KpiCard icon={<SmartToyIcon />} label="AI Agents" value={agents.length} sub={`${activeAgents} active`} gradient="linear-gradient(135deg,#6366F1,#818CF8)" onClick={() => setTab(0)} />
          <KpiCard icon={<ApiIcon />} label="API Tools" value={apis.length} sub={`${apis.filter(a => a.isActive === "Y").length} active`} gradient="linear-gradient(135deg,#0EA5E9,#38BDF8)" onClick={() => setTab(1)} />
          <KpiCard icon={<AccountTreeIcon />} label="AI Workflows" value={wfs.length} sub={`${wfs.filter(w => w.isActive === "Y").length} active`} gradient="linear-gradient(135deg,#7C3AED,#A78BFA)" onClick={() => setTab(2)} />
          <KpiCard icon={<GavelIcon />} label="AI Rules" value={rules.length} sub={`${activeRules} active`} gradient="linear-gradient(135deg,#059669,#34D399)" onClick={() => setTab(3)} />
          <KpiCard icon={<ListAltIcon />} label="Executions" value={stats.total || 0} sub={`${stats.success || 0} success · ${stats.failed || 0} failed`} gradient="linear-gradient(135deg,#D97706,#FBBF24)" onClick={() => setTab(4)} />
        </Box>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{
          mt: 2,
          "& .MuiTab-root": { color: "rgba(255,255,255,.6)", fontWeight: 700, fontSize: "13px", textTransform: "none", minHeight: 44, py: 0, px: 2 },
          "& .Mui-selected": { color: "#fff !important" },
          "& .MuiTabs-indicator": { background: "#fff", height: 3, borderRadius: "3px 3px 0 0" },
        }}>
          {[
            { icon: <SmartToyIcon sx={{ fontSize: 16 }} />, label: `Agents (${agents.length})` },
            { icon: <ApiIcon sx={{ fontSize: 16 }} />, label: `API Tools (${apis.length})` },
            { icon: <AccountTreeIcon sx={{ fontSize: 16 }} />, label: `Workflows (${wfs.length})` },
            { icon: <GavelIcon sx={{ fontSize: 16 }} />, label: `AI Rules (${rules.length})` },
            { icon: <ListAltIcon sx={{ fontSize: 16 }} />, label: `Execution Logs (${logs.length})` },
          ].map((t, i) => (
            <Tab key={i} icon={t.icon} iconPosition="start" label={t.label} />
          ))}
        </Tabs>
      </Box>

      {/* ── TAB BODY ─────────────────────────────────────────────────────── */}
      <Box sx={{ p: 3 }}>

        {/* ── TAB 0: AGENTS ── */}
        {tab === 0 && (
          <Box sx={{ background: T.card, borderRadius: "16px", border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2.5, borderBottom: `1px solid ${T.border}` }}>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 800, color: T.text }}>🤖 AI Agent Master</Typography>
                <Typography sx={{ fontSize: "12px", color: T.sub }}>Configure intelligent agents with prompts, permissions and output types</Typography>
              </Box>
              <Button variant="contained" startIcon={<AddIcon />}
                onClick={() => { setAgentForm(EMPTY_AGENT); setEditAgentId(null); setAgentDlg(true); }}
                sx={{ background: T.ai, textTransform: "none", borderRadius: "10px", fontWeight: 700, "&:hover": { background: T.aiDark } }}>
                New Agent
              </Button>
            </Box>
            {loading ? <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}><CircularProgress sx={{ color: T.ai }} /></Box>
              : agents.length === 0 ? <EmptyState icon="🤖" title="No agents yet" sub="Create your first AI agent to power your workflows" />
                : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead><TableRow>{["Agent Code", "Name", "Entities", "Output", "Memory R/W", "API", "Internet", "Status", "Actions"].map(h => <ColHead key={h}>{h}</ColHead>)}</TableRow></TableHead>
                      <TableBody>
                        {agents.map(a => (
                          <TRow key={a.id}>
                            <TableCell><Typography sx={{ fontSize: "12px", fontWeight: 700, color: T.ai, fontFamily: "monospace" }}>{a.agentCode}</Typography></TableCell>
                            <TableCell>
                              <Typography sx={{ fontSize: "13px", fontWeight: 700, color: T.text }}>{a.agentName}</Typography>
                              {a.description && <Typography sx={{ fontSize: "11px", color: T.muted }}>{a.description.substring(0, 60)}{a.description.length > 60 ? "..." : ""}</Typography>}
                            </TableCell>
                            <TableCell>{(a.supportedEntities || "").split(",").map(e => <Pill key={e} label={e.trim()} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" />)}</TableCell>
                            <TableCell><Pill label={a.outputType || "TEXT"} bg={a.outputType === "JSON" ? "#F0FDF4" : a.outputType === "DOCUMENT" ? "#FDF4FF" : "#F8FAFC"} color={a.outputType === "JSON" ? "#15803D" : a.outputType === "DOCUMENT" ? T.ai : T.sub} border={a.outputType === "JSON" ? "#BBF7D0" : a.outputType === "DOCUMENT" ? "#E9D5FF" : T.border} /></TableCell>
                            <TableCell>
                              <Box sx={{ display: "flex", gap: 0.5 }}>
                                <Pill label={`R:${a.allowMemoryRead}`} bg={a.allowMemoryRead === "Y" ? "#ECFDF5" : "#F8FAFC"} color={a.allowMemoryRead === "Y" ? T.success : T.muted} border={a.allowMemoryRead === "Y" ? "#A7F3D0" : T.border} />
                                <Pill label={`W:${a.allowMemoryWrite}`} bg={a.allowMemoryWrite === "Y" ? "#ECFDF5" : "#F8FAFC"} color={a.allowMemoryWrite === "Y" ? T.success : T.muted} border={a.allowMemoryWrite === "Y" ? "#A7F3D0" : T.border} />
                              </Box>
                            </TableCell>
                            <TableCell><YNBadge val={a.allowApiCall} /></TableCell>
                            <TableCell><YNBadge val={a.allowInternetResearch} /></TableCell>
                            <TableCell>
                              <Chip label={a.isActive === "Y" ? "Active" : "Inactive"} size="small" onClick={() => toggle("/ai-rule-engine/agents", a.id)}
                                sx={{ fontSize: "11px", fontWeight: 700, cursor: "pointer", background: a.isActive === "Y" ? "#ECFDF5" : "#FEF2F2", color: a.isActive === "Y" ? T.success : T.danger, border: `1px solid ${a.isActive === "Y" ? "#A7F3D0" : "#FECACA"}` }} />
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: "flex", gap: 0.5 }}>
                                <IconButton size="small" onClick={() => { setAgentForm({ ...a }); setEditAgentId(a.id); setAgentDlg(true); }} sx={{ color: T.ai, "&:hover": { background: T.aiLight } }}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
                                <IconButton size="small" onClick={() => del("/ai-rule-engine/agents", a.id, "Agent")} sx={{ color: T.danger, "&:hover": { background: "#FEF2F2" } }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                              </Box>
                            </TableCell>
                          </TRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
          </Box>
        )}

        {/* ── TAB 1: API TOOLS ── */}
        {tab === 1 && (
          <Box sx={{ background: T.card, borderRadius: "16px", border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2.5, borderBottom: `1px solid ${T.border}` }}>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 800, color: T.text }}>🔌 API Tool Master</Typography>
                <Typography sx={{ fontSize: "12px", color: T.sub }}>Configure external APIs that agents can call during workflow execution</Typography>
              </Box>
              <Button variant="contained" startIcon={<AddIcon />}
                onClick={() => { setApiForm(EMPTY_API); setEditApiId(null); setApiDlg(true); }}
                sx={{ background: T.info, textTransform: "none", borderRadius: "10px", fontWeight: 700, "&:hover": { background: "#0284C7" } }}>
                New API Tool
              </Button>
            </Box>
            {apis.length === 0 ? <EmptyState icon="🔌" title="No API tools yet" sub="Add external APIs so agents can call them" />
              : (
                <TableContainer>
                  <Table size="small">
                    <TableHead><TableRow>{["API Name", "Endpoint", "Method", "Auth Type", "Keywords", "Resp Handling", "Status", "Actions"].map(h => <ColHead key={h}>{h}</ColHead>)}</TableRow></TableHead>
                    <TableBody>
                      {apis.map(a => (
                        <TRow key={a.id}>
                          <TableCell>
                            <Typography sx={{ fontSize: "13px", fontWeight: 700, color: T.text }}>{a.apiName}</Typography>
                            {a.description && <Typography sx={{ fontSize: "11px", color: T.muted }}>{a.description.substring(0, 50)}</Typography>}
                          </TableCell>
                          <TableCell><Typography sx={{ fontSize: "12px", fontFamily: "monospace", color: T.sub }}>{a.baseUrl}{a.endpointPath}</Typography></TableCell>
                          <TableCell><Pill label={a.httpMethod || "POST"} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" /></TableCell>
                          <TableCell><Pill label={a.authType || "—"} bg="#FDF4FF" color={T.ai} border="#E9D5FF" /></TableCell>
                          <TableCell><Typography sx={{ fontSize: "11.5px", color: T.sub }}>{a.matchKeywords || "—"}</Typography></TableCell>
                          <TableCell><Pill label={a.responseHandlingType || "log"} bg="#F0FDF4" color={T.success} border="#BBF7D0" /></TableCell>
                          <TableCell>
                            <Chip label={a.isActive === "Y" ? "Active" : "Inactive"} size="small" onClick={() => toggle("/ai-rule-engine/api-tools", a.id)}
                              sx={{ fontSize: "11px", fontWeight: 700, cursor: "pointer", background: a.isActive === "Y" ? "#ECFDF5" : "#FEF2F2", color: a.isActive === "Y" ? T.success : T.danger, border: `1px solid ${a.isActive === "Y" ? "#A7F3D0" : "#FECACA"}` }} />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", gap: 0.5 }}>
                              <IconButton size="small" onClick={() => { setApiForm({ ...a }); setEditApiId(a.id); setApiDlg(true); }} sx={{ color: T.info }}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
                              <IconButton size="small" onClick={() => del("/ai-rule-engine/api-tools", a.id, "API Tool")} sx={{ color: T.danger }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                            </Box>
                          </TableCell>
                        </TRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
          </Box>
        )}

        {/* ── TAB 2: WORKFLOWS ── */}
        {tab === 2 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 800, color: T.text }}>⚡ AI Workflow Master</Typography>
                <Typography sx={{ fontSize: "12px", color: T.sub }}>Multi-step agent sequences triggered by AI rules</Typography>
              </Box>
              <Button variant="contained" startIcon={<AddIcon />}
                onClick={openNewWf}
                sx={{ background: "#7C3AED", textTransform: "none", borderRadius: "10px", fontWeight: 700, "&:hover": { background: "#6D28D9" } }}>
                New Workflow
              </Button>
            </Box>
            {wfs.length === 0 ? <EmptyState icon="⚡" title="No AI workflows yet" sub="Create multi-step workflows for your agents to execute" />
              : wfs.map(w => {
                let steps = [];
                try { steps = JSON.parse(w.workflowStepsJson || "[]"); } catch { }
                return (
                  <Box key={w.id} sx={{ background: T.card, borderRadius: "16px", border: `1px solid ${T.border}`, p: 2.5 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box sx={{ width: 42, height: 42, borderRadius: "12px", background: "linear-gradient(135deg,#7C3AED,#A78BFA)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <AccountTreeIcon sx={{ fontSize: 20, color: "#fff" }} />
                        </Box>
                        <Box>
                          <Typography sx={{ fontSize: "14px", fontWeight: 800, color: T.text }}>{w.workflowName}</Typography>
                          <Box sx={{ display: "flex", gap: 1, mt: 0.3 }}>
                            <Typography sx={{ fontSize: "11px", color: T.muted }}>ID: {w.id}</Typography>
                            <Typography sx={{ fontSize: "11px", color: T.muted }}>·</Typography>
                            <Pill label={w.entityType || "—"} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" />
                            <Typography sx={{ fontSize: "11px", color: T.muted }}>·</Typography>
                            <Typography sx={{ fontSize: "11px", color: T.muted }}>{steps.length} step{steps.length !== 1 ? "s" : ""}</Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                        <Chip label={w.isActive === "Y" ? "Active" : "Inactive"} size="small"
                          sx={{ fontSize: "11px", fontWeight: 700, background: w.isActive === "Y" ? "#ECFDF5" : "#FEF2F2", color: w.isActive === "Y" ? T.success : T.danger }} />
                        <IconButton size="small" onClick={() => openEditWf(w)} sx={{ color: "#7C3AED" }}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
                        <IconButton size="small" onClick={() => del("/ai-rule-engine/workflows", w.id, "Workflow")} sx={{ color: T.danger }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                      </Box>
                    </Box>
                    {w.description && <Typography sx={{ fontSize: "12.5px", color: T.sub, mb: 1.5 }}>{w.description}</Typography>}
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
                      {steps.map((s, si) => (
                        <React.Fragment key={si}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, background: "#F8FAFC", border: `1px solid ${T.border}`, borderRadius: "10px", px: 1.5, py: 0.8 }}>
                            <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: stepGradient(s.step_type), color: "#fff", fontSize: "10px", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.seq || si + 1}</Box>
                            <Typography sx={{ fontSize: "11.5px", fontWeight: 600, color: T.text }}>
                              {stepIcon(s.step_type)} {s.agent_code || s.action_code || s.api_code || s.step_type}
                            </Typography>
                          </Box>
                          {si < steps.length - 1 && <Typography sx={{ color: T.muted, fontSize: 14 }}>→</Typography>}
                        </React.Fragment>
                      ))}
                    </Box>
                  </Box>
                );
              })}
          </Box>
        )}

        {/* ── TAB 3: AI RULES ── */}
        {tab === 3 && (
          <Box sx={{ background: T.card, borderRadius: "16px", border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2.5, borderBottom: `1px solid ${T.border}` }}>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 800, color: T.text }}>📋 AI Rule Master</Typography>
                <Typography sx={{ fontSize: "12px", color: T.sub }}>Define when AI workflows trigger — entity conditions, ageing thresholds, timeline patterns</Typography>
              </Box>
              <Button variant="contained" startIcon={<AddIcon />}
                onClick={() => { setRuleForm(EMPTY_RULE); setEditRuleId(null); setRuleDlg(true); }}
                sx={{ background: T.success, textTransform: "none", borderRadius: "10px", fontWeight: 700, "&:hover": { background: "#047857" } }}>
                New AI Rule
              </Button>
            </Box>
            {rules.length === 0 ? <EmptyState icon="📋" title="No AI rules yet" sub="Create rules to define when workflows should automatically run" />
              : (
                <TableContainer>
                  <Table size="small">
                    <TableHead><TableRow>{["Rule Code", "Name", "Entity", "Trigger", "Ageing", "Workflow", "Frequency", "Status", "Actions"].map(h => <ColHead key={h}>{h}</ColHead>)}</TableRow></TableHead>
                    <TableBody>
                      {rules.map(r => (
                        <TRow key={r.id}>
                          <TableCell><Typography sx={{ fontSize: "12px", fontWeight: 700, color: T.success, fontFamily: "monospace" }}>{r.ruleCode}</Typography></TableCell>
                          <TableCell>
                            <Typography sx={{ fontSize: "13px", fontWeight: 700, color: T.text }}>{r.ruleName}</Typography>
                            {r.description && <Typography sx={{ fontSize: "11px", color: T.muted }}>{r.description.substring(0, 55)}</Typography>}
                          </TableCell>
                          <TableCell><Pill label={r.entityType || "—"} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" /></TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.4 }}>
                              <Pill label={r.triggerSource || "—"} bg="#F0FDF4" color={T.success} border="#BBF7D0" />
                              {r.triggerEventType && <Typography sx={{ fontSize: "10.5px", color: T.muted }}>{r.triggerEventType}</Typography>}
                            </Box>
                          </TableCell>
                          <TableCell>
                            {r.triggerAgeingMinutes
                              ? <Box><Typography sx={{ fontSize: "13px", fontWeight: 700, color: T.text }}>{Math.round(r.triggerAgeingMinutes / 60 / 24)}d</Typography><Typography sx={{ fontSize: "10px", color: T.muted }}>{r.triggerAgeingMinutes} min</Typography></Box>
                              : <Typography sx={{ fontSize: "12px", color: T.muted }}>—</Typography>}
                          </TableCell>
                          <TableCell>
                            {r.workflowId
                              ? <Pill label={`⚡ ${wfName(r.workflowId)}`} bg="#F5F3FF" color="#7C3AED" border="#DDD6FE" />
                              : <Typography sx={{ fontSize: "12px", color: T.muted }}>—</Typography>}
                          </TableCell>
                          <TableCell><Typography sx={{ fontSize: "12px", color: T.sub }}>{r.runFrequencyMinutes ? `${r.runFrequencyMinutes} min` : "—"}</Typography></TableCell>
                          <TableCell>
                            <Chip label={r.activeFlag === "Y" ? "Active" : "Inactive"} size="small" onClick={() => toggle("/ai-rule-engine/rules", r.id)}
                              sx={{ fontSize: "11px", fontWeight: 700, cursor: "pointer", background: r.activeFlag === "Y" ? "#ECFDF5" : "#FEF2F2", color: r.activeFlag === "Y" ? T.success : T.danger, border: `1px solid ${r.activeFlag === "Y" ? "#A7F3D0" : "#FECACA"}` }} />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", gap: 0.5 }}>
                              <IconButton size="small" onClick={() => { setRuleForm({ ...r, workflowId: r.workflowId || "" }); setEditRuleId(r.id); setRuleDlg(true); }} sx={{ color: T.success }}><EditIcon sx={{ fontSize: 16 }} /></IconButton>
                              <IconButton size="small" onClick={() => del("/ai-rule-engine/rules", r.id, "AI Rule")} sx={{ color: T.danger }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
                            </Box>
                          </TableCell>
                        </TRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
          </Box>
        )}

        {/* ── TAB 4: EXECUTION LOGS ── */}
        {tab === 4 && (
          <Box sx={{ background: T.card, borderRadius: "16px", border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2.5, borderBottom: `1px solid ${T.border}` }}>
              <Box>
                <Typography sx={{ fontSize: "15px", fontWeight: 800, color: T.text }}>📊 Execution Logs</Typography>
                <Typography sx={{ fontSize: "12px", color: T.sub }}>Full trace of every AI rule execution with step-level detail</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                {[["Total", stats.total || 0, "#6366F1"], ["Success", stats.success || 0, T.success], ["Failed", stats.failed || 0, T.danger], ["Pending", stats.pending || 0, T.warn]].map(([l, v, c]) => (
                  <Box key={l} sx={{ textAlign: "center", px: 1.5, py: 0.8, borderRadius: "10px", background: `${c}12`, border: `1px solid ${c}30` }}>
                    <Typography sx={{ fontSize: "18px", fontWeight: 800, color: c, lineHeight: 1 }}>{v}</Typography>
                    <Typography sx={{ fontSize: "10px", color: c, fontWeight: 700 }}>{l}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
            {logs.length === 0 ? <EmptyState icon="📊" title="No executions yet" sub="Run the engine to see execution logs here" />
              : (
                <TableContainer>
                  <Table size="small">
                    <TableHead><TableRow>{["ID", "Rule", "Entity", "Workflow", "Status", "Steps", "Started At", "Duration", "Actions"].map(h => <ColHead key={h}>{h}</ColHead>)}</TableRow></TableHead>
                    <TableBody>
                      {logs.slice().reverse().map(l => {
                        const dur = l.executionStartedAt && l.executionCompletedAt
                          ? Math.round((new Date(l.executionCompletedAt) - new Date(l.executionStartedAt)) / 1000) + "s" : "—";
                        return (
                          <TRow key={l.id}>
                            <TableCell><Typography sx={{ fontSize: "12px", fontWeight: 700, color: T.muted }}>#{l.id}</Typography></TableCell>
                            <TableCell><Typography sx={{ fontSize: "12px", color: T.sub }}>Rule #{l.ruleId || "—"}</Typography></TableCell>
                            <TableCell>
                              {l.entityType ? <Pill label={`${l.entityType}${l.entityId ? ` #${l.entityId}` : ""}`} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" />
                                : <Typography sx={{ fontSize: "12px", color: T.muted }}>—</Typography>}
                            </TableCell>
                            <TableCell><Typography sx={{ fontSize: "12px", color: T.sub }}>WF #{l.workflowId || "—"}</Typography></TableCell>
                            <TableCell><StatusChip status={l.executionStatus} /></TableCell>
                            <TableCell><Typography sx={{ fontSize: "13px", fontWeight: 700, color: T.text }}>{l.stepsExecuted || 0}</Typography></TableCell>
                            <TableCell><Typography sx={{ fontSize: "11.5px", color: T.muted }}>{l.executionStartedAt ? new Date(l.executionStartedAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}</Typography></TableCell>
                            <TableCell><Typography sx={{ fontSize: "12px", color: T.sub }}>{dur}</Typography></TableCell>
                            <TableCell>
                              <Button size="small" variant="outlined" onClick={() => { setLogDetail(l); setLogDlg(true); }}
                                sx={{ textTransform: "none", fontSize: "11px", borderRadius: "8px", border: `1px solid ${T.border}`, color: T.ai, fontWeight: 700, py: 0.3, px: 1.2 }}>
                                Details
                              </Button>
                            </TableCell>
                          </TRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
          </Box>
        )}
      </Box>

      {/* ── DIALOGS ──────────────────────────────────────────────────────────── */}

      <ConfirmDialog
        open={confirmDlg.open}
        title={confirmDlg.title}
        message={confirmDlg.message}
        onConfirm={confirmDlg.onConfirm}
        onCancel={() => setConfirmDlg(p => ({ ...p, open: false }))}
      />

      {/* Agent Dialog */}
      <AiDialog open={agentDlg} onClose={() => setAgentDlg(false)} title={editAgentId ? "Edit AI Agent" : "New AI Agent"} icon="🤖" accent={T.ai}
        onSave={() => save("/ai-rule-engine/agents", agentForm, editAgentId, () => setAgentDlg(false), "Agent")}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField label="Agent Code *" value={agentForm.agentCode} onChange={e => setAgentForm(p => ({ ...p, agentCode: e.target.value }))} size="small" sx={inputSx} placeholder="e.g. LEAD_ANALYZER" disabled={!!editAgentId} />
            <TextField label="Agent Name *" value={agentForm.agentName} onChange={e => setAgentForm(p => ({ ...p, agentName: e.target.value }))} size="small" sx={inputSx} />
          </Box>
          <TextField label="Description" value={agentForm.description || ""} onChange={e => setAgentForm(p => ({ ...p, description: e.target.value }))} size="small" sx={inputSx} multiline rows={2} />
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField label="Supported Entities" value={agentForm.supportedEntities || ""} onChange={e => setAgentForm(p => ({ ...p, supportedEntities: e.target.value }))} size="small" sx={inputSx} placeholder="lead,deal,contact" />
            <FormControl size="small" fullWidth>
              <InputLabel>Output Type</InputLabel>
              <Select value={agentForm.outputType || "TEXT"} onChange={e => setAgentForm(p => ({ ...p, outputType: e.target.value }))} label="Output Type" sx={selSx} MenuProps={menuProps}>
                {OUTPUT_TYPES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <TextField label="System Prompt" value={agentForm.systemPrompt || ""} onChange={e => setAgentForm(p => ({ ...p, systemPrompt: e.target.value }))} size="small" sx={inputSx} multiline rows={4} placeholder="You are a CRM lead analysis agent..." />
          <TextField label="Handover Prompt" value={agentForm.handoverPrompt || ""} onChange={e => setAgentForm(p => ({ ...p, handoverPrompt: e.target.value }))} size="small" sx={inputSx} multiline rows={2} placeholder="Pass forward: lead intent, risk areas..." />
          <Box sx={{ background: "#F8FAFC", borderRadius: "12px", p: 2, border: `1px solid ${T.border}` }}>
            <Typography sx={{ fontSize: "12px", fontWeight: 700, color: T.sub, mb: 1.5, textTransform: "uppercase", letterSpacing: ".05em" }}>Permissions</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1 }}>
              {[["allowMemoryRead", "Memory Read"], ["allowMemoryWrite", "Memory Write"], ["allowApiCall", "API Call"], ["allowFileRead", "File Read"], ["allowFileWrite", "File Write"], ["allowFileEdit", "File Edit"], ["allowInternetResearch", "Internet Research"]].map(([k, l]) => (
                <FormControlLabel key={k}
                  control={<Switch checked={agentForm[k] === "Y"} onChange={e => setAgentForm(p => ({ ...p, [k]: e.target.checked ? "Y" : "N" }))} size="small" />}
                  label={<Typography sx={{ fontSize: "12px", fontWeight: 600 }}>{l}</Typography>}
                />
              ))}
            </Box>
          </Box>
          <FormControlLabel control={<Switch checked={agentForm.isActive === "Y"} onChange={e => setAgentForm(p => ({ ...p, isActive: e.target.checked ? "Y" : "N" }))} color="success" />}
            label={<Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Active</Typography>} />
        </Box>
      </AiDialog>

      {/* API Tool Dialog */}
      <AiDialog open={apiDlg} onClose={() => setApiDlg(false)} title={editApiId ? "Edit API Tool" : "New API Tool"} icon="🔌" accent={T.info}
        onSave={() => save("/ai-rule-engine/api-tools", apiForm, editApiId, () => setApiDlg(false), "API Tool")}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField label="API Name *" value={apiForm.apiName} onChange={e => setApiForm(p => ({ ...p, apiName: e.target.value }))} size="small" sx={inputSx} />
          <TextField label="Description" value={apiForm.description || ""} onChange={e => setApiForm(p => ({ ...p, description: e.target.value }))} size="small" sx={inputSx} multiline rows={2} />
          <Box sx={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 2 }}>
            <TextField label="Base URL" value={apiForm.baseUrl || ""} onChange={e => setApiForm(p => ({ ...p, baseUrl: e.target.value }))} size="small" sx={inputSx} placeholder="https://api.example.com" />
            <TextField label="Endpoint Path" value={apiForm.endpointPath || ""} onChange={e => setApiForm(p => ({ ...p, endpointPath: e.target.value }))} size="small" sx={inputSx} placeholder="/resource" />
            <FormControl size="small" fullWidth><InputLabel>Method</InputLabel>
              <Select value={apiForm.httpMethod || "POST"} onChange={e => setApiForm(p => ({ ...p, httpMethod: e.target.value }))} label="Method" sx={selSx} MenuProps={menuProps}>
                {HTTP_METHODS.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <FormControl size="small" fullWidth><InputLabel>Auth Type</InputLabel>
              <Select value={apiForm.authType || "bearer"} onChange={e => setApiForm(p => ({ ...p, authType: e.target.value }))} label="Auth Type" sx={selSx} MenuProps={menuProps}>
                {AUTH_TYPES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Token / API Key" value={apiForm.tokenValue || ""} onChange={e => setApiForm(p => ({ ...p, tokenValue: e.target.value }))} size="small" sx={inputSx} type="password" />
          </Box>
          <TextField label="Match Keywords (comma-separated)" value={apiForm.matchKeywords || ""} onChange={e => setApiForm(p => ({ ...p, matchKeywords: e.target.value }))} size="small" sx={inputSx} placeholder="customer,erp,sync" />
          <TextField label="Request Body Template (JSON with {{placeholders}})" value={apiForm.requestTemplate || ""} onChange={e => setApiForm(p => ({ ...p, requestTemplate: e.target.value }))} size="small" sx={{ ...inputSx, "& textarea": { fontFamily: "monospace", fontSize: "12px" } }} multiline rows={3} />
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <FormControl size="small" fullWidth><InputLabel>Response Handling</InputLabel>
              <Select value={apiForm.responseHandlingType || "log"} onChange={e => setApiForm(p => ({ ...p, responseHandlingType: e.target.value }))} label="Response Handling" sx={selSx} MenuProps={menuProps}>
                {RESP_HANDLING.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControlLabel control={<Switch checked={apiForm.isActive === "Y"} onChange={e => setApiForm(p => ({ ...p, isActive: e.target.checked ? "Y" : "N" }))} color="success" />}
              label={<Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Active</Typography>} sx={{ mt: 0.5 }} />
          </Box>
        </Box>
      </AiDialog>

      {/* ── Workflow Dialog — NOW WITH VISUAL STEP BUILDER ── */}
      <AiDialog
        open={wfDlg}
        onClose={() => setWfDlg(false)}
        title={editWfId ? "Edit AI Workflow" : "New AI Workflow"}
        icon="⚡"
        accent="#7C3AED"
        onSave={saveWorkflow}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {/* Row 1: Code + Name */}
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField
              label="Workflow Code *"
              value={wfForm.workflowCode}
              onChange={e => setWfForm(p => ({ ...p, workflowCode: e.target.value }))}
              size="small" sx={inputSx} placeholder="WF_LEAD_FOLLOWUP"
              disabled={!!editWfId}
            />
            <TextField
              label="Workflow Name *"
              value={wfForm.workflowName}
              onChange={e => setWfForm(p => ({ ...p, workflowName: e.target.value }))}
              size="small" sx={inputSx}
            />
          </Box>

          {/* Row 2: Description + Entity Type */}
          <Box sx={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 2 }}>
            <TextField
              label="Description"
              value={wfForm.description || ""}
              onChange={e => setWfForm(p => ({ ...p, description: e.target.value }))}
              size="small" sx={inputSx}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Entity Type</InputLabel>
              <Select
                value={wfForm.entityType || "lead"}
                onChange={e => setWfForm(p => ({ ...p, entityType: e.target.value }))}
                label="Entity Type" sx={selSx} MenuProps={menuProps}
              >
                {ENTITY_TYPES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>

          {/* ── Visual Step Builder (replaces raw JSON textarea) ── */}
          <Box>
            <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#7C3AED", mb: 0.8, textTransform: "uppercase", letterSpacing: ".05em" }}>
              Workflow Steps *
            </Typography>
            <WorkflowStepBuilder
              steps={wfSteps}
              onChange={handleWfStepsChange}
            />
          </Box>

          {/* Active toggle */}
          <FormControlLabel
            control={
              <Switch
                checked={wfForm.isActive === "Y"}
                onChange={e => setWfForm(p => ({ ...p, isActive: e.target.checked ? "Y" : "N" }))}
                color="success"
              />
            }
            label={<Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Active</Typography>}
          />
        </Box>
      </AiDialog>

      {/* AI Rule Dialog */}
      <AiDialog open={ruleDlg} onClose={() => setRuleDlg(false)} title={editRuleId ? "Edit AI Rule" : "New AI Rule"} icon="📋" accent={T.success}
        onSave={() => save("/ai-rule-engine/rules", ruleForm, editRuleId, () => setRuleDlg(false), "AI Rule")}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField label="Rule Code *" value={ruleForm.ruleCode} onChange={e => setRuleForm(p => ({ ...p, ruleCode: e.target.value }))} size="small" sx={inputSx} placeholder="RL_LEAD_NO_REPLY_3D" disabled={!!editRuleId} />
            <TextField label="Rule Name *" value={ruleForm.ruleName} onChange={e => setRuleForm(p => ({ ...p, ruleName: e.target.value }))} size="small" sx={inputSx} />
          </Box>
          <TextField label="Description" value={ruleForm.description || ""} onChange={e => setRuleForm(p => ({ ...p, description: e.target.value }))} size="small" sx={inputSx} multiline rows={2} />
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2 }}>
            <FormControl size="small" fullWidth><InputLabel>Entity Type *</InputLabel>
              <Select value={ruleForm.entityType || "lead"} onChange={e => setRuleForm(p => ({ ...p, entityType: e.target.value }))} label="Entity Type *" sx={selSx} MenuProps={menuProps}>
                {ENTITY_TYPES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth><InputLabel>Trigger Source</InputLabel>
              <Select value={ruleForm.triggerSource || "scheduler"} onChange={e => setRuleForm(p => ({ ...p, triggerSource: e.target.value }))} label="Trigger Source" sx={selSx} MenuProps={menuProps}>
                {TRIGGER_SOURCES.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Trigger Event Type" value={ruleForm.triggerEventType || ""} onChange={e => setRuleForm(p => ({ ...p, triggerEventType: e.target.value }))} size="small" sx={inputSx} placeholder="email_sent" />
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2 }}>
            <TextField label="Ageing (minutes)" value={ruleForm.triggerAgeingMinutes || ""} onChange={e => setRuleForm(p => ({ ...p, triggerAgeingMinutes: e.target.value }))} size="small" sx={inputSx} type="number" placeholder="4320 = 3 days" />
            <TextField label="Run Frequency (min)" value={ruleForm.runFrequencyMinutes || 300} onChange={e => setRuleForm(p => ({ ...p, runFrequencyMinutes: e.target.value }))} size="small" sx={inputSx} type="number" />
            <FormControl size="small" fullWidth><InputLabel>Linked AI Workflow</InputLabel>
              <Select value={ruleForm.workflowId || ""} onChange={e => setRuleForm(p => ({ ...p, workflowId: e.target.value }))} label="Linked AI Workflow" sx={selSx} MenuProps={menuProps}>
                <MenuItem value=""><em>— None —</em></MenuItem>
                {wfs.map(w => <MenuItem key={w.id} value={w.id}>⚡ {w.workflowName}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <Box>
            <Typography sx={{ fontSize: "12px", fontWeight: 700, color: T.sub, mb: 0.8 }}>Condition JSON</Typography>
            <TextField value={ruleForm.conditionJson || ""} onChange={e => setRuleForm(p => ({ ...p, conditionJson: e.target.value }))} fullWidth multiline rows={5} size="small"
              sx={{ ...inputSx, "& textarea": { fontFamily: "monospace", fontSize: "12px" } }} />
          </Box>
          <FormControlLabel control={<Switch checked={ruleForm.activeFlag === "Y"} onChange={e => setRuleForm(p => ({ ...p, activeFlag: e.target.checked ? "Y" : "N" }))} color="success" />}
            label={<Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Active</Typography>} />
        </Box>
      </AiDialog>

      {/* Log Detail Dialog */}
      <Dialog open={logDlg} onClose={() => setLogDlg(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { borderRadius: "16px", maxHeight: "90vh" } }}>
        <Box sx={{ background: "linear-gradient(135deg, #4F46E5, #7C3AED)", px: 3, py: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>📊 Execution Detail #{logDetail?.id}</Typography>
            <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.65)", mt: 0.3 }}>Rule #{logDetail?.ruleId || "—"} &nbsp;·&nbsp; WF #{logDetail?.workflowId || "—"} &nbsp;·&nbsp; {logDetail?.entityType || "—"} #{logDetail?.entityId || "—"}</Typography>
          </Box>
          <IconButton onClick={() => setLogDlg(false)} sx={{ color: "#fff" }}>✕</IconButton>
        </Box>
        {logDetail && (() => {
          let stepLogs = [];
          try { stepLogs = JSON.parse(logDetail.stepLogsJson || logDetail.stepsJson || "[]"); } catch { }
          const dur = logDetail.executionStartedAt && logDetail.executionCompletedAt
            ? Math.round((new Date(logDetail.executionCompletedAt) - new Date(logDetail.executionStartedAt)) / 1000) + "s" : "—";
          const fmtDate = (d) => d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
          const statusColors = { SUCCESS: { bg: "#ECFDF5", color: T.success, border: "#A7F3D0" }, FAILED: { bg: "#FEF2F2", color: T.danger, border: "#FECACA" }, PENDING: { bg: "#FFF7ED", color: T.warn, border: "#FED7AA" }, PARTIAL: { bg: "#FFFBEB", color: "#92400E", border: "#FDE68A" }, SKIPPED: { bg: "#F8FAFC", color: T.sub, border: T.border } };
          const sc = statusColors[logDetail.executionStatus] || statusColors.SKIPPED;
          const stepNumColor = { SUCCESS: { bg: "#ECFDF5", color: T.success, border: "#A7F3D0" }, FAILED: { bg: "#FEF2F2", color: T.danger, border: "#FECACA" }, SKIPPED: { bg: "#F8FAFC", color: T.muted, border: T.border } };
          return (
            <DialogContent sx={{ p: 3, background: "#FAFBFF", overflowY: "auto" }}>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 1.5, mb: 3 }}>
                {[{ label: "Status", value: <Pill label={logDetail.executionStatus} bg={sc.bg} color={sc.color} border={sc.border} /> }, { label: "Steps", value: <Typography sx={{ fontSize: "18px", fontWeight: 800, color: T.text, lineHeight: 1 }}>{logDetail.stepsExecuted || 0}</Typography> }, { label: "Duration", value: <Typography sx={{ fontSize: "18px", fontWeight: 800, color: T.text, lineHeight: 1 }}>{dur}</Typography> }, { label: "Entity", value: logDetail.entityType ? <Pill label={`${logDetail.entityType} #${logDetail.entityId || "—"}`} bg="#EFF6FF" color="#1D4ED8" border="#BFDBFE" /> : <Typography sx={{ fontSize: "13px", color: T.muted }}>—</Typography> }].map(({ label, value }) => (
                  <Box key={label} sx={{ background: "#F1F5F9", borderRadius: "12px", p: "12px 14px" }}>
                    <Typography sx={{ fontSize: "11px", color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em", mb: 0.8 }}>{label}</Typography>
                    {value}
                  </Box>
                ))}
              </Box>
              <Box sx={{ mb: 3 }}>
                <Typography sx={{ fontSize: "11px", fontWeight: 800, color: T.sub, textTransform: "uppercase", letterSpacing: ".07em", mb: 1.2 }}>Execution Metadata</Typography>
                <Box sx={{ background: T.card, borderRadius: "12px", border: `1px solid ${T.border}`, overflow: "hidden" }}>
                  {[["Rule ID", `#${logDetail.ruleId || "—"}`], ["Workflow ID", `#${logDetail.workflowId || "—"}`], ["Started At", fmtDate(logDetail.executionStartedAt)], ["Completed At", fmtDate(logDetail.executionCompletedAt)]].map(([k, v], i, arr) => (
                    <Box key={k} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 2, py: 1.2, borderBottom: i < arr.length - 1 ? `1px solid ${T.border}` : "none" }}>
                      <Typography sx={{ fontSize: "12.5px", color: T.sub }}>{k}</Typography>
                      <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: T.text }}>{v}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
              {stepLogs.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography sx={{ fontSize: "11px", fontWeight: 800, color: T.sub, textTransform: "uppercase", letterSpacing: ".07em", mb: 1.2 }}>Step-by-step Trace</Typography>
                  <Box sx={{ background: T.card, borderRadius: "12px", border: `1px solid ${T.border}`, overflow: "hidden", px: 2 }}>
                    {stepLogs.map((step, idx) => {
                      const sc2 = stepNumColor[step.status] || stepNumColor.SKIPPED;
                      const isLast = idx === stepLogs.length - 1;
                      return (
                        <Box key={idx} sx={{ display: "flex", gap: 1.5, py: 1.8, borderBottom: isLast ? "none" : `1px solid ${T.border}` }}>
                          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", pt: 0.3 }}>
                            <Box sx={{ width: 26, height: 26, borderRadius: "50%", background: sc2.bg, color: sc2.color, border: `1px solid ${sc2.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 800, flexShrink: 0 }}>{step.seq || idx + 1}</Box>
                            {!isLast && <Box sx={{ width: "1px", flex: 1, mt: 0.5, background: T.border }} />}
                          </Box>
                          <Box sx={{ flex: 1, pb: 0.5 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.5 }}>
                              <Typography sx={{ fontSize: "13px", fontWeight: 800, color: T.text }}>{stepIcon(step.step_type)} {step.agent_code || step.action_code || step.api_code || step.step_type || `Step ${idx + 1}`}</Typography>
                              <Box sx={{ background: "#F1F5F9", color: T.sub, border: `1px solid ${T.border}`, borderRadius: "6px", px: 1, py: "1px", fontSize: "10px", fontWeight: 700 }}>{step.step_type || "step"}</Box>
                              {step.status && <Box sx={{ ml: "auto" }}><StatusChip status={step.status} /></Box>}
                              {step.durationSeconds != null && <Typography sx={{ fontSize: "11px", color: T.muted }}>{step.durationSeconds}s</Typography>}
                            </Box>
                            {step.description && <Typography sx={{ fontSize: "12px", color: T.sub, mb: 0.8, lineHeight: 1.55 }}>{step.description}</Typography>}
                            {step.output && <Box sx={{ background: T.aiLight, borderRadius: "8px", px: 1.5, py: 1, borderLeft: `3px solid ${T.ai}`, fontSize: "11.5px", color: T.ai, fontFamily: "monospace", lineHeight: 1.55, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{typeof step.output === "string" ? step.output : JSON.stringify(step.output, null, 2)}</Box>}
                            {step.error && <Box sx={{ background: "#FEF2F2", borderRadius: "8px", px: 1.5, py: 1, borderLeft: `3px solid ${T.danger}`, fontSize: "11.5px", color: T.danger, fontFamily: "monospace", lineHeight: 1.55, mt: 0.5 }}>{step.error}</Box>}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              )}
              {stepLogs.length === 0 && (
                <Box sx={{ mb: 3, background: T.card, borderRadius: "12px", border: `1px solid ${T.border}`, p: 2.5, textAlign: "center" }}>
                  <Typography sx={{ fontSize: "13px", color: T.muted }}>No step-level trace data available for this execution.</Typography>
                  <Typography sx={{ fontSize: "11.5px", color: T.muted, mt: 0.5 }}>Steps executed: <b>{logDetail.stepsExecuted || 0}</b></Typography>
                </Box>
              )}
              {logDetail.summaryOutput && (
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ fontSize: "11px", fontWeight: 800, color: T.sub, textTransform: "uppercase", letterSpacing: ".07em", mb: 1 }}>Summary Output</Typography>
                  <Box sx={{ background: T.aiLight, borderRadius: "12px", p: 2, borderLeft: `3px solid ${T.ai}` }}>
                    <Typography sx={{ fontSize: "13px", color: T.text, whiteSpace: "pre-wrap", lineHeight: 1.65 }}>{logDetail.summaryOutput}</Typography>
                  </Box>
                </Box>
              )}
              {logDetail.failureReason && (
                <Box>
                  <Typography sx={{ fontSize: "11px", fontWeight: 800, color: T.danger, textTransform: "uppercase", letterSpacing: ".07em", mb: 1 }}>Failure Reason</Typography>
                  <Box sx={{ background: "#FEF2F2", borderRadius: "12px", p: 2, borderLeft: `3px solid ${T.danger}` }}>
                    <Typography sx={{ fontSize: "13px", color: T.danger, whiteSpace: "pre-wrap", lineHeight: 1.65 }}>{logDetail.failureReason}</Typography>
                  </Box>
                </Box>
              )}
            </DialogContent>
          );
        })()}
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} sx={{ borderRadius: "12px", fontWeight: 600 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ── Shared Dialog Wrapper ─────────────────────────────────────────────────────
function AiDialog({ open, onClose, title, icon, accent = "#6366F1", onSave, children }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: "16px", maxHeight: "92vh" } }}>
      <Box sx={{ background: `linear-gradient(135deg,${accent},${accent}CC)`, px: 3, py: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>{icon} {title}</Typography>
        <IconButton onClick={onClose} sx={{ color: "#fff", "&:hover": { background: "rgba(255,255,255,.15)" } }}>✕</IconButton>
      </Box>
      <DialogContent sx={{ p: 3, background: "#FAFBFF", overflowY: "auto" }}>{children}</DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1, background: "#FAFBFF", borderTop: `1px solid #E2E8F0` }}>
        <Button onClick={onClose} sx={{ textTransform: "none", borderRadius: "10px", color: "#64748B" }}>Cancel</Button>
        <Button variant="contained" onClick={onSave}
          sx={{ textTransform: "none", borderRadius: "10px", background: accent, "&:hover": { background: `${accent}DD` }, fontWeight: 700, px: 3 }}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ icon, title, sub }) {
  return (
    <Box sx={{ textAlign: "center", py: 10 }}>
      <Typography sx={{ fontSize: 44 }}>{icon}</Typography>
      <Typography sx={{ fontSize: "15px", fontWeight: 700, color: "#1A202C", mt: 1 }}>{title}</Typography>
      <Typography sx={{ fontSize: "13px", color: "#64748B", mt: 0.5 }}>{sub}</Typography>
    </Box>
  );
}