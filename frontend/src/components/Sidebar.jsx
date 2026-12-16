import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useLocation, useNavigate as useRRNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  IconButton,
  Button,
  Divider,
  Menu,
  MenuItem,
  Tooltip,
  Collapse,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MenuIcon from "@mui/icons-material/Menu";
import CheckIcon from "@mui/icons-material/Check";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import {
  SWITCH_MODULES,
  MODULE_MENUS,
  PAGE_SPECIFIC_MENUS,
} from "../config/navigationConfig";
import { BizCoreMark, BizCoreWordmark } from "./BizCoreLogo";
import { useNavigation } from "../context/NavigationContext";
import { useMenuAccess } from "../context/MenuAccessContext";

export default function Sidebar() {
  const location = useLocation();
  const rrNavigate = useRRNavigate();
  const { activePage } = useNavigation();
  const { canViewMenu } = useMenuAccess();

  const isAllMenus = location.pathname === "/all-menus";

  // ── 0. Detect if Current Route is a Setup / Configuration Page ───────────────
  const isSetupPage = useMemo(() => {
    const p = (location.pathname || "").toLowerCase();
    const setupPaths = [
      "/users",
      "/ai-rule-engine",
      "/alerts",
      "/api-gateway",
      "/approval-hierarchy",
      "/level-master",
      "/role-master",
      "/mfg-type-master",
      "/business-unit",
      "/calendar-rules",
      "/currency-settings",
      "/customers",
      "/department",
      "/departments",
      "/document-sequence",
      "/rule-engine",
      "/geography",
      "/lead-source",
      "/partner-portal",
      "/menu-access-control",
      "/menu-setup",
      "/menu-maintenance",
      "/pipeline",
      "/form-keys",
      "/tasks",
      "/templates",
      "/upload-management",
      "/webhook",
      "/org-setup",
      "/master",
      "/system-settings",
      "/timezone-settings",
      "/security/",
      "/invoice-label-template",
      "/lead-deal-template",
      "/dynamic-form-extension",
      "/dynamic-forms",
      "/setup/",
    ];
    return setupPaths.some(
      (r) => p === r || p.startsWith(r + "/") || p.startsWith(r + "?") || p.includes(r)
    );
  }, [location.pathname]);

  // ── 1. Detect Page-Specific Menu Context ─────────────────────────────────────
  const pageSpecificKey = useMemo(() => {
    if (isSetupPage) return null;
    const p = (location.pathname || "").toLowerCase();
    if (p.startsWith("/product")) return "product";

    // Enterprise Sales Individual Menus
    if (p.startsWith("/dashboard")) return "enterprise-dashboard";
    if (p.startsWith("/leads")) return "leads";
    if (p.startsWith("/deals")) return "deals";
    if (p.startsWith("/contact")) return "contact";
    if (p.startsWith("/company") || p.startsWith("/companies")) return "company";
    if (p.startsWith("/quotes")) return "quotes";
    if (p.startsWith("/salesorder") || p.startsWith("/sales-order")) return "salesorder";
    if (p.startsWith("/b2b-return-order") || p.startsWith("/return-order")) return "b2b-return-order";
    if (p.startsWith("/dealer")) return "dealer";
    if (p.startsWith("/partner-store")) return "partner-store";
    if (p.startsWith("/documents") || p.startsWith("/document-repo")) return "documents";

    // Marketing Individual Menus
    if (p.startsWith("/lead-scoring")) return "lead-scoring";
    if (p.startsWith("/lead-collaboration")) return "lead-collaboration";
    if (p.startsWith("/lead-scraping")) return "lead-scraping";
    if (p.startsWith("/databank")) return "databank";
    if (p.startsWith("/campaign")) return "campaign";
    if (p.startsWith("/video-meeting")) return "video-meeting";
    if (p.startsWith("/whatsapp")) return "whatsapp";
    if (p.startsWith("/email-sequence")) return "email-sequence";
    if (p.startsWith("/internationalization")) return "internationalization";

    // Retail Sales Individual Menus
    if (p.startsWith("/customer-360")) return "customer-360";
    if (p.startsWith("/household")) return "household";
    if (p.startsWith("/loyalty")) return "loyalty";
    if (p.startsWith("/offers")) return "offers";
    if (p.startsWith("/price-list")) return "price-list";
    if (p.startsWith("/cart")) return "cart";
    if (p.startsWith("/pos")) return "pos";
    if (p.startsWith("/returns")) return "returns";
    if (p.startsWith("/complaint")) return "complaint";
    if (p.startsWith("/appointment")) return "appointment";
    if (p.startsWith("/fees")) return "fees";

    return null;
  }, [location.pathname, isSetupPage]);

  const pageSpecificConfig = useMemo(() => {
    if (!pageSpecificKey) return null;
    return PAGE_SPECIFIC_MENUS[pageSpecificKey] || null;
  }, [pageSpecificKey]);

  // ── 2. Module Detection from URL ───────────────────────────────────────────
  const getModuleFromUrl = useCallback(() => {
    const p = (location.pathname || "").toLowerCase();
    const h = (location.hash || "").toLowerCase();
    const full = p + h;

    if (
      full.startsWith("/pos") ||
      full.startsWith("/cart") ||
      full.startsWith("/customer-360") ||
      full.startsWith("/loyalty") ||
      full.startsWith("/household") ||
      full.startsWith("/offers") ||
      full.startsWith("/complaint") ||
      full.startsWith("/appointment") ||
      full.startsWith("/fees") ||
      full.startsWith("/price-list") ||
      (full.startsWith("/returns") && !full.startsWith("/b2b-return-order"))
    ) return "retail";

    if (
      full.startsWith("/campaign") ||
      full.startsWith("/lead-scraping") ||
      full.startsWith("/lead-scoring") ||
      full.startsWith("/lead-collaboration") ||
      full.startsWith("/databank") ||
      full.startsWith("/email-sequence") ||
      full.startsWith("/whatsapp") ||
      full.startsWith("/video-meeting") ||
      full.startsWith("/internationalization") ||
      full.startsWith("/marketing-crm")
    ) return "marketing";

    return "enterprise";
  }, [location.pathname, location.hash]);

  const [activeModuleId, setActiveModuleId] = useState(getModuleFromUrl);

  // Synchronize CSS variable and state
  useEffect(() => {
    if (isAllMenus) {
      document.documentElement.style.setProperty("--sidebar-width", "0px");
      document.documentElement.style.setProperty("--sidebar-width-flow", "0px");
    } else {
      document.documentElement.style.setProperty("--sidebar-width", "260px");
      document.documentElement.style.setProperty("--sidebar-width-flow", "260px");
    }

    const mod = getModuleFromUrl();
    if (mod) {
      setActiveModuleId(mod);
    }
  }, [location.pathname, location.hash, getModuleFromUrl, isAllMenus]);

  const currentModule = useMemo(() => {
    const modId = pageSpecificConfig?.moduleId || activeModuleId;
    return SWITCH_MODULES.find((m) => m.id === modId) || SWITCH_MODULES[0];
  }, [pageSpecificConfig, activeModuleId]);

  const moduleMenus = useMemo(() => {
    const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
    return (MODULE_MENUS[currentModule?.id]?.menus || []).filter(
      (m) => (!m.superAdminOnly || isSuperAdmin) && canViewMenu(m.route, m.name)
    );
  }, [currentModule, canViewMenu]);

  const moduleGroups = useMemo(() => {
    const groups = MODULE_MENUS[currentModule?.id]?.groups || null;
    if (!groups) return null;
    return groups
      .map((grp) => ({
        ...grp,
        items: (grp.items || []).filter((item) => canViewMenu(item.route, item.name || item.label)),
      }))
      .filter((grp) => grp.items.length > 0);
  }, [currentModule, canViewMenu]);

  const [collapsedGroups, setCollapsedGroups] = useState({});

  const toggleGroup = useCallback((groupName) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  }, []);

  // ── 3. Active Menu Detection ────────────────────────────────────────────────
  const isItemActive = useCallback((itemRoute, itemKey) => {
    const currentPath = location.pathname.toLowerCase();
    const searchParams = new URLSearchParams(location.search || "");
    const currentTab = (searchParams.get("tab") || searchParams.get("module") || "").toLowerCase();

    // Helper to extract exact tab param from a route string
    const extractTabFromRoute = (route) => {
      if (!route || !route.includes("?")) return null;
      try {
        const q = route.split("?")[1];
        const sp = new URLSearchParams(q);
        const val = sp.get("tab") || sp.get("module") || "";
        return val ? val.toLowerCase() : null;
      } catch {
        return null;
      }
    };

    const itemTab = extractTabFromRoute(itemRoute);

    // 1. Check tab match when URL explicitly specifies a tab
    if (currentTab) {
      if (itemKey && itemKey.toLowerCase() === currentTab) return true;
      if (itemTab && itemTab === currentTab) return true;
      // If this item is a tabbed route for the same page but a different tab, it cannot be active
      if (itemTab) return false;
    }

    // 2. Default tab matching for workspaces when no tab is in URL
    if (!currentTab) {
      if (currentPath === "/procurement" && (itemKey === "requisition" || itemTab === "requisition")) return true;
      if (currentPath === "/manufacturing" && (itemKey === "dashboard" || itemTab === "dashboard")) return true;
      if (currentPath === "/inventory" && (itemKey === "opening-stock" || itemTab === "opening-stock")) return true;
      if ((currentPath === "/inventory/so-shipping" || currentPath === "/so-shipping") && (itemKey === "sales-orders" || itemTab === "sales-orders")) return true;
      if ((currentPath === "/inventory/service-so" || currentPath === "/inventory/service-sales-orders" || currentPath === "/service-so") && (itemKey === "service-orders" || itemTab === "service-orders")) return true;
      if (currentPath.startsWith("/product-engineering") && (itemKey === "dashboard" || itemTab === "dashboard")) return true;
      if (currentPath.startsWith("/project-manufacturing") && (itemKey === "projects" || itemTab === "projects")) return true;
      if (currentPath.startsWith("/planning") && (itemKey === "tower" || itemTab === "tower")) return true;
      if (currentPath.startsWith("/plm") && (itemKey === "dashboard" || itemRoute === "/plm")) return true;
      if (currentPath.startsWith("/grc") && (itemKey === "tower" || itemRoute === "/grc" || itemTab === "tower")) return true;
      if (currentPath.startsWith("/eam") && (itemKey === "command-center" || itemRoute === "/eam/dashboard" || itemRoute === "/eam")) return true;
      if (currentPath.startsWith("/dms") && (itemKey === "overview" || itemTab === "0")) return true;
      if (currentPath.startsWith("/tms") && (itemKey === "control-tower" || itemTab === "0" || itemRoute === "/tms")) return true;
      if (currentPath.startsWith("/inventory/work-orders") && (itemKey === "work-orders" || itemKey === "list" || itemRoute?.includes("work-orders"))) return true;
      if (currentPath.startsWith("/inventory/approval-center") && (itemKey === "approval-center" || itemRoute?.includes("approval-center"))) return true;
      if (currentPath.startsWith("/inventory/active-inventory") && (itemKey === "overview" || itemTab === "overview")) return true;
      if (currentPath === "/project-estimator" && (itemKey === "dashboard" || itemRoute === "/project-estimator")) return true;
      if (currentPath.startsWith("/locator-control") && (itemKey === "structures" || itemTab === "structures" || itemKey === "locator-master")) return true;
      if (currentPath.startsWith("/warehouse") && (itemKey === "master" || itemKey === "warehouse" || itemRoute?.includes("warehouse"))) return true;
      if (currentPath.startsWith("/replenishment") && (itemKey === "replenishment" || itemTab === "replenishment")) return true;
      if (currentPath.startsWith("/transfer") && (itemKey === "transfer" || itemTab === "transfer")) return true;
      if (currentPath.startsWith("/invoice") && (itemKey === "payable-invoice" || itemRoute?.includes("/invoice"))) return true;
      if (currentPath.startsWith("/receivable-invoice") && (itemKey === "receivable-invoice" || itemRoute?.includes("receivable-invoice"))) return true;
      if (currentPath.startsWith("/payments") && (itemKey === "payments" || itemRoute?.includes("payments"))) return true;
      if (currentPath.startsWith("/general-ledger") && (itemKey === "overview" || itemTab === "overview")) return true;
      if (currentPath.startsWith("/accounts-payable") && (itemKey === "overview" || itemTab === "overview")) return true;
      if (currentPath.startsWith("/accounts-receivable") && (itemKey === "overview" || itemTab === "overview")) return true;
      if (currentPath.startsWith("/fixed-assets") && (itemKey === "overview" || itemTab === "overview")) return true;
      if (currentPath.startsWith("/field-sales") && (itemKey === "dashboard" || itemTab === "dashboard" || itemTab === "0")) return true;
      if (currentPath.startsWith("/ore") && (itemKey === "rules" || itemTab === "rules" || itemTab === "0" || itemRoute === "/ore")) return true;
      if (currentPath.startsWith("/forecasting") && (itemKey === "dashboard" || itemTab === "dashboard" || itemTab === "0" || itemRoute === "/forecasting")) return true;
      if (currentPath.startsWith("/product") && !currentPath.startsWith("/product-engineering") && (itemKey === "2" || itemTab === "2")) return true;
      if (currentPath.startsWith("/warehouse") && (itemKey === "overview" || itemTab === "overview")) return true;
      if (currentPath.startsWith("/cycle-counting") && (itemKey === "schedules" || itemTab === "schedules")) return true;
      if (currentPath.startsWith("/seller-workflow") && (itemKey === "all" || !itemTab)) return true;
      if (currentPath.startsWith("/seller") && (itemKey === "directory" || itemKey === "sel-directory" || !itemTab)) return true;
      if (currentPath.startsWith("/webshop") && (itemKey === "storefront" || itemKey === "ws-storefront" || !itemTab)) return true;
    }

    // 3. Check route match for non-tabbed items
    if (itemRoute) {
      const targetPath = itemRoute.split("?")[0].toLowerCase();
      if (itemTab) {
        return false; // Tabbed route handled in steps 1 and 2
      } else if (itemRoute.includes("?menu=") && location.search) {
        const currentQuery = decodeURIComponent(location.search.toLowerCase());
        const targetQuery = decodeURIComponent(itemRoute.split("?")[1].toLowerCase());
        return currentQuery.includes(targetQuery);
      } else if (targetPath === "/dashboard" && currentPath === "/dashboard") {
        return true;
      } else if (targetPath !== "/dashboard" && targetPath !== "/" && currentPath === targetPath) {
        return true;
      }
    }

    return false;
  }, [location.pathname, location.search]);

  // Auto-expand group containing the active item
  useEffect(() => {
    if (!moduleGroups) return;
    const activeGrp = moduleGroups.find((grp) =>
      grp.items.some((item) => isItemActive(item.route, item.id || item.key))
    );
    if (activeGrp && collapsedGroups[activeGrp.group]) {
      setCollapsedGroups((prev) => ({
        ...prev,
        [activeGrp.group]: false,
      }));
    }
  }, [location.pathname, location.search, moduleGroups, isItemActive]);

  // ── Active Main Menu in Current Module ──
  const activeMenu = useMemo(() => {
    if (isSetupPage) return null;

    // 1. Prioritize matching moduleMenus by matching the pageSpecificKey or exact path
    if (pageSpecificKey) {
      const match = moduleMenus.find((m) => {
        const r = (m.route || "").toLowerCase();
        if (pageSpecificKey === "approval-center" && (r.includes("approval-center") || r === "/inventory/approval-center")) return true;
        if (pageSpecificKey === "so-shipping" && (r.includes("so-shipping") || r === "/inventory/so-shipping")) return true;
        if ((pageSpecificKey === "service-so" || pageSpecificKey === "service-sales-orders") && (r.includes("service-so") || r.includes("service-sales-orders"))) return true;
        if (pageSpecificKey === "product-engineering" && r.includes("product-engineering")) return true;
        if (pageSpecificKey === "project-manufacturing" && r.includes("project-manufacturing")) return true;
        if (pageSpecificKey === "planning" && r.includes("planning")) return true;
        if (pageSpecificKey === "plm" && r.includes("/plm")) return true;
        if (pageSpecificKey === "eam" && r.includes("/eam")) return true;
        if (pageSpecificKey === "dms" && r.includes("/dms")) return true;
        if (pageSpecificKey === "tms" && (r.includes("/tms") || r === "/tms")) return true;
        if (pageSpecificKey === "work-orders" && r.includes("work-orders")) return true;
        if (pageSpecificKey === "active-inventory" && r.includes("active-inventory")) return true;
        if (pageSpecificKey === "project-estimator" && r.includes("project-estimator")) return true;
        if (pageSpecificKey === "locator-control" && r.includes("locator-control")) return true;
        if (pageSpecificKey === "warehouse" && r.includes("warehouse")) return true;
        if (pageSpecificKey === "replenishment" && r.includes("replenishment")) return true;
        if (pageSpecificKey === "transfer" && r.includes("transfer")) return true;
        if (pageSpecificKey === "procurement" && r.startsWith("/procurement")) return true;
        if (pageSpecificKey === "manufacturing" && r.startsWith("/manufacturing")) return true;
        if (pageSpecificKey === "inventory" && r === "/inventory") return true;
        if (pageSpecificKey === "invoice" && (r === "/invoice" || r.includes("invoice"))) return true;
        if (pageSpecificKey === "receivable-invoice" && (r.includes("receivable-invoice") || r === "/receivable-invoice")) return true;
        if (pageSpecificKey === "payments" && (r.includes("payment") || r === "/payments")) return true;
        if (pageSpecificKey === "general-ledger" && r.includes("general-ledger")) return true;
        if (pageSpecificKey === "accounts-payable" && r.includes("accounts-payable")) return true;
        if (pageSpecificKey === "accounts-receivable" && r.includes("accounts-receivable")) return true;
        if (pageSpecificKey === "fixed-assets" && r.includes("fixed-assets")) return true;
        if (pageSpecificKey === "field-sales" && (r.includes("field-sales") || r === "/field-sales")) return true;
        if (pageSpecificKey === "ore" && (r.includes("/ore") || r === "/ore")) return true;
        if (pageSpecificKey === "forecasting" && (r.includes("/forecasting") || r === "/forecasting")) return true;
        if (pageSpecificKey === "seller-management" && (r.includes("seller") || r.includes("sellers"))) return true;
        if (pageSpecificKey === "webshop" && (r.includes("webshop") || r.includes("product"))) return true;
        if (pageSpecificKey === "delivery-boy" && (r.includes("delivery") || r.includes("dispatch"))) return true;
        return false;
      });
      if (match) return match;
    }

    if (pageSpecificConfig) {
      return {
        id: pageSpecificConfig.menuId,
        name: pageSpecificConfig.menuLabel,
        icon: pageSpecificConfig.icon || currentModule.icon,
        route: location.pathname,
        color: currentModule.themeColor || "#7C3AED",
        bg: currentModule.bg || "#FAF5FF",
      };
    }

    // Sort moduleMenus by longest route first to avoid /inventory matching /inventory/so-shipping
    const sortedMenus = [...moduleMenus].sort((a, b) => (b.route?.length || 0) - (a.route?.length || 0));
    const match = sortedMenus.find((m) => isItemActive(m.route, m.id));
    if (match) return match;
    return moduleMenus[0] || null;
  }, [pageSpecificConfig, pageSpecificKey, moduleMenus, location.pathname, isItemActive, currentModule]);

  // Dropdown state for Switch Menu
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const isMenuDropdownOpen = Boolean(menuAnchorEl);

  const handleOpenMenuDropdown = (event) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleCloseMenuDropdown = () => {
    setMenuAnchorEl(null);
  };

  const handleSelectMenu = (route) => {
    handleCloseMenuDropdown();
    if (route) {
      rrNavigate(route);
    }
  };

  const handleBackToAllModules = useCallback(() => {
    const targetMod = pageSpecificConfig?.moduleId || currentModule?.id || activeModuleId || "inventory";
    sessionStorage.setItem("lastActiveLauncherModule", targetMod);
    rrNavigate(`/all-menus?module=${targetMod}`);
  }, [pageSpecificConfig, currentModule, activeModuleId, rrNavigate]);

  if (isAllMenus) {
    return null;
  }

  const ModuleIcon = currentModule.icon;

  return (
    <Box
      component="aside"
      sx={{
        width: 260,
        height: "100vh",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 1200,
        backgroundColor: "#FFFFFF",
        borderRight: "1px solid #E8EDF5",
        display: "flex",
        flexDirection: "column",
        boxShadow: "1px 0 10px rgba(0,0,0,0.03)",
        transition: "width 0.25s ease",
      }}
    >
      {/* ── 1. TOP BRAND / HEADER ROW ────────────────────────────────────────── */}
      <Box
        sx={{
          height: 64,
          px: 2.2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #F1F5F9",
        }}
      >
        <Box
          onClick={handleBackToAllModules}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.2,
            cursor: "pointer",
          }}
        >
          <BizCoreMark size={32} radius="9px" />
          <BizCoreWordmark fontSize={18} showTagline />
        </Box>

        <IconButton
          size="small"
          onClick={handleBackToAllModules}
          title="Back to All Menus"
          sx={{ color: "#94A3B8", "&:hover": { color: "#059669" } }}
        >
          <MenuIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>

      {/* ── 2. "← All Modules" BUTTON ───────────────────────────────────────── */}
      <Box sx={{ px: 1.8, pt: 1.5, pb: 1 }}>
        <Button
          fullWidth
          onClick={handleBackToAllModules}
          startIcon={<ArrowBackIcon sx={{ fontSize: 16, color: "#64748B" }} />}
          sx={{
            textTransform: "none",
            fontSize: "13px",
            fontWeight: 600,
            color: "#334155",
            background: "#F8FAFC",
            border: "1.5px solid #E2E8F0",
            borderRadius: "10px",
            py: 0.7,
            justifyContent: "flex-start",
            px: 1.6,
            transition: "all 0.2s",
            "&:hover": {
              background: "#ECFDF5",
              borderColor: "#A7F3D0",
              color: "#059669",
              "& .MuiButton-startIcon": {
                color: "#059669",
              },
            },
          }}
        >
          All Modules
        </Button>
      </Box>

      {/* ── 3. SWITCH MENU DROPDOWN SELECTOR (Hidden on Set Up pages) ───── */}
      {!isSetupPage && activeMenu && (
        <Box sx={{ px: 1.8, mb: 1.2 }}>
          <Tooltip title={`Click to switch ${currentModule.label} menu`} arrow placement="right">
            <Box
              onClick={handleOpenMenuDropdown}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 1.4,
                py: 0.85,
                borderRadius: "10px",
                background: "#FFFFFF",
                border: `1.5px solid ${activeMenu.color ? activeMenu.color + "35" : "#DDD6FE"}`,
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
                "&:hover": {
                  background: activeMenu.bg || "#FAF5FF",
                  borderColor: activeMenu.color || currentModule.themeColor || "#7C3AED",
                  boxShadow: `0 4px 12px ${activeMenu.color ? activeMenu.color + "25" : "rgba(124, 58, 237, 0.15)"}`,
                  transform: "translateY(-1px)",
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0, flex: 1 }}>
                <Box
                  sx={{
                    width: 26,
                    height: 26,
                    borderRadius: "7px",
                    background: `linear-gradient(135deg, ${activeMenu.color || currentModule.themeColor || "#7C3AED"} 0%, ${activeMenu.color || currentModule.themeColor || "#7C3AED"}DD 100%)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                    boxShadow: `0 2px 6px ${activeMenu.color ? activeMenu.color + "40" : "rgba(0,0,0,0.15)"}`,
                    flexShrink: 0,
                  }}
                >
                  {React.createElement(activeMenu.icon || ModuleIcon, {
                    sx: { fontSize: 15 },
                  })}
                </Box>
                <Typography
                  sx={{
                    fontSize: "12.5px",
                    fontWeight: 800,
                    color: activeMenu.color || currentModule.themeColor || "#0F172A",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    lineHeight: 1.2,
                  }}
                >
                  {activeMenu.name}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, flexShrink: 0, ml: 0.5 }}>
                <CheckIcon sx={{ fontSize: 14, color: activeMenu.color || currentModule.themeColor || "#7C3AED" }} />
                <KeyboardArrowDownIcon
                  sx={{
                    fontSize: 18,
                    color: activeMenu.color || currentModule.themeColor || "#7C3AED",
                    transform: isMenuDropdownOpen ? "rotate(180deg)" : "none",
                    transition: "transform 0.2s",
                  }}
                />
              </Box>
            </Box>
          </Tooltip>

          {/* ── DROPDOWN MENU LIST ── */}
          <Menu
            anchorEl={menuAnchorEl}
            open={isMenuDropdownOpen}
            onClose={handleCloseMenuDropdown}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
            PaperProps={{
              elevation: 4,
              sx: {
                width: 245,
                maxHeight: 400,
                borderRadius: "14px",
                border: "1.5px solid #E2E8F0",
                boxShadow: "0 10px 30px rgba(15, 23, 42, 0.14)",
                p: 0.6,
                mt: 0.5,
                overflowY: "auto",
                "&::-webkit-scrollbar": { width: 5 },
                "&::-webkit-scrollbar-thumb": { background: "#CBD5E1", borderRadius: 4 },
              },
            }}
          >
            <Box sx={{ px: 1.4, py: 0.8, borderBottom: "1px solid #F1F5F9", mb: 0.5 }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 850, color: currentModule.themeColor || "#7C3AED", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Switch {currentModule.label} Menu
              </Typography>
            </Box>

            {moduleMenus.map((m) => {
              const MIcon = m.icon;
              const isCurrent = activeMenu?.id === m.id || activeMenu?.name === m.name;
              const mColor = m.color || currentModule.themeColor || "#7C3AED";
              const mBg = m.bg || "#FAF5FF";

              return (
                <MenuItem
                  key={m.id || m.name}
                  onClick={() => handleSelectMenu(m.route)}
                  sx={{
                    borderRadius: "8px",
                    my: 0.3,
                    py: 0.75,
                    px: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: isCurrent ? `${mBg}` : "transparent",
                    border: isCurrent ? `1px solid ${mColor}40` : "1px solid transparent",
                    "&:hover": {
                      background: isCurrent ? `${mBg}` : "#F8FAFC",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.1, minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 26,
                        height: 26,
                        borderRadius: "7px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: `linear-gradient(135deg, ${mColor} 0%, ${mColor}DD 100%)`,
                        color: "#FFFFFF",
                        boxShadow: `0 2px 5px ${mColor}30`,
                        flexShrink: 0,
                      }}
                    >
                      <MIcon sx={{ fontSize: 15 }} />
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "12.5px",
                        fontWeight: isCurrent ? 800 : 600,
                        color: isCurrent ? mColor : "#1E293B",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {m.name}
                    </Typography>
                  </Box>
                  {isCurrent && (
                    <CheckIcon sx={{ fontSize: 15, color: mColor, flexShrink: 0 }} />
                  )}
                </MenuItem>
              );
            })}
          </Menu>
        </Box>
      )}

      {!isSetupPage && <Divider sx={{ mx: 2, mb: 1, borderColor: "#F1F5F9" }} />}

      {/* ── 4. SUB-NAVIGATION OR MODULE MENUS LIST (Hidden on Set Up pages) ───────────────────────────── */}
      {!isSetupPage ? (
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            px: 1.5,
            py: 0.5,
            "&::-webkit-scrollbar": { width: 5 },
            "&::-webkit-scrollbar-thumb": { background: "#CBD5E1", borderRadius: 4 },
          }}
        >
          {/* CASE A: PAGE SPECIFIC DIRECT ITEMS (e.g. Procurement) */}
          {pageSpecificConfig?.items && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.4 }}>
              {pageSpecificConfig.items.map((item) => {
                const ItemIcon = item.icon;
                const active = isItemActive(item.route, item.key);
                const itemColor = item.color || "#7C3AED";
                const itemBg = item.bg || "#F8FAFC";

                return (
                  <Box
                    key={item.key || item.name}
                    onClick={() => rrNavigate(item.route)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.3,
                      px: 1.2,
                      py: 0.8,
                      borderRadius: "10px",
                      cursor: "pointer",
                      backgroundColor: active ? "#F5F3FF" : "transparent",
                      borderLeft: active ? "3.5px solid #7C3AED" : "3.5px solid transparent",
                      transition: "all 0.15s ease",
                      "&:hover": {
                        backgroundColor: active ? "#EDE9FE" : "#F8FAFC",
                        "& .item-label": { color: active ? "#7C3AED" : "#0F172A" },
                        "& .item-icon-wrap": { transform: "scale(1.08)" },
                      },
                    }}
                  >
                    <Box
                      className="item-icon-wrap"
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: active ? "#EDE9FE" : itemBg,
                        border: `1px solid ${active ? "#DDD6FE" : itemColor + "20"}`,
                        color: active ? "#7C3AED" : itemColor,
                        transition: "all 0.15s ease",
                      }}
                    >
                      <ItemIcon sx={{ fontSize: 16 }} />
                    </Box>
                    <Typography
                      className="item-label"
                      sx={{
                        fontSize: "13px",
                        fontWeight: active ? 700 : 500,
                        color: active ? "#7C3AED" : "#334155",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.name}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          )}

          {/* CASE B: PAGE SPECIFIC GROUPED ITEMS (e.g. Manufacturing, Inventory) */}
          {pageSpecificConfig?.groups && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {pageSpecificConfig.groups.map((grp, gIdx) => (
                <Box key={gIdx}>
                  <Typography
                    sx={{
                      fontSize: "10.5px",
                      fontWeight: 800,
                      color: "#94A3B8",
                      px: 1.2,
                      py: 0.3,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    {grp.group}
                  </Typography>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, mt: 0.3 }}>
                    {grp.items.map((item) => {
                      const ItemIcon = item.icon;
                      const active = isItemActive(item.route, item.key);
                      const itemColor = item.color || "#7C3AED";
                      const itemBg = item.bg || "#F8FAFC";

                      return (
                        <Box
                          key={item.key || item.name}
                          onClick={() => rrNavigate(item.route)}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.3,
                            px: 1.2,
                            py: 0.75,
                            borderRadius: "10px",
                            cursor: "pointer",
                            backgroundColor: active ? "#F5F3FF" : "transparent",
                            borderLeft: active ? "3.5px solid #7C3AED" : "3.5px solid transparent",
                            transition: "all 0.15s ease",
                            "&:hover": {
                              backgroundColor: active ? "#EDE9FE" : "#F8FAFC",
                              "& .item-label": { color: active ? "#7C3AED" : "#0F172A" },
                              "& .item-icon-wrap": { transform: "scale(1.08)" },
                            },
                          }}
                        >
                          <Box
                            className="item-icon-wrap"
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: "8px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: active ? "#EDE9FE" : itemBg,
                              border: `1px solid ${active ? "#DDD6FE" : itemColor + "20"}`,
                              color: active ? "#7C3AED" : itemColor,
                              transition: "all 0.15s ease",
                            }}
                          >
                            <ItemIcon sx={{ fontSize: 16 }} />
                          </Box>
                          <Typography
                            className="item-label"
                            sx={{
                              fontSize: "13px",
                              fontWeight: active ? 700 : 500,
                              color: active ? "#7C3AED" : "#334155",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.name}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              ))}
            </Box>
          )}

          {/* CASE C: STANDARD MODULE DIRECT MENUS (or GROUPED if moduleGroups exists) */}
          {!pageSpecificConfig && (
            moduleGroups ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
                {moduleGroups.map((grp) => {
                  const isCollapsed = Boolean(collapsedGroups[grp.group]);
                  const hasActiveItem = grp.items.some((item) => isItemActive(item.route, item.id || item.key));

                  return (
                    <Box key={grp.group} sx={{ mb: 0.5 }}>
                      {/* Group Header */}
                      <Box
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleGroup(grp.group);
                        }}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          px: 1.2,
                          py: 0.6,
                          borderRadius: "8px",
                          cursor: "pointer",
                          userSelect: "none",
                          transition: "all 0.15s ease",
                          "&:hover": {
                            backgroundColor: "#F1F5F9",
                            "& .grp-title": { color: "#0F172A" },
                            "& .grp-chevron": { color: "#334155" },
                          },
                        }}
                      >
                        <Typography
                          className="grp-title"
                          sx={{
                            fontSize: "10.5px",
                            fontWeight: 800,
                            color: hasActiveItem ? (currentModule.themeColor || "#0F766E") : "#64748B",
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            transition: "color 0.15s ease",
                          }}
                        >
                          {grp.group}
                        </Typography>
                        <KeyboardArrowDownIcon
                          className="grp-chevron"
                          sx={{
                            fontSize: 16,
                            color: "#94A3B8",
                            transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
                            transition: "transform 0.2s ease, color 0.15s ease",
                          }}
                        />
                      </Box>

                      {/* Group Items */}
                      <Collapse in={!isCollapsed} timeout={200} unmountOnExit={false}>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.35, mt: 0.3 }}>
                          {grp.items.map((menu) => {
                            const MenuIconComp = menu.icon;
                            const active = isItemActive(menu.route, menu.id);
                            const itemColor = menu.color || currentModule.themeColor || "#0F766E";
                            const itemBg = menu.bg || "#F8FAFC";

                            return (
                              <Box
                                key={menu.id || menu.name}
                                onClick={() => rrNavigate(menu.route)}
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1.2,
                                  px: 1.2,
                                  py: 0.75,
                                  borderRadius: "10px",
                                  cursor: "pointer",
                                  backgroundColor: active ? (currentModule.bg || "#F0FDFA") : "transparent",
                                  borderLeft: active
                                    ? `3.5px solid ${currentModule.themeColor || "#0F766E"}`
                                    : "3.5px solid transparent",
                                  transition: "all 0.15s ease",
                                  "&:hover": {
                                    backgroundColor: active ? (currentModule.bg || "#F0FDFA") : "#F8FAFC",
                                    "& .menu-label": {
                                      color: active ? (currentModule.themeColor || "#0F766E") : "#0F172A",
                                    },
                                    "& .menu-icon-wrap": { transform: "scale(1.06)" },
                                  },
                                }}
                              >
                                <Box
                                  className="menu-icon-wrap"
                                  sx={{
                                    width: 30,
                                    height: 30,
                                    borderRadius: "8px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    background: active ? `${currentModule.themeColor || "#0F766E"}18` : itemBg,
                                    border: `1px solid ${active ? `${currentModule.themeColor || "#0F766E"}35` : itemColor + "20"}`,
                                    color: active ? (currentModule.themeColor || "#0F766E") : itemColor,
                                    transition: "all 0.15s ease",
                                    flexShrink: 0,
                                  }}
                                >
                                  <MenuIconComp sx={{ fontSize: 16 }} />
                                </Box>
                                <Typography
                                  className="menu-label"
                                  sx={{
                                    fontSize: "12.5px",
                                    fontWeight: active ? 750 : 500,
                                    color: active ? (currentModule.themeColor || "#0F766E") : "#334155",
                                    lineHeight: 1.25,
                                    wordBreak: "break-word",
                                    whiteSpace: "normal",
                                    transition: "color 0.15s ease",
                                  }}
                                >
                                  {menu.name}
                                </Typography>
                              </Box>
                            );
                          })}
                        </Box>
                      </Collapse>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                {moduleMenus.map((menu) => {
                  const MenuIconComp = menu.icon;
                  const active = isItemActive(menu.route, menu.id);
                  const itemColor = menu.color || "#7C3AED";
                  const itemBg = menu.bg || "#F8FAFC";

                  return (
                    <Box
                      key={menu.id || menu.name}
                      onClick={() => rrNavigate(menu.route)}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.3,
                        px: 1.2,
                        py: 0.85,
                        borderRadius: "12px",
                        cursor: "pointer",
                        backgroundColor: active ? "#F5F3FF" : "transparent",
                        borderLeft: active ? "3.5px solid #7C3AED" : "3.5px solid transparent",
                        transition: "all 0.18s ease",
                        "&:hover": {
                          backgroundColor: active ? "#EDE9FE" : "#F8FAFC",
                          "& .menu-label": { color: active ? "#7C3AED" : "#0F172A" },
                          "& .menu-icon-wrap": { transform: "scale(1.08)" },
                        },
                      }}
                    >
                      <Box
                        className="menu-icon-wrap"
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "9px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: active ? "#EDE9FE" : itemBg,
                          border: `1px solid ${active ? "#DDD6FE" : itemColor + "20"}`,
                          color: active ? "#7C3AED" : itemColor,
                          transition: "all 0.18s ease",
                        }}
                      >
                        <MenuIconComp sx={{ fontSize: 18 }} />
                      </Box>
                      <Typography
                        className="menu-label"
                        sx={{
                          fontSize: "13.5px",
                          fontWeight: active ? 700 : 500,
                          color: active ? "#7C3AED" : "#334155",
                          transition: "color 0.15s ease",
                        }}
                      >
                        {menu.name}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            )
          )}
        </Box>
      ) : (
        <Box sx={{ flex: 1 }} />
      )}

      {/* ── 5. FOOTER / STATUS ──────────────────────────────────────────────── */}
      <Box
        sx={{
          p: 1.5,
          borderTop: "1px solid #F1F5F9",
          background: "#F8FAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
      </Box>
    </Box>
  );
}