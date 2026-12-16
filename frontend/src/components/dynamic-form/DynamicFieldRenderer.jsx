import React, { useState, useRef } from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Select,
  FormControl,
  FormHelperText,
  Checkbox,
  FormControlLabel,
  Switch,
  RadioGroup,
  Radio,
  Rating,
  IconButton,
  Button,
  Chip,
  Tooltip,
  Paper,
  CircularProgress,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FunctionsIcon from "@mui/icons-material/Functions";
import EditIcon from "@mui/icons-material/Edit";
import ClearIcon from "@mui/icons-material/Clear";
import { uploadDynamicFile } from "../../api/dynamicFormApi";

export default function DynamicFieldRenderer({
  schema,
  values = {},
  onChange,
  errors = {},
  fieldStates = {},
  mode = "edit", // "create", "edit", "view"
}) {
  const [collapsedSections, setCollapsedSections] = useState({});
  const isView = mode === "view";

  if (!schema || !schema.sections || schema.sections.length === 0) {
    return null;
  }

  const toggleSection = (sectionId) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  return (
    <Box className="dynamic-form-runtime-root" sx={{ display: "flex", flexDirection: "column", gap: 2.5, width: "100%" }}>
      {schema.sections.map((section) => {
        const isCollapsed = !!collapsedSections[section.id];
        const sectionFields = (section.fields || []).filter((f) => {
          const state = fieldStates[f.fieldKey];
          return state ? state.visible : !f.hidden;
        });

        if (sectionFields.length === 0 && !section.sectionName) {
          return null;
        }

        // Determine CSS grid columns based on columnLayout
        let gridCols = "repeat(2, 1fr)";
        if (section.columnLayout === "1-column") gridCols = "1fr";
        else if (section.columnLayout === "3-column") gridCols = "repeat(3, 1fr)";
        else if (section.columnLayout === "4-column") gridCols = "repeat(4, 1fr)";

        return (
          <Paper
            key={section.id || section.sectionCode}
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: "14px",
              border: "1px solid #E2E8F0",
              background: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
            }}
          >
            {/* Section Header */}
            {section.sectionName && (
              <Box
                onClick={() => section.collapsible && toggleSection(section.id)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: section.collapsible ? "pointer" : "default",
                  pb: isCollapsed ? 0 : 1.8,
                  mb: isCollapsed ? 0 : 2,
                  borderBottom: isCollapsed ? "none" : "1px solid #F1F5F9",
                  userSelect: "none",
                }}
              >
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 800,
                        color: "#1E3A8A",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      {section.sectionName}
                    </Typography>
                    <Chip
                      label="Custom Extension"
                      size="small"
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        height: 20,
                        background: "#EFF6FF",
                        color: "#2563EB",
                        border: "1px solid #BFDBFE",
                      }}
                    />
                  </Box>
                  {section.description && (
                    <Typography sx={{ fontSize: 11.5, color: "#64748B", mt: 0.3 }}>
                      {section.description}
                    </Typography>
                  )}
                </Box>
                {section.collapsible && (
                  <IconButton size="small" sx={{ color: "#64748B" }}>
                    {isCollapsed ? <ExpandMoreIcon /> : <ExpandLessIcon />}
                  </IconButton>
                )}
              </Box>
            )}

            {/* Section Fields Grid */}
            {!isCollapsed && (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: gridCols },
                  gap: 2,
                }}
              >
                {sectionFields.map((field) => (
                  <RenderSingleField
                    key={field.fieldKey}
                    field={field}
                    value={values[field.fieldKey]}
                    onChange={(val) => onChange && onChange(field.fieldKey, val)}
                    error={errors[field.fieldKey]}
                    state={fieldStates[field.fieldKey]}
                    isView={isView}
                    allValues={values}
                  />
                ))}
              </Box>
            )}
          </Paper>
        );
      })}
    </Box>
  );
}

// ─── Single Field Switcher ───────────────────────────────────────────────────

