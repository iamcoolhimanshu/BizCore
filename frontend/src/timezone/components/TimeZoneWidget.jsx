import React, { useState, useEffect, useCallback, useRef } from "react";
import { Box, Tooltip, Typography } from "@mui/material";
import timezoneService from "../services/timezoneService";
import {
  formatTimeNoSeconds,
  getOffsetLabel,
  getZoneName,
  getZoneShortLabel,
  loadPreferenceFromStorage,
  savePreferenceToStorage,
  resolvePreference,
  prefChangedEventName,
} from "../utils/timezoneUtils";
import { DEFAULT_PREFERENCE } from "../models/TimezonePreference";

/**
 * Display-only live Time Zone pill at the top-left of the global header,
 * before the search bar. Updates every second. It is purely a status widget —
 * clicking it does nothing. All Time Zone configuration happens via
 * Setup → Time Zone in NavbarFunctions.
 */
export default function TimeZoneWidget() {
  const [pref, setPref] = useState(() => resolvePreference(null, loadPreferenceFromStorage()));
  const [now, setNow] = useState(new Date());
  const mounted = useRef(true);

  const refreshPreferences = useCallback(async () => {
    try {
      const server = await timezoneService.getPreferences();
      const storage = loadPreferenceFromStorage();
      const merged = resolvePreference(server, storage);
      savePreferenceToStorage(merged);
      if (mounted.current) setPref(merged);
    } catch {
      // Backend offline — keep using storage/browser defaults.
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const initialFetch = setTimeout(() => refreshPreferences(), 0);
    const tick = setInterval(() => setNow(new Date()), 1000);
    const onChanged = () => refreshPreferences();
    window.addEventListener(prefChangedEventName(), onChanged);
    return () => {
      mounted.current = false;
      clearTimeout(initialFetch);
      clearInterval(tick);
      window.removeEventListener(prefChangedEventName(), onChanged);
    };
  }, [refreshPreferences]);

  const zone = pref.timezone || DEFAULT_PREFERENCE.timezone;
  const timeFormat = pref.timeFormat || DEFAULT_PREFERENCE.timeFormat;
  const offsetLabel = pref.offsetLabel || getOffsetLabel(zone);
  const shortLabel = getZoneShortLabel(zone);
  const city = getZoneName(zone);

  return (
    <Tooltip title={`${shortLabel} (${offsetLabel})`} arrow>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          px: 1.35,
          height: 36,
          borderRadius: "9999px",
          userSelect: "none",
          background: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
          border: "1px solid #A7F3D0",
          transition: "all 0.18s",
          flexShrink: 0,
          "&:hover": {
            background: "linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)",
            borderColor: "#34D399",
            boxShadow: "0 2px 10px rgba(16, 185, 129, 0.18)",
          },
        }}
      >
        {/* Live pulsing emerald indicator */}
        <Box
          sx={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#059669",
            boxShadow: "0 0 0 3px rgba(5, 150, 105, 0.18)",
            flexShrink: 0,
            animation: "bizTzPulse 2.4s ease-in-out infinite",
            "@keyframes bizTzPulse": {
              "0%, 100%": { boxShadow: "0 0 0 2px rgba(5, 150, 105, 0.2)" },
              "50%": { boxShadow: "0 0 0 4px rgba(5, 150, 105, 0.34)" },
            },
          }}
        />

        {/* Crisp tabular live time */}
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 800,
            color: "#064E3B",
            fontFamily: "'DM Mono', Consolas, monospace",
            letterSpacing: "0.01em",
            lineHeight: 1,
            whiteSpace: "nowrap",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatTimeNoSeconds(now, zone, timeFormat)}
        </Typography>

        {/* Subtle city tag */}
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 700,
            color: "#047857",
            whiteSpace: "nowrap",
            maxWidth: 82,
            overflow: "hidden",
            textOverflow: "ellipsis",
            lineHeight: 1,
            display: { xs: "none", xl: "inline" },
          }}
        >
          · {city}
        </Typography>
      </Box>
    </Tooltip>
  );
}