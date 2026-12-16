import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { motion, AnimatePresence } from "framer-motion";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { isTokenValid } from "../../auth/authUtils";
import { LANDING_FAQS, LANDING_NAV_ITEMS, WEB_PORTALS } from "./landingData";
import { BizCoreMark, BizCoreWordmark } from "../../components/BizCoreLogo";

const MotionDiv = motion.div;

export default function LandingFaqAndCta({ onScrollTo }) {
  const navigate = useNavigate();
  const [openIdx, setOpenIdx] = useState(0);

  const loggedIn = isTokenValid();
  const workspaceRoute = "/all-menus";

  return (
    <>
      {/* 07 · Minimalist Editorial FAQ */}
      <Box
        id="faq"
        component="section"
        sx={{
          width: "100%",
          maxWidth: "100%",
          bgcolor: "#ffffff",
          py: { xs: 10, md: 14 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        <Box sx={{ mx: "auto", maxWidth: 780 }}>
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1.1,
                px: 1.8,
                py: 0.6,
                borderRadius: 999,
                bgcolor: "#ecfdf5",
                border: "1px solid #a7f3d0",
                mb: 2.2,
              }}
            >
              <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#059669" }} />
              <Typography
                className="sc-font-mono"
                sx={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.18em", textTransform: "uppercase", color: "#059669" }}
              >
                07 · FAQ
              </Typography>
            </Box>
            <Typography
              component="h2"
              className="sc-font-display"
              sx={{
                fontSize: { xs: "2rem", sm: "2.85rem", md: "3.2rem" },
                fontWeight: 600,
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
                color: "#0f172a",
              }}
            >
              Questions,{" "}
              <Box component="span" className="sc-gradient-text">
                answered.
              </Box>
            </Typography>
          </Box>

          <Box sx={{ borderTop: "1px solid #eaeaea", borderBottom: "1px solid #eaeaea" }}>
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <Box
                  key={item.question}
                  sx={{ borderTop: idx > 0 ? "1px solid #eaeaea" : "none" }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 24,
                      padding: "20px 0",
                      background: "transparent",
                      border: "none",
                      textAlign: "left",
                      cursor: "pointer",
                      fontFamily: "inherit",
                    }}
                  >
                    <Typography sx={{ fontSize: { xs: 15, md: 16 }, fontWeight: 500, color: "#111111" }}>
                      {item.question}
                    </Typography>
                    <AddIcon
                      sx={{
                        fontSize: 18,
                        color: isOpen ? "#2563eb" : "#999999",
                        transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                        transition: "transform 0.25s ease, color 0.2s ease",
                        flexShrink: 0,
                      }}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <MotionDiv
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <Typography sx={{ pb: 3, fontSize: 14.5, lineHeight: 1.7, color: "#55555e" }}>
                          {item.answer}
                        </Typography>
                      </MotionDiv>
                    )}
                  </AnimatePresence>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* Soft Pastel Final CTA Card */}
      <Box
        component="section"
        sx={{
          width: "100%",
          maxWidth: "100%",
          bgcolor: "#ffffff",
          pb: { xs: 10, md: 14 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: { xs: "32px", md: "44px" },
            border: "1.5px solid #dbeafe",
            background: "linear-gradient(135deg, #fdf2f8 0%, #eff6ff 50%, #ecfdf5 100%)",
            px: { xs: 3, sm: 6 },
            py: { xs: 9, md: 13 },
            textAlign: "center",
          }}
        >
          {/* Subtle Soft Pastel Orbs */}
          <Box
            aria-hidden="true"
            sx={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <Box
              sx={{
                position: "absolute",
                left: -40,
                top: 0,
                width: 280,
                height: 280,
                borderRadius: "50%",
                bgcolor: "#ffd9ec",
                opacity: 0.55,
                filter: "blur(64px)",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                right: 0,
                top: 30,
                width: 320,
                height: 320,
                borderRadius: "50%",
                bgcolor: "#e4dbff",
                opacity: 0.65,
                filter: "blur(64px)",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: 0,
                left: "34%",
                width: 340,
                height: 260,
                borderRadius: "50%",
                bgcolor: "#cfe0ff",
                opacity: 0.55,
                filter: "blur(64px)",
              }}
            />
          </Box>

          <Box sx={{ position: "relative", zIndex: 1 }}>
            <Typography
              component="h2"
              className="sc-font-display"
              sx={{
                mx: "auto",
                maxWidth: 720,
                fontSize: { xs: "2.1rem", sm: "3rem", md: "3.6rem" },
                fontWeight: 600,
                lineHeight: 1.07,
                letterSpacing: "-0.025em",
                color: "#111111",
              }}
            >
              Ready to unify how your business runs?
            </Typography>
            <Typography
              sx={{
                mx: "auto",
                mt: 2,
                maxWidth: 520,
                fontSize: { xs: 15.5, md: 17 },
                lineHeight: 1.65,
                color: "#55555e",
              }}
            >
              Bring your Enterprise Sales, Retail POS, and Marketing operations together on
              BizCore.
            </Typography>

            <Box
              sx={{
                mt: 4.5,
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: "center",
                justifyContent: "center",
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
                onClick={() => navigate(loggedIn ? "/request-demo" : "/login")}
              >
                {loggedIn ? "Request Demo" : "Sign in to Account"}
              </button>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Clean Colorful Light Footer */}
      <Box
        component="footer"
        sx={{
          width: "100%",
          maxWidth: "100%",
          bgcolor: "#ffffff",
          borderTop: "2px solid transparent",
          borderImage: "linear-gradient(90deg, #bfdbfe, #ddd6fe, #fbcfe8, #a7f3d0) 1",
          py: { xs: 7, md: 9 },
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1.4fr 1fr 1fr 1fr",
            },
            gap: 5,
            pb: 6,
            borderBottom: "1px solid #eaeaea",
          }}
        >
          <Box>
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1.2, mb: 2 }}>
              <BizCoreMark size={32} radius="9px" />
              <BizCoreWordmark fontSize={19} />
            </Box>

            <Typography sx={{ fontSize: 13.8, color: "#55555e", lineHeight: 1.65, maxWidth: 300 }}>
              Centralized business platform for Enterprise Sales, Retail Sales &amp; POS, and Marketing.
            </Typography>

            <Typography
              className="sc-font-mono"
              sx={{ mt: 3, fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#999999" }}
            >
              Enterprise · Retail · Marketing
            </Typography>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#111111", mb: 2 }}>
              Product
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
              {LANDING_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onScrollTo(item.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    textAlign: "left",
                    color: "#55555e",
                    fontSize: "13.5px",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {item.label}
                </button>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#111111", mb: 2 }}>
              Portals
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
              {WEB_PORTALS.map((portal) => (
                <Typography
                  key={portal.route}
                  component={RouterLink}
                  to={loggedIn ? portal.route : "/login"}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.7,
                    color: "#55555e",
                    textDecoration: "none",
                    fontSize: 13.5,
                    "&:hover": { color: "#111111" },
                  }}
                >
                  {!loggedIn && <LockOutlinedIcon sx={{ fontSize: 13, color: "#94a3b8" }} />}
                  {portal.name}
                </Typography>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#111111", mb: 2 }}>
              Workspace
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
              {[
                { label: "Sign in", to: "/login" },
                { label: "Create account", to: "/register" },
                { label: "Reset password", to: "/forgot-password" },
                { label: "Open workspace", to: workspaceRoute },
              ].map((link) => (
                <Typography
                  key={link.to}
                  component={RouterLink}
                  to={link.to}
                  sx={{
                    color: "#55555e",
                    textDecoration: "none",
                    fontSize: 13.5,
                    "&:hover": { color: "#111111" },
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            pt: 3.5,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography sx={{ fontSize: 12.5, color: "#999999" }}>
            © {new Date().getFullYear()} BizCore. All rights reserved.
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: "#999999" }}>
            Centralized business platform for sales, retail &amp; marketing
          </Typography>
        </Box>
      </Box>
    </>
  );
}
