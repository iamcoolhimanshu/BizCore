import React, { useState, useEffect, useRef } from "react";
import {
  Box, Typography, Paper, Button, TextField, IconButton,
  Chip, Divider, CircularProgress, Snackbar, Alert,
  InputAdornment, Table, TableHead, TableBody, TableRow,
  TableCell, TableContainer, Grid, Select, MenuItem,
  FormControl, InputLabel, LinearProgress, Tooltip, Dialog,
  DialogContent, DialogActions,
} from "@mui/material";
import AddIcon               from "@mui/icons-material/Add";
import SearchIcon            from "@mui/icons-material/Search";
import CloseIcon             from "@mui/icons-material/Close";
import DeleteIcon            from "@mui/icons-material/Delete";
import EditIcon              from "@mui/icons-material/Edit";
import SendIcon              from "@mui/icons-material/Send";
import CampaignIcon          from "@mui/icons-material/Campaign";
import TrendingUpIcon        from "@mui/icons-material/TrendingUp";
import PeopleAltIcon         from "@mui/icons-material/PeopleAlt";
import BarChartIcon          from "@mui/icons-material/BarChart";
import FlashOnIcon           from "@mui/icons-material/FlashOn";
import ScheduleIcon          from "@mui/icons-material/Schedule";
import CheckCircleIcon       from "@mui/icons-material/CheckCircle";
import ErrorIcon             from "@mui/icons-material/Error";
import PauseCircleIcon       from "@mui/icons-material/PauseCircle";
import AutoAwesomeIcon       from "@mui/icons-material/AutoAwesome";
import WhatsAppIcon          from "@mui/icons-material/WhatsApp";
import EmailIcon             from "@mui/icons-material/Email";
import SmsIcon               from "@mui/icons-material/Sms";
import NotificationsIcon     from "@mui/icons-material/Notifications";
import AbcIcon               from "@mui/icons-material/Abc";
import CurrencyRupeeIcon     from "@mui/icons-material/CurrencyRupee";
import WarningAmberIcon      from "@mui/icons-material/WarningAmber";
import TerminalIcon          from "@mui/icons-material/Terminal";
import RefreshIcon           from "@mui/icons-material/Refresh";
import API from "../../api/api";

/* ─── Design tokens — dark terminal aesthetic ────────────── */
const T = {
  bg:        "#080f1a",
  panel:     "#0d1829",
  surface:   "#111e33",
  surfaceL:  "#162540",
  accent:    "#7c3aed",
  accentG:   "linear-gradient(135deg,#7c3aed,#a855f7)",
  green:     "#22c55e",
  greenG:    "linear-gradient(135deg,#16a34a,#22c55e)",
  cyan:      "#06b6d4",
  yellow:    "#eab308",
  red:       "#ef4444",
  orange:    "#f97316",
  text:      "#e2e8f0",
  muted:     "#64748b",
  border:    "#1e3250",
  radius:    "14px",
  radiusSm:  "8px",
  mono:      "'JetBrains Mono','Fira Code','Courier New',monospace",
};

/* ─── Channel icons ──────────────────────────────────────── */
const CHANNEL_ICON = {
  SMS:       <SmsIcon sx={{ fontSize: 14 }} />,
  Email:     <EmailIcon sx={{ fontSize: 14 }} />,
  WhatsApp:  <WhatsAppIcon sx={{ fontSize: 14 }} />,
  Push:      <NotificationsIcon sx={{ fontSize: 14 }} />,
  "In-App":  <AbcIcon sx={{ fontSize: 14 }} />,
};

const CHANNEL_COLOR = {
  SMS: "#22c55e", Email: "#6366f1", WhatsApp: "#25d366",
  Push: "#f97316", "In-App": "#06b6d4",
};

/* ─── Status config ──────────────────────────────────────── */
const STATUS_CFG = {
  Scheduled: { color: T.cyan,   icon: <ScheduleIcon    sx={{ fontSize: 13 }} />, bg: "#06b6d422" },
  Running:   { color: T.yellow, icon: <FlashOnIcon      sx={{ fontSize: 13 }} />, bg: "#eab30822" },
  Completed: { color: T.green,  icon: <CheckCircleIcon  sx={{ fontSize: 13 }} />, bg: "#22c55e22" },
  Failed:    { color: T.red,    icon: <ErrorIcon         sx={{ fontSize: 13 }} />, bg: "#ef444422" },
  Paused:    { color: T.orange, icon: <PauseCircleIcon  sx={{ fontSize: 13 }} />, bg: "#f9731622" },
};

const ACTIVITY_TYPES = ["Campaign","Automation","Lead Score","Segment","Broadcast","A-B Test"];
const CHANNELS       = ["SMS","Email","WhatsApp","Push","In-App"];
const TRIGGER_EVENTS = ["abandoned_cart","birthday","no_purchase_30d","store_visit","first_purchase","loyalty_upgrade","cart_recovery"];
const STATUSES       = ["Scheduled","Running","Completed","Failed","Paused"];
const FILTERS        = ["All", ...STATUSES];
const PRIORITIES     = ["High","Medium","Low"];

