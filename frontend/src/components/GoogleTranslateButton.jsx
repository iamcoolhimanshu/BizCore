import React, { useEffect, useState } from "react";
import { Box, Tooltip, Popover, Typography, CircularProgress } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";

const LANGUAGES = [
  { code: "en",    label: "English",              native: "English",   flag: "🇺🇸" },
  { code: "hi",    label: "Hindi",                native: "हिन्दी",    flag: "🇮🇳" },
  { code: "mr",    label: "Marathi",              native: "मराठी",     flag: "🇮🇳" },
  { code: "gu",    label: "Gujarati",             native: "ગુજરાતી",   flag: "🇮🇳" },
  { code: "pa",    label: "Punjabi",              native: "ਪੰਜਾਬੀ",   flag: "🇮🇳" },
  { code: "bn",    label: "Bengali",              native: "বাংলা",     flag: "🇧🇩" },
  { code: "ta",    label: "Tamil",                native: "தமிழ்",     flag: "🇮🇳" },
  { code: "te",    label: "Telugu",               native: "తెలుగు",    flag: "🇮🇳" },
  { code: "kn",    label: "Kannada",              native: "ಕನ್ನಡ",    flag: "🇮🇳" },
  { code: "ml",    label: "Malayalam",            native: "മലയാളം",    flag: "🇮🇳" },
  { code: "ur",    label: "Urdu",                 native: "اردو",      flag: "🇵🇰" },
  { code: "ar",    label: "Arabic",               native: "العربية",   flag: "🇸🇦" },
  { code: "fr",    label: "French",               native: "Français",  flag: "🇫🇷" },
  { code: "de",    label: "German",               native: "Deutsch",   flag: "🇩🇪" },
  { code: "es",    label: "Spanish",              native: "Español",   flag: "🇪🇸" },
  { code: "zh-CN", label: "Chinese (Simplified)", native: "中文",      flag: "🇨🇳" },
  { code: "ja",    label: "Japanese",             native: "日本語",     flag: "🇯🇵" },
  { code: "ko",    label: "Korean",               native: "한국어",     flag: "🇰🇷" },
  { code: "ru",    label: "Russian",              native: "Русский",   flag: "🇷🇺" },
  { code: "pt",    label: "Portuguese",           native: "Português", flag: "🇧🇷" },
];

const LS_LANG_KEY   = "crm_gt_lang";
const LS_SCROLL_KEY = "crm_gt_scroll";

function getActiveLang() {
  try { return localStorage.getItem(LS_LANG_KEY) || "en"; } catch { return "en"; }
}

