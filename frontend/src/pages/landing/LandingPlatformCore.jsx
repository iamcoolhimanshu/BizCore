import React from "react";
import { Box, Typography } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import StorefrontIcon from "@mui/icons-material/Storefront";
import CampaignIcon from "@mui/icons-material/Campaign";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import HubIcon from "@mui/icons-material/Hub";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { ECOSYSTEM_NODES } from "./landingData";

const NODE_ICONS = {
  enterprise: TrendingUpIcon,
  retail: StorefrontIcon,
  marketing: CampaignIcon,
  rbac: VerifiedUserIcon,
  portals: HubIcon,
};

const ORBIT_RADIUS = 205;
const ORBIT_CENTER = 280;

const getNodePosition = (index, total) => {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: ORBIT_CENTER + ORBIT_RADIUS * Math.cos(angle),
    y: ORBIT_CENTER + ORBIT_RADIUS * Math.sin(angle),
  };
};

export default function LandingPlatformCore() {
  return (
    <Box
      id="ecosystem"
      component="section"
      sx={{
        width: "100%",
        maxWidth: "100%",
        background: "linear-gradient(155deg, #fdf4ff 0%, #fff1f2 50%, #eff6ff 100%)",
        borderTop: "1px solid #e2e8f0",
        borderBottom: "1px solid #e2e8f0",
        py: { xs: 10, md: 14 },
        px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
      }}
    >
      {/* Header */}
      <Box sx={{ textAlign: "center", mb: { xs: 6, md: 8 } }}>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1.1,
            px: 1.8,
            py: 0.6,
            borderRadius: 999,
            bgcolor: "#eef2ff",
            border: "1px solid #c7d2fe",
            mb: 2.2,
          }}
        >
          <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#4f46e5" }} />
          <Typography
            className="sc-font-mono"
            sx={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.18em", textTransform: "uppercase", color: "#4f46e5" }}
          >
            06 · Ecosystem
          </Typography>
        </Box>

        <Typography
          component="h2"
          className="sc-font-display"
          sx={{
            mx: "auto",
            maxWidth: 800,
            fontSize: { xs: "2rem", sm: "2.85rem", md: "3.4rem" },
            fontWeight: 600,
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
            color: "#0f172a",
          }}
        >
          One centralized{" "}
          <Box component="span" className="sc-gradient-text">
            business platform.
          </Box>
        </Typography>

        <Typography sx={{ mx: "auto", mt: 2, maxWidth: 580, fontSize: 16, color: "#55555e" }}>
          Every customer touchpoint connects natively — Marketing captures demand, Enterprise
          Sales closes high-value deals, and Retail POS turns walk-in shoppers into lifelong fans.
        </Typography>
      </Box>

      {/* Desktop Hub & Spoke Orbit Diagram */}
      <Box
        sx={{
          position: "relative",
          mx: "auto",
          display: { xs: "none", md: "block" },
          width: "100%",
          maxWidth: 560,
          aspectRatio: "1 / 1",
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 560 560"
          fill="none"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        >
          <g style={{ animation: "scSpinSlow 90s linear infinite", transformOrigin: "280px 280px" }}>
            <circle
              cx="280"
              cy="280"
              r={ORBIT_RADIUS}
              stroke="#E5E5E8"
              strokeWidth="1.5"
              strokeDasharray="2 10"
            />
          </g>
          {ECOSYSTEM_NODES.map((node, idx) => {
            const pos = getNodePosition(idx, ECOSYSTEM_NODES.length);
            return (
              <path
                key={node.id}
                d={`M280,280 L${pos.x},${pos.y}`}
                stroke={node.line}
                strokeWidth="2"
                strokeDasharray="4 7"
                className="sc-dash-line"
              />
            );
          })}
        </svg>

        {/* Center BizCore Core Orb */}
        <Box
          sx={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 2,
            width: 132,
            height: 132,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #059669 0%, #0891B2 55%, #4F46E5 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.8,
            boxShadow: "0 24px 48px -16px rgba(5, 150, 105, 0.45)",
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              bgcolor: "rgba(255, 255, 255, 0.96)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(15, 23, 42, 0.14)",
            }}
          >
            <Box
              component="img"
              src="/logo.png"
              alt="BizCore"
              sx={{ width: 28, height: 28, objectFit: "contain", display: "block" }}
            />
          </Box>
          <Typography className="sc-font-display" sx={{ fontSize: 15, fontWeight: 700, color: "#ffffff" }}>
            BizCore
          </Typography>
        </Box>

        {/* Outer Domain Nodes */}
        {ECOSYSTEM_NODES.map((node, idx) => {
          const Icon = NODE_ICONS[node.id] || HubIcon;
          const pos = getNodePosition(idx, ECOSYSTEM_NODES.length);
          return (
            <Box
              key={node.id}
              sx={{
                position: "absolute",
                zIndex: 1,
                left: `${(pos.x / 560) * 100}%`,
                top: `${(pos.y / 560) * 100}%`,
                transform: "translate(-50%, -50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 0.9,
              }}
            >
              <Box
                sx={{
                  width: 58,
                  height: 58,
                  borderRadius: "16px",
                  border: `1.5px solid ${node.line}`,
                  bgcolor: node.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 12px 26px -14px ${node.color}55`,
                }}
              >
                <Icon sx={{ fontSize: 24, color: node.color }} />
              </Box>
              <Typography
                sx={{
                  whiteSpace: "nowrap",
                  px: 1.5,
                  py: 0.45,
                  borderRadius: 999,
                  border: `1px solid ${node.line}`,
                  bgcolor: "#ffffff",
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: "#0f172a",
                }}
              >
                {node.label}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {/* Mobile Ecosystem Stack */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          flexDirection: "column",
          alignItems: "center",
          gap: 1.2,
        }}
      >
        <Box
          sx={{
            px: 3,
            py: 1.3,
            borderRadius: 999,
            background: "linear-gradient(135deg, #059669 0%, #0891B2 55%, #4F46E5 100%)",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          BizCore Core
        </Box>
        {ECOSYSTEM_NODES.map((node) => {
          const Icon = NODE_ICONS[node.id] || HubIcon;
          return (
            <React.Fragment key={node.id}>
              <ArrowDownwardIcon sx={{ fontSize: 16, color: node.color }} />
              <Box
                sx={{
                  width: "100%",
                  maxWidth: 290,
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 2,
                  py: 1.4,
                  borderRadius: "16px",
                  border: `1.5px solid ${node.line}`,
                  bgcolor: node.bg,
                }}
              >
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: "10px",
                    bgcolor: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon sx={{ fontSize: 18, color: node.color }} />
                </Box>
                <Typography sx={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>
                  {node.label}
                </Typography>
              </Box>
            </React.Fragment>
          );
        })}
      </Box>
    </Box>
  );
}
