import React, { useEffect } from "react";
import { Box, Typography, IconButton, Chip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PublicIcon from "@mui/icons-material/Public";
import TimeZoneSettingsPanel from "./TimeZoneSettingsPanel";

/**
 * Time Zone settings modal — opened from the header time widget and the
 * Set Up configuration card. A large centered modal with a blurred backdrop
 * and a premium purple/blue/pink gradient header.
 */
export default function TimeZoneSettingsModal({ open, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {/* Blurred / dimmed backdrop */}
      <Box
        onClick={onClose}
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: 1400,
          background: "rgba(15,10,35,0.55)",
          backdropFilter: "blur(7px)",
          WebkitBackdropFilter: "blur(7px)",
          animation: "tzFadeIn 0.2s ease-out",
          "@keyframes tzFadeIn": { from: { opacity: 0 }, to: { opacity: 1 } },
        }}
      />

      {/* Centered wrapper */}
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: 1401,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          p: { xs: 1.5, md: 3 },
        }}
      >
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            pointerEvents: "all",
            background: "#F8FAFC",
            borderRadius: "24px",
            width: 800,
            maxWidth: "100%",
            maxHeight: { xs: "95vh", md: "92vh" },
            overflow: "hidden",
            boxShadow: "0 40px 90px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.08) inset",
            display: "flex",
            flexDirection: "column",
            animation: "tzModalIn 0.28s cubic-bezier(0.34,1.56,0.64,1)",
            "@keyframes tzModalIn": {
              from: { opacity: 0, transform: "scale(0.94) translateY(14px)" },
              to: { opacity: 1, transform: "scale(1) translateY(0)" },
            },
          }}
        >
          {/* ── Premium gradient header ── */}
          <Box
            sx={{
              background: "linear-gradient(135deg,#312E81 0%,#4F46E5 40%,#7C3AED 72%,#DB2777 110%)",
              px: { xs: 2.5, md: 3.5 },
              py: { xs: 2, md: 2.6 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {/* Decorative orbs */}
            <Box sx={{ position: "absolute", top: -45, right: -25, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.09)" }} />
            <Box sx={{ position: "absolute", bottom: -55, left: "38%", width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.8, position: "relative", zIndex: 1 }}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: "13px",
                  background: "rgba(255,255,255,0.16)",
                  border: "1px solid rgba(255,255,255,0.28)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25)",
                  flexShrink: 0,
                }}
              >
                <PublicIcon sx={{ color: "#fff", fontSize: 24 }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: { xs: 17, md: 19 }, fontWeight: 900, color: "#fff", display: "flex", alignItems: "center", gap: 0.8 }}>
                  🌐 Time Zone Settings
                </Typography>
                <Typography sx={{ fontSize: { xs: 11.5, md: 12.5 }, color: "rgba(255,255,255,0.72)", mt: 0.3, fontWeight: 500 }}>
                  Set your local time, date & week preferences
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, position: "relative", zIndex: 1 }}>
              <Chip
                label="UTC"
                size="small"
                sx={{
                  background: "rgba(255,255,255,0.14)",
                  color: "#E0E7FF",
                  fontWeight: 800,
                  fontSize: 10.5,
                  height: 22,
                  border: "1px solid rgba(255,255,255,0.22)",
                  letterSpacing: "0.04em",
                }}
              />
              <IconButton
                onClick={onClose}
                size="small"
                aria-label="Close"
                sx={{
                  color: "rgba(255,255,255,0.8)",
                  background: "rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  width: 34,
                  height: 34,
                  "&:hover": { color: "#fff", background: "rgba(255,255,255,0.24)" },
                  transition: "all 0.18s",
                }}
              >
                <CloseIcon sx={{ fontSize: 19 }} />
              </IconButton>
            </Box>
          </Box>

          {/* ── Body ── */}
          <Box sx={{ overflowY: "auto", flex: 1, p: { xs: 2, md: 3.2 }, position: "relative" }}>
            <TimeZoneSettingsPanel onSaved={onClose} />
          </Box>
        </Box>
      </Box>
    </>
  );
}
