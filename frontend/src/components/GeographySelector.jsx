import React from "react";
import {
  Grid, FormControl, Select, MenuItem,
  Typography, Box, TextField, CircularProgress,
} from "@mui/material";
import PublicIcon from "@mui/icons-material/Public";
import { fieldKey } from "../hooks/useGeography";

// All lookup items are now normalized to { id, code, name } by useGeography
// so we always read item.name regardless of type (country/state/city/zone/etc.)
const DISPLAY_FIELD = "name";

const C = {
  primary: "#1A73E8",
  primaryLight: "#E8F0FE",
  border: "#DADCE0",
  text: "#202124",
  textSub: "#5F6368",
};

const selectSx = {
  borderRadius: "8px",
  background: "#fff",
  fontSize: "13.5px",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: C.border },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#90CAF9" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: C.primary, borderWidth: "2px",
  },
  "& .MuiSelect-select": {
    padding: "8px 12px",
    fontSize: "13.5px",
    color: C.text,
    minHeight: "unset !important",
  },
  "&.Mui-disabled": {
    background: "#F8F9FA",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#ECECEC" },
  },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: "10px",
      boxShadow: "0 8px 24px rgba(0,0,0,.16)",
      border: `1px solid ${C.border}`,
      mt: 0.5,
      "& .MuiMenuItem-root": {
        fontSize: "13.5px",
        py: 0.9,
        borderRadius: "6px",
        mx: 0.5,
        my: "1px",
        color: C.text,
        "&:hover": { background: C.primaryLight, color: C.primary },
        "&.Mui-selected": {
          background: C.primaryLight,
          color: C.primary,
          fontWeight: 600,
          "&:hover": { background: "#D2E3FC" },
        },
      },
    },
  },
};

const Lbl = ({ children }) => (
  <Typography
    sx={{
      fontSize: "11.5px",
      color: C.textSub,
      fontWeight: 600,
      mb: "4px",
      letterSpacing: ".02em",
      textTransform: "uppercase",
    }}
  >
    {children}
  </Typography>
);


export default function GeographySelector({
  geo,
  label = "Geography",
  disabled = false,
  size = "small",
  gridProps = { xs: 12, sm: 6, md: 3 },
  levels,
}) {
  if (!geo) return null;

  const { fieldDefs, defLoading, values, options, setValue } = geo;

  if (defLoading) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 2 }}>
        <CircularProgress size={16} />
        <Typography sx={{ fontSize: 13, color: C.textSub }}>Loading geography fields…</Typography>
      </Box>
    );
  }

  if (!fieldDefs || fieldDefs.length === 0) return null;

  const activeDefs = levels && levels.length > 0
    ? fieldDefs.filter((f) => {
        const k = fieldKey(f).toLowerCase();
        const lk = (f.lookup || "").toLowerCase().trim();
        const nm = (f.name || "").toLowerCase().trim();
        return levels.some((lvl) => {
          const l = lvl.toLowerCase().trim();
          return k === l || lk === l || nm === l;
        });
      })
    : fieldDefs;

  return (
    <Box
      sx={{
        border: `1px solid ${C.border}`,
        borderRadius: "12px",
        background: "#FAFBFD",
        p: 2,
        mt: 1,
      }}
    >
      {/* Header */}
      {label && (
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: "8px",
              background: C.primaryLight,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <PublicIcon sx={{ color: C.primary, fontSize: 16 }} />
          </Box>
          <Typography
            sx={{
              fontSize: "11px",
              fontWeight: 800,
              color: C.primary,
              letterSpacing: ".08em",
              textTransform: "uppercase",
            }}
          >
            {label}
          </Typography>
        </Box>
      )}

      <Grid container spacing={2}>
        {activeDefs.map((fieldDef) => {
          const key = fieldKey(fieldDef);
          const val = values[key] || "";

          if (fieldDef.freefield) {
            return (
              <Grid item key={key} {...gridProps}>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  <Lbl>{fieldDef.name}</Lbl>
                  <TextField
                    size={size}
                    disabled={disabled}
                    value={val}
                    onChange={e => setValue(key, e.target.value)}
                    placeholder={`Enter ${fieldDef.name}`}
                    inputProps={{ style: { fontSize: "13.5px", padding: "8px 12px" } }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "8px",
                        background: "#fff",
                        "& fieldset": { borderColor: C.border },
                        "&:hover fieldset": { borderColor: "#90CAF9" },
                        "&.Mui-focused fieldset": { borderColor: C.primary, borderWidth: "2px" },
                      },
                    }}
                  />
                </Box>
              </Grid>
            );
          }

          const lk = (fieldDef.lookup || "").toLowerCase();
          const nameField = DISPLAY_FIELD;
          const list = options[key] || [];

          return (
            <Grid item key={key} {...gridProps}>
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Lbl>{fieldDef.name}</Lbl>
                <FormControl
                  fullWidth
                  size={size}
                  disabled={disabled || list.length === 0}
                >
                  <Select
                    value={val}
                    displayEmpty
                    onChange={e => setValue(key, e.target.value)}
                    sx={selectSx}
                    MenuProps={menuProps}
                    renderValue={selected => {
                      if (!selected) {
                        return (
                          <span style={{ color: "#9AA0A6", fontSize: "13.5px" }}>
                            Select {fieldDef.name}
                          </span>
                        );
                      }
                      const found = list.find(i =>
                        String(i.id) === String(selected) ||
                        String(i.code).toLowerCase() === String(selected).toLowerCase() ||
                        String(i.name).toLowerCase() === String(selected).toLowerCase()
                      );
                      return found ? found[nameField] : selected;
                    }}
                  >
                    <MenuItem value="">
                      <em style={{ color: C.textSub }}>— Select {fieldDef.name} —</em>
                    </MenuItem>
                    {list.map(item => (
                      <MenuItem key={item.id} value={String(item.id)}>
                        {item[nameField]}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}