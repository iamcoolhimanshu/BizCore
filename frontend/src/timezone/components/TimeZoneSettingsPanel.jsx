import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Box, Typography, Autocomplete, TextField, Button, Chip, Snackbar, Alert,
  CircularProgress,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SaveIcon from "@mui/icons-material/Save";
import ScheduleIcon from "@mui/icons-material/Schedule";
import EventIcon from "@mui/icons-material/Event";
import PublicIcon from "@mui/icons-material/Public";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckIcon from "@mui/icons-material/Check";
import timezoneService from "../services/timezoneService";
import { DATE_FORMATS, TIME_FORMATS, FIRST_DAY_OPTIONS } from "../constants/timezones";
import {
  getAllTimeZoneIds,
  getCommonTimeZones,
  getUtcOffset,
  getOffsetLabel,
  getZoneName,
  getZoneFlag,
  formatTime,
  formatDate,
  formatLongDate,
  loadPreferenceFromStorage,
  savePreferenceToStorage,
  resolvePreference,
  notifyPreferenceChanged,
} from "../utils/timezoneUtils";

const GRADIENT = "linear-gradient(135deg,#1E1B4B 0%,#4F46E5 45%,#7C3AED 75%,#DB2777 100%)";

function FieldLabel({ children }) {
  return (
    <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.07em", mb: 0.9 }}>
      {children}
    </Typography>
  );
}

/**
 * Reusable Time Zone preferences panel — embedded inside the header modal.
 */
