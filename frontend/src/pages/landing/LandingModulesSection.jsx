import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogContent,
  IconButton,
  Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckIcon from "@mui/icons-material/Check";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { isTokenValid } from "../../auth/authUtils";
import { SUITE_CATEGORIES, BIZCORE_SUITES } from "./landingData";

const MotionDiv = motion.div;

function SectionEyebrow({ index, label, color = "#2563eb", bg = "#eff6ff" }) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.1,
        px: 1.8,
        py: 0.6,
        borderRadius: 999,
        bgcolor: bg,
        border: `1px solid ${color}28`,
        mb: 2.2,
      }}
    >
      <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: color }} />
      <Typography
        className="sc-font-mono"
        sx={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color,
        }}
      >
        {index} · {label}
      </Typography>
    </Box>
  );
}

/* Bespoke mini-UIs rendered inside the Bento cards */
function PipelineMiniVisual() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        borderRadius: "16px",
        bgcolor: "#f7f8fa",
        border: "1px solid #eaeaea",
        p: 2.2,
      }}
    >
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.2 }}>
        {[
          { stage: "Qualify", tag: "BANT", tone: "#eff6ff", color: "#2563eb" },
          { stage: "CPQ Quote", tag: "Bundles", tone: "#eef2ff", color: "#4f46e5" },
          { stage: "Sales Order", tag: "Synced", tone: "#ecfdf5", color: "#059669" },
        ].map((col) => (
          <Box
            key={col.stage}
            sx={{
              bgcolor: "#ffffff",
              border: "1px solid #eaeaea",
              borderRadius: "12px",
              p: 1.4,
            }}
          >
            <Box
              sx={{
                display: "inline-block",
                px: 1,
                py: 0.2,
                borderRadius: 999,
                bgcolor: col.tone,
                color: col.color,
                fontSize: 10,
                fontWeight: 600,
                mb: 0.9,
              }}
            >
              {col.tag}
            </Box>
            <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#111111" }}>
              {col.stage}
            </Typography>
            <Box sx={{ mt: 1.1, height: 5, borderRadius: 999, bgcolor: "#f1f2f5" }}>
              <Box sx={{ width: "75%", height: "100%", borderRadius: 999, bgcolor: col.color }} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function WorkflowMiniVisual() {
  const nodes = [
    { cx: 24, color: "#2563EB", label: "Trigger" },
    { cx: 95, color: "#7C3AED", label: "Rules" },
    { cx: 166, color: "#EC4899", label: "Approve" },
    { cx: 236, color: "#10B981", label: "Execute" },
  ];
  return (
    <Box
      aria-hidden="true"
      sx={{
        borderRadius: "16px",
        background: "linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%)",
        border: "1px solid #ddd6fe",
        p: 2.2,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 132,
      }}
    >
      <svg width="100%" height="56" viewBox="0 0 260 56" fill="none">
        <defs>
          <linearGradient id="scWfLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <path
          d="M24 28 H236"
          stroke="url(#scWfLine)"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="4 5"
          className="sc-dash-line"
        />
        {nodes.map((n) => (
          <circle key={n.cx} cx={n.cx} cy="28" r="8" fill="#FFFFFF" stroke={n.color} strokeWidth="2.5" />
        ))}
        <circle r="4" fill="#7C3AED">
          <animateMotion dur="2.3s" repeatCount="indefinite" path="M24,28 H236" />
        </circle>
      </svg>
      <Box
        sx={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          px: 0.5,
          mt: 0.5,
        }}
      >
        {nodes.map((n) => (
          <Typography key={n.label} className="sc-font-mono" sx={{ fontSize: 10, fontWeight: 600, color: n.color }}>
            {n.label}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

function LogisticsMiniVisual() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        borderRadius: "16px",
        bgcolor: "#f7f8fa",
        border: "1px solid #eaeaea",
        p: 2,
        display: "flex",
        flexDirection: "column",
        gap: 1.2,
      }}
    >
      {[
        { label: "Zone Pick", pct: "100%", color: "#2563eb" },
        { label: "4x6 Label", pct: "84%", color: "#4f46e5" },
        { label: "Fleet e-POD", pct: "56%", color: "#059669" },
      ].map((row) => (
        <Box key={row.label} sx={{ display: "flex", alignItems: "center", gap: 1.4 }}>
          <Typography sx={{ width: 74, fontSize: 11, fontWeight: 500, color: "#55555e" }}>
            {row.label}
          </Typography>
          <Box
            sx={{
              flex: 1,
              height: 6,
              borderRadius: 999,
              bgcolor: "#ffffff",
              border: "1px solid #eaeaea",
              overflow: "hidden",
            }}
          >
            <Box sx={{ width: row.pct, height: "100%", borderRadius: 999, bgcolor: row.color }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function FinanceMiniVisual() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        borderRadius: "16px",
        bgcolor: "#f7f8fa",
        border: "1px solid #eaeaea",
        p: 2,
        display: "flex",
        flexDirection: "column",
        gap: 1,
      }}
    >
      {[
        { label: "AP 3-Way Match", done: true },
        { label: "Bank Statement Recon", done: true },
        { label: "GL Period Close", done: false },
      ].map((item) => (
        <Box
          key={item.label}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 1.4,
            py: 0.9,
            borderRadius: "10px",
            bgcolor: "#ffffff",
            border: "1px solid #eaeaea",
          }}
        >
          <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#111111" }}>
            {item.label}
          </Typography>
          <Box
            sx={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              bgcolor: item.done ? "#2563eb" : "#eff6ff",
              color: item.done ? "#ffffff" : "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckIcon sx={{ fontSize: 11 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function PortalsMiniVisual() {
  const portalChips = [
    { label: "Self-Order Kiosk", dot: "#059669", bg: "#ECFDF5" },
    { label: "Product Verify", dot: "#0891B2", bg: "#ECFEFF" },
    { label: "Request Demo", dot: "#4F46E5", bg: "#EEF2FF" },
    { label: "Booking Links", dot: "#0D9488", bg: "#F0FDFA" },
    { label: "Lead Collab", dot: "#0284C7", bg: "#F0F9FF" },
    { label: "Role RBAC", dot: "#047857", bg: "#ECFDF5" },
  ];
  return (
    <Box
      aria-hidden="true"
      sx={{
        borderRadius: "16px",
        background: "linear-gradient(135deg, #ecfdf5 0%, #ecfeff 100%)",
        border: "1px solid #a7f3d0",
        p: 2,
        display: "flex",
        flexWrap: "wrap",
        gap: 1,
        alignItems: "center",
      }}
    >
      {portalChips.map((chip) => (
        <Box
          key={chip.label}
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.8,
            px: 1.3,
            py: 0.6,
            borderRadius: 999,
            bgcolor: "#ffffff",
            border: `1px solid ${chip.dot}30`,
            fontSize: 11,
            fontWeight: 600,
            color: "#0f172a",
          }}
        >
          <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: chip.dot }} />
          {chip.label}
        </Box>
      ))}
    </Box>
  );
}

export default function LandingModulesSection() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [activeSuite, setActiveSuite] = useState(null);

  const loggedIn = isTokenValid();

  const filteredSuites = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIZCORE_SUITES.filter((suite) => {
      if (selectedCategory !== "all" && suite.category !== selectedCategory) return false;
      if (!q) return true;
      const haystack = [suite.name, suite.tag, suite.summary, suite.capabilities.join(" ")]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCategory, query]);

  return (
    <>
      {/* 01 · Platform Editorial Intro */}
      <Box
        id="platform"
        component="section"
        sx={{
          width: "100%",
          maxWidth: "100%",
          bgcolor: "#ffffff",
          py: { xs: 10, md: 14 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
          textAlign: "center",
        }}
      >
        <MotionDiv
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionEyebrow index="01" label="Platform" color="#2563eb" bg="#eff6ff" />
          <Typography
            component="h2"
            className="sc-font-display"
            sx={{
              mx: "auto",
              maxWidth: 880,
              fontSize: { xs: "2.1rem", sm: "3rem", md: "3.6rem" },
              fontWeight: 600,
              lineHeight: 1.07,
              letterSpacing: "-0.025em",
              color: "#0f172a",
            }}
          >
            Everything your enterprise operations need.{" "}
            <Box component="span" className="sc-gradient-text">
              In one place.
            </Box>
          </Typography>
          <Typography
            sx={{
              mx: "auto",
              mt: 2.5,
              maxWidth: 620,
              fontSize: { xs: 15.5, md: 17 },
              lineHeight: 1.65,
              color: "#55555e",
            }}
          >
            Replace fragmented spreadsheets and disconnected point tools with a centralized platform where
            Enterprise Sales, Retail POS, and Marketing share one source of truth.
          </Typography>
        </MotionDiv>
      </Box>

      {/* 02 · Capabilities Asymmetric Bento Grid + Suite Explorer */}
      <Box
        id="capabilities"
        component="section"
        sx={{
          width: "100%",
          maxWidth: "100%",
          background: "linear-gradient(155deg, #f3f7ff 0%, #f5f3ff 45%, #fff5f7 100%)",
          borderTop: "1px solid #e2e8f0",
          borderBottom: "1px solid #e2e8f0",
          py: { xs: 10, md: 14 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        <Box sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}>
          <SectionEyebrow index="02" label="Capabilities" color="#7c3aed" bg="#f5f3ff" />
          <Typography
            component="h2"
            className="sc-font-display"
            sx={{
              mx: "auto",
              maxWidth: 820,
              fontSize: { xs: "2rem", sm: "2.85rem", md: "3.4rem" },
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              color: "#0f172a",
            }}
          >
            Powerful modules.
            <Box component="span" className="sc-gradient-text" sx={{ display: "block" }}>
              One unified workspace.
            </Box>
          </Typography>
          <Typography sx={{ mx: "auto", mt: 2, maxWidth: 580, fontSize: 16, color: "#55555e" }}>
            Every core discipline is built natively into BizCore—from Enterprise Sales pipelines
            and POS retail checkout to omnichannel Marketing campaigns.
          </Typography>
        </Box>

        {/* Asymmetric 12-Column Bento Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(12, 1fr)" },
            gap: 2.5,
            mb: 3,
          }}
        >
          <Box sx={{ gridColumn: { xs: "span 1", md: "span 7" } }}>
            <Box className="sc-bento-card">
              <PipelineMiniVisual />
              <Box sx={{ mt: 3 }}>
                <Typography className="sc-font-display" sx={{ fontSize: 20, fontWeight: 600, color: "#111111" }}>
                  Enterprise Sales Pipeline &amp; Quotations
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, color: "#55555e" }}>
                  Capture leads, run BANT qualification, build multi-line quotes with dynamic
                  price lists, and convert approved deals straight into B2B sales orders.
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ gridColumn: { xs: "span 1", md: "span 5" } }}>
            <Box className="sc-bento-card">
              <WorkflowMiniVisual />
              <Box sx={{ mt: 3 }}>
                <Typography className="sc-font-display" sx={{ fontSize: 20, fontWeight: 600, color: "#111111" }}>
                  Visual Workflow &amp; Rule Engines
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, color: "#55555e" }}>
                  Design node-based automations, approval hierarchies, AI rule evaluations, and
                  dynamic form extensions without custom code.
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ gridColumn: { xs: "span 1", md: "span 4" } }}>
            <Box className="sc-bento-card">
              <LogisticsMiniVisual />
              <Box sx={{ mt: 3 }}>
                <Typography className="sc-font-display" sx={{ fontSize: 19, fontWeight: 600, color: "#111111" }}>
                  Retail POS &amp; Customer 360
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, color: "#55555e" }}>
                  Run counter POS billing, self-order kiosks, store price lists, loyalty coupons,
                  product verification, and Customer 360 views.
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ gridColumn: { xs: "span 1", md: "span 4" } }}>
            <Box className="sc-bento-card">
              <FinanceMiniVisual />
              <Box sx={{ mt: 3 }}>
                <Typography className="sc-font-display" sx={{ fontSize: 19, fontWeight: 600, color: "#111111" }}>
                  Marketing, DataBank &amp; Sequences
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, color: "#55555e" }}>
                  Launch campaigns, automated email sequences, WhatsApp outreach, DataBank lead
                  enrichment, and video consultation meetings.
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ gridColumn: { xs: "span 1", md: "span 4" } }}>
            <Box className="sc-bento-card">
              <PortalsMiniVisual />
              <Box sx={{ mt: 3 }}>
                <Typography className="sc-font-display" sx={{ fontSize: 19, fontWeight: 600, color: "#111111" }}>
                  Portals, Kiosks &amp; Granular RBAC
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, color: "#55555e" }}>
                  Launch Self-Order, Booking, Product Verification, and Client Collaboration
                  portals governed by page-level menu access control.
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Full-Width Suite Explorer Card (Wide Bento Span 12) */}
        <Box
          id="modules"
          className="sc-bento-card"
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: "28px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", lg: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", lg: "flex-end" },
              gap: 2.5,
              pb: 3,
              borderBottom: "1px solid #eaeaea",
            }}
          >
            <Box>
              <Typography className="sc-font-mono" sx={{ fontSize: 11, color: "#999999", letterSpacing: "0.18em", textTransform: "uppercase" }}>
                Complete Directory · {BIZCORE_SUITES.length} Suites
              </Typography>
              <Typography className="sc-font-display" sx={{ mt: 0.7, fontSize: { xs: 22, md: 26 }, fontWeight: 600, color: "#111111" }}>
                Browse Every BizCore Workspace
              </Typography>
            </Box>

            <Box sx={{ position: "relative", width: { xs: "100%", sm: 320 } }}>
              <SearchIcon
                sx={{
                  position: "absolute",
                  left: 13,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#999999",
                  fontSize: 18,
                }}
              />
              <input
                type="text"
                className="sc-search-input"
                placeholder="Filter suites (Sales, POS, Campaigns, RBAC...)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter BizCore suites"
              />
            </Box>
          </Box>

          {/* Category Filter Pills */}
          <Box sx={{ my: 2.5, overflowX: "auto" }}>
            <Box className="sc-pill-bar">
              {SUITE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`sc-pill-btn ${selectedCategory === cat.id ? "active" : ""}`}
                >
                  {cat.label}
                </button>
              ))}
            </Box>
          </Box>

          {/* Compact Clean Suite Tiles */}
          {filteredSuites.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 5 }}>
              <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#111111", mb: 1 }}>
                No suites matched &ldquo;{query}&rdquo;
              </Typography>
              <Button
                variant="outlined"
                onClick={() => {
                  setSelectedCategory("all");
                  setQuery("");
                }}
                sx={{ borderRadius: 999, textTransform: "none", fontWeight: 500 }}
              >
                Reset Filter
              </Button>
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(4, 1fr)",
                },
                gap: 1.6,
              }}
            >
              {filteredSuites.map((suite) => (
                <Box
                  key={suite.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveSuite(suite)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveSuite(suite);
                    }
                  }}
                  sx={{
                    p: 2.2,
                    borderRadius: "16px",
                    border: `1.5px solid ${suite.border}`,
                    borderTop: `3.5px solid ${suite.color}`,
                    bgcolor: suite.bg,
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: "#ffffff",
                      borderColor: suite.color,
                      transform: "translateY(-3px)",
                      boxShadow: `0 14px 30px -14px ${suite.color}40`,
                    },
                  }}
                >
                  <Box>
                    <Typography
                      className="sc-font-mono"
                      sx={{
                        display: "inline-block",
                        px: 1.1,
                        py: 0.3,
                        borderRadius: 999,
                        bgcolor: "#ffffff",
                        border: `1px solid ${suite.border}`,
                        fontSize: 10,
                        fontWeight: 600,
                        color: suite.color,
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {suite.tag}
                    </Typography>
                    <Typography sx={{ mt: 1, fontSize: 15, fontWeight: 700, color: "#0f172a", lineHeight: 1.35 }}>
                      {suite.name}
                    </Typography>
                    <Typography sx={{ mt: 0.8, fontSize: 12.8, color: "#475569", lineHeight: 1.55 }}>
                      {suite.summary}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      mt: 1.8,
                      pt: 1.2,
                      borderTop: `1px solid ${suite.border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: suite.color,
                    }}
                  >
                    <span>Inspect suite</span>
                    <ArrowForwardIcon sx={{ fontSize: 15 }} />
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      {/* Compact 560px Suite Detail Modal */}
      <Dialog
        open={Boolean(activeSuite)}
        onClose={() => setActiveSuite(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ className: "sc-modal-paper" }}
      >
        {activeSuite && (
          <>
            <Box
              sx={{
                px: 3,
                py: 2.5,
                background: `linear-gradient(135deg, ${activeSuite.color} 0%, #4f46e5 100%)`,
                color: "#ffffff",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box>
                <Typography
                  className="sc-font-mono"
                  sx={{
                    fontSize: 10.5,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,0.85)",
                    mb: 0.5,
                  }}
                >
                  {activeSuite.tag}
                </Typography>
                <Typography className="sc-font-display" sx={{ fontSize: 21, fontWeight: 700, color: "#ffffff" }}>
                  {activeSuite.name}
                </Typography>
              </Box>
              <IconButton
                onClick={() => setActiveSuite(null)}
                aria-label="Close suite details"
                sx={{ color: "#ffffff", bgcolor: "rgba(255,255,255,0.16)" }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            <DialogContent sx={{ p: 3 }}>
              <Typography sx={{ fontSize: 14.5, color: "#55555e", lineHeight: 1.65, mb: 2.5 }}>
                {activeSuite.summary}
              </Typography>

              <Typography
                className="sc-font-mono"
                sx={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.16em", color: "#999999", mb: 1.5 }}
              >
                Core Capabilities
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 1.2,
                  mb: 3,
                }}
              >
                {activeSuite.capabilities.map((cap) => (
                  <Box
                    key={cap}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      p: 1.2,
                      borderRadius: "10px",
                      bgcolor: "#f7f8fa",
                      border: "1px solid #eaeaea",
                    }}
                  >
                    <CheckCircleIcon sx={{ fontSize: 17, color: activeSuite.color }} />
                    <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#111111" }}>
                      {cap}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 1.2,
                  pt: 2,
                  borderTop: "1px solid #eaeaea",
                }}
              >
                <button
                  type="button"
                  className="sc-btn-outline"
                  style={{ padding: "9px 18px", fontSize: "13.5px" }}
                  onClick={() => setActiveSuite(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="sc-btn-brand"
                  style={{ padding: "9px 20px", fontSize: "13.5px" }}
                  onClick={() => {
                    setActiveSuite(null);
                    navigate(loggedIn ? "/all-menus" : "/login");
                  }}
                >
                  {loggedIn ? "Open Workspace" : "Sign In to Launch"}
                </button>
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>
    </>
  );
}
