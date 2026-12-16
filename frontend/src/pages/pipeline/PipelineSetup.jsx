import React, { useState, useEffect } from "react";
import {
  Box, Typography, Button, TextField, Select, MenuItem,
  FormControl, Chip, IconButton, Tooltip, Switch,
  Dialog, DialogContent, Snackbar, Alert,
  FormControlLabel, CircularProgress, Checkbox, Grid,
  DialogActions, DialogTitle,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SettingsIcon from "@mui/icons-material/Settings";
import ArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SaveIcon from "@mui/icons-material/Save";
import CodeIcon from "@mui/icons-material/Code";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import api from "../../api/api";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const C = {
  primary: "#4F46E5", primaryLight: "#EEF2FF", primaryDark: "#4338CA",
  success: "#059669", successBg: "#ECFDF5",
  border: "#E2E8F0", bg: "#F4F7FC", text: "#0F172A", textSub: "#475569", textMuted: "#94A3B8",
};

const FIELD_TYPES = ["text", "big_text", "number", "date", "currency", "dropdown", "checkbox"];
const DEFAULT_BU_LIST = [];

const STAGE_PALETTE = ["#6366F1", "#0EA5E9", "#F59E0B", "#10B981", "#F43F5E", "#8B5CF6", "#06B6D4", "#84CC16"];
const STAGE_BG = ["#EEF2FF", "#E0F2FE", "#FEF3C7", "#ECFDF5", "#FFF1F2", "#F5F3FF", "#ECFEFF", "#F7FEE7"];
const STAGE_TEXT = ["#4338CA", "#0369A1", "#92400E", "#065F46", "#9F1239", "#6D28D9", "#0E7490", "#3F6212"];
const STAGE_BORDER = ["#C7D2FE", "#BAE6FD", "#FDE68A", "#A7F3D0", "#FECDD3", "#DDD6FE", "#A5F3FC", "#BBF7D0"];

const emptyStage = () => ({
  stageCode: "", stageName: "", stageOrder: 0,
  allowNext: true, allowBack: true, isWon: false, isLost: false, pairWithNext: false, fields: [],
});
const emptyField = () => ({
  fieldKey: "", label: "", fieldType: "text", mandatory: false,
  maxLength: "", minValue: "", maxValue: "", currencyCode: "INR",
});

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px", background: "#F8FAFC", fontSize: "13.5px", transition: "all .15s",
    "& fieldset": { borderColor: "#E2E8F0", borderWidth: "1.5px" },
    "&:hover": { background: "#fff" },
    "&:hover fieldset": { borderColor: "#A5B4FC" },
    "&.Mui-focused": { background: "#fff", boxShadow: "0 0 0 3px rgba(79,70,229,0.12)" },
    "&.Mui-focused fieldset": { borderColor: C.primary, borderWidth: "1.5px" },
    "& input": { padding: "8.5px 12px", fontSize: "13.5px", color: C.text, fontWeight: 500 },
  },
};
const selSx = {
  fontSize: "13.5px", borderRadius: "10px", background: "#F8FAFC", transition: "all .15s",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0", borderWidth: "1.5px" },
  "&:hover": { background: "#fff" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#A5B4FC" },
  "&.Mui-focused": { background: "#fff", boxShadow: "0 0 0 3px rgba(79,70,229,0.12)" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.primary, borderWidth: "1.5px" },
  "& .MuiSelect-select": { padding: "8.5px 12px", fontSize: "13.5px", color: C.text, fontWeight: 500 },
};

const Lbl = ({ children, req }) => (
  <Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, textTransform: "uppercase", letterSpacing: ".05em", mb: 0.5 }}>
    {children}{req && <span style={{ color: "#DC2626", marginLeft: 2 }}>*</span>}
  </Typography>
);
const FF = ({ label, req, children }) => (
  <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
    <Lbl req={req}>{label}</Lbl>{children}
  </Box>
);