function applyLanguage(langCode) {
  try {
    localStorage.setItem(LS_SCROLL_KEY, JSON.stringify({
      x: window.scrollX,
      y: window.scrollY,
      path: window.location.pathname + window.location.hash,
    }));
    localStorage.setItem(LS_LANG_KEY, langCode);
  } catch {}

  if (langCode === "en") {
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}`;
  } else {
    const val = `/en/${langCode}`;
    document.cookie = `googtrans=${val}; path=/`;
    document.cookie = `googtrans=${val}; path=/; domain=${window.location.hostname}`;
  }

  window.location.reload();
}

function restoreScrollIfNeeded() {
  try {
    const raw = localStorage.getItem(LS_SCROLL_KEY);
    if (!raw) return;
    const { x, y, path } = JSON.parse(raw);
    const currentPath = window.location.pathname + window.location.hash;
    if (currentPath === path) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.scrollTo(x, y);
        localStorage.removeItem(LS_SCROLL_KEY);
      }));
    } else {
      localStorage.removeItem(LS_SCROLL_KEY);
    }
  } catch {}
}

export default function GoogleTranslateButton() {
  const [anchor, setAnchor]     = useState(null);
  const [activeLang, setActive] = useState(getActiveLang);
  const [loading, setLoading]   = useState(false);

  useEffect(() => { restoreScrollIfNeeded(); }, []);

  const open        = Boolean(anchor);
  const currentMeta = LANGUAGES.find(l => l.code === activeLang) || LANGUAGES[0];
  const displayCode = activeLang === "zh-CN" ? "ZH" : activeLang.slice(0, 2).toUpperCase();

  const handleSelect = (langCode) => {
    if (langCode === activeLang) { setAnchor(null); return; }
    setAnchor(null);
    setActive(langCode);
    setLoading(true);
    setTimeout(() => applyLanguage(langCode), 80);
  };

  return (
    <>
      <Tooltip title={`Language: ${currentMeta.label}`} arrow>
        <Box
          onClick={(e) => !loading && setAnchor(e.currentTarget)}
          className="notranslate"
          translate="no"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            px: 1,
            height: 28,
            borderRadius: "9999px",
            cursor: loading ? "default" : "pointer",
            background: open ? "#FFFFFF" : "transparent",
            boxShadow: open
              ? "0 1px 4px rgba(15,23,42,0.10)"
              : "none",
            transition: "all 0.15s",
            minWidth: 50,
            justifyContent: "center",
            "&:hover": loading ? {} : {
              background: "#FFFFFF",
              boxShadow: "0 1px 4px rgba(15,23,42,0.08)",
            },
          }}
        >
          {loading ? (
            <CircularProgress size={14} sx={{ color: "#6D28D9" }} />
          ) : (
            <>
              <TranslateIcon sx={{ fontSize: 15, color: "#6D28D9", flexShrink: 0 }} />
              <Typography
                sx={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: "#4C1D95",
                  lineHeight: 1,
                  letterSpacing: "0.04em",
                  userSelect: "none",
                }}
              >
                {displayCode}
              </Typography>
            </>
          )}
        </Box>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          className: "notranslate",
          translate: "no",
          component: "div",
          sx: {
            mt: 1,
            borderRadius: "16px",
            boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
            border: "1px solid #E8EDF5",
            width: 290,
            overflow: "hidden",
          },
        }}
      >
        <Box
          sx={{
            px: 2.5, py: 2,
            background: "linear-gradient(135deg,#0F172A,#1E1B4B,#312E81)",
            display: "flex", alignItems: "center", gap: 1.5,
          }}
        >
          <TranslateIcon sx={{ color: "#fff", fontSize: 20 }} />
          <Box>
            <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>Translate Interface</Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.68)", fontSize: 11 }}>Choose BizCore display language</Typography>
          </Box>
        </Box>

        <Box
          sx={{
            maxHeight: 360, overflowY: "auto", py: 0.5,
            "&::-webkit-scrollbar": { width: 4 },
            "&::-webkit-scrollbar-thumb": { background: "#CBD5E1", borderRadius: 4 },
          }}
        >
          {LANGUAGES.map((lang) => {
            const isActive = lang.code === activeLang;
            return (
              <Box
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                sx={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  px: 2.5, py: 0.9, cursor: "pointer",
                  background: isActive ? "#EEF2FF" : "transparent",
                  borderLeft: isActive ? "3px solid #4F46E5" : "3px solid transparent",
                  "&:hover": { background: isActive ? "#EEF2FF" : "#F8FAFC" },
                  transition: "background 0.12s",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                  <Typography sx={{ fontSize: 16 }}>{lang.flag}</Typography>
                  <Typography sx={{ fontSize: 13, color: "#1E293B", fontWeight: isActive ? 700 : 500 }}>
                    {lang.label}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: 12, color: isActive ? "#4F46E5" : "#94A3B8", fontWeight: isActive ? 600 : 400 }}>
                  {lang.native}
                </Typography>
              </Box>
            );
          })}
        </Box>

        <Box sx={{ px: 2.5, py: 1.2, borderTop: "1px solid #F1F5F9", background: "#FAFBFC" }}>
          <Typography sx={{ fontSize: 11, color: "#94A3B8", textAlign: "center" }}>
            Translation may not be 100% accurate
          </Typography>
        </Box>
      </Popover>
    </>
  );
}