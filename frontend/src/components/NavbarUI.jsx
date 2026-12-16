import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  AppBar, Toolbar, Box, InputBase, Menu, MenuItem,
  Typography, Divider, Tooltip, IconButton, Chip, Switch,
  Paper, List, ListItem, ListItemIcon, ListItemText, ClickAwayListener,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import BuildIcon from "@mui/icons-material/Build";
import TuneIcon from "@mui/icons-material/Tune";
import LoginIcon from "@mui/icons-material/Login";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

// ── Punch In/Out storage key ─────────────────────────────────────────────────
const PUNCH_STORAGE_KEY = "realnet_punch_records";

const getPunchRecords = () => {
  try { return JSON.parse(localStorage.getItem(PUNCH_STORAGE_KEY) || "[]"); }
  catch { return []; }
};
const savePunchRecords = (records) => {
  localStorage.setItem(PUNCH_STORAGE_KEY, JSON.stringify(records));
};

// ── PunchPopup — full floating popup outside the profile menu ────────────────
function PunchPopup({ open, onClose }) {
  const [records, setRecords] = React.useState(getPunchRecords);
  const [now, setNow] = React.useState(new Date());
  const [calMonth, setCalMonth] = React.useState(() => {
    const d = new Date(); d.setDate(1); return d;
  });
  const [selectedDay, setSelectedDay] = React.useState(null);

  React.useEffect(() => {
    const t = setInterval(() => { setNow(new Date()); setRecords(getPunchRecords()); }, 1000);
    return () => clearInterval(t);
  }, []);

  const activePunch = records.find(r => !r.punchOut);

  const handlePunchIn = () => {
    const rec = { id: Date.now(), punchIn: new Date().toISOString(), punchOut: null };
    const updated = [rec, ...records];
    savePunchRecords(updated);
    setRecords(updated);
  };

  const handlePunchOut = () => {
    const updated = records.map(r =>
      r.id === activePunch.id ? { ...r, punchOut: new Date().toISOString() } : r
    );
    savePunchRecords(updated);
    setRecords(updated);
  };

  const fmt = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };
  const fmtDuration = (inIso, outIso) => {
    const diff = Math.floor((( outIso ? new Date(outIso) : new Date()) - new Date(inIso)) / 60000);
    return `${Math.floor(diff / 60)}h ${diff % 60}m`;
  };

  const year = calMonth.getFullYear();
  const month = calMonth.getMonth();
  const monthLabel = calMonth.toLocaleString("default", { month: "long", year: "numeric" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const punchedDays = new Set(
    records.map(r => { const d = new Date(r.punchIn); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; })
  );
  const hasRecord = (day) => punchedDays.has(`${year}-${month}-${day}`);
  const isToday = (day) => { const t = new Date(); return t.getFullYear() === year && t.getMonth() === month && t.getDate() === day; };

  const prevMonth = () => { setCalMonth(p => { const d = new Date(p); d.setMonth(d.getMonth() - 1); return d; }); setSelectedDay(null); };
  const nextMonth = () => { setCalMonth(p => { const d = new Date(p); d.setMonth(d.getMonth() + 1); return d; }); setSelectedDay(null); };

  const getRecordsForDay = (day) => records.filter(r => {
    const d = new Date(r.punchIn);
    return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
  });

  const todayRecords = getRecordsForDay(new Date().getDate());
  const selectedRecords = selectedDay ? getRecordsForDay(selectedDay) : todayRecords;
  const selectedLabel = selectedDay
    ? new Date(year, month, selectedDay).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })
    : "Today";

  // Total hours today
  const totalMins = todayRecords.reduce((acc, r) => {
    return acc + Math.floor(((r.punchOut ? new Date(r.punchOut) : new Date()) - new Date(r.punchIn)) / 60000);
  }, 0);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <Box onClick={onClose} sx={{ position: "fixed", inset: 0, zIndex: 1499, background: "rgba(0,0,0,0.35)", backdropFilter: "blur(3px)" }} />

      {/* Popup */}
      <Box sx={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        zIndex: 1500, width: 480, borderRadius: "20px", overflow: "hidden",
        boxShadow: "0 32px 80px rgba(0,0,0,0.28)",
        background: "#F8FAFC",
        animation: "punchPopIn 0.22s cubic-bezier(0.34,1.56,0.64,1)",
        "@keyframes punchPopIn": { from: { opacity: 0, transform: "translate(-50%,-50%) scale(0.88)" }, to: { opacity: 1, transform: "translate(-50%,-50%) scale(1)" } },
      }}>

        {/* ── Header ── */}
        <Box sx={{ background: "linear-gradient(135deg,#0C4A6E 0%,#0369A1 60%,#0891B2 100%)", px: 3, py: 2.2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 38, height: 38, borderRadius: "10px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <AccessTimeIcon sx={{ color: "#fff", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 16, fontWeight: 900, color: "#fff" }}>Attendance</Typography>
              <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>
                {now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Typography sx={{ fontSize: 18, fontWeight: 900, color: "#fff", fontFamily: "monospace", letterSpacing: "0.04em" }}>
              {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </Typography>
            <Box onClick={onClose} sx={{ width: 30, height: 30, borderRadius: "8px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "rgba(255,255,255,0.7)", "&:hover": { background: "rgba(255,255,255,0.25)", color: "#fff" } }}>
              ✕
            </Box>
          </Box>
        </Box>

        {/* ── Stats Bar ── */}
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderBottom: "1px solid #E2E8F0" }}>
          {[
            { label: "Status", val: activePunch ? "● Punched In" : "○ Not In", color: activePunch ? "#10B981" : "#94A3B8" },
            { label: "Today's Hours", val: `${Math.floor(totalMins/60)}h ${totalMins%60}m`, color: "#0891B2" },
            { label: "Sessions Today", val: todayRecords.length, color: "#7C3AED" },
          ].map((s, i) => (
            <Box key={i} sx={{ p: "10px 16px", textAlign: "center", borderRight: i < 2 ? "1px solid #E2E8F0" : "none", background: "#fff" }}>
              <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 800, color: s.color, mt: 0.3 }}>{s.val}</Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ p: 2.5, display: "flex", gap: 2.5 }}>
          {/* ── Left: Calendar ── */}
          <Box sx={{ flex: "0 0 220px" }}>
            {/* Punch buttons */}
            <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
              <Box onClick={!activePunch ? handlePunchIn : undefined} sx={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5,
                py: 1.1, borderRadius: "10px", cursor: activePunch ? "not-allowed" : "pointer",
                background: activePunch ? "#F1F5F9" : "linear-gradient(135deg,#059669,#10B981)",
                color: activePunch ? "#CBD5E1" : "#fff", fontWeight: 800, fontSize: 12.5,
                boxShadow: activePunch ? "none" : "0 4px 14px rgba(16,185,129,0.4)",
                transition: "all 0.18s", "&:hover": !activePunch ? { filter: "brightness(1.1)", transform: "translateY(-1px)" } : {},
              }}>
                <LoginIcon sx={{ fontSize: 15 }} /> Punch In
              </Box>
              <Box onClick={activePunch ? handlePunchOut : undefined} sx={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5,
                py: 1.1, borderRadius: "10px", cursor: !activePunch ? "not-allowed" : "pointer",
                background: !activePunch ? "#F1F5F9" : "linear-gradient(135deg,#DC2626,#EF4444)",
                color: !activePunch ? "#CBD5E1" : "#fff", fontWeight: 800, fontSize: 12.5,
                boxShadow: !activePunch ? "none" : "0 4px 14px rgba(239,68,68,0.4)",
                transition: "all 0.18s", "&:hover": activePunch ? { filter: "brightness(1.1)", transform: "translateY(-1px)" } : {},
              }}>
                <LogoutOutlinedIcon sx={{ fontSize: 15 }} /> Punch Out
              </Box>
            </Box>

            {/* Active session */}
            {activePunch ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2, p: "9px 12px", background: "#ECFDF5", borderRadius: "10px", border: "1px solid #BBF7D0" }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981", flexShrink: 0, animation: "pulseDot2 1.4s ease-in-out infinite", "@keyframes pulseDot2": { "0%,100%": { opacity: 1, transform: "scale(1)" }, "50%": { opacity: 0.5, transform: "scale(0.7)" } } }} />
                <Box>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#065F46" }}>Active Session</Typography>
                  <Typography sx={{ fontSize: 10.5, color: "#10B981" }}>Since {fmt(activePunch.punchIn)} · {fmtDuration(activePunch.punchIn, null)}</Typography>
                </Box>
              </Box>
            ) : (
              <Box sx={{ mb: 2, p: "9px 12px", background: "#F8FAFC", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#94A3B8", textAlign: "center" }}>Not punched in</Typography>
              </Box>
            )}

            {/* Calendar */}
            <Box sx={{ background: "#fff", borderRadius: "12px", p: 1.5, border: "1px solid #E2E8F0" }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                <Box onClick={prevMonth} sx={{ cursor: "pointer", color: "#64748B", "&:hover": { color: "#0891B2" }, p: "2px 6px", borderRadius: "6px", "&:hover *": {} }}>
                  <ChevronLeftIcon sx={{ fontSize: 18, display: "block" }} />
                </Box>
                <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#0F172A" }}>{monthLabel}</Typography>
                <Box onClick={nextMonth} sx={{ cursor: "pointer", color: "#64748B", "&:hover": { color: "#0891B2" }, p: "2px 6px", borderRadius: "6px" }}>
                  <ChevronRightIcon sx={{ fontSize: 18, display: "block" }} />
                </Box>
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", mb: 0.5 }}>
                {["S","M","T","W","T","F","S"].map((d, i) => (
                  <Typography key={i} sx={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", textAlign: "center" }}>{d}</Typography>
                ))}
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: "2px" }}>
                {Array.from({ length: firstDay }).map((_, i) => <Box key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const punched = hasRecord(day);
                  const today = isToday(day);
                  const selected = selectedDay === day;
                  return (
                    <Box key={day}
                      onClick={() => setSelectedDay(selected ? null : day)}
                      sx={{
                        aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
                        borderRadius: "7px", fontSize: 11.5, fontWeight: today || selected ? 900 : punched ? 700 : 400,
                        cursor: punched ? "pointer" : "default",
                        background: selected ? "#0891B2" : today ? "#0C4A6E" : punched ? "#E0F7FA" : "transparent",
                        color: selected || today ? "#fff" : punched ? "#0369A1" : "#475569",
                        boxShadow: selected ? "0 2px 8px rgba(8,145,178,0.4)" : "none",
                        transition: "all 0.15s",
                        "&:hover": punched ? { background: selected ? "#0891B2" : "#BAE6FD", transform: "scale(1.1)" } : {},
                        position: "relative",
                      }}>
                      {day}
                      {punched && !today && !selected && (
                        <Box sx={{ position: "absolute", bottom: 1, left: "50%", transform: "translateX(-50%)", width: 3, height: 3, borderRadius: "50%", background: "#0891B2" }} />
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>

          {/* ── Right: Records ── */}
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                📋 {selectedLabel}
              </Typography>
              {selectedDay && (
                <Box onClick={() => setSelectedDay(null)} sx={{ fontSize: 10.5, color: "#0891B2", cursor: "pointer", fontWeight: 600, "&:hover": { textDecoration: "underline" } }}>
                  ← Today
                </Box>
              )}
            </Box>

            {selectedRecords.length > 0 ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1, maxHeight: 260, overflowY: "auto",
                "&::-webkit-scrollbar": { width: 4 }, "&::-webkit-scrollbar-thumb": { background: "#CBD5E1", borderRadius: 4 } }}>
                {selectedRecords.map((r, idx) => (
                  <Box key={r.id} sx={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", p: 1.5, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        Session {idx + 1}
                      </Typography>
                      <Box sx={{ background: r.punchOut ? "#DBEAFE" : "#D1FAE5", color: r.punchOut ? "#1D4ED8" : "#065F46", fontSize: 10, fontWeight: 700, px: 1, py: 0.3, borderRadius: "5px" }}>
                        {r.punchOut ? "Completed" : "● Active"}
                      </Box>
                    </Box>
                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                      <Box sx={{ background: "#F0FDF4", borderRadius: "8px", p: "8px 10px" }}>
                        <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: "#16A34A", textTransform: "uppercase", letterSpacing: "0.05em", mb: 0.3 }}>Punch In</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <LoginIcon sx={{ fontSize: 13, color: "#10B981" }} />
                          <Typography sx={{ fontSize: 14, fontWeight: 900, color: "#0F172A" }}>{fmt(r.punchIn)}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ background: r.punchOut ? "#FEF2F2" : "#F1F5F9", borderRadius: "8px", p: "8px 10px" }}>
                        <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: r.punchOut ? "#DC2626" : "#94A3B8", textTransform: "uppercase", letterSpacing: "0.05em", mb: 0.3 }}>Punch Out</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <LogoutOutlinedIcon sx={{ fontSize: 13, color: r.punchOut ? "#EF4444" : "#CBD5E1" }} />
                          <Typography sx={{ fontSize: 14, fontWeight: 900, color: r.punchOut ? "#0F172A" : "#CBD5E1" }}>{fmt(r.punchOut)}</Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.5 }}>
                      <AccessTimeIcon sx={{ fontSize: 12, color: "#0891B2" }} />
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#0891B2" }}>{fmtDuration(r.punchIn, r.punchOut)}</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1.5, background: "#fff", borderRadius: "12px", border: "1px dashed #CBD5E1", p: 3 }}>
                <CalendarMonthIcon sx={{ fontSize: 36, color: "#CBD5E1" }} />
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#94A3B8", textAlign: "center" }}>
                  No records for {selectedLabel.toLowerCase()}
                </Typography>
                {!selectedDay && (
                  <Typography sx={{ fontSize: 11, color: "#CBD5E1", textAlign: "center" }}>
                    Click Punch In to start tracking
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
}

import { MODULE_MENUS } from "../config/navigationConfig";
import { useMenuAccess } from "../context/MenuAccessContext";
import { BizCoreMark, BizCoreWordmark } from "./BizCoreLogo";

// ── Search config: dynamically indexed from all business modules & menus ───
const getAllSearchRoutes = () => {
  const list = [];
  const seen = new Set();

  Object.entries(MODULE_MENUS).forEach(([modKey, mod]) => {
    const modTitle = mod.title || modKey;
    (mod.menus || []).forEach((m) => {
      if (!m.route) return;
      const key = `${m.route}-${m.name}`;
      if (seen.has(key)) return;
      seen.add(key);

      list.push({
        id: m.id || m.name,
        name: m.name,
        label: m.name,
        path: m.route,
        module: modTitle,
        color: m.color || mod.themeColor || "#2563EB",
        bg: m.bg || "#EFF6FF",
        IconComponent: m.icon,
        keywords: [
          m.name.toLowerCase(),
          m.route.toLowerCase().replace(/[^a-z0-9]/g, " "),
          modTitle.toLowerCase(),
          modKey.toLowerCase(),
        ],
      });
    });
  });

  return list;
};

const ALL_SEARCH_ROUTES = getAllSearchRoutes();

export default function NavbarUI({
  fullname,
  email,
  roleName,
  shortName,
  accountId,
  isSuperAdmin,
  isFullscreen,
  profileMenu,
  onFullscreen,
  onProfileMenuOpen,
  onProfileMenuClose,
  onProfileOpen,
  onManageUsersOpen,
  onSettingsOpen,
  onSetupOpen,
  onSystemSettingsOpen,
  setupMode,
  onSetupModeToggle,
  onLogout,
  SwitchOrgSlot,
  SwitchModuleSlot,
  CalendarSlot,
  DataBankSlot,
  QuickCreateSlot,
  TranslateSlot,
  AskAiSlot,
  TimeZoneSlot,
  NotificationSlot,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { canViewMenu } = useMenuAccess();
  const isAllMenus = location.pathname === "/all-menus";
  const [searchQuery, setSearchQuery] = useState("");
  const [punchOpen, setPunchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchFocused(true);
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  // Filter suggestions based on query & sync with launcher
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("navbarSearchQuery", { detail: { query: searchQuery } }));
    if (!searchQuery.trim()) {
      setSearchSuggestions([]);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    const matches = ALL_SEARCH_ROUTES.filter(r =>
      canViewMenu(r.path, r.label) && (
        r.label.toLowerCase().includes(q) ||
        r.path.toLowerCase().includes(q) ||
        r.module.toLowerCase().includes(q) ||
        r.keywords.some(kw => kw.includes(q))
      )
    ).slice(0, 8);
    setSearchSuggestions(matches);
  }, [searchQuery, canViewMenu]);

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match = ALL_SEARCH_ROUTES.find(r =>
        canViewMenu(r.path, r.label) && (
          r.label.toLowerCase().includes(q) ||
          r.path.toLowerCase().includes(q) ||
          r.keywords.some(kw => kw.includes(q))
        )
      );
      if (match) {
        navigate(match.path);
        setSearchQuery("");
        setSearchFocused(false);
      }
    }
    if (e.key === "Escape") {
      setSearchFocused(false);
      setSearchQuery("");
    }
  };

  const handleSuggestionClick = (path) => {
    navigate(path);
    setSearchQuery("");
    setSearchFocused(false);
  };

  const initials = fullname
    ? fullname.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("")
    : "U";

  const isAdminUser = isSuperAdmin || accountId === "1" || accountId === "0";

  const MENU_ITEMS = [
    {
      icon: <AccountCircleIcon sx={{ fontSize: 17, color: "#0284C7" }} />,
      iconBg: "#E0F2FE",
      hoverBg: "#F0F9FF",
      accent: "#0284C7",
      label: "My Profile",
      sub: "Personal details & preferences",
      action: () => { onProfileMenuClose(); onProfileOpen(); },
    },
    {
      icon: <ManageAccountsIcon sx={{ fontSize: 17, color: "#059669" }} />,
      iconBg: "#DCFCE7",
      hoverBg: "#ECFDF5",
      accent: "#059669",
      label: "Manage Users",
      sub: "Admin: activate, invite & manage roles",
      action: () => { onProfileMenuClose(); onManageUsersOpen(); },
    },
    {
      icon: <SettingsIcon sx={{ fontSize: 17, color: "#D97706" }} />,
      iconBg: "#FEF3C7",
      hoverBg: "#FFFBEB",
      accent: "#D97706",
      label: "Org Settings",
      sub: "Organisations, modules & hierarchy",
      action: () => { onProfileMenuClose(); onSettingsOpen(); },
    },
    // System Settings — all users (AI Config tab for everyone; admin tabs filtered inside)
    {
      icon: <TuneIcon sx={{ fontSize: 17, color: "#7C3AED" }} />,
      iconBg: "#EDE9FE",
      hoverBg: "#F5F3FF",
      accent: "#7C3AED",
      label: "System Settings",
      sub: isAdminUser ? "Setup mode, integrations & platform keys" : "Preferences & configuration",
      action: () => { onProfileMenuClose(); if (onSystemSettingsOpen) onSystemSettingsOpen(); },
    },
  ];

  return (
    <>
      {/* ── AppBar ─────────────────────────────────────────────────────────── */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          ml: isAllMenus ? "0px" : "var(--sidebar-width, 260px)",
          width: isAllMenus ? "100%" : "calc(100% - var(--sidebar-width, 260px))",
          background: "rgba(255, 255, 255, 0.90)",
          backdropFilter: "blur(18px) saturate(180%)",
          WebkitBackdropFilter: "blur(18px) saturate(180%)",
          borderBottom: "1px solid rgba(15, 23, 42, 0.08)",
          zIndex: 1100,
          height: "64px",
          justifyContent: "center",
          boxShadow: "0 4px 20px -4px rgba(15, 23, 42, 0.06)",
          transition: "margin-left 0.25s ease, width 0.25s ease",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "2.5px",
            background: "linear-gradient(90deg, #F59E0B 0%, #EF4444 22%, #22C55E 48%, #4F46E5 78%, #0F172A 100%)",
            opacity: 0.9,
            zIndex: 2,
          },
        }}
      >
        <Toolbar sx={{ px: { xs: 1.5, md: 2.5 }, display: "flex", alignItems: "center", minHeight: "64px !important", gap: { xs: 1, md: 1.75 } }}>

          {/* ── LOGO (Visible when full-width on launcher) ──────────────────── */}
          {isAllMenus && (
            <>
              <Box
                onClick={() => navigate("/all-menus")}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.15,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <BizCoreMark size={33} radius="9px" />
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                  <BizCoreWordmark fontSize={18} showTagline />
                </Box>
              </Box>
              <Box sx={{ width: "1px", height: 22, background: "rgba(15, 23, 42, 0.1)", flexShrink: 0, display: { xs: "none", sm: "block" } }} />
            </>
          )}

          {/* ── COMMAND SEARCH PILL ────────────────────────────────────────── */}
          <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-start", minWidth: 0 }}>
            <ClickAwayListener onClickAway={() => { setSearchFocused(false); setSearchQuery(""); }}>
              <Box sx={{ position: "relative", width: "100%", maxWidth: { xs: "100%", sm: 290, md: 340, lg: 380 } }} ref={searchRef}>
                <Box sx={{
                  position: "relative", zIndex: 1,
                  display: "flex", alignItems: "center",
                  height: 38,
                  background: searchFocused ? "#FFFFFF" : "linear-gradient(135deg, #F8FAFF 0%, #EEF2FF 100%)",
                  px: 1.75, borderRadius: "9999px",
                  border: searchFocused ? "1px solid #4F46E5" : "1px solid rgba(79, 70, 229, 0.18)",
                  transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
                  boxShadow: searchFocused
                    ? "0 0 0 3px rgba(79, 70, 229, 0.14), 0 8px 24px rgba(79, 70, 229, 0.10)"
                    : "0 1px 4px rgba(79, 70, 229, 0.05)",
                  "&:hover": !searchFocused ? {
                    background: "#FFFFFF",
                    borderColor: "rgba(79, 70, 229, 0.35)",
                  } : {},
                }}>
                  <SearchIcon sx={{
                    fontSize: 17,
                    color: "#4F46E5",
                    transition: "color 0.2s",
                    flexShrink: 0,
                  }} />
                  <InputBase
                    inputRef={searchInputRef}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search modules, pages, setup..."
                    sx={{
                      ml: 1.25, flex: 1, fontSize: "13px", fontWeight: 500, color: "#0F172A",
                      "& input::placeholder": { color: "#64748B", opacity: 0.85 },
                    }}
                  />
                  {searchQuery ? (
                    <Box
                      onClick={() => { setSearchQuery(""); setSearchFocused(false); }}
                      sx={{
                        ml: 0.75, width: 20, height: 20, borderRadius: "50%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "#E2E8F0", fontSize: 10, color: "#475569", fontWeight: 700,
                        cursor: "pointer", transition: "all 0.15s",
                        "&:hover": { background: "#CBD5E1", color: "#0F172A" },
                      }}
                    >✕</Box>
                  ) : (
                    <Box
                      component="kbd"
                      onClick={() => { setSearchFocused(true); searchInputRef.current?.focus(); }}
                      sx={{
                        ml: 0.75, px: 0.9, py: 0.25,
                        background: "#EEF2FF",
                        borderRadius: "9999px",
                        fontSize: 10, fontFamily: "inherit",
                        color: "#4338CA",
                        fontWeight: 800,
                        border: "1px solid #C7D2FE",
                        cursor: "pointer",
                        userSelect: "none",
                        letterSpacing: "0.02em",
                        display: { xs: "none", sm: "inline-flex" },
                        alignItems: "center",
                        flexShrink: 0,
                      }}
                    >Ctrl K</Box>
                  )}
                </Box>

                {/* Suggestions dropdown */}
                {searchFocused && searchSuggestions.length > 0 && (
                  <Paper elevation={8} sx={{
                    position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0, zIndex: 2000,
                    borderRadius: "16px", border: "1px solid rgba(15, 23, 42, 0.09)", overflow: "hidden",
                    boxShadow: "0 20px 50px -10px rgba(15, 23, 42, 0.18)",
                    maxHeight: 380, overflowY: "auto",
                  }}>
                    <Box sx={{ px: 1.75, py: 0.9, background: "#F8FAFC", borderBottom: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        Matching Menus ({searchSuggestions.length})
                      </Typography>
                      <Typography sx={{ fontSize: 10, fontWeight: 600, color: "#4F46E5" }}>
                        BizCore Index
                      </Typography>
                    </Box>
                    <List dense disablePadding sx={{ py: 0.6 }}>
                      {searchSuggestions.map((s, i) => {
                        const IconC = s.IconComponent;
                        return (
                          <ListItem
                            key={i}
                            onClick={() => handleSuggestionClick(s.path)}
                            sx={{
                              px: 1.5, py: 0.8, cursor: "pointer", gap: 1.4,
                              "&:hover": { background: "rgba(79, 70, 229, 0.06)" },
                              borderRadius: "10px", mx: 0.6, my: 0.2,
                            }}
                          >
                            {IconC ? (
                              <Box sx={{
                                width: 28, height: 28, borderRadius: "8px",
                                background: `linear-gradient(135deg, ${s.color} 0%, ${s.color}DD 100%)`,
                                color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                                flexShrink: 0
                              }}>
                                <IconC sx={{ fontSize: 16 }} />
                              </Box>
                            ) : (
                              <Box sx={{
                                width: 8, height: 8, borderRadius: "50%", background: s.color || "#4F46E5", flexShrink: 0
                              }} />
                            )}
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{s.label}</Typography>
                                <Chip label={s.module} size="small" sx={{ height: 18, fontSize: "9.5px", fontWeight: 700, background: s.bg, color: s.color, border: `1px solid ${s.color}33` }} />
                              </Box>
                              <Typography sx={{ fontSize: 11, color: "#64748B" }}>{s.path}</Typography>
                            </Box>
                          </ListItem>
                        );
                      })}
                    </List>
                    <Box sx={{ px: 1.75, py: 0.8, background: "#F8FAFC", borderTop: "1px solid #F1F5F9" }}>
                      <Typography sx={{ fontSize: 10.5, color: "#64748B" }}>↵ Enter to navigate • Esc to close</Typography>
                    </Box>
                  </Paper>
                )}

                {/* Empty state */}
                {searchFocused && searchQuery.trim() && searchSuggestions.length === 0 && (
                  <Paper elevation={4} sx={{
                    position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0, zIndex: 2000,
                    borderRadius: "16px", border: "1px solid rgba(15, 23, 42, 0.09)", p: 2.25, textAlign: "center",
                    boxShadow: "0 16px 40px -10px rgba(15, 23, 42, 0.14)",
                  }}>
                    <Typography sx={{ fontSize: 13, color: "#64748B" }}>No menus match "{searchQuery}"</Typography>
                  </Paper>
                )}
              </Box>
            </ClickAwayListener>
          </Box>

          {/* ── RIGHT SIDE: CONTEXT -> UTILITY DOCK -> ACTIONS -> IDENTITY ─── */}
          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.75, md: 1 }, flexShrink: 0 }}>

            {/* 1. WORKSPACE CONTEXT CHIPS */}
            {SwitchModuleSlot && (
              <Box sx={{ display: { xs: "none", sm: "flex" } }}>
                {SwitchModuleSlot}
              </Box>
            )}

            <Box sx={{ display: { xs: "none", md: "flex" } }}>
              {SwitchOrgSlot}
            </Box>

            <Box sx={{ display: { xs: "none", md: "flex" } }}>
              {CalendarSlot}
            </Box>

            <Box sx={{ display: { xs: "none", lg: "flex" } }}>
              {TimeZoneSlot}
            </Box>

            {DataBankSlot && (
              <Box sx={{ display: { xs: "none", md: "flex" } }}>
                {DataBankSlot}
              </Box>
            )}

            {/* 2. UNIFIED UTILITY CAPSULE (Fullscreen & Language — Notification bell removed) */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.35,
                p: "3px",
                height: 36,
                borderRadius: "9999px",
                background: "linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)",
                border: "1px solid #DDD6FE",
              }}
            >
              <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}>
                <IconButton
                  onClick={onFullscreen}
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "9999px",
                    color: "#6D28D9",
                    "&:hover": {
                      background: "#FFFFFF",
                      color: "#4C1D95",
                      boxShadow: "0 1px 4px rgba(109, 40, 217, 0.14)",
                    },
                    transition: "all 0.15s",
                    display: { xs: "none", lg: "flex" },
                  }}
                >
                  {isFullscreen ? <FullscreenExitIcon sx={{ fontSize: 16 }} /> : <FullscreenIcon sx={{ fontSize: 16 }} />}
                </IconButton>
              </Tooltip>

              {TranslateSlot}
            </Box>

            {/* Hairline Separator */}
            <Box sx={{ width: "1px", height: 20, background: "rgba(15, 23, 42, 0.1)", mx: 0.2, display: { xs: "none", sm: "block" } }} />

            {/* 3. SET UP (Vibrant Indigo-Cyan Tonal Pill) */}
            <Tooltip title="Configuration Setup">
              <Box
                onClick={onSetupOpen}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  height: 36,
                  px: { xs: 1.15, md: 1.6 },
                  borderRadius: "9999px",
                  cursor: "pointer",
                  minWidth: "fit-content",
                  background: "linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)",
                  border: "1px solid #A5B4FC",
                  boxShadow: "0 2px 6px rgba(79, 70, 229, 0.10)",
                  transition: "all 0.18s",
                  userSelect: "none",
                  "&:hover": {
                    background: "linear-gradient(135deg, #E0E7FF 0%, #C7D2FE 100%)",
                    borderColor: "#4F46E5",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(79, 70, 229, 0.20)",
                  },
                }}
              >
                <SettingsIcon sx={{ fontSize: 15, color: "#4338CA" }} />
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#312E81", whiteSpace: "nowrap", display: { xs: "none", md: "block" } }}>
                  Set Up
                </Typography>
              </Box>
            </Tooltip>

            {/* 4. QUICK CREATE PRIMARY CTA (slot) */}
            {QuickCreateSlot}

            {/* Optional AI Slot */}
            {AskAiSlot}

            {/* 5. PROFILE PILL */}
            <Box
              onClick={onProfileMenuOpen}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.9,
                height: 36,
                pl: 0.55,
                pr: { xs: 0.75, sm: 1.25 },
                borderRadius: "9999px",
                cursor: "pointer",
                border: "1px solid #C7D2FE",
                background: "linear-gradient(135deg, #F8FAFF 0%, #EEF2FF 100%)",
                boxShadow: "0 2px 6px rgba(79, 70, 229, 0.08)",
                transition: "all 0.18s",
                "&:hover": {
                  background: "linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)",
                  borderColor: "#6366F1",
                  boxShadow: "0 4px 12px rgba(79, 70, 229, 0.18)",
                },
              }}
            >
              <Box sx={{ position: "relative", flexShrink: 0 }}>
                <Box sx={{
                  width: 26, height: 26, borderRadius: "50%",
                  background: "linear-gradient(135deg, #4F46E5 0%, #EC4899 100%)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 800, color: "#FFFFFF",
                  letterSpacing: "0.02em",
                }}>
                  {initials}
                </Box>
                <Box sx={{
                  position: "absolute", bottom: -1, right: -1,
                  width: 8, height: 8, borderRadius: "50%",
                  background: "#10B981", border: "1.5px solid #FFFFFF",
                }} />
              </Box>
              <Box sx={{ display: { xs: "none", sm: "flex" }, flexDirection: "column", justifyContent: "center" }}>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#1E1B4B", lineHeight: 1.1 }}>{fullname.split(" ")[0]}</Typography>
                <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: "#4F46E5", lineHeight: 1.1 }}>{roleName}</Typography>
              </Box>
              <KeyboardArrowDownIcon sx={{ fontSize: 15, color: "#6366F1", display: { xs: "none", sm: "block" } }} />
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* ── Profile Dropdown Menu (Redesigned BizCore Account Popover) ───────── */}
      <Menu
        anchorEl={profileMenu}
        open={Boolean(profileMenu)}
        onClose={onProfileMenuClose}
        sx={{ zIndex: 1200 }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{
          sx: {
            mt: 1.25, borderRadius: "20px", minWidth: 300,
            boxShadow: "0 24px 60px -12px rgba(15, 23, 42, 0.22)",
            border: "1px solid rgba(79, 70, 229, 0.14)", overflow: "hidden",
            "& .MuiList-root": { p: 0 },
          },
        }}
      >
        {/* Account Identity Banner (Single Non-Redundant Header) */}
        <Box sx={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E1B4B 55%, #4338CA 100%)",
          px: 2.25, py: 2,
          position: "relative",
          borderBottom: "2px solid rgba(255,255,255,0.08)",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ position: "relative", flexShrink: 0 }}>
              <Box sx={{
                width: 46, height: 46, borderRadius: "50%",
                background: "linear-gradient(135deg, #F59E0B 0%, #EC4899 52%, #4F46E5 100%)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 900, color: "#fff",
                border: "2.5px solid rgba(255,255,255,0.28)",
                boxShadow: "0 4px 14px rgba(0,0,0,0.28)",
              }}>
                {initials}
              </Box>
              <Box sx={{
                position: "absolute", bottom: 1, right: 1,
                width: 11, height: 11, borderRadius: "50%",
                background: "#10B981", border: "2px solid #1E1B4B",
              }} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>{fullname}</Typography>
              <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.68)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", mt: 0.25 }}>{email}</Typography>
              <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.6, mt: 0.9 }}>
                <Chip
                  label="● Active"
                  size="small"
                  sx={{ background: "rgba(16, 185, 129, 0.22)", color: "#6EE7B7", fontWeight: 700, fontSize: 9.5, height: 19, border: "1px solid rgba(16, 185, 129, 0.35)" }}
                />
                <Chip
                  label={roleName}
                  size="small"
                  sx={{ background: "rgba(245, 158, 11, 0.22)", color: "#FCD34D", fontWeight: 700, fontSize: 9.5, height: 19, border: "1px solid rgba(245, 158, 11, 0.35)" }}
                />
                <Chip
                  label={`Org #${accountId || "1"}`}
                  size="small"
                  sx={{ background: "rgba(56, 189, 248, 0.2)", color: "#7DD3FC", fontWeight: 700, fontSize: 9.5, height: 19, fontFamily: "monospace", border: "1px solid rgba(56, 189, 248, 0.32)" }}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Action Items */}
        <Box sx={{ p: 1, background: "#FFFFFF" }}>
          {MENU_ITEMS.map((item, i) => (
            <MenuItem
              key={i}
              onClick={item.action}
              sx={{
                gap: 1.4, py: 1, px: 1.2, borderRadius: "12px", mb: 0.35,
                transition: "all 0.16s ease",
                "&:hover": {
                  background: item.hoverBg,
                  transform: "translateX(2px)",
                },
              }}
            >
              <Box sx={{
                width: 34, height: 34, borderRadius: "10px",
                background: item.iconBg,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>{item.icon}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0F172A", lineHeight: 1.2 }}>
                  {item.label}
                </Typography>
                <Typography sx={{ fontSize: 10.5, color: "#64748B", mt: 0.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.sub}</Typography>
              </Box>
              <ChevronRightIcon sx={{ fontSize: 16, color: "#CBD5E1" }} />
            </MenuItem>
          ))}
        </Box>

        {/* Attendance Quick Banner */}
        <Box sx={{ px: 1.2, pb: 1, background: "#FFFFFF" }}>
          <Box
            onClick={() => { onProfileMenuClose(); setPunchOpen(true); }}
            sx={{
              display: "flex", alignItems: "center", gap: 1.3,
              p: 1.1, borderRadius: "12px", cursor: "pointer",
              background: "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)",
              border: "1px solid #FED7AA",
              transition: "all 0.18s ease",
              "&:hover": {
                background: "linear-gradient(135deg, #FFEDD5 0%, #FED7AA 100%)",
                boxShadow: "0 4px 12px rgba(234, 88, 12, 0.14)",
                transform: "translateY(-1px)",
              },
            }}
          >
            <Box sx={{ width: 32, height: 32, borderRadius: "9px", background: "#EA580C", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <AccessTimeIcon sx={{ fontSize: 17, color: "#FFFFFF" }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#9A3412", lineHeight: 1.2 }}>Punch In / Out</Typography>
              <Typography sx={{ fontSize: 10.5, color: "#C2410C" }}>Open live attendance tracker</Typography>
            </Box>
            <Box sx={{ px: 0.9, py: 0.3, borderRadius: "9999px", background: "#FFFFFF", fontSize: 10, fontWeight: 800, color: "#EA580C", border: "1px solid #FDBA74" }}>
              Open ↗
            </Box>
          </Box>
        </Box>

        <Divider sx={{ borderColor: "#F1F5F9" }} />

        {/* Sign Out Footer */}
        <Box sx={{ p: 1, background: "#F8FAFC" }}>
          <MenuItem
            onClick={onLogout}
            sx={{
              gap: 1.3, py: 0.95, px: 1.2, borderRadius: "10px",
              transition: "all 0.16s ease",
              "&:hover": { background: "#FEE2E2" },
            }}
          >
            <Box sx={{ width: 30, height: 30, borderRadius: "8px", background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <LogoutIcon sx={{ fontSize: 15, color: "#DC2626" }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#DC2626" }}>Sign Out</Typography>
              <Typography sx={{ fontSize: 10.5, color: "#EF4444" }}>End current session</Typography>
            </Box>
          </MenuItem>
        </Box>
      </Menu>

      {/* ── Punch Attendance Popup ─────────────────────────────────────────── */}
      <PunchPopup open={punchOpen} onClose={() => setPunchOpen(false)} />
    </>
  );
}