// ─── KPI CARD (Workspace Setup Pastel-Gradient Style) ────────────────────────
const KpiCard = ({ label, tag, value, bg, border, accent, pillBg, icon: Icon, sublabel }) => (
  <Box sx={{
    background: bg,
    border: `1.5px solid ${border}`,
    borderRadius: "16px",
    px: 2.2, py: 2,
    display: "flex",
    flexDirection: "column",
    gap: 1.5,
    boxShadow: `0 4px 14px ${accent}14`,
    transition: "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: `0 8px 22px ${accent}24`,
      borderColor: accent,
    },
  }}>
    <Box display="flex" alignItems="center" justifyContent="space-between" gap={1.5}>
      <Box display="flex" alignItems="center" gap={1.4} minWidth={0}>
        <Box sx={{
          width: 42, height: 42, borderRadius: "12px",
          background: pillBg, border: `1px solid ${border}`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <Icon sx={{ fontSize: 21, color: accent }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0F172A", lineHeight: 1.2 }}>
            {label}
          </Typography>
          {tag && (
            <Box component="span" sx={{
              display: "inline-block", mt: 0.5, px: 1.1, py: 0.2, borderRadius: "99px",
              fontSize: 10, fontWeight: 700, background: pillBg, color: accent,
            }}>
              {tag}
            </Box>
          )}
        </Box>
      </Box>
      <Box sx={{
        minWidth: 44, height: 44, px: 1.2, borderRadius: "12px",
        background: "#fff", border: `1px solid ${border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 2px 6px rgba(15,23,42,0.06)",
      }}>
        <Typography sx={{ fontSize: 20, fontWeight: 800, color: accent, fontVariantNumeric: "tabular-nums" }}>
          {value}
        </Typography>
      </Box>
    </Box>
    {sublabel && (
      <Box sx={{
        background: "rgba(255,255,255,0.86)", border: "1px solid rgba(148,163,184,0.18)",
        borderRadius: "10px", px: 1.5, py: 0.9,
        display: "flex", alignItems: "center", gap: 0.8,
      }}>
        <TrendingUpIcon sx={{ fontSize: 13, color: accent }} />
        <Typography sx={{ fontSize: 11.5, color: "#475569", fontWeight: 500 }}>{sublabel}</Typography>
      </Box>
    )}
  </Box>
);

// ─── DELETE CONFIRMATION DIALOG ───────────────────────────────────────────────
const DeleteConfirmDialog = ({ open, pipelineName, onConfirm, onCancel, deleting }) => (
  <Dialog
    open={open}
    onClose={onCancel}
    maxWidth="xs"
    fullWidth
    PaperProps={{
      sx: {
        borderRadius: "18px",
        overflow: "hidden",
        boxShadow: "0 24px 64px rgba(220,38,38,0.18)",
      },
    }}
  >
    {/* Red header accent */}
    <Box sx={{ height: 5, background: "linear-gradient(90deg,#DC2626,#F87171)" }} />

    <Box sx={{ px: 3.5, pt: 3.5, pb: 1, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
      {/* Warning icon circle */}
      <Box sx={{
        width: 68, height: 68, borderRadius: "50%",
        background: "linear-gradient(135deg,#FEE2E2,#FECACA)",
        display: "flex", alignItems: "center", justifyContent: "center",
        mb: 2, border: "4px solid #FECACA",
        boxShadow: "0 4px 20px rgba(220,38,38,0.15)",
      }}>
        <WarningAmberRoundedIcon sx={{ fontSize: 36, color: "#DC2626" }} />
      </Box>

      <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#111827", mb: 0.5 }}>
        Delete Pipeline?
      </Typography>
      <Typography sx={{ fontSize: "13px", color: "#6B7280", mb: 0.5 }}>
        You are about to permanently delete
      </Typography>
      <Box sx={{
        background: "#FEF2F2", border: "1.5px solid #FECACA",
        borderRadius: "9px", px: 2, py: 1, mb: 1, width: "100%",
      }}>
        <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#DC2626" }}>
          "{pipelineName}"
        </Typography>
      </Box>
      <Typography sx={{ fontSize: "12px", color: "#9CA3AF", mb: 2 }}>
        This action <strong style={{ color: "#DC2626" }}>cannot be undone</strong>. All stages, fields, and configurations will be lost.
      </Typography>
    </Box>

    <DialogActions sx={{ px: 3.5, pb: 3, pt: 0, gap: 1.5, justifyContent: "stretch" }}>
      <Button
        fullWidth
        onClick={onCancel}
        disabled={deleting}
        sx={{
          textTransform: "none", fontWeight: 700, fontSize: "13px",
          borderRadius: "9px", border: "1.5px solid #E5E7EB",
          color: "#374151", py: 1.1,
          "&:hover": { background: "#F9FAFB", borderColor: "#D1D5DB" },
        }}
      >
        Cancel
      </Button>
      <Button
        fullWidth
        variant="contained"
        onClick={onConfirm}
        disabled={deleting}
        startIcon={deleting ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : <DeleteIcon sx={{ fontSize: 16 }} />}
        sx={{
          textTransform: "none", fontWeight: 700, fontSize: "13px",
          borderRadius: "9px", py: 1.1,
          background: "linear-gradient(135deg,#DC2626,#EF4444)",
          boxShadow: "0 4px 14px rgba(220,38,38,0.35)",
          "&:hover": { background: "linear-gradient(135deg,#B91C1C,#DC2626)", boxShadow: "0 6px 20px rgba(220,38,38,0.45)" },
          "&:disabled": { background: "#FCA5A5", boxShadow: "none" },
        }}
      >
        {deleting ? "Deleting…" : "Yes, Delete"}
      </Button>
    </DialogActions>
  </Dialog>
);

export default function PipelineSetup() {
  const [pipelines, setPipelines] = useState([]);
  const [view, setView] = useState("list");
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });
  const [showJson, setShowJson] = useState(false);
  const [fieldModal, setFieldModal] = useState(null);
  const [editingField, setEditingField] = useState(null);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [buList, setBuList] = useState(DEFAULT_BU_LIST);

  // ── Delete confirmation state ──────────────────────────────────────────────
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: "" });
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    companyId: "", org_id: "", bu_code: "", product_code: "", pipeline_name: "",
    pipeline_code: "", version_no: 1, is_active: true, stages: [],
  });

  const show = (msg, type = "success") => setNotify({ open: true, msg, type });

  const [copying, setCopying] = useState(null); // tracks which pipeline id is being copied

  // Always keep Default Sales Pipeline first, then sort rest
  const sortedPipelines = (arr) => {
    if (!Array.isArray(arr)) return [];
    const isDefault = (p) => {
      const code = (p.pipelineCode || p.pipeline_code || "").toUpperCase();
      const name = (p.pipelineName || p.pipeline_name || "").toLowerCase();
      return code.startsWith("DEFAULT_PIPELINE") || name.includes("default");
    };
    const def = arr.filter(isDefault);
    const rest = arr.filter(p => !isDefault(p));
    return [...def, ...rest];
  };

  const copyPipeline = async (p) => {
    setCopying(p.id);
    try {
      const payload = {
        pipelineName: `${p.pipelineName} (Copy)`,
        pipelineCode: "",          // blank → backend auto-generates unique code
        buCode: p.buCode,
        productCode: p.productCode,
        companyId: p.companyId,
        versionNo: p.versionNo || 1,
        isActive: false,           // copy starts as inactive
        stagesJson: p.stagesJson,
        pipelineSnapshotJson: p.pipelineSnapshotJson,
      };
      await api.post("/DealPipeline", payload);
      const refreshed = (await api.get("/DealPipeline")).data || [];
      setPipelines(sortedPipelines(refreshed));
      show(`"${p.pipelineName}" copied successfully!`, "success");
    } catch (e) {
      show("Failed to copy pipeline", "error");
    } finally {
      setCopying(null);
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true);
      try {
        const r = await api.get("/Product");
        const data = r.data || [];
        setProducts(data);
        const buCodes = [...new Set(data.map(p => p.buCode).filter(Boolean))];
        // buList is now fetched separately from /BusinessUnit API (see useEffect below)
      } catch {
        setProducts([
          { id: 1, product_name: "TOR Shield", product_code: "TOR_SHIELD" },
          { id: 2, product_name: "TOR Energy", product_code: "TOR_ENERGY" },
          { id: 3, product_name: "TOR IoT", product_code: "TOR_IOT" },
          { id: 4, product_name: "i4 Services", product_code: "I4_SERVICES" },
          { id: 5, product_name: "TOR Cloud", product_code: "TOR_CLOUD" },
          { id: 6, product_name: "TOR Automation", product_code: "TOR_AUTO" },
        ]);
      } finally { setLoadingProducts(false); }
    };
    fetchProducts();
  }, []);

  // ── Business Units from /BusinessUnit API ─────────────────────────────────
  useEffect(() => {
    api.get("/BusinessUnit")
      .then(r => {
        const data = Array.isArray(r.data) ? r.data : [];
        const names = [
          ...new Set(
            data
              .filter(bu => (bu.status || "Active").toLowerCase() === "active")
              .map(bu => bu.buName)
              .filter(Boolean)
          ),
        ];
        if (names.length > 0) setBuList(names);
      })
      .catch(() => {}); // silently keep empty list if API fails
  }, []);

  useEffect(() => {
    const fetchPipelines = async () => {
      try {
        const r = await api.get("/DealPipeline");
        const data = r.data || [];
        setPipelines(sortedPipelines(data));
        localStorage.setItem("deal_pipeline_masters", JSON.stringify(data));

        // ── Auto-create a default pipeline if none exist for this account ──
        const accountId = localStorage.getItem('accountId') || '';
        // Use account-scoped flag so each user/account gets their own auto-create check
        const autoCreatedKey = `default_pipeline_auto_created_${accountId}`;
        const autoCreated = localStorage.getItem(autoCreatedKey);
        if (data.length === 0 && !autoCreated) {
          const defaultStages = [
            { stageCode: "STAGE_1", stageName: "New / Inquiry",       stageOrder: 1, allowNext: true, allowBack: false, isWon: false, isLost: false, fields: [] },
            { stageCode: "STAGE_2", stageName: "Qualified",           stageOrder: 2, allowNext: true, allowBack: true,  isWon: false, isLost: false, fields: [] },
            { stageCode: "STAGE_3", stageName: "Proposal Sent",       stageOrder: 3, allowNext: true, allowBack: true,  isWon: false, isLost: false, fields: [] },
            { stageCode: "STAGE_4", stageName: "Under Negotiation",   stageOrder: 4, allowNext: true, allowBack: true,  isWon: false, isLost: false, fields: [] },
            { stageCode: "STAGE_5", stageName: "Won",                 stageOrder: 5, allowNext: false, allowBack: true, isWon: true,  isLost: false, pairWithNext: true,  fields: [] },
            { stageCode: "STAGE_6", stageName: "Lost",                stageOrder: 6, allowNext: false, allowBack: true, isWon: false, isLost: true,  pairWithNext: false, fields: [] },
          ];
          // Unique pipeline_code per account — prevents 400 unique-constraint error
          const uniqueCode = `DEFAULT_PIPELINE_${accountId || Date.now()}`;
          const stagesJson = JSON.stringify({
            pipelineCode: uniqueCode, pipelineName: "Default Sales Pipeline",
            companyId: accountId, buCode: "GENERAL", productCode: "ALL",
            versionNo: 1, stages: defaultStages,
          });
          const defaultPayload = {
            pipeline_name: "Default Sales Pipeline",
            pipeline_code: uniqueCode,
            bu_code: "GENERAL",
            product_code: "ALL",
            company_id: accountId,
            is_active: true,
            version_no: 1,
            stages_json: stagesJson,
          };
          try {
            localStorage.setItem(autoCreatedKey, 'true');
            await api.post("/DealPipeline", defaultPayload);
            const refreshed = (await api.get("/DealPipeline")).data || [];
            setPipelines(sortedPipelines(refreshed));
            localStorage.setItem("deal_pipeline_masters", JSON.stringify(refreshed));
            show("✅ Default Sales Pipeline created automatically!", "success");
          } catch (err) {
            localStorage.removeItem(autoCreatedKey);
            // Server rejected — silently ignore
          }
        }
      } catch {
        const saved = localStorage.getItem("deal_pipeline_masters");
        if (saved) setPipelines(sortedPipelines(JSON.parse(saved)));
      }
    };
    fetchPipelines();
  }, []);

  const resetForm = () => setForm({
    companyId: "", org_id: "", bu_code: "", product_code: "", pipeline_name: "",
    pipeline_code: "", version_no: 1, is_active: true, stages: [],
  });

  const addStage = () => {
    const s = emptyStage();
    s.stageOrder = form.stages.length + 1;
    s.stageCode = `STAGE_${form.stages.length + 1}`;
    s.stageName = `Stage ${form.stages.length + 1}`;
    setForm(p => ({ ...p, stages: [...p.stages, s] }));
  };

  const updateStage = (idx, key, val) => {
    setForm(p => {
      const stages = [...p.stages];
      stages[idx] = { ...stages[idx], [key]: val };
      return { ...p, stages };
    });
  };

  const moveStage = (idx, dir) => {
    setForm(p => {
      const stages = [...p.stages];
      const target = idx + dir;
      if (target < 0 || target >= stages.length) return p;
      [stages[idx], stages[target]] = [stages[target], stages[idx]];
      stages.forEach((s, i) => s.stageOrder = i + 1);
      return { ...p, stages };
    });
  };

  const removeStage = (idx) => {
    setForm(p => {
      const stages = p.stages.filter((_, i) => i !== idx);
      stages.forEach((s, i) => s.stageOrder = i + 1);
      return { ...p, stages };
    });
  };

  const addField = (stageIdx, field) => {
    setForm(p => {
      const stages = [...p.stages];
      stages[stageIdx] = { ...stages[stageIdx], fields: [...stages[stageIdx].fields, field] };
      return { ...p, stages };
    });
  };

  const updateField = (stageIdx, fieldIdx, field) => {
    setForm(p => {
      const stages = [...p.stages];
      const fields = [...stages[stageIdx].fields];
      fields[fieldIdx] = field;
      stages[stageIdx] = { ...stages[stageIdx], fields };
      return { ...p, stages };
    });
  };

  const removeField = (stageIdx, fieldIdx) => {
    setForm(p => {
      const stages = [...p.stages];
      stages[stageIdx].fields = stages[stageIdx].fields.filter((_, i) => i !== fieldIdx);
      return { ...p, stages };
    });
  };

  const savePipelines = (list) => {
    setPipelines(sortedPipelines(list));
    localStorage.setItem("deal_pipeline_masters", JSON.stringify(list));
  };

  const savePipeline = async () => {
    if (!form.pipeline_name || !form.pipeline_code || !form.bu_code || !form.product_code) {
      show("Please fill all required fields", "error"); return;
    }
    if (form.stages.length === 0) { show("Add at least one stage", "error"); return; }

    // BUG FIX #3: Reject duplicate stage names within the same pipeline
    const stageNames = form.stages.map(s => s.stageName.trim().toLowerCase()).filter(Boolean);
    const duplicateNames = stageNames.filter((name, i) => stageNames.indexOf(name) !== i);
    if (duplicateNames.length > 0) {
      show(`Duplicate stage name: "${form.stages.find(s => s.stageName.trim().toLowerCase() === duplicateNames[0])?.stageName}". Each stage must have a unique name.`, "error");
      return;
    }

    // BUG FIX #3b: Reject duplicate stage codes within the same pipeline
    const stageCodes = form.stages.map(s => s.stageCode.trim().toUpperCase()).filter(Boolean);
    const duplicateCodes = stageCodes.filter((code, i) => stageCodes.indexOf(code) !== i);
    if (duplicateCodes.length > 0) {
      show(`Duplicate stage code: "${duplicateCodes[0]}". Each stage must have a unique code.`, "error");
      return;
    }
    if (!form.id || typeof form.id !== "number" || form.id >= 1e12) {
      const codeExists = pipelines.some(p => (p.pipelineCode || p.pipeline_code) === form.pipeline_code);
      if (codeExists) { show(`Pipeline code '${form.pipeline_code}' already exists.`, "error"); return; }
    }
    const stagesJson = {
      pipelineCode: form.pipeline_code, pipelineName: form.pipeline_name,
      companyId: form.companyId, orgId: form.org_id, buCode: form.bu_code, productCode: form.product_code,
      versionNo: form.version_no, stages: form.stages,
    };
    const payload = {
      pipeline_name: form.pipeline_name, pipeline_code: form.pipeline_code,
      bu_code: form.bu_code, product_code: form.product_code,
      company_id: form.companyId || form.company_id || "",
      version_no: form.version_no || 1, is_active: form.is_active !== false,
      stages_json: JSON.stringify(stagesJson),
    };
    try {
      if (form.id && typeof form.id === "number" && form.id < 1e12) {
        await api.put(`/DealPipeline/${form.id}`, payload);
        show("Pipeline updated successfully!");
      } else {
        await api.post("/DealPipeline", payload);
        show("Pipeline created successfully!");
      }
      const list = (await api.get("/DealPipeline")).data || [];
      savePipelines(list);
    } catch (err) {
      show("Failed to save: " + (err?.response?.data?.message || err?.message || "Unknown error"), "error");
      return;
    }
    setView("list"); resetForm();
  };

  const editPipeline = (p) => {
    let stages = [];
    try { stages = JSON.parse(p.stagesJson || p.stages_json)?.stages || []; } catch { }
    setForm({
      id: p.id,
      pipeline_name: p.pipelineName || p.pipeline_name || "",
      pipeline_code: p.pipelineCode || p.pipeline_code || "",
      org_id: p.orgId || p.org_id || "",
      bu_code: p.buCode || p.bu_code || "",
      product_code: p.productCode || p.product_code || "",
      companyId: p.companyId || p.company_id || "",
      version_no: parseInt(String(p.versionNo || p.version_no || "1").replace(/^v/i, "")) || 1,
      is_active: p.isActive !== undefined ? p.isActive : (p.is_active !== undefined ? p.is_active : true),
      stages,
    });
    setView("edit");
  };

  const toggleActive = async (id) => {
    try {
      await api.patch(`/DealPipeline/${id}/toggle`);
      const list = (await api.get("/DealPipeline")).data || [];
      savePipelines(list);
      const pipe = list.find(p => p.id === id);
      show(pipe?.is_active ? "Pipeline activated" : "Pipeline deactivated");
    } catch { show("Failed to toggle pipeline status", "error"); }
  };

  // ── Open delete confirmation ───────────────────────────────────────────────
  const openDeleteDialog = (id, name) => {
    setDeleteDialog({ open: true, id, name });
  };

  // ── Confirm delete ─────────────────────────────────────────────────────────
  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/DealPipeline/${deleteDialog.id}`);
      const list = (await api.get("/DealPipeline")).data || [];
      savePipelines(list);
      setDeleteDialog({ open: false, id: null, name: "" });
      show(`Pipeline "${deleteDialog.name}" deleted successfully`, "warning");
    } catch {
      show("Failed to delete pipeline. Please try again.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    if (!deleting) setDeleteDialog({ open: false, id: null, name: "" });
  };

  const generatedJson = () => ({
    pipelineCode: form.pipeline_code, pipelineName: form.pipeline_name,
    companyId: form.companyId, buCode: form.bu_code, productCode: form.product_code,
    versionNo: form.version_no, stages: form.stages,
  });

  // ── FIELD MODAL ────────────────────────────────────────────────────────────
  const FieldModal = ({ stageIdx }) => {
    const [f, setF] = useState(
      editingField ? form.stages[stageIdx].fields[editingField.fieldIdx] : emptyField()
    );
    return (
      <Dialog open maxWidth="sm" fullWidth onClose={() => { setFieldModal(null); setEditingField(null); }}>
        <Box sx={{ background: "linear-gradient(135deg,#1a237e,#0288d1)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#fff" }}>
            {editingField ? "Edit Field" : "Add Field to Stage"}
          </Typography>
          <IconButton onClick={() => { setFieldModal(null); setEditingField(null); }} sx={{ color: "#fff", opacity: .7 }}>
            <DeleteIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
            <FF label="Field Label" req>
              <TextField value={f.label} onChange={e => setF(p => ({ ...p, label: e.target.value }))} size="small" fullWidth sx={inputSx} />
            </FF>
            <FF label="Field Key" req>
              <TextField value={f.fieldKey} onChange={e => setF(p => ({ ...p, fieldKey: e.target.value.replace(/\s/g, "_").toLowerCase() }))} size="small" fullWidth sx={inputSx} placeholder="auto_from_label" />
            </FF>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
            <FF label="Field Type">
              <FormControl fullWidth size="small">
                <Select value={f.fieldType} onChange={e => setF(p => ({ ...p, fieldType: e.target.value }))} sx={selSx}>
                  {FIELD_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </Select>
              </FormControl>
            </FF>
            <FF label="Currency Code">
              <TextField value={f.currencyCode} onChange={e => setF(p => ({ ...p, currencyCode: e.target.value }))} size="small" fullWidth sx={inputSx} disabled={f.fieldType !== "currency"} />
            </FF>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2, mb: 2 }}>
            <FF label="Max Length"><TextField value={f.maxLength} onChange={e => setF(p => ({ ...p, maxLength: e.target.value }))} size="small" fullWidth sx={inputSx} type="number" /></FF>
            <FF label="Min Value"><TextField value={f.minValue} onChange={e => setF(p => ({ ...p, minValue: e.target.value }))} size="small" fullWidth sx={inputSx} type="number" /></FF>
            <FF label="Max Value"><TextField value={f.maxValue} onChange={e => setF(p => ({ ...p, maxValue: e.target.value }))} size="small" fullWidth sx={inputSx} type="number" /></FF>
          </Box>
          <FormControlLabel
            control={<Checkbox checked={f.mandatory} onChange={e => setF(p => ({ ...p, mandatory: e.target.checked }))} sx={{ "&.Mui-checked": { color: C.primary } }} />}
            label={<Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>Required / Mandatory Field</Typography>}
          />
          <Box sx={{ display: "flex", gap: 1.5, mt: 3, justifyContent: "flex-end" }}>
            <Button onClick={() => { setFieldModal(null); setEditingField(null); }}
              sx={{ textTransform: "none", borderRadius: "8px", border: "1.5px solid #DADCE0", color: C.text }}>
              Cancel
            </Button>
            <Button variant="contained" onClick={() => {
              if (!f.label || !f.fieldType) { show("Label and type are required", "error"); return; }
              const fk = f.fieldKey || f.label.replace(/\s+/g, "_").toLowerCase();
              const field = { ...f, fieldKey: fk };
              if (editingField) updateField(stageIdx, editingField.fieldIdx, field);
              else addField(stageIdx, field);
              setFieldModal(null); setEditingField(null);
            }} sx={{
              background: "linear-gradient(135deg,#1a237e,#0288d1)",
              "&:hover": { background: "linear-gradient(135deg,#0d1757,#0277bd)" },
              textTransform: "none", borderRadius: "8px", fontWeight: 700, px: 3,
            }}>
              {editingField ? "Update Field" : "Add Field"}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    );
  };

  // ── LIST VIEW ─────────────────────────────────────────────────────────────
  if (view === "list") return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(180deg, #F3F6FD 0%, #F7F9FC 100%)", minHeight: "calc(100vh - 64px)", width: "100%", boxSizing: "border-box" }}>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        pipelineName={deleteDialog.name}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        deleting={deleting}
      />

      {/* ── TOP HEADER BAR ── */}
      <Box sx={{
        background: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 52%, #0284C7 100%)",
        borderRadius: "16px",
        px: 3, py: 2.2, mb: 2.5,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2,
        boxShadow: "0 10px 28px rgba(67,56,202,0.22)",
      }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box sx={{
            width: 44, height: 44, borderRadius: "12px",
            background: "rgba(255,255,255,0.16)",
            border: "1px solid rgba(255,255,255,0.24)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <AccountTreeIcon sx={{ fontSize: 22, color: "#fff" }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 20, fontWeight: 800, color: "#fff", lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              Pipeline Setup
            </Typography>
            <Typography sx={{ fontSize: 12, color: "rgba(255,255,255,0.72)", mt: 0.2 }}>
              Configure deal pipelines, stages &amp; rules by Business Unit &amp; Product
            </Typography>
          </Box>
        </Box>
        <Button
          startIcon={<AddIcon />}
          onClick={() => { resetForm(); setView("create"); }}
          sx={{
            background: "#fff", color: "#4338CA", fontWeight: 700, fontSize: 13,
            borderRadius: "10px", px: 2.4, py: 0.95, textTransform: "none",
            boxShadow: "0 2px 10px rgba(15,23,42,0.14)",
            "&:hover": { background: "#F8FAFC", transform: "translateY(-1px)" },
          }}>
          New Pipeline
        </Button>
      </Box>

      {/* ── KPI CARDS (Full-width 3-column grid) ── */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2, mb: 2.5 }}>
        <KpiCard
          label="Total Pipelines"
          tag="Configured"
          value={pipelines.length}
          sublabel="All deal pipelines in workspace"
          bg="linear-gradient(135deg, #EEF2FF 0%, #F8FAFF 55%, #FFFFFF 100%)"
          border="#C7D2FE"
          accent="#4338CA"
          pillBg="#E0E7FF"
          icon={AccountTreeIcon}
        />
        <KpiCard
          label="Active Pipelines"
          tag="Running"
          value={pipelines.filter(p => p.isActive || p.is_active).length}
          sublabel="Currently active for deal tracking"
          bg="linear-gradient(135deg, #ECFDF5 0%, #F4FBF8 55%, #FFFFFF 100%)"
          border="#A7F3D0"
          accent="#047857"
          pillBg="#D1FAE5"
          icon={CheckCircleOutlineIcon}
        />
        <KpiCard
          label="Inactive Pipelines"
          tag="Paused"
          value={pipelines.filter(p => !(p.isActive || p.is_active)).length}
          sublabel="Archived or paused configurations"
          bg="linear-gradient(135deg, #F5F3FF 0%, #FAF8FF 55%, #FFFFFF 100%)"
          border="#DDD6FE"
          accent="#6D28D9"
          pillBg="#EDE9FE"
          icon={PauseCircleOutlineIcon}
        />
      </Box>

      {/* ── PIPELINE CARDS CONTAINER ── */}
      <Box sx={{
        background: "#fff", borderRadius: "16px",
        boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
        border: "1px solid #E2E8F0", overflow: "hidden",
      }}>
        <Box sx={{
          px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between",
          borderBottom: "1px solid #F1F5F9", background: "#fff",
        }}>
          <Box display="flex" alignItems="center" gap={1}>
            <AccountTreeIcon sx={{ fontSize: 18, color: "#64748B" }} />
            <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#1E293B" }}>All Pipelines</Typography>
            <Box sx={{ background: "#EEF2F7", borderRadius: "20px", px: 1.2, py: 0.2, ml: 0.5 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#64748B" }}>{pipelines.length}</Typography>
            </Box>
          </Box>
        </Box>

        {pipelines.length === 0 ? (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: 10, gap: 2 }}>
            <Typography sx={{ fontSize: 52 }}>🔧</Typography>
            <Typography sx={{ fontSize: "17px", fontWeight: 700, color: "#1E293B" }}>No pipelines configured yet</Typography>
            <Typography sx={{ fontSize: "13px", color: "#94A3B8" }}>Create your first pipeline to power the deal stage tracker</Typography>
            <Button variant="contained" onClick={() => { resetForm(); setView("create"); }}
              sx={{
                background: "linear-gradient(135deg,#1a237e,#0288d1)",
                textTransform: "none", borderRadius: "10px", fontWeight: 600, mt: 1, px: 3,
                "&:hover": { background: "linear-gradient(135deg,#0d1757,#0277bd)" },
              }}>
              + New Pipeline
            </Button>
          </Box>
        ) : (
          <Box sx={{ p: 2.5, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 2 }}>
            {pipelines.map((p) => {
              const isActive = p.isActive || p.is_active;
              let stageNames = [];
              try { stageNames = JSON.parse(p.stagesJson || p.stages_json)?.stages?.map(s => s.stageName) || []; } catch { }
              const version = `v${String(p.versionNo || p.version_no || "").replace(/^v/i, "")}`;
              const pipelineName = p.pipelineName || p.pipeline_name;

              return (
                <Box key={p.id} sx={{
                  background: "#fff",
                  border: `1.5px solid ${isActive ? "#BFDBFE" : "#E2E8F0"}`,
                  borderRadius: "14px", overflow: "hidden",
                  transition: "box-shadow 0.18s, transform 0.18s",
                  "&:hover": { boxShadow: "0 6px 24px rgba(37,99,235,0.10)", transform: "translateY(-2px)" },
                }}>
                  {/* Top accent bar */}
                  <Box sx={{
                    height: 4,
                    background: isActive
                      ? "linear-gradient(90deg,#1a237e,#0288d1)"
                      : "linear-gradient(90deg,#CBD5E1,#94A3B8)",
                  }} />

                  {/* Card Header */}
                  <Box sx={{
                    px: 2.5, py: 1.8,
                    background: isActive ? "#EFF6FF" : "#F8FAFC",
                    borderBottom: `1px solid ${isActive ? "#BFDBFE" : "#E5E7EB"}`,
                    display: "flex", alignItems: "flex-start", justifyContent: "space-between",
                  }}>
                    <Box>
                      <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: isActive ? "#1E40AF" : "#374151", lineHeight: 1.3 }}>
                        {pipelineName}
                      </Typography>
                      <Typography sx={{ fontSize: "11px", color: isActive ? "#3B82F6" : "#9CA3AF", fontFamily: "monospace", mt: 0.4 }}>
                        {p.pipelineCode || p.pipeline_code} · {version}
                      </Typography>
                    </Box>
                    <Chip
                      label={isActive ? "Active" : "Inactive"}
                      size="small"
                      sx={{
                        fontWeight: 700, fontSize: 11, borderRadius: "6px", height: 22,
                        background: isActive ? "#2563EB22" : "#94A3B822",
                        color: isActive ? "#2563EB" : "#64748B",
                        ml: 1, mt: 0.2, flexShrink: 0,
                      }}
                    />
                  </Box>

                  {/* Card Body */}
                  <Box sx={{ px: 2.5, py: 2 }}>
                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 20px", mb: 2 }}>
                      {[
                        ["Business Unit", p.buCode || p.bu_code],
                        ["Product", p.productCode || p.product_code],
                        ["Stages", stageNames.length],
                        ["Version", version],
                      ].map(([label, val]) => (
                        <Box key={label}>
                          <Typography sx={{ fontSize: "10px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em", mb: 0.3 }}>
                            {label}
                          </Typography>
                          <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#0F172A" }}>{val}</Typography>
                        </Box>
                      ))}
                    </Box>

                    {stageNames.length > 0 && (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.7, mb: 2 }}>
                        {stageNames.slice(0, 5).map((name, si) => (
                          <Box key={si} sx={{
                            px: 1.2, py: 0.4, borderRadius: "6px",
                            fontSize: "11px", fontWeight: 500,
                            background: STAGE_BG[si % STAGE_BG.length],
                            color: STAGE_TEXT[si % STAGE_TEXT.length],
                            border: `1px solid ${STAGE_BORDER[si % STAGE_BORDER.length]}`,
                          }}>{name}</Box>
                        ))}
                        {stageNames.length > 5 && (
                          <Box sx={{ px: 1.2, py: 0.4, borderRadius: "6px", fontSize: "11px", color: "#94A3B8", background: "#F1F5F9", border: "1px solid #E2E8F0" }}>
                            +{stageNames.length - 5} more
                          </Box>
                        )}
                      </Box>
                    )}

                    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <Button size="small" startIcon={<EditIcon sx={{ fontSize: 13 }} />} onClick={() => editPipeline(p)}
                        sx={{
                          flex: 1, textTransform: "none", fontSize: "12px", fontWeight: 600,
                          color: "#2563EB", background: "#EFF6FF", border: "1px solid #BFDBFE",
                          borderRadius: "8px", py: 0.8,
                          "&:hover": { background: "#2563EB", color: "#fff", borderColor: "#2563EB" },
                        }}>Edit</Button>
                      <Tooltip title="Copy to New Pipeline" arrow>
                        <Button size="small"
                          startIcon={copying === p.id ? null : <ContentCopyIcon sx={{ fontSize: 13 }} />}
                          disabled={copying === p.id}
                          onClick={() => copyPipeline(p)}
                          sx={{
                            flex: 1, textTransform: "none", fontSize: "12px", fontWeight: 600,
                            color: "#0891B2", background: "#ECFEFF", border: "1px solid #A5F3FC",
                            borderRadius: "8px", py: 0.8,
                            "&:hover": { background: "#0891B2", color: "#fff", borderColor: "#0891B2" },
                            "&:disabled": { opacity: 0.6 },
                          }}>
                          {copying === p.id ? "Copying…" : "Copy"}
                        </Button>
                      </Tooltip>
                      <Button size="small" onClick={() => toggleActive(p.id)}
                        sx={{
                          flex: 1, textTransform: "none", fontSize: "12px", fontWeight: 600,
                          color: isActive ? "#6B7280" : "#059669",
                          background: isActive ? "#F3F4F6" : "#ECFDF5",
                          border: `1px solid ${isActive ? "#E5E7EB" : "#A7F3D0"}`,
                          borderRadius: "8px", py: 0.8,
                          "&:hover": { background: isActive ? "#E5E7EB" : "#D1FAE5" },
                        }}>{isActive ? "Deactivate" : "Activate"}</Button>

                      {/* ── Delete button now opens confirmation dialog ── */}
                      <Tooltip title="Delete Pipeline" arrow>
                        <IconButton
                          size="small"
                          onClick={() => openDeleteDialog(p.id, pipelineName)}
                          sx={{
                            width: 34, height: 34, borderRadius: "8px",
                            border: "1px solid #FECACA", color: "#DC2626",
                            "&:hover": { background: "#FEE2E2", borderColor: "#FCA5A5", transform: "scale(1.08)" },
                            transition: "all 0.15s",
                          }}
                        >
                          <DeleteIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* ── Snackbar with icon & rich styling ── */}
      <Snackbar
        open={notify.open}
        autoHideDuration={3500}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        onClose={() => setNotify(n => ({ ...n, open: false }))}
        sx={{ mt: 1 }}
      >
        <Alert
          severity={notify.type}
          variant="filled"
          onClose={() => setNotify(n => ({ ...n, open: false }))}
          sx={{
            borderRadius: "12px",
            fontWeight: 700,
            fontSize: "13px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
            minWidth: 280,
            alignItems: "center",
            "& .MuiAlert-icon": { fontSize: 20 },
          }}
        >
          {notify.msg}
        </Alert>
      </Snackbar>
    </Box>
  );

  // ── CREATE / EDIT VIEW ────────────────────────────────────────────────────
  return (
    <Box sx={{ background: C.bg, height: "calc(100vh - 64px)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {fieldModal !== null && <FieldModal stageIdx={fieldModal} />}

      {showJson && (
        <Dialog open maxWidth="md" fullWidth onClose={() => setShowJson(false)}>
          <Box sx={{ background: "#1E293B", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "14px" }}>📋 Pipeline JSON Preview</Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Button onClick={() => setShowJson(false)} size="small" sx={{ color: "rgba(255,255,255,.8)", borderColor: "rgba(255,255,255,.3)", border: "1px solid", textTransform: "none", fontSize: "12px", px: 1.5, py: 0.4, borderRadius: "6px", "&:hover": { background: "rgba(255,255,255,.1)" } }}>Cancel</Button>
              <IconButton onClick={() => setShowJson(false)} sx={{ color: "rgba(255,255,255,.7)" }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>
          </Box>
          <Box sx={{ background: "#0F172A", p: 3, maxHeight: "70vh", overflow: "auto" }}>
            <pre style={{ color: "#E2E8F0", fontSize: "12px", margin: 0, fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
              {JSON.stringify(generatedJson(), null, 2)}
            </pre>
          </Box>
        </Dialog>
      )}

      {/* Create/Edit Header */}
      <Box sx={{
        background: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 55%, #0284C7 100%)",
        px: 3, py: 2, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 4px 18px rgba(67,56,202,0.22)",
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Button onClick={() => setView("list")}
            sx={{
              color: "rgba(255,255,255,.85)", textTransform: "none",
              border: "1px solid rgba(255,255,255,.35)", borderRadius: "8px",
              fontSize: "12px", fontWeight: 600, py: 0.6, px: 1.5,
              "&:hover": { background: "rgba(255,255,255,0.12)" },
            }}>← Back</Button>
          <Box sx={{ width: 36, height: 36, borderRadius: "9px", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AccountTreeIcon sx={{ fontSize: 19, color: "#fff" }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>
              {view === "edit" ? "Edit Pipeline" : "Create New Pipeline"}
            </Typography>
            <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,0.6)" }}>
              {view === "edit" ? "Update pipeline configuration" : "Set up stages, fields & rules"}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button startIcon={<CodeIcon sx={{ fontSize: 15 }} />} onClick={() => setShowJson(true)}
            sx={{
              color: "rgba(255,255,255,.85)", textTransform: "none", borderRadius: "9px",
              border: "1px solid rgba(255,255,255,.35)", fontSize: "13px", fontWeight: 600,
              "&:hover": { background: "rgba(255,255,255,0.1)" },
            }}>Preview JSON</Button>
          <Button variant="contained" startIcon={<SaveIcon sx={{ fontSize: 15 }} />} onClick={savePipeline}
            sx={{
              background: "#fff", color: "#1a237e", "&:hover": { background: "#EFF6FF" },
              textTransform: "none", borderRadius: "9px", fontWeight: 800, px: 3, fontSize: "13px", boxShadow: "none",
            }}>Save Pipeline</Button>
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: "auto", p: 2.5 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 3fr", gap: 2.5 }}>

          {/* LEFT: Pipeline Settings */}
          <Box>
            <Box sx={{ background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,.06)", mb: 2 }}>
              <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", borderBottom: "1px solid #BFDBFE" }}>
                <Typography sx={{ fontSize: "13px", fontWeight: 800, color: C.primary }}>⚙️ Pipeline Configuration</Typography>
              </Box>
              <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
                <FF label="Pipeline Name" req>
                  <TextField value={form.pipeline_name} onChange={e => {
                    const name = e.target.value;
                    const autoCode = name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
                    setForm(p => ({ ...p, pipeline_name: name, pipeline_code: autoCode ? `PIPE_${autoCode}` : "" }));
                  }} size="small" fullWidth sx={inputSx} placeholder="e.g. Enterprise Shield Pipeline" />
                </FF>
                <FF label="Pipeline Code (Auto-generated)" req>
                  <TextField
                    value={form.pipeline_code}
                    onChange={e => setForm(p => ({ ...p, pipeline_code: e.target.value.toUpperCase().replace(/\s/g, "_") }))}
                    size="small" fullWidth sx={{ ...inputSx, "& .MuiInputBase-root": { background: "#F8FAFC" } }}
                    placeholder="Auto-generated from name"
                    InputProps={{ endAdornment: <Box sx={{ fontSize: 10, color: "#64748B", whiteSpace: "nowrap", pl: 0.5, fontStyle: "italic" }}>auto</Box> }}
                    error={pipelines.some(p => (p.pipelineCode || p.pipeline_code) === form.pipeline_code && form.pipeline_code && (!form.id || form.id >= 1e12))}
                    helperText={pipelines.some(p => (p.pipelineCode || p.pipeline_code) === form.pipeline_code && form.pipeline_code && (!form.id || form.id >= 1e12)) ? "This code is already taken" : "Auto-generated · you can edit if needed"}
                  />
                </FF>
                <FF label="Business Unit" req>
                  <FormControl fullWidth size="small">
                    <Select value={form.bu_code} onChange={e => setForm(p => ({ ...p, bu_code: e.target.value }))} sx={selSx} displayEmpty>
                      <MenuItem value=""><em style={{ color: "#94A3B8" }}>Select Business Unit</em></MenuItem>
                      {buList.map(b => <MenuItem key={b} value={b}>{b}</MenuItem>)}
                    </Select>
                  </FormControl>
                </FF>
                <FF label="Product" req>
                  <FormControl fullWidth size="small">
                    <Select value={form.product_code} onChange={e => setForm(p => ({ ...p, product_code: e.target.value }))} sx={selSx} displayEmpty>
                      <MenuItem value=""><em style={{ color: "#94A3B8" }}>{loadingProducts ? "Loading…" : "Select Product"}</em></MenuItem>
                      {products.map(prod => (
                        <MenuItem key={prod.id} value={prod.productCode || prod.product_code || prod.productName || prod.product_name}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box sx={{ width: 7, height: 7, borderRadius: "50%", background: C.primary, flexShrink: 0 }} />
                            <Typography sx={{ fontSize: 13 }}>
                              {prod.productName || prod.product_name}
                              {(prod.productCode || prod.product_code) && <span style={{ fontSize: 11, color: "#94A3B8", marginLeft: 6 }}>({prod.productCode || prod.product_code})</span>}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {loadingProducts && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                      <CircularProgress size={10} sx={{ color: C.primary }} />
                      <Typography sx={{ fontSize: 10.5, color: "#94A3B8" }}>Fetching products…</Typography>
                    </Box>
                  )}
                </FF>
                <FF label="Company ID">
                  <TextField value={form.companyId} onChange={e => setForm(p => ({ ...p, companyId: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="e.g. 101" />
                </FF>
                <FF label="Org ID">
                  <TextField value={form.org_id || ""} onChange={e => setForm(p => ({ ...p, org_id: e.target.value }))} size="small" fullWidth sx={inputSx} placeholder="e.g. ORG-001" />
                </FF>
                <FF label="Version">
                  <TextField value={form.version_no} onChange={e => setForm(p => ({ ...p, version_no: parseInt(e.target.value) || 1 }))} size="small" fullWidth sx={inputSx} type="number" />
                </FF>
                <FormControlLabel
                  control={<Switch checked={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))}
                    sx={{ "& .MuiSwitch-thumb": { background: form.is_active ? "#2563EB" : "#94A3B8" }, "& .Mui-checked+.MuiSwitch-track": { background: "#BFDBFE" } }} />}
                  label={<Typography sx={{ fontSize: "13px", fontWeight: 600, color: form.is_active ? "#2563EB" : "#6B7280" }}>{form.is_active ? "Active" : "Inactive"}</Typography>}
                />
              </Box>
            </Box>
          </Box>

          {/* RIGHT: Stage Builder */}
          <Box>
            <Box sx={{ background: "#fff", border: "1.5px solid #E2E8F0", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,.06)" }}>
              <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#FFF7ED,#FED7AA)", borderBottom: "1px solid #FDE68A", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#92400E" }}>📋 Stage Builder ({form.stages.length} stages)</Typography>
                <Button size="small" startIcon={<AddIcon sx={{ fontSize: 14 }} />} onClick={addStage}
                  sx={{ textTransform: "none", fontSize: "12px", color: "#92400E", background: "#FED7AA", borderRadius: "8px", fontWeight: 700, "&:hover": { background: "#92400E", color: "#fff" } }}>
                  Add Stage
                </Button>
              </Box>
              <Box sx={{ p: 2 }}>
                {form.stages.length === 0
                  ? <Box sx={{ textAlign: "center", py: 6, color: "#9CA3AF" }}>
                    <Typography sx={{ fontSize: 44, mb: 1 }}>📭</Typography>
                    <Typography sx={{ fontSize: "13.5px", fontWeight: 500 }}>No stages yet. Click "Add Stage" to begin building your pipeline.</Typography>
                  </Box>
                  : form.stages.map((stage, idx) => {
                    const stageCol = STAGE_PALETTE[idx % STAGE_PALETTE.length];
                    return (
                      <Box key={idx} sx={{ mb: 2, background: "#F8FAFC", border: `1.5px solid ${stageCol}30`, borderRadius: "12px", overflow: "hidden" }}>
                        <Box sx={{ px: 2, py: 1.5, background: `linear-gradient(135deg,${stageCol}12,${stageCol}08)`, display: "flex", alignItems: "center", gap: 1.5, borderBottom: `1px solid ${stageCol}20` }}>
                          <Box sx={{ width: 28, height: 28, borderRadius: "50%", background: stageCol, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#fff" }}>{idx + 1}</Typography>
                          </Box>
                          <Box sx={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                            <TextField value={stage.stageName} onChange={e => updateStage(idx, "stageName", e.target.value)} size="small" placeholder="Stage Name"
                              sx={{ ...inputSx, "& .MuiOutlinedInput-root": { ...inputSx["& .MuiOutlinedInput-root"], background: "#fff" } }} />
                            <TextField value={stage.stageCode} onChange={e => updateStage(idx, "stageCode", e.target.value.toUpperCase().replace(/\s/g, "_"))} size="small" placeholder="STAGE_CODE"
                              sx={{ ...inputSx, "& .MuiOutlinedInput-root": { ...inputSx["& .MuiOutlinedInput-root"], background: "#fff" } }} />
                          </Box>
                          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                            <Tooltip title="Move Up"><IconButton size="small" onClick={() => moveStage(idx, -1)} disabled={idx === 0} sx={{ p: 0.5, borderRadius: "6px", "&:hover": { background: C.primaryLight } }}><ArrowUpIcon sx={{ fontSize: 18 }} /></IconButton></Tooltip>
                            <Tooltip title="Move Down"><IconButton size="small" onClick={() => moveStage(idx, 1)} disabled={idx === form.stages.length - 1} sx={{ p: 0.5, borderRadius: "6px", "&:hover": { background: C.primaryLight } }}><ArrowDownIcon sx={{ fontSize: 18 }} /></IconButton></Tooltip>
                            <Tooltip title="Remove Stage"><IconButton size="small" onClick={() => removeStage(idx)} sx={{ p: 0.5, borderRadius: "6px", color: "#DC2626", "&:hover": { background: "#FEE2E2" } }}><DeleteIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                          </Box>
                        </Box>
                        <Box sx={{ px: 2, py: 1, display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap", borderBottom: "1px solid #F1F5F9" }}>
                          {[
                            { key: "allowNext", label: "Allow Advance", checked: stage.allowNext },
                            { key: "allowBack", label: "Allow Revert", checked: stage.allowBack },
                          ].map(opt => (
                            <FormControlLabel key={opt.key}
                              control={<Checkbox size="small" checked={opt.checked} onChange={e => updateStage(idx, opt.key, e.target.checked)} sx={{ "&.Mui-checked": { color: C.primary } }} />}
                              label={<Typography sx={{ fontSize: "12px" }}>{opt.label}</Typography>}
                            />
                          ))}
                          {/* BUG FIX #2: Won/Lost are mutually exclusive – selecting one deselects the other */}
                          <FormControlLabel
                            control={<Checkbox size="small" checked={stage.isWon || false} onChange={e => {
                              const checked = e.target.checked;
                              setForm(p => {
                                const stages = [...p.stages];
                                stages[idx] = { ...stages[idx], isWon: checked, isLost: checked ? false : stages[idx].isLost };
                                return { ...p, stages };
                              });
                            }} sx={{ "&.Mui-checked": { color: "#059669" } }} />}
                            label={<Typography sx={{ fontSize: "12px", color: "#059669", fontWeight: 600 }}>Won Stage 🏆</Typography>}
                          />
                          <FormControlLabel
                            control={<Checkbox size="small" checked={stage.isLost || false} onChange={e => {
                              const checked = e.target.checked;
                              setForm(p => {
                                const stages = [...p.stages];
                                stages[idx] = { ...stages[idx], isLost: checked, isWon: checked ? false : stages[idx].isWon };
                                return { ...p, stages };
                              });
                            }} sx={{ "&.Mui-checked": { color: "#DC2626" } }} />}
                            label={<Typography sx={{ fontSize: "12px", color: "#DC2626", fontWeight: 600 }}>Lost Stage ❌</Typography>}
                          />
                          {/* Pair with Next: marks this stage + the very next stage as alternative/branch outcomes
                              (e.g. Won + Lost) reachable from the same prior stage, switchable between each other,
                              and counted as a single slot in Overall Progress instead of two sequential ones. */}
                          <Tooltip title="Treat this stage and the next stage as a branch pair (e.g. Won / Lost) — both reachable from the previous stage and switchable between each other.">
                            <FormControlLabel
                              control={<Checkbox size="small" disabled={idx === form.stages.length - 1} checked={stage.pairWithNext || false} onChange={e => updateStage(idx, "pairWithNext", e.target.checked)} sx={{ "&.Mui-checked": { color: "#7C3AED" } }} />}
                              label={<Typography sx={{ fontSize: "12px", color: "#7C3AED", fontWeight: 600 }}>🔗 Pair with Next</Typography>}
                            />
                          </Tooltip>
                        </Box>
                        <Box sx={{ px: 2, py: 1.5 }}>
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: C.textSub, textTransform: "uppercase", letterSpacing: ".05em" }}>
                              Required Fields ({stage.fields.length})
                            </Typography>
                            <Button size="small" startIcon={<AddIcon sx={{ fontSize: 12 }} />}
                              onClick={() => { setEditingField(null); setFieldModal(idx); }}
                              sx={{ textTransform: "none", fontSize: "11px", color: C.primary, background: C.primaryLight, borderRadius: "6px", fontWeight: 700, "&:hover": { background: C.primary, color: "#fff" } }}>
                              + Add Field
                            </Button>
                          </Box>
                          {stage.fields.length === 0
                            ? <Typography sx={{ fontSize: "12px", color: "#9CA3AF", textAlign: "center", py: 0.5 }}>No fields configured – transition needs no data</Typography>
                            : <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                              {stage.fields.map((f, fi) => (
                                <Chip key={fi}
                                  label={
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                      <span>{f.label}</span>
                                      <span style={{ fontSize: "10px", opacity: .7 }}>({f.fieldType})</span>
                                      {f.mandatory && <span style={{ color: "#EF4444", fontWeight: 700 }}>*</span>}
                                    </Box>
                                  }
                                  size="small"
                                  onDelete={() => removeField(idx, fi)}
                                  onClick={() => { setEditingField({ stageIdx: idx, fieldIdx: fi }); setFieldModal(idx); }}
                                  sx={{ background: f.mandatory ? "#FEE2E2" : "#EFF6FF", color: f.mandatory ? "#991B1B" : C.primary, fontWeight: 600, fontSize: "11.5px", cursor: "pointer" }}
                                />
                              ))}
                            </Box>
                          }
                        </Box>
                      </Box>
                    );
                  })
                }
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={notify.open}
        autoHideDuration={3500}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        onClose={() => setNotify(n => ({ ...n, open: false }))}
        sx={{ mt: 1 }}
      >
        <Alert
          severity={notify.type}
          variant="filled"
          onClose={() => setNotify(n => ({ ...n, open: false }))}
          sx={{
            borderRadius: "12px",
            fontWeight: 700,
            fontSize: "13px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
            minWidth: 280,
            alignItems: "center",
            "& .MuiAlert-icon": { fontSize: 20 },
          }}
        >
          {notify.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}