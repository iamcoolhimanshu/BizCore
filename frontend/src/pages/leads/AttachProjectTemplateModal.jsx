import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  CircularProgress,
  Chip,
  Radio,
  Divider,
  Alert,
  IconButton,
  Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VisibilityIcon from "@mui/icons-material/Visibility";
import BusinessIcon from "@mui/icons-material/Business";
import LayersIcon from "@mui/icons-material/Layers";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import pmLeadApi from "../../api/pmLeadApi";
import api from "../../api/api";
import TemplatePreviewModal from "../projectManagement/TemplatePreviewModal";

export default function AttachProjectTemplateModal({
  open,
  onClose,
  lead,
  currentAttachment,
  onAttached,
  onOpenPreview,
}) {
  const [loading, setLoading] = useState(false);
  const [attaching, setAttaching] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [error, setError] = useState("");
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  useEffect(() => {
    if (open && lead?.id) {
      setSelectedTemplateId(null);
      setError("");
      setReplaceConfirmed(false);
      loadTemplates();
    }
  }, [open, lead?.id]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      setError("");
      const list = await pmLeadApi.getEligibleTemplates(lead.id);
      // Ensure only Pre-Sales templates appear (filter out PROJECT_EXECUTION templates)
      const preSalesOnly = (list || []).filter(
        (t) =>
          t.templateType === "PRE_SALES" ||
          t.category === "PRE_SALES" ||
          t.type === "Pre-Sales" ||
          (t.templateType !== "PROJECT_EXECUTION" && (!t.category || t.category === "Pre-Sales"))
      );
      setTemplates(preSalesOnly);
      if (preSalesOnly && preSalesOnly.length > 0) {
        // Auto select first or current
        if (currentAttachment?.templateId) {
          setSelectedTemplateId(currentAttachment.templateId);
        } else {
          setSelectedTemplateId(preSalesOnly[0].id);
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to load eligible project management templates."
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);
  const isReplacing = !!currentAttachment && currentAttachment.templateId !== selectedTemplateId;

  const handleAttach = async () => {
    if (!selectedTemplateId || !lead?.id) return;
    try {
      setAttaching(true);
      setError("");
      const payload = {
        leadId: lead.id,
        templateId: selectedTemplateId,
        replaceExisting: isReplacing || !!currentAttachment,
      };
      const res = await pmLeadApi.attachTemplateToLead(payload);
      if (res.success) {
        if (onAttached) onAttached(res.attachment);
        onClose();
      } else {
        setError(res.error || "Attachment failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Failed to attach Project Management Template."
      );
    } finally {
      setAttaching(false);
    }
  };

  const handlePreview = async (templateId, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await api.get(`/api/pm/templates/${templateId}`);
      setPreviewData(res.data);
    } catch (err) {
      console.error("Failed to load template preview", err);
    }
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={!attaching ? onClose : undefined}
      maxWidth="md"
      fullWidth
      disableEnforceFocus
      sx={{ zIndex: 1300 }}
      PaperProps={{
        sx: {
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: "0 24px 64px rgba(15, 23, 42, 0.28)",
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)",
          px: 3,
          py: 2.2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: "10px",
              background: "rgba(59, 130, 246, 0.2)",
              border: "1px solid rgba(147, 197, 253, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AccountTreeIcon sx={{ color: "#93C5FD", fontSize: 22 }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 16, color: "#FFFFFF", lineHeight: 1.2 }}>
              Attach Project Management Template
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#94A3B8", mt: 0.3 }}>
              Connect standard Pre-Sales & Lead Management stages & WBS to this Lead
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          disabled={attaching}
          sx={{ color: "rgba(255, 255, 255, 0.7)", "&:hover": { color: "#FFF" } }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Content */}
      <DialogContent sx={{ p: 3, background: "#F8FAFC" }}>
        {/* Lead Context Card */}
        <Box
          sx={{
            background: "#FFFFFF",
            border: "1px solid #E2E8F0",
            borderRadius: "12px",
            p: 2,
            mb: 2.5,
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(4, 1fr)" },
            gap: 2,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              Lead Name
            </Typography>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A", mt: 0.3 }}>
              {lead?.lead_name || lead?.company || `Lead #${lead?.id}`}
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              Lead ID
            </Typography>
            <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#3B82F6", mt: 0.3 }}>
              #{lead?.id}
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              Organization
            </Typography>
            <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A", mt: 0.3 }}>
              {lead?.company || "Project Manufacturing"}
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
              MFG Type / Scope
            </Typography>
            <Box sx={{ display: "flex", gap: 0.8, alignItems: "center", mt: 0.3 }}>
              <Chip
                label="PROJECT"
                size="small"
                sx={{
                  background: "#DBEAFE",
                  color: "#1D4ED8",
                  fontWeight: 800,
                  fontSize: 11,
                  height: 22,
                }}
              />
              <Chip
                label="Pre-Sales"
                size="small"
                sx={{
                  background: "#F1F5F9",
                  color: "#475569",
                  fontWeight: 700,
                  fontSize: 11,
                  height: 22,
                }}
              />
            </Box>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: "10px" }}>
            {error}
          </Alert>
        )}

        {/* Existing Attachment Notice */}
        {currentAttachment && (
          <Box
            sx={{
              mb: 2.5,
              p: 2,
              borderRadius: "10px",
              background: "#FEF3C7",
              border: "1px solid #FDE68A",
              display: "flex",
              alignItems: "flex-start",
              gap: 1.5,
            }}
          >
            <WarningAmberIcon sx={{ color: "#D97706", fontSize: 22, mt: 0.2 }} />
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#92400E" }}>
                This Lead already has a Project Management Template attached
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#B45309", mt: 0.3 }}>
                Currently attached: <strong>{currentAttachment.templateName}</strong> (v
                {currentAttachment.templateVersion || "1.0"}) with {currentAttachment.totalActivities || 0} stages &{" "}
                {currentAttachment.totalTasks || 0} WBS tasks.
              </Typography>
            </Box>
          </Box>
        )}

        {/* Template Selection Section */}
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 800,
            color: "#0F172A",
            mb: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <AssignmentIcon sx={{ fontSize: 18, color: "#3B82F6" }} />
          Select Eligible Pre-Sales / Lead Management Template
        </Typography>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 6, gap: 1.5 }}>
            <CircularProgress size={28} />
            <Typography sx={{ fontSize: 13, color: "#64748B", fontWeight: 600 }}>
              Loading eligible templates from engine…
            </Typography>
          </Box>
        ) : templates.length === 0 ? (
          <Box
            sx={{
              background: "#FFFFFF",
              border: "1px dashed #CBD5E1",
              borderRadius: "12px",
              p: 4,
              textAlign: "center",
            }}
          >
            <AccountTreeIcon sx={{ fontSize: 40, color: "#94A3B8", mb: 1 }} />
            <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>
              No Active Pre-Sales Templates Found
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: "#64748B", mt: 0.5 }}>
              Please ensure at least one active Pre-Sales / Lead Management template is configured in Project
              Management Setup.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, maxHeight: 280, overflowY: "auto", pr: 0.5 }}>
            {templates.map((tpl) => {
              const isSelected = selectedTemplateId === tpl.id;
              const isCurrentlyAttached = currentAttachment?.templateId === tpl.id;

              return (
                <Box
                  key={tpl.id}
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  sx={{
                    background: isSelected ? "#F0F9FF" : "#FFFFFF",
                    border: `1.5px solid ${isSelected ? "#3B82F6" : "#E2E8F0"}`,
                    borderRadius: "12px",
                    p: 2,
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                    boxShadow: isSelected ? "0 4px 14px rgba(59, 130, 246, 0.15)" : "0 1px 4px rgba(0,0,0,0.02)",
                    "&:hover": {
                      borderColor: "#93C5FD",
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Radio
                        checked={isSelected}
                        onChange={() => setSelectedTemplateId(tpl.id)}
                        sx={{ p: 0.5, color: "#94A3B8", "&.Mui-checked": { color: "#3B82F6" } }}
                      />
                      <Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0F172A" }}>
                            {tpl.templateName}
                          </Typography>
                          <Chip
                            label={`v${tpl.version || "1.0"}`}
                            size="small"
                            sx={{
                              fontSize: 11,
                              fontWeight: 700,
                              height: 20,
                              background: "#EFF6FF",
                              color: "#2563EB",
                            }}
                          />
                          {isCurrentlyAttached && (
                            <Chip
                              label="Current Active"
                              size="small"
                              color="success"
                              sx={{ fontSize: 10, fontWeight: 800, height: 20 }}
                            />
                          )}
                        </Box>
                        <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.4 }}>
                          {tpl.description || "Standard Pre-Sales and Project Manufacturing Lead Management Flow"}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Stats & Actions */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Box sx={{ textAlign: "right" }}>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>
                          {tpl.totalActivities || 0} Stages &bull; {tpl.totalTasks || 0} WBS Tasks
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: "#64748B" }}>
                          ~{tpl.estimatedTotalDays || 0} Working Days
                        </Typography>
                      </Box>

                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />}
                        onClick={(e) => handlePreview(tpl.id, e)}
                        sx={{
                          textTransform: "none",
                          fontSize: 12,
                          fontWeight: 700,
                          borderRadius: "8px",
                          borderColor: "#CBD5E1",
                          color: "#475569",
                          "&:hover": { borderColor: "#3B82F6", color: "#1D4ED8", background: "#EFF6FF" },
                        }}
                      >
                        Preview
                      </Button>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}

        {/* Selected Template Details Confirmation Summary */}
        {selectedTemplate && (
          <Box
            sx={{
              mt: 2.5,
              p: 2.2,
              borderRadius: "12px",
              background: "#F1F5F9",
              border: "1px solid #CBD5E1",
            }}
          >
            <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#334155", textTransform: "uppercase", mb: 1 }}>
              Attachment Confirmation Details
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5, mb: 1.5 }}>
              <Box sx={{ background: "#FFF", p: 1.2, borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                <Typography sx={{ fontSize: 11, color: "#64748B" }}>Template Name</Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#0F172A" }}>
                  {selectedTemplate.templateName}
                </Typography>
              </Box>
              <Box sx={{ background: "#FFF", p: 1.2, borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                <Typography sx={{ fontSize: 11, color: "#64748B" }}>Version & Status</Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#059669" }}>
                  v{selectedTemplate.version || "1.0"} ({selectedTemplate.status})
                </Typography>
              </Box>
              <Box sx={{ background: "#FFF", p: 1.2, borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                <Typography sx={{ fontSize: 11, color: "#64748B" }}>Stages & Tasks</Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#2563EB" }}>
                  {selectedTemplate.totalActivities || 0} Stages / {selectedTemplate.totalTasks || 0} WBS
                </Typography>
              </Box>
            </Box>

            <Alert severity="info" sx={{ background: "#EFF6FF", border: "1px solid #BFDBFE", fontSize: 12.5, "& .MuiAlert-icon": { color: "#2563EB" } }}>
              The selected template will be attached to this Lead as a dedicated instance. The original master template in Project Management remains unchanged.
            </Alert>
          </Box>
        )}
      </DialogContent>

      {/* Actions */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: "1px solid #E2E8F0",
          background: "#FFFFFF",
          gap: 1.5,
        }}
      >
        <Button
          onClick={onClose}
          disabled={attaching}
          variant="outlined"
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            borderColor: "#CBD5E1",
            color: "#64748B",
            fontWeight: 700,
            px: 2.5,
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleAttach}
          disabled={!selectedTemplateId || attaching}
          variant="contained"
          startIcon={attaching ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)",
            fontWeight: 800,
            fontSize: 13.5,
            px: 3.5,
            boxShadow: "0 4px 14px rgba(37, 99, 235, 0.35)",
            "&:hover": {
              background: "linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 100%)",
            },
            "&.Mui-disabled": {
              background: "#E2E8F0",
              color: "#94A3B8",
            },
          }}
        >
          {attaching
            ? "Attaching Template…"
            : currentAttachment
              ? "Confirm & Replace Template"
              : "Confirm & Attach Template"}
        </Button>
      </DialogActions>

      {/* ── Template Preview Modal (Higher Z-Index: 2500) ── */}
      {previewData && (
        <TemplatePreviewModal
          template={previewData}
          onClose={() => setPreviewData(null)}
        />
      )}
    </Dialog>
  );
}
