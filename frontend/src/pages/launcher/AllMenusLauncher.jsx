import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  Tooltip,
  Collapse,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import LayersIcon from "@mui/icons-material/Layers";
import AppsIcon from "@mui/icons-material/Apps";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import {
  SWITCH_MODULES,
  MODULE_MENUS,
  ORG_TYPE_TO_MODULE,
} from "../../config/navigationConfig";
import { getAuthItem, setAuthItem, isRisUser } from "../../auth/authUtils";
import { useMenuAccess } from "../../context/MenuAccessContext";
import API from "../../api/api";
import AskSureAiFloatingBubble from "../../components/AskSureAi";

// Module theme styling configurations
const MODULE_THEMES = {
  enterprise: {
    avatarBg: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
    accentColor: "#2563EB",
    btnColor: "#2563EB",
    btnBg: "#EFF6FF",
    btnBorder: "#BFDBFE",
    glowColor: "rgba(37, 99, 235, 0.12)",
    badgeBg: "#EFF6FF",
    badgeBorder: "#BFDBFE",
    badgeText: "#1D4ED8",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <path d="M10 95L55 60L95 75L145 25L170 35" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M145 25H170V50" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="25" y="70" width="16" height="25" rx="3" fill="#93C5FD" fillOpacity="0.4" />
        <rect x="65" y="50" width="16" height="45" rx="3" fill="#60A5FA" fillOpacity="0.5" />
        <rect x="105" y="35" width="16" height="60" rx="3" fill="#3B82F6" fillOpacity="0.6" />
        <rect x="145" y="20" width="16" height="75" rx="3" fill="#1D4ED8" fillOpacity="0.75" />
        <circle cx="145" cy="25" r="4.5" fill="#2563EB" />
        <circle cx="95" cy="75" r="4.5" fill="#2563EB" />
        <circle cx="55" cy="60" r="4.5" fill="#2563EB" />
      </svg>
    ),
  },
  retail: {
    avatarBg: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    accentColor: "#059669",
    btnColor: "#059669",
    btnBg: "#ECFDF5",
    btnBorder: "#A7F3D0",
    glowColor: "rgba(5, 150, 105, 0.12)",
    badgeBg: "#ECFDF5",
    badgeBorder: "#A7F3D0",
    badgeText: "#047857",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="20" y="38" width="55" height="52" rx="8" fill="#059669" fillOpacity="0.15" stroke="#059669" strokeWidth="2" />
        <rect x="28" y="46" width="39" height="24" rx="4" fill="#059669" fillOpacity="0.25" />
        <circle cx="47" cy="80" r="3.5" fill="#059669" />
        <path d="M95 32H135L145 90H85L95 32Z" fill="#10B981" fillOpacity="0.3" stroke="#10B981" strokeWidth="2" />
        <path d="M103 32V24C103 18.5 108 14 115 14C122 14 127 18.5 127 24V32" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M130 45H160L168 90H122L130 45Z" fill="#34D399" fillOpacity="0.4" stroke="#059669" strokeWidth="2" />
      </svg>
    ),
  },
  marketing: {
    avatarBg: "linear-gradient(135deg, #EC4899 0%, #BE185D 100%)",
    accentColor: "#EC4899",
    btnColor: "#EC4899",
    btnBg: "#FDF2F8",
    btnBorder: "#FBCFE8",
    glowColor: "rgba(236, 72, 153, 0.12)",
    badgeBg: "#FDF2F8",
    badgeBorder: "#FBCFE8",
    badgeText: "#BE185D",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <path d="M35 55L65 42V68L35 55Z" fill="#DB2777" />
        <path d="M65 42L115 25V85L65 68V42Z" fill="#F472B6" fillOpacity="0.35" stroke="#EC4899" strokeWidth="2.5" />
        <ellipse cx="115" cy="55" rx="8" ry="30" fill="#EC4899" />
        <rect x="52" y="68" width="16" height="28" rx="4" fill="#BE185D" />
        <rect x="135" y="20" width="30" height="22" rx="6" fill="#FBCFE8" stroke="#EC4899" strokeWidth="1.5" />
        <circle cx="150" cy="31" r="3" fill="#EC4899" />
        <rect x="140" y="55" width="26" height="20" rx="6" fill="#FDF2F8" stroke="#DB2777" strokeWidth="1.5" />
        <path d="M148 65H158" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  inventory: {
    avatarBg: "linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)",
    accentColor: "#7C3AED",
    btnColor: "#7C3AED",
    btnBg: "#FAF5FF",
    btnBorder: "#DDD6FE",
    glowColor: "rgba(124, 58, 237, 0.12)",
    badgeBg: "#FAF5FF",
    badgeBorder: "#DDD6FE",
    badgeText: "#7C3AED",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="25" y="45" width="55" height="45" rx="4" fill="#7C3AED" fillOpacity="0.15" stroke="#7C3AED" strokeWidth="2" />
        <path d="M25 45L52 30L80 45" stroke="#7C3AED" strokeWidth="2" fill="#C4B5FD" fillOpacity="0.3" />
        <rect x="35" y="55" width="16" height="16" rx="2" fill="#F59E0B" fillOpacity="0.8" />
        <rect x="55" y="55" width="16" height="16" rx="2" fill="#F59E0B" fillOpacity="0.8" />
        <rect x="45" y="38" width="16" height="16" rx="2" fill="#D97706" />
        {/* Forklift outline */}
        <rect x="105" y="55" width="38" height="30" rx="5" fill="#8B5CF6" fillOpacity="0.3" stroke="#7C3AED" strokeWidth="2" />
        <circle cx="115" cy="88" r="6" fill="#1E293B" />
        <circle cx="135" cy="88" r="6" fill="#1E293B" />
        <path d="M143 55V85H155" stroke="#6D28D9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="145" y="60" width="14" height="14" rx="2" fill="#F59E0B" />
      </svg>
    ),
  },
  tms: {
    avatarBg: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
    accentColor: "#2563EB",
    btnColor: "#2563EB",
    btnBg: "#EFF6FF",
    btnBorder: "#BFDBFE",
    glowColor: "rgba(37, 99, 235, 0.12)",
    badgeBg: "#EFF6FF",
    badgeBorder: "#BFDBFE",
    badgeText: "#1D4ED8",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Truck Body */}
        <rect x="20" y="35" width="75" height="45" rx="5" fill="#3B82F6" fillOpacity="0.25" stroke="#2563EB" strokeWidth="2" />
        {/* Truck Cabin */}
        <path d="M95 48H125L138 65V80H95V48Z" fill="#2563EB" fillOpacity="0.4" stroke="#2563EB" strokeWidth="2" />
        <rect x="102" y="52" width="18" height="12" rx="2" fill="#DBEAFE" />
        {/* Wheels */}
        <circle cx="45" cy="82" r="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <circle cx="45" cy="82" r="4" fill="#94A3B8" />
        <circle cx="75" cy="82" r="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <circle cx="75" cy="82" r="4" fill="#94A3B8" />
        <circle cx="120" cy="82" r="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <circle cx="120" cy="82" r="4" fill="#94A3B8" />
        {/* GPS Wave Signal */}
        <path d="M110 32C118 32 125 38 125 45" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M105 24C120 24 132 34 132 45" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeDasharray="3,3" />
        <circle cx="102" cy="40" r="3" fill="#10B981" />
      </svg>
    ),
  },
  finance: {
    avatarBg: "linear-gradient(135deg, #0284C7 0%, #0369A1 100%)",
    accentColor: "#0284C7",
    btnColor: "#0284C7",
    btnBg: "#F0F9FF",
    btnBorder: "#BAE6FD",
    glowColor: "rgba(2, 132, 199, 0.12)",
    badgeBg: "#F0F9FF",
    badgeBorder: "#BAE6FD",
    badgeText: "#0369A1",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <ellipse cx="145" cy="80" rx="24" ry="10" fill="#0284C7" fillOpacity="0.2" stroke="#0284C7" strokeWidth="1.5" />
        <ellipse cx="145" cy="72" rx="24" ry="10" fill="#0284C7" fillOpacity="0.4" stroke="#0284C7" strokeWidth="1.5" />
        <ellipse cx="145" cy="64" rx="24" ry="10" fill="#38BDF8" fillOpacity="0.7" stroke="#0284C7" strokeWidth="1.5" />
        <ellipse cx="145" cy="56" rx="24" ry="10" fill="#0284C7" stroke="#0369A1" strokeWidth="1.5" />
        <circle cx="145" cy="56" r="16" fill="#0284C7" />
        <text x="145" y="62" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="bold" fontFamily="sans-serif">₹</text>
        <path d="M25 80L65 55L95 65L135 30" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M120 30H135V45" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  sfa: {
    avatarBg: "linear-gradient(135deg, #D97706 0%, #B45309 100%)",
    accentColor: "#D97706",
    btnColor: "#D97706",
    btnBg: "#FFFBEB",
    btnBorder: "#FDE68A",
    glowColor: "rgba(217, 119, 6, 0.12)",
    badgeBg: "#FFFBEB",
    badgeBorder: "#FDE68A",
    badgeText: "#B45309",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="25" y="30" width="70" height="60" rx="8" fill="#D97706" fillOpacity="0.12" stroke="#D97706" strokeWidth="2" />
        <path d="M35 50L55 65L75 45L85 58" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="55" cy="65" r="3.5" fill="#D97706" />
        <circle cx="75" cy="45" r="3.5" fill="#F59E0B" />
        <path d="M125 35C115 35 107 43 107 53C107 67 125 85 125 85C125 85 143 67 143 53C143 43 135 35 125 35Z" fill="#F59E0B" fillOpacity="0.3" stroke="#D97706" strokeWidth="2" />
        <circle cx="125" cy="53" r="5" fill="#D97706" />
      </svg>
    ),
  },
  prospect: {
    avatarBg: "linear-gradient(135deg, #7E22CE 0%, #6B21A8 100%)",
    accentColor: "#7E22CE",
    btnColor: "#7E22CE",
    btnBg: "#FAF5FF",
    btnBorder: "#E9D5FF",
    glowColor: "rgba(126, 34, 206, 0.12)",
    badgeBg: "#FAF5FF",
    badgeBorder: "#E9D5FF",
    badgeText: "#7E22CE",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <path d="M35 25H145L110 58H70L35 25Z" fill="#A855F7" fillOpacity="0.35" stroke="#7E22CE" strokeWidth="2" />
        <path d="M70 62H110L98 85H82L70 62Z" fill="#9333EA" fillOpacity="0.55" stroke="#7E22CE" strokeWidth="2" />
        <rect x="83" y="88" width="14" height="12" rx="2" fill="#7E22CE" />
        <circle cx="90" cy="103" r="3" fill="#6B21A8" />
        <path d="M140 60L160 50M160 50V65M160 50H148" stroke="#7E22CE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  service: {
    avatarBg: "linear-gradient(135deg, #0F766E 0%, #115E59 100%)",
    accentColor: "#0F766E",
    btnColor: "#0F766E",
    btnBg: "#F0FDFA",
    btnBorder: "#99F6E4",
    glowColor: "rgba(15, 118, 110, 0.12)",
    badgeBg: "#F0FDFA",
    badgeBorder: "#99F6E4",
    badgeText: "#0F766E",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="30" y="35" width="60" height="52" rx="10" fill="#0F766E" fillOpacity="0.15" stroke="#0F766E" strokeWidth="2" />
        <circle cx="60" cy="54" r="12" fill="#14B8A6" fillOpacity="0.4" stroke="#0F766E" strokeWidth="2" />
        <path d="M48 78C48 71.5 53.5 66 60 66C66.5 66 72 71.5 72 78" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
        <path d="M118 40L145 67M125 33L115 43L123 51L133 41" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="135" y="65" width="22" height="22" rx="5" fill="#2DD4BF" fillOpacity="0.4" stroke="#0F766E" strokeWidth="2" />
        <path d="M141 76L145 80L152 72" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  hospital: {
    avatarBg: "linear-gradient(135deg, #047857 0%, #064E3B 100%)",
    accentColor: "#047857",
    btnColor: "#047857",
    btnBg: "#ECFDF5",
    btnBorder: "#6EE7B7",
    glowColor: "rgba(4, 120, 87, 0.12)",
    badgeBg: "#ECFDF5",
    badgeBorder: "#6EE7B7",
    badgeText: "#047857",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="25" y="30" width="65" height="60" rx="8" fill="#047857" fillOpacity="0.12" stroke="#047857" strokeWidth="2" />
        <rect x="52" y="42" width="12" height="36" rx="2" fill="#10B981" />
        <rect x="40" y="54" width="36" height="12" rx="2" fill="#10B981" />
        <path d="M100 65L115 65L122 45L130 85L138 55L144 65L160 65" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  hrms: {
    avatarBg: "linear-gradient(135deg, #BE185D 0%, #9D174D 100%)",
    accentColor: "#BE185D",
    btnColor: "#BE185D",
    btnBg: "#FDF2F8",
    btnBorder: "#FBCFE8",
    glowColor: "rgba(190, 24, 93, 0.12)",
    badgeBg: "#FDF2F8",
    badgeBorder: "#FBCFE8",
    badgeText: "#BE185D",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="25" y="32" width="60" height="58" rx="8" fill="#BE185D" fillOpacity="0.12" stroke="#BE185D" strokeWidth="2" />
        <circle cx="55" cy="50" r="10" fill="#F43F5E" fillOpacity="0.5" stroke="#BE185D" strokeWidth="2" />
        <path d="M40 76C40 68 47 64 55 64C63 64 70 68 70 76" stroke="#BE185D" strokeWidth="2" strokeLinecap="round" />
        <rect x="100" y="42" width="55" height="48" rx="6" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2" />
        <circle cx="127" cy="58" r="7" fill="#BE185D" />
        <rect x="110" y="72" width="35" height="6" rx="3" fill="#E11D48" />
      </svg>
    ),
  },
  warranty: {
    avatarBg: "linear-gradient(135deg, #EA580C 0%, #C2410C 100%)",
    accentColor: "#EA580C",
    btnColor: "#EA580C",
    btnBg: "#FFF7ED",
    btnBorder: "#FFEDD5",
    glowColor: "rgba(234, 88, 12, 0.12)",
    badgeBg: "#FFF7ED",
    badgeBorder: "#FFEDD5",
    badgeText: "#C2410C",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <path d="M60 25C75 32 90 28 90 28V60C90 78 60 92 60 92C60 92 30 78 30 60V28C30 28 45 32 60 25Z" fill="#FDBA74" fillOpacity="0.35" stroke="#EA580C" strokeWidth="2.5" />
        <path d="M48 56L56 64L73 47" stroke="#C2410C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="110" y="45" width="45" height="40" rx="4" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
        <circle cx="132" cy="62" r="8" fill="#F97316" fillOpacity="0.3" stroke="#EA580C" strokeWidth="1.5" />
        <path d="M120 75H145" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  cpq: {
    avatarBg: "linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)",
    accentColor: "#4F46E5",
    btnColor: "#4F46E5",
    btnBg: "#EEF2FF",
    btnBorder: "#C7D2FE",
    glowColor: "rgba(79, 70, 229, 0.12)",
    badgeBg: "#EEF2FF",
    badgeBorder: "#C7D2FE",
    badgeText: "#3730A3",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Pricing Calculator */}
        <rect x="25" y="28" width="56" height="70" rx="8" fill="#4F46E5" fillOpacity="0.12" stroke="#4F46E5" strokeWidth="2" />
        <rect x="33" y="36" width="40" height="15" rx="3" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="1.5" />
        <rect x="34" y="57" width="10" height="8" rx="2" fill="#818CF8" />
        <rect x="48" y="57" width="10" height="8" rx="2" fill="#818CF8" />
        <rect x="62" y="57" width="10" height="8" rx="2" fill="#818CF8" />
        <rect x="34" y="69" width="10" height="8" rx="2" fill="#818CF8" />
        <rect x="48" y="69" width="10" height="8" rx="2" fill="#818CF8" />
        <rect x="62" y="69" width="10" height="8" rx="2" fill="#4F46E5" />
        <rect x="34" y="81" width="24" height="8" rx="2" fill="#818CF8" />
        <rect x="62" y="81" width="10" height="8" rx="2" fill="#4338CA" />
        {/* Quote Discount Tag */}
        <path d="M102 38L132 24L162 54L132 84L102 54Z" fill="#818CF8" fillOpacity="0.25" stroke="#4F46E5" strokeWidth="2" />
        <circle cx="118" cy="45" r="4" fill="#4F46E5" />
        <text x="133" y="61" textAnchor="middle" fill="#3730A3" fontSize="18" fontWeight="bold" fontFamily="sans-serif">%</text>
        <path d="M128 72L135 79L148 66" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  grc: {
    avatarBg: "linear-gradient(135deg, #0F766E 0%, #115E59 100%)",
    accentColor: "#0F766E",
    btnColor: "#0F766E",
    btnBg: "#F0FDFA",
    btnBorder: "#99F6E4",
    glowColor: "rgba(15, 118, 110, 0.12)",
    badgeBg: "#F0FDFA",
    badgeBorder: "#99F6E4",
    badgeText: "#115E59",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Governance Shield */}
        <path d="M55 24C72 30 88 26 88 26V58C88 77 55 94 55 94C55 94 22 77 22 58V26C22 26 38 30 55 24Z" fill="#0F766E" fillOpacity="0.18" stroke="#0F766E" strokeWidth="2.5" />
        <path d="M40 56L50 66L70 46" stroke="#0D9488" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {/* Audit Compliance Checklist */}
        <rect x="104" y="32" width="56" height="64" rx="6" fill="#F0FDFA" stroke="#0F766E" strokeWidth="2" />
        <rect x="112" y="42" width="8" height="8" rx="2" fill="#14B8A6" />
        <path d="M125 46H150" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
        <rect x="112" y="58" width="8" height="8" rx="2" fill="#14B8A6" />
        <path d="M125 62H150" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
        <rect x="112" y="74" width="8" height="8" rx="2" fill="#14B8A6" />
        <path d="M125 78H142" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  clm: {
    avatarBg: "linear-gradient(135deg, #1E3A8A 0%, #1E40AF 100%)",
    accentColor: "#1E3A8A",
    btnColor: "#1E3A8A",
    btnBg: "#EFF6FF",
    btnBorder: "#BFDBFE",
    glowColor: "rgba(30, 58, 138, 0.12)",
    badgeBg: "#EFF6FF",
    badgeBorder: "#BFDBFE",
    badgeText: "#1E3A8A",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Contract Document */}
        <rect x="30" y="24" width="62" height="74" rx="6" fill="#1E40AF" fillOpacity="0.14" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="40" y="34" width="28" height="6" rx="2" fill="#1E40AF" fillOpacity="0.4" />
        <path d="M40 48H82" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 58H82" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 68H68" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
        <circle cx="76" cy="80" r="10" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
        <path d="M72 80L75 83L80 77" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Signature Quill Pen */}
        <path d="M130 25L152 47L128 71L108 73L110 53L130 25Z" fill="#BFDBFE" stroke="#1E3A8A" strokeWidth="2" />
        <path d="M108 73L102 85L114 79" stroke="#1E3A8A" strokeWidth="2" fill="#1E40AF" />
        <path d="M105 90Q118 84 130 90Q145 96 160 88" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  "project-manufacturing": {
    avatarBg: "linear-gradient(135deg, #EA580C 0%, #C2410C 100%)",
    accentColor: "#EA580C",
    btnColor: "#EA580C",
    btnBg: "#FFF7ED",
    btnBorder: "#FED7AA",
    glowColor: "rgba(234, 88, 12, 0.12)",
    badgeBg: "#FFF7ED",
    badgeBorder: "#FED7AA",
    badgeText: "#C2410C",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Precision Cogs */}
        <circle cx="58" cy="62" r="24" stroke="#EA580C" strokeWidth="2" strokeDasharray="9 5" fill="#EA580C" fillOpacity="0.12" />
        <circle cx="58" cy="62" r="12" fill="#F97316" fillOpacity="0.4" stroke="#C2410C" strokeWidth="2" />
        <circle cx="58" cy="62" r="4" fill="#C2410C" />
        <circle cx="94" cy="40" r="14" stroke="#EA580C" strokeWidth="2" strokeDasharray="6 3" fill="#FED7AA" fillOpacity="0.3" />
        <circle cx="94" cy="40" r="6" fill="#EA580C" />
        {/* Overhead Gantry / Crane */}
        <path d="M115 88V30H158" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M142 30V54" stroke="#C2410C" strokeWidth="2" />
        <rect x="136" y="54" width="12" height="10" rx="2" fill="#EA580C" />
        <path d="M142 64V72C142 76 138 78 135 76" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  plm: {
    avatarBg: "linear-gradient(135deg, #9333EA 0%, #7E22CE 100%)",
    accentColor: "#9333EA",
    btnColor: "#9333EA",
    btnBg: "#FAF5FF",
    btnBorder: "#E9D5FF",
    glowColor: "rgba(147, 51, 234, 0.12)",
    badgeBg: "#FAF5FF",
    badgeBorder: "#E9D5FF",
    badgeText: "#7E22CE",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* 3D CAD Isometric Cube */}
        <polygon points="56,26 84,40 56,54 28,40" fill="#C084FC" fillOpacity="0.35" stroke="#9333EA" strokeWidth="2" />
        <polygon points="28,40 56,54 56,86 28,72" fill="#9333EA" fillOpacity="0.2" stroke="#9333EA" strokeWidth="2" />
        <polygon points="56,54 84,40 84,72 56,86" fill="#A855F7" fillOpacity="0.4" stroke="#9333EA" strokeWidth="2" />
        {/* Digital Thread Version Pipeline */}
        <path d="M90 56C105 56 112 40 126 40H148" stroke="#7E22CE" strokeWidth="2" strokeLinecap="round" />
        <path d="M110 56C120 56 124 74 136 74H152" stroke="#7E22CE" strokeWidth="2" strokeLinecap="round" />
        <circle cx="126" cy="40" r="4.5" fill="#9333EA" stroke="#FAF5FF" strokeWidth="1.5" />
        <circle cx="148" cy="40" r="7" fill="#E9D5FF" stroke="#9333EA" strokeWidth="2" />
        <circle cx="136" cy="74" r="4.5" fill="#9333EA" stroke="#FAF5FF" strokeWidth="1.5" />
        <circle cx="152" cy="74" r="7" fill="#E9D5FF" stroke="#9333EA" strokeWidth="2" />
      </svg>
    ),
  },
  eam: {
    avatarBg: "linear-gradient(135deg, #0284C7 0%, #0369A1 100%)",
    accentColor: "#0284C7",
    btnColor: "#0284C7",
    btnBg: "#F0F9FF",
    btnBorder: "#BAE6FD",
    glowColor: "rgba(2, 132, 199, 0.12)",
    badgeBg: "#F0F9FF",
    badgeBorder: "#BAE6FD",
    badgeText: "#0369A1",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Machinery Casing & Gauge */}
        <rect x="25" y="40" width="66" height="50" rx="8" fill="#0284C7" fillOpacity="0.14" stroke="#0284C7" strokeWidth="2" />
        <line x1="33" y1="78" x2="50" y2="78" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        <line x1="33" y1="83" x2="50" y2="83" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        <circle cx="58" cy="58" r="16" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
        <path d="M48 64A12 12 0 1 1 68 64" stroke="#38BDF8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <line x1="58" y1="58" x2="65" y2="52" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
        <circle cx="58" cy="58" r="3" fill="#0369A1" />
        {/* Maintenance Spanner Wrench */}
        <path d="M110 84L142 52" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
        <path d="M136 46L144 38A10 10 0 0 1 158 52L150 60" stroke="#0284C7" strokeWidth="3" fill="#BAE6FD" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  dms: {
    avatarBg: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    accentColor: "#059669",
    btnColor: "#059669",
    btnBg: "#ECFDF5",
    btnBorder: "#A7F3D0",
    glowColor: "rgba(5, 150, 105, 0.12)",
    badgeBg: "#ECFDF5",
    badgeBorder: "#A7F3D0",
    badgeText: "#047857",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Dealership Car Silhouette */}
        <path d="M22 75H112L108 64L94 50H50L36 64H22V75Z" fill="#10B981" fillOpacity="0.25" stroke="#059669" strokeWidth="2" />
        <polygon points="52,53 91,53 102,63 41,63" fill="#A7F3D0" fillOpacity="0.6" stroke="#059669" strokeWidth="1.5" />
        <circle cx="44" cy="76" r="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <circle cx="44" cy="76" r="4" fill="#94A3B8" />
        <circle cx="90" cy="76" r="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <circle cx="90" cy="76" r="4" fill="#94A3B8" />
        {/* Remote Key Fob */}
        <rect x="126" y="38" width="26" height="38" rx="6" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
        <path d="M139 38V24H145V30H142V34" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="139" cy="50" r="5" fill="#10B981" fillOpacity="0.4" stroke="#059669" strokeWidth="1" />
        <path d="M115 32C122 28 130 26 138 26" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 3" />
      </svg>
    ),
  },
  warehouse: {
    avatarBg: "linear-gradient(135deg, #D97706 0%, #B45309 100%)",
    accentColor: "#D97706",
    btnColor: "#D97706",
    btnBg: "#FFFBEB",
    btnBorder: "#FDE68A",
    glowColor: "rgba(217, 119, 6, 0.12)",
    badgeBg: "#FFFBEB",
    badgeBorder: "#FDE68A",
    badgeText: "#B45309",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Warehouse Racking Frame */}
        <line x1="28" y1="26" x2="28" y2="88" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="82" y1="26" x2="82" y2="88" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="136" y1="26" x2="136" y2="88" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="24" y1="46" x2="140" y2="46" stroke="#D97706" strokeWidth="2.5" />
        <line x1="24" y1="68" x2="140" y2="68" stroke="#D97706" strokeWidth="2.5" />
        <line x1="24" y1="88" x2="140" y2="88" stroke="#B45309" strokeWidth="3" />
        {/* Storage Cartons */}
        <rect x="34" y="50" width="18" height="16" rx="2" fill="#F59E0B" fillOpacity="0.5" stroke="#D97706" strokeWidth="1.5" />
        <rect x="56" y="48" width="20" height="18" rx="2" fill="#F59E0B" fillOpacity="0.75" stroke="#D97706" strokeWidth="1.5" />
        <rect x="90" y="52" width="18" height="14" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
        <rect x="112" y="48" width="18" height="18" rx="2" fill="#F59E0B" fillOpacity="0.6" stroke="#D97706" strokeWidth="1.5" />
        <rect x="42" y="28" width="26" height="16" rx="2" fill="#F59E0B" fillOpacity="0.6" stroke="#D97706" strokeWidth="1.5" />
        <rect x="96" y="26" width="26" height="18" rx="2" fill="#F59E0B" fillOpacity="0.4" stroke="#D97706" strokeWidth="1.5" />
        <line x1="28" y1="46" x2="82" y2="68" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="82" y1="46" x2="136" y2="68" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>
    ),
  },
  "general-ledger": {
    avatarBg: "linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)",
    accentColor: "#4F46E5",
    btnColor: "#4F46E5",
    btnBg: "#EEF2FF",
    btnBorder: "#C7D2FE",
    glowColor: "rgba(79, 70, 229, 0.12)",
    badgeBg: "#EEF2FF",
    badgeBorder: "#C7D2FE",
    badgeText: "#4338CA",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Scale of Balance */}
        <line x1="60" y1="32" x2="60" y2="86" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
        <path d="M42 86H78" stroke="#4338CA" strokeWidth="3" strokeLinecap="round" />
        <line x1="30" y1="42" x2="90" y2="42" stroke="#4F46E5" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="42" r="3.5" fill="#4F46E5" />
        {/* Left Pan */}
        <line x1="30" y1="42" x2="20" y2="60" stroke="#818CF8" strokeWidth="1.5" />
        <line x1="30" y1="42" x2="40" y2="60" stroke="#818CF8" strokeWidth="1.5" />
        <path d="M18 60Q30 68 42 60Z" fill="#818CF8" fillOpacity="0.4" stroke="#4F46E5" strokeWidth="1.5" />
        {/* Right Pan */}
        <line x1="90" y1="42" x2="80" y2="60" stroke="#818CF8" strokeWidth="1.5" />
        <line x1="90" y1="42" x2="100" y2="60" stroke="#818CF8" strokeWidth="1.5" />
        <path d="M78 60Q90 68 102 60Z" fill="#818CF8" fillOpacity="0.4" stroke="#4F46E5" strokeWidth="1.5" />
        {/* T-Account Ledger */}
        <rect x="114" y="30" width="52" height="60" rx="5" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
        <line x1="114" y1="45" x2="166" y2="45" stroke="#4F46E5" strokeWidth="1.5" />
        <line x1="140" y1="45" x2="140" y2="90" stroke="#C7D2FE" strokeWidth="1.5" />
        <line x1="120" y1="55" x2="134" y2="55" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="146" y1="65" x2="160" y2="65" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="120" y1="75" x2="134" y2="75" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  payables: {
    avatarBg: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
    accentColor: "#2563EB",
    btnColor: "#2563EB",
    btnBg: "#EFF6FF",
    btnBorder: "#BFDBFE",
    glowColor: "rgba(37, 99, 235, 0.12)",
    badgeBg: "#EFF6FF",
    badgeBorder: "#BFDBFE",
    badgeText: "#1D4ED8",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Vendor Bill Document */}
        <rect x="26" y="26" width="65" height="74" rx="6" fill="#2563EB" fillOpacity="0.12" stroke="#2563EB" strokeWidth="2" />
        <polygon points="73,26 91,44 73,44" fill="#BFDBFE" stroke="#2563EB" strokeWidth="1.5" />
        <line x1="36" y1="40" x2="64" y2="40" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        <line x1="36" y1="52" x2="80" y2="52" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="36" y1="62" x2="80" y2="62" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="36" y1="72" x2="68" y2="72" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="36" y="80" width="34" height="12" rx="3" fill="#2563EB" />
        <text x="53" y="89" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold" fontFamily="sans-serif">PAID</text>
        {/* Outbound Payment Indicator */}
        <circle cx="132" cy="56" r="22" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
        <path d="M124 64L140 48" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
        <path d="M128 48H140V60" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="132" y="72" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="bold" fontFamily="sans-serif">₹ OUT</text>
      </svg>
    ),
  },
  receivable: {
    avatarBg: "linear-gradient(135deg, #0284C7 0%, #0369A1 100%)",
    accentColor: "#0284C7",
    btnColor: "#0284C7",
    btnBg: "#F0F9FF",
    btnBorder: "#BAE6FD",
    glowColor: "rgba(2, 132, 199, 0.12)",
    badgeBg: "#F0F9FF",
    badgeBorder: "#BAE6FD",
    badgeText: "#0369A1",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Cash Stack */}
        <ellipse cx="58" cy="82" rx="26" ry="9" fill="#0284C7" fillOpacity="0.25" stroke="#0284C7" strokeWidth="1.5" />
        <ellipse cx="58" cy="74" rx="26" ry="9" fill="#38BDF8" fillOpacity="0.4" stroke="#0284C7" strokeWidth="1.5" />
        <ellipse cx="58" cy="66" rx="26" ry="9" fill="#0284C7" fillOpacity="0.75" stroke="#0369A1" strokeWidth="1.5" />
        <ellipse cx="58" cy="58" rx="26" ry="9" fill="#0284C7" stroke="#0369A1" strokeWidth="1.5" />
        <circle cx="58" cy="58" r="14" fill="#0284C7" />
        <text x="58" y="63" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="sans-serif">₹</text>
        {/* Receipt & Inflow */}
        <path d="M96 72L120 48L144 48" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M136 42L144 48L136 54" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="116" y="52" width="48" height="42" rx="5" fill="#F0F9FF" stroke="#0284C7" strokeWidth="1.5" />
        <circle cx="140" cy="73" r="10" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
        <path d="M136 73L139 76L145 70" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  "fixed-assets": {
    avatarBg: "linear-gradient(135deg, #0F766E 0%, #115E59 100%)",
    accentColor: "#0F766E",
    btnColor: "#0F766E",
    btnBg: "#F0FDFA",
    btnBorder: "#99F6E4",
    glowColor: "rgba(15, 118, 110, 0.12)",
    badgeBg: "#F0FDFA",
    badgeBorder: "#99F6E4",
    badgeText: "#115E59",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        {/* Facility Asset Building */}
        <rect x="26" y="32" width="60" height="62" rx="4" fill="#0F766E" fillOpacity="0.14" stroke="#0F766E" strokeWidth="2" />
        <line x1="56" y1="32" x2="56" y2="20" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
        <circle cx="56" cy="18" r="3" fill="#14B8A6" />
        <rect x="34" y="40" width="10" height="8" rx="1.5" fill="#14B8A6" fillOpacity="0.5" />
        <rect x="51" y="40" width="10" height="8" rx="1.5" fill="#14B8A6" fillOpacity="0.5" />
        <rect x="68" y="40" width="10" height="8" rx="1.5" fill="#14B8A6" fillOpacity="0.5" />
        <rect x="34" y="54" width="10" height="8" rx="1.5" fill="#14B8A6" fillOpacity="0.5" />
        <rect x="51" y="54" width="10" height="8" rx="1.5" fill="#14B8A6" fillOpacity="0.5" />
        <rect x="68" y="54" width="10" height="8" rx="1.5" fill="#14B8A6" fillOpacity="0.5" />
        <rect x="49" y="74" width="14" height="20" rx="2" fill="#0F766E" />
        {/* Asset Barcode Tag */}
        <rect x="104" y="40" width="58" height="46" rx="6" fill="#F0FDFA" stroke="#0F766E" strokeWidth="2" />
        <line x1="114" y1="50" x2="114" y2="70" stroke="#0F766E" strokeWidth="2" />
        <line x1="118" y1="50" x2="118" y2="70" stroke="#0F766E" strokeWidth="1" />
        <line x1="122" y1="50" x2="122" y2="70" stroke="#0F766E" strokeWidth="3" />
        <line x1="128" y1="50" x2="128" y2="70" stroke="#0F766E" strokeWidth="1.5" />
        <line x1="133" y1="50" x2="133" y2="70" stroke="#0F766E" strokeWidth="2.5" />
        <line x1="138" y1="50" x2="138" y2="70" stroke="#0F766E" strokeWidth="1" />
        <line x1="143" y1="50" x2="143" y2="70" stroke="#0F766E" strokeWidth="3" />
        <line x1="149" y1="50" x2="149" y2="70" stroke="#0F766E" strokeWidth="1.5" />
        <circle cx="104" cy="40" r="3" fill="#14B8A6" />
        <text x="133" y="80" textAnchor="middle" fill="#0F766E" fontSize="7" fontWeight="bold" fontFamily="monospace">ASSET-ID</text>
      </svg>
    ),
  },
  "delivery-boy": {
    avatarBg: "linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)",
    accentColor: "#4F46E5",
    btnColor: "#4F46E5",
    btnBg: "#EEF2FF",
    btnBorder: "#C7D2FE",
    glowColor: "rgba(79, 70, 229, 0.12)",
    badgeBg: "#EEF2FF",
    badgeBorder: "#C7D2FE",
    badgeText: "#3730A3",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <circle cx="50" cy="75" r="16" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="3" />
        <circle cx="130" cy="75" r="16" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="3" />
        <circle cx="50" cy="75" r="6" fill="#4F46E5" />
        <circle cx="130" cy="75" r="6" fill="#4F46E5" />
        <path d="M50 75L72 50H108L130 75" stroke="#4F46E5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M72 50L82 32H102" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="74" y="38" width="28" height="20" rx="4" fill="#6366F1" fillOpacity="0.3" stroke="#4F46E5" strokeWidth="1.5" />
        <path d="M110 32C118 32 125 38 125 45" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="118" cy="38" r="2.5" fill="#10B981" />
      </svg>
    ),
  },
  webshop: {
    avatarBg: "linear-gradient(135deg, #D97706 0%, #B45309 100%)",
    accentColor: "#D97706",
    btnColor: "#D97706",
    btnBg: "#FFFBEB",
    btnBorder: "#FDE68A",
    glowColor: "rgba(217, 119, 6, 0.12)",
    badgeBg: "#FFFBEB",
    badgeBorder: "#FDE68A",
    badgeText: "#B45309",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="25" y="42" width="60" height="48" rx="6" fill="#F59E0B" fillOpacity="0.2" stroke="#D97706" strokeWidth="2" />
        <path d="M22 42L35 22H75L88 42" stroke="#D97706" strokeWidth="2" fill="#FDE68A" fillOpacity="0.5" />
        <rect x="42" y="58" width="26" height="32" rx="3" fill="#D97706" fillOpacity="0.8" />
        <circle cx="130" cy="55" r="22" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <path d="M120 55H140M130 45V65" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  "buyer-management": {
    avatarBg: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
    accentColor: "#2563EB",
    btnColor: "#2563EB",
    btnBg: "#EFF6FF",
    btnBorder: "#BFDBFE",
    glowColor: "rgba(37, 99, 235, 0.12)",
    badgeBg: "#EFF6FF",
    badgeBorder: "#BFDBFE",
    badgeText: "#1D4ED8",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="25" y="32" width="65" height="58" rx="8" fill="#2563EB" fillOpacity="0.15" stroke="#2563EB" strokeWidth="2" />
        <path d="M42 32V24C42 19 46 16 57 16C68 16 72 19 72 24V32" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        <circle cx="57.5" cy="54" r="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
        <rect x="110" y="40" width="50" height="50" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
        <path d="M120 55L130 65L150 45" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  "seller-management": {
    avatarBg: "linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)",
    accentColor: "#7C3AED",
    btnColor: "#7C3AED",
    btnBg: "#FAF5FF",
    btnBorder: "#E9D5FF",
    glowColor: "rgba(124, 58, 237, 0.12)",
    badgeBg: "#FAF5FF",
    badgeBorder: "#E9D5FF",
    badgeText: "#6D28D9",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="24" y="38" width="65" height="52" rx="8" fill="#7C3AED" fillOpacity="0.15" stroke="#7C3AED" strokeWidth="2" />
        <circle cx="56" cy="56" r="12" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="2" />
        <path d="M42 80C42 72 48 68 56 68C64 68 70 72 70 80" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
        <rect x="105" y="32" width="55" height="58" rx="6" fill="#FAF5FF" stroke="#7C3AED" strokeWidth="2" />
        <path d="M115 48H145" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
        <path d="M115 60H145" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
        <circle cx="140" cy="74" r="7" fill="#10B981" />
        <path d="M137 74L139 76L143 72" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  "seller-workflow": {
    avatarBg: "linear-gradient(135deg, #4F46E5 0%, #312E81 100%)",
    accentColor: "#4F46E5",
    btnColor: "#4F46E5",
    btnBg: "#EEF2FF",
    btnBorder: "#C7D2FE",
    glowColor: "rgba(79, 70, 229, 0.15)",
    badgeBg: "#EEF2FF",
    badgeBorder: "#C7D2FE",
    badgeText: "#4338CA",
    illustration: (
      <svg width="180" height="110" viewBox="0 0 180 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.85 }}>
        <rect x="25" y="30" width="70" height="58" rx="8" fill="#4F46E5" fillOpacity="0.15" stroke="#4F46E5" strokeWidth="2" />
        <path d="M38 48L48 58L68 38" stroke="#4F46E5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="38" y1="70" x2="82" y2="70" stroke="#818CF8" strokeWidth="2" strokeLinecap="round" />
        <circle cx="135" cy="55" r="22" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
        <path d="M125 55H145M135 45V65" stroke="#4338CA" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
};

// Calculate dynamic greeting based on current local time & active logged-in user
const getDynamicGreetingParts = () => {
  const rawName =
    getAuthItem("fullname") ||
    getAuthItem("shortName") ||
    localStorage.getItem("fullname") ||
    localStorage.getItem("shortName") ||
    localStorage.getItem("username") ||
    (getAuthItem("email") ? getAuthItem("email").split("@")[0] : "") ||
    (localStorage.getItem("email") ? localStorage.getItem("email").split("@")[0] : "") ||
    "User";

  const firstName = rawName.trim().split(" ")[0] || "User";
  const formattedName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

  const hours = new Date().getHours();
  let timeGreeting = "Good Evening";
  if (hours >= 5 && hours < 12) {
    timeGreeting = "Good Morning";
  } else if (hours >= 12 && hours < 17) {
    timeGreeting = "Good Afternoon";
  } else {
    timeGreeting = "Good Evening";
  }

  return { timeGreeting, formattedName };
};

// Storage helper functions for Favorites and Recently Used with Multi-Tenant user isolation
const getUserScopedKey = (baseKey) => {
  try {
    const email = (getAuthItem("email") || localStorage.getItem("email") || "").trim().toLowerCase();
    const userId = getAuthItem("userId") || localStorage.getItem("userId") || "";
    const accountId = getAuthItem("accountId") || localStorage.getItem("accountId") || "";
    const cleanEmail = email.replace(/[^a-zA-Z0-9]/g, "_");
    const id = cleanEmail || (userId ? `uid_${userId}` : "") || (accountId ? `acc_${accountId}` : "global");
    return `${baseKey}_${id}`;
  } catch {
    return baseKey;
  }
};

const loadFavorites = () => {
  try {
    const key = getUserScopedKey("bizcore_favorites");
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const loadRecentMenus = () => {
  try {
    const key = getUserScopedKey("bizcore_recent_menus");
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

function QuickShortcutTile({ item, iconComp, fallbackColor, fallbackBg, isFav, removeMode, onOpen, onToggleFav }) {
  const color = item.color || fallbackColor;
  const bg = item.bg || fallbackBg;
  const ShortcutIcon = iconComp;

  return (
    <Box
      onClick={onOpen}
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 1.2,
        px: 1.3,
        py: 1,
        borderRadius: "13px",
        background: "#ffffff",
        border: `1px solid ${color}28`,
        cursor: "pointer",
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          transform: "translateY(-2px)",
          borderColor: color,
          bgcolor: `${bg}55`,
          boxShadow: `0 10px 22px -10px ${color}45`,
        },
      }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: "10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${color} 0%, ${color}DD 100%)`,
          color: "#FFFFFF",
          boxShadow: `0 4px 10px -2px ${color}40`,
          flexShrink: 0,
        }}
      >
        <ShortcutIcon sx={{ fontSize: 18 }} />
      </Box>

      <Typography
        sx={{
          flex: 1,
          minWidth: 0,
          fontSize: "12.5px",
          fontWeight: 600,
          color: "#0f172a",
          lineHeight: 1.25,
          overflow: "hidden",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
        }}
      >
        {item.name}
      </Typography>

      <Tooltip title={removeMode ? "Remove from Favorites" : isFav ? "Favorited" : "Add to Favorites"}>
        <IconButton
          size="small"
          onClick={onToggleFav}
          sx={{
            p: 0.4,
            color: isFav || removeMode ? "#F59E0B" : "#CBD5E1",
            flexShrink: 0,
            "&:hover": { color: "#F59E0B", background: "#FEF3C7" },
          }}
        >
          {isFav || removeMode ? <StarIcon sx={{ fontSize: 16 }} /> : <StarBorderIcon sx={{ fontSize: 16 }} />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}

export default function AllMenusLauncher() {
  const navigate = useNavigate();
  const location = useLocation();
  const [globalSearch, setGlobalSearch] = useState("");
  
  // Dynamic greeting state
  const [greetingParts, setGreetingParts] = useState(getDynamicGreetingParts);

  useEffect(() => {
    const updateGreeting = () => setGreetingParts(getDynamicGreetingParts());
    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  // Multi-tenant Favorites & Recently Used state synced to active user session
  const activeUserIdentifier = (getAuthItem("email") || localStorage.getItem("email") || getAuthItem("userId") || "").trim().toLowerCase();
  const [trackedUserIdentifier, setTrackedUserIdentifier] = useState(activeUserIdentifier);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [recentMenus, setRecentMenus] = useState(loadRecentMenus);

  if (trackedUserIdentifier !== activeUserIdentifier) {
    setTrackedUserIdentifier(activeUserIdentifier);
    setFavorites(loadFavorites());
    setRecentMenus(loadRecentMenus());
  }

  // Accordion state: by default ALL module sections are open / expanded
  const [collapsedModuleIds, setCollapsedModuleIds] = useState(() => new Set());
  const [selectedModuleId, setSelectedModuleId] = useState("all");

  // Synchronize global search from navbar
  useEffect(() => {
    const handleNavSearch = (e) => {
      if (e.detail && typeof e.detail.query === "string") {
        setGlobalSearch(e.detail.query);
      }
    };
    window.addEventListener("navbarSearchQuery", handleNavSearch);
    return () => window.removeEventListener("navbarSearchQuery", handleNavSearch);
  }, []);

  // Filter modules based on orgType permissions
  const getEnabledModules = useCallback(() => {
    try {
      const isRis = isRisUser();
      let raw =
        getAuthItem("orgType") ||
        localStorage.getItem("orgType") ||
        localStorage.getItem("org_type") ||
        "";
      if (isRis && (!raw || raw === "B2B")) {
        raw = "HRMS";
        setAuthItem("orgType", "HRMS");
      }
      if (!raw.trim()) return isRis ? SWITCH_MODULES.filter(m => m.id === "hrms") : [];
      const keys = raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((k) => ORG_TYPE_TO_MODULE[k] || ORG_TYPE_TO_MODULE[k.toLowerCase()] || ORG_TYPE_TO_MODULE[k.toUpperCase()])
        .filter(Boolean);
      if (keys.length === 0) return isRis ? SWITCH_MODULES.filter(m => m.id === "hrms") : [];
      const uniqueKeys = new Set(keys);
      if (isRis) {
        uniqueKeys.add("hrms");
      }
      return SWITCH_MODULES.filter((m) => uniqueKeys.has(m.id));
    } catch {
      return [];
    }
  }, []);

  const [enabledModulesList, setEnabledModulesList] = useState(getEnabledModules);

  useEffect(() => {
    const handler = () => setEnabledModulesList(getEnabledModules());
    window.addEventListener("orgTypeChanged", handler);
    window.addEventListener("orgSetupChanged", handler);
    return () => {
      window.removeEventListener("orgTypeChanged", handler);
      window.removeEventListener("orgSetupChanged", handler);
    };
  }, [getEnabledModules]);

  // Sync active organization's org_type on mount for Super Admin & active account
  useEffect(() => {
    let mounted = true;
    const syncActiveOrgType = async () => {
      try {
        if (isRisUser()) {
          const currentStored = localStorage.getItem("orgType") || "";
          if (currentStored !== "HRMS") {
            setAuthItem("orgType", "HRMS");
            setEnabledModulesList(getEnabledModules());
          }
          return;
        }
        const isSA = localStorage.getItem("isSuperAdmin") === "true";
        const currentAccountId = localStorage.getItem("accountId") || "";
        const res = await API.get("/api/organizations");
        const list = res.data || [];
        if (list.length > 0 && mounted) {
          const matched = list.find((o) => String(o.account_id) === String(currentAccountId)) || (isSA ? list[0] : null);
          if (matched) {
            const targetOrgType = matched.org_type || "";
            const currentStored = localStorage.getItem("orgType") || "";
            if (currentStored !== targetOrgType) {
              setAuthItem("orgType", targetOrgType);
              setEnabledModulesList(getEnabledModules());
            }
          }
        }
      } catch {
        // silent fallback to localStorage
      }
    };
    syncActiveOrgType();
    return () => { mounted = false; };
  }, [getEnabledModules]);

  // Compute filtered modules & menus based on search
  const { canViewMenu } = useMenuAccess();
  const filteredModules = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const sourceModules = enabledModulesList;
    const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";

    if (!q) {
      return sourceModules
        .map((mod) => ({
          ...mod,
          menuList: (MODULE_MENUS[mod.id]?.menus || []).filter(
            (m) => (!m.superAdminOnly || isSuperAdmin) && canViewMenu(m.route, m.name)
          ),
        }))
        .filter((mod) => mod.menuList.length > 0);
    }

    return sourceModules
      .map((mod) => {
        const allMenus = (MODULE_MENUS[mod.id]?.menus || []).filter(
          (m) => (!m.superAdminOnly || isSuperAdmin) && canViewMenu(m.route, m.name)
        );
        const modMatches =
          mod.label.toLowerCase().includes(q) ||
          (mod.description || "").toLowerCase().includes(q);

        const matchingMenus = allMenus.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            (m.route || "").toLowerCase().includes(q)
        );

        // If specific menus match query, show those matching menus; if only module name matched, show all its menus
        const menusToDisplay = matchingMenus.length > 0 ? matchingMenus : (modMatches ? allMenus : []);

        return {
          ...mod,
          menuList: menusToDisplay,
        };
      })
      .filter((mod) => mod.menuList.length > 0);
  }, [globalSearch, enabledModulesList, canViewMenu]);

  // Total functional menus count for live KPI
  const totalMenuCount = useMemo(() => {
    return filteredModules.reduce((acc, m) => acc + (m.menuList?.length || 0), 0);
  }, [filteredModules]);

  const displayedModules = useMemo(() => {
    if (globalSearch.trim() !== "" || selectedModuleId === "all") {
      return filteredModules;
    }
    const matched = filteredModules.filter((m) => m.id === selectedModuleId);
    return matched.length > 0 ? matched : filteredModules;
  }, [filteredModules, selectedModuleId, globalSearch]);

  const areAllCollapsed = useMemo(() => {
    if (displayedModules.length === 0) return false;
    return displayedModules.every((m) => collapsedModuleIds.has(m.id));
  }, [displayedModules, collapsedModuleIds]);

  const handleToggleAllModules = () => {
    if (areAllCollapsed) {
      setCollapsedModuleIds(new Set());
    } else {
      setCollapsedModuleIds(new Set(displayedModules.map((m) => m.id)));
    }
  };

  // Auto-scroll to target module when returning to /all-menus
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const targetMod = urlParams.get("module") || sessionStorage.getItem("lastActiveLauncherModule");
    if (!targetMod) return;

    const expandTimer = setTimeout(() => {
      setCollapsedModuleIds((prev) => {
        if (prev.has(targetMod)) {
          const next = new Set(prev);
          next.delete(targetMod);
          return next;
        }
        return prev;
      });
    }, 0);

    const timer = setTimeout(() => {
      const el = document.getElementById(`module-section-${targetMod}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.style.transition = "transform 0.3s ease, box-shadow 0.3s ease";
        el.style.transform = "scale(1.01)";
        setTimeout(() => {
          if (el) el.style.transform = "none";
        }, 1000);
      }
    }, 120);

    return () => {
      clearTimeout(expandTimer);
      clearTimeout(timer);
    };
  }, [location.search]);

  // Accordion toggle: Clicking header toggles only that module (all open by default)
  const toggleAccordion = (modId) => {
    setCollapsedModuleIds((prev) => {
      const next = new Set(prev);
      if (next.has(modId)) {
        next.delete(modId);
      } else {
        next.add(modId);
      }
      return next;
    });
  };

  // Filter Favorites and Recently Used strictly by the current user's menu permissions (multi-tenant protection)
  const userFavorites = useMemo(() => {
    return (favorites || []).filter((fav) => fav && canViewMenu(fav.route, fav.name));
  }, [favorites, canViewMenu]);

  const userRecentMenus = useMemo(() => {
    return (recentMenus || []).filter((recent) => recent && canViewMenu(recent.route, recent.name));
  }, [recentMenus, canViewMenu]);

  // Check if a menu item is favorited
  const isMenuFavorited = useCallback(
    (menuRoute, menuName) => {
      return userFavorites.some(
        (f) => (menuRoute && f.route === menuRoute) || (menuName && f.name === menuName)
      );
    },
    [userFavorites]
  );

  // Toggle favorite for any menu
  const toggleFavorite = useCallback(
    (menu, modId, e) => {
      if (e) e.stopPropagation();
      setFavorites((prev) => {
        const exists = prev.some(
          (f) => (menu.route && f.route === menu.route) || (menu.name && f.name === menu.name)
        );
        let next;
        if (exists) {
          next = prev.filter(
            (f) => (menu.route ? f.route !== menu.route : f.name !== menu.name)
          );
        } else {
          const item = {
            id: menu.id || menu.name,
            name: menu.name,
            route: menu.route,
            modId: modId,
            color: menu.color,
            bg: menu.bg,
          };
          next = [item, ...prev];
        }
        try {
          localStorage.setItem(getUserScopedKey("bizcore_favorites"), JSON.stringify(next));
        } catch (err) {
          console.error("Failed to save favorites", err);
        }
        return next;
      });
    },
    []
  );

  // Handle menu navigation and automatically track in Recently Used
  const handleMenuClick = useCallback(
    (route, modId, menuObj) => {
      if (modId) {
        sessionStorage.setItem("lastActiveLauncherModule", modId);
      }
      if (menuObj) {
        setRecentMenus((prev) => {
          const filtered = prev.filter(
            (m) =>
              (menuObj.route ? m.route !== menuObj.route : true) &&
              (menuObj.name ? m.name !== menuObj.name : true)
          );
          const item = {
            id: menuObj.id || menuObj.name,
            name: menuObj.name,
            route: menuObj.route || route,
            modId: modId,
            color: menuObj.color,
            bg: menuObj.bg,
            timestamp: Date.now(),
          };
          const next = [item, ...filtered].slice(0, 8);
          try {
            localStorage.setItem(getUserScopedKey("bizcore_recent_menus"), JSON.stringify(next));
          } catch (err) {
            console.error("Failed to save recent menus", err);
          }
          return next;
        });
      }
      if (route) {
        navigate(route);
      }
    },
    [navigate]
  );

  // Clear Recently Used list
  const handleClearRecent = (e) => {
    if (e) e.stopPropagation();
    setRecentMenus([]);
    try {
      localStorage.removeItem(getUserScopedKey("bizcore_recent_menus"));
    } catch {
      // ignore storage cleanup errors
    }
  };

  // Resolve menu icon from MODULE_MENUS
  const findMenuIcon = useCallback((item) => {
    if (item.modId && MODULE_MENUS[item.modId]?.menus) {
      const found = MODULE_MENUS[item.modId].menus.find(
        (m) => (item.route && m.route === item.route) || m.name === item.name
      );
      if (found && found.icon) return found.icon;
    }
    for (const modId of Object.keys(MODULE_MENUS)) {
      const found = MODULE_MENUS[modId]?.menus?.find(
        (m) => (item.route && m.route === item.route) || m.name === item.name
      );
      if (found && found.icon) return found.icon;
    }
    return AppsIcon;
  }, []);

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 64px)",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        background: "#F8FAFC",
        position: "relative",
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2.5, md: 3 },
      }}
    >
      <style>{`
        @keyframes sureWaveHand {
          0%, 100% { transform: rotate(0deg); }
          15% { transform: rotate(16deg); }
          30% { transform: rotate(-10deg); }
          45% { transform: rotate(14deg); }
          60% { transform: rotate(-6deg); }
          75% { transform: rotate(8deg); }
        }
        .sure-wave-hand {
          display: inline-block;
          transform-origin: 70% 70%;
          animation: sureWaveHand 2.4s ease-in-out infinite;
        }
        .sure-launcher-search {
          width: 100%;
          padding: 10px 38px 10px 40px;
          border-radius: 999px;
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(12px);
          font-size: 13.5px;
          font-family: inherit;
          color: #0f172a;
          outline: none;
          box-shadow: 0 8px 24px -10px rgba(37, 99, 235, 0.16);
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }
        .sure-launcher-search:focus {
          background: #ffffff;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
        }
        .sure-launcher-search::placeholder {
          color: #64748b;
        }
      `}</style>

      <Box sx={{ width: "100%", maxWidth: "100%", position: "relative", zIndex: 1 }}>
        {/* ── 1. LUMINOUS PASTEL COMMAND HERO + LIVE KPI STRIP ─────────── */}
        <Box
          sx={{
            borderRadius: "24px",
            p: { xs: 2.5, sm: 3, md: 3.5 },
            mb: 2.5,
            border: "1.5px solid #e2e8f0",
            position: "relative",
            overflow: "hidden",
            background:
              "radial-gradient(58% 72% at 10% 14%, rgba(254, 205, 211, 0.65) 0%, transparent 64%)," +
              "radial-gradient(54% 68% at 90% 16%, rgba(191, 219, 254, 0.72) 0%, transparent 64%)," +
              "radial-gradient(52% 60% at 52% 62%, rgba(233, 213, 255, 0.55) 0%, transparent 70%)," +
              "linear-gradient(155deg, #fff5f7 0%, #f5f3ff 52%, #eff6ff 100%)",
            boxShadow: "0 16px 40px -22px rgba(79, 70, 229, 0.18)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", xl: "row" },
              alignItems: { xs: "stretch", xl: "center" },
              justifyContent: "space-between",
              gap: 3,
            }}
          >
            {/* Left: Greeting + Inline Quick Search */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "24px", sm: "28px", md: "32px" },
                  letterSpacing: "-0.03em",
                  lineHeight: 1.2,
                  color: "#0f172a",
                  mb: 0.6,
                }}
              >
                {greetingParts.timeGreeting},{" "}
                <Box
                  component="span"
                  sx={{
                    background: "linear-gradient(90deg, #059669 0%, #0891b2 50%, #4f46e5 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {greetingParts.formattedName}
                </Box>{" "}
                <span className="sure-wave-hand">👋</span>
              </Typography>

              <Typography sx={{ fontSize: "14.5px", color: "#475569", fontWeight: 500, mb: 2.2 }}>
                Jump straight into any BizCore suite — Enterprise Sales, Retail Sales, Marketing, or bookmarked tools.
              </Typography>

              {/* Inline Search + Expand/Collapse Controls */}
              <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.2 }}>
                <Box sx={{ position: "relative", width: { xs: "100%", sm: 340 } }}>
                  <SearchIcon
                    sx={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#64748b",
                      fontSize: 19,
                    }}
                  />
                  <input
                    type="text"
                    className="sure-launcher-search"
                    placeholder="Filter modules or menus..."
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    aria-label="Filter modules or menus"
                  />
                  {globalSearch && (
                    <IconButton
                      size="small"
                      aria-label="Clear filter"
                      onClick={() => setGlobalSearch("")}
                      sx={{
                        position: "absolute",
                        right: 6,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#64748b",
                      }}
                    >
                      <CloseIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Box>

                {displayedModules.length > 0 && (
                  <Button
                    size="small"
                    startIcon={areAllCollapsed ? <UnfoldMoreIcon /> : <UnfoldLessIcon />}
                    onClick={handleToggleAllModules}
                    sx={{
                      textTransform: "none",
                      borderRadius: 999,
                      px: 2,
                      py: 0.85,
                      fontSize: "12.5px",
                      fontWeight: 700,
                      color: "#1e293b",
                      bgcolor: "rgba(255, 255, 255, 0.85)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255, 255, 255, 0.95)",
                      "&:hover": { bgcolor: "#ffffff", color: "#2563eb" },
                    }}
                  >
                    {areAllCollapsed ? "Expand All" : "Collapse All"}
                  </Button>
                )}
              </Box>
            </Box>

            {/* Right: 4 Clean Glass Live KPI Tiles */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
                gap: 1.4,
                flexShrink: 0,
              }}
            >
              {[
                {
                  icon: AppsIcon,
                  value: filteredModules.length,
                  label: "Active Suites",
                  sub: "Enabled for org",
                  color: "#7C3AED",
                  bg: "#FAF5FF",
                },
                {
                  icon: LayersIcon,
                  value: totalMenuCount,
                  label: "Active Menus",
                  sub: "Role permitted",
                  color: "#059669",
                  bg: "#ECFDF5",
                },
                {
                  icon: StarIcon,
                  value: userFavorites.length,
                  label: "Favorites",
                  sub: "Starred shortcuts",
                  color: "#D97706",
                  bg: "#FFFBEB",
                },
                {
                  icon: AccessTimeIcon,
                  value: userRecentMenus.length,
                  label: "Recently Used",
                  sub: "Quick history",
                  color: "#0284C7",
                  bg: "#F0F9FF",
                },
              ].map((kpi) => {
                const KpiIcon = kpi.icon;
                return (
                  <Box
                    key={kpi.label}
                    sx={{
                      p: 1.6,
                      borderRadius: "16px",
                      bgcolor: "rgba(255, 255, 255, 0.88)",
                      backdropFilter: "blur(12px)",
                      border: "1px solid rgba(255, 255, 255, 0.95)",
                      boxShadow: "0 10px 24px -14px rgba(15, 23, 42, 0.14)",
                      display: "flex",
                      alignItems: "center",
                      gap: 1.3,
                      minWidth: { sm: 152 },
                    }}
                  >
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: "11px",
                        bgcolor: kpi.bg,
                        color: kpi.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <KpiIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: "18px", fontWeight: 800, color: kpi.color, lineHeight: 1.1 }}>
                        {kpi.value}
                      </Typography>
                      <Typography sx={{ fontSize: "11.5px", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap" }}>
                        {kpi.label}
                      </Typography>
                      <Typography sx={{ fontSize: "10.5px", color: "#64748b", whiteSpace: "nowrap" }}>
                        {kpi.sub}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>

        {/* ── 2. QUICK CAPSULE SUITE JUMP BAR ─────────────────────────── */}
        {filteredModules.length > 1 && globalSearch.trim() === "" && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              overflowX: "auto",
              pb: 1.2,
              mb: 2,
              "&::-webkit-scrollbar": { height: 5 },
              "&::-webkit-scrollbar-thumb": { bgcolor: "#cbd5e1", borderRadius: 999 },
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedModuleId("all")}
              style={{
                border: selectedModuleId === "all" ? "none" : "1px solid #e2e8f0",
                borderRadius: "999px",
                padding: "7px 16px",
                fontSize: "12.5px",
                fontWeight: 700,
                fontFamily: "inherit",
                cursor: "pointer",
                whiteSpace: "nowrap",
                background:
                  selectedModuleId === "all"
                    ? "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)"
                    : "#ffffff",
                color: selectedModuleId === "all" ? "#ffffff" : "#475569",
                boxShadow:
                  selectedModuleId === "all"
                    ? "0 6px 16px -6px rgba(37, 99, 235, 0.45)"
                    : "0 1px 4px rgba(15,23,42,0.03)",
                transition: "all 0.18s ease",
              }}
            >
              All Suites ({filteredModules.length})
            </button>

            {filteredModules.map((mod) => {
              const t = MODULE_THEMES[mod.id] || MODULE_THEMES.enterprise;
              const isSelected = selectedModuleId === mod.id;
              return (
                <button
                  key={`pill-${mod.id}`}
                  type="button"
                  onClick={() => {
                    setSelectedModuleId(mod.id);
                    setCollapsedModuleIds((prev) => {
                      const next = new Set(prev);
                      next.delete(mod.id);
                      return next;
                    });
                  }}
                  style={{
                    border: `1px solid ${isSelected ? t.accentColor : "#e2e8f0"}`,
                    borderRadius: "999px",
                    padding: "7px 14px",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    background: isSelected ? t.accentColor : "#ffffff",
                    color: isSelected ? "#ffffff" : "#475569",
                    boxShadow: isSelected ? `0 6px 16px -6px ${t.accentColor}66` : "none",
                    transition: "all 0.18s ease",
                  }}
                >
                  {mod.label}
                </button>
              );
            })}
          </Box>
        )}

        {/* ── 3. FAVORITES & RECENTLY USED HORIZONTAL DOCK ────────────── */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
            gap: 2.2,
            mb: 3,
          }}
        >
          {/* Starred Favorites */}
          <Paper
            elevation={0}
            sx={{
              background: "#FFFFFF",
              borderRadius: "20px",
              p: { xs: 2, sm: 2.4 },
              border: "1px solid #FDE68A",
              boxShadow: "0 6px 20px -12px rgba(245, 158, 11, 0.18)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.6 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "8px",
                    bgcolor: "#FEF3C7",
                    color: "#D97706",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StarIcon sx={{ fontSize: 17 }} />
                </Box>
                <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: "#0f172a" }}>
                  Favorites
                </Typography>
                <Box
                  sx={{
                    px: 1,
                    py: 0.15,
                    borderRadius: 999,
                    bgcolor: "#FEF3C7",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#B45309",
                  }}
                >
                  {userFavorites.length}
                </Box>
              </Box>
            </Box>

            {userFavorites.length === 0 ? (
              <Box
                sx={{
                  py: 2.2,
                  px: 2,
                  borderRadius: "14px",
                  border: "1px dashed #FDE68A",
                  bgcolor: "#FFFDF7",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <StarBorderIcon sx={{ fontSize: 22, color: "#D97706" }} />
                <Box>
                  <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>
                    No favorite menus yet
                  </Typography>
                  <Typography sx={{ fontSize: "11.5px", color: "#64748b" }}>
                    Click the star icon on any menu tile below to pin it here.
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(auto-fill, minmax(175px, 1fr))" },
                  gap: 1.1,
                }}
              >
                {userFavorites.map((fav) => (
                  <QuickShortcutTile
                    key={`fav-${fav.route || fav.name}`}
                    item={fav}
                    iconComp={findMenuIcon(fav)}
                    fallbackColor="#F59E0B"
                    fallbackBg="#FFFBEB"
                    isFav={true}
                    removeMode={true}
                    onOpen={() => handleMenuClick(fav.route, fav.modId, fav)}
                    onToggleFav={(e) => toggleFavorite(fav, fav.modId, e)}
                  />
                ))}
              </Box>
            )}
          </Paper>

          {/* Recently Used */}
          <Paper
            elevation={0}
            sx={{
              background: "#FFFFFF",
              borderRadius: "20px",
              p: { xs: 2, sm: 2.4 },
              border: "1px solid #BAE6FD",
              boxShadow: "0 6px 20px -12px rgba(2, 132, 199, 0.16)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.6 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "8px",
                    bgcolor: "#E0F2FE",
                    color: "#0284C7",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AccessTimeIcon sx={{ fontSize: 17 }} />
                </Box>
                <Typography sx={{ fontSize: "14.5px", fontWeight: 700, color: "#0f172a" }}>
                  Recently Used
                </Typography>
                <Box
                  sx={{
                    px: 1,
                    py: 0.15,
                    borderRadius: 999,
                    bgcolor: "#E0F2FE",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#0369A1",
                  }}
                >
                  {userRecentMenus.length}
                </Box>
              </Box>

              {userRecentMenus.length > 0 && (
                <Button
                  size="small"
                  onClick={handleClearRecent}
                  sx={{
                    fontSize: "11.5px",
                    fontWeight: 700,
                    color: "#64748B",
                    textTransform: "none",
                    py: 0.2,
                    px: 1.2,
                    borderRadius: 999,
                    "&:hover": { background: "#FEE2E2", color: "#DC2626" },
                  }}
                >
                  Clear
                </Button>
              )}
            </Box>

            {userRecentMenus.length === 0 ? (
              <Box
                sx={{
                  py: 2.2,
                  px: 2,
                  borderRadius: "14px",
                  border: "1px dashed #BAE6FD",
                  bgcolor: "#F8FCFF",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <AccessTimeIcon sx={{ fontSize: 22, color: "#0284C7" }} />
                <Box>
                  <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>
                    No recently used menus
                  </Typography>
                  <Typography sx={{ fontSize: "11.5px", color: "#64748b" }}>
                    Menus you visit will automatically appear here for fast switching.
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(auto-fill, minmax(175px, 1fr))" },
                  gap: 1.1,
                }}
              >
                {userRecentMenus.map((recent) => (
                  <QuickShortcutTile
                    key={`recent-${recent.route || recent.name}`}
                    item={recent}
                    iconComp={findMenuIcon(recent)}
                    fallbackColor="#0284C7"
                    fallbackBg="#F0F9FF"
                    isFav={isMenuFavorited(recent.route, recent.name)}
                    removeMode={false}
                    onOpen={() => handleMenuClick(recent.route, recent.modId, recent)}
                    onToggleFav={(e) => toggleFavorite(recent, recent.modId, e)}
                  />
                ))}
              </Box>
            )}
          </Paper>
        </Box>

        {/* ── 4. MODERN WORKSPACE MODULES & HORIZONTAL APP TILES ──────── */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.4 }}>
          {displayedModules.map((mod) => {
            const IconComp = mod.icon;
            const menus = mod.menuList || [];
            const theme = MODULE_THEMES[mod.id] || MODULE_THEMES.enterprise;
            const isExpanded = globalSearch.trim() !== "" ? true : !collapsedModuleIds.has(mod.id);

            return (
              <Paper
                key={mod.id}
                id={`module-section-${mod.id}`}
                elevation={0}
                sx={{
                  background: "#FFFFFF",
                  borderRadius: "20px",
                  border: "1px solid #E2E8F0",
                  borderTop: `3.5px solid ${theme.accentColor}`,
                  boxShadow: isExpanded
                    ? `0 12px 32px -18px ${theme.accentColor}38`
                    : "0 2px 8px rgba(15, 23, 42, 0.03)",
                  overflow: "hidden",
                  transition: "all 0.22s ease",
                  "&:hover": {
                    borderColor: `${theme.accentColor}66`,
                    borderTopColor: theme.accentColor,
                  },
                }}
              >
                {/* Module Header */}
                <Box
                  onClick={() => toggleAccordion(mod.id)}
                  sx={{
                    px: { xs: 2, sm: 3 },
                    py: { xs: 1.8, sm: 2.2 },
                    background: `linear-gradient(90deg, ${theme.btnBg}88 0%, #FFFFFF 65%)`,
                    borderBottom: isExpanded ? "1px solid #F1F5F9" : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    cursor: "pointer",
                    userSelect: "none",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.8, flex: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: "13px",
                        background: theme.avatarBg,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#FFFFFF",
                        boxShadow: `0 6px 16px -4px ${theme.accentColor}55`,
                        flexShrink: 0,
                      }}
                    >
                      <IconComp sx={{ fontSize: 23 }} />
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                        <Typography
                          sx={{
                            fontSize: "17px",
                            fontWeight: 800,
                            color: "#0F172A",
                            letterSpacing: "-0.015em",
                            lineHeight: 1.2,
                          }}
                        >
                          {mod.label}
                        </Typography>
                        <Box
                          sx={{
                            px: 1.1,
                            py: 0.2,
                            borderRadius: 999,
                            bgcolor: theme.btnBg,
                            border: `1px solid ${theme.btnBorder}`,
                            fontSize: "11px",
                            fontWeight: 700,
                            color: theme.badgeText,
                          }}
                        >
                          {menus.length} Menus
                        </Box>
                      </Box>

                      <Typography
                        sx={{
                          fontSize: "12.8px",
                          color: "#64748B",
                          fontWeight: 500,
                          mt: 0.35,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {mod.description}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, flexShrink: 0 }}>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (menus.length > 0) {
                          handleMenuClick(menus[0].route, mod.id, menus[0]);
                        }
                      }}
                      endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                      sx={{
                        display: { xs: "none", sm: "inline-flex" },
                        textTransform: "none",
                        fontSize: "12.5px",
                        fontWeight: 700,
                        color: theme.btnColor,
                        background: "#FFFFFF",
                        border: `1.5px solid ${theme.btnBorder}`,
                        borderRadius: 999,
                        px: 2,
                        py: 0.55,
                        "&:hover": {
                          background: theme.accentColor,
                          borderColor: theme.accentColor,
                          color: "#FFFFFF",
                        },
                      }}
                    >
                      Launch {menus[0]?.name || "Suite"}
                    </Button>

                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAccordion(mod.id);
                      }}
                      sx={{
                        width: 34,
                        height: 34,
                        border: "1px solid #E2E8F0",
                        borderRadius: "10px",
                        bgcolor: "#FFFFFF",
                        color: isExpanded ? theme.accentColor : "#64748B",
                        transform: isExpanded ? "none" : "rotate(-90deg)",
                        transition: "transform 0.22s ease, color 0.2s ease",
                        "&:hover": { background: "#F8FAFC" },
                      }}
                    >
                      <KeyboardArrowDownIcon sx={{ fontSize: 19 }} />
                    </IconButton>
                  </Box>
                </Box>

                {/* Horizontal Modern App Tiles */}
                <Collapse in={isExpanded} timeout={240}>
                  <Box
                    sx={{
                      p: { xs: 2, sm: 2.8 },
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(auto-fill, minmax(220px, 1fr))",
                      },
                      gap: 1.5,
                    }}
                  >
                    {menus.map((menu) => {
                      const MenuIcon = menu.icon;
                      const itemColor = menu.color || theme.accentColor;
                      const itemBg = menu.bg || "#F8FAFC";
                      const isFav = isMenuFavorited(menu.route, menu.name);

                      return (
                        <Box
                          key={menu.id || menu.name}
                          onClick={() => handleMenuClick(menu.route, mod.id, menu)}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.4,
                            px: 1.6,
                            py: 1.35,
                            borderRadius: "14px",
                            background: "#F8FAFC",
                            border: "1px solid #E2E8F0",
                            cursor: "pointer",
                            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                            "&:hover": {
                              transform: "translateY(-2px)",
                              background: `linear-gradient(135deg, #FFFFFF 0%, ${itemBg} 100%)`,
                              borderColor: itemColor,
                              boxShadow: `0 12px 24px -12px ${itemColor}45`,
                              "& .menu-icon-box": {
                                transform: "scale(1.06)",
                              },
                              "& .menu-title": {
                                color: itemColor,
                              },
                              "& .menu-open-cue": {
                                opacity: 1,
                                transform: "translate(0, 0)",
                              },
                            },
                          }}
                        >
                          <Box
                            className="menu-icon-box"
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: "11px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: `linear-gradient(135deg, ${itemColor} 0%, ${itemColor}DD 100%)`,
                              color: "#FFFFFF",
                              boxShadow: `0 4px 12px -2px ${itemColor}48`,
                              flexShrink: 0,
                              transition: "transform 0.2s ease",
                            }}
                          >
                            <MenuIcon sx={{ fontSize: 20 }} />
                          </Box>

                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                              className="menu-title"
                              sx={{
                                fontSize: "13.5px",
                                fontWeight: 650,
                                color: "#0F172A",
                                lineHeight: 1.28,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                transition: "color 0.18s ease",
                              }}
                            >
                              {menu.name}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, flexShrink: 0 }}>
                            <ArrowOutwardIcon
                              className="menu-open-cue"
                              sx={{
                                fontSize: 15,
                                color: itemColor,
                                opacity: 0,
                                transform: "translate(-3px, 3px)",
                                transition: "all 0.18s ease",
                              }}
                            />

                            <Tooltip title={isFav ? "Remove from Favorites" : "Add to Favorites"}>
                              <IconButton
                                size="small"
                                onClick={(e) => toggleFavorite(menu, mod.id, e)}
                                sx={{
                                  p: 0.45,
                                  color: isFav ? "#F59E0B" : "#CBD5E1",
                                  "&:hover": {
                                    color: "#F59E0B",
                                    background: "#FEF3C7",
                                  },
                                }}
                              >
                                {isFav ? (
                                  <StarIcon sx={{ fontSize: 16 }} />
                                ) : (
                                  <StarBorderIcon sx={{ fontSize: 16 }} />
                                )}
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Collapse>
              </Paper>
            );
          })}

          {displayedModules.length === 0 && (
            <Box
              sx={{
                textAlign: "center",
                py: { xs: 6, sm: 8 },
                px: 3,
                background: "#FFFFFF",
                borderRadius: "20px",
                border: "1.5px solid #E2E8F0",
                boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
              }}
            >
              {globalSearch.trim() ? (
                <>
                  <Typography sx={{ fontSize: "16px", fontWeight: 700, color: "#334155" }}>
                    No modules or menus found matching &ldquo;{globalSearch}&rdquo;
                  </Typography>
                  <Typography sx={{ fontSize: "13px", color: "#94A3B8", mt: 0.5, mb: 2 }}>
                    Try searching for &ldquo;Leads&rdquo;, &ldquo;Deals&rdquo;, &ldquo;POS Terminal&rdquo;, &ldquo;Campaigns&rdquo;, or &ldquo;Customer 360&rdquo;
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => setGlobalSearch("")}
                    sx={{ borderRadius: 999, textTransform: "none", fontWeight: 700 }}
                  >
                    Clear Search
                  </Button>
                </>
              ) : (
                <Box sx={{ maxWidth: 460, mx: "auto", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 58,
                      height: 58,
                      borderRadius: "18px",
                      background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
                      color: "#2563EB",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2,
                      border: "1px solid #BFDBFE",
                    }}
                  >
                    <CorporateFareIcon sx={{ fontSize: 30 }} />
                  </Box>
                  <Typography sx={{ fontSize: "17px", fontWeight: 800, color: "#0F172A", mb: 0.8 }}>
                    No Organisation Type Selected
                  </Typography>
                  <Typography sx={{ fontSize: "13.5px", color: "#64748B", lineHeight: 1.5, mb: 2.8 }}>
                    Please choose and set your organisation type in <strong>Set Up &rarr; Organisations</strong> to enable business modules and menus for your account.
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => window.dispatchEvent(new Event("openSetupModal"))}
                    sx={{
                      textTransform: "none",
                      borderRadius: 999,
                      background: "linear-gradient(135deg, #2563EB, #4F46E5)",
                      fontWeight: 700,
                      fontSize: "13.5px",
                      px: 3,
                      py: 1,
                      boxShadow: "0 8px 20px -6px rgba(37,99,235,0.45)",
                      "&:hover": {
                        background: "linear-gradient(135deg, #1D4ED8, #4338CA)",
                      },
                    }}
                  >
                    Set Organisation Type
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      {/* Floating BizCore AI Chatbot exclusively on All Menus Screen */}
      <AskSureAiFloatingBubble />
    </Box>
  );
}

