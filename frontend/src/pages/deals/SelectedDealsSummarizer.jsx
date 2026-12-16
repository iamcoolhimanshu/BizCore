import React, { useState, useCallback, useEffect } from "react";
import API from "../../api/api";
import {
  Box, Typography, Button, CircularProgress,
  Chip, Divider, Dialog, DialogContent,
  IconButton, Collapse, Avatar,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import RefreshIcon from "@mui/icons-material/Refresh";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";

function safeParseJSON(text) {
  try {
    const cleaned = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function scoreColor(label) {
  switch ((label || "").toLowerCase()) {
    case "hot":     return { bg: "#FEE2E2", text: "#991B1B", border: "#FCA5A5" };
    case "warm":    return { bg: "#FEF3C7", text: "#92400E", border: "#FCD34D" };
    case "cold":    return { bg: "#DBEAFE", text: "#1E40AF", border: "#93C5FD" };
    case "stalled": return { bg: "#F3F4F6", text: "#374151", border: "#D1D5DB" };
    default:        return { bg: "#D1FAE5", text: "#065F46", border: "#6EE7B7" };
  }
}

function formatAt(isoString) {
  if (!isoString) return null;
  try {
    return new Date(isoString).toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });
  } catch { return isoString; }
}

function avatarColor(name = "") {
  const colors = ["#059669","#0891B2","#6366F1","#D97706","#DC2626","#7C3AED","#0369A1","#BE185D"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

// ── Build multi-deal prompt ─────────────────────────────────────────────────
function buildMultiDealPrompt(deals) {
  const fmt = (v) => (v && String(v).trim()) ? v : "Not provided";

  const dealsText = deals.map((deal, i) => `
--- DEAL ${i + 1} ---
Deal Name: ${fmt(deal.deal_name)}
Company: ${fmt(deal.company_name)}
Contact: ${fmt(deal.contact_name)}
Deal Owner: ${fmt(deal.deal_owner)}
Stage: ${fmt(deal.stage)}
Amount: ${deal.amount ? "₹" + Number(deal.amount).toLocaleString("en-IN") : "Not provided"}
Closing Date: ${fmt(deal.closing_date)}
Pipeline: ${fmt(deal.pipline)}
Lead Source: ${fmt(deal.lead_source)}
Priority: ${fmt(deal.priority)}
Product: ${fmt(deal.product)}
`).join("\n");

  return `You are a senior CRM sales analyst. You have been given ${deals.length} selected deals from the CRM system. Analyze them together and return a combined strategic summary.

=== SELECTED DEALS ===
${dealsText}

=== TASK ===
Analyze these ${deals.length} deals as a group and return ONLY a valid JSON object with this exact structure (no markdown, no explanation):
{
  "overview": "2-3 sentence summary of this group of deals — total pipeline value, common stages, diversity of companies",
  "pipeline_health": "One-line assessment of the overall pipeline health of these selected deals",
  "deal_breakdown": [
    {
      "deal_name": "Deal Name",
      "company": "Company",
      "stage": "Current Stage",
      "score_label": "Hot | Warm | Cold | Stalled",
      "priority_action": "Single most important next step for this deal"
    }
  ],
  "common_patterns": ["Pattern 1", "Pattern 2"],
  "top_opportunities": ["Opportunity 1", "Opportunity 2", "Opportunity 3"],
  "risks": ["Risk 1", "Risk 2"],
  "recommended_focus": "Which deal(s) to prioritize RIGHT NOW and why",
  "what_next": ["Team action 1", "Team action 2", "Team action 3"],
  "overall_score_label": "Hot | Warm | Cold | Mixed"
}`;
}

// ── Individual Deal Card inside modal ──────────────────────────────────────
function DealSummaryCard({ item }) {
  const [expanded, setExpanded] = useState(false);
  const scoreStyle = scoreColor(item.score_label);
  const color = avatarColor(item.deal_name || "");

  return (
    <Box sx={{
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "10px",
      overflow: "hidden",
      background: "rgba(255,255,255,0.04)",
    }}>
      <Box
        onClick={() => setExpanded(p => !p)}
        sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5, cursor: "pointer",
          "&:hover": { background: "rgba(255,255,255,0.05)" } }}
      >
        <Avatar sx={{ width: 32, height: 32, bgcolor: color, fontSize: 13, fontWeight: 700 }}>
          {(item.deal_name || "?")[0].toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#fff", lineHeight: 1.2 }}>
            {item.deal_name}
          </Typography>
          <Typography sx={{ fontSize: 11, color: "#94A3B8" }}>{item.company}</Typography>
        </Box>
        <Chip
          label={item.score_label || "—"}
          size="small"
          sx={{
            background: scoreStyle.bg, color: scoreStyle.text,
            border: `1px solid ${scoreStyle.border}`,
            fontWeight: 800, fontSize: "10px", height: 20,
          }}
        />
        <Chip
          label={item.stage || "—"}
          size="small"
          sx={{ background: "rgba(255,255,255,0.08)", color: "#CBD5E1", fontSize: "10px", height: 20 }}
        />
        {expanded
          ? <ExpandLessIcon sx={{ fontSize: 16, color: "#64748B" }} />
          : <ExpandMoreIcon sx={{ fontSize: 16, color: "#64748B" }} />}
      </Box>
      <Collapse in={expanded}>
        <Box sx={{ px: 2, pb: 1.5, borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, pt: 1.2 }}>
            <Typography sx={{ fontSize: 16, flexShrink: 0 }}>🎯</Typography>
            <Box>
              <Typography sx={{ fontSize: 10, fontWeight: 800, color: "#6EE7B7", textTransform: "uppercase", letterSpacing: ".06em", mb: 0.3 }}>
                Priority Action
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#E2E8F0", lineHeight: 1.6 }}>
                {item.priority_action}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────
export default function SelectedDealsSummarizer({ open, onClose, selectedIds = [], allDeals = [] }) {
  const [summary, setSummary]           = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState("");
  const [summarizedAt, setSummarizedAt] = useState(null);

  const selectedDeals = allDeals.filter(d => selectedIds.includes(d.id));

  const generate = useCallback(async () => {
    if (selectedDeals.length === 0) return;
    setLoading(true);
    setError("");
    setSummary(null);

    try {
      const prompt = buildMultiDealPrompt(selectedDeals);
      const res = await API.post("/api/claude/chat", {
        systemPrompt: "You are a senior CRM sales analyst. Always respond with valid JSON only — no markdown, no explanation.",
        messages: [{ role: "user", content: prompt }],
      });
      const raw = res.data?.reply || "";
      const parsed = safeParseJSON(raw);

      if (parsed) {
        setSummary(parsed);
        setSummarizedAt(new Date().toISOString());
      } else {
        setError("AI response parse nahi hua. Dobara try karein.");
      }
    } catch (e) {
      const msg = e?.response?.data?.message || e?.response?.data?.error || e.message;
      if (e?.response?.status === 412) {
        setError("AI key configure nahi hai — System Settings → AI Configuration mein apni key add karein.");
      } else {
        setError("API error: " + msg);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedDeals]);

  // Auto-generate when dialog opens with selections
  useEffect(() => {
    if (open && selectedDeals.length > 0 && !summary && !loading) {
      generate();
    }
  }, [open]);

  const handleClose = () => {
    setSummary(null);
    setError("");
    setSummarizedAt(null);
    setLoading(false);
    onClose();
  };

  const overallScoreStyle = scoreColor(summary?.overall_score_label);
  const formattedAt = formatAt(summarizedAt);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          background: "linear-gradient(135deg, #0F172A 0%, #064E3B 60%, #065F46 100%)",
          border: "1.5px solid rgba(52,211,153,0.3)",
          borderRadius: "20px",
          overflow: "hidden",
          boxShadow: "0 24px 80px rgba(15,23,42,0.6), 0 0 0 1px rgba(52,211,153,0.1)",
          maxHeight: "90vh",
        },
      }}
    >
      {/* ── Header ── */}
      <Box sx={{
        px: 3, py: 2,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        background: "rgba(0,0,0,0.2)",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box sx={{
            width: 40, height: 40, borderRadius: "12px",
            background: "linear-gradient(135deg, #059669, #10B981, #06B6D4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(5,150,105,0.5)",
            animation: loading ? "pulse 1.5s infinite" : "none",
            "@keyframes pulse": {
              "0%, 100%": { boxShadow: "0 4px 12px rgba(5,150,105,0.5)" },
              "50%": { boxShadow: "0 4px 24px rgba(5,150,105,0.9)" },
            },
          }}>
            <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 20 }} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>
              Selected Deals Summariser
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography sx={{ fontSize: 11, color: "rgba(148,163,184,0.8)" }}>
                Powered by BizCore AI · {selectedIds.length} deals selected
              </Typography>
              {formattedAt && !loading && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                  <AccessTimeIcon sx={{ fontSize: 10, color: "rgba(148,163,184,0.5)" }} />
                  <Typography sx={{ fontSize: 10, color: "rgba(148,163,184,0.5)" }}>
                    {formattedAt}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>

          {summary?.overall_score_label && (
            <Chip
              label={summary.overall_score_label}
              size="small"
              sx={{
                background: overallScoreStyle.bg,
                color: overallScoreStyle.text,
                border: `1px solid ${overallScoreStyle.border}`,
                fontWeight: 800, fontSize: "11px", height: 22, ml: 0.5,
              }}
            />
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          {summary && !loading && (
            <Button
              variant="outlined"
              size="small"
              onClick={generate}
              startIcon={<RefreshIcon sx={{ fontSize: 12 }} />}
              sx={{
                borderColor: "rgba(5,150,105,0.5)", color: "#6EE7B7",
                textTransform: "none", borderRadius: "8px",
                fontSize: "11.5px", fontWeight: 600, px: 1.5, py: 0.5,
                "&:hover": { borderColor: "#34D399", background: "rgba(5,150,105,0.12)", color: "#A7F3D0" },
              }}
            >
              Re-analyse
            </Button>
          )}
          {loading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} sx={{ color: "#34D399" }} />
              <Typography sx={{ fontSize: "12px", color: "#6EE7B7" }}>Analysing {selectedIds.length} deals…</Typography>
            </Box>
          )}
          <IconButton onClick={handleClose} size="small"
            sx={{ color: "rgba(148,163,184,0.7)", "&:hover": { color: "#fff", background: "rgba(255,255,255,0.1)" } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0, overflowY: "auto" }}>
        {/* Error */}
        {error && (
          <Box sx={{ px: 3, py: 2 }}>
            <Typography sx={{ fontSize: "12.5px", color: "#FCA5A5" }}>⚠️ {error}</Typography>
          </Box>
        )}

        {/* Loading */}
        {loading && (
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2, alignItems: "center" }}>
            <CircularProgress size={40} sx={{ color: "#059669" }} />
            <Typography sx={{ fontSize: 13, color: "#6EE7B7" }}>
              Analysing {selectedIds.length} deals with AI…
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, justifyContent: "center" }}>
              {selectedDeals.map((d, i) => (
                <Chip key={i} label={d.deal_name || `Deal ${i + 1}`} size="small"
                  sx={{ background: "rgba(5,150,105,0.2)", color: "#6EE7B7", border: "1px solid rgba(5,150,105,0.3)", fontSize: 11 }} />
              ))}
            </Box>
          </Box>
        )}

        {/* Summary content */}
        {summary && !loading && (
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.5 }}>

            {/* Overview */}
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                <MonetizationOnIcon sx={{ fontSize: 14, color: "#60A5FA" }} />
                <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#60A5FA", textTransform: "uppercase", letterSpacing: ".06em" }}>
                  Group Overview
                </Typography>
              </Box>
              <Box sx={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", p: 1.8 }}>
                <Typography sx={{ fontSize: 13, color: "#E2E8F0", lineHeight: 1.7 }}>
                  {summary.overview}
                </Typography>
              </Box>
              {summary.pipeline_health && (
                <Box sx={{ mt: 0.8 }}>
                  <Chip
                    label={`📊 ${summary.pipeline_health}`}
                    size="small"
                    sx={{ background: "rgba(5,150,105,0.2)", color: "#6EE7B7", border: "1px solid rgba(5,150,105,0.3)", fontSize: "11.5px", height: 24, fontWeight: 600 }}
                  />
                </Box>
              )}
            </Box>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {/* Individual Deal Breakdown */}
            {(summary.deal_breakdown || []).length > 0 && (
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.2 }}>
                  <AssignmentTurnedInIcon sx={{ fontSize: 14, color: "#34D399" }} />
                  <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#34D399", textTransform: "uppercase", letterSpacing: ".06em" }}>
                    Deal-by-Deal Breakdown
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {summary.deal_breakdown.map((item, i) => (
                    <DealSummaryCard key={i} item={item} />
                  ))}
                </Box>
              </Box>
            )}

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {/* Two column: Opportunities + Risks */}
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                  <CheckCircleOutlineIcon sx={{ fontSize: 14, color: "#FBBF24" }} />
                  <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#FBBF24", textTransform: "uppercase", letterSpacing: ".06em" }}>
                    Top Opportunities
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                  {(summary.top_opportunities || []).map((item, i) => (
                    <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                      <Typography sx={{ fontSize: 13, flexShrink: 0 }}>✨</Typography>
                      <Typography sx={{ fontSize: 12.5, color: "#CBD5E1", lineHeight: 1.5 }}>{item}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                  <WarningAmberIcon sx={{ fontSize: 14, color: "#F87171" }} />
                  <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#F87171", textTransform: "uppercase", letterSpacing: ".06em" }}>
                    Risks & Concerns
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                  {(summary.risks || []).map((r, i) => (
                    <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                      <Typography sx={{ fontSize: 13, flexShrink: 0 }}>⚠️</Typography>
                      <Typography sx={{ fontSize: 12.5, color: "#CBD5E1", lineHeight: 1.5 }}>{r}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>

            {/* Common Patterns */}
            {(summary.common_patterns || []).length > 0 && (
              <>
                <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                    <TrendingUpIcon sx={{ fontSize: 14, color: "#A78BFA" }} />
                    <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#A78BFA", textTransform: "uppercase", letterSpacing: ".06em" }}>
                      Common Patterns
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {summary.common_patterns.map((p, i) => (
                      <Chip key={i} label={p} size="small"
                        sx={{ background: "rgba(167,139,250,0.15)", color: "#C4B5FD", border: "1px solid rgba(167,139,250,0.3)", fontSize: "11.5px", height: 24 }} />
                    ))}
                  </Box>
                </Box>
              </>
            )}

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {/* What Next */}
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                <AssignmentTurnedInIcon sx={{ fontSize: 14, color: "#34D399" }} />
                <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#34D399", textTransform: "uppercase", letterSpacing: ".06em" }}>
                  Team Action Items
                </Typography>
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                {(summary.what_next || []).map((item, i) => (
                  <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                    <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(52,211,153,0.2)", border: "1px solid rgba(52,211,153,0.4)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, mt: 0.2 }}>
                      <Typography sx={{ fontSize: "9px", fontWeight: 800, color: "#34D399" }}>{i + 1}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: 12.5, color: "#CBD5E1", lineHeight: 1.5 }}>{item}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {/* Recommended Focus */}
            <Box sx={{
              background: "linear-gradient(135deg, rgba(5,150,105,0.15), rgba(16,185,129,0.15))",
              border: "1px solid rgba(5,150,105,0.35)",
              borderRadius: "12px", p: 2,
              display: "flex", gap: 1.5, alignItems: "flex-start",
            }}>
              <Typography sx={{ fontSize: 22, flexShrink: 0 }}>🎯</Typography>
              <Box>
                <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#6EE7B7", textTransform: "uppercase", letterSpacing: ".06em", mb: 0.4 }}>
                  Recommended Focus
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#fff", fontWeight: 600, lineHeight: 1.6 }}>
                  {summary.recommended_focus}
                </Typography>
              </Box>
            </Box>

          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}