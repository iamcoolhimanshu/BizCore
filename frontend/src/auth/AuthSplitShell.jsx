import React from "react";
import { Box, Button, Typography, Snackbar, Alert } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PublicIcon from "@mui/icons-material/Public";
import HubIcon from "@mui/icons-material/Hub";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AuthLanguageSwitcher from "./AuthLanguageSwitcher";
import { AUTH_SHARED_CSS, getPasswordChecks } from "./authTheme";
import { BizCoreMark, BizCoreWordmark } from "../components/BizCoreLogo";

const MotionDiv = motion.div;

function BrandLogo({ size = 38, fontSize = 21 }) {
  const navigate = useNavigate();
  return (
    <Box
      component="button"
      type="button"
      onClick={() => navigate("/")}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.2,
        background: "transparent",
        border: "none",
        p: 0,
        cursor: "pointer",
      }}
    >
      <BizCoreMark size={size} radius="11px" />
      <BizCoreWordmark fontSize={fontSize} showTagline />
    </Box>
  );
}

export function AuthLoadingDots({ label = "Loading" }) {
  return (
    <span className="sure-btn-dots" role="status" aria-label={label}>
      <span className="sure-btn-dot" />
      <span className="sure-btn-dot" />
      <span className="sure-btn-dot" />
    </span>
  );
}

