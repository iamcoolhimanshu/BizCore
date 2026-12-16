import React, { useState, useEffect } from "react";
import {
  Box, Typography, Button, TextField, Dialog, DialogContent,
  Chip, IconButton, Tooltip, LinearProgress, Snackbar, Alert,
  MenuItem, Select, FormControl, InputLabel,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import HistoryIcon from "@mui/icons-material/History";
import CloseIcon from "@mui/icons-material/Close";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import CancelIcon from "@mui/icons-material/Cancel";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import api from "../../api/api";

const STAGE_COLORS = [
  { bg: "#6366F1", light: "#EDE9FE", text: "#4F46E5", glow: "rgba(99,102,241,0.3)" },
  { bg: "#0EA5E9", light: "#E0F2FE", text: "#0284C7", glow: "rgba(14,165,233,0.3)" },
  { bg: "#F59E0B", light: "#FEF3C7", text: "#D97706", glow: "rgba(245,158,11,0.3)" },
  { bg: "#10B981", light: "#D1FAE5", text: "#059669", glow: "rgba(16,185,129,0.3)" },
  { bg: "#F43F5E", light: "#FFE4E6", text: "#E11D48", glow: "rgba(244,63,94,0.3)" },
  { bg: "#8B5CF6", light: "#EDE9FE", text: "#7C3AED", glow: "rgba(139,92,246,0.3)" },
  { bg: "#06B6D4", light: "#CFFAFE", text: "#0891B2", glow: "rgba(6,182,212,0.3)" },
  { bg: "#84CC16", light: "#ECFCCB", text: "#65A30D", glow: "rgba(132,204,22,0.3)" },
];

const getCol = (idx, isWon, isLost) => {
  if (isWon) return { bg: "#059669", light: "#D1FAE5", text: "#065F46", glow: "rgba(5,150,105,0.3)" };
  if (isLost) return { bg: "#DC2626", light: "#FEE2E2", text: "#991B1B", glow: "rgba(220,38,38,0.3)" };
  return STAGE_COLORS[idx % STAGE_COLORS.length];
};

// ── Branch-Pair helpers ──────────────────────────────────────────────────────
// A stage with pairWithNext=true forms a "branch pair" with the very next stage
// (typically Won + Lost): both are alternative outcomes reachable from the stage
// before the pair, switchable directly between each other, and counted as a
// SINGLE slot in Overall Progress instead of two sequential slots.
function getPairPartnerIdx(stages, idx) {
  if (idx == null || idx < 0 || idx >= stages.length) return null;
  if (stages[idx]?.pairWithNext && idx + 1 < stages.length) return idx + 1;
  if (idx > 0 && stages[idx - 1]?.pairWithNext) return idx - 1;
  return null;
}
function buildProgressSlots(stages) {
  const slotOf = [];
  let slot = 0;
  for (let i = 0; i < stages.length; i++) {
    if (i > 0 && stages[i - 1]?.pairWithNext) slotOf[i] = slotOf[i - 1]; // shares partner's slot
    else { slot += 1; slotOf[i] = slot; }
  }
  return { slotOf, totalSlots: slot || 1 };
}

const inputSx = { "& .MuiOutlinedInput-root": { borderRadius: "8px", background: "#fff", fontSize: "13.5px", "& fieldset": { borderColor: "#CFD8DC" }, "&:hover fieldset": { borderColor: "#6EE7B7" }, "&.Mui-focused fieldset": { borderColor: "#059669", borderWidth: "2px" }, "& input": { padding: "8px 12px" } } };

function DynamicField({ field, value, onChange, error }) {
  const base = { fullWidth: true, size: "small", sx: inputSx, value: value || "", onChange: e => onChange(field.fieldKey, e.target.value), placeholder: field.label + (field.mandatory ? " *" : ""), error: !!error, helperText: error };
  if (field.fieldType === "big_text") return <TextField {...base} multiline rows={3} />;
  if (field.fieldType === "number") return <TextField {...base} type="number" />;
  if (field.fieldType === "date") return <TextField {...base} type="date" InputLabelProps={{ shrink: true }} />;
  if (field.fieldType === "currency") return <TextField {...base} type="number" InputProps={{ startAdornment: <Box sx={{ pr: 0.5, color: "#5F6368", fontWeight: 600 }}>{field.currencyCode || "₹"}</Box> }} />;
  return <TextField {...base} />;
}

function StageDot({ stage, index, status }) {
  const col = getCol(index, stage.isWon, stage.isLost);
  const isDone = status === "done", isActive = status === "active";
  return (
    <Tooltip title={stage.stageName}>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.8, flexShrink: 0, minWidth: 72, maxWidth: 96 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: "50%", background: isDone || isActive ? col.bg : "#E5E7EB", border: isActive ? `3px solid ${col.bg}` : "3px solid transparent", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: isActive ? `0 0 0 4px ${col.glow}, 0 4px 12px ${col.glow}` : isDone ? `0 2px 8px ${col.glow}` : "none", transition: "all 0.3s" }}>
          {stage.isWon ? <EmojiEventsIcon sx={{ fontSize: 18, color: isDone || isActive ? "#fff" : "#9CA3AF" }} />
            : stage.isLost ? <CancelIcon sx={{ fontSize: 18, color: isDone || isActive ? "#fff" : "#9CA3AF" }} />
              : isDone ? <CheckCircleIcon sx={{ fontSize: 18, color: "#fff" }} />
                : isActive ? <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>{index + 1}</Typography>
                  : <RadioButtonUncheckedIcon sx={{ fontSize: 18, color: "#9CA3AF" }} />}
        </Box>
        <Typography sx={{ fontSize: "9.5px", fontWeight: isActive ? 800 : isDone ? 600 : 400, color: isDone ? col.text : isActive ? col.text : "#9CA3AF", textAlign: "center", lineHeight: 1.2, maxWidth: 84, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{stage.stageName}</Typography>
      </Box>
    </Tooltip>
  );
}

function StageTrackerBar({ stages, currentIdx }) {
  return (
    <Box sx={{ mb: 2.5, overflowX: "auto", pb: 1 }}>
      <Box sx={{ display: "flex", gap: 0, minWidth: "max-content" }}>
        {stages.map((stage, i) => {
          const isDone = i < currentIdx, isActive = i === currentIdx;
          const col = getCol(i, stage.isWon, stage.isLost);
          return (
            <Box key={i} sx={{ minWidth: 100, position: "relative" }}>
              <Box sx={{ width: "100%", height: 32, borderRadius: i === 0 ? "8px 0 0 8px" : i === stages.length - 1 ? "0 8px 8px 0" : "0", background: isDone ? col.bg : isActive ? col.bg : "#E5E7EB", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", boxShadow: isActive ? `0 2px 12px ${col.glow}` : "none", border: isActive ? `2px solid ${col.bg}` : "2px solid transparent", transition: "all 0.3s" }}>
                {isDone && <CheckCircleIcon sx={{ fontSize: 16, color: "rgba(255,255,255,0.9)" }} />}
                {isActive && <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#fff", px: 1, textAlign: "center" }}>{stage.stageName}</Typography>}
                {!isDone && !isActive && <Typography sx={{ fontSize: 10.5, fontWeight: 500, color: "#9CA3AF", px: 1, textAlign: "center" }}>{stage.stageName}</Typography>}
                {i < stages.length - 1 && <Box sx={{ position: "absolute", right: -12, top: "50%", transform: "translateY(-50%)", width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: `12px solid ${isDone ? col.bg : isActive ? col.bg : "#E5E7EB"}`, zIndex: 1 }} />}
                {stage.pairWithNext && i < stages.length - 1 && (
                  <Box sx={{ position: "absolute", right: -14, top: -10, zIndex: 2, background: "#7C3AED", color: "#fff", fontSize: "8.5px", fontWeight: 800, borderRadius: "6px", px: 0.6, lineHeight: "14px" }}></Box>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

export default function DealPipeline({ deal, onDealUpdate }) {
  const [pipelineData, setPipelineData] = useState(null);
  const [modal, setModal] = useState(null); // "next" | "back"
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [remark, setRemark] = useState("");
  // when the next stage is paired with another (e.g. Won paired with Lost), this holds
  // which of the two outcomes the user picked in the Advance modal
  const [chosenOutcomeIdx, setChosenOutcomeIdx] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });
  const [saving, setSaving] = useState(false);
  // localIdx drives the UI immediately after a move without waiting for a re-render from parent
  const [localIdx, setLocalIdx] = useState(null);
  // Switch Pipeline
  const [allPipelines, setAllPipelines] = useState([]);
  const [showSwitchPipeline, setShowSwitchPipeline] = useState(false);
  const [selectedPipelineId, setSelectedPipelineId] = useState("");
  const [switchingSaving, setSwitchingSaving] = useState(false);

  const show = (msg, type = "success") => setNotify({ open: true, msg, type });

  useEffect(() => {
    // Reset local idx when deal changes
    setLocalIdx(null);

    const loadPipeline = async () => {
      // 1. LIVE pipeline config (by BU+product, else first active) — this is the source of truth.
      //    A deal's cached pipeline_snapshot_json can go stale whenever the pipeline is edited later
      //    in Pipeline Setup (e.g. a stage gets "Pair with Next", a new field, allow flags change) —
      //    so we always try to pull the current config first, then self-heal the cached snapshot.
      let liveData = null;
      try {
        if (deal?.pipline && deal?.product) {
          const r = await api.get(`/DealPipeline/active/${deal.pipline}/${deal.product}`);
          if (r.data?.stagesJson) { try { const p = JSON.parse(r.data.stagesJson); if (p?.stages?.length) liveData = p; } catch { } }
        }
        if (!liveData) {
          const ar = await api.get("/DealPipeline/active");
          const first = (ar.data || [])[0];
          if (first?.stagesJson) { try { const p = JSON.parse(first.stagesJson); if (p?.stages?.length) liveData = p; } catch { } }
        }
      } catch { }

      if (liveData) {
        setPipelineData(liveData);
        // Self-heal: keep the deal's cached snapshot in sync with the live config, so future
        // loads (and the offline fallback below) also reflect the latest stage settings.
        const freshSnap = JSON.stringify(liveData);
        if (deal?.id && freshSnap !== deal?.pipeline_snapshot_json) {
          api.put(`/deals/update/${deal.id}`, { ...deal, pipeline_snapshot_json: freshSnap }).catch(() => { });
          if (onDealUpdate) onDealUpdate({ pipeline_snapshot_json: freshSnap });
        }
        return;
      }
      // 2. Fallback (offline/API down): cached snapshot stored on the deal
      if (deal?.pipeline_snapshot_json) {
        try { const s = JSON.parse(deal.pipeline_snapshot_json); if (s?.stages?.length) { setPipelineData(s); return; } } catch { }
      }
      // 3. localStorage fallback
      try {
        const ms = JSON.parse(localStorage.getItem("deal_pipeline_masters") || "[]");
        const m = ms.find(x => x.buCode === deal?.pipline && x.isActive) || ms.find(x => x.isActive);
        if (m?.stagesJson) { setPipelineData(JSON.parse(m.stagesJson)); }
      } catch { }
    };

    const loadHistory = async () => {
      if (!deal?.id) return;
      try { const r = await api.get(`/DealStageHistory/deal/${deal.id}`); setHistory(r.data || []); } catch {
        try { setHistory(JSON.parse(localStorage.getItem(`deal_pipeline_history_${deal.id}`) || "[]")); } catch { }
      }
    };

    loadPipeline();
    loadHistory();
  }, [deal?.id]);

  // Always keep Default Sales Pipeline first, then other pipelines
  const sortPipelines = (arr) => {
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

  // Load all pipelines for switch dialog (all configured, active or inactive)
  const fetchAllPipelines = async () => {
    try {
      const r = await api.get("/DealPipeline");
      if (r.data && Array.isArray(r.data) && r.data.length > 0) {
        setAllPipelines(sortPipelines(r.data));
        localStorage.setItem("deal_pipeline_masters", JSON.stringify(r.data));
        return;
      }
    } catch { }

    try {
      const ar = await api.get("/DealPipeline/active");
      if (ar.data && Array.isArray(ar.data) && ar.data.length > 0) {
        setAllPipelines(sortPipelines(ar.data));
        return;
      }
    } catch { }

    try {
      const ms = JSON.parse(localStorage.getItem("deal_pipeline_masters") || "[]");
      if (ms.length > 0) {
        setAllPipelines(sortPipelines(ms));
      }
    } catch { }
  };

  useEffect(() => {
    fetchAllPipelines();
  }, []);

  const doSwitchPipeline = async () => {
    if (!selectedPipelineId || !deal?.id) return;
    const pipeline = allPipelines.find(p => String(p.id) === String(selectedPipelineId));
    if (!pipeline) return;
    setSwitchingSaving(true);
    try {
      let stagesJson = null;
      const rawStages = pipeline.stagesJson || pipeline.stages_json;
      if (typeof rawStages === "string") {
        try { stagesJson = JSON.parse(rawStages); } catch { }
      } else if (rawStages && typeof rawStages === "object") {
        stagesJson = rawStages;
      }
      const firstStage = stagesJson?.stages?.length
        ? [...stagesJson.stages].sort((a, b) => a.stageOrder - b.stageOrder)[0]
        : null;
      const pipelineCode = pipeline.buCode || pipeline.bu_code || pipeline.pipelineCode || pipeline.pipeline_code || pipeline.pipelineName || pipeline.pipeline_name;
      const stagesJsonString = typeof rawStages === "string" ? rawStages : JSON.stringify(stagesJson || {});
      const updates = {
        pipline: pipelineCode,
        product: pipeline.productCode || pipeline.product_code || deal?.product || "ALL",
        pipeline_snapshot_json: stagesJsonString,
        stage: firstStage?.stageName || deal.stage,
        current_stage_name: firstStage?.stageName || deal.stage,
        current_stage_code: firstStage?.stageCode || (firstStage?.stageName || "").toLowerCase().replace(/ /g, "_"),
        current_stage_index: 0,
        total_stages: stagesJson?.stages?.length || 0,
      };
      await api.put(`/deals/update/${deal.id}`, { ...deal, ...updates });
      setPipelineData(stagesJson);
      setLocalIdx(0);
      if (onDealUpdate) onDealUpdate(updates);
      show(`✅ Pipeline switched to: ${pipeline.pipelineName || pipeline.pipeline_name}`);
      setShowSwitchPipeline(false);
    } catch (e) {
      show("Pipeline switch failed", "error");
    } finally {
      setSwitchingSaving(false);
    }
  };

  if (!pipelineData?.stages?.length) {
    return (
      <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "14px", mb: 2 }}>
        <Box sx={{ px: 2.5, py: 1.5, background: "linear-gradient(135deg,#FFF7ED,#FED7AA)", borderBottom: "1px solid #DADCE0" }}>
          <Typography sx={{ fontSize: "13px", fontWeight: 800, color: "#9A3412" }}>🔄 Deal Stage Tracker</Typography>
        </Box>
        <Box sx={{ p: 3, textAlign: "center" }}>
          <Typography sx={{ fontSize: 40, mb: 1 }}>⚙️</Typography>
          <Typography sx={{ fontSize: "13.5px", fontWeight: 600, color: "#374151", mb: 0.5 }}>No pipeline configured</Typography>
          <Typography sx={{ fontSize: "12.5px", color: "#9CA3AF" }}>Go to <strong>Pipeline Setup</strong> to create a pipeline.</Typography>
        </Box>
      </Box>
    );
  }

  const stages = [...pipelineData.stages].sort((a, b) => a.stageOrder - b.stageOrder);

  // ── Resolve current stage index ────────────────────────────────────────────
  // localIdx takes priority (set immediately after move); then read from deal fields
  const currentIdx = (() => {
    if (localIdx !== null) return Math.min(localIdx, stages.length - 1);
    const name = deal?.current_stage_name || deal?.stage;
    if (name) {
      const i = stages.findIndex(s => s.stageName === name || s.stageCode === name);
      if (i >= 0) return i;
    }
    return 0;
  })();

  const currentStage = stages[currentIdx];
  const prevStage = currentIdx > 0 ? stages[currentIdx - 1] : null;
  const nextStage = currentIdx < stages.length - 1 ? stages[currentIdx + 1] : null;
  // If the upcoming stage is paired with the one after it (e.g. nextStage = Won, paired with Lost),
  // that stage-after-next is an alternate outcome reachable from here too → surfaced as a choice.
  const pairOutcomeStage = nextStage?.pairWithNext && currentIdx + 2 < stages.length ? stages[currentIdx + 2] : null;
  // If the CURRENT stage itself is part of a branch pair (e.g. sitting on Won, paired with Lost),
  // this lets the user switch directly to the other outcome without Revert + re-Advance.
  const pairPartnerIdx = getPairPartnerIdx(stages, currentIdx);
  const pairPartnerStage = pairPartnerIdx !== null ? stages[pairPartnerIdx] : null;
  const { slotOf, totalSlots } = buildProgressSlots(stages);
  const progress = (slotOf[currentIdx] / totalSlots) * 100;
  const isWon = currentStage?.isWon || deal?.is_won;
  const isLost = currentStage?.isLost || deal?.is_lost;
  const col = getCol(currentIdx, isWon, isLost);
  const stageData = (() => { try { return JSON.parse(deal?.stage_data_json || "{}"); } catch { return {}; } })();
  // Resolved advance target: if nextStage is paired, the user must pick one of the two outcomes first.
  const targetIdx = pairOutcomeStage ? chosenOutcomeIdx : (nextStage ? currentIdx + 1 : null);
  const targetStage = targetIdx !== null && targetIdx !== undefined ? stages[targetIdx] : null;

  const validate = (fields, data) => {
    const errs = {};
    (fields || []).forEach(f => {
      if (f.mandatory && !data[f.fieldKey]) errs[f.fieldKey] = `${f.label} is required`;
    });
    return errs;
  };

  const doMoveNext = async () => {
    if (!targetStage) return;
    const errs = validate(targetStage?.fields, formData);
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    const newIdx = targetIdx;
    const snap = JSON.stringify(pipelineData); // always persist the live, currently-loaded config
    const newStageData = { ...stageData, [targetStage.stageCode]: { ...formData, submittedAt: new Date().toISOString() } };
    const updates = { stage: targetStage.stageName, current_stage_name: targetStage.stageName, current_stage_code: targetStage.stageCode, current_stage_index: newIdx, total_stages: stages.length, pipeline_snapshot_json: snap };

    try {
      await api.post(`/deals/${deal.id}/moveStage`, { newStage: targetStage.stageName, fromStage: currentStage.stageName, moveType: "FORWARD", stageIndex: newIdx, totalStages: stages.length, modifiedBy: deal.deal_owner || "System" });
      await api.put(`/deals/update/${deal.id}`, { ...deal, ...updates });
      try { const r = await api.get(`/DealStageHistory/deal/${deal.id}`); setHistory(r.data || []); } catch { }
    } catch {
      const k = `deal_pipeline_history_${deal.id}`;
      const h = [{ from: currentStage.stageName, to: targetStage.stageName, type: "FORWARD", at: new Date().toLocaleString() }, ...history].slice(0, 50);
      localStorage.setItem(k, JSON.stringify(h)); setHistory(h);
    }

    // ✅ Update local index IMMEDIATELY — progress bar moves now
    setLocalIdx(newIdx);
    if (onDealUpdate) onDealUpdate(updates);
    setSaving(false); setModal(null); setFormData({}); setChosenOutcomeIdx(null);
    show(`✅ Advanced to: ${targetStage.stageName}`);
  };

  // Switch directly between branch-pair partners (e.g. Won ⇄ Lost) without Revert + re-Advance.
  const doSwitchPair = async () => {
    if (!pairPartnerStage) return;
    const errs = validate(pairPartnerStage?.fields, formData);
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    const newIdx = pairPartnerIdx;
    const snap = JSON.stringify(pipelineData); // always persist the live, currently-loaded config
    const updates = { stage: pairPartnerStage.stageName, current_stage_name: pairPartnerStage.stageName, current_stage_code: pairPartnerStage.stageCode, current_stage_index: newIdx, total_stages: stages.length, pipeline_snapshot_json: snap };

    try {
      await api.post(`/deals/${deal.id}/moveStage`, { newStage: pairPartnerStage.stageName, fromStage: currentStage.stageName, moveType: "SWITCH", stageIndex: newIdx, totalStages: stages.length, modifiedBy: deal.deal_owner || "System", remark });
      await api.put(`/deals/update/${deal.id}`, { ...deal, ...updates });
      try { const r = await api.get(`/DealStageHistory/deal/${deal.id}`); setHistory(r.data || []); } catch { }
    } catch {
      const k = `deal_pipeline_history_${deal.id}`;
      const h = [{ from: currentStage.stageName, to: pairPartnerStage.stageName, type: "SWITCH", remark, at: new Date().toLocaleString() }, ...history].slice(0, 50);
      localStorage.setItem(k, JSON.stringify(h)); setHistory(h);
    }

    setLocalIdx(newIdx);
    if (onDealUpdate) onDealUpdate(updates);
    setSaving(false); setModal(null); setRemark(""); setFormData({});
    show(`⇄ Switched to: ${pairPartnerStage.stageName}`);
  };

  const doMoveBack = async () => {
    setSaving(true);
    const newIdx = currentIdx - 1;
    const snap = JSON.stringify(pipelineData); // always persist the live, currently-loaded config
    const updates = { stage: prevStage.stageName, current_stage_name: prevStage.stageName, current_stage_code: prevStage.stageCode, current_stage_index: newIdx, total_stages: stages.length, pipeline_snapshot_json: snap };

    try {
      await api.post(`/deals/${deal.id}/moveStage`, { newStage: prevStage.stageName, fromStage: currentStage.stageName, moveType: "BACKWARD", stageIndex: newIdx, totalStages: stages.length, modifiedBy: deal.deal_owner || "System", remark });
      await api.put(`/deals/update/${deal.id}`, { ...deal, ...updates });
      try { const r = await api.get(`/DealStageHistory/deal/${deal.id}`); setHistory(r.data || []); } catch { }
    } catch {
      const k = `deal_pipeline_history_${deal.id}`;
      const h = [{ from: currentStage.stageName, to: prevStage.stageName, type: "BACKWARD", remark, at: new Date().toLocaleString() }, ...history].slice(0, 50);
      localStorage.setItem(k, JSON.stringify(h)); setHistory(h);
    }

    setLocalIdx(newIdx);
    if (onDealUpdate) onDealUpdate(updates);
    setSaving(false); setModal(null); setRemark("");
    show(`↩ Reverted to: ${prevStage.stageName}`);
  };

  return (
    <>
      {/* Advance Modal */}
      {modal === "next" && nextStage && (
        <Dialog open maxWidth="sm" fullWidth onClose={() => setModal(null)}>
          <Box sx={{ background: `linear-gradient(135deg, ${getCol(targetIdx ?? currentIdx + 1, targetStage?.isWon, targetStage?.isLost).bg}dd, ${getCol(targetIdx ?? currentIdx + 1, targetStage?.isWon, targetStage?.isLost).bg})`, px: 3, py: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box>
              <Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>{pairOutcomeStage ? "Choose Outcome" : `Advance to: ${nextStage.stageName}`}</Typography>
              <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)", mt: 0.3 }}>{pairOutcomeStage ? `Mark this deal as ${nextStage.stageName} or ${pairOutcomeStage.stageName}` : "Fill required details to proceed"}</Typography>
            </Box>
            <IconButton onClick={() => setModal(null)} sx={{ color: "rgba(255,255,255,.75)" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
          </Box>
          <DialogContent sx={{ p: 3 }}>
            {/* Branch-pair outcome picker (e.g. Won vs Lost) */}
            {pairOutcomeStage && (
              <Box sx={{ display: "flex", gap: 1.5, mb: 2.5 }}>
                {[nextStage, pairOutcomeStage].map((opt, oi) => {
                  const optIdx = currentIdx + 1 + oi;
                  const selected = chosenOutcomeIdx === optIdx;
                  const oc = getCol(optIdx, opt.isWon, opt.isLost);
                  return (
                    <Box key={optIdx}
                      onClick={() => { setChosenOutcomeIdx(optIdx); setFormData(stageData[opt.stageCode] || {}); setFormErrors({}); }}
                      sx={{
                        flex: 1, cursor: "pointer", textAlign: "center", py: 1.8, borderRadius: "10px",
                        border: `2px solid ${selected ? oc.bg : "#E2E8F0"}`, background: selected ? oc.light : "#F8FAFC",
                        fontWeight: 800, fontSize: "13.5px", color: selected ? oc.text : "#64748B", transition: "all .15s",
                      }}>
                      {opt.isWon ? "🏆" : opt.isLost ? "❌" : "➡️"} {opt.stageName}
                    </Box>
                  );
                })}
              </Box>
            )}
            {pairOutcomeStage && chosenOutcomeIdx === null
              ? <Typography sx={{ fontSize: "12.5px", color: "#9CA3AF", textAlign: "center" }}>Pick an outcome above to continue.</Typography>
              : !(targetStage?.fields?.length)
                ? <Box sx={{ textAlign: "center", py: 4 }}><Typography sx={{ fontSize: 40, mb: 1 }}>✅</Typography><Typography sx={{ fontSize: "13.5px", color: "#6B7280" }}>No additional details required.</Typography></Box>
                : <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {targetStage.fields.map((f, i) => (
                    <Box key={i}>
                      <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#374151", mb: 0.5 }}>{f.label}{f.mandatory && <span style={{ color: "#EF4444" }}> *</span>}</Typography>
                      <DynamicField field={f} value={formData[f.fieldKey]} onChange={(k, v) => setFormData(p => ({ ...p, [k]: v }))} error={formErrors[f.fieldKey]} />
                    </Box>
                  ))}
                </Box>}
            <Box sx={{ display: "flex", gap: 1.5, mt: 3, justifyContent: "flex-end" }}>
              <Button onClick={() => setModal(null)} sx={{ textTransform: "none", borderRadius: "8px", border: "1.5px solid #DADCE0", color: "#374151", px: 2.5 }}>Cancel</Button>
              <Button variant="contained" onClick={doMoveNext} disabled={saving || !targetStage} sx={{ background: getCol(targetIdx ?? currentIdx + 1, targetStage?.isWon, targetStage?.isLost).bg, textTransform: "none", borderRadius: "8px", fontWeight: 800, px: 3 }}>{saving ? "Saving…" : "Confirm & Advance →"}</Button>
            </Box>
          </DialogContent>
        </Dialog>
      )}

      {/* Revert Modal */}
      {modal === "back" && prevStage && (
        <Dialog open maxWidth="xs" fullWidth onClose={() => setModal(null)}>
          <Box sx={{ background: "linear-gradient(135deg,#B45309,#D97706)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#fff" }}>Revert to: {prevStage.stageName}</Typography>
            <IconButton onClick={() => setModal(null)} sx={{ color: "rgba(255,255,255,.7)" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
          </Box>
          <DialogContent sx={{ p: 3 }}>
            <Typography sx={{ fontSize: "13px", color: "#374151", mb: 2 }}>Move back from <strong>{currentStage.stageName}</strong> → <strong>{prevStage.stageName}</strong>?</Typography>
            <TextField fullWidth multiline rows={2} value={remark} onChange={e => setRemark(e.target.value)} placeholder="Reason for reverting (optional)…" size="small" sx={inputSx} />
            <Box sx={{ display: "flex", gap: 1.5, mt: 2.5, justifyContent: "flex-end" }}>
              <Button onClick={() => setModal(null)} sx={{ textTransform: "none", borderRadius: "8px", border: "1.5px solid #DADCE0" }}>Cancel</Button>
              <Button variant="contained" onClick={doMoveBack} disabled={saving} sx={{ background: "linear-gradient(135deg,#B45309,#D97706)", textTransform: "none", borderRadius: "8px", fontWeight: 800 }}>← Revert Stage</Button>
            </Box>
          </DialogContent>
        </Dialog>
      )}

      {/* Switch Pair Modal — direct lateral move between branch-pair outcomes (e.g. Won ⇄ Lost) */}
      {modal === "switchPair" && pairPartnerStage && (
        <Dialog open maxWidth="sm" fullWidth onClose={() => setModal(null)}>
          <Box sx={{ background: `linear-gradient(135deg, ${getCol(pairPartnerIdx, pairPartnerStage.isWon, pairPartnerStage.isLost).bg}dd, ${getCol(pairPartnerIdx, pairPartnerStage.isWon, pairPartnerStage.isLost).bg})`, px: 3, py: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box><Typography sx={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>Switch to: {pairPartnerStage.stageName}</Typography><Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,.75)", mt: 0.3 }}>Change outcome from {currentStage.stageName}</Typography></Box>
            <IconButton onClick={() => setModal(null)} sx={{ color: "rgba(255,255,255,.75)" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
          </Box>
          <DialogContent sx={{ p: 3 }}>
            {!(pairPartnerStage.fields?.length)
              ? <Box sx={{ textAlign: "center", py: 4 }}><Typography sx={{ fontSize: 40, mb: 1 }}>✅</Typography><Typography sx={{ fontSize: "13.5px", color: "#6B7280" }}>No additional details required.</Typography></Box>
              : <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {pairPartnerStage.fields.map((f, i) => (
                  <Box key={i}>
                    <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#374151", mb: 0.5 }}>{f.label}{f.mandatory && <span style={{ color: "#EF4444" }}> *</span>}</Typography>
                    <DynamicField field={f} value={formData[f.fieldKey]} onChange={(k, v) => setFormData(p => ({ ...p, [k]: v }))} error={formErrors[f.fieldKey]} />
                  </Box>
                ))}
              </Box>}
            <Box sx={{ display: "flex", gap: 1.5, mt: 3, justifyContent: "flex-end" }}>
              <Button onClick={() => setModal(null)} sx={{ textTransform: "none", borderRadius: "8px", border: "1.5px solid #DADCE0", color: "#374151", px: 2.5 }}>Cancel</Button>
              <Button variant="contained" onClick={doSwitchPair} disabled={saving} sx={{ background: getCol(pairPartnerIdx, pairPartnerStage.isWon, pairPartnerStage.isLost).bg, textTransform: "none", borderRadius: "8px", fontWeight: 800, px: 3 }}>{saving ? "Saving…" : "Confirm & Switch →"}</Button>
            </Box>
          </DialogContent>
        </Dialog>
      )}

      {/* History Modal */}
      {showHistory && (
        <Dialog open maxWidth="sm" fullWidth onClose={() => setShowHistory(false)}>
          <Box sx={{ background: "linear-gradient(135deg,#1E40AF,#3B82F6)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#fff" }}>📋 Stage Transition History</Typography>
            <IconButton onClick={() => setShowHistory(false)} sx={{ color: "rgba(255,255,255,.7)" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
          </Box>
          <DialogContent sx={{ p: 2, maxHeight: "60vh", overflow: "auto" }}>
            {!history.length
              ? <Box sx={{ textAlign: "center", py: 5 }}><Typography sx={{ fontSize: 36, mb: 1 }}>📭</Typography><Typography sx={{ color: "#9CA3AF", fontSize: 13 }}>No transitions yet</Typography></Box>
              : history.map((h, i) => {
                const isFwd = h.moveType === "FORWARD" || h.type === "FORWARD";
                const from = h.fromStage || h.from; const to = h.toStage || h.to;
                const at = h.enteredAt ? new Date(h.enteredAt).toLocaleString() : h.at;
                const c = isFwd ? { bg: "#D1FAE5", text: "#059669", lbl: "→ Advanced" } : { bg: "#FEF3C7", text: "#B45309", lbl: "← Reverted" };
                return (
                  <Box key={i} sx={{ display: "flex", gap: 1.5, py: 1.5, borderBottom: "1px solid #F3F4F6" }}>
                    <Box sx={{ width: 34, height: 34, borderRadius: "50%", background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>{isFwd ? "→" : "←"}</Box>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography sx={{ fontSize: "13px", fontWeight: 700 }}>{from} → {to}</Typography>
                        <Chip label={c.lbl} size="small" sx={{ fontSize: "10px", height: 18, background: c.bg, color: c.text, fontWeight: 700 }} />
                      </Box>
                      <Typography sx={{ fontSize: "11px", color: "#9CA3AF" }}>{at}</Typography>
                      {h.remark && <Typography sx={{ fontSize: "12px", color: "#6B7280", mt: 0.3, fontStyle: "italic" }}>"{h.remark}"</Typography>}
                    </Box>
                  </Box>
                );
              })}
          </DialogContent>
        </Dialog>
      )}

      {/* Main Card */}
      <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "14px", mb: 2, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,.07)" }}>
        <Box sx={{ px: 2.5, py: 1.8, background: `linear-gradient(135deg, ${col.light}, ${col.light}aa)`, borderBottom: `1px solid ${col.bg}33`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 800, color: col.text }}>🔄 Deal Stage Tracker — {pipelineData.pipelineName || "Pipeline"}</Typography>
            <Typography sx={{ fontSize: "11px", color: col.text, opacity: 0.8 }}>Stage {slotOf[currentIdx]} of {totalSlots}</Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Tooltip title="Switch Pipeline">
              <IconButton
                size="small"
                onClick={() => {
                  setSelectedPipelineId("");
                  fetchAllPipelines();
                  setShowSwitchPipeline(true);
                }}
                sx={{ color: col.text, borderRadius: "8px", border: `1px solid ${col.bg}44`, "&:hover": { background: col.light } }}
              >
                <SwapHorizIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="View History"><IconButton size="small" onClick={() => setShowHistory(true)} sx={{ color: col.text, borderRadius: "8px" }}><HistoryIcon sx={{ fontSize: 18 }} /></IconButton></Tooltip>
            {isWon && <Chip icon={<EmojiEventsIcon sx={{ fontSize: 14 }} />} label="Deal Won 🏆" sx={{ background: "#059669", color: "#fff", fontWeight: 800, fontSize: "11px" }} />}
            {isLost && <Chip icon={<CancelIcon sx={{ fontSize: 14 }} />} label="Deal Lost" sx={{ background: "#DC2626", color: "#fff", fontWeight: 800, fontSize: "11px" }} />}
          </Box>
        </Box>

        <Box sx={{ p: 2.5 }}>
          {/* Progress Bar */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
              <Typography sx={{ fontSize: "11.5px", color: "#374151", fontWeight: 600 }}>Overall Progress</Typography>
              <Typography sx={{ fontSize: "12px", color: col.text, fontWeight: 800 }}>{Math.round(progress)}%</Typography>
            </Box>
            <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4, background: "#E5E7EB", "& .MuiLinearProgress-bar": { background: `linear-gradient(90deg, ${col.bg}, ${col.bg}cc)`, borderRadius: 4, transition: "transform 0.6s ease" } }} />
          </Box>

          {/* Stage Tracker Bar */}
          <StageTrackerBar stages={stages} currentIdx={currentIdx} />

          {/* Stage Dots */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 0, mb: 2.5, overflowX: "auto", pb: 0.5 }}>
            {stages.map((s, i) => (
              <React.Fragment key={i}>
                <StageDot stage={s} index={i} status={i < currentIdx ? "done" : i === currentIdx ? "active" : "future"} />
                {i < stages.length - 1 && (
                  s.pairWithNext
                    ? <Box sx={{ display: "flex", alignItems: "center", flex: 1, minWidth: 28, mx: 0.5 }}>
                        <Box sx={{ flex: 1, height: 0, borderTop: `2px dashed ${i < currentIdx ? "#7C3AED" : "#C4B5FD"}` }} />
                        <Typography sx={{ fontSize: "8.5px", fontWeight: 800, color: "#7C3AED", px: 0.4 }}>OR</Typography>
                        <Box sx={{ flex: 1, height: 0, borderTop: `2px dashed ${i < currentIdx ? "#7C3AED" : "#C4B5FD"}` }} />
                      </Box>
                    : <Box sx={{ flex: 1, height: 2, minWidth: 8, background: i < currentIdx ? getCol(i, s.isWon, s.isLost).bg : "#E5E7EB", borderRadius: 1, mx: 0.5, transition: "background 0.3s" }} />
                )}
              </React.Fragment>
            ))}
          </Box>

          {/* Current Stage Card */}
          <Box sx={{ background: isWon ? "#ECFDF5" : isLost ? "#FEF2F2" : `linear-gradient(135deg, ${col.light}, ${col.light}88)`, borderRadius: "12px", p: 2, mb: 2, border: `1.5px solid ${col.bg}44` }}>
            <Typography sx={{ fontSize: "10.5px", fontWeight: 700, color: col.text, textTransform: "uppercase", letterSpacing: ".06em", mb: 0.5 }}>Current Stage</Typography>
            <Typography sx={{ fontSize: "17px", fontWeight: 800, color: col.bg }}>{currentStage.stageName}</Typography>
          </Box>

          {/* Buttons */}
          {!isWon && !isLost && (
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button variant="outlined" startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />} disabled={!prevStage || !currentStage.allowBack} onClick={() => { setRemark(""); setModal("back"); }}
                sx={{ flex: 1, textTransform: "none", borderRadius: "10px", borderColor: "#D97706", color: "#B45309", fontWeight: 700, "&:hover": { background: "#FEF3C7" }, "&:disabled": { opacity: 0.4 } }}>
                Revert{prevStage ? `: ${prevStage.stageName}` : ""}
              </Button>
              <Button variant="contained" endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />} disabled={!nextStage || !currentStage.allowNext} onClick={() => { setFormData(stageData[nextStage?.stageCode] || {}); setFormErrors({}); setChosenOutcomeIdx(null); setModal("next"); }}
                sx={{ flex: 2, textTransform: "none", borderRadius: "10px", background: nextStage ? `linear-gradient(135deg, ${getCol(currentIdx + 1, nextStage?.isWon, nextStage?.isLost).bg}, ${getCol(currentIdx + 1, nextStage?.isWon, nextStage?.isLost).bg}dd)` : "#E5E7EB", fontWeight: 800, "&:disabled": { opacity: 0.4 }, boxShadow: nextStage ? `0 4px 14px ${getCol(currentIdx + 1, nextStage?.isWon, nextStage?.isLost).glow}` : "none" }}>
                Advance{nextStage ? `: ${pairOutcomeStage ? "Choose Outcome" : nextStage.stageName}` : " (Final Stage)"}
              </Button>
            </Box>
          )}
          {(isWon || isLost) && (
            <Box sx={{ textAlign: "center", py: 1.5 }}>
              <Typography sx={{ fontSize: "15px", fontWeight: 800, color: isWon ? "#059669" : "#DC2626" }}>{isWon ? "🏆 This deal has been Won!" : "❌ This deal was marked as Lost."}</Typography>
              <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", mt: 1.5, flexWrap: "wrap" }}>
                {pairPartnerStage && (
                  <Button size="small" variant="outlined" startIcon={<SwapHorizIcon sx={{ fontSize: 15 }} />}
                    onClick={() => { setFormData(stageData[pairPartnerStage.stageCode] || {}); setFormErrors({}); setModal("switchPair"); }}
                    sx={{ textTransform: "none", borderRadius: "8px", fontSize: "12px", fontWeight: 700, borderColor: isWon ? "#DC2626" : "#059669", color: isWon ? "#DC2626" : "#059669", "&:hover": { background: isWon ? "#FEE2E2" : "#D1FAE5" } }}>
                    Switch to: {pairPartnerStage.stageName}
                  </Button>
                )}
                {currentStage.allowBack && prevStage && <Button size="small" onClick={() => { setRemark(""); setModal("back"); }} sx={{ textTransform: "none", color: "#6B7280", fontSize: "12px" }}>← Revert to Previous Stage</Button>}
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      {/* ── Switch Pipeline Dialog ── */}
      {showSwitchPipeline && (
        <Dialog open maxWidth="sm" fullWidth onClose={() => setShowSwitchPipeline(false)}>
          <Box sx={{ background: "linear-gradient(135deg, #065F46, #059669)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box>
              <Typography sx={{ fontSize: "15px", fontWeight: 800, color: "#fff" }}>🔄 Switch Pipeline</Typography>
              <Typography sx={{ fontSize: "11px", color: "rgba(255,255,255,0.75)", mt: 0.3 }}>Select a pipeline from Pipeline Setup</Typography>
            </Box>
            <IconButton onClick={() => setShowSwitchPipeline(false)} sx={{ color: "rgba(255,255,255,0.75)" }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
          </Box>
          <DialogContent sx={{ p: 3 }}>
            {allPipelines.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography sx={{ fontSize: 36, mb: 1 }}>⚙️</Typography>
                <Typography sx={{ fontSize: "13.5px", color: "#374151", fontWeight: 600 }}>No pipelines found</Typography>
                <Typography sx={{ fontSize: "12px", color: "#9CA3AF", mt: 0.5 }}>Go to Pipeline Setup to create one.</Typography>
              </Box>
            ) : (
              <>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                  <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#374151" }}>
                    Available Pipelines ({allPipelines.length})
                  </Typography>
                  <Typography sx={{ fontSize: "11px", color: "#6B7280" }}>
                    Click a pipeline to select
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2, mb: 2.5, maxHeight: "380px", overflowY: "auto", pr: 0.5 }}>
                  {allPipelines.map(p => {
                    const isSelected = String(p.id) === String(selectedPipelineId);
                    const pName = p.pipelineName || p.pipeline_name || "Unnamed Pipeline";
                    const pCode = p.pipelineCode || p.pipeline_code || "";
                    const bu = p.buCode || p.bu_code || "";
                    const product = p.productCode || p.product_code || "";
                    const isActive = p.isActive !== undefined ? p.isActive : (p.is_active !== undefined ? p.is_active : true);
                    const isCurrent = pName === (pipelineData?.pipelineName) || (pCode && (pCode === pipelineData?.pipelineCode || pCode === deal?.pipline));

                    let stageCount = 0;
                    try {
                      const raw = p.stagesJson || p.stages_json;
                      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                      stageCount = parsed?.stages?.length || 0;
                    } catch { }

                    return (
                      <Box
                        key={p.id || pCode || pName}
                        onClick={() => setSelectedPipelineId(String(p.id))}
                        sx={{
                          p: 1.8, borderRadius: "10px",
                          border: `2px solid ${isSelected ? "#059669" : isCurrent ? "#A7F3D0" : "#E2E8F0"}`,
                          background: isSelected ? "#ECFDF5" : isCurrent ? "#F0FDF4" : "#F8FAFC",
                          cursor: "pointer", transition: "all .15s",
                          "&:hover": { borderColor: "#059669", background: "#ECFDF5" },
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                            <Typography sx={{ fontSize: "13.5px", fontWeight: isSelected ? 800 : 700, color: isSelected ? "#065F46" : "#1E293B" }}>
                              {pName}
                            </Typography>
                            {!isActive && (
                              <Chip label="Inactive" size="small" sx={{ fontSize: "9.5px", height: 18, background: "#F1F5F9", color: "#64748B", fontWeight: 600 }} />
                            )}
                          </Box>
                          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                            {isCurrent && <Chip label="Current" size="small" sx={{ fontSize: "10px", height: 20, background: "#D1FAE5", color: "#059669", fontWeight: 700 }} />}
                            {isSelected && !isCurrent && <Chip label="Selected" size="small" sx={{ fontSize: "10px", height: 20, background: "#059669", color: "#fff", fontWeight: 700 }} />}
                          </Box>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", mt: 0.5 }}>
                          {bu && <Typography sx={{ fontSize: "11px", color: "#64748B" }}>BU: <strong style={{ color: "#334155" }}>{bu}</strong></Typography>}
                          {product && <Typography sx={{ fontSize: "11px", color: "#64748B" }}>Product: <strong style={{ color: "#334155" }}>{product}</strong></Typography>}
                          {stageCount > 0 && <Typography sx={{ fontSize: "11px", color: "#64748B" }}>Stages: <strong style={{ color: "#334155" }}>{stageCount}</strong></Typography>}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
                <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
                  <Button onClick={() => setShowSwitchPipeline(false)} sx={{ textTransform: "none", borderRadius: "8px", border: "1.5px solid #DADCE0", color: "#374151", px: 2 }}>Cancel</Button>
                  <Button
                    variant="contained"
                    onClick={doSwitchPipeline}
                    disabled={!selectedPipelineId || switchingSaving}
                    sx={{ background: "linear-gradient(135deg,#059669,#10B981)", textTransform: "none", borderRadius: "8px", fontWeight: 800, px: 3 }}
                  >
                    {switchingSaving ? "Switching…" : "Switch Pipeline →"}
                  </Button>
                </Box>
              </>
            )}
          </DialogContent>
        </Dialog>
      )}

      <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical: "top", horizontal: "right" }} onClose={() => setNotify(n => ({ ...n, open: false }))}>
        <Alert severity={notify.type} variant="filled" sx={{ borderRadius: "10px", fontWeight: 700 }}>{notify.msg}</Alert>
      </Snackbar>
    </>
  );
}