function RenderSingleField({ field, value, onChange, error, state, isView, allValues }) {
  const isRequired = state ? state.required : field.required;
  const isDisabled = isView || (state ? state.disabled : field.disabled) || field.readOnly;
  const val = value !== undefined && value !== null ? value : field.defaultValue || "";

  // Span width logic
  let gridSpan = "span 1";
  if (field.fieldWidth === "100%" || field.fieldWidth === "col-span-2" || field.fieldWidth === "col-span-3" || field.fieldWidth === "col-span-4") {
    gridSpan = "1 / -1";
  }

  // Layout-only fields: Heading, Divider, Description
  if (field.fieldType === "HEADING") {
    return (
      <Box sx={{ gridColumn: "1 / -1", mt: 1, mb: 0.5 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0F172A" }}>
          {field.fieldLabel}
        </Typography>
        {field.helpText && (
          <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
            {field.helpText}
          </Typography>
        )}
      </Box>
    );
  }

  if (field.fieldType === "DIVIDER") {
    return (
      <Box sx={{ gridColumn: "1 / -1", my: 1 }}>
        <Box sx={{ borderBottom: "1.5px dashed #CBD5E1", width: "100%" }} />
      </Box>
    );
  }

  if (field.fieldType === "DESCRIPTION") {
    return (
      <Box sx={{ gridColumn: "1 / -1", p: 1.5, background: "#F8FAFC", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
        <Typography sx={{ fontSize: 12.5, color: "#334155" }}>
          {field.description || field.fieldLabel}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ gridColumn: gridSpan, display: "flex", flexDirection: "column", gap: 0.6 }}>
      {/* Label & Help Text */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography
          sx={{
            fontSize: 11.5,
            fontWeight: 700,
            color: "#334155",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {field.fieldLabel}
          {isRequired && (
            <Box component="span" sx={{ color: "#DC2626", ml: 0.5, fontWeight: 900 }}>
              *
            </Box>
          )}
        </Typography>
        {field.helpText && (
          <Tooltip title={field.helpText} arrow placement="top">
            <InfoOutlinedIcon sx={{ fontSize: 14, color: "#94A3B8", cursor: "pointer" }} />
          </Tooltip>
        )}
      </Box>

      {/* Field Input Components */}
      {renderInputByType(field, val, onChange, isDisabled, isRequired, error, allValues)}

      {/* Error Message */}
      {error && (
        <Typography sx={{ fontSize: 11, color: "#DC2626", fontWeight: 600, mt: 0.2 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
}

// ─── Input Types Implementation ──────────────────────────────────────────────

function renderInputByType(field, val, onChange, disabled, required, error, allValues) {
  const type = (field.fieldType || "TEXT").toUpperCase();

  // Multi-line text
  if (type === "TEXTAREA" || type === "RICH_TEXT") {
    return (
      <TextField
        multiline
        rows={3}
        fullWidth
        size="small"
        value={val}
        disabled={disabled}
        placeholder={field.placeholder || "Enter details..."}
        onChange={(e) => onChange(e.target.value)}
        error={!!error}
        sx={commonInputSx}
      />
    );
  }

  // Dropdown / Select
  if (type === "DROPDOWN" || type === "LOOKUP") {
    const options = parseOptions(field);
    return (
      <FormControl fullWidth size="small" error={!!error} disabled={disabled}>
        <Select
          value={val || ""}
          displayEmpty
          onChange={(e) => onChange(e.target.value)}
          sx={commonInputSx}
        >
          <MenuItem value="" sx={{ color: "#94A3B8" }}>
            <em>{field.placeholder || "Select an option..."}</em>
          </MenuItem>
          {options.map((opt, i) => (
            <MenuItem key={i} value={opt.value}>
              {opt.color && (
                <Box
                  component="span"
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: opt.color,
                    mr: 1,
                    display: "inline-block",
                  }}
                />
              )}
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  // Multi-Select
  if (type === "MULTI_SELECT") {
    const options = parseOptions(field);
    const selectedVals = Array.isArray(val) ? val : (val ? String(val).split(",") : []);
    return (
      <FormControl fullWidth size="small" error={!!error} disabled={disabled}>
        <Select
          multiple
          value={selectedVals}
          onChange={(e) => onChange(e.target.value)}
          renderValue={(selected) => (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
              {selected.map((value) => {
                const opt = options.find((o) => o.value === value);
                return (
                  <Chip
                    key={value}
                    label={opt ? opt.label : value}
                    size="small"
                    sx={{ height: 22, fontSize: 11, background: "#EFF6FF", color: "#1D4ED8" }}
                  />
                );
              })}
            </Box>
          )}
          sx={commonInputSx}
        >
          {options.map((opt, i) => (
            <MenuItem key={i} value={opt.value}>
              <Checkbox checked={selectedVals.indexOf(opt.value) > -1} size="small" />
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  // Radio Buttons
  if (type === "RADIO") {
    const options = parseOptions(field);
    return (
      <RadioGroup
        row
        value={val}
        onChange={(e) => onChange(e.target.value)}
        sx={{ gap: 1 }}
      >
        {options.map((opt, i) => (
          <FormControlLabel
            key={i}
            value={opt.value}
            disabled={disabled}
            control={<Radio size="small" />}
            label={<Typography sx={{ fontSize: 13, color: "#334155" }}>{opt.label}</Typography>}
          />
        ))}
      </RadioGroup>
    );
  }

  // Checkbox
  if (type === "CHECKBOX") {
    const checked = val === true || val === "true" || val === 1 || val === "1";
    return (
      <FormControlLabel
        control={
          <Checkbox
            size="small"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked)}
          />
        }
        label={<Typography sx={{ fontSize: 13, color: "#334155" }}>{field.placeholder || "Yes / Enable"}</Typography>}
      />
    );
  }

  // Toggle Switch
  if (type === "TOGGLE") {
    const checked = val === true || val === "true" || val === 1 || val === "1";
    return (
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked)}
          />
        }
        label={<Typography sx={{ fontSize: 13, color: "#334155" }}>{checked ? "Active / Enabled" : "Inactive / Disabled"}</Typography>}
      />
    );
  }

  // Date
  if (type === "DATE") {
    return (
      <TextField
        type="date"
        fullWidth
        size="small"
        value={val}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        error={!!error}
        InputLabelProps={{ shrink: true }}
        sx={commonInputSx}
      />
    );
  }

  // Time
  if (type === "TIME") {
    return (
      <TextField
        type="time"
        fullWidth
        size="small"
        value={val}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        error={!!error}
        InputLabelProps={{ shrink: true }}
        sx={commonInputSx}
      />
    );
  }

  // Date & Time
  if (type === "DATETIME") {
    return (
      <TextField
        type="datetime-local"
        fullWidth
        size="small"
        value={val}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        error={!!error}
        InputLabelProps={{ shrink: true }}
        sx={commonInputSx}
      />
    );
  }

  // Rating (Stars)
  if (type === "RATING") {
    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.5 }}>
        <Rating
          value={parseFloat(val) || 0}
          disabled={disabled}
          precision={0.5}
          onChange={(e, newRating) => onChange(newRating)}
        />
        <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#64748B" }}>
          {val ? `${val} / 5` : "Unrated"}
        </Typography>
      </Box>
    );
  }

  // Percentage
  if (type === "PERCENTAGE") {
    return (
      <TextField
        type="number"
        fullWidth
        size="small"
        value={val}
        disabled={disabled}
        placeholder="0 - 100"
        onChange={(e) => onChange(e.target.value)}
        error={!!error}
        InputProps={{ endAdornment: <Box sx={{ color: "#64748B", fontWeight: 700, fontSize: 13 }}>%</Box> }}
        sx={commonInputSx}
      />
    );
  }

  // Currency
  if (type === "CURRENCY") {
    return (
      <TextField
        type="number"
        fullWidth
        size="small"
        value={val}
        disabled={disabled}
        placeholder="0.00"
        onChange={(e) => onChange(e.target.value)}
        error={!!error}
        InputProps={{ startAdornment: <Box sx={{ color: "#0F766E", fontWeight: 800, mr: 1, fontSize: 13 }}>$</Box> }}
        sx={commonInputSx}
      />
    );
  }

  // Number / Decimal
  if (type === "NUMBER" || type === "DECIMAL") {
    return (
      <TextField
        type="number"
        fullWidth
        size="small"
        value={val}
        disabled={disabled}
        placeholder={field.placeholder || "0"}
        onChange={(e) => onChange(e.target.value)}
        error={!!error}
        sx={commonInputSx}
      />
    );
  }

  // File Upload / Image Upload
  if (type === "FILE_UPLOAD" || type === "IMAGE_UPLOAD") {
    return (
      <FileUploadField
        field={field}
        value={val}
        onChange={onChange}
        disabled={disabled}
        isImage={type === "IMAGE_UPLOAD"}
      />
    );
  }

  // Signature
  if (type === "SIGNATURE") {
    return (
      <SignaturePadField
        field={field}
        value={val}
        onChange={onChange}
        disabled={disabled}
      />
    );
  }

  // Formula / Calculated Field (Evaluated real-time)
  if (type === "FORMULA") {
    const computed = evaluateFormula(field.formulaExpression, allValues);
    return (
      <Box
        sx={{
          p: 1.2,
          background: "#F8FAFC",
          borderRadius: "8px",
          border: "1px dashed #94A3B8",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <FunctionsIcon sx={{ color: "#7C3AED", fontSize: 18 }} />
        <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#1E293B" }}>
          {computed !== null ? String(computed) : "Pending calculation"}
        </Typography>
        <Typography sx={{ fontSize: 11, color: "#64748B", ml: "auto" }}>
          (Formula: {field.formulaExpression || "None"})
        </Typography>
      </Box>
    );
  }

  // Standard Single Line Text (Email, Phone, URL, Password, Text)
  const inputType =
    type === "EMAIL" ? "email" : type === "PHONE" ? "tel" : type === "PASSWORD" ? "password" : type === "URL" ? "url" : "text";

  return (
    <TextField
      type={inputType}
      fullWidth
      size="small"
      value={val}
      disabled={disabled}
      placeholder={field.placeholder || `Enter ${field.fieldLabel}...`}
      onChange={(e) => onChange(e.target.value)}
      error={!!error}
      sx={commonInputSx}
    />
  );
}

// ─── File Upload Component ───────────────────────────────────────────────────

function FileUploadField({ field, value, onChange, disabled, isImage }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadDynamicFile(file, "custom_field");
      onChange(res.url);
    } catch (err) {
      alert("Failed to upload file: " + (err.message || "Unknown error"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      <input
        type="file"
        ref={fileInputRef}
        accept={isImage ? "image/*" : "*"}
        style={{ display: "none" }}
        onChange={handleFile}
        disabled={disabled || uploading}
      />
      {value ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: 1.2,
            background: "#F8FAFC",
            border: "1px solid #CBD5E1",
            borderRadius: "8px",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, overflow: "hidden" }}>
            {isImage ? (
              <Box
                component="img"
                src={value}
                alt="Uploaded"
                sx={{ width: 36, height: 36, borderRadius: "6px", objectFit: "cover", border: "1px solid #E2E8F0" }}
              />
            ) : (
              <AttachFileIcon sx={{ color: "#2563EB", fontSize: 20 }} />
            )}
            <Box sx={{ overflow: "hidden" }}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#0F172A", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                {value.split("/").pop()}
              </Typography>
              <Typography
                component="a"
                href={value}
                target="_blank"
                rel="noreferrer"
                sx={{ fontSize: 11, color: "#2563EB", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
              >
                View Asset ↗
              </Typography>
            </Box>
          </Box>
          {!disabled && (
            <IconButton size="small" onClick={() => onChange("")} sx={{ color: "#EF4444" }}>
              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
            </IconButton>
          )}
        </Box>
      ) : (
        <Button
          variant="outlined"
          size="small"
          startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || uploading}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            border: "1.5px dashed #CBD5E1",
            color: "#475569",
            py: 1,
            "&:hover": { borderColor: "#2563EB", background: "#EFF6FF" },
          }}
        >
          {uploading ? "Uploading asset..." : isImage ? "Upload Image Photo" : "Choose File Attachment"}
        </Button>
      )}
    </Box>
  );
}

// ─── Simple Interactive Signature Pad ────────────────────────────────────────

function SignaturePadField({ field, value, onChange, disabled }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const startDraw = (e) => {
    if (disabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing || disabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  const stopDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (canvasRef.current) {
      onChange(canvasRef.current.toDataURL("image/png"));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      onChange("");
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {value && disabled ? (
        <Box sx={{ border: "1px solid #CBD5E1", borderRadius: "8px", p: 1, background: "#F8FAFC" }}>
          <img src={value} alt="Signature" style={{ maxHeight: 80, display: "block" }} />
        </Box>
      ) : (
        <Box sx={{ border: "1.5px dashed #94A3B8", borderRadius: "8px", background: "#fff", position: "relative" }}>
          <canvas
            ref={canvasRef}
            width={360}
            height={90}
            style={{ width: "100%", height: "90px", display: "block", cursor: disabled ? "not-allowed" : "crosshair" }}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={stopDraw}
            onMouseLeave={stopDraw}
          />
          {!disabled && (
            <IconButton
              size="small"
              onClick={clearCanvas}
              title="Clear signature"
              sx={{ position: "absolute", top: 4, right: 4, background: "rgba(255,255,255,0.8)" }}
            >
              <ClearIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </Box>
      )}
    </Box>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseOptions(field) {
  if (field.options && field.options.length > 0) {
    return field.options.map((o) => ({
      label: o.optionLabel,
      value: o.optionValue,
      color: o.colorCode,
    }));
  }
  if (field.optionsJson) {
    try {
      const parsed = JSON.parse(field.optionsJson);
      if (Array.isArray(parsed)) {
        return parsed.map((o) => ({
          label: o.label || o.optionLabel || o.value,
          value: o.value || o.optionValue || o.label,
          color: o.color || o.colorCode,
        }));
      }
    } catch (e) { }
  }
  return [];
}

function evaluateFormula(expr, values) {
  if (!expr || !values) return null;
  try {
    let sanitized = expr;
    // Replace {fieldKey} with values[fieldKey]
    Object.keys(values).forEach((k) => {
      const v = parseFloat(values[k]) || 0;
      sanitized = sanitized.split(`{${k}}`).join(v);
    });
    // Safe evaluation of basic math (digits, +, -, *, /, .)
    if (/^[0-9+\-*/().\s]+$/.test(sanitized)) {
      // eslint-disable-next-line no-eval
      return Function(`'use strict'; return (${sanitized})`)();
    }
  } catch (e) { }
  return null;
}

const commonInputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "9px",
    background: "#ffffff",
    fontSize: 13.5,
    "& fieldset": { borderColor: "#CBD5E1", borderWidth: "1.5px" },
    "&:hover fieldset": { borderColor: "#94A3B8" },
    "&.Mui-focused fieldset": { borderColor: "#2563EB", borderWidth: "2px" },
  },
};
