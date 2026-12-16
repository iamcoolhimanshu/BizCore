import React from "react";
import {
  Box, Typography, Button, IconButton, Chip, Tooltip,
  Select, MenuItem, FormControl, Collapse, TextField,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import AddIcon from "@mui/icons-material/Add";
import TuneIcon from "@mui/icons-material/Tune";

import {
  getExtensionData,
  saveExtensionData,
} from "./DealsConstants";

// ── Icon aliases (kept consistent with original naming) ───────────────────────
const EditIcon2   = EditIcon;
const DeleteIcon2 = DeleteIcon;
const CheckIcon2  = CheckIcon;

// ── Extension field types ─────────────────────────────────────────────────────
const DEAL_EXT_FIELD_TYPES = ["TEXT","NUMBER","EMAIL","PHONE","DATE","DATETIME","TEXTAREA","BOOLEAN"];
const DEAL_EXT_STORAGE_KEY = "ext_fieldsets_DEALS";

const dealInputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px", background: "#fff", fontSize: "13.5px",
    "& fieldset": { borderColor: "#CFD8DC" },
    "&:hover fieldset": { borderColor: "#6EE7B7" },
    "&.Mui-focused fieldset": { borderColor: "#059669", borderWidth: "2px" },
    "& input": { padding: "8px 12px", fontSize: "13.5px", color: "#202124" },
  },
};
const dealSelSx = {
  fontSize: "13.5px", borderRadius: "8px", background: "#fff",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CFD8DC" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#6EE7B7" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#059669", borderWidth: "2px" },
  "& .MuiSelect-select": { padding: "8px 12px", fontSize: "13.5px" },
};
const dealMenuProps = {
  PaperProps: {
    sx: {
      borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,.16)", border: "1px solid #DADCE0",
      "& .MuiMenuItem-root": { fontSize: "13.5px", py: 1, borderRadius: "6px", mx: 0.5, my: "1px", "&:hover": { background: "#D1FAE5", color: "#059669" } },
    },
  },
};

function DealExtFieldInput({ field, value, onChange }) {
  const common = { size: "small", fullWidth: true, sx: dealInputSx };
  switch (field.type) {
    case "TEXTAREA": return (
      <TextField {...common} multiline minRows={3} value={value || ""} onChange={e => onChange(field.key, e.target.value)}
        sx={{ ...dealInputSx, "& .MuiOutlinedInput-root": { ...dealInputSx["& .MuiOutlinedInput-root"], "& textarea": { padding: "8px 12px", fontSize: "13.5px" } } }} />
    );
    case "BOOLEAN": return (
      <Box sx={{ display: "flex", alignItems: "center", height: 37 }}>
        <input type="checkbox" checked={value === true || value === "true"}
          onChange={e => onChange(field.key, e.target.checked ? "true" : "false")}
          style={{ width: 16, height: 16, accentColor: "#059669", cursor: "pointer" }} />
      </Box>
    );
    case "DATE":     return <TextField {...common} type="date" value={value || ""} onChange={e => onChange(field.key, e.target.value)} InputLabelProps={{ shrink: true }} />;
    case "DATETIME": return <TextField {...common} type="datetime-local" value={value || ""} onChange={e => onChange(field.key, e.target.value)} InputLabelProps={{ shrink: true }} />;
    case "NUMBER":   return <TextField {...common} type="number" value={value || ""} onChange={e => onChange(field.key, e.target.value)} />;
    default: return (
      <TextField {...common} type={field.type === "EMAIL" ? "email" : field.type === "PHONE" ? "tel" : "text"}
        value={value || ""} onChange={e => onChange(field.key, e.target.value)} />
    );
  }
}

