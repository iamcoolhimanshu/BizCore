import React, { useState, useEffect } from "react";
import {
  Box, Typography, Button, Switch, Tabs, Tab, Snackbar, Alert,
  CircularProgress, Dialog, IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import BuildIcon from "@mui/icons-material/Build";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import BusinessIcon from "@mui/icons-material/Business";
import SettingsIcon from "@mui/icons-material/Settings";
import TuneIcon from "@mui/icons-material/Tune";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

import OrgSetup from "../orgsetup/OrgSetup";
import API from "../../api/api";

// ── Design tokens (Soft-UI Neumorphic — matches BizCore Profile & Org Modals) ─
const NEU_BG        = "#EBF0F7";
const NEU_SURFACE   = "#E5ECF5";
const NEU_RAISED    = "8px 8px 18px #C9D4E4, -8px -8px 18px #FFFFFF";
const NEU_RAISED_SM = "4px 4px 10px #C9D4E4, -4px -4px 10px #FFFFFF";
const NEU_INSET     = "inset 3px 3px 7px #CBD6E6, inset -3px -3px 7px #FFFFFF";
const NEU_INSET_SM  = "inset 2px 2px 5px #CBD6E6, inset -2px -2px 5px #FFFFFF";

const card = {
  background: NEU_BG,
  border: "1px solid rgba(255,255,255,0.75)",
  borderRadius: "22px",
  padding: "22px 24px",
  boxShadow: NEU_RAISED,
};

const neuInputBase = {
  width: "100%",
  boxSizing: "border-box",
  fontSize: 12.5,
  padding: "10.5px 14px",
  border: "1px solid rgba(255,255,255,0.68)",
  borderRadius: "12px",
  outline: "none",
  background: NEU_SURFACE,
  color: "#1E293B",
  boxShadow: NEU_INSET,
  transition: "border-color 0.2s, box-shadow 0.2s, background 0.2s",
};

const neuKeyInputBase = {
  ...neuInputBase,
  padding: "10.5px 52px 10.5px 14px",
  fontFamily: "'SF Mono', 'Fira Code', monospace",
};

const neuKeyStyle = (isSaved, base = neuKeyInputBase) => ({
  ...base,
  borderColor: isSaved ? "#86EFAC" : "rgba(255,255,255,0.68)",
  background: isSaved ? "#E6F4EC" : NEU_SURFACE,
});

const handleNeuFocus = (accent = "#3B82F6", rgb = "59,130,246") => (e) => {
  e.target.style.borderColor = accent;
  e.target.style.boxShadow = `${NEU_INSET}, 0 0 0 3px rgba(${rgb},0.14)`;
};

const handleNeuBlur = (isSaved = false) => (e) => {
  e.target.style.borderColor = isSaved ? "#86EFAC" : "rgba(255,255,255,0.68)";
  e.target.style.boxShadow = NEU_INSET;
};

function NeuSavedActions({ onChange, onClear }) {
  return (
    <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 0.8, flexShrink: 0 }}>
      <Box sx={{
        display: "flex", alignItems: "center", gap: 0.6,
        background: NEU_BG, boxShadow: NEU_INSET_SM,
        border: "1px solid #86EFAC", borderRadius: "999px", px: 1.1, py: 0.35,
      }}>
        <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: "#16A34A", boxShadow: "0 0 0 2px rgba(22,163,74,0.22)" }} />
        <Typography sx={{ fontSize: 10, fontWeight: 800, color: "#15803D" }}>Saved</Typography>
      </Box>
      <Box
        component="button"
        type="button"
        onClick={onChange}
        sx={{
          fontSize: 11, fontWeight: 700, color: "#2563EB",
          background: NEU_BG, border: "1px solid rgba(255,255,255,0.78)",
          borderRadius: "8px", px: 1, py: 0.35, cursor: "pointer",
          boxShadow: NEU_RAISED_SM, transition: "all 0.16s",
          "&:hover": { color: "#1D4ED8" },
          "&:active": { boxShadow: NEU_INSET_SM },
        }}
      >
        Change
      </Box>
      {onClear && (
        <Box
          component="button"
          type="button"
          onClick={onClear}
          sx={{
            fontSize: 11, fontWeight: 700, color: "#DC2626",
            background: NEU_BG, border: "1px solid rgba(255,255,255,0.78)",
            borderRadius: "8px", px: 1, py: 0.35, cursor: "pointer",
            boxShadow: NEU_RAISED_SM, transition: "all 0.16s",
            "&:hover": { color: "#B91C1C" },
            "&:active": { boxShadow: NEU_INSET_SM },
          }}
        >
          Clear
        </Box>
      )}
    </Box>
  );
}

