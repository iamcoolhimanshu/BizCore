import React from "react";
import { Box, Typography, Chip } from "@mui/material";
import PublicIcon from "@mui/icons-material/Public";
import TimeZoneSettingsPanel from "../components/TimeZoneSettingsPanel";

/**
 * Full-width Global Time Zone Settings page — accessed from Setup -> Time Zone
 * or direct navigation to /timezone-settings. Reuses TimeZoneSettingsPanel.
 */
export default function TimeZoneSettingsPage() {
  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Full-width Aurora Header Banner (matching Zone Master / Enterprise Setup style) */}
      <Box
        sx={{
          background: "linear-gradient(135deg,#312E81 0%,#4F46E5 40%,#7C3AED 72%,#DB2777 110%)",
          borderRadius: "16px",
          px: { xs: 2.5, md: 3.5 },
          py: { xs: 2.2, md: 2.8 },
          mb: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 12px 32px rgba(79, 70, 229, 0.22)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: -55,
            right: -30,
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.08)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -65,
            left: "35%",
            width: 140,
            height: 140,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
          }}
        />

        <Box sx={{ display: "flex", alignItems: "center", gap: 2, position: "relative", zIndex: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "14px",
              background: "rgba(255,255,255,0.16)",
              border: "1px solid rgba(255,255,255,0.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backdropFilter: "blur(8px)",
            }}
          >
            <PublicIcon sx={{ color: "#fff", fontSize: 26 }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: { xs: 20, md: 22 }, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>
              Time Zone Settings
            </Typography>
            <Typography sx={{ fontSize: 13, color: "rgba(255,255,255,0.85)", mt: 0.4 }}>
              Configure your global time zone, live clock preview, date format, time format, and first day of week
            </Typography>
          </Box>
        </Box>

        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Chip
            label="Stored in UTC"
            size="small"
            sx={{
              bgcolor: "rgba(255,255,255,0.18)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 12,
              border: "1px solid rgba(255,255,255,0.28)",
            }}
          />
        </Box>
      </Box>

      {/* Main Full-Width Settings Card */}
      <Box
        sx={{
          background: "#FFFFFF",
          borderRadius: "18px",
          border: "1px solid #E2E8F0",
          p: { xs: 2, sm: 3, md: 3.5 },
          boxShadow: "0 4px 20px rgba(15, 23, 42, 0.04)",
          position: "relative",
        }}
      >
        <TimeZoneSettingsPanel />
      </Box>
    </Box>
  );
}