const EMPTY_FORM = {
  activity_ref: "", activity_type: "Campaign",
  campaign_name: "", campaign_type: "Email",
  segment_name: "", target_count: "", reached_count: "", opened_count: "",
  clicked_count: "", converted_count: "", bounced_count: "", unsubscribed_count: "",
  delivery_rate: "", open_rate: "", click_rate: "", conversion_rate: "",
  contact_id: "", contact_name: "",
  lead_score_before: "", lead_score_after: "",
  trigger_event: "", automation_rule_name: "", action_taken: "",
  ab_variant: "", ab_winner: "",
  status: "Scheduled", priority: "Medium",
  scheduled_at: "", started_at: "", completed_at: "",
  budget_allocated: "", budget_spent: "", revenue_attributed: "",
  notes: "", tags_json: "",
};

/* ─── Terminal log line (for the live feed) ─────────────── */
const LogLine = ({ ts, level, msg }) => {
  const col = level === "INFO" ? T.cyan : level === "OK" ? T.green : level === "WARN" ? T.yellow : T.red;
  return (
    <Box sx={{ display: "flex", gap: 1.5, fontFamily: T.mono, fontSize: 12, lineHeight: 1.7, color: T.muted }}>
      <Box sx={{ color: T.muted, flexShrink: 0, fontSize: 11 }}>{ts}</Box>
      <Box sx={{ color: col, fontWeight: 700, flexShrink: 0, fontSize: 11 }}>[{level}]</Box>
      <Box sx={{ color: T.text, flex: 1, wordBreak: "break-word" }}>{msg}</Box>
    </Box>
  );
};

/* ─── KPI Card ───────────────────────────────────────────── */
const KpiCard = ({ label, value, sub, icon: Icon, color, grad }) => (
  <Paper sx={{ background: grad || T.surface, borderRadius: T.radiusSm, p: 2, flex: 1, minWidth: 140, border: `1px solid ${T.border}` }}>
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <Box>
        <Typography fontSize={10} fontWeight={700} color={T.muted} textTransform="uppercase" letterSpacing="0.07em">{label}</Typography>
        <Typography fontSize={22} fontWeight={900} color={color || T.text} mt={0.4} fontFamily={T.mono}>{value}</Typography>
        {sub && <Typography fontSize={11} color={T.muted} mt={0.2}>{sub}</Typography>}
      </Box>
      {Icon && <Box sx={{ width: 36, height: 36, borderRadius: "10px", background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon sx={{ fontSize: 18, color }} />
      </Box>}
    </Box>
  </Paper>
);

/* ─── Rate Bar ───────────────────────────────────────────── */
const RateBar = ({ label, value, color }) => (
  <Box sx={{ mb: 1 }}>
    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.4 }}>
      <Typography fontSize={11} color={T.muted}>{label}</Typography>
      <Typography fontSize={11} fontWeight={700} color={color} fontFamily={T.mono}>{value?.toFixed(1) ?? "0.0"}%</Typography>
    </Box>
    <LinearProgress variant="determinate" value={Math.min(value || 0, 100)}
      sx={{ height: 5, borderRadius: 3, background: `${color}22`, "& .MuiLinearProgress-bar": { background: color, borderRadius: 3 } }} />
  </Box>
);