function NeuStickyFooter({ icon, title, subtitle, buttonLabel, saving, onSave, accentGradient, accentShadow }) {
  return (
    <Box sx={{
      position: "sticky", bottom: 4, left: 0, right: 0,
      background: NEU_BG,
      border: "1px solid rgba(255,255,255,0.85)",
      borderRadius: "20px",
      px: 2.8, py: 1.7,
      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2,
      boxShadow: NEU_RAISED,
      zIndex: 10,
      mt: 1,
    }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
        <Box sx={{
          width: 38, height: 38, borderRadius: "12px",
          background: NEU_BG, boxShadow: NEU_RAISED_SM,
          border: "1px solid rgba(255,255,255,0.8)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, flexShrink: 0,
        }}>
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A", lineHeight: 1.15 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.25 }}>
            {subtitle}
          </Typography>
        </Box>
      </Box>
      <Box
        component="button"
        type="button"
        onClick={onSave}
        disabled={saving}
        sx={{
          fontSize: 12.5, fontWeight: 800, color: "#FFFFFF",
          background: saving ? "#94A3B8" : accentGradient,
          border: "none", borderRadius: "12px",
          px: 2.8, py: 1.15,
          cursor: saving ? "not-allowed" : "pointer",
          transition: "all 0.2s",
          boxShadow: saving ? "none" : accentShadow,
          whiteSpace: "nowrap", flexShrink: 0,
          "&:hover": !saving ? { transform: "translateY(-1px)", filter: "brightness(1.04)" } : {},
          "&:active": !saving ? { transform: "translateY(0)" } : {},
        }}
      >
        {saving ? "Saving…" : buttonLabel}
      </Box>
    </Box>
  );
}

// ── Role helpers ──────────────────────────────────────────────────────────────
function useRoles() {
  const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
  const accountId    = localStorage.getItem("accountId") || "";
  const isAdmin      = isSuperAdmin || accountId === "1" || accountId === "0";
  return { isSuperAdmin, isAdmin };
}

// ─────────────────────────────────────────────────────────────────────────────
// Font-size helpers  (shared by GeneralSettingsTab & app bootstrap)
// ─────────────────────────────────────────────────────────────────────────────
const FONT_SCALE_KEY = "appFontScale";
const FONT_SCALE_MIN = 0.8;
const FONT_SCALE_MAX = 1.4;
const FONT_SCALE_STEP = 0.1;
const FONT_SCALE_DEFAULT = 1.0;

// Shared helper: sets both the real (--sidebar-width, for position:fixed
// elements) and zoom-compensated (--sidebar-width-flow, for normal-flow
// elements inside the zoomed #root) sidebar width variables together, so
// the Sidebar's collapse/expand toggle stays in sync with the current zoom.
export function setSidebarWidthVars(rawPx) {
  document.documentElement.style.setProperty("--sidebar-width", rawPx + "px");
  document.documentElement.style.setProperty("--sidebar-width-flow", rawPx + "px");
}

export function applyFontScale(scale) {
  const clamped = Math.min(Math.max(scale, FONT_SCALE_MIN), FONT_SCALE_MAX);

  // CSS variable for reference
  document.documentElement.style.setProperty("--app-font-scale", String(clamped));

  document.documentElement.style.zoom = "";        // keep html unzoomed
  document.documentElement.style.fontSize = "";

  document.body.style.zoom  = "";                   // keep body unzoomed
  document.body.style.width = "";

  // Apply zoom to #root — the actual app subtree (excludes body-level portals)
  const root = document.getElementById("root");
  if (root) {
    root.style.zoom  = String(clamped);
    root.style.width = "100%";
  }

  const sidebarCollapsed = localStorage.getItem("sidebarCollapsed") === "true";
  const rawSW = sidebarCollapsed ? 72 : 260;
  setSidebarWidthVars(rawSW);

  localStorage.setItem(FONT_SCALE_KEY, String(clamped));
  window.dispatchEvent(new CustomEvent("fontScaleChanged", { detail: clamped }));
}

// Call this once at app boot (in main.jsx or App.jsx)
export function bootstrapFontScale() {
  const saved = parseFloat(localStorage.getItem(FONT_SCALE_KEY) || FONT_SCALE_DEFAULT);
  const scale = isNaN(saved) ? FONT_SCALE_DEFAULT : saved;
  applyFontScale(scale);
}

// ─────────────────────────────────────────────────────────────────────────────
// General Settings Tab  (Font Resizer + future settings)
// ─────────────────────────────────────────────────────────────────────────────
function GeneralSettingsTab() {
  const saved = parseFloat(localStorage.getItem(FONT_SCALE_KEY));
  const [scale, setScale] = useState(isNaN(saved) ? FONT_SCALE_DEFAULT : saved);
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  const steps = [0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4];

  const handleChange = (newScale) => {
    const clamped = Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, newScale));
    const rounded = Math.round(clamped * 10) / 10;
    setScale(rounded);
    applyFontScale(rounded);
    setSnack({ open: true, msg: `Font size set to ${Math.round(rounded * 100)}%`, severity: "success" });
  };

  const handleReset = () => {
    setScale(FONT_SCALE_DEFAULT);
    applyFontScale(FONT_SCALE_DEFAULT);
    setSnack({ open: true, msg: "Font size reset to default (100%)", severity: "info" });
  };

  const percent = Math.round(scale * 100);

  const sizeLabels = { 0.8: "XS", 0.9: "S", 1.0: "M", 1.1: "L", 1.2: "XL", 1.3: "2XL", 1.4: "3XL" };

  return (
    <Box sx={{ maxWidth: 680, mx: "auto", mt: 3, display: "flex", flexDirection: "column", gap: 2, width: "100%" }}>

      {/* Font Settings Card */}
      <Box sx={{ ...card }}>
        {/* Card header */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
          <Box sx={{
            width: 46, height: 46, borderRadius: "14px",
            background: "linear-gradient(135deg,#F3E8FF,#E9D5FF)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
            color: "#7C3AED", fontWeight: 900,
          }}>
            <span style={{ fontSize: 21, lineHeight: 1 }}>Aa</span>
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontSize: 15.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>
              Font Size
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.2 }}>
              Adjust the global text size across the entire application
            </Typography>
          </Box>
          {/* Current scale badge */}
          <Box sx={{
            background: NEU_BG,
            boxShadow: scale === FONT_SCALE_DEFAULT ? NEU_RAISED_SM : `${NEU_INSET_SM}, 0 0 0 1.5px rgba(124,58,237,0.35)`,
            border: "1px solid rgba(255,255,255,0.75)",
            borderRadius: "999px", px: 1.7, py: 0.55,
            display: "flex", alignItems: "center", gap: 0.7,
          }}>
            <Box sx={{
              width: 7, height: 7, borderRadius: "50%",
              background: scale === FONT_SCALE_DEFAULT ? "#94A3B8" : "#7C3AED",
              boxShadow: scale !== FONT_SCALE_DEFAULT ? "0 0 0 3px rgba(124,58,237,0.18)" : "none",
            }} />
            <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: scale === FONT_SCALE_DEFAULT ? "#475569" : "#6D28D9" }}>
              {percent}%
            </Typography>
          </Box>
        </Box>

        <Box sx={{ height: "1px", background: "linear-gradient(90deg, transparent, #CBD5E1, transparent)", mb: 2.5 }} />

        {/* Preview text (Inset well) */}
        <Box sx={{
          background: NEU_SURFACE,
          boxShadow: NEU_INSET,
          border: "1px solid rgba(255,255,255,0.65)", borderRadius: "16px",
          p: "16px 20px", mb: 2.8,
        }}>
          <Typography sx={{ fontSize: `${percent * 0.11}px`, fontWeight: 700, color: "#0F172A", mb: 0.5 }}>
            Preview — {sizeLabels[scale] || "Custom"} ({percent}%)
          </Typography>
          <Typography sx={{ fontSize: `${percent * 0.09}px`, color: "#475569", lineHeight: 1.6 }}>
            The quick brown fox jumps over the lazy dog. आपका फ़ॉन्ट आकार अभी इस साइज़ का है।
          </Typography>
        </Box>

        {/* Slider row */}
        <Box sx={{ mb: 2.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {/* Minus button */}
            <Box
              onClick={() => scale > FONT_SCALE_MIN && handleChange(scale - FONT_SCALE_STEP)}
              sx={{
                width: 38, height: 38, borderRadius: "12px", flexShrink: 0,
                background: NEU_BG,
                boxShadow: scale <= FONT_SCALE_MIN ? NEU_INSET_SM : NEU_RAISED_SM,
                border: "1px solid rgba(255,255,255,0.8)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: scale <= FONT_SCALE_MIN ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                "&:hover": scale > FONT_SCALE_MIN ? { transform: "translateY(-1px)" } : {},
                "&:active": scale > FONT_SCALE_MIN ? { boxShadow: NEU_INSET } : {},
              }}
            >
              <Typography sx={{ fontSize: 20, fontWeight: 700, color: scale <= FONT_SCALE_MIN ? "#94A3B8" : "#7C3AED", lineHeight: 1 }}>−</Typography>
            </Box>

            {/* Slider */}
            <Box sx={{ flex: 1, position: "relative" }}>
              {/* Track (Inset channel) */}
              <Box sx={{
                height: 9, borderRadius: 999,
                background: "#DFE6F0", boxShadow: NEU_INSET_SM,
                position: "relative", overflow: "hidden",
              }}>
                <Box sx={{
                  position: "absolute", left: 0, top: 0, bottom: 0,
                  width: `${((scale - FONT_SCALE_MIN) / (FONT_SCALE_MAX - FONT_SCALE_MIN)) * 100}%`,
                  background: "linear-gradient(90deg,#7C3AED,#A78BFA)",
                  borderRadius: 999, transition: "width 0.25s cubic-bezier(.4,0,.2,1)",
                  boxShadow: "0 0 8px rgba(124,58,237,0.35)",
                }} />
              </Box>
              {/* Native range for interaction */}
              <input
                type="range"
                min={FONT_SCALE_MIN * 10}
                max={FONT_SCALE_MAX * 10}
                step={1}
                value={Math.round(scale * 10)}
                onChange={(e) => handleChange(parseInt(e.target.value) / 10)}
                style={{
                  position: "absolute", top: "50%", left: 0, right: 0,
                  width: "100%", opacity: 0, height: 24, cursor: "pointer",
                  transform: "translateY(-50%)", margin: 0,
                }}
              />
            </Box>

            {/* Plus button */}
            <Box
              onClick={() => scale < FONT_SCALE_MAX && handleChange(scale + FONT_SCALE_STEP)}
              sx={{
                width: 38, height: 38, borderRadius: "12px", flexShrink: 0,
                background: NEU_BG,
                boxShadow: scale >= FONT_SCALE_MAX ? NEU_INSET_SM : NEU_RAISED_SM,
                border: "1px solid rgba(255,255,255,0.8)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: scale >= FONT_SCALE_MAX ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                "&:hover": scale < FONT_SCALE_MAX ? { transform: "translateY(-1px)" } : {},
                "&:active": scale < FONT_SCALE_MAX ? { boxShadow: NEU_INSET } : {},
              }}
            >
              <Typography sx={{ fontSize: 20, fontWeight: 700, color: scale >= FONT_SCALE_MAX ? "#94A3B8" : "#7C3AED", lineHeight: 1 }}>+</Typography>
            </Box>
          </Box>

          {/* Step indicators */}
          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1.4, px: "46px" }}>
            {steps.map((s) => (
              <Box
                key={s}
                onClick={() => handleChange(s)}
                sx={{
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 0.4,
                  cursor: "pointer",
                  "&:hover .dot": { background: "#7C3AED !important" },
                }}
              >
                <Box className="dot" sx={{
                  width: 7, height: 7, borderRadius: "50%",
                  background: scale === s ? "#7C3AED" : "#B6C2D4",
                  boxShadow: scale === s ? "0 0 0 3px rgba(124,58,237,0.2)" : "none",
                  transition: "all 0.2s",
                }} />
                <Typography sx={{ fontSize: 10, color: scale === s ? "#6D28D9" : "#64748B", fontWeight: scale === s ? 800 : 600, transition: "color 0.2s" }}>
                  {sizeLabels[s]}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Quick preset buttons (Extruded tactile pills / active gradient) */}
        <Box sx={{ display: "flex", gap: 1.1, flexWrap: "wrap", mb: scale !== FONT_SCALE_DEFAULT ? 2.2 : 0 }}>
          {steps.map((s) => {
            const active = scale === s;
            return (
              <Box
                key={s}
                onClick={() => handleChange(s)}
                sx={{
                  px: 1.7, py: 0.85, borderRadius: "11px", cursor: "pointer",
                  background: active ? "linear-gradient(135deg,#7C3AED,#6D28D9)" : NEU_BG,
                  boxShadow: active ? "0 6px 14px rgba(124,58,237,0.28)" : NEU_RAISED_SM,
                  border: active ? "1px solid rgba(124,58,237,0.9)" : "1px solid rgba(255,255,255,0.8)",
                  transition: "all 0.2s",
                  "&:hover": { transform: active ? "none" : "translateY(-1px)" },
                  "&:active": !active ? { boxShadow: NEU_INSET_SM } : {},
                }}
              >
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: active ? "#FFFFFF" : "#475569" }}>
                  {Math.round(s * 100)}%
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* Reset row */}
        {scale !== FONT_SCALE_DEFAULT && (
          <Box sx={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "#F5EFE6", boxShadow: NEU_INSET_SM,
            border: "1px solid rgba(253,230,138,0.85)", borderRadius: "14px",
            p: "10px 14px",
          }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <span style={{ fontSize: 14 }}>⚠️</span>
              <Typography sx={{ fontSize: 12, color: "#92400E", fontWeight: 700 }}>
                Font size is modified from default (100%)
              </Typography>
            </Box>
            <Box
              onClick={handleReset}
              sx={{
                px: 1.6, py: 0.6, borderRadius: "10px", cursor: "pointer",
                background: NEU_BG, boxShadow: NEU_RAISED_SM,
                border: "1px solid rgba(255,255,255,0.8)",
                transition: "all 0.2s",
                "&:active": { boxShadow: NEU_INSET_SM },
              }}
            >
              <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#B45309" }}>Reset to Default</Typography>
            </Box>
          </Box>
        )}
      </Box>

      {/* Info card (Soft raised Neumorphic callout) */}
      <Box sx={{
        background: NEU_BG,
        boxShadow: NEU_RAISED_SM,
        border: "1px solid rgba(255,255,255,0.78)", borderRadius: "16px",
        p: "14px 18px", display: "flex", alignItems: "center", gap: 1.5,
      }}>
        <Box sx={{
          width: 34, height: 34, borderRadius: "11px",
          background: "linear-gradient(135deg,#F3E8FF,#E9D5FF)",
          boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.85)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 15, flexShrink: 0,
        }}>ℹ️</Box>
        <Typography sx={{ fontSize: 12, color: "#5B21B6", lineHeight: 1.6 }}>
          Font size changes apply <strong>instantly</strong> across the entire application and are saved automatically. Your preference is remembered even after you log out.
        </Typography>
      </Box>

      <Snackbar open={snack.open} autoHideDuration={2500} onClose={() => setSnack((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} variant="filled" onClose={() => setSnack((p) => ({ ...p, open: false }))} sx={{ borderRadius: "12px", fontWeight: 700 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SetupMode Tab  (Admin only)
// ─────────────────────────────────────────────────────────────────────────────
function SetupModeTab() {
  const [setupMode, setSetupMode] = useState(
    () => localStorage.getItem("setupMode") === "true"
  );

  const toggle = () => {
    setSetupMode((prev) => {
      const next = !prev;
      localStorage.setItem("setupMode", String(next));
      window.dispatchEvent(new CustomEvent("setupModeChanged", { detail: next }));
      return next;
    });
  };

  const bullets = [
    { icon: "🗂️", text: "Add, remove or reorder fields on any form" },
    { icon: "🔒", text: "Mark fields as required, hidden, or read-only" },
    { icon: "🌐", text: "Changes saved per organisation and applied globally" },
    { icon: "👤", text: "Only Admins can access Setup Mode" },
  ];

  return (
    <Box sx={{ maxWidth: 680, mx: "auto", mt: 3, display: "flex", flexDirection: "column", gap: 2, width: "100%" }}>

      {/* Main card */}
      <Box sx={{
        ...card,
        border: setupMode ? "1px solid rgba(251,146,60,0.6)" : card.border,
        boxShadow: setupMode
          ? `${NEU_RAISED}, 0 0 0 1.5px rgba(234,88,12,0.18)`
          : card.boxShadow,
        transition: "all 0.35s cubic-bezier(.4,0,.2,1)",
      }}>

        {/* Header row */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
          <Box sx={{
            width: 46, height: 46, borderRadius: "14px",
            background: setupMode
              ? "linear-gradient(135deg,#FFEDD5,#FED7AA)"
              : "linear-gradient(135deg,#E0E7FF,#DBEAFE)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid rgba(255,255,255,0.85)",
            transition: "all 0.35s", flexShrink: 0,
          }}>
            <BuildIcon sx={{ fontSize: 22, color: setupMode ? "#EA580C" : "#2563EB", transition: "color 0.3s" }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontSize: 15.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>
              Setup Mode
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.2 }}>
              Customise form layouts and field extensions
            </Typography>
          </Box>
          {/* Status pill */}
          <Box sx={{
            display: "flex", alignItems: "center", gap: 0.7,
            background: NEU_BG,
            boxShadow: setupMode ? `${NEU_INSET_SM}, 0 0 0 1px rgba(234,88,12,0.35)` : NEU_RAISED_SM,
            border: "1px solid rgba(255,255,255,0.75)",
            borderRadius: "999px", px: 1.5, py: 0.55,
            transition: "all 0.3s",
          }}>
            <Box sx={{
              width: 7, height: 7, borderRadius: "50%",
              background: setupMode ? "#EA580C" : "#94A3B8",
              boxShadow: setupMode ? "0 0 0 3px rgba(234,88,12,0.18)" : "none",
              transition: "all 0.3s",
            }} />
            <Typography sx={{ fontSize: 11, fontWeight: 800, color: setupMode ? "#EA580C" : "#475569" }}>
              {setupMode ? "Active" : "Off"}
            </Typography>
          </Box>
        </Box>

        {/* Divider */}
        <Box sx={{ height: "1px", background: "linear-gradient(90deg, transparent, #CBD5E1, transparent)", mb: 2.2 }} />

        {/* Toggle row (Tactile raised / pressed-in surface) */}
        <Box
          sx={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: setupMode ? "#EFE8DF" : NEU_SURFACE,
            boxShadow: setupMode ? `${NEU_INSET}, 0 0 0 1.5px rgba(234,88,12,0.35)` : NEU_INSET,
            border: "1px solid rgba(255,255,255,0.72)",
            borderRadius: "16px", p: "14px 18px",
            cursor: "pointer", transition: "all 0.3s",
          }}
          onClick={toggle}
        >
          <Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: setupMode ? "#C2410C" : "#0F172A", transition: "color 0.3s" }}>
              {setupMode ? "Setup Mode is Active" : "Setup Mode is Inactive"}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: "#64748B", mt: 0.3 }}>
              {setupMode
                ? "Form customisation is currently enabled across all modules"
                : "Enable to begin customising form fields across all modules"}
            </Typography>
          </Box>
          <Switch
            checked={setupMode}
            onChange={toggle}
            onClick={(e) => e.stopPropagation()}
            sx={{
              ml: 2, flexShrink: 0,
              "& .MuiSwitch-switchBase.Mui-checked": { color: "#EA580C" },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#EA580C" },
            }}
          />
        </Box>

        {/* Feature bullets */}
        <Box sx={{ mt: 2.2, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.2 }}>
          {bullets.map((b, i) => (
            <Box key={i} sx={{
              display: "flex", alignItems: "flex-start", gap: 1.1,
              background: NEU_BG, boxShadow: NEU_RAISED_SM,
              border: "1px solid rgba(255,255,255,0.78)",
              borderRadius: "13px", p: "10px 13px",
            }}>
              <Box sx={{ fontSize: 14, flexShrink: 0, mt: "1px" }}>{b.icon}</Box>
              <Typography sx={{ fontSize: 11.5, color: "#475569", lineHeight: 1.5, fontWeight: 500 }}>{b.text}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Active banner */}
      {setupMode && (
        <Box sx={{
          background: "#F5ECE2",
          boxShadow: NEU_RAISED_SM,
          border: "1px solid rgba(251,146,60,0.55)", borderRadius: "16px",
          p: "13px 18px", display: "flex", alignItems: "center", gap: 1.5,
        }}>
          <Box sx={{ fontSize: 17, flexShrink: 0 }}>⚙️</Box>
          <Typography sx={{ fontSize: 12.5, color: "#9A3412", fontWeight: 700 }}>
            Setup Mode is ON — navigate to any module to customise its forms.
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AI Config Tab  (Enhanced Multi-Provider + Dynamic Model Detection + Active Provider)
// ─────────────────────────────────────────────────────────────────────────────
const isInvalidGroqChatModel = (m) => {
  if (!m || m === "auto") return true;
  const lower = m.toLowerCase();
  return lower.includes("whisper") || lower.includes("orpheus") || lower.includes("canopylabs") ||
         lower.includes("audio") || lower.includes("tts") || lower.includes("transcription") ||
         lower.includes("guard") || lower.includes("safeguard") || lower.includes("vision") ||
         lower.includes("embed") || lower.includes("qwen-2.5-32b");
};

function AiConfigTab() {
  const [preferredProvider, setPreferredProvider] = useState("GROQ");

  // Google Gemini state
  const [googleApiKey, setGoogleApiKey] = useState("");
  const [geminiModel, setGeminiModel] = useState("gemini-1.5-flash");
  const [customGemini, setCustomGemini] = useState("");
  const [geminiModels, setGeminiModels] = useState([
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-2.5-flash",
    "gemini-pro"
  ]);

  // OpenAI state
  const [openaiKey, setOpenaiKey] = useState("");
  const [openaiModel, setOpenaiModel] = useState("gpt-4o-mini");
  const [customOpenai, setCustomOpenai] = useState("");
  const [openaiModels, setOpenaiModels] = useState([
    "gpt-4o-mini",
    "gpt-4o",
    "gpt-4.1-mini",
    "gpt-4.1",
    "o3-mini",
    "gpt-4-turbo",
    "gpt-3.5-turbo"
  ]);

  // Groq state
  const [groqKey, setGroqKey] = useState("");
  const [groqModel, setGroqModel] = useState("qwen/qwen3.8-27b");
  const [customGroq, setCustomGroq] = useState("");
  const [groqModels, setGroqModels] = useState([
    "qwen/qwen3.8-27b",
    "allam-2-7b",
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant"
  ]);

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showGoogle, setShowGoogle] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);
  const [showGroq, setShowGroq] = useState(false);

  // Testing & diagnostic state per provider
  const [testing, setTesting] = useState({ openai: false, gemini: false, groq: false });
  const [testResult, setTestResult] = useState({ openai: null, gemini: null, groq: null });

  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  const maskDisplay = (masked, show) => {
    if (!masked) return "";
    if (show) return masked;
    const tail = masked.slice(-7);
    const dots = "•".repeat(Math.max(0, masked.length - 7));
    return dots + tail;
  };

  const [googleDirty, setGoogleDirty] = useState(false);
  const [openaiDirty, setOpenaiDirty] = useState(false);
  const [groqDirty, setGroqDirty] = useState(false);

  const [googleMasked, setGoogleMasked] = useState(null);
  const [openaiMasked, setOpenaiMasked] = useState(null);
  const [groqMasked, setGroqMasked] = useState(null);

  useEffect(() => {
    API.get("/api/user-ai-config")
      .then((r) => {
        if (r.data?.aiPreferredProvider) {
          setPreferredProvider(r.data.aiPreferredProvider);
        } else if (r.data?.aiGroqKey) {
          setPreferredProvider("GROQ");
        }
        if (r.data?.aiGeminiModel) setGeminiModel(r.data.aiGeminiModel);
        if (r.data?.aiOpenaiModel) setOpenaiModel(r.data.aiOpenaiModel);
        if (r.data?.aiGroqModel) {
          const gm = r.data.aiGroqModel;
          setGroqModel(isInvalidGroqChatModel(gm) ? "qwen/qwen3.8-27b" : gm);
        } else {
          setGroqModel("qwen/qwen3.8-27b");
        }

        setGoogleMasked(r.data?.aiGoogleApiKeyMasked || null);
        setOpenaiMasked(r.data?.aiOpenaiKeyMasked || null);
        setGroqMasked(r.data?.aiGroqKeyMasked || null);

        // Fetch dynamic models in background if keys exist
        if (r.data?.aiOpenaiKey) {
          API.get("/api/claude/models?provider=openai").then(res => {
            if (res.data?.models?.length) setOpenaiModels(res.data.models);
          }).catch(() => {});
        }
        if (r.data?.aiGoogleApiKey) {
          API.get("/api/claude/models?provider=gemini").then(res => {
            if (res.data?.models?.length) setGeminiModels(res.data.models);
          }).catch(() => {});
        }
        if (r.data?.aiGroqKey) {
          API.get("/api/claude/models?provider=groq").then(res => {
            if (res.data?.models?.length) {
              const clean = res.data.models.filter(m => !isInvalidGroqChatModel(m));
              setGroqModels(clean.length > 0 ? clean : ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"]);
            }
          }).catch(() => {});
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleTestAndDetect = async (provider) => {
    setTesting((prev) => ({ ...prev, [provider]: true }));
    setTestResult((prev) => ({ ...prev, [provider]: null }));

    try {
      const apiKey = provider === "openai" ? (openaiDirty ? openaiKey : "")
                   : provider === "gemini" ? (googleDirty ? googleApiKey : "")
                   : (groqDirty ? groqKey : "");

      const rawModel = provider === "openai" ? (openaiModel === "CUSTOM" ? customOpenai : openaiModel)
                  : provider === "gemini" ? (geminiModel === "CUSTOM" ? customGemini : geminiModel)
                  : (groqModel === "CUSTOM" ? customGroq : groqModel);

      const model = (provider === "groq" && (!rawModel || isInvalidGroqChatModel(rawModel)))
                  ? "qwen/qwen3.8-27b"
                  : rawModel;

      const res = await API.post("/api/claude/test-connection", {
        provider,
        apiKey,
        model
      });

      setTestResult((prev) => ({ ...prev, [provider]: res.data }));

      if (res.data?.success && res.data?.detectedModels?.length > 0) {
        if (provider === "openai") setOpenaiModels(res.data.detectedModels);
        if (provider === "gemini") setGeminiModels(res.data.detectedModels);
        if (provider === "groq") {
          const filtered = res.data.detectedModels.filter((m) => !isInvalidGroqChatModel(m));
          setGroqModels(filtered.length > 0 ? filtered : ["qwen/qwen3.8-27b", "allam-2-7b"]);
          if (isInvalidGroqChatModel(groqModel)) {
            setGroqModel("qwen/qwen3.8-27b");
          }
        }

        setSnack({
          open: true,
          msg: `✓ ${provider.toUpperCase()} connection verified (${res.data.latencyMs || 0}ms) & models refreshed!`,
          severity: "success"
        });
      } else if (!res.data?.success) {
        setSnack({
          open: true,
          msg: `⚠️ ${provider.toUpperCase()} test failed: ${res.data?.error || "Unknown issue"}`,
          severity: "warning"
        });
      }
    } catch (err) {
      setTestResult((prev) => ({
        ...prev,
        [provider]: {
          success: false,
          error: err.response?.data?.error || err.message || "Failed to reach AI testing service",
          advice: "Check internet connection and verify API credentials."
        }
      }));
      setSnack({ open: true, msg: "Test failed. Please check details below.", severity: "error" });
    } finally {
      setTesting((prev) => ({ ...prev, [provider]: false }));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const effectiveOpenaiModel = openaiModel === "CUSTOM" ? (customOpenai.trim() || "gpt-4o-mini") : openaiModel;
      const effectiveGeminiModel = geminiModel === "CUSTOM" ? (customGemini.trim() || "gemini-1.5-flash") : geminiModel;
      const effectiveGroqModel = groqModel === "CUSTOM"
        ? (customGroq.trim() || "qwen/qwen3.8-27b")
        : (isInvalidGroqChatModel(groqModel) ? "qwen/qwen3.8-27b" : groqModel);

      const payload = {
        aiPreferredProvider: preferredProvider,
        aiOpenaiModel: effectiveOpenaiModel,
        aiGeminiModel: effectiveGeminiModel,
        aiGroqModel: effectiveGroqModel,
      };

      if (googleDirty) payload.aiGoogleApiKey = googleApiKey.trim();
      if (openaiDirty) payload.aiOpenaiKey    = openaiKey.trim();
      if (groqDirty)   payload.aiGroqKey      = groqKey.trim();

      const res = await API.put("/api/user-ai-config", payload);
      setSnack({ open: true, msg: "AI configuration saved successfully!", severity: "success" });

      setGoogleDirty(false); setOpenaiDirty(false); setGroqDirty(false);
      setGoogleApiKey(""); setOpenaiKey(""); setGroqKey("");

      if (res?.data?.aiGoogleApiKeyMasked !== undefined) setGoogleMasked(res.data.aiGoogleApiKeyMasked);
      if (res?.data?.aiOpenaiKeyMasked    !== undefined) setOpenaiMasked(res.data.aiOpenaiKeyMasked);
      if (res?.data?.aiGroqKeyMasked      !== undefined) setGroqMasked(res.data.aiGroqKeyMasked);

      // Re-fetch fresh masked values
      API.get("/api/user-ai-config").then((r) => {
        setGoogleMasked(r.data?.aiGoogleApiKeyMasked || null);
        setOpenaiMasked(r.data?.aiOpenaiKeyMasked    || null);
        setGroqMasked(r.data?.aiGroqKeyMasked        || null);
      }).catch(() => {});
    } catch {
      setSnack({ open: true, msg: "Failed to save. Please try again.", severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pt: 10, gap: 2 }}>
      <CircularProgress size={28} sx={{ color: "#2563EB" }} />
      <Typography sx={{ fontSize: 12.5, color: "#94A3B8" }}>Loading AI configuration…</Typography>
    </Box>
  );

  const inputStyle = neuKeyInputBase;
  const selectStyle = {
    ...neuInputBase,
    padding: "9px 14px",
    cursor: "pointer",
    fontWeight: 600,
    flex: 1,
    minWidth: 200,
  };
  const customInputStyle = {
    ...neuInputBase,
    padding: "9px 13px",
    fontSize: 12,
    fontFamily: "'SF Mono', 'Fira Code', monospace",
  };
  const detectBtnSx = {
    textTransform: "none",
    fontSize: 11.5,
    fontWeight: 800,
    borderRadius: "11px",
    px: 1.8,
    py: 0.9,
    border: "1px solid rgba(255,255,255,0.82)",
    background: NEU_BG,
    color: "#334155",
    boxShadow: NEU_RAISED_SM,
    "&:hover": { background: NEU_BG, color: "#2563EB", boxShadow: NEU_RAISED_SM, transform: "translateY(-1px)" },
    "&:active": { boxShadow: NEU_INSET_SM },
    "&.Mui-disabled": { background: NEU_SURFACE, color: "#94A3B8", boxShadow: NEU_INSET_SM },
  };

  const handleCleanKeyChange = (val, setDirty, setKey) => {
    setDirty(true);
    const cleaned = val.replace(/[•]/g, "");
    setKey(cleaned);
  };

  return (
    <Box sx={{ maxWidth: 720, mx: "auto", mt: 2, display: "flex", flexDirection: "column", gap: 2.2, width: "100%", pb: 12 }}>

      {/* Main Banner (Soft-UI Neumorphic Hero) */}
      <Box sx={{
        ...card,
        p: "18px 22px",
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
          <Box sx={{
            width: 42, height: 42, borderRadius: "13px",
            background: "linear-gradient(135deg,#E0E7FF,#DBEAFE)",
            boxShadow: NEU_RAISED_SM,
            border: "1px solid rgba(255,255,255,0.85)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 21, flexShrink: 0,
          }}>🤖</Box>
          <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>
            BizCore AI Configuration
          </Typography>
          <Box sx={{
            ml: "auto",
            px: 1.4, py: 0.45, borderRadius: "999px",
            background: NEU_BG, boxShadow: NEU_INSET_SM,
            border: "1px solid rgba(255,255,255,0.75)",
            fontSize: 10.5, fontWeight: 800, letterSpacing: "0.05em", color: "#2563EB",
          }}>
            MULTI-PROVIDER
          </Box>
        </Box>
        <Typography sx={{ fontSize: 12.2, color: "#475569", lineHeight: 1.6 }}>
          Configure personal API keys for OpenAI, Google Gemini, and Groq. Includes live model auto-detection and smart automatic failover if any provider hits a rate limit or billing pause.
        </Typography>
      </Box>

      {/* Primary / Active AI Provider Selector */}
      <Box sx={{ ...card }}>
        <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A", mb: 0.4, letterSpacing: "-0.1px" }}>
          Active / Preferred AI Provider
        </Typography>
        <Typography sx={{ fontSize: 12, color: "#64748B", mb: 2 }}>
          Select which AI engine BizCore AI and Sales Summarizers will call first. If it encounters an issue, BizCore AI will automatically fail over to your other active keys.
        </Typography>

        <Box sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(4, 1fr)" },
          gap: 1.5,
        }}>
          {[
            { id: "GROQ", label: "Groq AI (Free)", icon: "🚀", tag: "Recommended • Free", desc: "Llama 3.3 • 100% Free & Fast" },
            { id: "OPENAI", label: "OpenAI", icon: "⚡", tag: "Requires $5 Credit", desc: "GPT-4o & GPT-4o-mini" },
            { id: "GEMINI", label: "Google Gemini", icon: "✨", tag: "Multimodal", desc: "Gemini 2.0 / 1.5" },
            { id: "AUTO", label: "Smart Auto", icon: "🔮", tag: "Auto-Failover", desc: "Best active key" },
          ].map((item) => {
            const isSelected = preferredProvider === item.id;
            return (
              <Box
                key={item.id}
                onClick={() => setPreferredProvider(item.id)}
                sx={{
                  cursor: "pointer",
                  p: "14px 12px",
                  borderRadius: "16px",
                  border: isSelected ? "1.5px solid #3B82F6" : "1px solid rgba(255,255,255,0.78)",
                  background: isSelected ? NEU_SURFACE : NEU_BG,
                  boxShadow: isSelected
                    ? `${NEU_INSET}, 0 0 0 1px rgba(59,130,246,0.22)`
                    : NEU_RAISED_SM,
                  transition: "all 0.18s ease",
                  "&:hover": { transform: isSelected ? "none" : "translateY(-1px)" },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.8 }}>
                  <Typography sx={{ fontSize: 18 }}>{item.icon}</Typography>
                  <Box sx={{
                    fontSize: 9.5, fontWeight: 700,
                    px: 0.9, py: 0.25, borderRadius: "999px",
                    background: isSelected ? "#2563EB" : NEU_SURFACE,
                    boxShadow: isSelected ? "none" : NEU_INSET_SM,
                    color: isSelected ? "#FFFFFF" : "#475569",
                  }}>
                    {item.tag}
                  </Box>
                </Box>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: isSelected ? "#1D4ED8" : "#0F172A" }}>
                  {item.label}
                </Typography>
                <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.3 }}>
                  {item.desc}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* OpenAI Card */}
      <Box sx={{
        ...card,
        border: preferredProvider === "OPENAI" ? "1.5px solid #3B82F6" : card.border,
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#DCFCE7,#BBF7D0)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>⚡</Box>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>OpenAI API Key</Typography>
              {preferredProvider === "OPENAI" && (
                <Box sx={{ fontSize: 10, fontWeight: 800, color: "#2563EB", background: NEU_SURFACE, boxShadow: NEU_INSET_SM, borderRadius: "999px", px: 1, py: 0.2 }}>
                  PRIMARY
                </Box>
              )}
            </Box>
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
              Commercial OpenAI models (GPT-4o, GPT-4o-mini). Requires prepaid balance at platform.openai.com
            </Typography>
          </Box>

          {openaiMasked && !openaiDirty && (
            <NeuSavedActions
              onChange={() => { setOpenaiDirty(true); setOpenaiKey(""); }}
              onClear={() => { setOpenaiDirty(true); setOpenaiKey(""); setOpenaiMasked(null); }}
            />
          )}
        </Box>

        <Box sx={{ position: "relative", mb: 1.5 }}>
          <input
            type="text"
            placeholder={!openaiMasked || openaiDirty ? "Enter your OpenAI key (sk-proj-...)" : ""}
            value={
              openaiDirty
                ? (showOpenai ? openaiKey : "•".repeat(openaiKey.length))
                : maskDisplay(openaiMasked, showOpenai)
            }
            onChange={(e) => handleCleanKeyChange(e.target.value, setOpenaiDirty, setOpenaiKey)}
            style={neuKeyStyle(openaiMasked && !openaiDirty, inputStyle)}
            onFocus={handleNeuFocus("#3B82F6", "59,130,246")}
            onBlur={handleNeuBlur(openaiMasked && !openaiDirty)}
          />
          <button onClick={() => setShowOpenai((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            {showOpenai ? "Hide" : "Show"}
          </button>
        </Box>

        {/* Model Selection & Auto-Detect Controls */}
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, mb: 1.5 }}>
          <Typography sx={{ fontSize: 12, color: "#475569", fontWeight: 700, flexShrink: 0 }}>Model</Typography>
          <select
            value={openaiModel}
            onChange={(e) => setOpenaiModel(e.target.value)}
            style={selectStyle}
          >
            {openaiModels.map((m) => (
              <option key={m} value={m}>
                {m === "gpt-4o-mini" ? "gpt-4o-mini (Recommended - Balanced & Fast)" : m === "gpt-4o" ? "gpt-4o (High Intelligence)" : m}
              </option>
            ))}
            <option value="CUSTOM">➕ Custom Model Name...</option>
          </select>

          <Button
            size="small"
            onClick={() => handleTestAndDetect("openai")}
            disabled={testing.openai || (!openaiMasked && !openaiDirty)}
            sx={detectBtnSx}
          >
            {testing.openai ? <CircularProgress size={14} sx={{ mr: 1 }} /> : "⚡ "}
            Detect Models & Test
          </Button>
        </Box>

        {openaiModel === "CUSTOM" && (
          <Box sx={{ mb: 1.5 }}>
            <input
              type="text"
              placeholder="e.g. gpt-4o-mini, gpt-4-turbo, o3-mini"
              value={customOpenai}
              onChange={(e) => setCustomOpenai(e.target.value)}
              style={customInputStyle}
            />
          </Box>
        )}

        {/* Test Result Banner */}
        {testResult.openai && (
          <Box sx={{
            p: 1.5, borderRadius: "12px", mb: 1.5,
            background: testResult.openai.success ? "#E6F4EC" : "#F9EAEB",
            boxShadow: NEU_INSET_SM,
            border: `1px solid ${testResult.openai.success ? "#86EFAC" : "#FCA5A5"}`,
          }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: testResult.openai.success ? "#15803D" : "#B91C1C" }}>
              {testResult.openai.message || testResult.openai.error}
            </Typography>
            {testResult.openai.advice && (
              <Typography sx={{ fontSize: 11, color: "#475569", mt: 0.3 }}>
                💡 {testResult.openai.advice}
              </Typography>
            )}
          </Box>
        )}

        <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
          Get your key at{" "}
          <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "none", fontWeight: 700 }}>OpenAI Platform ↗</a>
        </Typography>
      </Box>

      {/* Google Gemini Card */}
      <Box sx={{
        ...card,
        border: preferredProvider === "GEMINI" ? "1.5px solid #3B82F6" : card.border,
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#FEF9C3,#FEF08A)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>✨</Box>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>Google Gemini API Key</Typography>
              {preferredProvider === "GEMINI" && (
                <Box sx={{ fontSize: 10, fontWeight: 800, color: "#2563EB", background: NEU_SURFACE, boxShadow: NEU_INSET_SM, borderRadius: "999px", px: 1, py: 0.2 }}>
                  PRIMARY
                </Box>
              )}
            </Box>
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>Google AI Studio API key (Requires billing account on modern projects)</Typography>
          </Box>

          {googleMasked && !googleDirty && (
            <NeuSavedActions
              onChange={() => { setGoogleDirty(true); setGoogleApiKey(""); }}
              onClear={() => { setGoogleDirty(true); setGoogleApiKey(""); setGoogleMasked(null); }}
            />
          )}
        </Box>

        <Box sx={{ position: "relative", mb: 1.5 }}>
          <input
            type="text"
            placeholder={!googleMasked || googleDirty ? "Enter your Google API key (AIza…)" : ""}
            value={
              googleDirty
                ? (showGoogle ? googleApiKey : "•".repeat(googleApiKey.length))
                : maskDisplay(googleMasked, showGoogle)
            }
            onChange={(e) => handleCleanKeyChange(e.target.value, setGoogleDirty, setGoogleApiKey)}
            style={neuKeyStyle(googleMasked && !googleDirty, inputStyle)}
            onFocus={handleNeuFocus("#3B82F6", "59,130,246")}
            onBlur={handleNeuBlur(googleMasked && !googleDirty)}
          />
          <button onClick={() => setShowGoogle((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            {showGoogle ? "Hide" : "Show"}
          </button>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, mb: 1.5 }}>
          <Typography sx={{ fontSize: 12, color: "#475569", fontWeight: 700, flexShrink: 0 }}>Model</Typography>
          <select
            value={geminiModel}
            onChange={(e) => setGeminiModel(e.target.value)}
            style={selectStyle}
          >
            {geminiModels.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
            <option value="CUSTOM">➕ Custom Model Name...</option>
          </select>

          <Button
            size="small"
            onClick={() => handleTestAndDetect("gemini")}
            disabled={testing.gemini || (!googleMasked && !googleDirty)}
            sx={detectBtnSx}
          >
            {testing.gemini ? <CircularProgress size={14} sx={{ mr: 1 }} /> : "⚡ "}
            Detect Models & Test
          </Button>
        </Box>

        {geminiModel === "CUSTOM" && (
          <Box sx={{ mb: 1.5 }}>
            <input
              type="text"
              placeholder="e.g. gemini-2.0-flash, gemini-1.5-flash"
              value={customGemini}
              onChange={(e) => setCustomGemini(e.target.value)}
              style={customInputStyle}
            />
          </Box>
        )}

        {testResult.gemini && (
          <Box sx={{
            p: 1.5, borderRadius: "12px", mb: 1.5,
            background: testResult.gemini.success ? "#E6F4EC" : "#F9EAEB",
            boxShadow: NEU_INSET_SM,
            border: `1px solid ${testResult.gemini.success ? "#86EFAC" : "#FCA5A5"}`,
          }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: testResult.gemini.success ? "#15803D" : "#B91C1C" }}>
              {testResult.gemini.message || testResult.gemini.error}
            </Typography>
            {testResult.gemini.advice && (
              <Typography sx={{ fontSize: 11, color: "#475569", mt: 0.3 }}>
                💡 {testResult.gemini.advice}
              </Typography>
            )}
          </Box>
        )}

        <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
          Get your key at{" "}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "none", fontWeight: 700 }}>Google AI Studio ↗</a>
        </Typography>
      </Box>

      {/* Groq AI Card */}
      <Box sx={{
        ...card,
        border: preferredProvider === "GROQ" ? "1.5px solid #3B82F6" : card.border,
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#FFF1F2,#FFE4E6)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>🚀</Box>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>Groq AI API Key</Typography>
              {preferredProvider === "GROQ" && (
                <Box sx={{ fontSize: 10, fontWeight: 800, color: "#2563EB", background: NEU_SURFACE, boxShadow: NEU_INSET_SM, borderRadius: "999px", px: 1, py: 0.2 }}>
                  PRIMARY
                </Box>
              )}
            </Box>
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>Ultra-fast open-weight LLMs (Llama 3.3, Qwen 2.5)</Typography>
          </Box>

          {groqMasked && !groqDirty && (
            <NeuSavedActions
              onChange={() => { setGroqDirty(true); setGroqKey(""); }}
              onClear={() => { setGroqDirty(true); setGroqKey(""); setGroqMasked(null); }}
            />
          )}
        </Box>

        <Box sx={{ position: "relative", mb: 1.5 }}>
          <input
            type="text"
            placeholder={!groqMasked || groqDirty ? "Enter your Groq API key (gsk_…)" : ""}
            value={
              groqDirty
                ? (showGroq ? groqKey : "•".repeat(groqKey.length))
                : maskDisplay(groqMasked, showGroq)
            }
            onChange={(e) => handleCleanKeyChange(e.target.value, setGroqDirty, setGroqKey)}
            style={neuKeyStyle(groqMasked && !groqDirty, inputStyle)}
            onFocus={handleNeuFocus("#EC4899", "236,72,153")}
            onBlur={handleNeuBlur(groqMasked && !groqDirty)}
          />
          <button onClick={() => setShowGroq((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            {showGroq ? "Hide" : "Show"}
          </button>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, mb: 1.5 }}>
          <Typography sx={{ fontSize: 12, color: "#475569", fontWeight: 700, flexShrink: 0 }}>Model</Typography>
          <select
            value={groqModel}
            onChange={(e) => setGroqModel(e.target.value)}
            style={selectStyle}
          >
            {groqModels.filter((m) => !isInvalidGroqChatModel(m)).map((m) => (
              <option key={m} value={m}>
                {m === "qwen/qwen3.8-27b"
                  ? "qwen/qwen3.8-27b (Recommended - Verified Active)"
                  : m === "allam-2-7b"
                  ? "allam-2-7b (Fast Chat)"
                  : m === "openai/gpt-oss-120b"
                  ? "openai/gpt-oss-120b (Large Model)"
                  : m === "openai/gpt-oss-20b"
                  ? "openai/gpt-oss-20b"
                  : m === "llama-3.3-70b-versatile"
                  ? "llama-3.3-70b-versatile"
                  : m === "llama-3.1-8b-instant"
                  ? "llama-3.1-8b-instant"
                  : m}
              </option>
            ))}
            <option value="CUSTOM">➕ Custom Model Name...</option>
          </select>

          <Button
            size="small"
            onClick={() => handleTestAndDetect("groq")}
            disabled={testing.groq || (!groqMasked && !groqDirty)}
            sx={detectBtnSx}
          >
            {testing.groq ? <CircularProgress size={14} sx={{ mr: 1 }} /> : "⚡ "}
            Detect Models & Test
          </Button>
        </Box>

        {groqModel === "CUSTOM" && (
          <Box sx={{ mb: 1.5 }}>
            <input
              type="text"
              placeholder="e.g. llama-3.3-70b-versatile, qwen-2.5-32b"
              value={customGroq}
              onChange={(e) => setCustomGroq(e.target.value)}
              style={customInputStyle}
            />
          </Box>
        )}

        {testResult.groq && (
          <Box sx={{
            p: 1.5, borderRadius: "12px", mb: 1.5,
            background: testResult.groq.success ? "#E6F4EC" : "#F9EAEB",
            boxShadow: NEU_INSET_SM,
            border: `1px solid ${testResult.groq.success ? "#86EFAC" : "#FCA5A5"}`,
          }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: testResult.groq.success ? "#15803D" : "#B91C1C" }}>
              {testResult.groq.message || testResult.groq.error}
            </Typography>
            {testResult.groq.advice && (
              <Typography sx={{ fontSize: 11, color: "#475569", mt: 0.3 }}>
                💡 {testResult.groq.advice}
              </Typography>
            )}
          </Box>
        )}

        <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
          Get your key at{" "}
          <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" style={{ color: "#DB2777", textDecoration: "none", fontWeight: 700 }}>Groq Console ↗</a>
        </Typography>
      </Box>

      {/* Sticky Save Footer (Neumorphic) */}
      <NeuStickyFooter
        icon="💾"
        title="Save Configuration"
        subtitle={<>Active Provider: <b>{preferredProvider}</b> | Auto-Failover Enabled</>}
        buttonLabel="Save Configuration"
        saving={saving}
        onSave={handleSave}
        accentGradient="linear-gradient(135deg,#4F46E5,#2563EB)"
        accentShadow="0 6px 16px rgba(37,99,235,0.28)"
      />

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} variant="filled" onClose={() => setSnack((p) => ({ ...p, open: false }))} sx={{ borderRadius: "10px", fontWeight: 700 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Email Configuration Tab  (User-specific SMTP / IMAP)
// ─────────────────────────────────────────────────────────────────────────────
const EMAIL_PRESETS = [
  { id: "gmail", name: "Gmail / Google Workspace", icon: "🔴", host: "smtp.gmail.com", port: "587", encryption: "TLS", imapHost: "imap.gmail.com", imapPort: "993", tip: "Use your full Gmail address and a 16-character Google App Password (generated in Google Account > Security > 2-Step Verification > App Passwords)." },
  { id: "outlook", name: "Microsoft 365 / Outlook", icon: "🔵", host: "smtp.office365.com", port: "587", encryption: "STARTTLS", imapHost: "outlook.office365.com", imapPort: "993", tip: "Use your Microsoft 365 / Outlook email address and account/app password." },
  { id: "yahoo", name: "Yahoo Mail", icon: "🟣", host: "smtp.mail.yahoo.com", port: "465", encryption: "SSL", imapHost: "imap.mail.yahoo.com", imapPort: "993", tip: "Generate an App Password from Yahoo Account Security settings." },
  { id: "sendgrid", name: "SendGrid", icon: "🟠", host: "smtp.sendgrid.net", port: "587", encryption: "TLS", tip: "Username is 'apikey' and Password is your SendGrid API key." },
  { id: "brevo", name: "Brevo (Sendinblue)", icon: "🔷", host: "smtp-relay.brevo.com", port: "587", encryption: "TLS", tip: "Use your Brevo SMTP login email and SMTP master password." },
  { id: "resend", name: "Resend", icon: "⚡", host: "smtp.resend.com", port: "465", encryption: "SSL", tip: "Username is 'resend' and Password is your Resend API key (re_...)." },
  { id: "custom", name: "Custom SMTP", icon: "⚙️", host: "", port: "587", encryption: "TLS", tip: "Enter custom host, port, and authentication credentials provided by your email server host." },
];

function EmailConfigTab() {
  const [mailProvider,       setMailProvider]       = useState("gmail");
  const [mailSenderName,     setMailSenderName]     = useState("");
  const [mailSenderEmail,    setMailSenderEmail]    = useState("");
  const [mailReplyTo,        setMailReplyTo]        = useState("");
  const [mailSmtpHost,       setMailSmtpHost]       = useState("smtp.gmail.com");
  const [mailSmtpPort,       setMailSmtpPort]       = useState("587");
  const [mailSmtpUsername,   setMailSmtpUsername]   = useState("");
  const [mailSmtpPassword,   setMailSmtpPassword]   = useState("");
  const [mailSmtpEncryption, setMailSmtpEncryption] = useState("TLS");

  const [mailImapHost,       setMailImapHost]       = useState("");
  const [mailImapPort,       setMailImapPort]       = useState("993");
  const [mailImapUsername,   setMailImapUsername]   = useState("");
  const [mailImapPassword,   setMailImapPassword]   = useState("");
  const [mailImapEncryption, setMailImapEncryption] = useState("SSL");

  const [showImap,           setShowImap]           = useState(false);
  const [showSmtpPass,       setShowSmtpPass]       = useState(false);
  const [showImapPass,       setShowImapPass]       = useState(false);

  const [smtpDirty,          setSmtpDirty]          = useState(false);
  const [imapDirty,          setImapDirty]          = useState(false);
  const [smtpMasked,         setSmtpMasked]         = useState(null);
  const [imapMasked,         setImapMasked]         = useState(null);

  const [testEmail,          setTestEmail]          = useState("");
  const [testing,            setTesting]            = useState(false);
  const [testResult,         setTestResult]         = useState(null);

  const [saving,             setSaving]             = useState(false);
  const [loading,            setLoading]            = useState(true);
  const [snack,              setSnack]              = useState({ open: false, msg: "", severity: "success" });

  const maskDisplay = (masked, show) => {
    if (!masked) return "";
    if (show) return masked;
    const tail = masked.slice(-7);
    const dots = "•".repeat(Math.max(0, masked.length - 7));
    return dots + tail;
  };

  const handleCleanKeyChange = (val, setDirty, setValue) => {
    setDirty(true);
    const cleaned = val.replace(/[•]/g, "");
    setValue(cleaned);
  };

  const loadConfig = () =>
    API.get("/api/user-email-config").then((r) => {
      const d = r.data || {};
      if (d.mailProvider) setMailProvider(d.mailProvider);
      if (d.mailSenderName) setMailSenderName(d.mailSenderName);
      if (d.mailSenderEmail) setMailSenderEmail(d.mailSenderEmail);
      if (d.mailReplyTo) setMailReplyTo(d.mailReplyTo);
      if (d.mailSmtpHost) setMailSmtpHost(d.mailSmtpHost);
      if (d.mailSmtpPort) setMailSmtpPort(d.mailSmtpPort);
      if (d.mailSmtpUsername) setMailSmtpUsername(d.mailSmtpUsername);
      if (d.mailSmtpEncryption) setMailSmtpEncryption(d.mailSmtpEncryption);
      setSmtpMasked(d.mailSmtpPasswordMasked || null);

      if (d.mailImapHost) {
        setMailImapHost(d.mailImapHost);
        setShowImap(true);
      }
      if (d.mailImapPort) setMailImapPort(d.mailImapPort);
      if (d.mailImapUsername) setMailImapUsername(d.mailImapUsername);
      if (d.mailImapEncryption) setMailImapEncryption(d.mailImapEncryption);
      setImapMasked(d.mailImapPasswordMasked || null);
    });

  useEffect(() => {
    loadConfig().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSelectPreset = (preset) => {
    setMailProvider(preset.id);
    if (preset.host) setMailSmtpHost(preset.host);
    if (preset.port) setMailSmtpPort(preset.port);
    if (preset.encryption) setMailSmtpEncryption(preset.encryption);
    if (preset.imapHost && !mailImapHost) setMailImapHost(preset.imapHost);
    if (preset.imapPort && !mailImapPort) setMailImapPort(preset.imapPort);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleanSmtpPass = (mailSmtpPassword || "").replace(/\s+/g, "");
      const cleanImapPass = (mailImapPassword || "").replace(/\s+/g, "");

      const payload = {
        mailProvider,
        mailSenderName: mailSenderName.trim(),
        mailSenderEmail: mailSenderEmail.trim(),
        mailReplyTo: mailReplyTo.trim(),
        mailSmtpHost: mailSmtpHost.trim(),
        mailSmtpPort: mailSmtpPort.trim(),
        mailSmtpUsername: mailSmtpUsername.trim(),
        mailSmtpEncryption,
        mailImapHost: mailImapHost.trim(),
        mailImapPort: mailImapPort.trim(),
        mailImapUsername: mailImapUsername.trim(),
        mailImapEncryption,
      };
      if (smtpDirty) payload.mailSmtpPassword = cleanSmtpPass;
      if (imapDirty) payload.mailImapPassword = cleanImapPass;

      const res = await API.put("/api/user-email-config", payload);
      setSnack({ open: true, msg: "Email configuration saved successfully!", severity: "success" });
      setSmtpDirty(false);
      setImapDirty(false);
      setMailSmtpPassword("");
      setMailImapPassword("");
      if (res?.data?.mailSmtpPasswordMasked !== undefined) setSmtpMasked(res.data.mailSmtpPasswordMasked);
      if (res?.data?.mailImapPasswordMasked !== undefined) setImapMasked(res.data.mailImapPasswordMasked);
      loadConfig().catch(() => {});
    } catch {
      setSnack({ open: true, msg: "Failed to save email configuration.", severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    if (!testEmail || !testEmail.includes("@")) {
      setTestResult({ success: false, msg: "Please enter a valid recipient email address to test." });
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const cleanSmtpPass = (mailSmtpPassword || "").replace(/\s+/g, "");
      const payload = {
        testTo: testEmail.trim(),
        mailSenderName: mailSenderName.trim(),
        mailSenderEmail: mailSenderEmail.trim() || mailSmtpUsername.trim(),
        mailSmtpHost: mailSmtpHost.trim(),
        mailSmtpPort: mailSmtpPort.trim(),
        mailSmtpUsername: mailSmtpUsername.trim(),
        mailSmtpEncryption,
      };
      if (cleanSmtpPass) {
        payload.mailSmtpPassword = cleanSmtpPass;
      }
      const res = await API.post("/api/user-email-config/test", payload);
      if (res?.data?.success) {
        setTestResult({ success: true, msg: res.data.message || "Test email sent successfully! Please check your inbox." });
      } else {
        setTestResult({ success: false, msg: res.data?.message || "Failed to send test email." });
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "SMTP Connection error. Please verify host, port, username, and password.";
      setTestResult({ success: false, msg });
    } finally {
      setTesting(false);
    }
  };

  if (loading) return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pt: 10, gap: 2 }}>
      <CircularProgress size={28} sx={{ color: "#059669" }} />
      <Typography sx={{ fontSize: 12.5, color: "#94A3B8" }}>Loading email configuration…</Typography>
    </Box>
  );

  const currentPreset = EMAIL_PRESETS.find((p) => p.id === mailProvider) || EMAIL_PRESETS[0];

  const inputStyle = neuInputBase;
  const selectStyle = {
    ...inputStyle,
    padding: "10px 12px",
    cursor: "pointer",
    fontWeight: 600,
  };

  return (
    <Box sx={{ maxWidth: 700, mx: "auto", mt: 2, display: "flex", flexDirection: "column", gap: 2.2, width: "100%", pb: 10 }}>

      {/* Account-Bound Banner (Neumorphic) */}
      <Box sx={{
        ...card,
        p: "16px 20px", display: "flex", gap: 1.5, alignItems: "flex-start",
      }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: "12px",
          background: "linear-gradient(135deg,#D1FAE5,#A7F3D0)",
          boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.85)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 19, flexShrink: 0,
        }}>✉️</Box>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.4 }}>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#065F46", letterSpacing: "-0.1px" }}>
              User-Level Email Configuration
            </Typography>
            <Box sx={{
              fontSize: 10, fontWeight: 800, color: "#047857",
              background: NEU_SURFACE, boxShadow: NEU_INSET_SM,
              border: "1px solid #86EFAC", borderRadius: "999px", px: 1.1, py: 0.25,
            }}>
              Account Bound
            </Box>
          </Box>
          <Typography sx={{ fontSize: 12, color: "#475569", lineHeight: 1.6 }}>
            Your email credentials are tied strictly to your personal account ID. All system-generated emails, notifications, quotes, and client communications dispatched by you will be sent through your own configured SMTP server.
          </Typography>
        </Box>
      </Box>

      {/* Provider Quick Presets */}
      <Box sx={{ ...card }}>
        <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A", mb: 1.4 }}>
          Choose Email Provider Preset
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" }, gap: 1.2 }}>
          {EMAIL_PRESETS.map((p) => {
            const active = mailProvider === p.id;
            return (
              <Box
                key={p.id}
                onClick={() => handleSelectPreset(p)}
                sx={{
                  p: "11px 12px", borderRadius: "14px", cursor: "pointer",
                  border: active ? "1.5px solid #059669" : "1px solid rgba(255,255,255,0.78)",
                  background: active ? NEU_SURFACE : NEU_BG,
                  boxShadow: active
                    ? `${NEU_INSET}, 0 0 0 1px rgba(5,150,105,0.22)`
                    : NEU_RAISED_SM,
                  display: "flex", alignItems: "center", gap: 1,
                  transition: "all 0.2s",
                  "&:hover": { transform: active ? "none" : "translateY(-1px)" },
                }}
              >
                <span style={{ fontSize: 16 }}>{p.icon}</span>
                <Typography sx={{ fontSize: 11.5, fontWeight: active ? 800 : 700, color: active ? "#065F46" : "#334155", lineHeight: 1.2 }}>
                  {p.name}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* Preset Tip Callout (Inset well) */}
        {currentPreset?.tip && (
          <Box sx={{
            mt: 2, background: NEU_SURFACE, boxShadow: NEU_INSET_SM,
            border: "1px solid rgba(255,255,255,0.68)", borderRadius: "12px",
            p: "10px 14px", display: "flex", alignItems: "flex-start", gap: 1,
          }}>
            <span style={{ fontSize: 14, marginTop: 1 }}>💡</span>
            <Typography sx={{ fontSize: 11.5, color: "#475569", lineHeight: 1.5 }}>
              <strong>{currentPreset.name}:</strong> {currentPreset.tip}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Sender Profile Details */}
      <Box sx={{ ...card }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#DBEAFE,#BFDBFE)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 17, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>👤</Box>
          <Box>
            <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>
              Sender Identity (From Profile)
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
              Name and email address displayed to recipients
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.8, mb: 1.8 }}>
          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>Sender Name</Typography>
            <input
              type="text"
              placeholder="e.g. Himanshu Sharma"
              value={mailSenderName}
              onChange={(e) => setMailSenderName(e.target.value)}
              style={inputStyle}
              onFocus={handleNeuFocus("#059669", "5,150,105")}
              onBlur={handleNeuBlur(false)}
            />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>Sender Email (From)</Typography>
            <input
              type="email"
              placeholder="e.g. user@yourdomain.com"
              value={mailSenderEmail}
              onChange={(e) => setMailSenderEmail(e.target.value)}
              style={inputStyle}
              onFocus={handleNeuFocus("#059669", "5,150,105")}
              onBlur={handleNeuBlur(false)}
            />
          </Box>
        </Box>

        <Box>
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>
            Reply-To Email <span style={{ color: "#64748B", fontWeight: 500 }}>(Optional)</span>
          </Typography>
          <input
            type="email"
            placeholder="e.g. support@yourdomain.com"
            value={mailReplyTo}
            onChange={(e) => setMailReplyTo(e.target.value)}
            style={inputStyle}
            onFocus={handleNeuFocus("#059669", "5,150,105")}
            onBlur={handleNeuBlur(false)}
          />
        </Box>
      </Box>

      {/* Outgoing SMTP Server Configuration */}
      <Box sx={{ ...card }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#D1FAE5,#A7F3D0)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 17, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>📤</Box>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>
              Outgoing Mail Server (SMTP)
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
              SMTP credentials used for sending outgoing mail
            </Typography>
          </Box>
          {smtpMasked && !smtpDirty && (
            <NeuSavedActions
              onChange={() => { setSmtpDirty(true); setMailSmtpPassword(""); }}
              onClear={() => { setSmtpDirty(true); setMailSmtpPassword(""); setSmtpMasked(null); }}
            />
          )}
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1fr" }, gap: 1.5, mb: 1.8 }}>
          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>SMTP Host</Typography>
            <input
              type="text"
              placeholder="e.g. smtp.gmail.com"
              value={mailSmtpHost}
              onChange={(e) => setMailSmtpHost(e.target.value)}
              style={inputStyle}
              onFocus={handleNeuFocus("#059669", "5,150,105")}
              onBlur={handleNeuBlur(false)}
            />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>Port</Typography>
            <input
              type="text"
              placeholder="587"
              value={mailSmtpPort}
              onChange={(e) => setMailSmtpPort(e.target.value)}
              style={inputStyle}
              onFocus={handleNeuFocus("#059669", "5,150,105")}
              onBlur={handleNeuBlur(false)}
            />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>Security</Typography>
            <select
              value={mailSmtpEncryption}
              onChange={(e) => setMailSmtpEncryption(e.target.value)}
              style={selectStyle}
            >
              <option value="TLS">TLS</option>
              <option value="SSL">SSL</option>
              <option value="STARTTLS">STARTTLS</option>
              <option value="NONE">None</option>
            </select>
          </Box>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>SMTP Username</Typography>
            <input
              type="text"
              placeholder="e.g. user@yourdomain.com"
              value={mailSmtpUsername}
              onChange={(e) => setMailSmtpUsername(e.target.value)}
              style={inputStyle}
              onFocus={handleNeuFocus("#059669", "5,150,105")}
              onBlur={handleNeuBlur(false)}
            />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>SMTP Password / App Password</Typography>
            <Box sx={{ position: "relative" }}>
              <input
                type={showSmtpPass ? "text" : "password"}
                placeholder={!smtpMasked || smtpDirty ? "Enter 16-character App password" : "••••••••••••••••"}
                value={smtpDirty ? mailSmtpPassword : (smtpMasked ? (showSmtpPass ? smtpMasked : "••••••••••••••••") : "")}
                onChange={(e) => {
                  setSmtpDirty(true);
                  setMailSmtpPassword(e.target.value);
                }}
                style={neuKeyStyle(smtpMasked && !smtpDirty, { ...inputStyle, paddingRight: "54px" })}
                onFocus={(e) => {
                  handleNeuFocus("#059669", "5,150,105")(e);
                  if (smtpMasked && !smtpDirty) {
                    setSmtpDirty(true);
                    setMailSmtpPassword("");
                  }
                }}
                onBlur={handleNeuBlur(smtpMasked && !smtpDirty)}
              />
              <button
                type="button"
                onClick={() => setShowSmtpPass((p) => !p)}
                style={{
                  position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer", color: "#64748B",
                  fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase",
                }}
              >
                {showSmtpPass ? "Hide" : "Show"}
              </button>
            </Box>
          </Box>
        </Box>

        <Box sx={{
          mt: 2, background: "#E6F2EC", boxShadow: NEU_INSET_SM,
          border: "1px solid rgba(134,239,172,0.7)", borderRadius: "12px",
          p: "10px 14px", display: "flex", alignItems: "center", gap: 1,
        }}>
          <span style={{ fontSize: 14 }}>💡</span>
          <Typography sx={{ fontSize: 11.5, color: "#166534", lineHeight: 1.45 }}>
            <strong>Google / Gmail Tip:</strong> Use a 16-character <strong>App Password</strong> generated from <em>Google Account &gt; Security &gt; 2-Step Verification &gt; App Passwords</em>. Any spaces copied will be automatically formatted.
          </Typography>
        </Box>
      </Box>

      {/* Optional Incoming IMAP Server Configuration (Collapsible) */}
      <Box sx={{ ...card }}>
        <Box
          onClick={() => setShowImap((prev) => !prev)}
          sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <Box sx={{
              width: 38, height: 38, borderRadius: "12px",
              background: "linear-gradient(135deg,#FEF3C7,#FDE68A)",
              boxShadow: NEU_RAISED_SM,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 17, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
            }}>📥</Box>
            <Box>
              <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>
                Incoming Mail Server (IMAP) <span style={{ color: "#64748B", fontWeight: 600, fontSize: 12 }}>(Optional)</span>
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
                Used for synchronising client replies & inbox tracking
              </Typography>
            </Box>
          </Box>
          <Box sx={{
            width: 32, height: 32, borderRadius: "10px",
            background: NEU_BG, boxShadow: showImap ? NEU_INSET_SM : NEU_RAISED_SM,
            border: "1px solid rgba(255,255,255,0.8)",
            color: "#475569", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {showImap ? <ExpandLessIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
          </Box>
        </Box>

        {showImap && (
          <Box sx={{ mt: 2.5, pt: 2, borderTop: "1px solid rgba(203,213,225,0.6)" }}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1fr" }, gap: 1.5, mb: 1.8 }}>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>IMAP Host</Typography>
                <input
                  type="text"
                  placeholder="e.g. imap.gmail.com"
                  value={mailImapHost}
                  onChange={(e) => setMailImapHost(e.target.value)}
                  style={inputStyle}
                  onFocus={handleNeuFocus("#D97706", "217,119,6")}
                  onBlur={handleNeuBlur(false)}
                />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>Port</Typography>
                <input
                  type="text"
                  placeholder="993"
                  value={mailImapPort}
                  onChange={(e) => setMailImapPort(e.target.value)}
                  style={inputStyle}
                  onFocus={handleNeuFocus("#D97706", "217,119,6")}
                  onBlur={handleNeuBlur(false)}
                />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>Security</Typography>
                <select
                  value={mailImapEncryption}
                  onChange={(e) => setMailImapEncryption(e.target.value)}
                  style={selectStyle}
                >
                  <option value="SSL">SSL / TLS</option>
                  <option value="STARTTLS">STARTTLS</option>
                  <option value="NONE">None</option>
                </select>
              </Box>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>IMAP Username</Typography>
                <input
                  type="text"
                  placeholder="e.g. user@yourdomain.com"
                  value={mailImapUsername}
                  onChange={(e) => setMailImapUsername(e.target.value)}
                  style={inputStyle}
                  onFocus={handleNeuFocus("#D97706", "217,119,6")}
                  onBlur={handleNeuBlur(false)}
                />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569", mb: 0.6 }}>IMAP Password</Typography>
                <Box sx={{ position: "relative" }}>
                  <input
                    type={showImapPass ? "text" : "password"}
                    placeholder={!imapMasked || imapDirty ? "Enter IMAP password" : "••••••••••••••••"}
                    value={imapDirty ? mailImapPassword : (imapMasked ? (showImapPass ? imapMasked : "••••••••••••••••") : "")}
                    onChange={(e) => {
                      setImapDirty(true);
                      setMailImapPassword(e.target.value);
                    }}
                    style={neuKeyStyle(imapMasked && !imapDirty, { ...inputStyle, paddingRight: "54px" })}
                    onFocus={(e) => {
                      handleNeuFocus("#D97706", "217,119,6")(e);
                      if (imapMasked && !imapDirty) {
                        setImapDirty(true);
                        setMailImapPassword("");
                      }
                    }}
                    onBlur={handleNeuBlur(imapMasked && !imapDirty)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowImapPass((p) => !p)}
                    style={{
                      position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                      background: "none", border: "none", cursor: "pointer", color: "#64748B",
                      fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase",
                    }}
                  >
                    {showImapPass ? "Hide" : "Show"}
                  </button>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* Live SMTP Test Connection Box (Neumorphic) */}
      <Box sx={{ ...card }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 1.8 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#DBEAFE,#BFDBFE)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 17, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>🧪</Box>
          <Box>
            <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>
              Test Email Configuration
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
              Send a real-time verification email to ensure your SMTP credentials connect properly
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 1.2, alignItems: "center", flexWrap: { xs: "wrap", sm: "nowrap" } }}>
          <input
            type="email"
            placeholder="Enter recipient email (e.g. your own email)"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            style={{ ...inputStyle, flex: 1 }}
            onFocus={handleNeuFocus("#2563EB", "37,99,235")}
            onBlur={handleNeuBlur(false)}
          />
          <button
            type="button"
            onClick={handleTestEmail}
            disabled={testing}
            style={{
              padding: "11px 20px", borderRadius: "12px", border: "none",
              background: testing ? "#94A3B8" : "linear-gradient(135deg,#2563EB,#1D4ED8)",
              color: "#fff", fontWeight: 800, fontSize: 12.5,
              cursor: testing ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap",
              boxShadow: testing ? "none" : "0 6px 16px rgba(37,99,235,0.28)", transition: "all 0.2s",
            }}
          >
            {testing ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : <SendIcon sx={{ fontSize: 14 }} />}
            {testing ? "Testing SMTP…" : "Send Test Email"}
          </button>
        </Box>

        {/* Test Result Message */}
        {testResult && (
          <Box sx={{
            mt: 2, p: "12px 16px", borderRadius: "12px",
            background: testResult.success ? "#E6F4EC" : "#F9EAEB",
            boxShadow: NEU_INSET_SM,
            border: `1px solid ${testResult.success ? "#86EFAC" : "#FCA5A5"}`,
            display: "flex", alignItems: "flex-start", gap: 1.2,
          }}>
            {testResult.success ? (
              <CheckCircleOutlineIcon sx={{ color: "#16A34A", fontSize: 18, mt: "1px" }} />
            ) : (
              <ErrorOutlineIcon sx={{ color: "#DC2626", fontSize: 18, mt: "1px" }} />
            )}
            <Box>
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: testResult.success ? "#15803D" : "#991B1B" }}>
                {testResult.success ? "Success!" : "Connection Failed"}
              </Typography>
              <Typography sx={{ fontSize: 12, color: testResult.success ? "#166534" : "#B91C1C", mt: 0.2, wordBreak: "break-word" }}>
                {testResult.msg}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>

      {/* Sticky Save Footer (Neumorphic) */}
      <NeuStickyFooter
        icon="💾"
        title="Email Configuration"
        subtitle="Save your user-specific SMTP credentials"
        buttonLabel="Save Email Configuration"
        saving={saving}
        onSave={handleSave}
        accentGradient="linear-gradient(135deg,#059669,#047857)"
        accentShadow="0 6px 16px rgba(5,150,105,0.28)"
      />

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} variant="filled" onClose={() => setSnack((p) => ({ ...p, open: false }))} sx={{ borderRadius: "10px", fontWeight: 700 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Integration Keys Tab  (Captcha / Apollo / OCR / Google Places / LinkedIn)
// ─────────────────────────────────────────────────────────────────────────────
function IntegrationKeysTab() {
  const [recaptchaSecret, setRecaptchaSecret] = useState("");
  const [turnstileSecret, setTurnstileSecret] = useState("");
  const [apolloKey,       setApolloKey]       = useState("");
  const [ocrKey,          setOcrKey]          = useState("");
  const [placesKey,       setPlacesKey]       = useState("");
  const [linkedinUrl,     setLinkedinUrl]     = useState("");
  const [linkedinKey,     setLinkedinKey]     = useState("");
  const [linkedinWebhook, setLinkedinWebhook] = useState("");

  const [saving,  setSaving]  = useState(false);
  const [loading, setLoading] = useState(true);

  const [showRecaptcha, setShowRecaptcha] = useState(false);
  const [showTurnstile, setShowTurnstile] = useState(false);
  const [showApollo,    setShowApollo]    = useState(false);
  const [showOcr,       setShowOcr]       = useState(false);
  const [showPlaces,    setShowPlaces]    = useState(false);
  const [showLinkedin,  setShowLinkedin]  = useState(false);
  const [showLinkedinWebhook, setShowLinkedinWebhook] = useState(false);

  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  const maskDisplay = (masked, show) => {
    if (!masked) return "";
    if (show) return masked;
    const tail = masked.slice(-7);
    const dots = "•".repeat(Math.max(0, masked.length - 7));
    return dots + tail;
  };

  const [recaptchaDirty, setRecaptchaDirty] = useState(false);
  const [turnstileDirty, setTurnstileDirty] = useState(false);
  const [apolloDirty,    setApolloDirty]    = useState(false);
  const [ocrDirty,       setOcrDirty]       = useState(false);
  const [placesDirty,    setPlacesDirty]    = useState(false);
  const [linkedinDirty,  setLinkedinDirty]  = useState(false);
  const [linkedinWebhookDirty, setLinkedinWebhookDirty] = useState(false);

  const [recaptchaMasked, setRecaptchaMasked] = useState(null);
  const [turnstileMasked, setTurnstileMasked] = useState(null);
  const [apolloMasked,    setApolloMasked]    = useState(null);
  const [ocrMasked,       setOcrMasked]       = useState(null);
  const [placesMasked,    setPlacesMasked]    = useState(null);
  const [linkedinMasked,  setLinkedinMasked]  = useState(null);
  const [linkedinWebhookMasked, setLinkedinWebhookMasked] = useState(null);

  const loadConfig = () =>
    API.get("/api/user-integration-config").then((r) => {
      setLinkedinUrl(r.data?.linkedinConnectorApiUrl || "");
      setRecaptchaMasked(r.data?.captchaRecaptchaSecretMasked || null);
      setTurnstileMasked(r.data?.captchaTurnstileSecretMasked || null);
      setApolloMasked(r.data?.apolloApiKeyMasked || null);
      setOcrMasked(r.data?.ocrSpaceApiKeyMasked || null);
      setPlacesMasked(r.data?.googlePlacesApiKeyMasked || null);
      setLinkedinMasked(r.data?.linkedinConnectorApiKeyMasked || null);
      setLinkedinWebhookMasked(r.data?.linkedinConnectorWebhookSecretMasked || null);
    });

  useEffect(() => {
    loadConfig().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {};
      if (linkedinUrl !== undefined) payload.linkedinConnectorApiUrl = linkedinUrl;
      if (recaptchaDirty) payload.captchaRecaptchaSecret = recaptchaSecret.trim();
      if (turnstileDirty) payload.captchaTurnstileSecret = turnstileSecret.trim();
      if (apolloDirty)    payload.apolloApiKey           = apolloKey.trim();
      if (ocrDirty)       payload.ocrSpaceApiKey         = ocrKey.trim();
      if (placesDirty)    payload.googlePlacesApiKey     = placesKey.trim();
      if (linkedinDirty)  payload.linkedinConnectorApiKey = linkedinKey.trim();
      if (linkedinWebhookDirty) payload.linkedinConnectorWebhookSecret = linkedinWebhook.trim();

      await API.put("/api/user-integration-config", payload);
      setSnack({ open: true, msg: "Integration keys saved successfully!", severity: "success" });

      setRecaptchaDirty(false); setTurnstileDirty(false); setApolloDirty(false);
      setOcrDirty(false); setPlacesDirty(false); setLinkedinDirty(false); setLinkedinWebhookDirty(false);
      setRecaptchaSecret(""); setTurnstileSecret(""); setApolloKey("");
      setOcrKey(""); setPlacesKey(""); setLinkedinKey(""); setLinkedinWebhook("");

      loadConfig().catch(() => {});
    } catch {
      setSnack({ open: true, msg: "Failed to save. Please try again.", severity: "error" });
    } finally { setSaving(false); }
  };

  if (loading) return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pt: 10, gap: 2 }}>
      <CircularProgress size={28} sx={{ color: "#2563EB" }} />
      <Typography sx={{ fontSize: 12.5, color: "#94A3B8" }}>Loading configuration…</Typography>
    </Box>
  );

  const inputStyle = neuKeyInputBase;

  const handleCleanKeyChange = (val, setDirty, setValue) => {
    setDirty(true);
    const cleaned = val.replace(/[•]/g, "");
    setValue(cleaned);
  };

  // Reusable key card
  const KeyCard = ({
    icon, iconBg, title, badge, badgeColor, badgeBg, badgeBorder,
    masked, setMasked, dirty, setDirty, value, setValue, show, setShow,
    placeholder, helpHref, helpLabel, helpColor,
  }) => (
    <Box sx={{ ...card }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
        <Box sx={{
          width: 38, height: 38, borderRadius: "12px", background: iconBg,
          boxShadow: NEU_RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 17, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
        }}>{icon}</Box>
        <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>{title}</Typography>
        {badge && (
          <Box sx={{
            fontSize: 10, color: badgeColor, background: NEU_SURFACE, boxShadow: NEU_INSET_SM,
            border: "1px solid rgba(255,255,255,0.7)", borderRadius: "999px",
            px: 1, py: 0.25, fontWeight: 700, letterSpacing: "0.04em",
          }}>{badge}</Box>
        )}
        {masked && !dirty && (
          <NeuSavedActions
            onChange={() => { setDirty(true); setValue(""); }}
            onClear={setMasked ? () => { setDirty(true); setValue(""); setMasked(null); } : undefined}
          />
        )}
      </Box>
      <Box sx={{ position: "relative", mb: helpHref ? 1.5 : 0 }}>
        <input
          type="text"
          placeholder={!masked || dirty ? placeholder : ""}
          value={
            dirty
              ? (show ? value : "•".repeat(value.length))
              : maskDisplay(masked, show)
          }
          onChange={(e) => handleCleanKeyChange(e.target.value, setDirty, setValue)}
          style={neuKeyStyle(masked && !dirty, inputStyle)}
          onFocus={handleNeuFocus("#3B82F6", "59,130,246")}
          onBlur={handleNeuBlur(masked && !dirty)}
        />
        <button onClick={() => setShow((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>
          {show ? "Hide" : "Show"}
        </button>
      </Box>
      {helpHref && (
        <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
          Get your key at{" "}
          <a href={helpHref} target="_blank" rel="noreferrer" style={{ color: helpColor || "#2563EB", textDecoration: "none", fontWeight: 700 }}>{helpLabel} ↗</a>
        </Typography>
      )}
    </Box>
  );

  return (
    <Box sx={{ maxWidth: 680, mx: "auto", mt: 2, display: "flex", flexDirection: "column", gap: 2, width: "100%", pb: 10 }}>

      {/* Banner */}
      <Box sx={{
        ...card,
        p: "16px 20px", display: "flex", gap: 1.5, alignItems: "flex-start",
      }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: "12px",
          background: "linear-gradient(135deg,#DBEAFE,#E0E7FF)",
          boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.85)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 19, flexShrink: 0,
        }}>🔑</Box>
        <Box>
          <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#1E40AF", mb: 0.3, letterSpacing: "-0.1px" }}>
            User-Level Integration Keys
          </Typography>
          <Typography sx={{ fontSize: 12, color: "#475569", lineHeight: 1.6 }}>
            These keys power lead scraping, enrichment and captcha verification. They're stored securely for this account only and are never shared with other users.
          </Typography>
        </Box>
      </Box>

      {/* Google reCAPTCHA */}
      <KeyCard
        icon="🛡️" iconBg="linear-gradient(135deg,#E0E7FF,#C7D2FE)"
        title="Google reCAPTCHA Secret Key"
        masked={recaptchaMasked} setMasked={setRecaptchaMasked} dirty={recaptchaDirty} setDirty={setRecaptchaDirty}
        value={recaptchaSecret} setValue={setRecaptchaSecret}
        show={showRecaptcha} setShow={setShowRecaptcha}
        placeholder="Enter your reCAPTCHA secret key"
        helpHref="https://www.google.com/recaptcha/admin" helpLabel="Google reCAPTCHA Admin"
      />

      {/* Cloudflare Turnstile */}
      <KeyCard
        icon="🧩" iconBg="linear-gradient(135deg,#FFEDD5,#FED7AA)"
        title="Cloudflare Turnstile Secret Key" badge="Optional" badgeColor="#475569" badgeBg="#F1F5F9" badgeBorder="#E2E8F0"
        masked={turnstileMasked} setMasked={setTurnstileMasked} dirty={turnstileDirty} setDirty={setTurnstileDirty}
        value={turnstileSecret} setValue={setTurnstileSecret}
        show={showTurnstile} setShow={setShowTurnstile}
        placeholder="Enter your Turnstile secret key"
        helpHref="https://dash.cloudflare.com/?to=/:account/turnstile" helpLabel="Cloudflare Turnstile"
      />

      {/* Apollo.io */}
      <KeyCard
        icon="🎯" iconBg="linear-gradient(135deg,#DBEAFE,#BFDBFE)"
        title="Apollo.io API Key" badge="Lead Scraping" badgeColor="#1D4ED8" badgeBg="#EFF6FF" badgeBorder="#BFDBFE"
        masked={apolloMasked} setMasked={setApolloMasked} dirty={apolloDirty} setDirty={setApolloDirty}
        value={apolloKey} setValue={setApolloKey}
        show={showApollo} setShow={setShowApollo}
        placeholder="Enter your Apollo.io API key"
        helpHref="https://app.apollo.io/#/settings/integrations/api" helpLabel="Apollo.io Settings"
      />

      {/* OCR.space */}
      <KeyCard
        icon="📇" iconBg="linear-gradient(135deg,#FEF3C7,#FDE68A)"
        title="OCR.space API Key" badge="Business Card OCR" badgeColor="#92400E" badgeBg="#FFFBEB" badgeBorder="#FDE68A"
        masked={ocrMasked} setMasked={setOcrMasked} dirty={ocrDirty} setDirty={setOcrDirty}
        value={ocrKey} setValue={setOcrKey}
        show={showOcr} setShow={setShowOcr}
        placeholder="Enter your OCR.space API key"
        helpHref="https://ocr.space/ocrapi" helpLabel="OCR.space API"
      />

      {/* Google Places */}
      <KeyCard
        icon="📍" iconBg="linear-gradient(135deg,#DCFCE7,#BBF7D0)"
        title="Google Places API Key" badge="Google Maps Scraper" badgeColor="#15803D" badgeBg="#F0FDF4" badgeBorder="#86EFAC"
        masked={placesMasked} setMasked={setPlacesMasked} dirty={placesDirty} setDirty={setPlacesDirty}
        value={placesKey} setValue={setPlacesKey}
        show={showPlaces} setShow={setShowPlaces}
        placeholder="Enter your Google Places API key (AIza…)"
        helpHref="https://console.cloud.google.com/google/maps-apis/credentials" helpLabel="Google Cloud Console"
      />

      {/* LinkedIn Connector */}
      <Box sx={{ ...card }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#DBEAFE,#BFDBFE)",
            boxShadow: NEU_RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 17, border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>💼</Box>
          <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.2px" }}>LinkedIn Scraper Connector</Typography>
          <Box sx={{
            fontSize: 10, color: "#0369A1", background: NEU_SURFACE, boxShadow: NEU_INSET_SM,
            border: "1px solid rgba(255,255,255,0.7)", borderRadius: "999px", px: 1, py: 0.25,
            fontWeight: 700, letterSpacing: "0.04em",
          }}>Third-Party</Box>
          {linkedinMasked && !linkedinDirty && (
            <NeuSavedActions
              onChange={() => { setLinkedinDirty(true); setLinkedinKey(""); }}
              onClear={() => { setLinkedinDirty(true); setLinkedinKey(""); setLinkedinMasked(null); }}
            />
          )}
        </Box>

        {/* Connector URL — plain text, not masked */}
        <Typography sx={{ fontSize: 11.5, color: "#475569", fontWeight: 700, mb: 0.6 }}>Connector API URL</Typography>
        <Box sx={{ position: "relative", mb: 1.5 }}>
          <input
            type="text"
            placeholder="https://your-linkedin-connector.example.com/run"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            style={neuInputBase}
            onFocus={handleNeuFocus("#3B82F6", "59,130,246")}
            onBlur={handleNeuBlur(false)}
          />
        </Box>

        {/* Connector API key */}
        <Typography sx={{ fontSize: 11.5, color: "#475569", fontWeight: 700, mb: 0.6 }}>Connector API Key</Typography>
        <Box sx={{ position: "relative", mb: 1.5 }}>
          <input
            type="text"
            placeholder={!linkedinMasked || linkedinDirty ? "Enter your LinkedIn connector API key" : ""}
            value={
              linkedinDirty
                ? (showLinkedin ? linkedinKey : "•".repeat(linkedinKey.length))
                : maskDisplay(linkedinMasked, showLinkedin)
            }
            onChange={(e) => handleCleanKeyChange(e.target.value, setLinkedinDirty, setLinkedinKey)}
            style={neuKeyStyle(linkedinMasked && !linkedinDirty, inputStyle)}
            onFocus={handleNeuFocus("#3B82F6", "59,130,246")}
            onBlur={handleNeuBlur(linkedinMasked && !linkedinDirty)}
          />
          <button onClick={() => setShowLinkedin((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            {showLinkedin ? "Hide" : "Show"}
          </button>
        </Box>

        {/* Webhook secret */}
        <Typography sx={{ fontSize: 11.5, color: "#475569", fontWeight: 700, mb: 0.6 }}>Webhook Secret</Typography>
        <Box sx={{ position: "relative", mb: 1 }}>
          <input
            type="text"
            placeholder={!linkedinWebhookMasked || linkedinWebhookDirty ? "Enter your webhook secret" : ""}
            value={
              linkedinWebhookDirty
                ? (showLinkedinWebhook ? linkedinWebhook : "•".repeat(linkedinWebhook.length))
                : maskDisplay(linkedinWebhookMasked, showLinkedinWebhook)
            }
            onChange={(e) => handleCleanKeyChange(e.target.value, setLinkedinWebhookDirty, setLinkedinWebhook)}
            style={neuKeyStyle(linkedinWebhookMasked && !linkedinWebhookDirty, inputStyle)}
            onFocus={handleNeuFocus("#3B82F6", "59,130,246")}
            onBlur={handleNeuBlur(linkedinWebhookMasked && !linkedinWebhookDirty)}
          />
          <button onClick={() => setShowLinkedinWebhook((p) => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748B", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            {showLinkedinWebhook ? "Hide" : "Show"}
          </button>
        </Box>
      </Box>

      {/* Sticky Save Footer (Neumorphic) */}
      <NeuStickyFooter
        icon="💾"
        title="Integration Keys"
        subtitle="Save your integration & scraping API keys"
        buttonLabel="Save Integration Keys"
        saving={saving}
        onSave={handleSave}
        accentGradient="linear-gradient(135deg,#2563EB,#1D4ED8)"
        accentShadow="0 6px 16px rgba(37,99,235,0.28)"
      />

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} variant="filled" onClose={() => setSnack((p) => ({ ...p, open: false }))} sx={{ borderRadius: "10px", fontWeight: 700 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OrgSetup wrapper — adds card shell + keeps OrgSetup component untouched
// ─────────────────────────────────────────────────────────────────────────────
function OrgSetupTab() {
  return (
    <Box sx={{ maxWidth: 680, mx: "auto", mt: 2, mb: 2, width: "100%" }}>
      {/* Card shell (Neumorphic) */}
      <Box sx={{
        ...card,
        p: 0,
        overflow: "hidden",
      }}>
        {/* Card header */}
        <Box sx={{
          display: "flex", alignItems: "center", gap: 1.5,
          px: 3, py: 2,
          borderBottom: "1px solid rgba(255,255,255,0.7)",
          background: NEU_BG,
        }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: "12px",
            background: "linear-gradient(135deg,#D1FAE5,#A7F3D0)",
            boxShadow: NEU_RAISED_SM,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
          }}>
            <BusinessIcon sx={{ fontSize: 19, color: "#059669" }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#064E3B", letterSpacing: "-0.2px" }}>
              Organisation Setup
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: "#047857", mt: 0.1 }}>
              Configure your organisation type and active modules
            </Typography>
          </Box>
        </Box>

        {/* OrgSetup content — sticky Save footer hidden via CSS override */}
        <Box sx={{
          px: 2, py: 1,
          /* Hide OrgSetup's internal sticky save footer bar */
          "& > div > div[style*='sticky'], & [style*='position: sticky'], & [style*='position:sticky']": {
            display: "none !important",
          },
          "& > div > div:last-child": {
            "& button": { display: "none !important" },
          },
        }}>
          <OrgSetup hideSaveButton />
        </Box>
      </Box>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Access-denied block (reusable)
// ─────────────────────────────────────────────────────────────────────────────
function AccessDenied({ message }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "40vh", gap: 2.2 }}>
      <Box sx={{
        width: 68, height: 68, borderRadius: "20px",
        background: NEU_BG, boxShadow: NEU_RAISED,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 30, border: "1px solid rgba(255,255,255,0.85)",
      }}>🔒</Box>
      <Box sx={{ textAlign: "center" }}>
        <Typography sx={{ fontSize: 15.5, fontWeight: 800, color: "#0F172A", mb: 0.5, letterSpacing: "-0.2px" }}>Access Restricted</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#64748B", maxWidth: 340, lineHeight: 1.6 }}>{message}</Typography>
      </Box>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab panel helper
// ─────────────────────────────────────────────────────────────────────────────
function TabPanel({ value, index, children }) {
  return value === index ? <Box sx={{ flex: 1, overflow: "auto" }}>{children}</Box> : null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab definitions
// ─────────────────────────────────────────────────────────────────────────────
const ALL_TABS = [
  { label: "AI Configuration",    icon: <SmartToyIcon    sx={{ fontSize: 16 }} />, color: "#2563EB", activeBg: NEU_BG },
  { label: "Email Configuration", icon: <MailOutlineIcon sx={{ fontSize: 16 }} />, color: "#059669", activeBg: NEU_BG },
  { label: "Integration Keys",    icon: <VpnKeyIcon      sx={{ fontSize: 16 }} />, color: "#0284C7", activeBg: NEU_BG },
  { label: "Setup Mode",          icon: <BuildIcon       sx={{ fontSize: 16 }} />, color: "#EA580C", activeBg: NEU_BG },
  { label: "General Settings",    icon: <TuneIcon        sx={{ fontSize: 16 }} />, color: "#7C3AED", activeBg: NEU_BG },
];

// ─────────────────────────────────────────────────────────────────────────────
// Main page (Neumorphic Soft-UI canvas)
// ─────────────────────────────────────────────────────────────────────────────
export default function SystemSettings() {
  const [activeTab, setActiveTab] = useState(0);
  const { isAdmin } = useRoles();

  const visibleTabs = ALL_TABS.filter((t) => {
    if (t.label === "General Settings") return true;
    if (t.label === "AI Configuration") return true;
    if (t.label === "Email Configuration") return true;
    if (t.label === "Integration Keys") return true;
    if (t.label === "Setup Mode")        return isAdmin;
    return false;
  });

  const safeTab = Math.min(activeTab, visibleTabs.length - 1);

  return (
    <Box sx={{
      display: "flex", flexDirection: "column",
      height: "100%", background: NEU_BG,
      minHeight: "calc(100vh - 64px)",
    }}>

      {/* ── Soft-UI Neumorphic Header ──────────────────────────────────── */}
      <Box sx={{
        background: NEU_BG,
        px: { xs: 2.5, md: 3.5 }, pt: 2.6, pb: 1.8,
        display: "flex", alignItems: "center", gap: 2,
        flexShrink: 0, position: "relative",
      }}>
        <Box sx={{
          width: 46, height: 46, borderRadius: "15px",
          background: "linear-gradient(135deg,#EEF2FF,#DBEAFE)",
          boxShadow: NEU_RAISED_SM,
          display: "flex", alignItems: "center", justifyContent: "center",
          border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0,
        }}>
          <SettingsIcon sx={{ color: "#4F46E5", fontSize: 22 }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 19.5, fontWeight: 900, color: "#0F172A", lineHeight: 1.15, letterSpacing: "-0.4px" }}>
            System Settings
          </Typography>
          <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.25, fontWeight: 500 }}>
            {isAdmin ? "Admin & organisation configuration panel" : "Personal AI & email configuration"}
          </Typography>
        </Box>
        <Box sx={{ ml: "auto", mr: 6 }}>
          <Box sx={{
            display: "flex", alignItems: "center", gap: 0.9,
            background: NEU_BG,
            boxShadow: NEU_RAISED_SM,
            border: "1px solid rgba(255,255,255,0.8)",
            borderRadius: "999px", px: 1.7, py: 0.65,
          }}>
            <Box sx={{
              width: 7, height: 7, borderRadius: "50%",
              background: isAdmin ? "#16A34A" : "#2563EB",
              boxShadow: isAdmin ? "0 0 0 3px rgba(22,163,74,0.18)" : "0 0 0 3px rgba(37,99,235,0.18)",
            }} />
            <Typography sx={{ fontSize: 11.5, color: "#0F172A", fontWeight: 800 }}>
              {isAdmin ? "Admin" : "User"}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ── Inset Segmented Neumorphic Tabs Bar ───────────────────────── */}
      <Box sx={{
        mx: { xs: 2, md: 3.5 },
        mb: 0.8,
        p: "6px",
        background: NEU_SURFACE,
        boxShadow: NEU_INSET,
        border: "1px solid rgba(255,255,255,0.7)",
        borderRadius: "18px",
        flexShrink: 0,
      }}>
        <Tabs
          value={safeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: 42,
            "& .MuiTabs-flexContainer": { gap: 0.6 },
            "& .MuiTabs-indicator": { display: "none" },
            "& .MuiTab-root": {
              minHeight: 42, textTransform: "none", fontWeight: 700, fontSize: 12.8,
              color: "#64748B", borderRadius: "13px",
              gap: 0.8, px: 2, transition: "all 0.2s",
              "&:hover": { color: "#1E293B" },
              "&.Mui-selected": {
                color: visibleTabs[safeTab]?.color || "#2563EB",
                background: NEU_BG,
                boxShadow: NEU_RAISED_SM,
                border: "1px solid rgba(255,255,255,0.82)",
                fontWeight: 800,
              },
            },
          }}
        >
          {visibleTabs.map((t, i) => (
            <Tab
              key={i}
              icon={<Box sx={{ display: "flex", alignItems: "center", color: safeTab === i ? t.color : "#94A3B8", transition: "color 0.2s" }}>{t.icon}</Box>}
              iconPosition="start"
              label={t.label}
            />
          ))}
        </Tabs>
      </Box>

      {/* ── Content — scrollable area ──────────────────────────────────── */}
      <Box sx={{ flex: 1, overflow: "auto", px: { xs: 2, sm: 3, md: 3.5 }, py: 2.2 }}>
        {visibleTabs.map((t, i) => (
          <TabPanel key={i} value={safeTab} index={i}>
            {t.label === "General Settings"    && <GeneralSettingsTab />}
            {t.label === "AI Configuration"    && <AiConfigTab />}
            {t.label === "Email Configuration" && <EmailConfigTab />}
            {t.label === "Integration Keys"    && <IntegrationKeysTab />}
            {t.label === "Setup Mode"          && (isAdmin ? <SetupModeTab /> : <AccessDenied message="Only Admins can manage Setup Mode." />)}
          </TabPanel>
        ))}
      </Box>
    </Box>
  );
}

// ── Modal wrapper (Neumorphic) ────────────────────────────────────────────────
export function SystemSettingsModal({ open, onClose }) {
  if (!open) return null;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      sx={{ zIndex: 1400 }}
      BackdropProps={{
        sx: {
          backdropFilter: "blur(8px)",
          backgroundColor: "rgba(15, 23, 42, 0.35)",
        },
      }}
      PaperProps={{
        sx: {
          background: NEU_BG,
          borderRadius: "28px", overflow: "hidden",
          maxHeight: "92vh", m: 2,
          border: "1.5px solid rgba(255,255,255,0.85)",
          boxShadow: "0 28px 90px rgba(15,23,42,0.22), inset 0 1px 0 rgba(255,255,255,0.9)",
        },
      }}
    >
      <Box sx={{ position: "relative", height: "85vh", display: "flex", flexDirection: "column", background: NEU_BG }}>
        <IconButton
          onClick={onClose}
          sx={{
            position: "absolute", top: 18, right: 18, zIndex: 10,
            color: "#475569", width: 36, height: 36, borderRadius: "12px",
            background: NEU_BG, boxShadow: NEU_RAISED_SM,
            border: "1px solid rgba(255,255,255,0.82)",
            transition: "all 0.2s",
            "&:hover": { color: "#DC2626", background: NEU_BG },
            "&:active": { boxShadow: NEU_INSET_SM },
          }}
        >
          <CloseIcon sx={{ fontSize: 17 }} />
        </IconButton>
        <SystemSettings />
      </Box>
    </Dialog>
  );
}