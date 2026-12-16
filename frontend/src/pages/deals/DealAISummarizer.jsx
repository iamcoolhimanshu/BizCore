import React, { useState, useCallback, useEffect } from "react";
import API from "../../api/api";
import {
  Box, Typography, Button, CircularProgress,
  Chip, Divider, IconButton, Collapse,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import RefreshIcon from "@mui/icons-material/Refresh";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

// ── Build a rich text prompt from all available deal data ──────────────────
function buildPrompt(deal, timeline, notes, bants, tasks, calls) {
  const fmt = (v) => (v && String(v).trim()) ? v : "Not provided";

  const bantLines = bants.length
    ? bants.map((b) =>
        `  - Company: ${b.company_name || b.company || "—"} | Status: ${b.bant_status || "—"} | Owner: ${b.bant_owner || "—"}`
      ).join("\n")
    : "  None";

  const taskLines = tasks.length
    ? tasks.map((t) =>
        `  [TASK] ${t.subject || "—"} | Due: ${t.due_date || t.dueDate || "—"} | Priority: ${t.priority || "—"} | Status: ${t.status || "—"}`
      ).join("\n")
    : "  None";

  const callLines = calls.length
    ? calls.map((c) =>
        `  [CALL] ${c.subject || "—"} | Type: ${c.call_type || c.callType || "—"} | Status: ${c.status || "—"} | Owner: ${c.call_owner || c.callOwner || "—"}`
      ).join("\n")
    : "  None";

  const noteLines = notes.length
    ? notes.map((n) => `  - ${n.content || n.text || ""}`).join("\n")
    : "  None";

  const timelineLines = timeline.slice(0, 10).length
    ? timeline
        .slice(0, 10)
        .map((e) => `  [${e.eventType || e.event_type || "EVENT"}] ${e.description || "—"} | ${e.occurredAt ? new Date(e.occurredAt).toLocaleDateString("en-IN") : "—"}`)
        .join("\n")
    : "  No recent activity";

  return `You are a senior CRM sales analyst. Analyze the following CRM deal/opportunity data and return a structured JSON summary. Be concise, practical, and actionable.

=== DEAL DETAILS ===
Deal Name: ${fmt(deal.deal_name)}
Company: ${fmt(deal.company_name)}
Contact: ${fmt(deal.contact_name)}
Deal Owner: ${fmt(deal.deal_owner)}
Stage: ${fmt(deal.stage)}
Amount: ${deal.amount ? "₹" + Number(deal.amount).toLocaleString("en-IN") : "Not provided"}
Closing Date: ${fmt(deal.closing_date)}
Pipeline: ${fmt(deal.pipline)}
Lead Source: ${fmt(deal.lead_source)}
Opportunity Type: ${fmt(deal.opportunity_type)}
Opportunity From: ${fmt(deal.opportunity_from)}
Product: ${fmt(deal.product)}
Currency: ${fmt(deal.currency)}
Priority: ${fmt(deal.priority)}
Description: ${fmt(deal.description)}

=== BANT ANALYSIS (${bants.length} records) ===
${bantLines}

=== OPEN TASKS (${tasks.length}) ===
${taskLines}

=== CALLS LOGGED (${calls.length}) ===
${callLines}

=== NOTES (${notes.length}) ===
${noteLines}

=== RECENT TIMELINE (last 10 events) ===
${timelineLines}

=== TASK ===
Return ONLY a valid JSON object with this exact structure (no markdown, no explanation):
{
  "what_happened": "2-3 sentence summary of this deal's current state, how it originated, and what has happened so far",
  "current_stage": "One-line assessment of where this deal currently stands in the sales funnel",
  "what_next": ["Action item 1", "Action item 2", "Action item 3"],
  "opportunities": ["Opportunity 1", "Opportunity 2"],
  "risks": ["Risk 1", "Risk 2"],
  "recommended_action": "The single most important thing the sales rep should do right now",
  "deal_score_label": "Hot | Warm | Cold | Stalled",
  "deal_score_reason": "One sentence explaining why"
}`;
}

// ── Parse JSON robustly ────────────────────────────────────────────────────
function safeParseJSON(text) {
  try {
    const cleaned = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// ── Score color ────────────────────────────────────────────────────────────
function scoreColor(label) {
  switch ((label || "").toLowerCase()) {
    case "hot":      return { bg: "#FEE2E2", text: "#991B1B", border: "#FCA5A5" };
    case "warm":     return { bg: "#FEF3C7", text: "#92400E", border: "#FCD34D" };
    case "cold":     return { bg: "#DBEAFE", text: "#1E40AF", border: "#93C5FD" };
    case "stalled":  return { bg: "#F3F4F6", text: "#374151", border: "#D1D5DB" };
    default:         return { bg: "#D1FAE5", text: "#065F46", border: "#6EE7B7" };
  }
}

// ── Format datetime for display ────────────────────────────────────────────
function formatSummarizedAt(isoString) {
  if (!isoString) return null;
  try {
    const d = new Date(isoString);
    return d.toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });
  } catch {
    return isoString;
  }
}

// ── Main component ─────────────────────────────────────────────────────────
export default function DealAISummarizer({
  deal,
  timeline = [],
  notes = [],
  bants = [],
  tasks = [],
  calls = [],
}) {
  const [summary, setSummary]           = useState(null);
  const [summarizedAt, setSummarizedAt] = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState("");
  const [expanded, setExpanded]         = useState(false);

  // ── On mount: load saved summary from backend (ai_summary field on deal) ──
  useEffect(() => {
    if (deal?.ai_summary) {
      const parsed = safeParseJSON(deal.ai_summary);
      if (parsed) {
        setSummary(parsed);
        setSummarizedAt(deal.ai_summarized_at || null);
        setExpanded(false);
      }
    }
  }, [deal?.id]);

  // ── Generate & save ────────────────────────────────────────────────────────
  const generate = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const prompt = buildPrompt(deal, timeline, notes, bants, tasks, calls);
      const res = await API.post("/api/claude/chat", {
        systemPrompt: "You are a senior CRM sales analyst. Always respond with valid JSON only — no markdown, no explanation.",
        messages: [{ role: "user", content: prompt }],
      });
      const text = res.data?.reply || "";
      const parsed = safeParseJSON(text);
      if (parsed) {
        setSummary(parsed);
        setExpanded(true);
        const now = new Date().toISOString();
        setSummarizedAt(now);

        // ── Persist to backend ──
        const dealId = deal?.id;
        try {
          await API.patch(`/deals/${dealId}/ai-summary`, {
            ai_summary: text,
            ai_summarized_at: now,
          });
        } catch (saveErr) {
          // Non-blocking — summary still shown even if save fails
          console.warn("AI summary save failed:", saveErr);
        }
      } else {
        setError("AI response parse nahi hua. Dobara try karein.");
      }
    } catch (e) {
      const msg = e?.response?.data?.error || e?.response?.data?.message || e.message;
      if (e?.response?.status === 412 || e?.response?.status === 503) {
        setError("AI key configure nahi hai — System Settings → AI Configuration mein apni OpenAI / Gemini / Groq key add karein.");
      } else if (msg && (msg.includes("403") || msg.includes("billing"))) {
        setError("Google Gemini billing required / unavailable. System Settings → AI Configuration mein OpenAI ko Primary select karein.");
      } else {
        setError("AI API error: " + msg);
      }
    } finally {
      setLoading(false);
    }
  }, [deal, timeline, notes, bants, tasks, calls]);

  const scoreStyle = scoreColor(summary?.deal_score_label);
  const formattedAt = formatSummarizedAt(summarizedAt);

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #0F172A 0%, #064E3B 60%, #065F46 100%)",
        border: "1.5px solid rgba(52,211,153,0.3)",
        borderRadius: "16px",
        mb: 2,
        overflow: "hidden",
        boxShadow: "0 8px 32px rgba(15,23,42,0.25), 0 0 0 1px rgba(52,211,153,0.1)",
      }}
    >
      {/* ── Header ── */}
      <Box
        sx={{
          px: 2.5,
          py: 1.8,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: summary ? "1px solid rgba(255,255,255,0.1)" : "none",
          cursor: summary ? "pointer" : "default",
        }}
        onClick={() => summary && setExpanded((p) => !p)}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          {/* Animated AI icon */}
          <Box
            sx={{
              width: 36, height: 36, borderRadius: "10px",
              background: "linear-gradient(135deg, #059669, #10B981, #06B6D4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px rgba(5,150,105,0.5)",
              animation: loading ? "pulse 1.5s infinite" : "none",
              "@keyframes pulse": {
                "0%, 100%": { boxShadow: "0 4px 12px rgba(5,150,105,0.5)" },
                "50%": { boxShadow: "0 4px 24px rgba(5,150,105,0.9)" },
              },
            }}
          >
            <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 18 }} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 800, color: "#fff", lineHeight: 1.2, letterSpacing: ".01em" }}>
              AI Deal Summarizer
            </Typography>
            <Typography sx={{ fontSize: "10.5px", color: "rgba(148,163,184,0.9)", lineHeight: 1 }}>
              Powered by BizCore AI · Real-time analysis
            </Typography>
          </Box>

          {summary?.deal_score_label && (
            <Chip
              label={summary.deal_score_label}
              size="small"
              sx={{
                background: scoreStyle.bg,
                color: scoreStyle.text,
                border: `1px solid ${scoreStyle.border}`,
                fontWeight: 800,
                fontSize: "11px",
                height: 22,
                ml: 1,
              }}
            />
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          {/* ── First-time Summarize button ── */}
          {!summary && !loading && (
            <Button
              variant="contained"
              size="small"
              onClick={(e) => { e.stopPropagation(); generate(); }}
              startIcon={<AutoAwesomeIcon sx={{ fontSize: 13 }} />}
              sx={{
                background: "linear-gradient(135deg, #059669, #10B981)",
                textTransform: "none",
                borderRadius: "8px",
                fontSize: "12.5px",
                fontWeight: 700,
                px: 2,
                py: 0.7,
                boxShadow: "0 4px 12px rgba(5,150,105,0.4)",
                "&:hover": { background: "linear-gradient(135deg, #047857, #059669)", boxShadow: "0 4px 16px rgba(5,150,105,0.6)" },
              }}
            >
              Summarize Deal
            </Button>
          )}

          {loading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} sx={{ color: "#34D399" }} />
              <Typography sx={{ fontSize: "12px", color: "#6EE7B7" }}>Analyzing…</Typography>
            </Box>
          )}

          {summary && (
            expanded
              ? <ExpandLessIcon sx={{ color: "rgba(148,163,184,0.7)", fontSize: 18 }} />
              : <ExpandMoreIcon sx={{ color: "rgba(148,163,184,0.7)", fontSize: 18 }} />
          )}
        </Box>
      </Box>

      {/* ── Error ── */}
      {error && (
        <Box sx={{ px: 2.5, py: 1.5 }}>
          <Typography sx={{ fontSize: "12.5px", color: "#FCA5A5" }}>⚠️ {error}</Typography>
        </Box>
      )}

      {/* ── Summary content ── */}
      {summary && (
        <Collapse in={expanded}>
          <Box sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>

            {/* What Happened */}
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                <TrendingUpIcon sx={{ fontSize: 14, color: "#60A5FA" }} />
                <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#60A5FA", textTransform: "uppercase", letterSpacing: ".06em" }}>
                  What Happened
                </Typography>
              </Box>
              <Box sx={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", p: 1.5 }}>
                <Typography sx={{ fontSize: "13px", color: "#E2E8F0", lineHeight: 1.7 }}>
                  {summary.what_happened}
                </Typography>
              </Box>
              {summary.current_stage && (
                <Box sx={{ mt: 0.8, display: "flex", alignItems: "center", gap: 1 }}>
                  <Chip
                    label={`📍 ${summary.current_stage}`}
                    size="small"
                    sx={{ background: "rgba(5,150,105,0.2)", color: "#6EE7B7", border: "1px solid rgba(5,150,105,0.3)", fontSize: "11.5px", height: 24, fontWeight: 600 }}
                  />
                </Box>
              )}
            </Box>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {/* Two-column: What Next + Opportunities */}
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>

              {/* What Next */}
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                  <AssignmentTurnedInIcon sx={{ fontSize: 14, color: "#34D399" }} />
                  <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#34D399", textTransform: "uppercase", letterSpacing: ".06em" }}>
                    What To Do Next
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                  {(summary.what_next || []).map((item, i) => (
                    <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                      <Box sx={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(52,211,153,0.2)", border: "1px solid rgba(52,211,153,0.4)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, mt: 0.2 }}>
                        <Typography sx={{ fontSize: "9px", fontWeight: 800, color: "#34D399" }}>{i + 1}</Typography>
                      </Box>
                      <Typography sx={{ fontSize: "12.5px", color: "#CBD5E1", lineHeight: 1.5 }}>{item}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>

              {/* Opportunities */}
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                  <CheckCircleOutlineIcon sx={{ fontSize: 14, color: "#FBBF24" }} />
                  <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#FBBF24", textTransform: "uppercase", letterSpacing: ".06em" }}>
                    Opportunities
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                  {(summary.opportunities || []).map((item, i) => (
                    <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                      <Typography sx={{ fontSize: "13px", flexShrink: 0, mt: 0.1 }}>✨</Typography>
                      <Typography sx={{ fontSize: "12.5px", color: "#CBD5E1", lineHeight: 1.5 }}>{item}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>

            {/* Risks */}
            {(summary.risks || []).length > 0 && (
              <>
                <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.8 }}>
                    <WarningAmberIcon sx={{ fontSize: 14, color: "#F87171" }} />
                    <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#F87171", textTransform: "uppercase", letterSpacing: ".06em" }}>
                      Risks & Concerns
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {summary.risks.map((r, i) => (
                      <Chip key={i} label={r} size="small" sx={{ background: "rgba(248,113,113,0.1)", color: "#FCA5A5", border: "1px solid rgba(248,113,113,0.25)", fontSize: "11.5px", height: 24 }} />
                    ))}
                  </Box>
                </Box>
              </>
            )}

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {/* Recommended Action */}
            <Box
              sx={{
                background: "linear-gradient(135deg, rgba(5,150,105,0.15), rgba(16,185,129,0.15))",
                border: "1px solid rgba(5,150,105,0.35)",
                borderRadius: "12px",
                p: 1.8,
                display: "flex",
                gap: 1.5,
                alignItems: "flex-start",
              }}
            >
              <Typography sx={{ fontSize: "20px", flexShrink: 0 }}>🎯</Typography>
              <Box>
                <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#6EE7B7", textTransform: "uppercase", letterSpacing: ".06em", mb: 0.4 }}>
                  Recommended Action
                </Typography>
                <Typography sx={{ fontSize: "13.5px", color: "#fff", fontWeight: 600, lineHeight: 1.6 }}>
                  {summary.recommended_action}
                </Typography>
              </Box>
            </Box>

            {/* Deal Score reason */}
            {summary.deal_score_reason && (
              <Typography sx={{ fontSize: "11.5px", color: "rgba(148,163,184,0.7)", textAlign: "center", fontStyle: "italic" }}>
                {summary.deal_score_reason}
              </Typography>
            )}

            {/* ── Footer: last summarized timestamp + Re-summarize ── */}
            {!loading && (
              <>
                <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  {formattedAt ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <AccessTimeIcon sx={{ fontSize: 11, color: "rgba(148,163,184,0.6)" }} />
                      <Typography sx={{ fontSize: "10px", color: "rgba(148,163,184,0.6)", whiteSpace: "nowrap" }}>
                        Last summarized: {formattedAt}
                      </Typography>
                    </Box>
                  ) : <Box />}

                  <Button
                    variant="outlined"
                    size="small"
                    onClick={(e) => { e.stopPropagation(); generate(); }}
                    startIcon={<RefreshIcon sx={{ fontSize: 12 }} />}
                    sx={{
                      borderColor: "rgba(5,150,105,0.5)",
                      color: "#6EE7B7",
                      textTransform: "none",
                      borderRadius: "8px",
                      fontSize: "11.5px",
                      fontWeight: 600,
                      px: 1.5,
                      py: 0.5,
                      "&:hover": {
                        borderColor: "#34D399",
                        background: "rgba(5,150,105,0.12)",
                        color: "#A7F3D0",
                      },
                    }}
                  >
                    Re-summarize
                  </Button>
                </Box>
              </>
            )}
          </Box>
        </Collapse>
      )}
    </Box>
  );
}