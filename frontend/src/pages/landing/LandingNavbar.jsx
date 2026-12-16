import React, { useState } from "react";
import { Box, Typography, IconButton, Drawer, Divider } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useNavigate } from "react-router-dom";
import AuthLanguageSwitcher from "../../auth/AuthLanguageSwitcher";
import { isTokenValid } from "../../auth/authUtils";
import { LANDING_NAV_ITEMS } from "./landingData";
import { BizCoreMark, BizCoreWordmark } from "../../components/BizCoreLogo";

export default function LandingNavbar({ scrolled, scrollProgress, activeSection, onScrollTo }) {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loggedIn = isTokenValid();
  const workspaceRoute = "/all-menus";

  const handleNavClick = (sectionId) => {
    setDrawerOpen(false);
    onScrollTo(sectionId);
  };

  return (
    <Box
      component="header"
      className={`sc-landing-nav ${scrolled ? "is-scrolled" : "is-top"}`}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: "100%",
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
          height: 68,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        {/* Minimalist Brand Mark */}
        <Box
          component="button"
          type="button"
          onClick={() => handleNavClick("hero")}
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1.2,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            p: 0,
            textAlign: "left",
          }}
        >
          <BizCoreMark size={34} radius="10px" />
          <BizCoreWordmark fontSize={19} />
        </Box>

        {/* Center Clean Navigation */}
        <Box
          component="nav"
          aria-label="Primary landing navigation"
          sx={{
            display: { xs: "none", lg: "flex" },
            alignItems: "center",
            gap: 0.4,
          }}
        >
          {LANDING_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`sc-nav-link ${activeSection === item.id ? "active" : ""}`}
            >
              {item.label}
            </button>
          ))}
        </Box>

        {/* Right Actions */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <AuthLanguageSwitcher />
          </Box>

          {loggedIn ? (
            <button
              type="button"
              className="sc-btn-brand"
              style={{ padding: "9px 18px", fontSize: "13.5px" }}
              onClick={() => navigate(workspaceRoute)}
            >
              Open Workspace
              <ArrowOutwardIcon sx={{ fontSize: 15 }} />
            </button>
          ) : (
            <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center", gap: 1 }}>
              <button
                type="button"
                className="sc-nav-link"
                style={{ fontWeight: 600 }}
                onClick={() => navigate("/login")}
              >
                Sign in
              </button>
              <button
                type="button"
                className="sc-btn-brand"
                style={{ padding: "9px 18px", fontSize: "13.5px" }}
                onClick={() => navigate("/register")}
              >
                Get Started
                <ArrowOutwardIcon sx={{ fontSize: 15 }} />
              </button>
            </Box>
          )}

          {/* Mobile Drawer Toggle */}
          <IconButton
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            sx={{
              display: { xs: "inline-flex", lg: "none" },
              color: "#111111",
              bgcolor: "#f7f8fa",
              border: "1px solid #eaeaea",
              borderRadius: "999px",
              "&:hover": { bgcolor: "#f1f2f5" },
            }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Scroll Progress Hairline */}
      <Box
        className="sc-scroll-progress"
        sx={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
      />

      {/* Light Mobile Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: 290,
            bgcolor: "#ffffff",
            color: "#111111",
            p: 2.5,
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <BizCoreWordmark fontSize={18} />
          <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Divider sx={{ borderColor: "#eaeaea", mb: 2 }} />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.6, mb: 2.5 }}>
          {LANDING_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`sc-nav-link ${activeSection === item.id ? "active" : ""}`}
              style={{ textAlign: "left", padding: "10px 14px", fontSize: "14.5px" }}
            >
              {item.label}
            </button>
          ))}
        </Box>

        <Box sx={{ mb: 2.5 }}>
          <AuthLanguageSwitcher />
        </Box>

        <Divider sx={{ borderColor: "#eaeaea", mb: 2.5 }} />

        {loggedIn ? (
          <button
            type="button"
            className="sc-btn-brand"
            style={{ width: "100%" }}
            onClick={() => {
              setDrawerOpen(false);
              navigate(workspaceRoute);
            }}
          >
            Open Workspace
            <ArrowOutwardIcon sx={{ fontSize: 15 }} />
          </button>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
            <button
              type="button"
              className="sc-btn-brand"
              style={{ width: "100%" }}
              onClick={() => {
                setDrawerOpen(false);
                navigate("/register");
              }}
            >
              Get Started
              <ArrowOutwardIcon sx={{ fontSize: 15 }} />
            </button>
            <button
              type="button"
              className="sc-btn-outline"
              style={{ width: "100%" }}
              onClick={() => {
                setDrawerOpen(false);
                navigate("/login");
              }}
            >
              Sign in
            </button>
          </Box>
        )}
      </Drawer>
    </Box>
  );
}