export function PasswordStrengthMeter({ password, mt = 0 }) {
  if (!password) return null;
  const { items, passed, strength } = getPasswordChecks(password);

  return (
    <Box sx={{ mb: 1.8, mt }}>
      <Box sx={{ display: "flex", gap: 0.5, mb: 0.6 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Box
            key={i}
            sx={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              background: i < passed ? strength.color : "#e2e8f0",
              transition: "background 0.28s ease",
            }}
          />
        ))}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
        <Typography sx={{ fontSize: "0.73rem", color: strength.color, fontWeight: 700 }}>
          {strength.label}
        </Typography>
        <Box sx={{ display: "flex", gap: 1.2 }}>
          {items.map((c) => (
            <Typography
              key={c.label}
              sx={{
                fontSize: "0.69rem",
                color: c.ok ? "#059669" : "#94a3b8",
                fontWeight: 600,
              }}
            >
              {c.ok ? "✓" : "○"} {c.label}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

function KineticMosaic() {
  return (
    <Box
      sx={{
        position: "relative",
        zIndex: 2,
        mx: "auto",
        width: "100%",
        maxWidth: 500,
        py: 1.5,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Ambient Frosted Halo Rings */}
      <Box
        aria-hidden="true"
        className="sc-ring-breathe"
        sx={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 360,
          height: 360,
          borderRadius: "50%",
          border: "1.5px solid rgba(255, 255, 255, 0.72)",
          background: "radial-gradient(circle, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.04) 70%)",
          pointerEvents: "none",
        }}
      />
      <Box
        aria-hidden="true"
        className="sc-ring-spin"
        sx={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 280,
          height: 280,
          borderRadius: "50%",
          border: "1.5px dashed rgba(99, 102, 241, 0.25)",
          pointerEvents: "none",
        }}
      />

      {/* 4 Artistic Bento Glass Tiles */}
      <Box
        sx={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 3.2,
          px: 1,
        }}
      >
        {/* Tile 1: Enterprise Sales */}
        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="sc-float-top"
        >
          <Box
            sx={{
              borderRadius: "22px",
              bgcolor: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(18px)",
              border: "1.5px solid rgba(255, 255, 255, 0.95)",
              boxShadow: "0 20px 44px -18px rgba(5, 150, 105, 0.22)",
              p: 2.2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.4 }}>
              <Box sx={{ width: 34, height: 34, borderRadius: "10px", bgcolor: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <TrendingUpIcon sx={{ fontSize: 18, color: "#059669" }} />
              </Box>
              <Box sx={{ px: 1.2, py: 0.3, borderRadius: 999, bgcolor: "#ecfdf5", fontSize: 10.5, fontWeight: 700, color: "#059669" }}>
                B2B Pipeline
              </Box>
            </Box>

            <svg width="100%" height="64" viewBox="0 0 180 64" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="scAuthArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0891B2" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="scAuthStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="55%" stopColor="#0891B2" />
                  <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
              </defs>
              <path d="M6 52 C36 48, 52 28, 84 32 C112 36, 134 12, 174 10 L174 62 L6 62 Z" fill="url(#scAuthArea)" />
              <path d="M6 52 C36 48, 52 28, 84 32 C112 36, 134 12, 174 10" stroke="url(#scAuthStroke)" strokeWidth="3" strokeLinecap="round" />
              <circle r="4.5" fill="#4F46E5">
                <animateMotion dur="3.4s" repeatCount="indefinite" path="M6,52 C36,48 52,28 84,32 C112,36 134,12 174,10" />
              </circle>
            </svg>

            <Typography sx={{ mt: 0.6, fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}>
              Enterprise Sales
            </Typography>
          </Box>
        </MotionDiv>

        {/* Tile 2: Retail Sales & POS */}
        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14 }}
          className="sc-float-bottom"
        >
          <Box
            sx={{
              borderRadius: "22px",
              bgcolor: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(18px)",
              border: "1.5px solid rgba(255, 255, 255, 0.95)",
              boxShadow: "0 20px 44px -18px rgba(8, 145, 178, 0.22)",
              p: 2.2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.4 }}>
              <Box sx={{ width: 34, height: 34, borderRadius: "10px", bgcolor: "#ecfeff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <PublicIcon sx={{ fontSize: 18, color: "#0891b2" }} />
              </Box>
              <Box sx={{ px: 1.2, py: 0.3, borderRadius: 999, bgcolor: "#ecfeff", fontSize: 10.5, fontWeight: 700, color: "#0891b2" }}>
                POS &amp; 360
              </Box>
            </Box>

            <svg width="100%" height="64" viewBox="0 0 180 64" fill="none" aria-hidden="true">
              <path d="M16 48 Q90 4 164 40" stroke="#67E8F9" strokeWidth="2" strokeDasharray="4 4" className="sc-auth-dash" />
              <path d="M28 24 Q95 56 154 18" stroke="#A5B4FC" strokeWidth="2" strokeDasharray="4 4" className="sc-auth-dash" />
              <circle cx="16" cy="48" r="4.5" fill="#0891B2" />
              <circle cx="164" cy="40" r="4.5" fill="#4F46E5" />
              <circle cx="28" cy="24" r="3.5" fill="#10B981" />
              <circle cx="154" cy="18" r="3.5" fill="#059669" />
              <circle r="4" fill="#0891B2">
                <animateMotion dur="2.8s" repeatCount="indefinite" path="M16,48 Q90,4 164,40" />
              </circle>
            </svg>

            <Typography sx={{ mt: 0.6, fontSize: 13.5, fontWeight: 700, color: "#0f172a", textAlign: "right" }}>
              Retail Sales
            </Typography>
          </Box>
        </MotionDiv>

        {/* Tile 3: Marketing Ops */}
        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22 }}
          className="sc-float-bottom"
        >
          <Box
            sx={{
              borderRadius: "22px",
              bgcolor: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(18px)",
              border: "1.5px solid rgba(255, 255, 255, 0.95)",
              boxShadow: "0 20px 44px -18px rgba(79, 70, 229, 0.22)",
              p: 2.2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.4 }}>
              <Box sx={{ width: 34, height: 34, borderRadius: "10px", bgcolor: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <HubIcon sx={{ fontSize: 18, color: "#4f46e5" }} />
              </Box>
              <Box sx={{ px: 1.2, py: 0.3, borderRadius: 999, bgcolor: "#eef2ff", fontSize: 10.5, fontWeight: 700, color: "#4f46e5" }}>
                Campaigns
              </Box>
            </Box>

            <svg width="100%" height="58" viewBox="0 0 180 58" fill="none" aria-hidden="true">
              <rect x="12" y="28" width="18" height="24" rx="6" fill="#C7D2FE" />
              <rect x="42" y="18" width="18" height="34" rx="6" fill="#A5B4FC" />
              <rect x="72" y="10" width="18" height="42" rx="6" fill="#818CF8" />
              <rect x="102" y="20" width="18" height="32" rx="6" fill="#2DD4BF" fillOpacity="0.65" />
              <rect x="132" y="6" width="18" height="46" rx="6" fill="#4F46E5" />
              <circle cx="141" cy="6" r="4" fill="#059669" />
            </svg>

            <Typography sx={{ mt: 0.6, fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}>
              Marketing Ops
            </Typography>
          </Box>
        </MotionDiv>

        {/* Tile 4: RBAC & Workflows */}
        <MotionDiv
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3 }}
          className="sc-float-top"
        >
          <Box
            sx={{
              borderRadius: "22px",
              bgcolor: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(18px)",
              border: "1.5px solid rgba(255, 255, 255, 0.95)",
              boxShadow: "0 20px 44px -18px rgba(5, 150, 105, 0.22)",
              p: 2.2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.4 }}>
              <Box sx={{ width: 34, height: 34, borderRadius: "10px", bgcolor: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <VerifiedUserIcon sx={{ fontSize: 18, color: "#059669" }} />
              </Box>
              <Box sx={{ px: 1.2, py: 0.3, borderRadius: 999, bgcolor: "#ecfdf5", fontSize: 10.5, fontWeight: 700, color: "#059669" }}>
                Governed
              </Box>
            </Box>

            <svg width="100%" height="58" viewBox="0 0 180 58" fill="none" aria-hidden="true">
              <rect x="8" y="10" width="164" height="38" rx="12" fill="#ECFDF5" />
              <circle cx="34" cy="29" r="10" fill="#10B981" />
              <path d="M29.5 29 L32.8 32.3 L39 26" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="54" y="21" width="76" height="6" rx="3" fill="#A7F3D0" />
              <rect x="54" y="32" width="100" height="5" rx="2.5" fill="#D1FAE5" />
            </svg>

            <Typography sx={{ mt: 0.6, fontSize: 13.5, fontWeight: 700, color: "#0f172a", textAlign: "right" }}>
              RBAC &amp; Workflows
            </Typography>
          </Box>
        </MotionDiv>
      </Box>

      {/* Center Floating Medallion */}
      <Box
        sx={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 4,
          width: 52,
          height: 52,
          borderRadius: "16px",
          background: "linear-gradient(135deg, #059669 0%, #0891B2 55%, #4F46E5 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 14px 30px -8px rgba(5, 150, 105, 0.45), 0 0 0 5px rgba(255, 255, 255, 0.88)",
        }}
      >
        <AutoAwesomeIcon sx={{ fontSize: 23, color: "#ffffff" }} />
      </Box>
    </Box>
  );
}

export default function AuthSplitShell({
  headlineStart,
  headlineAccent,
  subtitle,
  pills = ["Enterprise Sales", "Retail & POS", "Marketing Ops"],
  showLanguageSwitcher = true,
  snackOpen,
  onSnackClose,
  snackSeverity = "info",
  snackMessage = "",
  snackDuration = 2500,
  children,
}) {
  const navigate = useNavigate();

  return (
    <Box className="sc-auth-root" sx={{ display: "flex", minHeight: "100vh", position: "relative" }}>
      <style>{AUTH_SHARED_CSS}</style>

      {/* LEFT COLUMN (50%) — Luminous Pastel Showcase */}
      <Box
        className="sc-auth-stage"
        sx={{
          display: { xs: "none", md: "flex" },
          width: "50%",
          minHeight: "100vh",
          position: "relative",
          flexDirection: "column",
          justifyContent: "space-between",
          px: { md: 4, lg: 6, xl: 8 },
          py: 4,
          borderRight: "1px solid #e2e8f0",
          overflow: "hidden",
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle, rgba(99, 102, 241, 0.08) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            pointerEvents: "none",
          }}
        />

        {/* Top Left Brand Bar */}
        <Box
          sx={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <BrandLogo />
          <Button
            size="small"
            startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
            onClick={() => navigate("/")}
            sx={{
              textTransform: "none",
              borderRadius: 999,
              fontSize: 12.5,
              fontWeight: 600,
              color: "#334155",
              bgcolor: "rgba(255, 255, 255, 0.78)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              px: 1.8,
              py: 0.7,
              "&:hover": { bgcolor: "#ffffff", color: "#059669" },
            }}
          >
            Back to Home
          </Button>
        </Box>

        {/* Centered Group: Mosaic + Editorial Copy */}
        <Box
          sx={{
            position: "relative",
            zIndex: 2,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 3.5,
            pb: 3,
          }}
        >
          <KineticMosaic />

          <Box sx={{ textAlign: "center", mx: "auto", maxWidth: 480 }}>
            <Typography
              sx={{
                fontSize: "1.75rem",
                fontWeight: 700,
                lineHeight: 1.18,
                letterSpacing: "-0.025em",
                color: "#0f172a",
                mb: 1,
              }}
            >
              {headlineStart}{" "}
              <Box
                component="span"
                sx={{
                  background: "linear-gradient(90deg, #059669 0%, #0891b2 50%, #4f46e5 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {headlineAccent}
              </Box>
            </Typography>
            <Typography sx={{ fontSize: 13.8, color: "#475569", lineHeight: 1.6, mb: 2 }}>
              {subtitle}
            </Typography>

            <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1 }}>
              {pills.map((pill) => (
                <Box
                  key={pill}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.7,
                    px: 1.5,
                    py: 0.55,
                    borderRadius: 999,
                    bgcolor: "rgba(255, 255, 255, 0.82)",
                    border: "1px solid rgba(255, 255, 255, 0.95)",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#1e293b",
                  }}
                >
                  <CheckCircleOutlineIcon sx={{ fontSize: 14, color: "#059669" }} />
                  {pill}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* RIGHT COLUMN (50%) — Crisp White Card Surface */}
      <Box
        sx={{
          width: { xs: "100%", md: "50%" },
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          bgcolor: { xs: "transparent", md: "#ffffff" },
          position: "relative",
          zIndex: 2,
          px: { xs: 2.5, sm: 4, md: 4, lg: 6, xl: 8 },
          py: { xs: 3, sm: 4 },
        }}
      >
        <Box
          className="sc-auth-stage"
          sx={{
            display: { xs: "block", md: "none" },
            position: "fixed",
            inset: 0,
            zIndex: -1,
          }}
        />

        {/* Top Bar on Right Side */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: { xs: "space-between", md: "flex-end" },
            gap: 1.5,
            minHeight: 36,
          }}
        >
          <Box sx={{ display: { xs: "inline-flex", md: "none" } }}>
            <BrandLogo size={34} fontSize={19} />
          </Box>

          <Box className="sc-auth-lang" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Button
              size="small"
              startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/")}
              sx={{
                display: { xs: "inline-flex", md: "none" },
                textTransform: "none",
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 600,
                color: "#475569",
                bgcolor: "rgba(255,255,255,0.85)",
                border: "1px solid #e2e8f0",
                px: 1.5,
                py: 0.6,
              }}
            >
              Home
            </Button>
            {showLanguageSwitcher && <AuthLanguageSwitcher />}
          </Box>
        </Box>

        {/* Centered 500px Gradient-Bordered Card */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: { xs: 3, md: 2.5 },
          }}
        >
          <MotionDiv
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: "100%", maxWidth: 500 }}
          >
            <Box
              sx={{
                p: "1.5px",
                borderRadius: "24px",
                background: "linear-gradient(135deg, #bfdbfe 0%, #ddd6fe 50%, #fbcfe8 100%)",
                boxShadow: "0 24px 60px -20px rgba(79, 70, 229, 0.2), 0 6px 20px -6px rgba(15, 23, 42, 0.06)",
              }}
            >
              <Box
                sx={{
                  bgcolor: "#ffffff",
                  borderRadius: "22.5px",
                  p: { xs: "28px 22px", sm: "38px 44px" },
                }}
              >
                {children}
              </Box>
            </Box>
          </MotionDiv>
        </Box>

        <Box sx={{ textAlign: "center" }}>
          <Typography sx={{ fontSize: 12, color: "#64748b" }}>
            © {new Date().getFullYear()} BizCore – Centralized Business Platform · Protected Access
          </Typography>
        </Box>
      </Box>

      <Snackbar
        open={Boolean(snackOpen)}
        autoHideDuration={snackDuration}
        onClose={onSnackClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity={snackSeverity} sx={{ borderRadius: "10px", fontWeight: 500 }}>
          {snackMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
