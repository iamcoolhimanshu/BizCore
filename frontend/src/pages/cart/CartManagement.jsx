import React, { useState, useEffect } from "react";
import {
  Box, Typography, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  Grid, Button, IconButton, Tooltip, Snackbar, Alert, CircularProgress,
  Dialog, LinearProgress, InputAdornment, Divider, TextField
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import SendIcon from "@mui/icons-material/Send";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import LanguageIcon from "@mui/icons-material/Language";
import RefreshIcon from "@mui/icons-material/Refresh";
import API from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

/* ─── Design Tokens ──────────────────────────────────────── */
const G = {
  headerBg: "linear-gradient(135deg, #0f1f5c 0%, #1a3a8f 50%, #2563eb 100%)",
  accent: "#2563eb",
  surface: "#ffffff",
  bg: "#f0f4ff",
  border: "#e2e8f0",
  text: "#0f172a",
  muted: "#64748b",
  radius: "14px",
  radiusSm: "8px",
  font: "'DM Sans', 'Inter', sans-serif",
};

const KPI_CARDS = [
  { key: "active",    label: "Active Carts",    icon: ShoppingCartIcon,        bg: "linear-gradient(135deg,#1e3a8a,#2563eb)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "abandoned", label: "Abandoned Carts", icon: TrendingDownIcon,        bg: "linear-gradient(135deg,#7f1d1d,#dc2626)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "value",     label: "Abandoned Value", icon: CurrencyRupeeIcon,       bg: "linear-gradient(135deg,#92400e,#d97706)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "converted", label: "Converted",       icon: CheckCircleIcon,         bg: "linear-gradient(135deg,#065f46,#059669)", iconBg: "rgba(255,255,255,0.15)" },
  { key: "recovery",  label: "Need Recovery",   icon: NotificationsActiveIcon, bg: "linear-gradient(135deg,#4c1d95,#7c3aed)", iconBg: "rgba(255,255,255,0.15)" },
];

const STATUS_COLORS = {
  Active:    { bg: "#dbeafe", color: "#1e40af", border: "#bfdbfe" },
  Abandoned: { bg: "#fee2e2", color: "#991b1b", border: "#fecaca" },
  Converted: { bg: "#d1fae5", color: "#065f46", border: "#a7f3d0" },
};

const CHANNEL_META = {
  POS: { bg: "#f5f3ff", color: "#6d28d9", border: "#ddd6fe", Icon: PointOfSaleIcon },
  Web: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe", Icon: LanguageIcon },
  App: { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0", Icon: PhoneAndroidIcon },
  Order: { bg: "#fff7ed", color: "#c2410c", border: "#fed7aa", Icon: ShoppingBagIcon },
};

const FILTERS = ["All", "Active", "Abandoned", "Converted"];

/* ─── StatusChip ─────────────────────────────────────────── */
const StatusChip = ({ label }) => {
  const cfg = STATUS_COLORS[label] || { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" };
  return (
    <Box component="span" sx={{
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
      letterSpacing: "0.03em", background: cfg.bg, color: cfg.color,
      border: `1px solid ${cfg.border}`, display: "inline-block",
      fontFamily: "'DM Sans', sans-serif",
    }}>{label}</Box>
  );
};

/* ─── ChannelBadge ───────────────────────────────────────── */
const ChannelBadge = ({ channel }) => {
  const cfg = CHANNEL_META[channel] || { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0", Icon: ShoppingCartIcon };
  const { Icon } = cfg;
  return (
    <Box component="span" sx={{
      px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      display: "inline-flex", alignItems: "center", gap: 0.5,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <Icon sx={{ fontSize: 12 }} /> {channel}
    </Box>
  );
};

/* ─── Confirm Dialog ─────────────────────────────────────── */
function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = "Confirm", confirmColor = "#dc2626" }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: G.radius } }}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: `${confirmColor}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <WarningAmberIcon sx={{ color: confirmColor, fontSize: 22 }} />
          </Box>
          <Typography fontWeight={700} fontSize={16} color={G.text}>{title}</Typography>
        </Box>
        <Typography fontSize={13.5} color={G.muted} sx={{ mb: 2.5, ml: "52px" }}>{message}</Typography>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
          <Button onClick={onCancel} variant="outlined" size="small"
            sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600, color: G.muted, borderColor: G.border }}>
            Cancel
          </Button>
          <Button onClick={onConfirm} variant="contained" size="small"
            sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600, background: confirmColor, "&:hover": { background: confirmColor + "dd" } }}>
            {confirmLabel}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}

/* ─── Source legend pill ─────────────────────────────────── */
function SourceLegend() {
  const items = [
    { channel: "POS",   label: "POS Terminal — auto-added on every sale" },
    { channel: "Order", label: "Orders page — auto-added when customer places order" },
    { channel: "Web",   label: "Web / App — auto-added from e-commerce checkout" },
  ];
  return (
    <Paper elevation={0} sx={{ border: `1px solid ${G.border}`, borderRadius: G.radius, p: 2, mb: 2.5, background: "#f8faff" }}>
      <Typography fontWeight={700} fontSize={12.5} color={G.muted} mb={1} textTransform="uppercase" letterSpacing="0.05em">
        How carts appear here
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
        {items.map(({ channel, label }) => (
          <Box key={channel} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ChannelBadge channel={channel} />
            <Typography fontSize={12} color={G.muted}>{label}</Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

export default function CartManagement() {
  const [carts, setCarts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("All");
  const [search, setSearch]   = useState("");
  const [snack, setSnack]     = useState({ open: false, msg: "", severity: "success" });
  const [confirm, setConfirm] = useState({ open: false, type: null, payload: null });
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  const toast = (msg, severity = "success") => setSnack({ open: true, msg, severity });

  const load = () => {
    setLoading(true);
    API.get("/Cart")
      .then(({ data }) => setCarts(data || []))
      .catch(() => toast("Failed to load carts", "error"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleDelete = (id) => setConfirm({ open: true, type: "delete", payload: id });
  const executeDelete = async () => {
    const id = confirm.payload;
    setConfirm({ open: false, type: null, payload: null });
    try {
      await API.delete(`/Cart/${id}`);
      toast("Cart removed");
      load();
    } catch {
      toast("Delete failed", "error");
    }
  };

  const handleSendRecovery = (id) => setConfirm({ open: true, type: "recovery", payload: id });
  const executeRecovery = async () => {
    const id = confirm.payload;
    setConfirm({ open: false, type: null, payload: null });
    try {
      await API.put(`/Cart/${id}`, { recovery_sent: "Yes" });
      toast("Recovery message sent");
      load();
    } catch {
      toast("Failed to send recovery", "error");
    }
  };

  const handleSendAllRecovery = () => setConfirm({ open: true, type: "recoveryAll", payload: null });
  const executeRecoveryAll = async () => {
    setConfirm({ open: false, type: null, payload: null });
    const needsRecovery = carts.filter(c => c.status === "Abandoned" && c.recovery_sent !== "Yes");
    try {
      await Promise.all(needsRecovery.map(c => API.put(`/Cart/${c.id}`, { recovery_sent: "Yes" })));
      toast(`Recovery sent for ${needsRecovery.length} cart(s)`);
      load();
    } catch {
      toast("Failed to send recovery messages", "error");
    }
  };

  const handleConfirm = () => {
    if (confirm.type === "delete")       executeDelete();
    if (confirm.type === "recovery")     executeRecovery();
    if (confirm.type === "recoveryAll")  executeRecoveryAll();
  };

  /* ── Derived ── */
  const abandoned      = carts.filter(c => c.status === "Abandoned");
  const abandonedValue = abandoned.reduce((a, b) => a + (Number(b.cart_value) || 0), 0);
  const needsRecovery  = abandoned.filter(c => c.recovery_sent !== "Yes");
  const conversionRate = carts.length ? Math.round((carts.filter(c => c.status === "Converted").length / carts.length) * 100) : 0;

  const counts = {
    active:    carts.filter(c => c.status === "Active").length,
    abandoned: abandoned.length,
    value:     `₹${abandonedValue.toLocaleString()}`,
    converted: carts.filter(c => c.status === "Converted").length,
    recovery:  needsRecovery.length,
  };

  const filtered = carts
    .filter(c => filter === "All" || c.status === filter)
    .filter(c =>
      !search ||
      c.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.cart_ref?.toLowerCase().includes(search.toLowerCase())
    );

  const CONFIRM_CFG = {
    delete:      { title: "Remove Cart",          message: "This cart record will be permanently removed.",                                    confirmLabel: "Remove",   confirmColor: "#dc2626" },
    recovery:    { title: "Send Recovery Message", message: "A recovery campaign message will be sent to this customer.",                      confirmLabel: "Send",     confirmColor: "#d97706" },
    recoveryAll: { title: "Send All Recovery",     message: `Send recovery messages to all ${needsRecovery.length} abandoned cart customers?`, confirmLabel: "Send All", confirmColor: "#d97706" },
  };
  const cfg = confirm.type ? CONFIRM_CFG[confirm.type] : {};

  /* ─────────────────── RENDER ─────────────────────────── */
  return (
    <Box sx={{ minHeight: "100vh", background: G.bg, fontFamily: "'DM Sans', 'Inter', sans-serif" }}>

      {/* ── Header Banner ───────────────────────────────── */}
      <Box sx={{ background: G.headerBg, px: { xs: 2, md: 4 }, py: 3 }}>
        <Box sx={{ maxWidth: 1200, mx: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ width: 44, height: 44, borderRadius: "10px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ShoppingCartIcon sx={{ color: "#fff", fontSize: 26 }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={800} color="#fff" letterSpacing="-0.3px" sx={{ fontFamily: "'DM Sans', sans-serif" }}>
                Cart Management
              </Typography>
              <Typography fontSize={13} color="rgba(255,255,255,0.7)" fontWeight={400}>
                Carts appear automatically from POS terminals, orders and web checkouts
              </Typography>
            </Box>
          </Box>

          {/* Refresh button replaces the manual Add Cart */}
          <Tooltip title="Refresh carts">
            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={14} sx={{ color: G.accent }} /> : <RefreshIcon />}
              onClick={load}
              disabled={loading}
              sx={{
                background: "#fff", color: G.accent, fontWeight: 700, borderRadius: "10px",
                px: 2.5, py: 1, textTransform: "none", fontSize: 14, boxShadow: "none",
                "&:hover": { background: "#f0f4ff", boxShadow: "none" },
              }}
            >
              {loading ? "Loading…" : "Refresh"}
            </Button>
          </Tooltip>
        </Box>
      </Box>

      {/* ── Main Content ─────────────────────────────────── */}
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 4 }, py: 3 }}>

        {/* Source legend */}
        <SourceLegend />

        {/* KPI Cards */}
        <Grid container spacing={2} mb={3}>
          {KPI_CARDS.map(({ key, label, icon: Icon, bg, iconBg }) => (
            <Grid item xs={6} sm={4} md key={key}>
              <Paper elevation={0} sx={{
                background: bg, borderRadius: G.radius, p: 2.5,
                display: "flex", alignItems: "center", gap: 2,
                boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                transition: "transform 0.2s", "&:hover": { transform: "translateY(-2px)" }
              }}>
                <Box sx={{ width: 48, height: 48, borderRadius: "12px", background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon sx={{ color: "#fff", fontSize: 26 }} />
                </Box>
                <Box>
                  <Typography fontSize={28} fontWeight={800} color="#fff" lineHeight={1}>{counts[key]}</Typography>
                  <Typography fontSize={12} color="rgba(255,255,255,0.8)" fontWeight={500} mt={0.3}>{label}</Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Conversion Rate Bar */}
        <Paper elevation={0} sx={{ borderRadius: G.radius, p: 2.5, mb: 2.5, border: `1px solid ${G.border}`, background: G.surface }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
            <Typography fontWeight={700} fontSize={13.5} color={G.text}>Cart Conversion Rate</Typography>
            <Typography fontWeight={700} fontSize={13.5} color="#16a34a">{conversionRate}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate" value={conversionRate}
            sx={{ borderRadius: 4, height: 8, background: "#e2e8f0", "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#2563eb,#7c3aed)", borderRadius: 4 } }}
          />
          <Typography fontSize={11.5} color={G.muted} mt={0.8}>{counts.converted} of {carts.length} carts converted</Typography>
        </Paper>

        {/* Recovery Alert */}
        {needsRecovery.length > 0 && (
          <Paper elevation={0} sx={{
            p: 2, mb: 2.5, borderRadius: G.radius,
            background: "#fffbeb", border: "1px solid #fde68a",
            display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5
          }}>
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
              <Box sx={{ width: 36, height: 36, borderRadius: "9px", background: "#fef3c7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <WarningAmberIcon sx={{ color: "#d97706", fontSize: 20 }} />
              </Box>
              <Box>
                <Typography fontWeight={700} fontSize={13.5} color="#92400e">
                  {needsRecovery.length} abandoned cart(s) need recovery campaigns
                </Typography>
                <Typography fontSize={12} color="#a16207">Send messages to recover potential revenue</Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              onClick={handleSendAllRecovery}
              sx={{ background: "#d97706", borderRadius: "9px", textTransform: "none", fontWeight: 700, fontSize: 13, "&:hover": { background: "#b45309" }, boxShadow: "none" }}
            >
              Send All Recovery Messages
            </Button>
          </Paper>
        )}

        {/* Filters + Search + Table */}
        <Paper elevation={0} sx={{ border: `1px solid ${G.border}`, borderRadius: G.radius, background: G.surface, overflow: "hidden" }}>
          <Box sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "space-between", alignItems: "center" }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {FILTERS.map(fl => (
                <Box key={fl} onClick={() => setFilter(fl)} sx={{
                  px: 2, py: 0.6, borderRadius: "8px", cursor: "pointer", fontSize: 13, fontWeight: 600,
                  background: filter === fl ? G.accent : "transparent",
                  color: filter === fl ? "#fff" : G.muted,
                  border: `1.5px solid ${filter === fl ? G.accent : G.border}`,
                  transition: "all 0.15s",
                  "&:hover": { background: filter === fl ? G.accent : "#f0f4ff" },
                }}>{fl}</Box>
              ))}
            </Box>
            <TextField
              size="small"
              placeholder="Search carts, customers…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: G.muted }} /></InputAdornment>,
                sx: { borderRadius: "10px", fontSize: 13, background: "#f8fafc" },
              }}
              sx={{ width: 260, "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
            />
          </Box>

          {loading ? (
            <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress sx={{ color: G.accent }} /></Box>
          ) : filtered.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <ShoppingCartIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1.5 }} />
              <Typography color={G.muted} fontWeight={600}>No carts found</Typography>
              <Typography fontSize={13} color="#94a3b8">
                Carts appear here automatically when customers shop via POS, the orders page, or online checkout
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: "#f8fafc" }}>
                    {["Cart Ref", "Customer", "Channel", "Items", "Value", "Status", "Abandoned At", "Recovery", "Actions"].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: G.muted, textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, borderBottom: `1.5px solid ${G.border}` }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((row) => (
                    <TableRow key={row.id} hover sx={{ "&:hover": { background: "#f8fafc" }, transition: "background 0.1s" }}>
                      <TableCell sx={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: G.accent }}>{row.cart_ref}</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 13, color: G.text }}>{row.customer_name}</TableCell>
                      <TableCell><ChannelBadge channel={row.channel} /></TableCell>
                      <TableCell sx={{ fontSize: 13, color: G.text, fontWeight: 600 }}>{row.item_count}</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 13, color: G.text }}>₹{Number(row.cart_value || 0).toLocaleString()}</TableCell>
                      <TableCell><StatusChip label={row.status} /></TableCell>
                      <TableCell sx={{ fontSize: 12, color: G.muted }}>{row.abandoned_at || <span style={{ color: "#94a3b8" }}>—</span>}</TableCell>
                      <TableCell>
                        {row.status === "Abandoned" && row.recovery_sent !== "Yes" ? (
                          <Tooltip title="Send recovery message">
                            <IconButton size="small" onClick={() => handleSendRecovery(row.id)}
                              sx={{ color: "#d97706", "&:hover": { background: "#fef3c7" } }}>
                              <SendIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          <Box component="span" sx={{
                            px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700,
                            background: row.recovery_sent === "Yes" ? "#d1fae5" : "#f1f5f9",
                            color: row.recovery_sent === "Yes" ? "#065f46" : "#64748b",
                            border: `1px solid ${row.recovery_sent === "Yes" ? "#a7f3d0" : "#e2e8f0"}`,
                          }}>
                            {row.recovery_sent === "Yes" ? "Sent" : "N/A"}
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <AuditWhoButton iconSize={16} style={{ width: 30, height: 30 }} onClick={() => setWhoModalRecord(row)} />
                          <Tooltip title="Remove cart record">
                            <IconButton size="small" onClick={() => handleDelete(row.id)}
                              sx={{ color: "#dc2626", "&:hover": { background: "#fee2e2" } }}>
                              <DeleteIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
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

      {/* ── Confirmation Dialog ───────────────────────────── */}
      <ConfirmDialog
        open={confirm.open}
        title={cfg.title || ""}
        message={cfg.message || ""}
        confirmLabel={cfg.confirmLabel}
        confirmColor={cfg.confirmColor}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm({ open: false, type: null, payload: null })}
      />

      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />

      {/* ── Snackbar ──────────────────────────────────────── */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: G.radiusSm, fontWeight: 600 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}