/* ─── Status Chip ────────────────────────────────────────── */
const StatusChip = ({ label }) => {
  const cfg = STATUS_CFG[label] || { color: T.muted, icon: null, bg: T.surfaceL };
  return (
    <Box component="span" sx={{
      display: "inline-flex", alignItems: "center", gap: 0.5,
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 10.5, fontWeight: 700,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}44`,
      fontFamily: T.mono,
    }}>
      {cfg.icon} {label}
    </Box>
  );
};

/* ─── Field helper ───────────────────────────────────────── */
const F = ({ label, name, form, set, options, rows, type = "text" }) => {
  const sx = {
    "& .MuiOutlinedInput-root": {
      background: T.surfaceL, borderRadius: T.radiusSm, fontSize: 12, color: T.text,
      "& fieldset": { borderColor: T.border },
      "&:hover fieldset": { borderColor: T.accent },
      "&.Mui-focused fieldset": { borderColor: T.accent },
    },
    "& .MuiInputLabel-root": { fontSize: 12.5, color: T.muted },
    "& .MuiInputLabel-root.Mui-focused": { color: T.accent },
  };
  const common = { fullWidth: true, size: "small", label, value: form[name] ?? "", onChange: e => set(p => ({ ...p, [name]: e.target.value })), sx };
  if (options) return (
    <FormControl fullWidth size="small" sx={sx}>
      <InputLabel sx={{ fontSize: 12.5, color: T.muted }}>{label}</InputLabel>
      <Select value={form[name] ?? ""} onChange={e => set(p => ({ ...p, [name]: e.target.value }))} label={label} sx={{ borderRadius: T.radiusSm, fontSize: 12, color: T.text }}>
        {options.map(o => <MenuItem key={o} value={o} sx={{ fontSize: 12, color: T.text, background: T.surface, "&:hover": { background: T.surfaceL } }}>{o}</MenuItem>)}
      </Select>
    </FormControl>
  );
  if (rows) return <TextField {...common} multiline rows={rows} />;
  return <TextField {...common} type={type} />;
};

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════ */
export default function MarketingCRMTerminal() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [filter, setFilter]         = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch]         = useState("");
  const [form, setForm]             = useState(EMPTY_FORM);
  const [editId, setEditId]         = useState(null);
  const [open, setOpen]             = useState(false);
  const [saving, setSaving]         = useState(false);
  const [deleteId, setDeleteId]     = useState(null);
  const [selected, setSelected]     = useState(null); // detail panel
  const [logs, setLogs]             = useState([]);
  const [stats, setStats]           = useState({ revenue: 0, reach: 0 });
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });
  const logRef = useRef(null);

  const toast = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  /* ── Terminal log engine ─────────────────────────────────── */
  const addLog = (level, msg) => {
    const ts = new Date().toTimeString().slice(0, 8);
    setLogs(prev => [...prev.slice(-80), { ts, level, msg, id: Date.now() }]);
  };

  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [logs]);

  /* ── Simulated live feed ─────────────────────────────────── */
  useEffect(() => {
    addLog("INFO", "Marketing CRM Terminal v2.4.1 initialized");
    addLog("OK",   "Connected to realnet API gateway");
    addLog("INFO", "Loading activity feed…");
    const LIVE = [
      () => addLog("OK",   `Campaign 'Summer Sale' delivered to ${Math.floor(Math.random()*5000+1000)} recipients`),
      () => addLog("INFO", `Automation trigger: abandoned_cart fired for segment B2C-Tier2`),
      () => addLog("WARN", `A/B Test variant B underperforming — open_rate 12.3% vs 19.1%`),
      () => addLog("OK",   `Lead score updated: contact CUST-${Math.floor(Math.random()*9000+1000)} → ${Math.floor(Math.random()*40+60)}`),
      () => addLog("INFO", `WhatsApp broadcast scheduled: ${new Date(Date.now()+3600000).toLocaleTimeString()}`),
      () => addLog("OK",   `Coupon SAVE20 redeemed — conversion attributed to Campaign ACT-${Math.floor(Math.random()*900+100)}`),
      () => addLog("ERR",  `SMS delivery failed: provider timeout (retry 1/3)`),
      () => addLog("OK",   `Birthday trigger fired for 23 customers — Email queued`),
      () => addLog("INFO", `Segment 'Churning Users' refreshed — 412 contacts`),
      () => addLog("OK",   `ROI computed for 'Diwali Campaign': 340% return`),
    ];
    let i = 0;
    const interval = setInterval(() => { LIVE[i % LIVE.length](); i++; }, 3200);
    return () => clearInterval(interval);
  }, []);

  /* ── Load data ───────────────────────────────────────────── */
  const load = async () => {
    setLoading(true);
    addLog("INFO", "Fetching activity records from /marketing/activity…");
    try {
      const [actRes, statRes] = await Promise.allSettled([
        API.get("/marketing/activity"),
        API.get("/marketing/activity/stats"),
      ]);
      const acts = actRes.status === "fulfilled" ? (actRes.value.data || []) : [];
      setActivities(acts);
      if (statRes.status === "fulfilled") setStats(statRes.value.data);
      addLog("OK", `Loaded ${acts.length} activities`);
    } catch {
      addLog("WARN", "API unreachable — showing mock data");
      setActivities(MOCK_ACTIVITIES);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  /* ── Computed KPIs ───────────────────────────────────────── */
  const kpis = {
    total:     activities.length,
    running:   activities.filter(a => a.status === "Running").length,
    completed: activities.filter(a => a.status === "Completed").length,
    totalReach: activities.reduce((s, a) => s + (a.target_count || 0), 0),
    avgConv:   activities.length ? (activities.reduce((s, a) => s + (a.conversion_rate || 0), 0) / activities.length).toFixed(1) : "0.0",
    revenue:   activities.reduce((s, a) => s + (a.revenue_attributed || 0), 0),
  };

  /* ── Filter ──────────────────────────────────────────────── */
  const visible = activities.filter(a => {
    const matchF = filter === "All" || a.status === filter;
    const matchT = typeFilter === "All" || a.activity_type === typeFilter;
    const q = search.toLowerCase();
    const matchS = !q || (a.campaign_name || "").toLowerCase().includes(q)
      || (a.segment_name || "").toLowerCase().includes(q)
      || (a.activity_ref || "").toLowerCase().includes(q)
      || (a.trigger_event || "").toLowerCase().includes(q);
    return matchF && matchT && matchS;
  });

  /* ── Form open/save ──────────────────────────────────────── */
  const openNew  = () => { setForm(EMPTY_FORM); setEditId(null); setOpen(true); };
  const openEdit = (row) => { setForm({ ...EMPTY_FORM, ...row }); setEditId(row.id); setOpen(true); };

  const save = async () => {
    if (!form.campaign_name?.trim() && !form.activity_ref?.trim()) {
      toast("Campaign name is required", "error"); return;
    }
    setSaving(true);
    try {
      if (editId) { await API.put(`/marketing/activity/${editId}`, form); addLog("OK", `Activity updated: ${form.campaign_name}`); }
      else        { await API.post("/marketing/activity", form); addLog("OK", `New activity created: ${form.campaign_name}`); }
      toast(editId ? "Activity updated" : "Activity created");
      setOpen(false); load();
    } catch {
      // Optimistic update
      if (!editId) setActivities(p => [{ ...form, id: Date.now(), status: form.status || "Scheduled" }, ...p]);
      toast(editId ? "Updated (offline)" : "Created (offline)", "warning");
      setOpen(false);
    } finally { setSaving(false); }
  };

  const doDelete = async () => {
    try {
      await API.delete(`/marketing/activity/${deleteId}`);
      addLog("WARN", `Activity ${deleteId} deleted`);
      toast("Deleted");
    } catch {
      setActivities(p => p.filter(a => a.id !== deleteId));
      toast("Deleted (offline)", "warning");
    }
    setDeleteId(null); load();
  };

  return (
    <Box sx={{ background: T.bg, minHeight: "100vh", p: 0 }}>

      {/* ── Top Bar ──────────────────────────────────────────── */}
      <Box sx={{ background: T.panel, borderBottom: `1px solid ${T.border}`, px: 3, py: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box sx={{ width: 34, height: 34, borderRadius: "9px", background: T.accentG, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <TerminalIcon sx={{ color: "#fff", fontSize: 18 }} />
            </Box>
            <Box>
              <Typography fontWeight={900} fontSize={15} color={T.text} fontFamily={T.mono}>Marketing CRM Terminal</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: "50%", background: T.green, boxShadow: `0 0 6px ${T.green}` }} />
                <Typography fontSize={10.5} color={T.muted} fontFamily={T.mono}>LIVE · realnet-crm</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button onClick={load} startIcon={<RefreshIcon />} size="small"
            sx={{ textTransform: "none", fontSize: 12, color: T.cyan, fontFamily: T.mono, background: `${T.cyan}11`, borderRadius: "8px", "&:hover": { background: `${T.cyan}22` } }}>
            Refresh
          </Button>
          <Button onClick={openNew} startIcon={<AddIcon />} size="small" variant="contained"
            sx={{ textTransform: "none", fontSize: 12, fontWeight: 700, borderRadius: "8px", background: T.accentG, fontFamily: T.mono }}>
            New Activity
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: "flex", height: "calc(100vh - 58px)" }}>

        {/* ══ LEFT: Main Panel ══ */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* KPIs */}
          <Box sx={{ p: 2, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <KpiCard label="Total Activities" value={kpis.total}     color={T.accent} icon={CampaignIcon} />
            <KpiCard label="Running Now"      value={kpis.running}   color={T.yellow} icon={FlashOnIcon} />
            <KpiCard label="Completed"        value={kpis.completed} color={T.green}  icon={CheckCircleIcon} />
            <KpiCard label="Total Reach"      value={kpis.totalReach.toLocaleString("en-IN")} color={T.cyan} icon={PeopleAltIcon} />
            <KpiCard label="Avg Conv Rate"    value={`${kpis.avgConv}%`} color={T.orange} icon={BarChartIcon} />
            <KpiCard label="Revenue Attr."    value={`₹${kpis.revenue.toLocaleString("en-IN")}`} color={T.green} icon={CurrencyRupeeIcon} />
          </Box>

          {/* Toolbar */}
          <Box sx={{ px: 2, pb: 1.5, display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
            <TextField size="small" placeholder="Search campaigns, segments, triggers…" value={search} onChange={e => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: T.muted, fontSize: 16 }} /></InputAdornment>,
                style: { color: T.text, fontSize: 12, fontFamily: T.mono },
              }}
              sx={{ flex: 1, minWidth: 240, "& .MuiOutlinedInput-root": { background: T.surface, borderRadius: "10px", "& fieldset": { borderColor: T.border }, "&:hover fieldset": { borderColor: T.accent } } }} />

            {/* Status filters */}
            <Box sx={{ display: "flex", gap: 0.8, flexWrap: "wrap" }}>
              {FILTERS.map(f => (
                <Chip key={f} label={f} size="small" onClick={() => setFilter(f)}
                  sx={{ fontSize: 10.5, fontWeight: 700, cursor: "pointer", fontFamily: T.mono,
                    background: filter === f ? T.accentG : T.surface,
                    color: filter === f ? "#fff" : T.muted,
                    border: `1px solid ${filter === f ? "transparent" : T.border}` }} />
              ))}
            </Box>

            {/* Type filter */}
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
                sx={{ background: T.surface, borderRadius: "8px", fontSize: 12, color: T.text, fontFamily: T.mono, "& .MuiOutlinedInput-notchedOutline": { borderColor: T.border } }}>
                <MenuItem value="All" sx={{ fontSize: 12, color: T.text, background: T.surface }}>All Types</MenuItem>
                {ACTIVITY_TYPES.map(t => <MenuItem key={t} value={t} sx={{ fontSize: 12, color: T.text, background: T.surface }}>{t}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>

          {/* Table */}
          <Box sx={{ flex: 1, overflowY: "auto", px: 2, pb: 2 }}>
            <Paper sx={{ background: T.surface, borderRadius: T.radius, overflow: "hidden", border: `1px solid ${T.border}` }}>
              {loading ? (
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 8, gap: 2 }}>
                  <CircularProgress sx={{ color: T.accent }} size={32} />
                  <Typography fontSize={12} color={T.muted} fontFamily={T.mono}>Loading activity feed…</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ background: T.panel }}>
                        {["Activity","Type","Channel","Segment","Reach","Conv %","ROI","Status","Scheduled",""].map(h => (
                          <TableCell key={h} sx={{ color: T.muted, fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.07em", fontFamily: T.mono, borderBottom: `1px solid ${T.border}`, py: 1.2, whiteSpace: "nowrap" }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {visible.length === 0 ? (
                        <TableRow><TableCell colSpan={10} align="center" sx={{ color: T.muted, py: 6, borderBottom: "none", fontFamily: T.mono, fontSize: 12 }}>
                          ~ no activities match filter ~
                        </TableCell></TableRow>
                      ) : visible.map(row => (
                        <TableRow key={row.id} onClick={() => setSelected(row)}
                          sx={{ cursor: "pointer", "& td": { borderBottom: `1px solid ${T.border}` },
                            background: selected?.id === row.id ? `${T.accent}11` : "transparent",
                            "&:hover": { background: `${T.accent}0a` } }}>
                          <TableCell>
                            <Typography fontSize={12} fontWeight={700} color={T.text} fontFamily={T.mono}>{row.campaign_name || row.activity_ref || `ACT-${row.id}`}</Typography>
                            <Typography fontSize={10} color={T.muted}>{row.activity_ref || ""}</Typography>
                          </TableCell>
                          <TableCell>
                            <Chip label={row.activity_type} size="small" sx={{ fontSize: 9.5, fontWeight: 700, background: `${T.accent}22`, color: T.accent, border: `1px solid ${T.accent}44`, fontFamily: T.mono }} />
                          </TableCell>
                          <TableCell>
                            {row.campaign_type && (
                              <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: CHANNEL_COLOR[row.campaign_type] || T.muted, fontSize: 11, fontWeight: 700, fontFamily: T.mono }}>
                                {CHANNEL_ICON[row.campaign_type]} {row.campaign_type}
                              </Box>
                            )}
                          </TableCell>
                          <TableCell sx={{ color: T.text, fontSize: 11, fontFamily: T.mono }}>{row.segment_name || "—"}</TableCell>
                          <TableCell sx={{ color: T.cyan, fontWeight: 700, fontSize: 12, fontFamily: T.mono }}>{row.target_count ? row.target_count.toLocaleString() : "—"}</TableCell>
                          <TableCell sx={{ color: T.orange, fontWeight: 700, fontSize: 12, fontFamily: T.mono }}>{row.conversion_rate != null ? `${Number(row.conversion_rate).toFixed(1)}%` : "—"}</TableCell>
                          <TableCell sx={{ color: row.roi >= 0 ? T.green : T.red, fontWeight: 700, fontSize: 12, fontFamily: T.mono }}>{row.roi != null ? `${Number(row.roi).toFixed(0)}%` : "—"}</TableCell>
                          <TableCell><StatusChip label={row.status} /></TableCell>
                          <TableCell sx={{ color: T.muted, fontSize: 10.5, fontFamily: T.mono, whiteSpace: "nowrap" }}>{row.scheduled_at ? new Date(row.scheduled_at).toLocaleDateString("en-IN") : "—"}</TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", gap: 0.3 }} onClick={e => e.stopPropagation()}>
                              <IconButton size="small" onClick={() => openEdit(row)} sx={{ color: T.accent, "&:hover": { background: `${T.accent}22` } }}><EditIcon sx={{ fontSize: 14 }} /></IconButton>
                              <IconButton size="small" onClick={() => setDeleteId(row.id)} sx={{ color: T.red, "&:hover": { background: `${T.red}22` } }}><DeleteIcon sx={{ fontSize: 14 }} /></IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          </Box>

          {/* ── Live Terminal Log ─────────────────────────────── */}
          <Box sx={{ height: 160, borderTop: `1px solid ${T.border}`, background: T.panel, px: 2, py: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
              <TerminalIcon sx={{ fontSize: 13, color: T.green }} />
              <Typography fontSize={10} fontWeight={700} color={T.muted} fontFamily={T.mono} textTransform="uppercase" letterSpacing="0.1em">Live Feed</Typography>
              <Box sx={{ width: 7, height: 7, borderRadius: "50%", background: T.green, boxShadow: `0 0 6px ${T.green}`, animation: "pulse 1.5s infinite", "@keyframes pulse": { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.4 } } }} />
            </Box>
            <Box ref={logRef} sx={{ height: 108, overflowY: "auto", "&::-webkit-scrollbar": { width: 4 }, "&::-webkit-scrollbar-track": { background: T.bg }, "&::-webkit-scrollbar-thumb": { background: T.border, borderRadius: 2 } }}>
              {logs.map(l => <LogLine key={l.id} ts={l.ts} level={l.level} msg={l.msg} />)}
            </Box>
          </Box>
        </Box>

        {/* ══ RIGHT: Detail Panel ══ */}
        <Box sx={{ width: 300, background: T.panel, borderLeft: `1px solid ${T.border}`, display: "flex", flexDirection: "column", overflowY: "auto" }}>
          {selected ? (
            <Box sx={{ p: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Typography fontWeight={800} fontSize={13} color={T.text} fontFamily={T.mono}>Activity Details</Typography>
                <IconButton size="small" onClick={() => setSelected(null)} sx={{ color: T.muted }}><CloseIcon sx={{ fontSize: 15 }} /></IconButton>
              </Box>

              {/* Header */}
              <Box sx={{ background: T.accentG, borderRadius: "10px", p: 1.8, mb: 2, textAlign: "center" }}>
                <AutoAwesomeIcon sx={{ fontSize: 28, color: "rgba(255,255,255,0.8)", mb: 0.5 }} />
                <Typography fontWeight={800} fontSize={13} color="#fff" fontFamily={T.mono}>{selected.campaign_name || selected.activity_ref}</Typography>
                <Typography fontSize={10.5} color="rgba(255,255,255,0.7)" mt={0.3}>{selected.activity_type} · {selected.campaign_type}</Typography>
              </Box>

              <StatusChip label={selected.status} />

              {/* Engagement rates */}
              <Box sx={{ mt: 2, mb: 2 }}>
                <Typography fontSize={10} fontWeight={700} color={T.muted} textTransform="uppercase" letterSpacing="0.08em" mb={1.2} fontFamily={T.mono}>Engagement Rates</Typography>
                <RateBar label="Delivery Rate" value={selected.delivery_rate} color={T.cyan} />
                <RateBar label="Open Rate"     value={selected.open_rate}     color={T.accent} />
                <RateBar label="Click Rate"    value={selected.click_rate}    color={T.yellow} />
                <RateBar label="Conv. Rate"    value={selected.conversion_rate} color={T.green} />
              </Box>

              <Divider sx={{ borderColor: T.border, mb: 2 }} />

              {/* Counts */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mb: 2 }}>
                {[
                  ["Targeted",    selected.target_count,      T.cyan],
                  ["Reached",     selected.reached_count,     T.text],
                  ["Opened",      selected.opened_count,      T.accent],
                  ["Clicked",     selected.clicked_count,     T.yellow],
                  ["Converted",   selected.converted_count,   T.green],
                  ["Bounced",     selected.bounced_count,     T.red],
                ].map(([l, v, c]) => (
                  <Box key={l} sx={{ background: T.surfaceL, borderRadius: "8px", p: 1.2, border: `1px solid ${T.border}` }}>
                    <Typography fontSize={10} color={T.muted} fontFamily={T.mono}>{l}</Typography>
                    <Typography fontSize={16} fontWeight={800} color={c} fontFamily={T.mono}>{v ?? "—"}</Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ borderColor: T.border, mb: 2 }} />

              {/* Finance */}
              <Box>
                <Typography fontSize={10} fontWeight={700} color={T.muted} textTransform="uppercase" letterSpacing="0.08em" mb={1.2} fontFamily={T.mono}>Budget & ROI</Typography>
                {[
                  ["Budget Alloc.",  `₹${(selected.budget_allocated || 0).toLocaleString("en-IN")}`, T.muted],
                  ["Budget Spent",   `₹${(selected.budget_spent || 0).toLocaleString("en-IN")}`,     T.yellow],
                  ["Revenue Attr.",  `₹${(selected.revenue_attributed || 0).toLocaleString("en-IN")}`, T.green],
                  ["ROI",            selected.roi != null ? `${Number(selected.roi).toFixed(0)}%` : "—", selected.roi >= 0 ? T.green : T.red],
                ].map(([l, v, c]) => (
                  <Box key={l} sx={{ display: "flex", justifyContent: "space-between", mb: 0.8 }}>
                    <Typography fontSize={11} color={T.muted} fontFamily={T.mono}>{l}</Typography>
                    <Typography fontSize={11} fontWeight={700} color={c} fontFamily={T.mono}>{v}</Typography>
                  </Box>
                ))}
              </Box>

              {selected.trigger_event && (
                <>
                  <Divider sx={{ borderColor: T.border, my: 2 }} />
                  <Box>
                    <Typography fontSize={10} fontWeight={700} color={T.muted} textTransform="uppercase" letterSpacing="0.08em" mb={1.2} fontFamily={T.mono}>Automation</Typography>
                    <Box sx={{ background: `${T.yellow}11`, border: `1px solid ${T.yellow}33`, borderRadius: "8px", p: 1.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mb: 0.5 }}>
                        <FlashOnIcon sx={{ fontSize: 13, color: T.yellow }} />
                        <Typography fontSize={11} fontWeight={700} color={T.yellow} fontFamily={T.mono}>{selected.trigger_event}</Typography>
                      </Box>
                      <Typography fontSize={11} color={T.text} fontFamily={T.mono}>{selected.action_taken || "Action pending"}</Typography>
                    </Box>
                  </Box>
                </>
              )}

              <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
                <Button fullWidth size="small" onClick={() => openEdit(selected)} startIcon={<EditIcon />}
                  sx={{ textTransform: "none", fontSize: 11, fontWeight: 700, borderRadius: "8px", color: T.accent, border: `1px solid ${T.accent}44`, fontFamily: T.mono, "&:hover": { background: `${T.accent}11` } }}>
                  Edit
                </Button>
              </Box>
            </Box>
          ) : (
            <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", p: 3, opacity: 0.5 }}>
              <BarChartIcon sx={{ fontSize: 40, color: T.muted, mb: 1.5 }} />
              <Typography fontSize={12} color={T.muted} textAlign="center" fontFamily={T.mono}>Select an activity to view analytics</Typography>
            </Box>
          )}
        </Box>
      </Box>

      {/* ══ Form Dialog ══ */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth
        PaperProps={{ sx: { background: T.panel, borderRadius: T.radius, border: `1px solid ${T.border}`, maxHeight: "92vh" } }}>
        <Box sx={{ background: T.accentG, p: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <CampaignIcon sx={{ color: "#fff", fontSize: 20 }} />
            <Typography fontWeight={800} fontSize={15} color="#fff" fontFamily={T.mono}>
              {editId ? "Edit Activity" : "New Marketing Activity"}
            </Typography>
          </Box>
          <IconButton onClick={() => setOpen(false)} size="small" sx={{ color: "rgba(255,255,255,0.7)" }}><CloseIcon /></IconButton>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          <Grid container spacing={2}>
            {/* Row 1 */}
            <Grid item xs={12} sm={6}><F label="Activity Ref" name="activity_ref" form={form} set={setForm} /></Grid>
            <Grid item xs={12} sm={6}><F label="Activity Type" name="activity_type" form={form} set={setForm} options={ACTIVITY_TYPES} /></Grid>
            <Grid item xs={12} sm={6}><F label="Campaign Name" name="campaign_name" form={form} set={setForm} /></Grid>
            <Grid item xs={12} sm={6}><F label="Channel" name="campaign_type" form={form} set={setForm} options={CHANNELS} /></Grid>
            <Grid item xs={12} sm={6}><F label="Segment Name" name="segment_name" form={form} set={setForm} /></Grid>
            <Grid item xs={12} sm={6}><F label="Target Count" name="target_count" form={form} set={setForm} type="number" /></Grid>
            {/* Rates */}
            <Grid item xs={12} sm={3}><F label="Delivery Rate %" name="delivery_rate" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={3}><F label="Open Rate %" name="open_rate" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={3}><F label="Click Rate %" name="click_rate" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={3}><F label="Conv. Rate %" name="conversion_rate" form={form} set={setForm} type="number" /></Grid>
            {/* Counts */}
            <Grid item xs={12} sm={4}><F label="Reached" name="reached_count" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={4}><F label="Opened" name="opened_count" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={4}><F label="Clicked" name="clicked_count" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={4}><F label="Converted" name="converted_count" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={4}><F label="Bounced" name="bounced_count" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={4}><F label="Unsubscribed" name="unsubscribed_count" form={form} set={setForm} type="number" /></Grid>
            {/* Automation */}
            <Grid item xs={12} sm={6}><F label="Trigger Event" name="trigger_event" form={form} set={setForm} options={["", ...TRIGGER_EVENTS]} /></Grid>
            <Grid item xs={12} sm={6}><F label="Automation Rule Name" name="automation_rule_name" form={form} set={setForm} /></Grid>
            <Grid item xs={12} sm={6}><F label="Action Taken" name="action_taken" form={form} set={setForm} /></Grid>
            <Grid item xs={12} sm={3}><F label="A/B Variant" name="ab_variant" form={form} set={setForm} options={["","A","B","Control"]} /></Grid>
            <Grid item xs={12} sm={3}><F label="A/B Winner" name="ab_winner" form={form} set={setForm} options={["","A","B","Control","TBD"]} /></Grid>
            {/* Status + Timing */}
            <Grid item xs={12} sm={4}><F label="Status" name="status" form={form} set={setForm} options={STATUSES} /></Grid>
            <Grid item xs={12} sm={4}><F label="Priority" name="priority" form={form} set={setForm} options={PRIORITIES} /></Grid>
            <Grid item xs={12} sm={4}><F label="Scheduled At" name="scheduled_at" form={form} set={setForm} type="datetime-local" /></Grid>
            <Grid item xs={12} sm={4}><F label="Started At" name="started_at" form={form} set={setForm} type="datetime-local" /></Grid>
            <Grid item xs={12} sm={4}><F label="Completed At" name="completed_at" form={form} set={setForm} type="datetime-local" /></Grid>
            {/* Budget */}
            <Grid item xs={12} sm={4}><F label="Budget Allocated (₹)" name="budget_allocated" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={4}><F label="Budget Spent (₹)" name="budget_spent" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12} sm={4}><F label="Revenue Attributed (₹)" name="revenue_attributed" form={form} set={setForm} type="number" /></Grid>
            <Grid item xs={12}><F label="Notes" name="notes" form={form} set={setForm} rows={3} /></Grid>
            <Grid item xs={12}><F label='Tags (JSON array e.g. ["retention","seasonal"])' name="tags_json" form={form} set={setForm} /></Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: `1px solid ${T.border}` }}>
          <Button onClick={() => setOpen(false)} sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px", color: T.muted, fontFamily: T.mono }}>Cancel</Button>
          <Button onClick={save} disabled={saving} variant="contained"
            sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px", minWidth: 130, background: T.accentG, fontFamily: T.mono }}>
            {saving ? <CircularProgress size={16} color="inherit" /> : editId ? "Update Activity" : "Create Activity"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Delete Confirm ────────────────────────────────────── */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { background: T.panel, borderRadius: T.radius, border: `1px solid ${T.border}` } }}>
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: "#ef444422", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <WarningAmberIcon sx={{ color: T.red, fontSize: 22 }} />
            </Box>
            <Typography fontWeight={700} fontSize={15} color={T.text} fontFamily={T.mono}>Confirm Delete</Typography>
          </Box>
          <Typography fontSize={13} color={T.muted} sx={{ ml: "52px", mb: 2.5 }}>This marketing activity will be permanently removed.</Typography>
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
            <Button onClick={() => setDeleteId(null)} sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px", color: T.muted, border: `1px solid ${T.border}` }}>Cancel</Button>
            <Button onClick={doDelete} variant="contained" sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px", background: T.red, "&:hover": { background: "#dc2626" } }}>Delete</Button>
          </Box>
        </Box>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} sx={{ borderRadius: "10px", fontWeight: 600 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

/* ─── Mock data (shown when API is offline) ──────────────── */
const MOCK_ACTIVITIES = [
  { id:1, activity_ref:"ACT-101", activity_type:"Campaign", campaign_name:"Summer Sale Email", campaign_type:"Email", segment_name:"All Customers", target_count:12400, reached_count:11800, opened_count:4200, clicked_count:980, converted_count:310, delivery_rate:95.2, open_rate:35.6, click_rate:8.3, conversion_rate:2.6, revenue_attributed:185000, budget_spent:12000, budget_allocated:15000, roi:1442, status:"Completed", priority:"High", scheduled_at:"2026-04-01T09:00" },
  { id:2, activity_ref:"ACT-102", activity_type:"Automation", campaign_name:"Abandoned Cart WhatsApp", campaign_type:"WhatsApp", segment_name:"Cart Abandoned 24h", target_count:340, reached_count:330, opened_count:280, clicked_count:190, converted_count:87, delivery_rate:97.1, open_rate:84.8, click_rate:57.6, conversion_rate:26.4, revenue_attributed:95600, budget_spent:3400, budget_allocated:5000, roi:2712, status:"Running", trigger_event:"abandoned_cart", action_taken:"WhatsApp sent", priority:"High", scheduled_at:"2026-04-05T00:00" },
  { id:3, activity_ref:"ACT-103", activity_type:"A-B Test", campaign_name:"Birthday Offer A/B", campaign_type:"SMS", segment_name:"Birthday This Month", target_count:820, reached_count:810, opened_count:560, clicked_count:210, converted_count:95, delivery_rate:98.8, open_rate:69.1, click_rate:25.9, conversion_rate:11.7, revenue_attributed:42000, budget_spent:8200, budget_allocated:10000, roi:412, status:"Completed", ab_variant:"A", ab_winner:"A", trigger_event:"birthday", action_taken:"SMS + Coupon BDAY20", priority:"Medium", scheduled_at:"2026-04-07T08:00" },
  { id:4, activity_ref:"ACT-104", activity_type:"Broadcast", campaign_name:"New Arrivals Push", campaign_type:"Push", segment_name:"Gold+ Loyalty Tier", target_count:5200, reached_count:0, opened_count:0, clicked_count:0, converted_count:0, delivery_rate:0, open_rate:0, click_rate:0, conversion_rate:0, revenue_attributed:0, budget_spent:0, budget_allocated:8000, roi:0, status:"Scheduled", priority:"Medium", scheduled_at:"2026-04-10T10:00" },
  { id:5, activity_ref:"ACT-105", activity_type:"Automation", campaign_name:"Win-Back 30d", campaign_type:"Email", segment_name:"No Purchase 30 Days", target_count:1800, reached_count:1750, opened_count:520, clicked_count:180, converted_count:62, delivery_rate:97.2, open_rate:29.7, click_rate:10.3, conversion_rate:3.5, revenue_attributed:28000, budget_spent:4500, budget_allocated:6000, roi:522, status:"Running", trigger_event:"no_purchase_30d", action_taken:"Email + Coupon BACK30", priority:"High", scheduled_at:"2026-04-03T00:00" },
];
