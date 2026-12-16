import React, { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import StorefrontIcon from "@mui/icons-material/Storefront";
import CampaignIcon from "@mui/icons-material/Campaign";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import HubIcon from "@mui/icons-material/Hub";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { isTokenValid } from "../../auth/authUtils";
import { HERO_MODE_PILLS, ECOSYSTEM_STRIP } from "./landingData";

const MotionDiv = motion.div;

const STAGE_NODES = [
  {
    name: "Enterprise Sales",
    icon: TrendingUpIcon,
    color: "#059669",
    bg: "#ECFDF5",
    pos: { left: "5%", top: "16%" },
    path: "M160,105 Q235,165 305,250",
    dur: "2.5s",
    delay: "0s",
  },
  {
    name: "Retail & POS",
    icon: StorefrontIcon,
    color: "#0891B2",
    bg: "#ECFEFF",
    pos: { right: "5%", top: "14%" },
    path: "M840,100 Q765,165 695,245",
    dur: "3s",
    delay: "0.7s",
  },
  {
    name: "Marketing Ops",
    icon: CampaignIcon,
    color: "#4F46E5",
    bg: "#EEF2FF",
    pos: { left: "6%", bottom: "18%" },
    path: "M170,500 Q240,445 305,375",
    dur: "2.7s",
    delay: "1.4s",
  },
  {
    name: "RBAC & Workflows",
    icon: VerifiedUserIcon,
    color: "#0D9488",
    bg: "#F0FDFA",
    pos: { right: "6%", bottom: "20%" },
    path: "M830,480 Q760,430 695,372",
    dur: "3.2s",
    delay: "2.1s",
  },
];

const STRIP_ICONS = {
  enterprise: TrendingUpIcon,
  quotes: RequestQuoteIcon,
  retail: StorefrontIcon,
  customer: HubIcon,
  marketing: CampaignIcon,
  governance: VerifiedUserIcon,
};

export default function LandingHero({ onScrollTo }) {
  const navigate = useNavigate();
  const [selectedMode, setSelectedMode] = useState(HERO_MODE_PILLS[0].id);
  const [typedText, setTypedText] = useState(HERO_MODE_PILLS[0].prompt);

  const loggedIn = isTokenValid();
  const workspaceRoute = "/all-menus";

  const activeMode = HERO_MODE_PILLS.find((m) => m.id === selectedMode) || HERO_MODE_PILLS[0];

  useEffect(() => {
    const full = activeMode.prompt;
    let index = 0;
    let timer;

    const tick = () => {
      index += 1;
      setTypedText(full.slice(0, index));
      if (index < full.length) {
        timer = setTimeout(tick, 22);
      }
    };

    timer = setTimeout(tick, 120);
    return () => clearTimeout(timer);
  }, [activeMode]);

  return (
    <>
      <Box
        id="hero"
        component="section"
        className="sc-hero-band"
        sx={{
          pt: { xs: 11.5, md: 13.5 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        {/* Subtle Editorial Grain / Soft Light Orbs */}
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle, rgba(99, 102, 241, 0.06) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            pointerEvents: "none",
          }}
        />

        {/* Centered Editorial Hero Header */}
        <MotionDiv
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 2.2,
              py: 0.75,
              borderRadius: 999,
              border: "1px solid rgba(255, 255, 255, 0.85)",
              bgcolor: "rgba(255, 255, 255, 0.72)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 6px 18px -6px rgba(79, 70, 229, 0.16)",
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 15, color: "#059669" }} />
            <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#1e293b" }}>
              Meet BizCore — your centralized business platform
            </Typography>
          </Box>

          <Typography
            component="h1"
            className="sc-font-display"
            sx={{
              mt: 2.8,
              fontSize: { xs: "2.5rem", sm: "3.6rem", md: "4.4rem", lg: "4.9rem" },
              fontWeight: 600,
              lineHeight: 1.03,
              letterSpacing: "-0.03em",
              color: "#0f172a",
              maxWidth: 940,
            }}
          >
            Sell smarter.
            <Box component="span" sx={{ display: "block" }}>
              Operate leaner.
            </Box>
            <Box component="span" sx={{ display: "block" }}>
              Unify{" "}
              <Box component="span" className="sc-gradient-text">
                everything.
              </Box>
            </Box>
          </Typography>

          <Typography
            sx={{
              mt: 2.2,
              maxWidth: 600,
              fontSize: { xs: 15, md: 16.5 },
              lineHeight: 1.65,
              color: "#334155",
            }}
          >
            BizCore brings Enterprise Sales pipelines, Retail POS &amp; Customer 360,
            and omnichannel Marketing together in one centralized business platform.
          </Typography>

          {/* Clean Pill CTAs */}
          <Box
            sx={{
              mt: 3.2,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <button
              type="button"
              className="sc-btn-brand"
              onClick={() => navigate(loggedIn ? workspaceRoute : "/register")}
            >
              {loggedIn ? "Open Workspace" : "Get Started"}
              <ArrowOutwardIcon sx={{ fontSize: 16 }} />
            </button>

            <button
              type="button"
              className="sc-btn-outline"
              style={{ background: "rgba(255, 255, 255, 0.85)", backdropFilter: "blur(8px)" }}
              onClick={() => onScrollTo("platform")}
            >
              Explore Platform
            </button>

            {!loggedIn && (
              <button
                type="button"
                className="sc-nav-link"
                style={{ color: "#1e293b", fontWeight: 600 }}
                onClick={() => navigate("/login")}
              >
                Sign in →
              </button>
            )}
          </Box>

          {/* Interactive Suite Mode Selector Pills */}
          <Box
            sx={{
              mt: 3.2,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 0.7,
              p: 0.7,
              borderRadius: 999,
              border: "1.5px solid rgba(255, 255, 255, 0.88)",
              bgcolor: "rgba(255, 255, 255, 0.78)",
              backdropFilter: "blur(14px)",
              boxShadow: "0 8px 24px -10px rgba(79, 70, 229, 0.18)",
            }}
          >
            {HERO_MODE_PILLS.map((pill) => {
              const active = pill.id === selectedMode;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setSelectedMode(pill.id)}
                  aria-pressed={active}
                  style={{
                    border: "none",
                    borderRadius: "999px",
                    padding: "8px 18px",
                    fontSize: "13px",
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    background: active ? pill.color : "transparent",
                    color: active ? "#ffffff" : "#475569",
                    boxShadow: active ? `0 4px 14px ${pill.color}44` : "none",
                    transition: "all 0.18s ease",
                  }}
                >
                  {pill.label}
                </button>
              );
            })}
          </Box>
        </MotionDiv>

        {/* Serene Pastel Horizon Ambient Showcase */}
        <MotionDiv
          initial={{ opacity: 0, y: 36, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: "relative", zIndex: 2, marginTop: 28, paddingBottom: 68 }}
        >
          <Box
            className="sc-hero-stage"
            sx={{
              height: { xs: 400, sm: 450, lg: 490 },
              width: "100%",
              position: "relative",
            }}
          >
            {/* Soft Rolling Horizon SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 420"
              preserveAspectRatio="none"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
              }}
            >
              <defs>
                <linearGradient id="scHill1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E0E7FF" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#FCE7F3" stopOpacity="0.55" />
                </linearGradient>
                <linearGradient id="scHill2" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#DBEAFE" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#EDE9FE" stopOpacity="0.75" />
                </linearGradient>
              </defs>
              <path
                d="M0,290 C280,220 560,340 890,265 C1150,210 1320,255 1440,235 L1440,420 L0,420 Z"
                fill="url(#scHill1)"
              />
              <path
                d="M0,340 C340,290 660,375 1020,315 C1240,280 1360,315 1440,300 L1440,420 L0,420 Z"
                fill="url(#scHill2)"
              />
            </svg>

            {/* Connecting Animated Dashed SVG Curves (Desktop) */}
            <Box
              component="svg"
              aria-hidden="true"
              viewBox="0 0 1000 620"
              preserveAspectRatio="none"
              fill="none"
              sx={{
                position: "absolute",
                inset: 0,
                zIndex: 1,
                width: "100%",
                height: "100%",
                display: { xs: "none", lg: "block" },
              }}
            >
              {STAGE_NODES.map((node) => (
                <g key={node.name}>
                  <path
                    d={node.path}
                    stroke="rgba(255, 255, 255, 0.95)"
                    strokeWidth="1.8"
                    strokeDasharray="5 7"
                    vectorEffect="non-scaling-stroke"
                    className="sc-dash-line"
                  />
                  <circle r="4.2" fill={node.color}>
                    <animateMotion dur={node.dur} repeatCount="indefinite" path={node.path} />
                  </circle>
                </g>
              ))}
            </Box>

            {/* 4 Floating White Module Chips (Desktop) */}
            {STAGE_NODES.map((node) => {
              const Icon = node.icon;
              return (
                <Box
                  key={node.name}
                  sx={{
                    position: "absolute",
                    zIndex: 2,
                    display: { xs: "none", lg: "block" },
                    ...node.pos,
                  }}
                >
                  <Box
                    className="sc-float-chip"
                    sx={{
                      animationDelay: node.delay,
                      display: "flex",
                      alignItems: "center",
                      gap: 1.3,
                      px: 1.8,
                      py: 1.2,
                      borderRadius: "16px",
                      border: `1.5px solid ${node.color}28`,
                      bgcolor: "rgba(255, 255, 255, 0.94)",
                      backdropFilter: "blur(12px)",
                      boxShadow: `0 14px 30px -12px ${node.color}30`,
                    }}
                  >
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: "9px",
                        bgcolor: node.bg,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon sx={{ fontSize: 17, color: node.color }} />
                    </Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#0f172a" }}>
                      {node.name}
                    </Typography>
                    <Box
                      className="sc-pulse-dot"
                      sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: node.color, ml: 0.4 }}
                    />
                  </Box>
                </Box>
              );
            })}

            {/* Centered Glass Command Bar */}
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                zIndex: 3,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: 2,
              }}
            >
              <Box
                sx={{
                  width: "min(620px, 100%)",
                  borderRadius: "20px",
                  border: "1px solid rgba(17, 17, 17, 0.07)",
                  bgcolor: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(18px)",
                  p: { xs: 2.2, sm: 2.6 },
                  boxShadow: "0 24px 60px -18px rgba(17, 17, 17, 0.18)",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: "10px",
                      bgcolor: "#eff6ff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      mt: 0.2,
                    }}
                  >
                    <AutoAwesomeIcon sx={{ fontSize: 17, color: "#2563eb" }} />
                  </Box>

                  <Typography
                    sx={{
                      minHeight: 48,
                      display: "flex",
                      alignItems: "center",
                      fontSize: { xs: 14, sm: 15.5 },
                      fontWeight: 500,
                      lineHeight: 1.45,
                      color: "#111111",
                    }}
                  >
                    <span>
                      {typedText}
                      <Box
                        component="span"
                        aria-hidden="true"
                        className="sc-caret"
                        sx={{
                          display: "inline-block",
                          ml: 0.5,
                          width: 2,
                          height: "1.1em",
                          verticalAlign: "text-bottom",
                          bgcolor: "#2563eb",
                        }}
                      />
                    </span>
                  </Typography>
                </Box>

                <Box
                  sx={{
                    mt: 2,
                    pl: { xs: 0, sm: 6 },
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    flexWrap: "wrap",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        px: 1.6,
                        py: 0.6,
                        borderRadius: 999,
                        border: `1px solid ${activeMode.color}38`,
                        bgcolor: activeMode.bg,
                        fontSize: 12,
                        fontWeight: 600,
                        color: activeMode.color,
                      }}
                    >
                      Active Suite: {activeMode.label}
                    </Box>
                    <Box
                      sx={{
                        px: 1.5,
                        py: 0.6,
                        borderRadius: 999,
                        border: "1px solid #e2e8f0",
                        bgcolor: "#f8fafc",
                        fontSize: 12,
                        fontWeight: 500,
                        color: "#475569",
                        display: { xs: "none", sm: "inline-flex" },
                      }}
                    >
                      RBAC &amp; Approval Sync
                    </Box>
                  </Box>

                  <button
                    type="button"
                    aria-label="Open BizCore workspace"
                    onClick={() => navigate(loggedIn ? workspaceRoute : "/login")}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      border: "none",
                      background: `linear-gradient(135deg, ${activeMode.color} 0%, #4f46e5 100%)`,
                      color: "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      boxShadow: `0 6px 16px -4px ${activeMode.color}55`,
                    }}
                  >
                    <ArrowUpwardIcon sx={{ fontSize: 17 }} />
                  </button>
                </Box>
              </Box>
            </Box>

            {/* Mobile Nodes Pill Bar */}
            <Box
              sx={{
                position: "absolute",
                left: 12,
                right: 12,
                bottom: 16,
                zIndex: 4,
                display: { xs: "flex", lg: "none" },
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 1,
              }}
            >
              {STAGE_NODES.map((node) => {
                const Icon = node.icon;
                return (
                  <Box
                    key={node.name}
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.8,
                      px: 1.4,
                      py: 0.7,
                      borderRadius: 999,
                      bgcolor: "rgba(255,255,255,0.92)",
                      border: "1px solid rgba(17,17,17,0.06)",
                      fontSize: 11.5,
                      fontWeight: 500,
                      color: "#111111",
                    }}
                  >
                    <Icon sx={{ fontSize: 14, color: node.color }} />
                    {node.name}
                  </Box>
                );
              })}
            </Box>

            <Typography
              className="sc-font-mono"
              sx={{
                position: "absolute",
                right: 18,
                top: 16,
                zIndex: 3,
                display: { xs: "none", sm: "block" },
                px: 1.5,
                py: 0.5,
                borderRadius: 999,
                border: "1px solid rgba(17,17,17,0.06)",
                bgcolor: "rgba(255,255,255,0.82)",
                backdropFilter: "blur(8px)",
                fontSize: 10,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#777780",
              }}
            >
              Unified Suite Architecture
            </Typography>
          </Box>

          <Typography sx={{ mt: 2.5, textAlign: "center", fontSize: 13.5, color: "#475569" }}>
            From first campaign impression to B2B deal close &amp; retail loyalty —{" "}
            <Box component="span" sx={{ color: "#0f172a", fontWeight: 600 }}>
              BizCore connects every revenue team.
            </Box>
          </Typography>
        </MotionDiv>

        {/* Clean Angled Editorial White Divider at Bottom of Hero */}
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: -1,
            height: { xs: 36, md: 56 },
            pointerEvents: "none",
            zIndex: 1,
          }}
        >
          <svg
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
            style={{ width: "100%", height: "100%", display: "block" }}
          >
            <polygon points="0,14 1440,56 1440,60 0,60" fill="#FCFAFF" />
          </svg>
        </Box>
      </Box>

      {/* Hairline Ecosystem Strip */}
      <Box
        component="section"
        sx={{
          width: "100%",
          maxWidth: "100%",
          borderBottom: "1px solid #ede9fe",
          bgcolor: "#fcfaff",
          py: { xs: 4.5, md: 6 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        <Typography
          className="sc-font-mono"
          sx={{
            textAlign: "center",
            fontSize: 11,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#999999",
            mb: 3.5,
          }}
        >
          The BizCore Ecosystem
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: { xs: "center", md: "space-between" },
            gap: { xs: 2.5, sm: 4 },
          }}
        >
          {ECOSYSTEM_STRIP.map((item) => {
            const Icon = STRIP_ICONS[item.id] || HubIcon;
            return (
              <Box
                key={item.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.2,
                  color: "#1e293b",
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "9px",
                    bgcolor: item.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon sx={{ fontSize: 17, color: item.color }} />
                </Box>
                <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{item.label}</Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </>
  );
}
