import React, { useState, useEffect, useCallback } from "react";
import { Box, Fade } from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import LandingNavbar from "./LandingNavbar";
import LandingHero from "./LandingHero";
import LandingModulesSection from "./LandingModulesSection";
import LandingWorkflowSection from "./LandingWorkflowSection";
import LandingPortalsEcosystem from "./LandingPortalsEcosystem";
import LandingPlatformCore from "./LandingPlatformCore";
import LandingFaqAndCta from "./LandingFaqAndCta";
import { LANDING_NAV_ITEMS } from "./landingData";
import "./landing.css";

const NAVBAR_OFFSET = 68;

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "BizCore – Centralized Business Platform";

    const handleScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrolled(y > 20);
      setScrollProgress(docHeight > 0 ? (y / docHeight) * 100 : 0);

      if (y < 220) {
        setActiveSection("");
        return;
      }

      let current = LANDING_NAV_ITEMS[0].id;
      for (const item of LANDING_NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= NAVBAR_OFFSET + 140) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.title = prevTitle;
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleScrollTo = useCallback((sectionId) => {
    if (sectionId === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.getElementById(sectionId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, []);

  return (
    <Box className="sc-landing-root">
      <LandingNavbar
        scrolled={scrolled}
        scrollProgress={scrollProgress}
        activeSection={activeSection}
        onScrollTo={handleScrollTo}
      />

      <Box component="main" sx={{ width: "100%", maxWidth: "100%" }}>
        <LandingHero onScrollTo={handleScrollTo} />
        <LandingModulesSection />
        <LandingWorkflowSection />
        <LandingPortalsEcosystem />
        <LandingPlatformCore />
        <LandingFaqAndCta onScrollTo={handleScrollTo} />
      </Box>

      <Fade in={scrolled}>
        <button
          type="button"
          className="sc-back-to-top"
          aria-label="Scroll back to top"
          onClick={() => handleScrollTo("hero")}
        >
          <KeyboardArrowUpIcon fontSize="small" />
        </button>
      </Fade>
    </Box>
  );
}
