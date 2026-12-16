import React, { useState, useEffect } from "react";
import {
  Box, Typography, Paper, Button, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, IconButton, Snackbar, Alert, Avatar, CircularProgress,
  MenuItem, Select, Divider, InputAdornment
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import GroupIcon from "@mui/icons-material/Group";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import HomeIcon from "@mui/icons-material/Home";
import StorefrontIcon from "@mui/icons-material/Storefront";
import PhoneIcon from "@mui/icons-material/Phone";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import API from "../../api/api";

/* ─── Design Tokens ─────────────────────────────────────────── */
const C = {
  bg:      "#F0F2F8",
  surface: "#FFFFFF",
  navy:    "#0B1437",
  navyMid: "#1B2B65",
  blue:    "#2152FF",
  blueHov: "#1A42D4",
  muted:   "#8F9BB3",
  border:  "#E4E8F0",
  text:    "#1B2559",
  sub:     "#A3AED0",
};

const STAT_CONFIG = [
  { key: "households", label: "Total Households",  icon: HomeIcon,                   grad: ["#4776E6","#8E54E9"] },
  { key: "members",    label: "Total Members",      icon: PeopleAltIcon,              grad: ["#11998e","#38ef7d"] },
  { key: "wallet",     label: "Shared Wallets",     icon: AccountBalanceWalletIcon,   grad: ["#F7971E","#FFD200"] },
  { key: "spend",      label: "Combined Spend",     icon: TrendingUpIcon,             grad: ["#ee0979","#ff6a00"] },
];

const tierColor = { Gold: "#D69E2E", Silver: "#718096", Platinum: "#805AD5", Bronze: "#CD7C2F" };
const tierLight = { Gold: "#FFFFF0", Silver: "#EDF2F7", Platinum: "#FAF5FF", Bronze: "#FDF1E7" };
const tierDark  = { Gold: "#744210", Silver: "#2D3748", Platinum: "#44337A", Bronze: "#7A4718" };

const EMPTY_FORM = {
  household_ref: "", household_name: "", primary_contact: "", primary_contact_id: "",
  members_json: "[]", shared_wallet: "No", preferred_channel: "WhatsApp",
  preferred_store: "", total_spend: 0, total_orders: 0,
};

/* ─── Shared input style ─────────────────────────────────────── */
const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px", fontSize: 13,
    fontFamily: "'DM Sans', sans-serif",
    background: "#F8FAFF",
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: "#A3AED0" },
    "&.Mui-focused fieldset": { borderColor: C.blue, borderWidth: 1.5 },
  },
  "& .MuiInputLabel-root": { fontSize: 13, color: C.muted, fontFamily: "'DM Sans', sans-serif" },
  "& .MuiInputLabel-root.Mui-focused": { color: C.blue },
};

