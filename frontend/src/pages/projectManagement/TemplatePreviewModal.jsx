import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
} from "@mui/material";
import {
  Close as CloseIcon,
  Print as PrintIcon,
  AccountTree as BlueprintIcon,
  Schedule as ScheduleIcon,
  CheckCircleOutline as CheckIcon,
  Person as PersonIcon,
  Layers as LayersIcon,
  Assignment as TaskIcon,
  Timer as DurationIcon,
  Business as CategoryIcon,
} from "@mui/icons-material";

export default function TemplatePreviewModal({ template, onClose }) {
  if (!template) return null;

  const handlePrint = () => {
    window.print();
  };

  const activities = template.activities || [];

  return (
    <Dialog
      open={!!template}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      style={{ zIndex: 2000 }}
      sx={{
        zIndex: 2000,
        "& .MuiBackdrop-root": {
          zIndex: 2000,
          backgroundColor: "rgba(15, 23, 42, 0.75)",
          backdropFilter: "blur(4px)",
        },
        "& .MuiDialog-container": {
          zIndex: 2001,
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: "16px",
          overflow: "hidden",
          maxHeight: "92vh",
          boxShadow: "0 25px 60px rgba(0,0,0,0.45)",
          zIndex: 2002,
        },
      }}
    >
      {/* WhatsApp / Indigo Gradient Header */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)",
          px: 3,
          py: 2.2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#fff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: "10px",
              background: "rgba(255, 255, 255, 0.15)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BlueprintIcon sx={{ fontSize: 22, color: "#C7D2FE" }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 16, color: "#fff", lineHeight: 1.2 }}>
              {template.templateName}
            </Typography>
            <Typography sx={{ fontSize: 12, color: "rgba(255, 255, 255, 0.75)", mt: 0.3 }}>
              Type: {template.templateType === "PRE_SALES" ? "Pre-Sales / Lead Management" : "Project Execution"} &bull; Version: v{template.version || "1.0"} &bull; Status: {template.status}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<PrintIcon sx={{ fontSize: 16 }} />}
            onClick={handlePrint}
            sx={{
              textTransform: "none",
              background: "rgba(255, 255, 255, 0.15)",
              color: "#fff",
              borderColor: "rgba(255, 255, 255, 0.35)",
              fontWeight: 700,
              fontSize: 12.5,
              borderRadius: "8px",
              px: 2,
              "&:hover": {
                background: "rgba(255, 255, 255, 0.25)",
                borderColor: "#fff",
              },
            }}
          >
            Print / PDF
          </Button>
          <IconButton onClick={onClose} sx={{ color: "rgba(255, 255, 255, 0.8)", "&:hover": { color: "#fff" } }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Modal Body */}
      <DialogContent sx={{ background: "#F8FAFC", p: 3 }}>
        {/* Top Quick Info Metrics */}
        <Box
          sx={{
            background: "#FFFFFF",
            border: "1px solid #E2E8F0",
            borderRadius: "14px",
            p: 2.2,
            mb: 2.5,
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
            gap: 2,
            boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 0.5 }}>
              <CategoryIcon sx={{ fontSize: 14, color: "#6366F1" }} /> Target Project Type
            </Typography>
            <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A", mt: 0.5 }}>
              {template.applicableProjectType || "Turnkey Project"}
            </Typography>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 0.5 }}>
              <LayersIcon sx={{ fontSize: 14, color: "#4F46E5" }} /> Total Stages
            </Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#4F46E5", mt: 0.5 }}>
              {activities.length} Stages
            </Typography>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 0.5 }}>
              <TaskIcon sx={{ fontSize: 14, color: "#0284C7" }} /> Total WBS Tasks
            </Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0284C7", mt: 0.5 }}>
              {template.totalTasks || activities.reduce((acc, a) => acc + (a.tasks?.length || 0), 0)} Tasks
            </Typography>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 0.5 }}>
              <DurationIcon sx={{ fontSize: 14, color: "#059669" }} /> Est. Duration
            </Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#059669", mt: 0.5 }}>
              {template.estimatedTotalDays || activities.length} Working Days
            </Typography>
          </Box>
        </Box>

        {template.description && (
          <Box
            sx={{
              background: "#FFFFFF",
              border: "1px solid #E2E8F0",
              borderRadius: "12px",
              p: 2,
              mb: 2.5,
              fontSize: 13,
              color: "#475569",
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: "#1E293B" }}>Description: </strong>
            {template.description}
          </Box>
        )}

        {/* Section Title */}
        <Typography
          sx={{
            fontSize: 13.5,
            fontWeight: 800,
            color: "#312E81",
            mb: 2,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <LayersIcon sx={{ fontSize: 18, color: "#4F46E5" }} />
          Project Stage Blueprint Breakdown ({activities.length} Stages)
        </Typography>

        {/* Activities & WBS Breakdown */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.8 }}>
          {activities.map((act, idx) => (
            <Box
              key={act.id || idx}
              sx={{
                background: "#FFFFFF",
                border: "1.5px solid #E2E8F0",
                borderRadius: "14px",
                p: 2.2,
                boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1.5 }}>
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "10px",
                      background: "linear-gradient(135deg, #4F46E5, #6366F1)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {String(act.sequence || idx + 1).padStart(2, "0")}
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A" }}>
                      {act.activityName}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.8, flexWrap: "wrap" }}>
                      {act.activityCode && (
                        <Chip
                          label={act.activityCode}
                          size="small"
                          sx={{
                            fontFamily: "monospace",
                            fontWeight: 700,
                            fontSize: 11,
                            height: 22,
                            background: "#F1F5F9",
                            color: "#475569",
                          }}
                        />
                      )}
                      {act.ownerRole && (
                        <Chip
                          icon={<PersonIcon sx={{ fontSize: "13px !important" }} />}
                          label={`Owner: ${act.ownerRole}`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: 11,
                            height: 22,
                            background: "#EDE9FE",
                            color: "#6D28D9",
                          }}
                        />
                      )}
                      {act.supportingRoles && act.supportingRoles !== act.ownerRole && (
                        <Chip
                          label={`Support: ${act.supportingRoles}`}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            fontSize: 11,
                            height: 22,
                            background: "#F8FAFC",
                            color: "#64748B",
                            border: "1px solid #CBD5E1",
                          }}
                        />
                      )}
                      {act.slaTargetText && (
                        <Chip
                          icon={<ScheduleIcon sx={{ fontSize: "13px !important" }} />}
                          label={`Target: ${act.slaTargetText}`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: 11,
                            height: 22,
                            background: "#CCFBF1",
                            color: "#0F766E",
                          }}
                        />
                      )}
                      {act.predecessorSummary && (
                        <Chip
                          label={`Predecessors: ${act.predecessorSummary}`}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            fontSize: 11,
                            height: 22,
                            background: "#FEF3C7",
                            color: "#B45309",
                          }}
                        />
                      )}
                    </Box>
                  </Box>
                </Box>
                <Chip
                  label={act.activityType || "Stage"}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: 11,
                    height: 22,
                    background: "#EFF6FF",
                    color: "#1D4ED8",
                  }}
                />
              </Box>

              {act.expectedOutput && (
                <Box
                  sx={{
                    mt: 1.5,
                    fontSize: 12.5,
                    color: "#334155",
                    background: "#F8FAFC",
                    p: 1.2,
                    borderRadius: "8px",
                    border: "1px solid #F1F5F9",
                  }}
                >
                  <strong style={{ color: "#1E293B" }}>Deliverable / Output: </strong>
                  {act.expectedOutput}
                </Box>
              )}

              {/* Nested WBS Tasks */}
              {act.tasks && act.tasks.length > 0 && (
                <Box sx={{ mt: 1.8, borderTop: "1px dashed #E2E8F0", pt: 1.5 }}>
                  <Typography
                    sx={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: "#64748B",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      mb: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.8,
                    }}
                  >
                    <TaskIcon sx={{ fontSize: 14, color: "#6366F1" }} /> WBS Tasks ({act.tasks.length})
                  </Typography>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                    {act.tasks.map((task, tIdx) => (
                      <Box
                        key={task.id || tIdx}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          p: 1,
                          background: "#F8FAFC",
                          border: "1px solid #F1F5F9",
                          borderRadius: "8px",
                          fontSize: 12.5,
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <CheckIcon sx={{ fontSize: 16, color: "#4F46E5" }} />
                          <Typography sx={{ fontWeight: 600, fontSize: 13, color: "#1E293B" }}>
                            {task.taskName}
                          </Typography>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                          {task.actionType === "AUTO_RELEASE" ? (
                            <Chip
                              label="⚡ AUTO"
                              size="small"
                              sx={{
                                fontSize: 10,
                                fontWeight: 700,
                                height: 20,
                                background: "#ECFDF5",
                                color: "#065F46",
                              }}
                            />
                          ) : (
                            <Chip
                              label="🖐 MANUAL"
                              size="small"
                              sx={{
                                fontSize: 10,
                                fontWeight: 700,
                                height: 20,
                                background: "#EFF6FF",
                                color: "#1E40AF",
                              }}
                            />
                          )}
                          {(task.releaseTargetName || task.releaseTarget) && (
                            <Chip
                              label={`→ ${task.releaseTargetName || task.releaseTarget}`}
                              size="small"
                              sx={{
                                fontSize: 10.5,
                                fontWeight: 600,
                                height: 20,
                                background: "#F1F5F9",
                                color: "#334155",
                              }}
                            />
                          )}
                          {task.ownerRole && (
                            <Typography sx={{ fontSize: 11.5, color: "#64748B", fontWeight: 600 }}>
                              {task.ownerRole}
                            </Typography>
                          )}
                          {task.durationDays && (
                            <Chip
                              label={`${task.durationDays}d`}
                              size="small"
                              sx={{
                                fontSize: 11,
                                fontWeight: 800,
                                height: 20,
                                background: "#EEF2FF",
                                color: "#4F46E5",
                              }}
                            />
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ background: "#FFFFFF", px: 3, py: 2, borderTop: "1px solid #E2E8F0" }}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            background: "#1E293B",
            fontWeight: 700,
            fontSize: 13,
            px: 3,
            "&:hover": { background: "#0F172A" },
          }}
        >
          Close Preview
        </Button>
      </DialogActions>
    </Dialog>
  );
}
