import React, { useState } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogContent,
  IconButton,
} from "@mui/material";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CloseIcon from "@mui/icons-material/Close";
import StorefrontIcon from "@mui/icons-material/Storefront";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { isTokenValid } from "../../auth/authUtils";
import { WEB_PORTALS, COMPANION_APPS } from "./landingData";

const MotionDiv = motion.div;

export default function LandingPortalsEcosystem() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState("portals");
  const [authPromptPortal, setAuthPromptPortal] = useState(null);

  const loggedIn = isTokenValid();

  const handlePortalAccess = (portal) => {
    if (!loggedIn) {
      setAuthPromptPortal(portal);
      return;
    }
    navigate(portal.route);
  };

  return (
    <Box
      id="portals"
      component="section"
      sx={{
        width: "100%",
        maxWidth: "100%",
        bgcolor: "#ffffff",
        py: { xs: 10, md: 14 },
        px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
      }}
    >
      {/* Editorial Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", lg: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", lg: "flex-end" },
          gap: 3,
          mb: { xs: 5, md: 7 },
        }}
      >
        <Box sx={{ maxWidth: 680 }}>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1.1,
              px: 1.8,
              py: 0.6,
              borderRadius: 999,
              bgcolor: "#fdf2f8",
              border: "1px solid #fbcfe8",
              mb: 2.2,
            }}
          >
            <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#db2777" }} />
            <Typography
              className="sc-font-mono"
              sx={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#db2777",
              }}
            >
              05 · Portals &amp; Apps
            </Typography>
          </Box>

          <Typography
            component="h2"
            className="sc-font-display"
            sx={{
              fontSize: { xs: "2rem", sm: "2.75rem", md: "3.2rem" },
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              color: "#0f172a",
            }}
          >
            Built for your teams.{" "}
            <Box component="span" className="sc-gradient-text">
              Extended to every partner.
            </Box>
          </Typography>

          <Typography sx={{ mt: 2, fontSize: 16, lineHeight: 1.65, color: "#55555e" }}>
            Give prospects, retail shoppers, and sales reps dedicated portals—protected
            by workspace sign-in and backed by real-time CRM, POS, and marketing workflows.
          </Typography>
        </Box>

        {/* Clean Pill Switch */}
        <Box className="sc-pill-bar">
          <button
            type="button"
            onClick={() => setViewMode("portals")}
            className={`sc-pill-btn ${viewMode === "portals" ? "active" : ""}`}
          >
            External Web Portals
          </button>
          <button
            type="button"
            onClick={() => setViewMode("apps")}
            className={`sc-pill-btn ${viewMode === "apps" ? "active" : ""}`}
          >
            Companion Mobile Apps
          </button>
        </Box>
      </Box>

      {/* Cards Grid */}
      <AnimatePresence mode="wait">
        {viewMode === "portals" ? (
          <MotionDiv
            key="portals"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, 1fr)",
                  xl: "repeat(3, 1fr)",
                },
                gap: 2.5,
              }}
            >
              {WEB_PORTALS.map((portal) => (
                <Box
                  key={portal.route}
                  className="sc-bento-card"
                  sx={{
                    bgcolor: portal.bg,
                    border: `1.5px solid ${portal.border}`,
                    "&:hover": {
                      bgcolor: "#ffffff",
                      borderColor: portal.color,
                      boxShadow: `0 18px 36px -16px ${portal.color}38`,
                    },
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        mb: 2.2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 42,
                          height: 42,
                          borderRadius: "12px",
                          bgcolor: "#ffffff",
                          border: `1.5px solid ${portal.border}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <StorefrontIcon sx={{ fontSize: 20, color: portal.color }} />
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                        {!loggedIn && (
                          <Box
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 0.5,
                              px: 1.1,
                              py: 0.35,
                              borderRadius: 999,
                              bgcolor: "#ffffff",
                              border: "1px solid #e2e8f0",
                              color: "#475569",
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          >
                            <LockOutlinedIcon sx={{ fontSize: 12 }} />
                            Login Required
                          </Box>
                        )}
                        <Typography
                          className="sc-font-mono"
                          sx={{
                            px: 1.4,
                            py: 0.4,
                            borderRadius: 999,
                            bgcolor: "#ffffff",
                            border: `1px solid ${portal.border}`,
                            fontSize: 10,
                            fontWeight: 600,
                            letterSpacing: "0.14em",
                            textTransform: "uppercase",
                            color: portal.color,
                          }}
                        >
                          {portal.badge}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography
                      className="sc-font-display"
                      sx={{ fontSize: 19, fontWeight: 600, color: "#0f172a" }}
                    >
                      {portal.name}
                    </Typography>

                    <Typography sx={{ mt: 1, fontSize: 13.8, color: "#475569", lineHeight: 1.6, mb: 3 }}>
                      {portal.description}
                    </Typography>
                  </Box>

                  <button
                    type="button"
                    className="sc-btn-outline"
                    style={{
                      width: "100%",
                      justifyContent: "space-between",
                      padding: "10px 18px",
                      fontSize: "13px",
                      borderColor: portal.border,
                      color: portal.color,
                    }}
                    onClick={() => handlePortalAccess(portal)}
                  >
                    <span>{loggedIn ? `Open ${portal.name}` : `Sign in to open ${portal.name}`}</span>
                    {loggedIn ? (
                      <ArrowOutwardIcon sx={{ fontSize: 15 }} />
                    ) : (
                      <LockOutlinedIcon sx={{ fontSize: 15 }} />
                    )}
                  </button>
                </Box>
              ))}
            </Box>
          </MotionDiv>
        ) : (
          <MotionDiv
            key="apps"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, 1fr)",
                  xl: "repeat(3, 1fr)",
                },
                gap: 2.5,
              }}
            >
              {COMPANION_APPS.map((app) => (
                <Box
                  key={app.name}
                  className="sc-bento-card"
                  sx={{
                    bgcolor: app.bg,
                    border: `1.5px solid ${app.color}28`,
                    "&:hover": { bgcolor: "#ffffff", borderColor: app.color },
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        mb: 2.2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 42,
                          height: 42,
                          borderRadius: "12px",
                          bgcolor: "#ffffff",
                          border: `1.5px solid ${app.color}30`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <PhoneAndroidIcon sx={{ fontSize: 20, color: app.color }} />
                      </Box>

                      <Typography
                        className="sc-font-mono"
                        sx={{
                          px: 1.4,
                          py: 0.4,
                          borderRadius: 999,
                          bgcolor: "#ffffff",
                          border: `1px solid ${app.color}30`,
                          fontSize: 10,
                          fontWeight: 600,
                          letterSpacing: "0.14em",
                          textTransform: "uppercase",
                          color: app.color,
                        }}
                      >
                        {app.audience}
                      </Typography>
                    </Box>

                    <Typography
                      className="sc-font-display"
                      sx={{ fontSize: 19, fontWeight: 600, color: "#0f172a" }}
                    >
                      {app.name}
                    </Typography>

                    <Typography sx={{ mt: 1, fontSize: 13.8, color: "#475569", lineHeight: 1.6 }}>
                      {app.desc}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </MotionDiv>
        )}
      </AnimatePresence>

      {/* Sign-In Required Modal (560px standard) */}
      <Dialog
        open={Boolean(authPromptPortal)}
        onClose={() => setAuthPromptPortal(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ className: "sc-modal-paper" }}
      >
        {authPromptPortal && (
          <>
            <Box
              sx={{
                px: 3,
                py: 2.5,
                background: `linear-gradient(135deg, ${authPromptPortal.color} 0%, #4f46e5 100%)`,
                color: "#ffffff",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box>
                <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.8, mb: 0.5 }}>
                  <LockOutlinedIcon sx={{ fontSize: 14 }} />
                  <Typography
                    className="sc-font-mono"
                    sx={{ fontSize: 10.5, letterSpacing: "0.15em", textTransform: "uppercase" }}
                  >
                    Authentication Required
                  </Typography>
                </Box>
                <Typography className="sc-font-display" sx={{ fontSize: 20, fontWeight: 700 }}>
                  {authPromptPortal.name}
                </Typography>
              </Box>
              <IconButton
                onClick={() => setAuthPromptPortal(null)}
                aria-label="Close authentication prompt"
                sx={{ color: "#ffffff", bgcolor: "rgba(255,255,255,0.16)" }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            <DialogContent sx={{ p: 3 }}>
              <Typography sx={{ fontSize: 14.5, color: "#334155", lineHeight: 1.65, mb: 3 }}>
                To protect organization data and enforce role permissions, please sign in with your
                BizCore credentials before accessing <strong>{authPromptPortal.name}</strong>.
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 1.2,
                  pt: 2,
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <button
                  type="button"
                  className="sc-btn-outline"
                  style={{ padding: "9px 18px", fontSize: "13.5px" }}
                  onClick={() => setAuthPromptPortal(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="sc-btn-brand"
                  style={{ padding: "9px 22px", fontSize: "13.5px" }}
                  onClick={() => {
                    setAuthPromptPortal(null);
                    navigate("/login");
                  }}
                >
                  Sign In to Continue
                  <ArrowOutwardIcon sx={{ fontSize: 15 }} />
                </button>
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
