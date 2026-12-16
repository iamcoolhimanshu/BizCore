import React, { createContext, useContext, useMemo, useCallback } from "react";
import { useNavigate as useRRNavigate, useLocation } from "react-router-dom";

const NavigationContext = createContext(null);

const PAGE_ROUTES = {
  "all-menus": "/all-menus",
  dashboard: "/dashboard",
  users: "/users",
  department: "/department",
  departments: "/department",
  "business-unit": "/business-unit",
  company: "/company",
  leads: "/leads",
  deals: "/deals",
  "create-sales-order": "/deals/create-sales-order",
  "create-bant": "/deals/create-bant",
  pipeline: "/pipeline",
  "deal-pipeline": "/deal-pipeline",
  "rule-engine": "/rule-engine",
  "ai-rule-engine": "/ai-rule-engine",
  contact: "/contact",
  dealer: "/dealer",
  "partner-store": "/partner-store",
  campaign: "/campaign",
  documents: "/documents",
  calls: "/calls",
  meetings: "/meetings",
  tasks: "/tasks",
  product: "/product",
  "sku-master": "/sku-master",
  salesorder: "/salesorder",
  quotes: "/quotes",
  templates: "/templates",
  "dynamic-form-extension": "/dynamic-form-extension",
  "dynamic-forms": "/dynamic-form-extension",
  "api-gateway": "/api-gateway",
  webhook: "/webhook",
  "document-sequence": "/document-sequence",
  "menu-setup": "/menu-access-control",
  "menu-maintenance": "/menu-access-control",
  "menu-access-control": "/menu-access-control",
  master: "/master",
  "org-setup": "/org-setup",
  "system-settings": "/system-settings",
  "customer-360": "/customer-360",
  household: "/household",
  loyalty: "/loyalty",
  offers: "/offers",
  cart: "/cart",
  returns: "/returns",
  complaint: "/complaint",
  "b2b-return-order": "/b2b-return-order",
  pos: "/pos",
  "invoice-label-template": "/invoice-label-template",
  "lead-deal-template": "/lead-deal-template",
  "marketing-crm": "/marketing-crm",
  "price-list": "/price-list",
  alerts: "/alerts",
  appointment: "/appointment",
  fees: "/fees",
  "currency-settings": "/currency-settings",
  "timezone-settings": "/timezone-settings",
  customers: "/customers",
  "approval-hierarchy": "/approval-hierarchy",
  "role-master": "/role-master",
  "level-master": "/level-master",
  "upload-management": "/upload-management",
  whatsapp: "/whatsapp",
  "email-sequence": "/email-sequence",
  internationalization: "/internationalization",
  "calendar-rules": "/calendar-rules",
  "lead-scoring": "/lead-scoring",
  leadscore: "/lead-scoring",
  "lead-collaboration": "/lead-collaboration",
  databank: "/databank",
  "lead-scraping": "/lead-scraping",
  "lead-source": "/lead-source",
  "form-keys": "/form-keys",
  geography: "/geography",
  "video-meeting": "/video-meeting",
  "partner-portal": "/partner-portal",
  "mfg-type-master": "/mfg-type-master",
};

const ROUTE_TO_PAGE_ENTRIES = Object.entries(PAGE_ROUTES).sort(
  (a, b) => b[1].length - a[1].length
);

function resolvePageKeyFromPath(pathname) {
  for (const [pageKey, path] of ROUTE_TO_PAGE_ENTRIES) {
    if (pathname === path || pathname.startsWith(path + "/")) {
      return pageKey;
    }
  }
  return null;
}

export function NavigationProvider({ children, initialPage }) {
  const location = useLocation();
  const rrNavigate = useRRNavigate();

  const activePage = useMemo(() => {
    return resolvePageKeyFromPath(location.pathname) || initialPage || "dashboard";
  }, [location.pathname, initialPage]);

  const navigate = useCallback(
    (pageKeyOrPath) => {
      if (!pageKeyOrPath) return;
      if (pageKeyOrPath.startsWith("/")) {
        if (pageKeyOrPath !== location.pathname) {
          rrNavigate(pageKeyOrPath);
        }
        return;
      }

      const path = PAGE_ROUTES[pageKeyOrPath] || `/${pageKeyOrPath}`;
      if (path && path !== location.pathname) {
        rrNavigate(path);
      }
    },
    [rrNavigate, location.pathname]
  );

  const value = useMemo(() => ({ activePage, navigate }), [activePage, navigate]);

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  const rrNavigate = useRRNavigate();
  const location = useLocation();

  if (ctx) {
    return ctx;
  }

  const fallbackActivePage = resolvePageKeyFromPath(location?.pathname || "") || "dashboard";
  const fallbackNavigate = (pageKeyOrPath) => {
    if (!pageKeyOrPath) return;
    if (pageKeyOrPath.startsWith("/")) {
      if (pageKeyOrPath !== location?.pathname) {
        rrNavigate(pageKeyOrPath);
      }
      return;
    }
    const path = PAGE_ROUTES[pageKeyOrPath] || `/${pageKeyOrPath}`;
    if (path && path !== location?.pathname) {
      rrNavigate(path);
    }
  };

  return { activePage: fallbackActivePage, navigate: fallbackNavigate };
}