function DealExtFieldset({ fs, values, onValueChange, onRename, onDelete, onAddField, onDeleteField }) {
  const [editingName, setEditingName] = React.useState(false);
  const [nameVal, setNameVal]         = React.useState(fs.name);
  const [addingField, setAddingField] = React.useState(false);
  const [newField, setNewField]       = React.useState({ label: "", type: "TEXT" });

  const commitRename = () => { if (nameVal.trim()) onRename(fs.id, nameVal.trim()); setEditingName(false); };
  const commitAdd = () => {
    if (!newField.label.trim()) return;
    onAddField(fs.id, newField);
    setNewField({ label: "", type: "TEXT" }); setAddingField(false);
  };

  return (
    <Box sx={{ border: "1.5px solid #05966930", borderRadius: "12px", overflow: "hidden", mb: 2 }}>
      <Box sx={{ background: "#05966910", borderBottom: "1px solid #05966920", px: 2, py: 1.2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
          {editingName ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
              <TextField size="small" autoFocus value={nameVal}
                onChange={e => setNameVal(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") commitRename(); if (e.key === "Escape") { setEditingName(false); setNameVal(fs.name); } }}
                sx={{ ...dealInputSx, maxWidth: 240 }} />
              <IconButton size="small" onClick={commitRename} sx={{ color: "#059669" }}><CheckIcon2 sx={{ fontSize: 16 }} /></IconButton>
              <IconButton size="small" onClick={() => { setEditingName(false); setNameVal(fs.name); }}><CloseIcon sx={{ fontSize: 16, color: "#9AA0A6" }} /></IconButton>
            </Box>
          ) : (
            <>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#059669", letterSpacing: ".07em", textTransform: "uppercase" }}>{fs.name}</Typography>
              <Chip label={`${fs.fields.length} field${fs.fields.length !== 1 ? "s" : ""}`} size="small"
                sx={{ fontSize: "10px", height: 18, background: "#D1FAE5", color: "#059669", fontWeight: 700, "& .MuiChip-label": { px: 1 } }} />
              <IconButton size="small" onClick={() => setEditingName(true)} sx={{ p: 0.3, color: "#9AA0A6", "&:hover": { color: "#059669" } }}>
                <EditIcon2 sx={{ fontSize: 13 }} />
              </IconButton>
            </>
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <Button size="small" onClick={() => setAddingField(true)}
            sx={{ textTransform: "none", fontSize: "11px", color: "#059669", border: "1px dashed #059669", borderRadius: "7px", px: 1.2, py: 0.3, minWidth: 0, "&:hover": { background: "#D1FAE5" } }}>
            + Add Field
          </Button>
          <Tooltip title="Delete fieldset">
            <IconButton size="small" onClick={() => onDelete(fs.id)}
              sx={{ p: 0.4, color: "#CFD8DC", "&:hover": { color: "#D93025", background: "#FEF2F2" }, borderRadius: "6px" }}>
              <DeleteIcon2 sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      <Box sx={{ p: 2 }}>
        <Collapse in={addingField}>
          <Box sx={{ background: "#F0FDF4", border: "1px solid #6EE7B7", borderRadius: "10px", p: 1.5, mb: 2 }}>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 150px auto", gap: 1.5, alignItems: "flex-end" }}>
              <Box>
                <Typography sx={{ fontSize: "10px", color: "#5F6368", fontWeight: 700, mb: "3px", textTransform: "uppercase" }}>Field Label</Typography>
                <TextField size="small" fullWidth autoFocus placeholder="e.g. Budget, Deal ID..."
                  value={newField.label} onChange={e => setNewField(p => ({ ...p, label: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && commitAdd()} sx={dealInputSx} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: "10px", color: "#5F6368", fontWeight: 700, mb: "3px", textTransform: "uppercase" }}>Type</Typography>
                <FormControl fullWidth size="small">
                  <Select value={newField.type} onChange={e => setNewField(p => ({ ...p, type: e.target.value }))} sx={dealSelSx} MenuProps={dealMenuProps}>
                    {DEAL_EXT_FIELD_TYPES.map(t => <MenuItem key={t} value={t} sx={{ fontSize: "13px" }}>{t}</MenuItem>)}
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ display: "flex", gap: 1, pb: "1px" }}>
                <Button variant="contained" size="small" onClick={commitAdd} disabled={!newField.label.trim()}
                  sx={{ textTransform: "none", borderRadius: "8px", background: "#059669", fontWeight: 700, px: 2, whiteSpace: "nowrap" }}>Add</Button>
                <Button size="small" onClick={() => { setAddingField(false); setNewField({ label: "", type: "TEXT" }); }}
                  sx={{ textTransform: "none", borderRadius: "8px", color: "#5F6368", border: "1px solid #DADCE0", px: 1.5 }}>✕</Button>
              </Box>
            </Box>
          </Box>
        </Collapse>
        {fs.fields.length > 0 ? (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: "16px" }}>
            {fs.fields.map(field => (
              <Box key={field.key} sx={{ display: "flex", flexDirection: "column", ...(field.type === "TEXTAREA" ? { gridColumn: "1 / -1" } : {}) }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: "4px" }}>
                  <Typography sx={{ fontSize: "11px", color: "#5F6368", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>
                    {field.label}
                    <Chip label={field.type} size="small" sx={{ ml: 0.8, fontSize: "9px", height: 15, background: "#F1F3F4", color: "#5F6368", "& .MuiChip-label": { px: 0.8 }, fontWeight: 600 }} />
                  </Typography>
                  <IconButton size="small" onClick={() => onDeleteField(fs.id, field.key)} sx={{ p: 0.2, color: "#CFD8DC", "&:hover": { color: "#D93025" } }}>
                    <CloseIcon sx={{ fontSize: 13 }} />
                  </IconButton>
                </Box>
                <DealExtFieldInput field={field} value={values[field.key]} onChange={onValueChange} />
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

export function DealStudioExtension({ recordId }) {
  const [fieldsets, setFieldsets] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem(DEAL_EXT_STORAGE_KEY)) || []; } catch { return []; }
  });
  const [values, setValues]         = React.useState({});
  const [saving, setSaving]         = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState(null);
  const [addingFS, setAddingFS]     = React.useState(false);
  const [newFSName, setNewFSName]   = React.useState("");

  React.useEffect(() => { localStorage.setItem(DEAL_EXT_STORAGE_KEY, JSON.stringify(fieldsets)); }, [fieldsets]);
  React.useEffect(() => {
    if (!recordId) return;
    getExtensionData("DEALS", recordId).then(d => { if (d) setValues(d); }).catch(() => {});
  }, [recordId]);

  const totalFields = fieldsets.reduce((s, fs) => s + fs.fields.length, 0);

  const addFieldset = () => {
    if (!newFSName.trim()) return;
    setFieldsets(prev => [...prev, { id: "fs_" + Date.now(), name: newFSName.trim(), fields: [] }]);
    setNewFSName(""); setAddingFS(false);
  };
  const renameFieldset  = React.useCallback((fsId, name) => setFieldsets(prev => prev.map(fs => fs.id === fsId ? { ...fs, name } : fs)), []);
  const deleteFieldset  = React.useCallback((fsId) => {
    setFieldsets(prev => {
      const removed = prev.find(f => f.id === fsId);
      if (removed) setValues(v => { const n = { ...v }; removed.fields.forEach(f => delete n[f.key]); return n; });
      return prev.filter(fs => fs.id !== fsId);
    });
  }, []);
  const addField = React.useCallback((fsId, nf) => {
    const key = "ext_" + nf.label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "") + "_" + Date.now();
    setFieldsets(prev => prev.map(fs => fs.id === fsId ? { ...fs, fields: [...fs.fields, { key, label: nf.label, type: nf.type }] } : fs));
  }, []);
  const deleteField = React.useCallback((fsId, fieldKey) => {
    setFieldsets(prev => prev.map(fs => fs.id === fsId ? { ...fs, fields: fs.fields.filter(f => f.key !== fieldKey) } : fs));
    setValues(prev => { const n = { ...prev }; delete n[fieldKey]; return n; });
  }, []);
  const handleValueChange = React.useCallback((key, val) => setValues(prev => ({ ...prev, [key]: val })), []);

  const handleSave = async () => {
    if (!recordId) { setSaveStatus("err"); setTimeout(() => setSaveStatus(null), 3000); return; }
    setSaving(true);
    try {
      await saveExtensionData("DEALS", recordId, { ...values, __ext_schema__: JSON.stringify(fieldsets) });
      setSaveStatus("ok");
    } catch { setSaveStatus("err"); }
    finally { setSaving(false); setTimeout(() => setSaveStatus(null), 3000); }
  };

  return (
    <Box id="ext-section-DEALS" sx={{ mt: 2, borderTop: "2px dashed #059669", pt: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <TuneIcon sx={{ fontSize: 15, color: "#059669" }} />
          <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#059669", letterSpacing: ".08em", textTransform: "uppercase" }}>Studio Extensions</Typography>
          {totalFields > 0 && (
            <Chip label={`${fieldsets.length} group${fieldsets.length !== 1 ? "s" : ""} · ${totalFields} field${totalFields !== 1 ? "s" : ""}`}
              size="small" sx={{ fontSize: "10px", height: 18, background: "#D1FAE5", color: "#059669", fontWeight: 700, "& .MuiChip-label": { px: 1 } }} />
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          {saveStatus === "ok"  && <Typography sx={{ fontSize: "11px", color: "#2E7D32", fontWeight: 600 }}>✓ Saved</Typography>}
          {saveStatus === "err" && <Typography sx={{ fontSize: "11px", color: "#D93025", fontWeight: 600 }}>{recordId ? "Save failed" : "Save the deal first"}</Typography>}
          {totalFields > 0 && (
            <Button size="small" variant="contained" onClick={handleSave} disabled={saving}
              sx={{ textTransform: "none", fontSize: "11.5px", background: "#059669", borderRadius: "8px", fontWeight: 700, px: 2, py: 0.5 }}>
              {saving ? "Saving…" : "Save Extensions"}
            </Button>
          )}
          <Button size="small" onClick={() => setAddingFS(true)} startIcon={<AddIcon sx={{ fontSize: 13 }} />}
            sx={{ textTransform: "none", fontSize: "12px", color: "#059669", border: "1px dashed #059669", borderRadius: "8px", px: 1.5, py: 0.4, "&:hover": { background: "#D1FAE5" } }}>
            Add Fieldset
          </Button>
        </Box>
      </Box>
      <Collapse in={addingFS}>
        <Box sx={{ background: "#F0FDF4", border: "1px solid #6EE7B7", borderRadius: "10px", p: 2, mb: 2 }}>
          <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#059669", mb: 1, textTransform: "uppercase", letterSpacing: ".05em" }}>Fieldset Name</Typography>
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <TextField size="small" autoFocus fullWidth placeholder="e.g. Deal Qualification, Pricing, Contact Info..."
              value={newFSName} onChange={e => setNewFSName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") addFieldset(); if (e.key === "Escape") { setAddingFS(false); setNewFSName(""); } }}
              sx={dealInputSx} />
            <Button variant="contained" size="small" onClick={addFieldset} disabled={!newFSName.trim()}
              sx={{ textTransform: "none", borderRadius: "8px", background: "#059669", fontWeight: 700, px: 2.5, whiteSpace: "nowrap" }}>Create</Button>
            <Button size="small" onClick={() => { setAddingFS(false); setNewFSName(""); }}
              sx={{ textTransform: "none", borderRadius: "8px", color: "#5F6368", border: "1px solid #DADCE0", px: 1.5 }}>Cancel</Button>
          </Box>
        </Box>
      </Collapse>
      {fieldsets.length > 0 ? fieldsets.map(fs => (
        <DealExtFieldset key={fs.id} fs={fs} values={values}
          onValueChange={handleValueChange} onRename={renameFieldset} onDelete={deleteFieldset}
          onAddField={addField} onDeleteField={deleteField} />
      )) : !addingFS && (
        <Box sx={{ textAlign: "center", py: 4, border: "1.5px dashed #05966930", borderRadius: "12px" }}>
          <TuneIcon sx={{ fontSize: 36, color: "#CFD8DC", mb: 1 }} />
          <Typography sx={{ fontSize: "13px", color: "#9AA0A6", fontWeight: 600 }}>No fieldsets yet</Typography>
          <Typography sx={{ fontSize: "12px", color: "#BDC1C6", mt: 0.5 }}>Click <b style={{ color: "#059669" }}>+ Add Fieldset</b> to create a named group of fields</Typography>
        </Box>
      )}
    </Box>
  );
}