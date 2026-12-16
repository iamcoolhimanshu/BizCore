import React, { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import CalculateIcon from "@mui/icons-material/Calculate";
import WarehouseIcon from "@mui/icons-material/Warehouse";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import { motion } from "framer-motion";
import { LEAD_TO_LEDGER_STEPS, WORKSPACE_TABS } from "./landingData";

const MotionDiv = motion.div;

const STEP_ICONS = [
  TrendingUpIcon,
  CalculateIcon,
  WarehouseIcon,
  LocalShippingIcon,
  AccountBalanceWalletIcon,
];

function SectionHeader({
  index,
  eyebrow,
  titleMain,
  titleMuted,
  description,
  color = "#2563eb",
  bg = "#eff6ff",
}) {
  return (
    <Box sx={{ textAlign: "center", mb: { xs: 6, md: 9 } }}>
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
          {index} · {eyebrow}
        </Typography>
      </Box>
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
        {titleMain}{" "}
        <Box component="span" className="sc-gradient-text">
          {titleMuted}
        </Box>
      </Typography>
      {description && (
        <Typography sx={{ mx: "auto", mt: 2, maxWidth: 580, fontSize: 16, color: "#475569" }}>
          {description}
        </Typography>
      )}
    </Box>
  );
}

export default function LandingWorkflowSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(WORKSPACE_TABS[0].id);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % LEAD_TO_LEDGER_STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const spineHeight = ((activeStep + 1) / LEAD_TO_LEDGER_STEPS.length) * 100;
  const activeWorkspace =
    WORKSPACE_TABS.find((t) => t.id === selectedWorkspaceId) || WORKSPACE_TABS[0];

  return (
    <>
      {/* 03 · Orchestration Alternating Timeline */}
      <Box
        id="orchestration"
        component="section"
        sx={{
          width: "100%",
          maxWidth: "100%",
          bgcolor: "#ffffff",
          py: { xs: 10, md: 14 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        <SectionHeader
          index="03"
          eyebrow="Orchestration"
          color="#0891b2"
          bg="#ecfeff"
          titleMain="From first campaign touch to"
          titleMuted="repeat customer loyalty."
          description="Every step hands off cleanly across Marketing, Enterprise Sales, and Retail POS — click any stage or watch the flow progress."
        />

        <Box
          sx={{
            position: "relative",
            mx: "auto",
            maxWidth: 940,
          }}
        >
          {/* Vertical Spine */}
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              top: 28,
              bottom: 28,
              left: { xs: 20, md: "50%" },
              width: "1.5px",
              bgcolor: "#eaeaea",
              transform: { md: "translateX(-50%)" },
            }}
          >
            <MotionDiv
              animate={{ height: `${spineHeight}%` }}
              transition={{ duration: 0.7, ease: "easeInOut" }}
              style={{
                width: "100%",
                background: "linear-gradient(180deg, #2563eb 0%, #7c3aed 40%, #ec4899 75%, #10b981 100%)",
                borderRadius: 999,
              }}
            />
          </Box>

          <Box
            component="ol"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              pl: { xs: 7, md: 0 },
              display: "flex",
              flexDirection: "column",
              gap: { xs: 5, md: 0 },
            }}
          >
            {LEAD_TO_LEDGER_STEPS.map((item, idx) => {
              const Icon = STEP_ICONS[idx] || TrendingUpIcon;
              const status = idx < activeStep ? "done" : idx === activeStep ? "running" : "queued";
              const isLeft = idx % 2 === 0;

              return (
                <Box
                  component="li"
                  key={item.step}
                  onClick={() => setActiveStep(idx)}
                  sx={{
                    position: "relative",
                    cursor: "pointer",
                    display: { md: "grid" },
                    gridTemplateColumns: { md: "1fr 1fr" },
                    gap: { md: 14 },
                    py: { md: 4 },
                  }}
                >
                  {/* Center Node Marker */}
                  <Box
                    aria-hidden="true"
                    sx={{
                      position: "absolute",
                      left: { xs: -36, md: "50%" },
                      top: { xs: 4, md: "50%" },
                      transform: { xs: "translateX(-50%)", md: "translate(-50%, -50%)" },
                      zIndex: 2,
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "2px solid",
                      borderColor: status === "queued" ? `${item.color}40` : item.color,
                      bgcolor: status === "done" ? item.color : "#ffffff",
                      color: status === "done" ? "#ffffff" : item.color,
                      boxShadow:
                        status === "running"
                          ? `0 0 0 8px ${item.color}22`
                          : "0 4px 12px rgba(15, 23, 42, 0.06)",
                      transition: "all 0.35s ease",
                    }}
                  >
                    <Icon sx={{ fontSize: 18 }} />
                  </Box>

                  {/* Stage Content */}
                  <Box
                    sx={{
                      gridColumnStart: { md: isLeft ? 1 : 2 },
                      display: "flex",
                      flexDirection: "column",
                      alignItems: { xs: "flex-start", md: isLeft ? "flex-end" : "flex-start" },
                      textAlign: { xs: "left", md: isLeft ? "right" : "left" },
                    }}
                  >
                    <Box
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.8,
                        px: 1.4,
                        py: 0.45,
                        borderRadius: 999,
                        bgcolor: status === "running" ? item.color : item.bg,
                        border: `1px solid ${item.color}30`,
                        color: status === "running" ? "#ffffff" : item.color,
                      }}
                    >
                      <Typography className="sc-font-mono" sx={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase" }}>
                        {item.step} · {status === "done" ? "Synced" : status === "running" ? "Active" : "Queued"}
                      </Typography>
                    </Box>

                    <Typography
                      className="sc-font-display"
                      sx={{ mt: 1.2, fontSize: 21, fontWeight: 600, color: "#0f172a" }}
                    >
                      {item.title}
                    </Typography>

                    <Typography
                      className="sc-font-mono"
                      sx={{ mt: 0.4, fontSize: 11, fontWeight: 600, color: item.color }}
                    >
                      {item.module}
                    </Typography>

                    <Typography sx={{ mt: 1, fontSize: 14, lineHeight: 1.6, color: "#55555e", maxWidth: 380 }}>
                      {item.summary}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* 04 · Interactive Workspace App Frame */}
      <Box
        id="workspace"
        component="section"
        sx={{
          width: "100%",
          maxWidth: "100%",
          background: "linear-gradient(155deg, #f0fdfa 0%, #eff6ff 52%, #f5f3ff 100%)",
          borderTop: "1px solid #e2e8f0",
          borderBottom: "1px solid #e2e8f0",
          py: { xs: 10, md: 14 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        <SectionHeader
          index="04"
          eyebrow="Workspace"
          color="#059669"
          bg="#ecfdf5"
          titleMain="Watch every department"
          titleMuted="stay in sync."
          description="Switch across suites inside the BizCore command workspace to inspect how customer journeys and approvals align."
        />

        <Box sx={{ mx: "auto", maxWidth: 1120 }}>
          <Box
            sx={{
              overflow: "hidden",
              borderRadius: "24px",
              border: "1px solid #eaeaea",
              bgcolor: "#ffffff",
              boxShadow: "0 20px 50px -26px rgba(17, 17, 17, 0.14)",
            }}
          >
            {/* App Top Bar */}
            <Box
              sx={{
                px: 3,
                py: 1.8,
                borderBottom: "1px solid #eaeaea",
                bgcolor: "#fafafa",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.9 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#fb7185" }} />
                <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#fbbf24" }} />
                <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#34d399" }} />
                <Typography className="sc-font-mono" sx={{ ml: 1.5, fontSize: 11.5, color: "#64748b" }}>
                  {activeWorkspace.modulePath}
                </Typography>
              </Box>

              <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.8 }}>
                <Box
                  className="sc-pulse-dot"
                  sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: "#10b981" }}
                />
                <Typography className="sc-font-mono" sx={{ fontSize: 11, color: "#55555e" }}>
                  Architecture Sync Active
                </Typography>
              </Box>
            </Box>

            {/* Sidebar + Main Execution View */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "260px 1fr" },
              }}
            >
              {/* Left Sidebar Switcher */}
              <Box
                sx={{
                  p: 2.5,
                  borderRight: { md: "1px solid #eaeaea" },
                  borderBottom: { xs: "1px solid #eaeaea", md: "none" },
                  bgcolor: "#fafafa",
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.8,
                }}
              >
                <Typography
                  className="sc-font-mono"
                  sx={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#999999", mb: 1 }}
                >
                  Workspaces
                </Typography>

                {WORKSPACE_TABS.map((tab) => {
                  const active = tab.id === activeWorkspace.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedWorkspaceId(tab.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        textAlign: "left",
                        padding: "10px 13px",
                        borderRadius: "12px",
                        border: active ? "1px solid #eaeaea" : "1px solid transparent",
                        background: active ? "#ffffff" : "transparent",
                        color: active ? "#111111" : "#55555e",
                        fontWeight: active ? 600 : 500,
                        fontSize: "13px",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        boxShadow: active ? "0 2px 10px -4px rgba(17,17,17,0.08)" : "none",
                      }}
                    >
                      <span>{tab.label}</span>
                      <Box
                        component="span"
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          bgcolor: active ? "#2563eb" : "#d4d4d8",
                        }}
                      />
                    </button>
                  );
                })}
              </Box>

              {/* Right Workspace Canvas */}
              <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Typography
                  className="sc-font-mono"
                  sx={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#999999", mb: 1.5 }}
                >
                  Stage Execution
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
                  {activeWorkspace.stages.map((st) => (
                    <Box
                      key={st.name}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        px: 2,
                        py: 1.4,
                        borderRadius: "12px",
                        border: "1px solid #eaeaea",
                        bgcolor: "#fafafa",
                      }}
                    >
                      <Typography sx={{ width: { xs: 140, sm: 210 }, fontSize: 13, fontWeight: 500, color: "#111111" }}>
                        {st.name}
                      </Typography>
                      <Box
                        sx={{
                          flex: 1,
                          height: 6,
                          borderRadius: 999,
                          bgcolor: "#ffffff",
                          border: "1px solid #e2e8f0",
                          overflow: "hidden",
                        }}
                      >
                        <Box
                          sx={{
                            width: st.progress,
                            height: "100%",
                            borderRadius: 999,
                            background:
                              st.progress === "100%"
                                ? "linear-gradient(90deg, #10b981 0%, #059669 100%)"
                                : "linear-gradient(90deg, #2563eb 0%, #7c3aed 100%)",
                            transition: "width 0.35s ease",
                          }}
                        />
                      </Box>
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.6,
                          minWidth: 84,
                          justifyContent: "flex-end",
                          fontSize: 11.5,
                          fontWeight: 500,
                          color: st.progress === "100%" ? "#059669" : "#2563eb",
                        }}
                      >
                        {st.progress === "100%" && <CheckIcon sx={{ fontSize: 13 }} />}
                        {st.status}
                      </Box>
                    </Box>
                  ))}
                </Box>

                {/* Live Event Stream Box */}
                <Box
                  sx={{
                    mt: 3,
                    p: 2.2,
                    borderRadius: "14px",
                    border: "1px solid #eaeaea",
                    bgcolor: "#fafafa",
                  }}
                >
                  <Typography
                    className="sc-font-mono"
                    sx={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#999999", mb: 1.4 }}
                  >
                    Workflow Event Log
                  </Typography>

                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.9 }}>
                    {activeWorkspace.events.map((ev, i) => (
                      <Typography key={ev.tag} className="sc-font-mono" sx={{ fontSize: 11.5, color: "#55555e" }}>
                        <Box component="span" sx={{ color: "#2563eb", mr: 1.5 }}>
                          [{ev.tag}]
                        </Box>
                        {ev.text}
                        {i === activeWorkspace.events.length - 1 && (
                          <Box
                            component="span"
                            aria-hidden="true"
                            className="sc-caret"
                            sx={{
                              display: "inline-block",
                              ml: 0.7,
                              width: 6,
                              height: 12,
                              verticalAlign: "text-bottom",
                              bgcolor: "#2563eb",
                            }}
                          />
                        )}
                      </Typography>
                    ))}
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>

          <Typography
            className="sc-font-mono"
            sx={{
              mt: 2,
              textAlign: "right",
              fontSize: 10,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#999999",
            }}
          >
            Illustrative interface · architecture view
          </Typography>
        </Box>
      </Box>
    </>
  );
}