export default function TimeZoneSettingsPanel({ onSaved }) {
  const [pref, setPref] = useState(() => resolvePreference(null, loadPreferenceFromStorage()));
  const [zones, setZones] = useState([]);
  const [now, setNow] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });
  const mounted = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [serverPref, zoneList] = await Promise.all([
        timezoneService.getPreferences().catch(() => null),
        timezoneService.getZones(false).catch(() => null),
      ]);

      let allZones;
      if (zoneList && Array.isArray(zoneList) && zoneList.length > 0) {
        allZones = zoneList;
      } else {
        allZones = getAllTimeZoneIds().map((id) => ({
          id, name: getZoneName(id), region: "—",
          utcOffset: getUtcOffset(id), offsetLabel: getOffsetLabel(id),
          label: `${getZoneName(id)} (${getOffsetLabel(id)})`, common: false,
        }));
      }
      const merged = resolvePreference(serverPref, loadPreferenceFromStorage());
      if (mounted.current) {
        setPref(merged);
        setZones(allZones);
        savePreferenceToStorage(merged);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load();
    const tick = setInterval(() => setNow(new Date()), 1000);
    return () => {
      mounted.current = false;
      clearInterval(tick);
    };
  }, [load]);

  const zoneOptions = useMemo(() => {
    const common = getCommonTimeZones();
    const sorted = [...zones].sort((a, b) => {
      const sa = common.some((t) => t.id === a.id) ? 0 : 1;
      const sb = common.some((t) => t.id === b.id) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return (a.name || a.id).localeCompare(b.name || b.id);
    });
    return sorted;
  }, [zones]);

  const selectedZoneObj = useMemo(() => {
    return (
      zones.find((z) => z.id === pref.timezone) || {
        id: pref.timezone,
        name: getZoneName(pref.timezone),
        region: "—",
        offsetLabel: pref.offsetLabel || getOffsetLabel(pref.timezone),
        utcOffset: pref.utcOffset || getUtcOffset(pref.timezone),
      }
    );
  }, [zones, pref.timezone, pref.offsetLabel, pref.utcOffset]);

  const zone = pref.timezone || "Asia/Kolkata";

  const setZone = (id, label) => {
    setPref((p) => ({
      ...p,
      timezone: id,
      timezoneLabel: label || getZoneName(id),
      utcOffset: getUtcOffset(id),
      offsetLabel: getOffsetLabel(id),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await timezoneService.savePreferences({
        userId: pref.userId,
        timezone: zone,
        dateFormat: pref.dateFormat,
        timeFormat: pref.timeFormat,
        firstDayOfWeek: pref.firstDayOfWeek,
      });
      const merged = resolvePreference(saved, pref);
      savePreferenceToStorage(merged);
      setPref(merged);
      notifyPreferenceChanged();
      setSnack({ open: true, msg: "Time Zone preferences saved!", severity: "success" });
      if (onSaved) onSaved(merged);
    } catch (e) {
      const msg = e?.response?.data?.error || "Failed to save preferences. Please try again.";
      setSnack({ open: true, msg, severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const commonZones = getCommonTimeZones();
  const previewTime = formatTime(now, zone, pref.timeFormat);
  const longDate = formatLongDate(now, zone);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.6 }}>
      {/* ── LIVE PREVIEW ── */}
      <Box
        sx={{
          borderRadius: "20px",
          background: GRADIENT,
          p: { xs: 2.4, md: 3.2 },
          position: "relative",
          overflow: "hidden",
          color: "#fff",
          boxShadow: "0 14px 36px rgba(79,70,229,0.35)",
        }}
      >
        <Box sx={{ position: "absolute", top: -45, right: -30, width: 170, height: 170, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
        <Box sx={{ position: "absolute", bottom: -65, right: 95, width: 130, height: 130, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.4, position: "relative", zIndex: 1 }}>
          <ScheduleIcon sx={{ fontSize: 15, color: "rgba(255,255,255,0.75)" }} />
          <Typography sx={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.82)", textTransform: "uppercase", letterSpacing: "0.12em" }}>
            Live Preview
          </Typography>
        </Box>

        <Typography sx={{ fontSize: { xs: 42, md: 60 }, fontWeight: 900, fontFamily: "'DM Mono', Consolas, monospace", letterSpacing: "0.02em", lineHeight: 1, position: "relative", zIndex: 1 }}>
          {previewTime}
        </Typography>
        <Typography sx={{ fontSize: { xs: 14.5, md: 17 }, fontWeight: 700, color: "rgba(255,255,255,0.92)", mt: 1 }}>
          {longDate}
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.8, position: "relative", zIndex: 1 }}>
          <Chip icon={<PublicIcon sx={{ fontSize: 13, color: "rgba(255,255,255,0.9)" }} />} label={`${getZoneFlag(zone)} ${getZoneName(zone)}`} size="small" sx={{ background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, fontSize: 11, border: "1px solid rgba(255,255,255,0.26)", fontFamily: "inherit", "& .MuiChip-label": { px: 1.2 } }} />
          <Chip label={`Offset ${pref.offsetLabel || getOffsetLabel(zone)}`} size="small" sx={{ background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, fontSize: 11, border: "1px solid rgba(255,255,255,0.26)", "& .MuiChip-label": { px: 1.2 } }} />
          <Chip label={`${pref.dateFormat}`} size="small" sx={{ background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, fontSize: 11, fontFamily: "monospace", border: "1px solid rgba(255,255,255,0.26)", "& .MuiChip-label": { px: 1.2 } }} />
          <Chip label={pref.timeFormat === "24" ? "24-hour" : "12-hour"} size="small" sx={{ background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, fontSize: 11, border: "1px solid rgba(255,255,255,0.26)", "& .MuiChip-label": { px: 1.2 } }} />
        </Box>
      </Box>

      {/* ── CURRENT TIME ZONE ── */}
      <Box>
        <FieldLabel>🌐 Current Time Zone</FieldLabel>
        <Autocomplete
          value={selectedZoneObj}
          options={zoneOptions}
          getOptionLabel={(opt) => opt?.label || `${getZoneName(opt?.id)} (${getOffsetLabel(opt?.id)})`}
          onChange={(_, val) => {
            if (val?.id) setZone(val.id, val.name);
          }}
          isOptionEqualToValue={(opt, val) => opt?.id === val?.id}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Search time zone..."
              variant="outlined"
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "13px",
                  background: "#fff",
                  py: 0.3,
                  "& fieldset": { borderColor: "#E2E8F0" },
                  "&:hover fieldset": { borderColor: "#C7D2FE" },
                  "&.Mui-focused fieldset": { borderColor: "#4F46E5", borderWidth: 1.5 },
                  "&.Mui-focused": { boxShadow: "0 0 0 4px rgba(99,102,241,0.12)" },
                },
              }}
            />
          )}
          renderOption={(props, opt) => (
            <Box component="li" {...props} sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.6, py: 0.9 }}>
              <Box sx={{ fontSize: 17, width: 24, textAlign: "center" }}>{getZoneFlag(opt.id)}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>{opt.name || getZoneName(opt.id)}</Typography>
                <Typography sx={{ fontSize: 11, color: "#94A3B8" }}>{opt.id}</Typography>
              </Box>
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#6366F1", fontFamily: "monospace", background: "#EEF2FF", px: 0.8, py: 0.3, borderRadius: "6px" }}>
                {opt.offsetLabel || getOffsetLabel(opt.id)}
              </Typography>
            </Box>
          )}
        />
      </Box>

      {/* ── COMMON TIME ZONES ── */}
      <Box>
        <FieldLabel>⭐ Common Time Zones</FieldLabel>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
          {commonZones.map((z) => {
            const active = z.id === zone;
            return (
              <Chip
                key={z.id}
                label={`${getZoneFlag(z.id)} ${z.name}`}
                size="small"
                onClick={() => setZone(z.id, z.name)}
                sx={{
                  cursor: "pointer",
                  background: active ? "linear-gradient(120deg,#4F46E5,#7C3AED)" : "#fff",
                  color: active ? "#fff" : "#475569",
                  border: active ? "1px solid transparent" : "1px solid #E2E8F0",
                  fontWeight: 700,
                  fontSize: 11.5,
                  height: 30,
                  px: 0.4,
                  boxShadow: active ? "0 5px 14px rgba(124,58,237,0.35)" : "0 1px 3px rgba(0,0,0,0.05)",
                  transition: "all 0.16s",
                  "&:hover": {
                    transform: "translateY(-1px)",
                    boxShadow: active ? "0 7px 16px rgba(124,58,237,0.42)" : "0 4px 12px rgba(0,0,0,0.09)",
                    borderColor: active ? "transparent" : "#C7D2FE",
                  },
                  "& .MuiChip-label": { px: 1.2 },
                }}
              />
            );
          })}
        </Box>
      </Box>

      {/* ── DATE / TIME / WEEK ── */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 2.2 }}>
        {/* Date Format */}
        <Box>
          <FieldLabel>📅 Date Format</FieldLabel>
          <Autocomplete
            value={{ value: pref.dateFormat, label: pref.dateFormat }}
            options={DATE_FORMATS.map((f) => ({ value: f, label: f }))}
            getOptionLabel={(opt) => opt.label}
            onChange={(_, val) => val && setPref((p) => ({ ...p, dateFormat: val.value }))}
            isOptionEqualToValue={(opt, val) => opt.value === val.value}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": { borderRadius: "13px", background: "#fff", "& fieldset": { borderColor: "#E2E8F0" }, "&.Mui-focused fieldset": { borderColor: "#4F46E5", borderWidth: 1.5 }, "&.Mui-focused": { boxShadow: "0 0 0 4px rgba(99,102,241,0.12)" } },
                }}
              />
            )}
            renderOption={(props, opt) => (
              <Box component="li" {...props} sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.6, py: 0.8 }}>
                <CalendarMonthIcon sx={{ fontSize: 16, color: "#94A3B8" }} />
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E293B", fontFamily: "monospace" }}>{opt.label}</Typography>
                </Box>
                <Typography sx={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>{formatDate(now, zone, opt.value)}</Typography>
              </Box>
            )}
          />
        </Box>

        {/* Time Format */}
        <Box>
          <FieldLabel>🕐 Time Format</FieldLabel>
          <Box sx={{ display: "flex", gap: 0.6, p: 0.6, background: "#F1F5F9", borderRadius: "13px", border: "1px solid #E2E8F0" }}>
            {TIME_FORMATS.map((tf) => {
              const active = pref.timeFormat === tf.value;
              return (
                <Box
                  key={tf.value}
                  onClick={() => setPref((p) => ({ ...p, timeFormat: tf.value }))}
                  sx={{
                    flex: 1, textAlign: "center", py: 1, borderRadius: "9px", cursor: "pointer",
                    fontWeight: 800, fontSize: 12.5, transition: "all 0.16s",
                    background: active ? "linear-gradient(120deg,#4F46E5,#7C3AED)" : "transparent",
                    color: active ? "#fff" : "#64748B",
                    boxShadow: active ? "0 4px 12px rgba(124,58,237,0.35)" : "none",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 0.6,
                  }}
                >
                  {active && <CheckIcon sx={{ fontSize: 14 }} />}
                  {tf.label}
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* First Day of Week */}
        <Box>
          <FieldLabel>🗓️ First Day of Week</FieldLabel>
          <Autocomplete
            value={FIRST_DAY_OPTIONS.find((f) => f.value === pref.firstDayOfWeek) || FIRST_DAY_OPTIONS[0]}
            options={FIRST_DAY_OPTIONS}
            getOptionLabel={(opt) => opt.label}
            onChange={(_, val) => val && setPref((p) => ({ ...p, firstDayOfWeek: val.value }))}
            isOptionEqualToValue={(opt, val) => opt.value === val.value}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": { borderRadius: "13px", background: "#fff", "& fieldset": { borderColor: "#E2E8F0" }, "&.Mui-focused fieldset": { borderColor: "#4F46E5", borderWidth: 1.5 }, "&.Mui-focused": { boxShadow: "0 0 0 4px rgba(99,102,241,0.12)" } },
                }}
              />
            )}
            renderOption={(props, opt) => (
              <Box component="li" {...props} sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.6, py: 0.8 }}>
                <EventIcon sx={{ fontSize: 16, color: "#94A3B8" }} />
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E293B" }}>Week starts on {opt.label}</Typography>
              </Box>
            )}
          />
        </Box>
      </Box>

      {/* ── SAVE ── */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 1.5,
          mt: 0.5,
          pt: 2.2,
          borderTop: "1px solid #E8EDF5",
          flexWrap: "wrap",
        }}
      >
        <Typography sx={{ fontSize: 11.5, color: "#94A3B8", mr: "auto", fontWeight: 500 }}>
          🌐 Stored in UTC · converted to your time zone on display
        </Typography>
        <Button
          variant="contained"
          startIcon={saving ? <CircularProgress size={15} color="inherit" /> : <SaveIcon sx={{ fontSize: 16 }} />}
          onClick={handleSave}
          disabled={saving || loading}
          sx={{
            textTransform: "none",
            fontWeight: 800,
            fontSize: 13.5,
            px: 3.5,
            py: 1.1,
            borderRadius: "12px",
            background: GRADIENT,
            boxShadow: "0 6px 18px rgba(79,70,229,0.4)",
            transition: "all 0.2s",
            "&:hover": { filter: "brightness(1.08)", boxShadow: "0 8px 24px rgba(79,70,229,0.5)", transform: "translateY(-1px)" },
          }}
        >
          {saving ? "Saving..." : "Save Preferences"}
        </Button>
      </Box>

      <Snackbar open={snack.open} autoHideDuration={3200} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} variant="filled" iconMapping={snack.severity === "success" ? { success: <CheckCircleIcon fontSize="inherit" /> } : undefined} onClose={() => setSnack((s) => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontWeight: 700 }}>
          {snack.msg}
        </Alert>
      </Snackbar>

      {loading && (
        <Box sx={{ position: "absolute", inset: 0, zIndex: 5, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(248,250,252,0.7)", borderRadius: "20px" }}>
          <CircularProgress size={32} sx={{ color: "#4F46E5" }} />
        </Box>
      )}
    </Box>
  );
}