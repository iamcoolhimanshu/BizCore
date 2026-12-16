import React, { useState, useCallback, useEffect } from "react";
import {
  Box, Typography, Button, TextField,
  FormControl, Select, MenuItem, Autocomplete,
  IconButton, Collapse, Chip, Tooltip, Radio, RadioGroup,
  FormControlLabel, FormLabel, Checkbox, Avatar, InputAdornment, Divider,
} from "@mui/material";
import PeopleAltIcon  from "@mui/icons-material/PeopleAlt";
import BusinessIcon   from "@mui/icons-material/Business";
import TuneIcon       from "@mui/icons-material/Tune";
import AddIcon        from "@mui/icons-material/Add";
import EditIcon       from "@mui/icons-material/Edit";
import CheckIcon      from "@mui/icons-material/Check";
import CloseIcon      from "@mui/icons-material/Close";
import DeleteIcon     from "@mui/icons-material/DeleteOutline";
import GroupsIcon     from "@mui/icons-material/Groups";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import CampaignIcon   from "@mui/icons-material/Campaign";
import InventoryIcon  from "@mui/icons-material/Inventory";
import StarIcon       from "@mui/icons-material/Star";
import AssignmentIcon from "@mui/icons-material/Assignment";
import InsightsIcon   from "@mui/icons-material/Insights";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import ContactPhoneIcon from "@mui/icons-material/ContactPhone";
import SearchIcon     from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { getDropdownValues } from "../../data/dropdownService";
import { useCurrencyList }  from "../../api/useCurrency";
import CurrencyField        from "../../components/CurrencyField";
import GeographySelector    from "../../components/GeographySelector";
import { saveExtensionData, getExtensionData } from "../../api/extensionApi";
import API from "../../api/api";

// ── Shared constants ──────────────────────────────────────────────────────────
const C = {
  primary: "#4F46E5", primaryLight: "#EEF2FF",
  border: "#E2E8F0", text: "#0F172A", textSub: "#475569",
};
const SUB_PRODUCTS = ["-None-", "Basic", "Standard", "Premium", "Enterprise"];
const LEAD_SCALES  = ["Not Entered", "Small", "Medium", "Large", "Enterprise"];
const EXT_FIELD_TYPES = ["TEXT","NUMBER","EMAIL","PHONE","DATE","DATETIME","TEXTAREA","BOOLEAN"];

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
const BUSINESS_TYPES = ["-None-", "Manufacturer", "Retailer", "Service Provider", "Distributor", "Consultant", "Other"];
const INFLUENCE_LEVELS = ["-None-", "Decision Maker", "Influencer", "Evaluator", "End User", "Procurement"];
const BUYING_COMMITTEE_ROLES = ["Technical Evaluator", "Procurement", "Finance Approver", "End User", "Champion", "Executive Sponsor", "Legal", "IT"];