/* ─── FORM CSS (scoped) ──────────────────────────────────────── */
const FORM_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .hh-form-body {
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0;
    font-family: 'DM Sans', sans-serif;
  }

  /* ── Section block ── */
  .hh-section {
    padding: 20px 24px;
    border-bottom: 1px dashed #E4E8F0;
  }
  .hh-section:last-child { border-bottom: none; }

  /* ── Section heading ── */
  .hh-section-head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
  }
  .hh-section-icon {
    width: 26px; height: 26px;
    border-radius: 8px;
    background: #EEF2FF;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .hh-section-icon svg { font-size: 14px; color: #2152FF; }
  .hh-section-title {
    font-size: 11px; font-weight: 700;
    color: #1B2559;
    text-transform: uppercase;
    letter-spacing: 0.6px;
  }

  /* ── 2×2 grid ── */
  .hh-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 14px;
  }
  .hh-grid .hh-field-full {
    grid-column: 1 / -1;
  }

  /* ── Field ── */
  .hh-field {}
  .hh-label {
    display: block;
    font-size: 10px;
    font-weight: 700;
    color: #8F9BB3;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    margin-bottom: 6px;
  }
  .hh-input,
  .hh-select {
    width: 100%;
    height: 36px;
    padding: 0 12px;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    color: #1B2559;
    background: #F8FAFF;
    border: 1px solid #E4E8F0;
    border-radius: 10px;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    appearance: none;
    -webkit-appearance: none;
  }
  .hh-input::placeholder { color: #A3AED0; font-weight: 400; }
  .hh-input:hover,
  .hh-select:hover  { border-color: #A3AED0; }
  .hh-input:focus,
  .hh-select:focus  {
    border-color: #2152FF;
    border-width: 1.5px;
    box-shadow: 0 0 0 3px rgba(33,82,255,0.1);
    background: #fff;
  }

  /* select arrow */
  .hh-select-wrap {
    position: relative;
  }
  .hh-select-wrap::after {
    content: '';
    position: absolute;
    right: 12px; top: 50%;
    transform: translateY(-50%);
    width: 0; height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 5px solid #8F9BB3;
    pointer-events: none;
  }
  .hh-select { padding-right: 30px; cursor: pointer; }

  /* number input */
  .hh-input[type="number"] { -moz-appearance: textfield; }
  .hh-input[type="number"]::-webkit-inner-spin-button,
  .hh-input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; }

  /* textarea (members json) */
  .hh-textarea {
    width: 100%;
    padding: 10px 12px;
    font-family: 'Fira Code', 'SF Mono', monospace;
    font-size: 12px;
    color: #1B2559;
    background: #F8FAFF;
    border: 1px solid #E4E8F0;
    border-radius: 10px;
    outline: none;
    resize: vertical;
    min-height: 88px;
    transition: border-color 0.15s, box-shadow 0.15s;
    line-height: 1.6;
  }
  .hh-textarea:focus {
    border-color: #2152FF;
    border-width: 1.5px;
    box-shadow: 0 0 0 3px rgba(33,82,255,0.1);
    background: #fff;
  }

  /* hint box */
  .hh-hint {
    padding: 8px 12px;
    background: #FFFBEB;
    border: 1px solid #FDE68A;
    border-radius: 8px;
    font-size: 11px;
    color: #92400E;
    line-height: 1.6;
    margin-bottom: 10px;
  }
  .hh-hint code {
    background: #FEF3C7;
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 10px;
    font-family: monospace;
  }
`;

/* ─── Field label ────────────────────────────────────────────── */
const FL = ({ children }) => (
  <Typography sx={{
    fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 700,
    color: C.muted, textTransform: "uppercase", letterSpacing: "0.8px", mb: 0.7,
  }}>{children}</Typography>
);

/* ─── Section heading inside dialog ─────────────────────────── */
const SH = ({ icon: Icon, children }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5, mt: 0.5 }}>
    <Box sx={{ width: 26, height: 26, borderRadius: "8px", bgcolor: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon sx={{ fontSize: 14, color: C.blue }} />
    </Box>
    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, color: C.text, textTransform: "uppercase", letterSpacing: "0.5px" }}>
      {children}
    </Typography>
  </Box>
);

/* ─── Stat Card ──────────────────────────────────────────────── */
function StatCard({ config, value }) {
  const Icon = config.icon;
  const [c1, c2] = config.grad;
  return (
    <Paper elevation={0} sx={{
      flex: 1, minWidth: 140, borderRadius: "18px", overflow: "hidden",
      background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`,
      p: 2.5, position: "relative",
    }}>
      <Box sx={{ position: "absolute", top: -18, right: -18, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.12)" }} />
      <Box sx={{ width: 36, height: 36, borderRadius: "11px", background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", mb: 1.5 }}>
        <Icon sx={{ color: "#fff", fontSize: 19 }} />
      </Box>
      <Typography sx={{ color: "#fff", fontSize: 24, fontWeight: 800, lineHeight: 1, fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.5px" }}>
        {value}
      </Typography>
      <Typography sx={{ color: "rgba(255,255,255,0.75)", fontSize: 11, fontWeight: 500, mt: 0.4, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.5px" }}>
        {config.label}
      </Typography>
    </Paper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function HouseholdMaster() {
  const [records, setRecords]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [saving, setSaving]             = useState(false);
  const [open, setOpen]                 = useState(false);
  const [editId, setEditId]             = useState(null);
  const [selected, setSelected]         = useState(null);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [search, setSearch]             = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snack, setSnack]               = useState({ open: false, msg: "", severity: "success" });

  const load = () => {
    setLoading(true);
    API.get("/Household")
      .then(({ data }) => setRecords(data || []))
      .catch(() => setSnack({ open: true, msg: "Failed to load households", severity: "error" }))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleOpen = (rec = null) => {
    setEditId(rec ? rec.id : null);
    setForm(rec ? { ...rec } : EMPTY_FORM);
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      if (editId) await API.put(`/Household/${editId}`, form);
      else        await API.post("/Household", form);
      setSnack({ open: true, msg: editId ? "Household updated!" : "Household created!", severity: "success" });
      setOpen(false);
      load();
    } catch {
      setSnack({ open: true, msg: "Save failed. Please try again.", severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete  = (rec) => setDeleteTarget({ id: rec.id, name: rec.household_name || "this household" });

  const handleDelete = async () => {
    try {
      await API.delete(`/Household/${deleteTarget.id}`);
      setSnack({ open: true, msg: "Household deleted.", severity: "success" });
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      load();
    } catch {
      setSnack({ open: true, msg: "Delete failed.", severity: "error" });
    }
  };

  const getMembers = (rec) => {
    try { return JSON.parse(rec.members_json || "[]"); } catch { return []; }
  };

  const totalMembers      = records.reduce((a, b) => a + getMembers(b).length, 0);
  const sharedWalletCount = records.filter(h => h.shared_wallet === "Yes").length;
  const combinedSpend     = records.reduce((a, b) => a + (Number(b.total_spend) || 0), 0);

  const statValues = {
    households: records.length,
    members:    totalMembers,
    wallet:     sharedWalletCount,
    spend:      `₹${combinedSpend.toLocaleString()}`,
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const filtered = records.filter(r =>
    !search ||
    (r.household_name  || "").toLowerCase().includes(search.toLowerCase()) ||
    (r.primary_contact || "").toLowerCase().includes(search.toLowerCase()) ||
    (r.household_ref   || "").toLowerCase().includes(search.toLowerCase())
  );

  const avatarColors = ["#4776E6","#11998e","#F7971E","#ee0979","#8E54E9","#2152FF"];

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>
      <style>{FORM_CSS}</style>

      <Box sx={{ minHeight: "100vh", bgcolor: C.bg, fontFamily: "'DM Sans', sans-serif" }}>

        {/* ── Header (UNCHANGED) ── */}
        <Box sx={{
          background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyMid} 100%)`,
          px: { xs: 2, md: 4 }, py: 2.5,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{
              width: 44, height: 44, borderRadius: "13px",
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.18)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <GroupIcon sx={{ color: "#fff", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: 18, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.2 }}>
                Household Master
              </Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.55)", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}>
                Manage family/group customer entities with shared preferences
              </Typography>
            </Box>
          </Box>
          <Button
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
            sx={{
              bgcolor: C.blue, color: "#fff", borderRadius: "12px",
              fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13,
              px: 2.5, py: 1, textTransform: "none",
              "&:hover": { bgcolor: C.blueHov },
              boxShadow: "0 4px 20px rgba(33,82,255,0.4)",
            }}
          >
            New Household
          </Button>
        </Box>

        <Box sx={{ px: { xs: 2, md: 4 }, py: 3, maxWidth: 1200, mx: "auto" }}>

          {/* ── Stat Cards (UNCHANGED) ── */}
          <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
            {STAT_CONFIG.map(cfg => (
              <StatCard key={cfg.key} config={cfg} value={statValues[cfg.key]} />
            ))}
          </Box>

          {/* ── Main panel (UNCHANGED) ── */}
          <Paper elevation={0} sx={{ borderRadius: "18px", bgcolor: C.surface, border: `1px solid ${C.border}`, overflow: "hidden" }}>

            {/* Toolbar */}
            <Box sx={{ px: 2.5, py: 2, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1.5, borderBottom: `1px solid ${C.border}` }}>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 15, color: C.text }}>
                All Households
              </Typography>
              <TextField
                size="small"
                placeholder="Search name, contact, ref..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: C.muted }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  width: 240,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px", fontSize: 13,
                    fontFamily: "'DM Sans', sans-serif",
                    background: C.bg,
                    "& fieldset": { borderColor: "transparent" },
                    "&:hover fieldset": { borderColor: C.border },
                    "&.Mui-focused fieldset": { borderColor: C.blue, borderWidth: 1.5 },
                  },
                }}
              />
            </Box>

            {loading ? (
              <Box sx={{ textAlign: "center", py: 10 }}>
                <CircularProgress sx={{ color: C.blue }} size={32} />
                <Typography sx={{ mt: 1.5, fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.muted }}>Loading...</Typography>
              </Box>
            ) : filtered.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 10 }}>
                <Box sx={{ width: 60, height: 60, borderRadius: "20px", bgcolor: C.bg, display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
                  <GroupIcon sx={{ fontSize: 30, color: C.border }} />
                </Box>
                <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: C.muted, fontSize: 14 }}>No households found</Typography>
                <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.sub, mt: 0.5 }}>
                  {search ? "Try a different search" : "Create your first household to get started"}
                </Typography>
              </Box>
            ) : (
              <>
                {/* ── Household Cards Grid ── */}
                <Box sx={{ p: 2.5 }}>
                  <Grid container spacing={2.5}>
                    {filtered.map(hh => {
                      const members    = getMembers(hh);
                      const isSelected = selected?.id === hh.id;
                      return (
                        <Grid item xs={12} sm={6} key={hh.id}>
                          <Paper elevation={0} onClick={() => setSelected(isSelected ? null : hh)} sx={{
                            borderRadius: "18px", cursor: "pointer", overflow: "hidden",
                            border: isSelected ? `2px solid ${C.blue}` : `1.5px solid ${C.border}`,
                            bgcolor: isSelected ? "#F0F4FF" : C.surface,
                            transition: "all 0.2s",
                            display: "flex", flexDirection: "column",
                            "&:hover": { boxShadow: "0 8px 28px rgba(33,82,255,0.10)", borderColor: isSelected ? C.blue : "#A3AED0", transform: "translateY(-1px)" },
                          }}>
                            {/* Top accent bar */}
                            <Box sx={{ height: 4, background: isSelected
                              ? `linear-gradient(90deg, ${C.blue}, #21D4FD)`
                              : `linear-gradient(90deg, #E4E8F0, #E4E8F0)`,
                              transition: "background 0.2s"
                            }} />

                            <Box sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 1.8 }}>

                              {/* ── Row 1: Avatar + Name/Phone  |  Spend/Orders ── */}
                              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                                {/* Avatar */}
                                <Avatar sx={{
                                  width: 44, height: 44, borderRadius: "13px", flexShrink: 0,
                                  background: `linear-gradient(135deg, ${C.blue}, #21D4FD)`,
                                  fontSize: 18, fontWeight: 800, fontFamily: "'DM Sans', sans-serif",
                                }}>
                                  {(hh.household_name || "H").charAt(0).toUpperCase()}
                                </Avatar>

                                {/* Name + phone — takes remaining space, min-width:0 prevents overflow */}
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography sx={{
                                    fontFamily: "'DM Sans', sans-serif", fontWeight: 700,
                                    fontSize: 14, color: C.text, lineHeight: 1.3,
                                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                                  }}>
                                    {hh.household_name}
                                  </Typography>
                                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.3 }}>
                                    <PhoneIcon sx={{ fontSize: 11, color: C.muted, flexShrink: 0 }} />
                                    <Typography sx={{
                                      fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted,
                                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                                    }}>
                                      {hh.primary_contact || "—"}
                                    </Typography>
                                  </Box>
                                </Box>

                                {/* Spend + orders — fixed width, no shrink */}
                                <Box sx={{ textAlign: "right", flexShrink: 0, ml: 1 }}>
                                  <Typography sx={{
                                    fontFamily: "'DM Sans', sans-serif", fontWeight: 800,
                                    fontSize: 15, color: C.blue, whiteSpace: "nowrap",
                                  }}>
                                    ₹{Number(hh.total_spend || 0).toLocaleString()}
                                  </Typography>
                                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: C.sub }}>
                                    {hh.total_orders || 0} orders
                                  </Typography>
                                </Box>
                              </Box>

                              {/* ── Row 2: Members ── */}
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
                                {members.slice(0, 5).map((m, i) => (
                                  <Avatar key={i} sx={{
                                    width: 28, height: 28, fontSize: 11, fontWeight: 700,
                                    fontFamily: "'DM Sans', sans-serif",
                                    bgcolor: avatarColors[i % avatarColors.length],
                                    border: "2px solid #fff",
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.10)",
                                    flexShrink: 0,
                                  }}>
                                    {(m.name || "?").charAt(0)}
                                  </Avatar>
                                ))}
                                {members.length > 5 && (
                                  <Avatar sx={{ width: 28, height: 28, fontSize: 10, bgcolor: C.bg, color: C.muted, border: "2px solid #fff", fontFamily: "'DM Sans', sans-serif", flexShrink: 0 }}>
                                    +{members.length - 5}
                                  </Avatar>
                                )}
                                <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.sub, fontStyle: members.length === 0 ? "italic" : "normal", ml: 0.3 }}>
                                  {members.length === 0 ? "No members added" : `${members.length} member${members.length > 1 ? "s" : ""}`}
                                </Typography>
                              </Box>

                              {/* ── Row 3: Tags | Actions ── */}
                              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                                {/* Tags — flex-wrap, min-width:0 so they don't push actions off */}
                                <Box sx={{ display: "flex", gap: 0.7, flexWrap: "wrap", minWidth: 0, flex: 1 }}>
                                  {hh.preferred_channel && (
                                    <Box sx={{ px: 1.2, py: 0.3, borderRadius: "7px", bgcolor: "#EEF2FF", color: C.blue, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap" }}>
                                      {hh.preferred_channel}
                                    </Box>
                                  )}
                                  {hh.shared_wallet === "Yes" && (
                                    <Box sx={{ px: 1.2, py: 0.3, borderRadius: "7px", bgcolor: "#DCFCE7", color: "#16A34A", fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap" }}>
                                      Shared Wallet
                                    </Box>
                                  )}
                                  {hh.preferred_store && (
                                    <Box sx={{ px: 1.2, py: 0.3, borderRadius: "7px", bgcolor: "#FEF3C7", color: "#B45309", fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap" }}>
                                      {hh.preferred_store}
                                    </Box>
                                  )}
                                </Box>

                                {/* Action buttons — always visible, no shrink */}
                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
                                  <IconButton size="small" onClick={e => { e.stopPropagation(); handleOpen(hh); }}
                                    sx={{ color: C.blue, bgcolor: "#EEF2FF", borderRadius: "8px", p: 0.7, "&:hover": { bgcolor: "#DDE5FF" } }}>
                                    <EditOutlinedIcon sx={{ fontSize: 15 }} />
                                  </IconButton>
                                  <IconButton size="small" onClick={e => { e.stopPropagation(); confirmDelete(hh); }}
                                    sx={{ color: "#EF4444", bgcolor: "#FEF2F2", borderRadius: "8px", p: 0.7, "&:hover": { bgcolor: "#FEE2E2" } }}>
                                    <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                                  </IconButton>
                                  <Box sx={{ color: isSelected ? C.blue : C.muted, display: "flex", alignItems: "center" }}>
                                    <KeyboardArrowRightIcon sx={{ fontSize: 18, transform: isSelected ? "rotate(90deg)" : "none", transition: "transform 0.2s" }} />
                                  </Box>
                                </Box>
                              </Box>

                            </Box>
                          </Paper>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>

                {/* ── Members Detail Panel (UNCHANGED) ── */}
                {selected && (
                  <Box sx={{ mx: 2.5, mb: 2.5, borderRadius: "16px", border: `1px solid ${C.border}`, overflow: "hidden" }}>
                    <Box sx={{
                      px: 2.5, py: 1.8,
                      background: `linear-gradient(90deg, #EEF2FF, ${C.surface})`,
                      borderBottom: `1px solid ${C.border}`,
                      display: "flex", alignItems: "center", gap: 1.2,
                    }}>
                      <PeopleAltIcon sx={{ color: C.blue, fontSize: 16 }} />
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: C.text }}>
                        {selected.household_name} — Members
                      </Typography>
                      <Box sx={{ ml: "auto", px: 1.2, py: 0.3, borderRadius: "7px", bgcolor: "#EEF2FF", color: C.blue, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
                        {getMembers(selected).length} members
                      </Box>
                    </Box>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow sx={{ bgcolor: "#F8FAFF" }}>
                            {["Name", "Role", "Loyalty Tier"].map(h => (
                              <TableCell key={h} sx={{
                                fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 11,
                                color: C.muted, textTransform: "uppercase", letterSpacing: "0.6px",
                                borderBottom: `1px solid ${C.border}`, py: 1.5,
                              }}>{h}</TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {getMembers(selected).map((m, i) => (
                            <TableRow key={i} sx={{ "&:last-child td": { border: 0 }, "&:hover": { bgcolor: "#F8FAFF" } }}>
                              <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                  <Avatar sx={{ width: 26, height: 26, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", bgcolor: avatarColors[i % avatarColors.length] }}>
                                    {(m.name || "?").charAt(0)}
                                  </Avatar>
                                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, color: C.text }}>
                                    {m.name}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.muted, borderBottom: `1px solid ${C.border}` }}>
                                {m.role || "—"}
                              </TableCell>
                              <TableCell sx={{ borderBottom: `1px solid ${C.border}` }}>
                                {m.loyalty_tier ? (
                                  <Box sx={{ display: "inline-block", px: 1.2, py: 0.3, borderRadius: "7px", bgcolor: tierLight[m.loyalty_tier] || "#F8FAFF", color: tierDark[m.loyalty_tier] || C.text, fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
                                    {m.loyalty_tier}
                                  </Box>
                                ) : (
                                  <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.border }}>—</Typography>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                )}
              </>
            )}
          </Paper>
        </Box>
      </Box>

      {/* ════════════════════════════════════════════════════
          ADD / EDIT DIALOG  —  Pure CSS form, strict 2×2
      ════════════════════════════════════════════════════ */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          elevation: 0,
          sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden", fontFamily: "'DM Sans', sans-serif" },
        }}
      >
        {/* Dialog Header */}
        <Box sx={{
          px: 3, py: 2.2,
          background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyMid} 100%)`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.3 }}>
            <Box sx={{ width: 34, height: 34, borderRadius: "10px", bgcolor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <GroupIcon sx={{ color: "#fff", fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 16, color: "#fff", lineHeight: 1.2 }}>
                {editId ? "Edit Household" : "New Household"}
              </Typography>
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.55)" }}>
                {editId ? "Update household details" : "Create a new family or group entity"}
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: "rgba(255,255,255,0.6)", "&:hover": { color: "#fff" } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* ── Form Body — Pure CSS, strict 2×2 ── */}
        <DialogContent sx={{ p: 0, overflowY: "auto" }}>
          <div className="hh-form-body">

            {/* ── Section 1: Basic Information ── */}
            <div className="hh-section">
              <div className="hh-section-head">
                <div className="hh-section-icon">
                  <HomeIcon sx={{ fontSize: 14, color: "#2152FF" }} />
                </div>
                <span className="hh-section-title">Basic Information</span>
              </div>
              <div className="hh-grid">
                {/* Row 1 */}
                <div className="hh-field">
                  <label className="hh-label">Household Ref</label>
                  <input
                    className="hh-input"
                    type="text"
                    placeholder="e.g. HH-001"
                    value={form.household_ref || ""}
                    onChange={e => setForm(p => ({ ...p, household_ref: e.target.value }))}
                  />
                </div>
                <div className="hh-field">
                  <label className="hh-label">Household Name</label>
                  <input
                    className="hh-input"
                    type="text"
                    placeholder="e.g. The Sharma Family"
                    value={form.household_name || ""}
                    onChange={e => setForm(p => ({ ...p, household_name: e.target.value }))}
                  />
                </div>
                {/* Row 2 — full width */}
                <div className="hh-field hh-field-full">
                  <label className="hh-label">Primary Contact Name</label>
                  <input
                    className="hh-input"
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={form.primary_contact || ""}
                    onChange={e => setForm(p => ({ ...p, primary_contact: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* ── Section 2: Preferences & Settings ── */}
            <div className="hh-section">
              <div className="hh-section-head">
                <div className="hh-section-icon">
                  <StorefrontIcon sx={{ fontSize: 14, color: "#2152FF" }} />
                </div>
                <span className="hh-section-title">Preferences & Settings</span>
              </div>
              <div className="hh-grid">
                {/* Row 1 */}
                <div className="hh-field">
                  <label className="hh-label">Shared Wallet</label>
                  <div className="hh-select-wrap">
                    <select
                      className="hh-select"
                      value={form.shared_wallet || "No"}
                      onChange={e => setForm(p => ({ ...p, shared_wallet: e.target.value }))}
                    >
                      <option value="Yes">✅ Yes</option>
                      <option value="No">❌ No</option>
                    </select>
                  </div>
                </div>
                <div className="hh-field">
                  <label className="hh-label">Preferred Channel</label>
                  <div className="hh-select-wrap">
                    <select
                      className="hh-select"
                      value={form.preferred_channel || "WhatsApp"}
                      onChange={e => setForm(p => ({ ...p, preferred_channel: e.target.value }))}
                    >
                      <option value="WhatsApp">💬 WhatsApp</option>
                      <option value="Email">📧 Email</option>
                      <option value="SMS">📱 SMS</option>
                      <option value="App">📲 App</option>
                    </select>
                  </div>
                </div>
                {/* Row 2 — full width */}
                <div className="hh-field hh-field-full">
                  <label className="hh-label">Preferred Store</label>
                  <input
                    className="hh-input"
                    type="text"
                    placeholder="e.g. Andheri West Branch"
                    value={form.preferred_store || ""}
                    onChange={e => setForm(p => ({ ...p, preferred_store: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* ── Section 3: Financial Overview ── */}
            <div className="hh-section">
              <div className="hh-section-head">
                <div className="hh-section-icon">
                  <TrendingUpIcon sx={{ fontSize: 14, color: "#2152FF" }} />
                </div>
                <span className="hh-section-title">Financial Overview</span>
              </div>
              <div className="hh-grid">
                {/* strict 2×2 — 2 fields in 1 row */}
                <div className="hh-field">
                  <label className="hh-label">Total Spend (₹)</label>
                  <input
                    className="hh-input"
                    type="number"
                    placeholder="0"
                    value={form.total_spend || ""}
                    onChange={e => setForm(p => ({ ...p, total_spend: e.target.value }))}
                  />
                </div>
                <div className="hh-field">
                  <label className="hh-label">Total Orders</label>
                  <input
                    className="hh-input"
                    type="number"
                    placeholder="0"
                    value={form.total_orders || ""}
                    onChange={e => setForm(p => ({ ...p, total_orders: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* ── Section 4: Members JSON ── */}
            <div className="hh-section">
              <div className="hh-section-head">
                <div className="hh-section-icon">
                  <PeopleAltIcon sx={{ fontSize: 14, color: "#2152FF" }} />
                </div>
                <span className="hh-section-title">Members JSON</span>
              </div>
              <div className="hh-hint">
                Format: <code>{'[{"name":"...","role":"...","loyalty_tier":"..."}]'}</code>
              </div>
              <textarea
                className="hh-textarea"
                rows={4}
                placeholder={'[{"name":"Rajesh","role":"Head","loyalty_tier":"Gold"}]'}
                value={form.members_json || "[]"}
                onChange={e => setForm(p => ({ ...p, members_json: e.target.value }))}
              />
            </div>

          </div>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1, borderTop: `1px solid ${C.border}` }}>
          <Button
            onClick={() => setOpen(false)}
            disabled={saving}
            sx={{
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none",
              color: C.muted, borderRadius: "11px", px: 2.5,
              border: `1px solid ${C.border}`, "&:hover": { bgcolor: C.bg },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : null}
            sx={{
              fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textTransform: "none",
              bgcolor: C.blue, borderRadius: "11px", px: 3, minWidth: 150,
              boxShadow: "0 4px 16px rgba(33,82,255,0.35)",
              "&:hover": { bgcolor: C.blueHov, boxShadow: "0 6px 20px rgba(33,82,255,0.45)" },
            }}
          >
            {saving ? (editId ? "Saving…" : "Creating…") : (editId ? "Save Changes" : "Create Household")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Delete Confirmation (UNCHANGED) ── */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          elevation: 0,
          sx: { borderRadius: "20px", border: `1px solid ${C.border}`, overflow: "hidden" },
        }}
      >
        <DialogContent sx={{ px: 3, pt: 3.5, pb: 1, textAlign: "center" }}>
          <Box sx={{ width: 56, height: 56, borderRadius: "16px", bgcolor: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
            <WarningAmberRoundedIcon sx={{ fontSize: 28, color: "#EF4444" }} />
          </Box>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 800, fontSize: 17, color: C.text, mb: 0.8 }}>
            Delete Household?
          </Typography>
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.muted, lineHeight: 1.7 }}>
            You're about to delete{" "}
            <Box component="span" sx={{ fontWeight: 700, color: C.text }}>"{deleteTarget?.name}"</Box>.
            {" "}All member data will be lost. This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1, justifyContent: "center" }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", color: C.muted, borderRadius: "11px", px: 2.5, flex: 1, border: `1px solid ${C.border}`, "&:hover": { bgcolor: C.bg } }}
          >
            Keep it
          </Button>
          <Button
            variant="contained"
            onClick={handleDelete}
            sx={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textTransform: "none", bgcolor: "#EF4444", borderRadius: "11px", px: 3, flex: 1, boxShadow: "0 4px 16px rgba(239,68,68,0.3)", "&:hover": { bgcolor: "#DC2626" } }}
          >
            Yes, Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar (UNCHANGED) ── */}
      <Snackbar
        open={snack.open} autoHideDuration={3000}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </>
  );
}