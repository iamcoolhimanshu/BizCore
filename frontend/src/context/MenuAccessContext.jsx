import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import API from "../api/api";
import { isAdminOrSuperAdmin, isTokenValid, isRisUser } from "../auth/authUtils";

const MenuAccessContext = createContext({
  loading: false,
  isAdminOrSuper: false,
  permissions: [],
  canViewMenu: () => true,
  canUseAi: () => true,
  canCreate: () => true,
  canEdit: () => true,
  canDelete: () => true,
  canExport: () => true,
  canQuery: () => true,
  canPerformAction: () => true,
  refreshMenuAccess: () => {},
});

const normalizeRoute = (route) => {
  if (!route) return "";
  return String(route).split("?")[0].trim().toLowerCase().replace(/\/+$/, "");
};

export function MenuAccessProvider({ children }) {
  const [permissions, setPermissions] = useState([]);
  const [isAdminOrSuper, setIsAdminOrSuper] = useState(() => isAdminOrSuperAdmin());
  const [loading, setLoading] = useState(false);

  const loadPermissions = useCallback(async () => {
    const clientAdmin = isAdminOrSuperAdmin();
    setIsAdminOrSuper(clientAdmin);

    if (!isTokenValid()) {
      setPermissions([]);
      return;
    }

    if (clientAdmin) {
      setPermissions([]);
      return;
    }

    setLoading(true);
    try {
      const res = await API.get("/fndMenu/my-permissions");
      const data = res.data || {};
      if (data.isAdminOrSuper) {
        setIsAdminOrSuper(true);
        setPermissions([]);
      } else {
        setIsAdminOrSuper(false);
        setPermissions(Array.isArray(data.permissions) ? data.permissions : []);
      }
    } catch {
      // Fail open to avoid locking out users if permissions endpoint is temporarily unreachable
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPermissions();
    const handleUpdate = () => loadPermissions();
    window.addEventListener("menuAccessUpdated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("menuAccessUpdated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [loadPermissions]);

  const permissionIndex = useMemo(() => {
    const byRoute = new Map();
    const byName = new Map();
    for (const p of permissions) {
      const r = normalizeRoute(p.route);
      if (r) byRoute.set(r, p);
      const n = (p.menuItemDesc || "").trim().toLowerCase();
      if (n) byName.set(n, p);
    }
    return { byRoute, byName };
  }, [permissions]);

  const canViewMenu = useCallback(
    (route, menuName) => {
      if (isAdminOrSuper || isAdminOrSuperAdmin()) return true;

      const normRoute = normalizeRoute(route);
      const normName = (menuName || "").trim().toLowerCase();

      // Always keep Menu Access Control strictly hidden from non-admins
      if (normRoute === "/menu-access-control" || normRoute === "/security/menu-access-control") {
        return false;
      }

      let match = normRoute ? permissionIndex.byRoute.get(normRoute) : null;
      if (!match && normName) {
        match = permissionIndex.byName.get(normName);
      }

      // If user is RIS_USERS: HRMS is ON by default from frontend (just like Enterprise is on by default for regular users)
      if (isRisUser()) {
        const isHrms = normRoute.startsWith("/hrms") || 
          normName === "my info" || normName === "time & attendance" || normName === "travel & expenses" || 
          normName === "scrum master" || normName === "my team" || normName === "we are hiring" || 
          normName === "appointment" || normName === "joining letters" || normName === "on joining" || 
          normName === "induction program";

        if (isHrms) {
          if (match && (String(match.status || "").toLowerCase() === "disable" || String(match.mVisible || "").toUpperCase() === "N")) {
            return false;
          }
          return true; // HRMS is ON by default for RIS_USERS from frontend
        }

        // Non-HRMS menus for RIS_USERS: restricted unless explicitly granted in Menu Access Control
        if (!match) return false;
        if (String(match.status || "").toLowerCase() === "disable") return false;
        const vis = String(match.mVisible ?? "N").toUpperCase();
        return vis === "Y" || vis === "TRUE";
      }

      if (!match) return true;
      if (String(match.status || "").toLowerCase() === "disable") return false;
      const vis = String(match.mVisible ?? "Y").toUpperCase();
      return vis === "Y" || vis === "TRUE";
    },
    [isAdminOrSuper, permissionIndex]
  );

  const canUseAi = useCallback(
    (route, menuName) => {
      if (isAdminOrSuper || isAdminOrSuperAdmin()) return true;

      const normRoute = normalizeRoute(route);
      const normName = (menuName || "").trim().toLowerCase();

      let match = normRoute ? permissionIndex.byRoute.get(normRoute) : null;
      if (!match && normName) {
        match = permissionIndex.byName.get(normName);
      }

      if (!match) return true;
      const aiVal = String(match.mAi ?? match.mai ?? match.m_ai ?? "Y").toUpperCase();
      return aiVal === "Y" || aiVal === "TRUE";
    },
    [isAdminOrSuper, permissionIndex]
  );

  const canPerformAction = useCallback(
    (action, route, menuName) => {
      if (isAdminOrSuper || isAdminOrSuperAdmin()) return true;

      const normRoute = normalizeRoute(route);
      const normName = (menuName || "").trim().toLowerCase();

      let match = normRoute ? permissionIndex.byRoute.get(normRoute) : null;
      if (!match && normName) {
        match = permissionIndex.byName.get(normName);
      }

      if (!match) {
        if (isRisUser()) {
          const isHrms = normRoute.startsWith("/hrms") || 
            normName === "my info" || normName === "time & attendance" || normName === "travel & expenses" || 
            normName === "scrum master" || normName === "my team" || normName === "we are hiring" || 
            normName === "appointment" || normName === "joining letters" || normName === "on joining" || 
            normName === "induction program";
          return isHrms;
        }
        return true;
      }

      if (String(match.status || "").toLowerCase() === "disable") return false;

      const act = String(action || "").toLowerCase();
      let flag = "Y";
      if (act === "create") flag = match.mCreate ?? match.mcreate ?? "Y";
      else if (act === "edit") flag = match.mEdit ?? match.medit ?? "Y";
      else if (act === "delete") flag = match.mDelete ?? match.mdelete ?? "N";
      else if (act === "query") flag = match.mQuery ?? match.mquery ?? "Y";
      else if (act === "export") flag = match.mexport ?? match.mExport ?? "Y";
      else if (act === "ai") flag = match.mAi ?? match.mai ?? match.m_ai ?? "Y";

      return String(flag).toUpperCase() === "Y" || String(flag).toUpperCase() === "TRUE";
    },
    [isAdminOrSuper, permissionIndex]
  );

  const canCreate = useCallback((route, name) => canPerformAction("create", route, name), [canPerformAction]);
  const canEdit = useCallback((route, name) => canPerformAction("edit", route, name), [canPerformAction]);
  const canDelete = useCallback((route, name) => canPerformAction("delete", route, name), [canPerformAction]);
  const canExport = useCallback((route, name) => canPerformAction("export", route, name), [canPerformAction]);
  const canQuery = useCallback((route, name) => canPerformAction("query", route, name), [canPerformAction]);

  const value = useMemo(
    () => ({
      loading,
      isAdminOrSuper,
      permissions,
      canViewMenu,
      canUseAi,
      canCreate,
      canEdit,
      canDelete,
      canExport,
      canQuery,
      canPerformAction,
      refreshMenuAccess: loadPermissions,
    }),
    [
      loading,
      isAdminOrSuper,
      permissions,
      canViewMenu,
      canUseAi,
      canCreate,
      canEdit,
      canDelete,
      canExport,
      canQuery,
      canPerformAction,
      loadPermissions,
    ]
  );

  return (
    <MenuAccessContext.Provider value={value}>
      {children}
    </MenuAccessContext.Provider>
  );
}

export function useMenuAccess() {
  return useContext(MenuAccessContext);
}