const AV_COLORS = ["#1A73E8", "#E8710A", "#1E8E3E", "#7B1FA2", "#D93025", "#00ACC1", "#F4511E", "#0288D1"];
const avColor = n => AV_COLORS[(n?.charCodeAt(0) || 0) % AV_COLORS.length];

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px", background: "#F8FAFC", fontSize: "13.5px", transition: "all .15s",
    "& fieldset": { borderColor: "#E2E8F0", borderWidth: "1.5px" },
    "&:hover": { background: "#FFFFFF" },
    "&:hover fieldset": { borderColor: "#A5B4FC" },
    "&.Mui-focused": { background: "#FFFFFF", boxShadow: "0 0 0 3px rgba(79,70,229,0.12)" },
    "&.Mui-focused fieldset": { borderColor: C.primary, borderWidth: "1.5px" },
    "& input": { padding: "8.5px 12px", fontSize: "13.5px", color: C.text, fontWeight: 500 },
  },
};
const selSx = {
  fontSize: "13.5px", borderRadius: "10px", background: "#F8FAFC", transition: "all .15s",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0", borderWidth: "1.5px" },
  "&:hover": { background: "#FFFFFF" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#A5B4FC" },
  "&.Mui-focused": { background: "#FFFFFF", boxShadow: "0 0 0 3px rgba(79,70,229,0.12)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.primary, borderWidth: "1.5px" },
  "& .MuiSelect-select": { padding: "8.5px 12px", fontSize: "13.5px", color: C.text, fontWeight: 500 },
};
const menuProps = {
  PaperProps: {
    sx: {
      mt: 0.75,
      borderRadius: "12px",
      boxShadow: "0 12px 32px rgba(15,23,42,.14)",
      border: "1px solid #E2E8F0",
      p: 0.5,
      "& .MuiMenuItem-root": {
        fontSize: "13px", fontWeight: 500, py: 0.95, px: 1.5, borderRadius: "8px", my: "2px", color: "#1E293B",
        "&:hover": { background: "#F1F5F9", color: C.primary },
        "&.Mui-selected": { background: "#EEF2FF", color: C.primary, fontWeight: 700 },
        "&.Mui-selected:hover": { background: "#E0E7FF" },
      },
    },
  },
};

const Lbl = ({ children, required }) => (
  <Typography sx={{ fontSize: "11px", color: C.textSub, fontWeight: 700, mb: "5px", letterSpacing: ".04em", textTransform: "uppercase" }}>
    {children}{required && <span style={{ color: "#E11D48", marginLeft: 3 }}>*</span>}
  </Typography>
);
const FField = ({ label, required, children }) => (
  <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
    <Lbl required={required}>{label}</Lbl>{children}
  </Box>
);
const TwoCol = ({ children }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", mb: "18px" }}>{children}</Box>
);
const ThreeCol = ({ children }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px", mb: "18px" }}>{children}</Box>
);
const SectionHead = ({ title, icon, color }) => (
  <Box sx={{ mt: 3, mb: 2, display: "flex", alignItems: "center", gap: 1.2 }}>
    {icon && (
      <Box sx={{ width: 26, height: 26, borderRadius: "8px", background: `${color || C.primary}15`, color: color || C.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {icon}
      </Box>
    )}
    <Typography sx={{ fontSize: "11.5px", fontWeight: 800, color: color || C.primary, letterSpacing: ".07em", textTransform: "uppercase" }}>{title}</Typography>
    <Box sx={{ flex: 1, height: "1px", background: `linear-gradient(to right, ${color || C.primary}33, transparent)`, ml: 0.5 }} />
  </Box>
);

// ── Buying Committee Row Editor ───────────────────────────────────────────────
function BuyingCommitteeEditor({ value, onChange }) {
  const parsed = (() => { try { return JSON.parse(value || "[]"); } catch { return []; } })();
  const [editing, setEditing] = useState(false);
  const [newEntry, setNewEntry] = useState({ name: "", role: "" });

  const update = (list) => onChange(JSON.stringify(list));
  const addEntry = () => {
    if (!newEntry.name.trim()) return;
    update([...parsed, { ...newEntry }]);
    setNewEntry({ name: "", role: "" });
    setEditing(false);
  };
  const remove = (i) => update(parsed.filter((_, idx) => idx !== i));

  return (
    <Box>
      {parsed.length > 0 && (
        <Box sx={{ mb: 1.5, border: "1px solid #E8F0FE", borderRadius: "10px", overflow: "hidden" }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", background: "#F8FAFF", px: 2, py: 1, borderBottom: "1px solid #E8F0FE" }}>
            <Typography sx={{ fontSize: "10px", fontWeight: 800, color: C.textSub, textTransform: "uppercase" }}>Contact</Typography>
            <Typography sx={{ fontSize: "10px", fontWeight: 800, color: C.textSub, textTransform: "uppercase" }}>Role</Typography>
            <Box />
          </Box>
          {parsed.map((entry, i) => (
            <Box key={i} sx={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", px: 2, py: 1, borderBottom: i < parsed.length - 1 ? "1px solid #F1F3F4" : "none", "&:hover": { background: "#FAFBFF" } }}>
              <Typography sx={{ fontSize: "13px", color: C.text }}>{entry.name}</Typography>
              <Chip label={entry.role || "—"} size="small" sx={{ fontSize: "11px", height: 20, background: "#E8F0FE", color: C.primary, fontWeight: 600, alignSelf: "center", width: "fit-content" }} />
              <IconButton size="small" onClick={() => remove(i)} sx={{ p: 0.3, color: "#CFD8DC", "&:hover": { color: "#D93025" } }}><CloseIcon sx={{ fontSize: 13 }} /></IconButton>
            </Box>
          ))}
        </Box>
      )}
      <Collapse in={editing}>
        <Box sx={{ background: "#F8FAFF", border: "1px solid #C5D8F8", borderRadius: "10px", p: 1.5, mb: 1.5 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 1.5, alignItems: "flex-end" }}>
            <Box>
              <Typography sx={{ fontSize: "10px", color: C.textSub, fontWeight: 700, mb: "3px", textTransform: "uppercase" }}>Name</Typography>
              <TextField size="small" fullWidth autoFocus placeholder="Contact name" value={newEntry.name}
                onChange={e => setNewEntry(p => ({ ...p, name: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && addEntry()} sx={inputSx} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "10px", color: C.textSub, fontWeight: 700, mb: "3px", textTransform: "uppercase" }}>Role</Typography>
              <FormControl fullWidth size="small">
                <Select value={newEntry.role} onChange={e => setNewEntry(p => ({ ...p, role: e.target.value }))} sx={selSx} MenuProps={menuProps} displayEmpty>
                  <MenuItem value="" disabled sx={{ fontSize: "13px", fontStyle: "italic" }}>Select role</MenuItem>
                  {BUYING_COMMITTEE_ROLES.map(r => <MenuItem key={r} value={r} sx={{ fontSize: "13px" }}>{r}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button variant="contained" size="small" onClick={addEntry} disabled={!newEntry.name.trim()}
                sx={{ textTransform: "none", borderRadius: "8px", background: C.primary, fontWeight: 700, px: 2, whiteSpace: "nowrap" }}>Add</Button>
              <Button size="small" onClick={() => { setEditing(false); setNewEntry({ name: "", role: "" }); }}
                sx={{ textTransform: "none", borderRadius: "8px", color: C.textSub, border: `1px solid ${C.border}`, px: 1.5 }}>✕</Button>
            </Box>
          </Box>
        </Box>
      </Collapse>
      {!editing && (
        <Button size="small" startIcon={<AddIcon sx={{ fontSize: 13 }} />} onClick={() => setEditing(true)}
          sx={{ textTransform: "none", fontSize: "12px", color: C.primary, border: `1px dashed ${C.primary}`, borderRadius: "8px", px: 1.5, py: 0.4, "&:hover": { background: C.primaryLight } }}>
          Add Committee Member
        </Button>
      )}
    </Box>
  );
}

// ── Lead Score Badge ──────────────────────────────────────────────────────────
function LeadScoreBadge({ score, label }) {
  if (score == null) return null;
  const color = score >= 70 ? "#D32F2F" : score >= 40 ? "#F57C00" : "#1565C0";
  const bg    = score >= 70 ? "#FFEBEE" : score >= 40 ? "#FFF8E1" : "#E3F2FD";
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1.5, background: bg, border: `2px solid ${color}`, borderRadius: "12px", px: 2, py: 1 }}>
      <Box sx={{ width: 40, height: 40, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Typography sx={{ fontSize: "14px", fontWeight: 900, color: "#fff" }}>{score}</Typography>
      </Box>
      <Box>
        <Typography sx={{ fontSize: "11px", color: C.textSub, fontWeight: 600, textTransform: "uppercase", letterSpacing: ".05em" }}>Lead Score</Typography>
        <Typography sx={{ fontSize: "14px", fontWeight: 800, color }}>{label || (score >= 70 ? "Hot Lead" : score >= 40 ? "Warm Lead" : "Cold Lead")}</Typography>
      </Box>
    </Box>
  );
}

// ── Extension: single field input renderer ────────────────────────────────────
function ExtFieldInput({ field, value, onChange }) {
  const common = { size: "small", fullWidth: true, sx: inputSx };
  switch (field.type) {
    case "TEXTAREA":
      return (
        <TextField {...common} multiline minRows={3}
          value={value || ""} onChange={e => onChange(field.key, e.target.value)}
          sx={{ ...inputSx, "& .MuiOutlinedInput-root": { ...inputSx["& .MuiOutlinedInput-root"], "& textarea": { padding: "8px 12px", fontSize: "13.5px" } } }}
        />
      );
    case "BOOLEAN":
      return (
        <Box sx={{ display: "flex", alignItems: "center", height: 37 }}>
          <input type="checkbox"
            checked={value === true || value === "true"}
            onChange={e => onChange(field.key, e.target.checked ? "true" : "false")}
            style={{ width: 16, height: 16, accentColor: C.primary, cursor: "pointer" }} />
        </Box>
      );
    case "DATE":
      return <TextField {...common} type="date" value={value || ""} onChange={e => onChange(field.key, e.target.value)} InputLabelProps={{ shrink: true }} />;
    case "DATETIME":
      return <TextField {...common} type="datetime-local" value={value || ""} onChange={e => onChange(field.key, e.target.value)} InputLabelProps={{ shrink: true }} />;
    case "NUMBER":
      return <TextField {...common} type="number" value={value || ""} onChange={e => onChange(field.key, e.target.value)} />;
    default:
      return (
        <TextField {...common}
          type={field.type === "EMAIL" ? "email" : field.type === "PHONE" ? "tel" : "text"}
          value={value || ""} onChange={e => onChange(field.key, e.target.value)} />
      );
  }
}

// ── Extension: one fieldset block ─────────────────────────────────────────────
function ExtFieldset({ fs, values, onValueChange, onRename, onDelete, onAddField, onDeleteField }) {
  const [editingName, setEditingName] = useState(false);
  const [nameVal, setNameVal]         = useState(fs.name);
  const [addingField, setAddingField] = useState(false);
  const [newField, setNewField]       = useState({ label: "", type: "TEXT" });

  const commitRename = () => {
    if (nameVal.trim()) onRename(fs.id, nameVal.trim());
    setEditingName(false);
  };
  const commitAdd = () => {
    if (!newField.label.trim()) return;
    onAddField(fs.id, newField);
    setNewField({ label: "", type: "TEXT" });
    setAddingField(false);
  };

  return (
    <Box sx={{ border: "1.5px solid #1A73E830", borderRadius: "12px", overflow: "hidden", mb: 2 }}>
      <Box sx={{ background: "#1A73E80D", borderBottom: "1px solid #1A73E825", px: 2, py: 1.2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
          {editingName ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
              <TextField
                size="small" autoFocus value={nameVal}
                onChange={e => setNameVal(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") commitRename(); if (e.key === "Escape") { setEditingName(false); setNameVal(fs.name); } }}
                sx={{ ...inputSx, maxWidth: 240 }}
              />
              <IconButton size="small" onClick={commitRename} sx={{ color: C.primary }}><CheckIcon sx={{ fontSize: 16 }} /></IconButton>
              <IconButton size="small" onClick={() => { setEditingName(false); setNameVal(fs.name); }}><CloseIcon sx={{ fontSize: 16, color: "#9AA0A6" }} /></IconButton>
            </Box>
          ) : (
            <>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: C.primary, letterSpacing: ".07em", textTransform: "uppercase" }}>{fs.name}</Typography>
              <Chip label={`${fs.fields.length} field${fs.fields.length !== 1 ? "s" : ""}`} size="small"
                sx={{ fontSize: "10px", height: 18, background: "#E8F0FE", color: C.primary, fontWeight: 700, "& .MuiChip-label": { px: 1 } }} />
              <IconButton size="small" onClick={() => setEditingName(true)} sx={{ p: 0.3, color: "#9AA0A6", "&:hover": { color: C.primary } }}>
                <EditIcon sx={{ fontSize: 13 }} />
              </IconButton>
            </>
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <Button size="small" onClick={() => setAddingField(true)}
            sx={{ textTransform: "none", fontSize: "11px", color: C.primary, border: `1px dashed ${C.primary}`, borderRadius: "7px", px: 1.2, py: 0.3, minWidth: 0, "&:hover": { background: "#E8F0FE" } }}>
            + Add Field
          </Button>
          <Tooltip title="Delete fieldset">
            <IconButton size="small" onClick={() => onDelete(fs.id)}
              sx={{ p: 0.4, color: "#CFD8DC", "&:hover": { color: "#D93025", background: "#FEF2F2" }, borderRadius: "6px" }}>
              <DeleteIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box sx={{ p: 2 }}>
        <Collapse in={addingField}>
          <Box sx={{ background: "#F8FAFF", border: "1px solid #C5D8F8", borderRadius: "10px", p: 1.5, mb: 2 }}>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 150px auto", gap: 1.5, alignItems: "flex-end" }}>
              <Box>
                <Typography sx={{ fontSize: "10px", color: C.textSub, fontWeight: 700, mb: "3px", textTransform: "uppercase" }}>Field Label</Typography>
                <TextField size="small" fullWidth autoFocus placeholder="e.g. Budget, Lead ID..."
                  value={newField.label}
                  onChange={e => setNewField(p => ({ ...p, label: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && commitAdd()}
                  sx={inputSx} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "10px", color: C.textSub, fontWeight: 700, mb: "3px", textTransform: "uppercase" }}>Type</Typography>
                <FormControl fullWidth size="small">
                  <Select value={newField.type} onChange={e => setNewField(p => ({ ...p, type: e.target.value }))} sx={selSx} MenuProps={menuProps}>
                    {EXT_FIELD_TYPES.map(t => <MenuItem key={t} value={t} sx={{ fontSize: "13px" }}>{t}</MenuItem>)}
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ display: "flex", gap: 1, pb: "1px" }}>
                <Button variant="contained" size="small" onClick={commitAdd} disabled={!newField.label.trim()}
                  sx={{ textTransform: "none", borderRadius: "8px", background: C.primary, fontWeight: 700, px: 2, whiteSpace: "nowrap" }}>
                  Add
                </Button>
                <Button size="small" onClick={() => { setAddingField(false); setNewField({ label: "", type: "TEXT" }); }}
                  sx={{ textTransform: "none", borderRadius: "8px", color: C.textSub, border: `1px solid ${C.border}`, px: 1.5 }}>
                  ✕
                </Button>
              </Box>
            </Box>
          </Box>
        </Collapse>

        {fs.fields.length > 0 ? (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: "16px" }}>
            {fs.fields.map(field => (
              <Box key={field.key}
                sx={{ display: "flex", flexDirection: "column", ...(field.type === "TEXTAREA" ? { gridColumn: "1 / -1" } : {}) }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: "4px" }}>
                  <Typography sx={{ fontSize: "11px", color: C.textSub, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>
                    {field.label}
                    <Chip label={field.type} size="small"
                      sx={{ ml: 0.8, fontSize: "9px", height: 15, background: "#F1F3F4", color: C.textSub, "& .MuiChip-label": { px: 0.8 }, fontWeight: 600 }} />
                  </Typography>
                  <IconButton size="small" onClick={() => onDeleteField(fs.id, field.key)}
                    sx={{ p: 0.2, color: "#CFD8DC", "&:hover": { color: "#D93025" } }}>
                    <CloseIcon sx={{ fontSize: 13 }} />
                  </IconButton>
                </Box>
                <ExtFieldInput field={field} value={values[field.key]} onChange={onValueChange} />
              </Box>
            ))}
          </Box>
        ) : !addingField && (
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Typography sx={{ fontSize: "12px", color: "#9AA0A6" }}>No fields yet — click <b>+ Add Field</b></Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ── Extension: full section ───────────────────────────────────────────────────
const EXT_STORAGE_KEY = "ext_fieldsets_LEADS";

function StudioExtensionSection({ recordId }) {
  const [fieldsets, setFieldsets] = useState(() => {
    try { return JSON.parse(localStorage.getItem(EXT_STORAGE_KEY)) || []; }
    catch { return []; }
  });
  const [values, setValues]         = useState({});
  const [saving, setSaving]         = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [addingFS, setAddingFS]     = useState(false);
  const [newFSName, setNewFSName]   = useState("");

  useEffect(() => { localStorage.setItem(EXT_STORAGE_KEY, JSON.stringify(fieldsets)); }, [fieldsets]);
  useEffect(() => {
    if (!recordId) return;
    getExtensionData("LEADS", recordId).then(data => { if (data) setValues(data); }).catch(() => {});
  }, [recordId]);

  const totalFields = fieldsets.reduce((s, fs) => s + fs.fields.length, 0);
  const addFieldset = () => {
    if (!newFSName.trim()) return;
    setFieldsets(prev => [...prev, { id: "fs_" + Date.now(), name: newFSName.trim(), fields: [] }]);
    setNewFSName(""); setAddingFS(false);
  };
  const renameFieldset = useCallback((fsId, name) => { setFieldsets(prev => prev.map(fs => fs.id === fsId ? { ...fs, name } : fs)); }, []);
  const deleteFieldset = useCallback((fsId) => {
    setFieldsets(prev => {
      const removed = prev.find(f => f.id === fsId);
      if (removed) setValues(v => { const n = { ...v }; removed.fields.forEach(f => delete n[f.key]); return n; });
      return prev.filter(fs => fs.id !== fsId);
    });
  }, []);
  const addField = useCallback((fsId, nf) => {
    const key = "ext_" + nf.label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "") + "_" + Date.now();
    setFieldsets(prev => prev.map(fs => fs.id === fsId ? { ...fs, fields: [...fs.fields, { key, label: nf.label, type: nf.type }] } : fs));
  }, []);
  const deleteField = useCallback((fsId, fieldKey) => {
    setFieldsets(prev => prev.map(fs => fs.id === fsId ? { ...fs, fields: fs.fields.filter(f => f.key !== fieldKey) } : fs));
    setValues(prev => { const n = { ...prev }; delete n[fieldKey]; return n; });
  }, []);
  const handleValueChange = useCallback((key, val) => { setValues(prev => ({ ...prev, [key]: val })); }, []);

  const handleSave = async () => {
    if (!recordId) { setSaveStatus("err"); setTimeout(() => setSaveStatus(null), 3000); return; }
    setSaving(true);
    try {
      await saveExtensionData("LEADS", recordId, { ...values, __ext_schema__: JSON.stringify(fieldsets) });
      setSaveStatus("ok");
    } catch { setSaveStatus("err"); }
    finally { setSaving(false); setTimeout(() => setSaveStatus(null), 3000); }
  };

  return (
    <Box id="ext-section-LEADS" sx={{ mt: 2, borderTop: "2px dashed #1A73E8", pt: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <TuneIcon sx={{ fontSize: 15, color: C.primary }} />
          <Typography sx={{ fontSize: "11px", fontWeight: 800, color: C.primary, letterSpacing: ".08em", textTransform: "uppercase" }}>Studio Extensions</Typography>
          {totalFields > 0 && (
            <Chip label={`${fieldsets.length} group${fieldsets.length !== 1 ? "s" : ""} · ${totalFields} field${totalFields !== 1 ? "s" : ""}`} size="small"
              sx={{ fontSize: "10px", height: 18, background: "#E8F0FE", color: C.primary, fontWeight: 700, "& .MuiChip-label": { px: 1 } }} />
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          {saveStatus === "ok"  && <Typography sx={{ fontSize: "11px", color: "#2E7D32", fontWeight: 600 }}>✓ Saved</Typography>}
          {saveStatus === "err" && <Typography sx={{ fontSize: "11px", color: "#D93025", fontWeight: 600 }}>{recordId ? "Save failed" : "Save the lead first"}</Typography>}
          {totalFields > 0 && (
            <Button size="small" variant="contained" onClick={handleSave} disabled={saving}
              sx={{ textTransform: "none", fontSize: "11.5px", background: C.primary, borderRadius: "8px", fontWeight: 700, px: 2, py: 0.5 }}>
              {saving ? "Saving…" : "Save Extensions"}
            </Button>
          )}
          <Button size="small" onClick={() => setAddingFS(true)} startIcon={<AddIcon sx={{ fontSize: 13 }} />}
            sx={{ textTransform: "none", fontSize: "12px", color: C.primary, border: `1px dashed ${C.primary}`, borderRadius: "8px", px: 1.5, py: 0.4, "&:hover": { background: "#E8F0FE" } }}>
            Add Fieldset
          </Button>
        </Box>
      </Box>
      <Collapse in={addingFS}>
        <Box sx={{ background: "#F8FAFF", border: "1px solid #C5D8F8", borderRadius: "10px", p: 2, mb: 2 }}>
          <Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.primary, mb: 1, textTransform: "uppercase", letterSpacing: ".05em" }}>Fieldset Name</Typography>
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <TextField size="small" autoFocus fullWidth placeholder="e.g. Lead Qualification, Budget Details..."
              value={newFSName} onChange={e => setNewFSName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") addFieldset(); if (e.key === "Escape") { setAddingFS(false); setNewFSName(""); } }}
              sx={inputSx} />
            <Button variant="contained" size="small" onClick={addFieldset} disabled={!newFSName.trim()}
              sx={{ textTransform: "none", borderRadius: "8px", background: C.primary, fontWeight: 700, px: 2.5, whiteSpace: "nowrap" }}>Create</Button>
            <Button size="small" onClick={() => { setAddingFS(false); setNewFSName(""); }}
              sx={{ textTransform: "none", borderRadius: "8px", color: C.textSub, border: `1px solid ${C.border}`, px: 1.5 }}>Cancel</Button>
          </Box>
        </Box>
      </Collapse>
      {fieldsets.length > 0 ? (
        fieldsets.map(fs => (
          <ExtFieldset key={fs.id} fs={fs} values={values} onValueChange={handleValueChange}
            onRename={renameFieldset} onDelete={deleteFieldset} onAddField={addField} onDeleteField={deleteField} />
        ))
      ) : !addingFS && (
        <Box sx={{ textAlign: "center", py: 4, border: "1.5px dashed #1A73E830", borderRadius: "12px" }}>
          <TuneIcon sx={{ fontSize: 36, color: "#CFD8DC", mb: 1 }} />
          <Typography sx={{ fontSize: "13px", color: "#9AA0A6", fontWeight: 600 }}>No fieldsets yet</Typography>
          <Typography sx={{ fontSize: "12px", color: "#BDC1C6", mt: 0.5 }}>
            Click <b style={{ color: C.primary }}>+ Add Fieldset</b> to create a named group of fields
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function LeadsForm({
  form, setForm, editMode,
  bulkQueue, bulkQueueIndex, setBulkQueueIndex, setBulkQueue,
  productList, owners,
  onSave, onCancel, onAddOwner,
  geo,
  OwnerDropdown, DeleteConfirmDialog, Snack,
  deleteConfirm, setDeleteConfirm, confirmDelete,
  notify, setNotify,
}) {
  const LEAD_STATUSES          = getDropdownValues("LEAD_STATUS");
  const GENDERS                = getDropdownValues("GENDER");
  const REQUEST_TYPES          = getDropdownValues("REQUEST_TYPE");
  const NO_OF_EMPLOYEES_OPTS   = getDropdownValues("NO_OF_EMPLOYEES");
  const QUALIFICATION_STATUSES = getDropdownValues("QUALIFICATION_STATUS");
  const INDUSTRIES             = getDropdownValues("INDUSTRY");

  // ── Lead Source: master API with centralized JSON fallback ──────────────────
  const [LEAD_SOURCES, setLeadSources] = useState(() => getDropdownValues("LEAD_SOURCE"));
  useEffect(() => {
    API.get("/leadsource/master/values/lead-source")
      .then(r => { if (Array.isArray(r.data) && r.data.length > 0) setLeadSources(r.data); })
      .catch(() => {});
  }, []);

  // ── Business Unit: dedicated Business Unit API ───────────────────────────────
  const [BUSINESS_UNITS, setBusinessUnits] = useState([]);
  useEffect(() => {
    API.get("/BusinessUnit")
      .then(r => {
        const list = Array.isArray(r.data) ? r.data : [];
        const names = [...new Set(
          list
            .filter(bu => (bu.status || "Active").toLowerCase() === "active")
            .map(bu => bu.buName)
            .filter(Boolean)
        )];
        setBusinessUnits(names);
      })
      .catch(() => setBusinessUnits([]));
  }, []);

  // ── Company list from backend ──────────────────────────────────────────────
  const [companyOptions, setCompanyOptions] = useState([]);
  const [companyOptionsLoading, setCompanyOptionsLoading] = useState(true);
  useEffect(() => {
    API.get("/Company")
      .then(r => {
        const names = (r.data || []).map(c => c.company_name).filter(Boolean);
        setCompanyOptions(names);
      })
      .catch(() => setCompanyOptions([]))
      .finally(() => setCompanyOptionsLoading(false));
  }, []);

  // ── Currency ───────────────────────────────────────────────────────────────
  const { currencies } = useCurrencyList();
  const baseCurrency = currencies.find(c => c.isBase)?.code || "INR";

  const ch  = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const _accountId    = localStorage.getItem("accountId") || "";
  const _isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
  const isAdminUser   = _isSuperAdmin || _accountId === "0" || _accountId === "1";
  const isSetupMode   = localStorage.getItem("setupMode") === "true";
  const showExtension = isAdminUser && isSetupMode;

  const isB2B = ["Direct", "Referral Partner", "Channel Partner"].includes(form.lead_category);
  const isB2C = false; // B2C removed; all types show full B2B form

  // ── Field helpers ──────────────────────────────────────────────────────────
  const TF = (name, placeholder) => (
    <TextField
      name={name} value={form[name] || ""} onChange={ch}
      fullWidth placeholder={placeholder || ""} size="small" sx={inputSx}
    />
  );

  const TA = (name, placeholder, rows = 3) => (
    <TextField
      name={name} value={form[name] || ""} onChange={ch}
      fullWidth multiline minRows={rows} placeholder={placeholder || ""} size="small"
      sx={{ ...inputSx, "& .MuiOutlinedInput-root": { ...inputSx["& .MuiOutlinedInput-root"], "& textarea": { padding: "8px 12px", fontSize: "13.5px" } } }}
    />
  );

  const Sel = (key, options) => (
    <FormControl fullWidth size="small">
      <Select value={form[key] || ""} onChange={e => csl(key, e.target.value)} displayEmpty sx={selSx} MenuProps={menuProps}>
        {options.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
      </Select>
    </FormControl>
  );

  // ── Company Dropdown (Lead-Owner style) — list comes from /Company API,    ──
  // ── click-to-select, plus type-to-create a new company like Lead Owner ────
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);
  const [companySearch, setCompanySearch] = useState("");
  const filteredCompanies = companyOptions.filter(c => c.toLowerCase().includes(companySearch.toLowerCase()));
  const companyNoMatch = companySearch.trim() && !companyOptions.some(c => c.toLowerCase() === companySearch.trim().toLowerCase());
  const handleCreateCompany = () => {
    const name = companySearch.trim();
    if (!name) return;
    setCompanyOptions(prev => prev.includes(name) ? prev : [...prev, name]);
    csl("company", name);
    setCompanyDropdownOpen(false);
    setCompanySearch("");
  };

  const CompanyField = () => (
    <Box sx={{ position: "relative" }}>
      <Box
        onClick={() => setCompanyDropdownOpen(p => !p)}
        sx={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          border: `1.5px solid ${companyDropdownOpen ? C.primary : "#E2E8F0"}`,
          boxShadow: companyDropdownOpen ? "0 0 0 3px rgba(79,70,229,0.12)" : "none",
          borderRadius: "10px", px: 1.5, py: "8px", cursor: "pointer",
          background: companyDropdownOpen ? "#fff" : "#F8FAFC", transition: "all .15s",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
          {form.company && (
            <Avatar variant="rounded" sx={{ width: 22, height: 22, fontSize: 10, fontWeight: 700, borderRadius: "6px", background: avColor(form.company) }}>
              {form.company.charAt(0).toUpperCase()}
            </Avatar>
          )}
          <Typography noWrap sx={{ fontSize: "13.5px", fontWeight: form.company ? 600 : 400, color: form.company ? C.text : "#94A3B8" }}>
            {form.company || (companyOptionsLoading ? "Loading companies…" : "Select company")}
          </Typography>
        </Box>
        {companyDropdownOpen ? <ExpandLessIcon sx={{ fontSize: 17, color: C.primary, flexShrink: 0 }} /> : <ExpandMoreIcon sx={{ fontSize: 17, color: "#64748B", flexShrink: 0 }} />}
      </Box>

      {companyDropdownOpen && (
        <Box sx={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 1400, background: "#fff", border: "1px solid #E2E8F0", borderRadius: "12px", boxShadow: "0 12px 32px rgba(15,23,42,.14)", overflow: "hidden" }}>
          <Box sx={{ p: 1, borderBottom: "1px solid #F1F5F9" }}>
            <TextField
              autoFocus size="small" fullWidth
              value={companySearch}
              onChange={e => setCompanySearch(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && companyNoMatch) handleCreateCompany(); if (e.key === "Escape") { setCompanyDropdownOpen(false); setCompanySearch(""); } }}
              placeholder="Search or type new company…"
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: "#94A3B8" }} /></InputAdornment> }}
              sx={inputSx}
            />
          </Box>
          <Box sx={{ maxHeight: 220, overflowY: "auto", py: 0.5 }}>
            {companyOptionsLoading && (
              <Typography sx={{ fontSize: "12.5px", color: C.textSub, px: 2, py: 1.5, textAlign: "center" }}>Loading companies…</Typography>
            )}
            {!companyOptionsLoading && filteredCompanies.length === 0 && !companyNoMatch && (
              <Typography sx={{ fontSize: "12.5px", color: C.textSub, px: 2, py: 1.5, textAlign: "center" }}>No companies found</Typography>
            )}
            {filteredCompanies.map(name => (
              <Box
                key={name}
                onClick={() => { csl("company", name); setCompanyDropdownOpen(false); setCompanySearch(""); }}
                sx={{
                  px: 1.5, py: 0.9, cursor: "pointer", fontSize: "13px", color: form.company === name ? C.primary : C.text,
                  fontWeight: form.company === name ? 700 : 500, mx: 0.75, my: "2px",
                  borderRadius: "8px", background: form.company === name ? C.primaryLight : "transparent",
                  "&:hover": { background: "#F1F5F9", color: C.primary },
                  display: "flex", alignItems: "center", gap: 1.5,
                }}
              >
                <Avatar variant="rounded" sx={{ width: 24, height: 24, fontSize: 11, fontWeight: 700, borderRadius: "6px", background: avColor(name) }}>
                  {name.charAt(0).toUpperCase()}
                </Avatar>
                <Typography noWrap sx={{ fontSize: "13px", fontWeight: "inherit" }}>{name}</Typography>
                {form.company === name && <CheckIcon sx={{ fontSize: 15, color: C.primary, ml: "auto", flexShrink: 0 }} />}
              </Box>
            ))}
          </Box>
          {companyNoMatch && (
            <>
              <Divider sx={{ mx: 1 }} />
              <Box onClick={handleCreateCompany} sx={{ px: 1.5, py: 1.1, cursor: "pointer", mx: 0.75, my: 0.75, borderRadius: "8px", display: "flex", alignItems: "center", gap: 1.5, background: C.primaryLight, "&:hover": { background: "#E0E7FF" }, transition: "background .15s" }}>
                <Box sx={{ width: 28, height: 28, borderRadius: "8px", background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <AddIcon sx={{ fontSize: 16, color: "#fff" }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: "11px", color: C.textSub, lineHeight: 1.2 }}>Create company</Typography>
                  <Typography noWrap sx={{ fontSize: "13px", fontWeight: 700, color: C.primary, lineHeight: 1.3 }}>"{companySearch.trim()}"</Typography>
                </Box>
              </Box>
            </>
          )}
          <Box sx={{ position: "fixed", inset: 0, zIndex: -1 }} onClick={() => { setCompanyDropdownOpen(false); setCompanySearch(""); }} />
        </Box>
      )}
    </Box>
  );

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Box sx={{ background: "linear-gradient(180deg, #F3F6FD 0%, #F7F9FC 100%)", minHeight: "calc(100vh - 64px)", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", animation: "fadeSlideIn .25s ease" }}>
      {/* Header */}
      <Box sx={{ background: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 55%, #0284C7 100%)", px: 3.5, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 4px 18px rgba(67,56,202,0.22)" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>
            {editMode ? "Edit Lead" : bulkQueue.length > 0 ? `Create Lead (${bulkQueueIndex + 1} of ${bulkQueue.length})` : "Create Lead"}
          </Typography>
          {form.lead_category && (
            <Chip label={form.lead_category} size="small"
              sx={{ fontSize: "11px", fontWeight: 700, background: "rgba(255,255,255,.2)", color: "#fff", height: 22 }} />
          )}
          {form.lead_score != null && (
            <Chip
              label={`Score: ${form.lead_score}/100`}
              size="small"
              sx={{ fontSize: "11px", fontWeight: 700,
                background: form.lead_score >= 70 ? "#E11D48" : form.lead_score >= 40 ? "#D97706" : "#059669",
                color: "#fff", height: 22 }} />
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button onClick={onCancel} sx={{ color: "#fff", textTransform: "none", borderRadius: "9px", fontSize: "13px", fontWeight: 600, px: 2, border: "1px solid rgba(255,255,255,.32)", background: "rgba(255,255,255,.1)", "&:hover": { background: "rgba(255,255,255,.2)" } }}>Cancel</Button>
          {showExtension && (
            <Button
              onClick={() => setTimeout(() => document.getElementById("ext-section-LEADS")?.scrollIntoView({ behavior: "smooth" }), 100)}
              startIcon={<TuneIcon sx={{ fontSize: 15 }} />}
              sx={{ color: "#fff", textTransform: "none", borderRadius: "9px", fontSize: "13px", border: "1px solid rgba(255,255,255,.45)", background: "rgba(255,255,255,.12)", "&:hover": { background: "rgba(255,255,255,.22)" }, fontWeight: 700 }}>
              Studio Extensions
            </Button>
          )}
          {bulkQueue.length > 0 && (
            <Button
              onClick={() => {
                const nextIndex = bulkQueueIndex + 1;
                if (nextIndex < bulkQueue.length) { setBulkQueueIndex(nextIndex); setForm(p => ({ ...p, ...bulkQueue[nextIndex] })); }
                else { setBulkQueue([]); setBulkQueueIndex(0); onCancel(); }
              }}
              sx={{ color: "rgba(255,255,255,.9)", textTransform: "none", borderRadius: "9px", fontSize: "13px", border: "1px solid rgba(255,255,255,.35)" }}>
              Skip →
            </Button>
          )}
          <Button variant="contained" onClick={onSave} sx={{ background: "#fff", textTransform: "none", borderRadius: "9px", fontSize: "13px", fontWeight: 800, px: 3, color: "#4338CA", boxShadow: "0 2px 10px rgba(15,23,42,.15)", "&:hover": { background: "#F8FAFC" } }}>Save Lead</Button>
        </Box>
      </Box>

      {/* Form Body */}
      <Box sx={{ px: 3.5, py: 3, maxWidth: 1180, mx: "auto" }}>
        <Box sx={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: "16px", p: 3.5, boxShadow: "0 4px 20px rgba(15,23,42,.05)" }}>

          {/* ── Lead Category ── */}
          <Box sx={{ background: "linear-gradient(135deg, #EEF2FF 0%, #F0F9FF 60%, #ECFDF5 100%)", border: "1px solid #C7D2FE", borderRadius: "14px", p: 2.5, mb: 3 }}>
            <Typography sx={{ fontSize: "11.5px", fontWeight: 800, color: "#4338CA", mb: 1.5, letterSpacing: ".07em", textTransform: "uppercase" }}>
              Lead Type <span style={{ color: "#E11D48" }}>*</span>
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              {[
                { type: "Direct", color: "#4F46E5", tint: "#EEF2FF" },
                { type: "Referral Partner", color: "#0284C7", tint: "#F0F9FF" },
                { type: "Channel Partner", color: "#059669", tint: "#ECFDF5" },
              ].map(({ type, color, tint }) => {
                const active = form.lead_category === type;
                return (
                  <Box key={type}
                    onClick={() => csl("lead_category", type)}
                    sx={{
                      cursor: "pointer", px: 2.5, py: 1, borderRadius: "10px", border: "1.5px solid",
                      borderColor: active ? color : "#CBD5E1",
                      background: active ? color : "#fff",
                      color: active ? "#fff" : "#334155",
                      boxShadow: active ? `0 4px 12px ${color}38` : "0 1px 2px rgba(15,23,42,0.04)",
                      fontWeight: 700, fontSize: "13px",
                      transition: "all .15s",
                      "&:hover": { borderColor: color, background: active ? color : tint, color: active ? "#fff" : color },
                    }}>
                    {type}
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* ── Lead Score Badge ── */}
          {form.lead_score != null && (
            <Box sx={{ mb: 2.5 }}>
              <LeadScoreBadge score={form.lead_score} label={form.lead_score_label} />
            </Box>
          )}

          {/* ── Lead Information ── */}
          <SectionHead title="Lead Information" icon={<PeopleAltIcon sx={{ fontSize: 14 }} />} />

          <TwoCol>
            <FField label="Lead Owner">
              <OwnerDropdown value={form.lead_owner} onChange={v => csl("lead_owner", v)} owners={owners} onAddOwner={onAddOwner} isAdmin={isAdminUser} />
            </FField>
            {/* ── Company: Autocomplete from /Company API ── */}
            <FField label="Company" required>
              <CompanyField />
            </FField>
          </TwoCol>

          <TwoCol>
            <FField label="Lead Status">{Sel("status", LEAD_STATUSES)}</FField>
            <FField label="Job Title">{TF("job_title")}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="First Name">
              <Box sx={{ display: "flex", gap: 1 }}>
                <FormControl size="small" sx={{ width: 100, flexShrink: 0 }}>
                  <Select value={form.salutation || "-None-"} onChange={e => csl("salutation", e.target.value)} sx={selSx} MenuProps={menuProps}>
                    {["-None-", "Mr.", "Mrs.", "Ms.", "Dr.", "Prof."].map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                  </Select>
                </FormControl>
                {TF("first_name")}
              </Box>
            </FField>
            <FField label="Gender">{Sel("gender", GENDERS)}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Middle Name">{TF("middle_name")}</FField>
            <FField label="Last Name" required>{TF("last_name")}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Lead Name" required>{TF("lead_name")}</FField>
            <Box />
          </TwoCol>

          {/* ── Contact Information ── */}
          <SectionHead title="Contact Information" icon={<ContactPhoneIcon sx={{ fontSize: 14 }} />} color="#0369A1" />

          <Box sx={{ background: "#F0F9FF", border: "1.5px solid #BAE6FD", borderRadius: "12px", p: 2.5, mb: 2 }}>
            <TwoCol>
              <FField label="Phone">{TF("phone")}</FField>
              <FField label="Mobile">{TF("mobile")}</FField>
            </TwoCol>

            <TwoCol>
              <FField label="Phone 2">{TF("phone2")}</FField>
              <FField label="Phone Ext">{TF("phone_ext", "e.g. 101")}</FField>
            </TwoCol>

        
            <TwoCol>
              <FField label="WhatsApp">
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                  <TextField
                    name="whatsapp"
                    value={form.whatsapp_same_as_phone ? (form.phone || "") : (form.whatsapp || "")}
                    onChange={ch}
                    fullWidth
                    placeholder="WhatsApp number"
                    size="small"
                    sx={inputSx}
                    disabled={!!form.whatsapp_same_as_phone}
                  />
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 0.5, cursor: "pointer", width: "fit-content" }}
                    onClick={() => {
                      const checked = !form.whatsapp_same_as_phone;
                      setForm(f => ({
                        ...f,
                        whatsapp_same_as_phone: checked,
                        whatsapp: checked ? (f.phone || "") : f.whatsapp,
                      }));
                    }}
                  >
                    <Checkbox
                      size="small"
                      checked={!!form.whatsapp_same_as_phone}
                      onChange={() => {}}
                      sx={{
                        p: 0,
                        color: "#0369A1",
                        "&.Mui-checked": { color: "#0369A1" },
                      }}
                    />
                    <Typography sx={{ fontSize: "12px", color: "#0369A1", fontWeight: 600, userSelect: "none" }}>
                      Same as Phone
                    </Typography>
                  </Box>
                </Box>
              </FField>
              <FField label="Email">{TF("email")}</FField>
            </TwoCol>

            <TwoCol>
              <FField label="Secondary Email">{TF("secondary_email")}</FField>
              <FField label="Website">{TF("website")}</FField>
            </TwoCol>
          </Box>

          <TwoCol>
            <FField label="Business Unit">
              <FormControl fullWidth size="small">
                <Select value={form.business_unit || ""} onChange={e => csl("business_unit", e.target.value)} displayEmpty sx={selSx} MenuProps={menuProps}>
                  <MenuItem value="" disabled sx={{ fontSize: "13.5px", fontStyle: "italic", color: "#9E9E9E" }}>Select Business Unit</MenuItem>
                  {BUSINESS_UNITS.map(bu => <MenuItem key={bu} value={bu}>{bu}</MenuItem>)}
                </Select>
              </FormControl>
            </FField>
            <Box />
          </TwoCol>

          <TwoCol>
            <FField label="Sequence No">
              <TextField size="small" fullWidth value={form.sequenceNo || (editMode ? "—" : "(Auto-assigned on save)")} disabled
                sx={{ "& .MuiInputBase-root": { background: "#F0FDF4" }, "& .MuiInputBase-input": { color: "#059669", fontWeight: 700, fontSize: "13.5px" } }} />
            </FField>
            <FField label="Lead Source">{Sel("lead_source", LEAD_SOURCES)}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Source Name">{TF("source_name")}</FField>
            <Box />
          </TwoCol>

          <TwoCol>
            <FField label="Lead Scale">{Sel("lead_scale", LEAD_SCALES)}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Products">{Sel("products", productList)}</FField>
            <FField label="Status Modification Date">
              <TextField name="status_mod_date" value={form.status_mod_date || ""} onChange={ch} fullWidth type="date" size="small" sx={inputSx} InputLabelProps={{ shrink: true }} />
            </FField>
          </TwoCol>

          <TwoCol>
            <FField label="Sub Products">{Sel("sub_products", SUB_PRODUCTS)}</FField>
            <Box />
          </TwoCol>

          <CurrencyField
            currency={form.currency || baseCurrency}
            exchangeRate={form.exchange_rate !== undefined && form.exchange_rate !== "" && form.exchange_rate !== null ? parseFloat(form.exchange_rate) : null}
            source={form.currency_source || "DEFAULT"}
            currencies={currencies}
            baseCurrency={baseCurrency}
            onChange={(code, rate, source) => setForm(f => ({ ...f, currency: code, exchange_rate: rate, currency_source: source }))}
          />

          {/* ── Address Information ── */}
          <SectionHead title="Address Information" />

          {geo && (
            <Box sx={{ mb: 2.5 }}>
              <GeographySelector geo={geo} levels={["country", "state", "district", "city"]} label="Geography" gridProps={{ xs: 12, sm: 6, md: 3 }} />
            </Box>
          )}

          <TwoCol>
            <FField label="ZIP Code">{TF("zip_code")}</FField>
            <FField label="Street">{TF("street")}</FField>
          </TwoCol>

          <Box sx={{ mb: 2 }}>
            <FField label="Full Address">{TF("address")}</FField>
          </Box>

          {/* ── Organisation ── */}
          <SectionHead title="Organisation" icon={<BusinessIcon sx={{ fontSize: 14 }} />} />

          <TwoCol>
            <FField label="Annual Revenue">{TF("annual_revenue", "e.g. 5000000")}</FField>
            {/* ── Industry: lookup dropdown (INDUSTRY type) ── */}
            <FField label="Industry">{Sel("industry", ["-None-", ...INDUSTRIES])}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="No of Employees">
              {Sel("no_of_employees", NO_OF_EMPLOYEES_OPTS)}
            </FField>
            <FField label="Market Segment">{TF("market_segment", "e.g. SMB / Enterprise")}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Fax">{TF("fax", "Fax number")}</FField>
            <Box />
          </TwoCol>

          {/* ── B2B Company Information ── */}
          {isB2B && (
            <>
              <SectionHead title="B2B Company Information" icon={<BusinessIcon sx={{ fontSize: 14 }} />} color="#0F766E" />

              <TwoCol>
                <FField label="Parent Company">{TF("parent_company", "Parent / Group company name")}</FField>
                <FField label="Company Size">
                  {Sel("company_size", ["-None-", ...COMPANY_SIZES])}
                </FField>
              </TwoCol>

              <TwoCol>
                <FField label="Number of Locations">
                  <TextField name="number_of_locations" value={form.number_of_locations || ""} onChange={ch}
                    fullWidth type="number" placeholder="e.g. 5" size="small" sx={inputSx} />
                </FField>
                <FField label="Company Website">{TF("company_website", "https://")}</FField>
              </TwoCol>

              <TwoCol>
                <FField label="GST / Tax ID">{TF("gst_tax_id", "Business verification ID")}</FField>
                <FField label="LinkedIn Company Page">{TF("linkedin_company_page", "https://linkedin.com/company/...")}</FField>
              </TwoCol>

              <TwoCol>
                <FField label="Headquarters Location">{TF("headquarters_location", "City, State, Country")}</FField>
                <FField label="Business Type">
                  {Sel("business_type", BUSINESS_TYPES)}
                </FField>
              </TwoCol>
            </>
          )}

          {/* ── Decision Maker Details (B2B only) ── */}
          {isB2B && (
            <>
              <SectionHead title="Decision Maker Details" icon={<GroupsIcon sx={{ fontSize: 14 }} />} color="#7C3AED" />

              <Box sx={{ background: "#F5F3FF", border: "1px solid #DDD6FE", borderRadius: "10px", p: 2, mb: 2 }}>
                <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#7C3AED", mb: 1.5, letterSpacing: ".06em", textTransform: "uppercase" }}>
                  Primary Contact
                </Typography>
                <TwoCol>
                  <FField label="Name">{TF("primary_contact_name")}</FField>
                  <FField label="Designation">{TF("primary_contact_designation")}</FField>
                </TwoCol>
                <TwoCol>
                  <FField label="Mobile">{TF("primary_contact_mobile")}</FField>
                  <FField label="Email">{TF("primary_contact_email")}</FField>
                </TwoCol>
              </Box>

              <Box sx={{ background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: "10px", p: 2, mb: 2 }}>
                <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#1D4ED8", mb: 1.5, letterSpacing: ".06em", textTransform: "uppercase" }}>
                  Decision Maker
                </Typography>
                <ThreeCol>
                  <FField label="Name">{TF("decision_maker_name")}</FField>
                  <FField label="Role">{TF("decision_maker_role", "e.g. CTO, VP Sales")}</FField>
                  <FField label="Influence Level">
                    {Sel("decision_maker_influence", INFLUENCE_LEVELS)}
                  </FField>
                </ThreeCol>
              </Box>
            </>
          )}

          {/* ── Buying Committee (B2B) ── */}
          {isB2B && (
            <>
              <SectionHead title="Buying Committee" icon={<GroupsIcon sx={{ fontSize: 14 }} />} color="#EA580C" />
              <Box sx={{ mb: 2.5, background: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: "10px", p: 2 }}>
                <Typography sx={{ fontSize: "11.5px", color: "#92400E", mb: 1.5 }}>
                  Add all stakeholders involved in the purchase decision. Critical for enterprise sales.
                </Typography>
                <BuyingCommitteeEditor value={form.buying_committee} onChange={v => csl("buying_committee", v)} />
              </Box>
            </>
          )}

          {/* ── B2C Prospect / Walk-in ── */}
          {(isB2C || !form.lead_category) && (
            <>
              <Box sx={{ mb: 1, pt: 1, borderTop: "2px solid #EDE9FE" }}>
                <Typography sx={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8B5CF6", mb: 1.5 }}>
                  B2C — Prospect / Walk-in
                </Typography>
              </Box>

              <TwoCol>
                <FField label="B2C Lead Source">
                  {Sel("b2c_lead_source", ["Store Walk-in", "Website", "Campaign", "App", "WhatsApp", "Referral", "-None-"])}
                </FField>
                <FField label="Intent Type">
                  {Sel("intent_type", ["Browsing", "Purchase-Ready", "Comparison", "Research", "-None-"])}
                </FField>
              </TwoCol>

              <TwoCol>
                <FField label="Walk-in?">{Sel("walk_in_flag", ["Yes", "No"])}</FField>
                <FField label="Identified at POS?">{Sel("identified_at_pos", ["Yes", "No"])}</FField>
              </TwoCol>

              <TwoCol>
                <FField label="Conversion Target">
                  {Sel("conversion_target", ["Customer", "Deal", "Quote", "Walk-in Sale"])}
                </FField>
                <Box />
              </TwoCol>
            </>
          )}

          {/* ── Account-Based Selling ── */}
          <SectionHead title="Account-Based Selling" icon={<AccountTreeIcon sx={{ fontSize: 14 }} />} color="#B45309" />

          <TwoCol>
            <FField label="Existing Customer?">{Sel("existing_customer", ["-None-", "Yes", "No"])}</FField>
            <FField label="Existing Vendor?">{Sel("existing_vendor", ["-None-", "Yes", "No"])}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Competitor in Use">{TF("competitor_in_use", "e.g. Salesforce, SAP")}</FField>
            <FField label="Contract Renewal Date">
              <TextField name="contract_renewal_date" value={form.contract_renewal_date || ""} onChange={ch} fullWidth type="date" size="small" sx={inputSx} InputLabelProps={{ shrink: true }} />
            </FField>
          </TwoCol>

          <TwoCol>
            <FField label="Account Owner">{TF("account_owner")}</FField>
            <FField label="Strategic Account?">{Sel("strategic_account", ["-None-", "Yes", "No"])}</FField>
          </TwoCol>

          <Box sx={{ mb: 2 }}>
            <FField label="Current Solution">{TA("current_solution", "Describe the current solution in use...", 2)}</FField>
          </Box>

          {/* ── Marketing Attribution ── */}
          <SectionHead title="Marketing Attribution" icon={<CampaignIcon sx={{ fontSize: 14 }} />} color="#BE185D" />

          <TwoCol>
            <FField label="Source">{TF("marketing_source", "e.g. Google Ads, LinkedIn, Expo")}</FField>
            <FField label="Campaign">{TF("marketing_campaign", "e.g. Summer Campaign, Enterprise Leads")}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Medium">{TF("marketing_medium", "e.g. CPC, Email, Social")}</FField>
            <FField label="UTM Source">{TF("utm_source")}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="UTM Campaign">{TF("utm_campaign")}</FField>
            <FField label="Referral Partner">{TF("referral_partner")}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Event Name">{TF("event_name", "e.g. Hyderabad Tech Expo")}</FField>
            <Box />
          </TwoCol>

          {/* ── Product Interest ── */}
          <SectionHead title="Product Interest" icon={<InventoryIcon sx={{ fontSize: 14 }} />} color="#0369A1" />

          <TwoCol>
            <FField label="Interested Product">{TF("interested_product")}</FField>
            <FField label="Quantity">
              <TextField name="product_quantity" value={form.product_quantity || ""} onChange={ch} fullWidth type="number" placeholder="e.g. 10" size="small" sx={inputSx} />
            </FField>
          </TwoCol>

          <TwoCol>
            <FField label="Estimated Deal Value">{TF("estimated_deal_value", "e.g. 500000")}</FField>
            <FField label="Expected Users">
              <TextField name="expected_users" value={form.expected_users || ""} onChange={ch} fullWidth type="number" placeholder="e.g. 50" size="small" sx={inputSx} />
            </FField>
          </TwoCol>

          <TwoCol>
            <FField label="Priority">{Sel("product_priority", ["-None-", "High", "Medium", "Low"])}</FField>
            <Box />
          </TwoCol>

          <Box sx={{ mb: 2 }}>
            <FField label="Use Case">{TA("use_case", "Describe the use case or business problem...")}</FField>
          </Box>

          {/* ── Enterprise B2B Fields ── */}
          {isB2B && (
            <>
              <SectionHead title="Enterprise B2B Fields" icon={<AssignmentIcon sx={{ fontSize: 14 }} />} color="#1E40AF" />

              <TwoCol>
                <FField label="Tender Number">{TF("tender_number")}</FField>
                <FField label="RFP / RFQ Number">{TF("rfp_rfq_number")}</FField>
              </TwoCol>

              <TwoCol>
                <FField label="Procurement Stage">{TF("procurement_stage", "e.g. RFI, RFP, Evaluation")}</FField>
                <FField label="Implementation Timeline">{TF("implementation_timeline", "e.g. Q3 2025, 6 months")}</FField>
              </TwoCol>

              <TwoCol>
                <FField label="Compliance Requirement">{TA("compliance_requirement", "e.g. ISO 27001, GDPR...", 2)}</FField>
                <FField label="SLA Requirement">{TA("sla_requirement", "e.g. 99.9% uptime, 4hr response...", 2)}</FField>
              </TwoCol>
            </>
          )}

          {/* ── Sales Intelligence ── */}
          <SectionHead title="Sales Intelligence" icon={<InsightsIcon sx={{ fontSize: 14 }} />} color="#6D28D9" />

          <TwoCol>
            <FField label="Competitor">{TF("competitor", "Main competitor they are evaluating")}</FField>
            <Box />
          </TwoCol>

          <TwoCol>
            <FField label="Pain Points">{TA("pain_points", "Key pain points / challenges...", 2)}</FField>
            <FField label="Business Challenges">{TA("business_challenges", "Business challenges they face...", 2)}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Proposed Solution">{TA("proposed_solution", "Suggested approach / solution...", 2)}</FField>
            <FField label="Notes">{TA("intel_notes", "Additional intelligence notes...", 2)}</FField>
          </TwoCol>

          {/* ── CRM Tracking ── */}
          <SectionHead title="CRM Tracking" icon={<EventAvailableIcon sx={{ fontSize: 14 }} />} color="#0F766E" />

          <TwoCol>
            <FField label="Lead Priority">{Sel("lead_priority", ["-None-", "High", "Medium", "Low"])}</FField>
            <FField label="Lead Rating">{Sel("lead_rating", ["-None-", "Hot", "Warm", "Cold"])}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Follow-up Date">
              <TextField name="follow_up_date" value={form.follow_up_date || ""} onChange={ch} fullWidth type="date" size="small" sx={inputSx} InputLabelProps={{ shrink: true }} />
            </FField>
            <FField label="Expected Close Date">
              <TextField name="expected_close_date" value={form.expected_close_date || ""} onChange={ch} fullWidth type="date" size="small" sx={inputSx} InputLabelProps={{ shrink: true }} />
            </FField>
          </TwoCol>

          <TwoCol>
            <FField label="Last Contact Date">
              <TextField name="last_contact_date" value={form.last_contact_date || ""} onChange={ch} fullWidth type="date" size="small" sx={inputSx} InputLabelProps={{ shrink: true }} />
            </FField>
            <FField label="Sales Region">{TF("sales_region", "e.g. North, South, West")}</FField>
          </TwoCol>

          <Box sx={{ mb: 2 }}>
            <FField label="Next Action">{TA("next_action", "What is the next step for this lead?", 2)}</FField>
          </Box>

          {/* ── Qualification ── */}
          <SectionHead title="Qualification" />

          <TwoCol>
            <FField label="Qualification Status">
              {Sel("qualification_status", QUALIFICATION_STATUSES)}
            </FField>
            <FField label="Qualified By">{TF("qualified_by", "Name of qualifier")}</FField>
          </TwoCol>

          <TwoCol>
            <FField label="Qualified On">
              <TextField name="qualified_on" value={form.qualified_on || ""} onChange={ch} fullWidth type="date" size="small" sx={inputSx} InputLabelProps={{ shrink: true }} disabled={form.qualification_status !== "Qualified"} />
            </FField>
            <Box />
          </TwoCol>

          {showExtension && <StudioExtensionSection recordId={form?.id || null} />}

        </Box>
      </Box>

      <DeleteConfirmDialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, leadId: null })}
        onConfirm={confirmDelete}
      />
      <Snack notify={notify} onClose={() => setNotify(n => ({ ...n, open: false }))} />
    </Box>
  );
}