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

// ── Build a rich text prompt from all available lead data ──────────────────
function buildPrompt(lead, activities, notes, bantData, products, campaigns) {
  const fmt = (v) => (v && String(v).trim()) ? v : "Not provided";

  const bantLines = ["budget", "authority", "need", "timeline"]
    .map((k) => {
      const d = bantData?.[k];
      if (!d) return `  ${k.toUpperCase()}: Not set`;
      return `  ${k.toUpperCase()}: ${d.bantValue || "—"} | Notes: ${d.bantNotes || "—"}`;
    })
    .join("\n");

  const actLines = activities.length
    ? activities
        .map((a) => `  [${a._type?.toUpperCase()}] ${a.subject || a.title || "—"} | Due: ${a.due_date || "—"} | Owner: ${a.task_owner || a.call_owner || a.presales || "—"}`)
        .join("\n")
    : "  None";

  const noteLines = notes.length
    ? notes.map((n) => `  - ${n.text}`).join("\n")
    : "  None";

  const productLines = products.length
    ? products.map((p) => `  - ${p.product_name || p.name || JSON.stringify(p)}`).join("\n")
    : "  None";

  const campaignLines = campaigns.length
    ? campaigns.map((c) => `  - ${c.campaign_name || c.name || JSON.stringify(c)}`).join("\n")
    : "  None";

  return `You are a senior CRM sales analyst. Analyze the following CRM lead data and return a structured JSON summary. Be concise, practical, and actionable.

=== LEAD DETAILS ===
Name: ${fmt(lead.lead_name)}
Company: ${fmt(lead.company)}
Job Title: ${fmt(lead.job_title)}
Lead Owner: ${fmt(lead.lead_owner)}
Lead Status: ${fmt(lead.status || lead.lead_status)}
Lead Type: ${fmt(lead.lead_type)}
Lead Source: ${fmt(lead.lead_source)}
Lead Scale: ${fmt(lead.lead_scale)}
Industry: ${fmt(lead.industry)}
Market Segment: ${fmt(lead.market_segment)}
Annual Revenue: ${fmt(lead.annual_revenue)}
No of Employees: ${fmt(lead.no_of_employees)}
Request Type: ${fmt(lead.request_type)}
Qualification Status: ${fmt(lead.qualification_status)}
Qualified By: ${fmt(lead.qualified_by)}
Products of Interest: ${fmt(lead.products)}
Email: ${fmt(lead.email)}
Phone: ${fmt(lead.phone)}
Location: ${[lead.city, lead.state, lead.country].filter(Boolean).join(", ") || "Not provided"}

=== BANT ANALYSIS ===
${bantLines}

=== OPEN ACTIVITIES (${activities.length}) ===
${actLines}

=== NOTES (${notes.length}) ===
${noteLines}

=== PRODUCTS TAGGED (${products.length}) ===
${productLines}

=== CAMPAIGNS (${campaigns.length}) ===
${campaignLines}

=== TASK ===
Return ONLY a valid JSON object with this exact structure (no markdown, no explanation):
{
  "what_happened": "2-3 sentence summary of the lead's current state, how they came in, and what has happened so far",
  "current_stage": "One-line assessment of where this lead currently stands in the sales funnel",
  "what_next": ["Action item 1", "Action item 2", "Action item 3"],
  "opportunities": ["Opportunity 1", "Opportunity 2"],
  "risks": ["Risk 1", "Risk 2"],
  "recommended_action": "The single most important thing the sales rep should do right now",
  "lead_score_label": "Hot | Warm | Cold | Unqualified",
  "lead_score_reason": "One sentence explaining why"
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
    case "hot":          return { bg: "#FEE2E2", text: "#991B1B", border: "#FCA5A5" };
    case "warm":         return { bg: "#FEF3C7", text: "#92400E", border: "#FCD34D" };
    case "cold":         return { bg: "#DBEAFE", text: "#1E40AF", border: "#93C5FD" };
    case "unqualified":  return { bg: "#F3F4F6", text: "#374151", border: "#D1D5DB" };
    default:             return { bg: "#EDE9FE", text: "#5B21B6", border: "#C4B5FD" };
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
export default function LeadAISummarizer({ lead, activities = [], notes = [], bantData = {}, products = [], campaigns = [] }) {
  const [summary, setSummary]         = useState(null);
  const [summarizedAt, setSummarizedAt] = useState(null);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState("");
  const [expanded, setExpanded]       = useState(false);

  // ── On mount: load saved summary from backend (ai_summary field on lead) ──
  useEffect(() => {
    if (lead?.ai_summary) {
      const parsed = safeParseJSON(lead.ai_summary);
      if (parsed) {
        setSummary(parsed);
        setSummarizedAt(lead.ai_summarized_at || null);
        setExpanded(false);
      }
    }
  }, [lead?.id || lead?.lead_id]);

  // ── Generate & save ────────────────────────────────────────────────────────
  const generate = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const prompt = buildPrompt(lead, activities, notes, bantData, products, campaigns);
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
        const leadId = lead?.id || lead?.lead_id;
        try {
          await API.patch(`/Leads/${leadId}/ai-summary`, {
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
  }, [lead, activities, notes, bantData, products, campaigns]);

  const scoreStyle = scoreColor(summary?.lead_score_label);
  const formattedAt = formatSummarizedAt(summarizedAt);

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #0F172A 0%, #1E3A5F 60%, #0C4A6E 100%)",
        border: "1.5px solid rgba(99,179,237,0.3)",
        borderRadius: "16px",
        mb: 2,
        overflow: "hidden",
        boxShadow: "0 8px 32px rgba(15,23,42,0.25), 0 0 0 1px rgba(99,179,237,0.1)",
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
              background: "linear-gradient(135deg, #6366F1, #8B5CF6, #06B6D4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px rgba(99,102,241,0.5)",
              animation: loading ? "pulse 1.5s infinite" : "none",
              "@keyframes pulse": {
                "0%, 100%": { boxShadow: "0 4px 12px rgba(99,102,241,0.5)" },
                "50%": { boxShadow: "0 4px 24px rgba(99,102,241,0.9)" },
              },
            }}
          >
            <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 18 }} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: "13.5px", fontWeight: 800, color: "#fff", lineHeight: 1.2, letterSpacing: ".01em" }}>
              AI Lead Summarizer
            </Typography>
            <Typography sx={{ fontSize: "10.5px", color: "rgba(148,163,184,0.9)", lineHeight: 1 }}>
              Powered by BizCore AI · Real-time analysis
            </Typography>
          </Box>

          {summary?.lead_score_label && (
            <Chip
              label={summary.lead_score_label}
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
                background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                textTransform: "none",
                borderRadius: "8px",
                fontSize: "12.5px",
                fontWeight: 700,
                px: 2,
                py: 0.7,
                boxShadow: "0 4px 12px rgba(99,102,241,0.4)",
                "&:hover": { background: "linear-gradient(135deg, #4F46E5, #7C3AED)", boxShadow: "0 4px 16px rgba(99,102,241,0.6)" },
              }}
            >
              Summarize Lead
            </Button>
          )}

          {loading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={16} sx={{ color: "#818CF8" }} />
              <Typography sx={{ fontSize: "12px", color: "#93C5FD" }}>Analyzing…</Typography>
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
                    sx={{ background: "rgba(99,102,241,0.2)", color: "#A5B4FC", border: "1px solid rgba(99,102,241,0.3)", fontSize: "11.5px", height: 24, fontWeight: 600 }}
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
                background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))",
                border: "1px solid rgba(99,102,241,0.35)",
                borderRadius: "12px",
                p: 1.8,
                display: "flex",
                gap: 1.5,
                alignItems: "flex-start",
              }}
            >
              <Typography sx={{ fontSize: "20px", flexShrink: 0 }}>🎯</Typography>
              <Box>
                <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#A5B4FC", textTransform: "uppercase", letterSpacing: ".06em", mb: 0.4 }}>
                  Recommended Action
                </Typography>
                <Typography sx={{ fontSize: "13.5px", color: "#fff", fontWeight: 600, lineHeight: 1.6 }}>
                  {summary.recommended_action}
                </Typography>
              </Box>
            </Box>

            {/* Lead Score reason */}
            {summary.lead_score_reason && (
              <Typography sx={{ fontSize: "11.5px", color: "rgba(148,163,184,0.7)", textAlign: "center", fontStyle: "italic" }}>
                {summary.lead_score_reason}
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
                      borderColor: "rgba(99,102,241,0.5)",
                      color: "#A5B4FC",
                      textTransform: "none",
                      borderRadius: "8px",
                      fontSize: "11.5px",
                      fontWeight: 600,
                      px: 1.5,
                      py: 0.5,
                      "&:hover": {
                        borderColor: "#818CF8",
                        background: "rgba(99,102,241,0.12)",
                        color: "#C7D2FE",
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