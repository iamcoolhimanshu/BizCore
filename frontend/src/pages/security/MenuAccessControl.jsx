import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton,
  Snackbar, Alert, Dialog, DialogContent, TextField,
  Chip, TablePagination, Tooltip, Select, MenuItem,
  FormControl, CircularProgress, Collapse, InputAdornment,
  Autocomplete,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import SecurityIcon from "@mui/icons-material/Security";
import SearchIcon from "@mui/icons-material/Search";
import SyncIcon from "@mui/icons-material/Sync";
import SaveIcon from "@mui/icons-material/Save";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import AppsIcon from "@mui/icons-material/Apps";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SubdirectoryArrowRightIcon from "@mui/icons-material/SubdirectoryArrowRight";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import BlockIcon from "@mui/icons-material/Block";
import PersonIcon from "@mui/icons-material/Person";
import GroupsIcon from "@mui/icons-material/Groups";
import API from "../../api/api";
import { isAdminOrSuperAdmin } from "../../auth/authUtils";
import { buildAllApplicationMenus } from "../../config/appMenuRegistry";
import UserMenuAccessTab from "./UserMenuAccessTab";

const GRAD = "linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #2563EB 100%)";

const PERM_COLS = [
  { key: "mVisible", label: "View" },
  { key: "mCreate", label: "Create" },
  { key: "mEdit", label: "Edit" },
  { key: "mDelete", label: "Delete" },
  { key: "mQuery", label: "Query" },
  { key: "mexport", label: "Export" },
  { key: "mAi", label: "AI" },
];

const Y = "Y";
const N = "N";

const BLANK_MENU = {
  menuItemDesc: "",
  moduleName: "",
  main_menu_action_name: "",
  main_menu_icon_name: "",
  itemSeq: "",
  menuId: 0,
  status: "Enable",
};

const PermCheck = ({ checked, onChange, isViewCol, isAiCol }) => (
  <Box
    onClick={onChange}
    sx={{
      width: 22,
      height: 22,
      borderRadius: "6px",
      cursor: "pointer",
      border: checked
        ? `2px solid ${isViewCol ? "#1D4ED8" : isAiCol ? "#7C3AED" : "#0F766E"}`
        : "2px solid #CBD5E1",
      background: checked
        ? isViewCol
          ? "linear-gradient(135deg, #2563EB, #3B82F6)"
          : isAiCol
          ? "linear-gradient(135deg, #7C3AED, #A855F7)"
          : "linear-gradient(135deg, #0D9488, #14B8A6)"
        : "#FFFFFF",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "all 0.15s ease",
      boxShadow: checked
        ? isAiCol
          ? "0 2px 6px rgba(124, 58, 237, 0.28)"
          : isViewCol
          ? "0 2px 6px rgba(37,99,235,0.22)"
          : "0 2px 6px rgba(13,148,136,0.22)"
        : "none",
      "&:hover": {
        borderColor: isViewCol ? "#2563EB" : isAiCol ? "#7C3AED" : "#0F766E",
        transform: "scale(1.1)",
      },
    }}
  >
    {checked && (
      <svg width="12" height="12" viewBox="0 0 11 11" fill="none">
        <path
          d="M2 5.5L4.5 8L9 3"
          stroke="#fff"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
  </Box>
);

const getFieldVal = (row, permKey) => {
  if (!row) return undefined;
  if (row[permKey] !== undefined && row[permKey] !== null) return row[permKey];
  if (permKey === "mAi") {
    if (row.mai !== undefined && row.mai !== null) return row.mai;
    if (row.m_ai !== undefined && row.m_ai !== null) return row.m_ai;
  }
  const lower = permKey[0] + permKey[1].toLowerCase() + permKey.slice(2);
  return row[lower];
};

const normalizePerm = (val, fallback = Y) => {
  if (val === undefined || val === null || val === "") return fallback;
  const s = String(val).toUpperCase();
  return s === "Y" || s === "TRUE" ? Y : N;
};

export default function MenuAccessControl() {
  const isAdmin = isAdminOrSuperAdmin();

  const [accessMode, setAccessMode] = useState("role"); // "role" | "user"
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [allRootMenus, setAllRootMenus] = useState([]);
  const [roleAccessMap, setRoleAccessMap] = useState({}); // { menuItemId: GrpMenuAccess }
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [savingPerms, setSavingPerms] = useState(false);

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [visFilter, setVisFilter] = useState("ALL"); // ALL | VISIBLE | HIDDEN
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(15);
  const [expandedRows, setExpandedRows] = useState({});

  const [pendingChanges, setPendingChanges] = useState({}); // { menuItemId: { mVisible, mCreate, ... } }
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });

  // Menu CRUD modal state (560px 2x2 grid)
  const [menuDialog, setMenuDialog] = useState({ open: false, mode: "add", row: null });
  const [menuForm, setMenuForm] = useState(BLANK_MENU);
  const [savingMenu, setSavingMenu] = useState(false);

  // Delete confirmation modal state
  const [delConfirm, setDelConfirm] = useState({ open: false, row: null, deleting: false });

  const show = (msg, type = "success") => setNotify({ open: true, msg, type });

  const appCatalog = useMemo(() => buildAllApplicationMenus(), []);

  // Load roles
  const loadRoles = useCallback(async () => {
    try {
      const res = await API.get("/api/getAllUsrGrp");
      const items = Array.isArray(res.data) ? res.data : res.data?.items || [];
      const hasSuperAdmin = items.some((r) =>
        (r.groupName || "").toLowerCase().includes("super")
      );
      let list = [...items];
      // Ensure RIS_USERS is always present in the role list
      const hasRis = list.some((r) =>
        (r.groupName || "").trim().toUpperCase() === "RIS_USERS"
      );
      if (!hasRis) {
        list.push({ usrGrp: "RIS_USERS", groupName: "RIS_USERS" });
      }
      const finalRoles = hasSuperAdmin
        ? list
        : [{ usrGrp: "SUPER_ADMIN", groupName: "Super Admin (Full Access)", isVirtual: true }, ...list];
      setRoles(finalRoles);
      if (finalRoles.length > 0 && !selectedRole) {
        const nonAdmin = finalRoles.find(
          (r) => !r.isVirtual && !["admin", "super admin", "superadmin"].includes((r.groupName || "").toLowerCase())
        );
        setSelectedRole(String((nonAdmin || finalRoles[0]).usrGrp));
      }
    } catch {
      const fallbackRoles = [
        { usrGrp: "SUPER_ADMIN", groupName: "Super Admin (Full Access)", isVirtual: true },
        { usrGrp: "1", groupName: "Admin" },
        { usrGrp: "2", groupName: "User" },
        { usrGrp: "RIS_USERS", groupName: "RIS_USERS" }
      ];
      setRoles(fallbackRoles);
      if (!selectedRole) setSelectedRole("RIS_USERS");
      show("Loaded roles catalog", "info");
    }
  }, [selectedRole]);

  const isVirtualSuperAdmin = selectedRole === "SUPER_ADMIN";

  // Load all menus + role access (supports silent background refresh)
  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [menusRes, accessRes] = await Promise.all([
          API.get("/api1/submenu1"),
          selectedRole && selectedRole !== "SUPER_ADMIN"
            ? API.get(`/api1/getusracces1/${selectedRole}`)
            : Promise.resolve({ data: [] }),
        ]);

        const menus = Array.isArray(menusRes.data) ? menusRes.data : [];
        setAllRootMenus(menus);

        const accessList = Array.isArray(accessRes.data) ? accessRes.data : [];
        const map = {};
        for (const a of accessList) {
          const mid = a.menuItemId?.menuItemId ?? a.menuItemId;
          if (mid != null) map[String(mid)] = a;
        }
        setRoleAccessMap(map);
        setPendingChanges({});
      } catch {
        show("Failed to load menus & permissions", "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [selectedRole]
  );

  useEffect(() => {
    if (isAdmin) loadRoles();
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && selectedRole) loadData(false);
  }, [isAdmin, selectedRole, loadData]);

  // Flat list of all menus in DB (root + subMenus)
  const flatDbMenus = useMemo(() => {
    const out = [];
    for (const m of allRootMenus) {
      out.push(m);
      if (Array.isArray(m.subMenus)) {
        for (const s of m.subMenus) out.push(s);
      }
    }
    return out;
  }, [allRootMenus]);

  // Detect how many app catalog menus are missing from SEC_MENU_DET
  const missingAppMenusCount = useMemo(() => {
    if (flatDbMenus.length === 0) return appCatalog.length;
    const existingRoutes = new Set(
      flatDbMenus
        .map((m) => (m.main_menu_action_name || "").trim().toLowerCase())
        .filter(Boolean)
    );
    const existingNames = new Set(
      flatDbMenus
        .map((m) => (m.menuItemDesc || "").trim().toLowerCase())
        .filter(Boolean)
    );
    return appCatalog.filter((c) => {
      const r = (c.main_menu_action_name || "").trim().toLowerCase();
      const n = (c.menuItemDesc || "").trim().toLowerCase();
      return !(r && existingRoutes.has(r)) && !existingNames.has(n);
    }).length;
  }, [flatDbMenus, appCatalog]);

  // Sync all application menus into SEC_MENU_DET
  const handleSyncAppMenus = async () => {
    setSyncing(true);
    try {
      const res = await API.post("/api1/sync-app-menus", appCatalog);
      const { created = 0, existing = 0 } = res.data || {};
      show(`Synced application menus: ${created} added, ${existing} already present`);
      await loadData(true);
    } catch {
      show("Failed to sync application menus", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Permission helpers
  const getEffectivePerms = useCallback(
    (menuItemId) => {
      const idStr = String(menuItemId);
      if (pendingChanges[idStr]) return pendingChanges[idStr];
      const acc = roleAccessMap[idStr];
      if (!acc) {
        return {
          mVisible: Y,
          mCreate: Y,
          mEdit: Y,
          mDelete: Y,
          mQuery: Y,
          mexport: Y,
          mAi: Y,
        };
      }
      return {
        mVisible: normalizePerm(getFieldVal(acc, "mVisible"), Y),
        mCreate: normalizePerm(getFieldVal(acc, "mCreate"), Y),
        mEdit: normalizePerm(getFieldVal(acc, "mEdit"), Y),
        mDelete: normalizePerm(getFieldVal(acc, "mDelete"), Y),
        mQuery: normalizePerm(getFieldVal(acc, "mQuery"), Y),
        mexport: normalizePerm(getFieldVal(acc, "mexport"), Y),
        mAi: normalizePerm(getFieldVal(acc, "mAi"), Y),
      };
    },
    [pendingChanges, roleAccessMap]
  );

  const togglePerm = (menuItemId, permKey) => {
    if (isVirtualSuperAdmin) {
      show("Super Admin always has full unrestricted access", "info");
      return;
    }
    const idStr = String(menuItemId);
    const current = getEffectivePerms(idStr);
    const nextVal = current[permKey] === Y ? N : Y;
    setPendingChanges((prev) => ({
      ...prev,
      [idStr]: {
        ...current,
        [permKey]: nextVal,
      },
    }));
  };

  const handleBulkVisibility = (targetVal) => {
    const updates = {};
    for (const m of filteredRows) {
      const idStr = String(m.menuItemId);
      const cur = getEffectivePerms(idStr);
      updates[idStr] = { ...cur, mVisible: targetVal };
      if (Array.isArray(m.subMenus)) {
        for (const sub of m.subMenus) {
          const sid = String(sub.menuItemId);
          updates[sid] = { ...getEffectivePerms(sid), mVisible: targetVal };
        }
      }
    }
    setPendingChanges((prev) => ({ ...prev, ...updates }));
  };

  const handleSavePermissions = async () => {
    const entries = Object.entries(pendingChanges);
    if (entries.length === 0) {
      show("No pending permission changes", "info");
      return;
    }
    setSavingPerms(true);
    try {
      const payload = entries.map(([menuItemId, perms]) => ({
        gmenuid: Number(menuItemId),
        ...perms,
      }));
      await API.put(`/api1/bulk-upsert-access/${selectedRole}`, payload);
      show(`Saved permissions for ${entries.length} menu(s)`);
      window.dispatchEvent(new Event("menuAccessUpdated"));
      await loadData(true);
    } catch {
      show("Failed to save permissions", "error");
    } finally {
      setSavingPerms(false);
    }
  };

  // Module filter options
  const moduleOptions = useMemo(() => {
    const set = new Set();
    for (const m of allRootMenus) {
      if (m.moduleName && m.moduleName.trim()) set.add(m.moduleName.trim());
    }
    return ["ALL", ...Array.from(set).sort()];
  }, [allRootMenus]);

  // Filtered root rows
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRootMenus.filter((m) => {
      if (moduleFilter !== "ALL" && (m.moduleName || "").trim() !== moduleFilter) return false;

      const perms = getEffectivePerms(m.menuItemId);
      if (visFilter === "VISIBLE" && perms.mVisible !== Y) return false;
      if (visFilter === "HIDDEN" && perms.mVisible !== N) return false;

      if (!q) return true;
      const matchesSelf =
        (m.menuItemDesc || "").toLowerCase().includes(q) ||
        (m.moduleName || "").toLowerCase().includes(q) ||
        (m.main_menu_action_name || "").toLowerCase().includes(q);
      const matchesSub = (m.subMenus || []).some(
        (s) =>
          (s.menuItemDesc || "").toLowerCase().includes(q) ||
          (s.main_menu_action_name || "").toLowerCase().includes(q)
      );
      return matchesSelf || matchesSub;
    });
  }, [allRootMenus, moduleFilter, visFilter, search, getEffectivePerms]);

  const paged = filteredRows.slice(page * rpp, page * rpp + rpp);
  const hasPending = Object.keys(pendingChanges).length > 0;

  // KPI metrics
  const kpiStats = useMemo(() => {
    let visibleCount = 0;
    let hiddenCount = 0;
    for (const m of flatDbMenus) {
      const p = getEffectivePerms(m.menuItemId);
      if (p.mVisible === Y && m.status !== "Disable") visibleCount++;
      else hiddenCount++;
    }
    return {
      total: flatDbMenus.length,
      visible: visibleCount,
      hidden: hiddenCount,
      rolesCount: roles.length,
    };
  }, [flatDbMenus, getEffectivePerms, roles.length]);

  // Menu CRUD handlers
  const openAddMenu = (parentMenu = null) => {
    setMenuForm({
      ...BLANK_MENU,
      menuId: parentMenu ? parentMenu.menuItemId : 0,
      moduleName: parentMenu ? parentMenu.moduleName || "" : "",
      itemSeq: String(flatDbMenus.length + 1),
    });
    setMenuDialog({ open: true, mode: "add", row: null });
  };

  const openEditMenu = (row) => {
    setMenuForm({
      menuItemDesc: row.menuItemDesc || "",
      moduleName: row.moduleName || "",
      main_menu_action_name: row.main_menu_action_name || "",
      main_menu_icon_name: row.main_menu_icon_name || "",
      itemSeq: row.itemSeq != null ? String(row.itemSeq) : "",
      menuId: row.menuId || 0,
      status: row.status || "Enable",
    });
    setMenuDialog({ open: true, mode: "edit", row });
  };

  const handleSaveMenu = async () => {
    if (!menuForm.menuItemDesc.trim()) {
      show("Menu Name is required", "error");
      return;
    }
    setSavingMenu(true);
    const payload = {
      menuItemDesc: menuForm.menuItemDesc.trim(),
      moduleName: menuForm.moduleName.trim() || "General",
      main_menu_action_name: menuForm.main_menu_action_name.trim(),
      main_menu_icon_name: menuForm.main_menu_icon_name.trim(),
      itemSeq: menuForm.itemSeq ? Number(menuForm.itemSeq) : 1,
      menuId: Number(menuForm.menuId) || 0,
      status: menuForm.status || "Enable",
    };

    try {
      if (menuDialog.mode === "add") {
        await API.post("/api1/Sec_menuDet", payload);
        show("Menu created successfully");
      } else {
        await API.put(`/api1/submenu1/${menuDialog.row.menuItemId}`, payload);
        show("Menu updated successfully");
      }
      setMenuDialog({ open: false, mode: "add", row: null });
      window.dispatchEvent(new Event("menuAccessUpdated"));
      await loadData(true);
    } catch {
      show("Failed to save menu", "error");
    } finally {
      setSavingMenu(false);
    }
  };

  const handleDeleteMenu = async () => {
    if (!delConfirm.row) return;
    setDelConfirm((p) => ({ ...p, deleting: true }));
    try {
      await API.delete(`/api1/menu/${delConfirm.row.menuItemId}`);
      show("Menu deleted successfully");
      setDelConfirm({ open: false, row: null, deleting: false });
      window.dispatchEvent(new Event("menuAccessUpdated"));
      await loadData(true);
    } catch {
      show("Failed to delete menu", "error");
      setDelConfirm((p) => ({ ...p, deleting: false }));
    }
  };

  const toggleExpand = (id) => {
    setExpandedRows((p) => ({ ...p, [id]: !p[id] }));
  };

  if (!isAdmin) {
    return (
      <Box
        className="tms-root"
        sx={{
          minHeight: "85vh",
          width: "100%",
          maxWidth: "100%",
          background: "#F8FAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 3,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 5,
            borderRadius: "20px",
            textAlign: "center",
            border: "1.5px solid #FECACA",
            background: "#FEF2F2",
            maxWidth: 460,
          }}
        >
          <SecurityIcon sx={{ fontSize: 56, color: "#EF4444", mb: 2 }} />
          <Typography sx={{ fontSize: 20, fontWeight: 800, color: "#1E293B", mb: 1 }}>
            Access Restricted
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#64748B" }}>
            Menu Access Control is strictly restricted to Super Admin and Admin accounts.
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      className="tms-root"
      sx={{
        p: { xs: 2, sm: 3 },
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        minHeight: "100vh",
        background: "#F1F5F9",
      }}
    >
      {/* Aurora Header Banner */}
      <Paper
        elevation={0}
        sx={{
          background: GRAD,
          borderRadius: "18px",
          p: { xs: 2.5, md: 3 },
          mb: 2.5,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: "14px",
              background: "rgba(255,255,255,0.14)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AdminPanelSettingsIcon sx={{ fontSize: 28, color: "#fff" }} />
          </Box>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Typography sx={{ fontSize: { xs: 20, md: 23 }, fontWeight: 900, letterSpacing: "-0.01em" }}>
                Menu Access Control
              </Typography>
              <Chip
                label="Admin & Super Admin Only"
                size="small"
                sx={{
                  background: "rgba(255,255,255,0.16)",
                  color: "#E0F2FE",
                  fontWeight: 700,
                  fontSize: 11,
                  height: 22,
                  border: "1px solid rgba(255,255,255,0.25)",
                }}
              />
            </Box>
            <Typography sx={{ fontSize: 13, color: "rgba(255,255,255,0.78)", mt: 0.4 }}>
              Manage all application menus, CRUD, and role-based visibility & action permissions
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            startIcon={syncing ? <CircularProgress size={15} sx={{ color: "#fff" }} /> : <SyncIcon />}
            onClick={handleSyncAppMenus}
            disabled={syncing}
            variant="outlined"
            sx={{
              textTransform: "none",
              borderRadius: "10px",
              color: "#fff",
              borderColor: "rgba(255,255,255,0.35)",
              background: "rgba(255,255,255,0.1)",
              fontWeight: 700,
              fontSize: 13,
              px: 2,
              height: 40,
              "&:hover": {
                background: "rgba(255,255,255,0.2)",
                borderColor: "#fff",
              },
            }}
          >
            {syncing ? "Syncing..." : `Sync All App Menus${missingAppMenusCount > 0 ? ` (${missingAppMenusCount} new)` : ""}`}
          </Button>
          <Button
            startIcon={<AddIcon />}
            onClick={() => openAddMenu(null)}
            variant="contained"
            sx={{
              textTransform: "none",
              borderRadius: "10px",
              background: "#FFFFFF",
              color: "#1E3A8A",
              fontWeight: 800,
              fontSize: 13,
              px: 2.2,
              height: 40,
              boxShadow: "0 4px 14px rgba(0,0,0,0.18)",
              "&:hover": { background: "#EFF6FF" },
            }}
          >
            + New Menu
          </Button>
        </Box>
      </Paper>

      {/* Capsule Mode Switcher: Role-Based vs User-Specific Access */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            p: "4px",
            borderRadius: "12px",
            background: "#FFFFFF",
            border: "1.5px solid #E2E8F0",
            boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
          }}
        >
          <Button
            size="small"
            startIcon={<GroupsIcon sx={{ fontSize: 17 }} />}
            onClick={() => setAccessMode("role")}
            sx={{
              textTransform: "none",
              borderRadius: "9px",
              px: 2.2,
              py: 0.8,
              fontSize: 13,
              fontWeight: 800,
              background: accessMode === "role" ? "linear-gradient(135deg, #1E3A8A, #2563EB)" : "transparent",
              color: accessMode === "role" ? "#FFFFFF" : "#64748B",
              boxShadow: accessMode === "role" ? "0 3px 10px rgba(37,99,235,0.28)" : "none",
              "&:hover": {
                background: accessMode === "role" ? "linear-gradient(135deg, #1E3A8A, #2563EB)" : "#F8FAFC",
              },
            }}
          >
            Role-Based Access
          </Button>
          <Button
            size="small"
            startIcon={<PersonIcon sx={{ fontSize: 17 }} />}
            onClick={() => setAccessMode("user")}
            sx={{
              textTransform: "none",
              borderRadius: "9px",
              px: 2.2,
              py: 0.8,
              fontSize: 13,
              fontWeight: 800,
              background: accessMode === "user" ? "linear-gradient(135deg, #4F46E5, #7C3AED)" : "transparent",
              color: accessMode === "user" ? "#FFFFFF" : "#64748B",
              boxShadow: accessMode === "user" ? "0 3px 10px rgba(79,70,229,0.28)" : "none",
              "&:hover": {
                background: accessMode === "user" ? "linear-gradient(135deg, #4F46E5, #7C3AED)" : "#F8FAFC",
              },
            }}
          >
            User-Specific Access
          </Button>
        </Box>
        <Typography sx={{ fontSize: 12.5, color: "#64748B", fontWeight: 600 }}>
          {accessMode === "role"
            ? "Managing role-wide default permissions & menu catalog"
            : "Managing individual user overrides (ALLOW / DENY / INHERIT) — overrides apply only to the selected user"}
        </Typography>
      </Box>

      {accessMode === "user" ? (
        <UserMenuAccessTab allRootMenus={allRootMenus} onNotify={show} />
      ) : (
        <>

      {/* Missing App Menus Prompt Banner */}
      {missingAppMenusCount > 0 && (
        <Paper
          elevation={0}
          sx={{
            mb: 2.5,
            px: 2.5,
            py: 1.5,
            borderRadius: "14px",
            border: "1.5px solid #FCD34D",
            background: "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <WarningAmberIcon sx={{ color: "#D97706", fontSize: 22 }} />
            <Box>
              <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#92400E" }}>
                {missingAppMenusCount} application menu(s) are not yet registered in Menu Access Control
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#B45309" }}>
                Click "Sync All App Menus" to automatically import every module & setup menu so nothing is missed.
              </Typography>
            </Box>
          </Box>
          <Button
            size="small"
            variant="contained"
            startIcon={syncing ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : <SyncIcon />}
            onClick={handleSyncAppMenus}
            disabled={syncing}
            sx={{
              textTransform: "none",
              borderRadius: "9px",
              background: "#D97706",
              fontWeight: 700,
              fontSize: 12.5,
              "&:hover": { background: "#B45309" },
            }}
          >
            Sync Now
          </Button>
        </Paper>
      )}

      {/* 4-Card KPI Ribbon */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 2,
          mb: 2.5,
        }}
      >
        {[
          {
            label: "Total App Menus",
            value: kpiStats.total,
            icon: <AppsIcon sx={{ fontSize: 22, color: "#2563EB" }} />,
            bg: "#EFF6FF",
            border: "#BFDBFE",
            accent: "#1D4ED8",
          },
          {
            label: "Visible to Role",
            value: kpiStats.visible,
            icon: <VisibilityIcon sx={{ fontSize: 22, color: "#059669" }} />,
            bg: "#ECFDF5",
            border: "#A7F3D0",
            accent: "#047857",
          },
          {
            label: "Hidden / Restricted",
            value: kpiStats.hidden,
            icon: <VisibilityOffIcon sx={{ fontSize: 22, color: "#DC2626" }} />,
            bg: "#FEF2F2",
            border: "#FECACA",
            accent: "#B91C1C",
          },
          {
            label: "Active Roles",
            value: kpiStats.rolesCount,
            icon: <SecurityIcon sx={{ fontSize: 22, color: "#7C3AED" }} />,
            bg: "#F5F3FF",
            border: "#DDD6FE",
            accent: "#6D28D9",
          },
        ].map((k) => (
          <Paper
            key={k.label}
            elevation={0}
            sx={{
              p: 2,
              borderRadius: "14px",
              background: "#fff",
              border: `1.5px solid ${k.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                {k.label}
              </Typography>
              <Typography sx={{ fontSize: 26, fontWeight: 900, color: k.accent, mt: 0.3, lineHeight: 1.1 }}>
                {k.value}
              </Typography>
            </Box>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "12px",
                background: k.bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {k.icon}
            </Box>
          </Paper>
        ))}
      </Box>

      {/* Toolbar & Filter Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: "14px",
          border: "1.5px solid #E2E8F0",
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", flex: 1 }}>
          {/* Role Selector */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
              For Role:
            </Typography>
            <FormControl size="small">
              <Select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  setPage(0);
                }}
                sx={{
                  minWidth: 180,
                  height: 38,
                  borderRadius: "10px",
                  fontSize: 13.5,
                  fontWeight: 700,
                  background: "#F8FAFC",
                }}
              >
                {roles.map((r) => {
                  const isRis = (r.groupName || "").toUpperCase() === "RIS_USERS";
                  return (
                    <MenuItem
                      key={r.usrGrp}
                      value={String(r.usrGrp)}
                      sx={{
                        fontSize: 13.5,
                        fontWeight: isRis ? 800 : 600,
                        color: isRis ? "#2563EB" : "inherit",
                      }}
                    >
                      {r.groupName || `Role ${r.usrGrp}`}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </Box>

          {/* Search */}
          <TextField
            size="small"
            placeholder="Search by menu name, route, or module..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            sx={{
              minWidth: 250,
              flex: 1,
              maxWidth: 340,
              "& .MuiOutlinedInput-root": { height: 38, borderRadius: "10px", fontSize: 13.5 },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: "#94A3B8" }} />
                </InputAdornment>
              ),
            }}
          />

          {/* Searchable Module Filter */}
          <Autocomplete
            size="small"
            options={moduleOptions}
            value={moduleFilter}
            onChange={(_, newVal) => {
              setModuleFilter(newVal || "ALL");
              setPage(0);
            }}
            getOptionLabel={(opt) => (opt === "ALL" ? "All Modules" : opt)}
            disableClearable
            sx={{ minWidth: 210 }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Search module..."
                sx={{
                  "& .MuiOutlinedInput-root": {
                    height: 38,
                    borderRadius: "10px",
                    fontSize: 13,
                    background: "#fff",
                  },
                }}
              />
            )}
          />

          {/* Visibility Filter */}
          <FormControl size="small">
            <Select
              value={visFilter}
              onChange={(e) => {
                setVisFilter(e.target.value);
                setPage(0);
              }}
              sx={{ minWidth: 140, height: 38, borderRadius: "10px", fontSize: 13 }}
            >
              <MenuItem value="ALL" sx={{ fontSize: 13 }}>All Visibility</MenuItem>
              <MenuItem value="VISIBLE" sx={{ fontSize: 13 }}>Visible Only</MenuItem>
              <MenuItem value="HIDDEN" sx={{ fontSize: 13 }}>Hidden Only</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Quick Actions + Save */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Tooltip title="Grant View to all filtered menus">
            <Button
              size="small"
              variant="outlined"
              startIcon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
              onClick={() => handleBulkVisibility(Y)}
              sx={{
                textTransform: "none",
                borderRadius: "9px",
                fontSize: 12.5,
                fontWeight: 700,
                borderColor: "#BBF7D0",
                color: "#15803D",
                background: "#F0FDF4",
                "&:hover": { background: "#DCFCE7", borderColor: "#86EFAC" },
              }}
            >
              Show All
            </Button>
          </Tooltip>
          <Tooltip title="Hide all filtered menus from this role">
            <Button
              size="small"
              variant="outlined"
              startIcon={<BlockIcon sx={{ fontSize: 16 }} />}
              onClick={() => handleBulkVisibility(N)}
              sx={{
                textTransform: "none",
                borderRadius: "9px",
                fontSize: 12.5,
                fontWeight: 700,
                borderColor: "#FECACA",
                color: "#DC2626",
                background: "#FEF2F2",
                "&:hover": { background: "#FEE2E2", borderColor: "#FCA5A5" },
              }}
            >
              Hide All
            </Button>
          </Tooltip>
          <Tooltip title="Refresh">
            <IconButton
              onClick={() => loadData(false)}
              sx={{ border: "1.5px solid #E2E8F0", borderRadius: "10px", width: 38, height: 38 }}
            >
              <RefreshIcon sx={{ fontSize: 18, color: "#64748B" }} />
            </IconButton>
          </Tooltip>
          <Button
            startIcon={savingPerms ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : <SaveIcon />}
            onClick={handleSavePermissions}
            disabled={savingPerms || !hasPending || isVirtualSuperAdmin}
            variant="contained"
            sx={{
              textTransform: "none",
              borderRadius: "10px",
              height: 38,
              px: 2.2,
              fontWeight: 700,
              fontSize: 13,
              background: hasPending
                ? "linear-gradient(135deg, #059669, #10B981)"
                : "#CBD5E1",
              boxShadow: hasPending ? "0 4px 12px rgba(16,185,129,0.3)" : "none",
              "&:hover": {
                background: hasPending ? "linear-gradient(135deg, #047857, #059669)" : "#CBD5E1",
              },
            }}
          >
            Save Changes {hasPending ? `(${Object.keys(pendingChanges).length})` : ""}
          </Button>
        </Box>
      </Paper>

      {/* Main Data Table */}
      <Paper elevation={0} sx={{ borderRadius: "16px", border: "1.5px solid #E2E8F0", overflow: "hidden", background: "#fff" }}>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
            <CircularProgress sx={{ color: "#2563EB" }} />
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ background: "#F8FAFC" }}>
                  <TableCell sx={{ width: 40, px: 1, borderBottom: "1.5px solid #E2E8F0" }} />
                  <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#64748B", textTransform: "uppercase", py: 1.5, px: 1.5, borderBottom: "1.5px solid #E2E8F0", width: 55 }}>
                    #
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#64748B", textTransform: "uppercase", py: 1.5, px: 2, borderBottom: "1.5px solid #E2E8F0" }}>
                    Menu Item & Route
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#64748B", textTransform: "uppercase", py: 1.5, px: 1.5, borderBottom: "1.5px solid #E2E8F0" }}>
                    Module
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#64748B", textTransform: "uppercase", py: 1.5, px: 1.5, borderBottom: "1.5px solid #E2E8F0" }}>
                    Status
                  </TableCell>
                  {PERM_COLS.map((c) => (
                    <TableCell
                      key={c.key}
                      sx={{
                        fontWeight: 700,
                        fontSize: 12,
                        color: c.key === "mVisible" ? "#1D4ED8" : "#64748B",
                        textTransform: "uppercase",
                        py: 1.5,
                        px: 1.2,
                        borderBottom: "1.5px solid #E2E8F0",
                        textAlign: "center",
                      }}
                    >
                      {c.label}
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#64748B", textTransform: "uppercase", py: 1.5, px: 2, borderBottom: "1.5px solid #E2E8F0", textAlign: "right" }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paged.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} sx={{ textAlign: "center", py: 7 }}>
                      <SecurityIcon sx={{ fontSize: 44, color: "#CBD5E1", mb: 1, display: "block", mx: "auto" }} />
                      <Typography sx={{ fontSize: 15, color: "#475569", fontWeight: 700 }}>
                        No menus found
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: "#94A3B8", mt: 0.5, mb: 2 }}>
                        Sync your application menus or add a new menu item.
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => openAddMenu(null)}
                        sx={{ textTransform: "none", borderRadius: "10px", background: GRAD, fontWeight: 700 }}
                      >
                        + Create First Menu
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  paged.map((row, idx) => {
                    const idStr = String(row.menuItemId);
                    const subMenus = Array.isArray(row.subMenus) ? row.subMenus : [];
                    const isPending = !!pendingChanges[idStr];
                    const perms = getEffectivePerms(idStr);
                    const isEnabled = row.status !== "Disable";

                    return (
                      <React.Fragment key={idStr}>
                        <TableRow
                          sx={{
                            background: isPending ? "#FFFBEB" : "transparent",
                            "&:hover": { background: isPending ? "#FEF3C7" : "#F8FAFC" },
                            borderBottom: expandedRows[idStr] ? "none" : "1px solid #E2E8F0",
                          }}
                        >
                          <TableCell sx={{ px: 1 }}>
                            {subMenus.length > 0 && (
                              <IconButton size="small" onClick={() => toggleExpand(idStr)}>
                                {expandedRows[idStr] ? (
                                  <KeyboardArrowDownIcon sx={{ fontSize: 18, color: "#2563EB" }} />
                                ) : (
                                  <KeyboardArrowRightIcon sx={{ fontSize: 18, color: "#64748B" }} />
                                )}
                              </IconButton>
                            )}
                          </TableCell>
                          <TableCell sx={{ px: 1.5, py: 1.3 }}>
                            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#64748B", fontFamily: "monospace" }}>
                              {page * rpp + idx + 1}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ px: 2, py: 1.3 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                              <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#1E293B" }}>
                                {row.menuItemDesc}
                              </Typography>
                              {subMenus.length > 0 && (
                                <Chip
                                  label={`${subMenus.length} sub`}
                                  size="small"
                                  sx={{ height: 20, fontSize: 11, fontWeight: 700, background: "#EFF6FF", color: "#2563EB" }}
                                />
                              )}
                            </Box>
                            {row.main_menu_action_name && (
                              <Typography sx={{ fontSize: 11.5, color: "#64748B", fontFamily: "monospace", mt: 0.2 }}>
                                {row.main_menu_action_name}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ px: 1.5, py: 1.3 }}>
                            <Chip
                              label={row.moduleName || "General"}
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: 11,
                                fontWeight: 700,
                                background: "#F1F5F9",
                                color: "#334155",
                                border: "1px solid #E2E8F0",
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ px: 1.5, py: 1.3 }}>
                            <Chip
                              label={isEnabled ? "Enable" : "Disable"}
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: 11,
                                fontWeight: 700,
                                background: isEnabled ? "#DCFCE7" : "#FEE2E2",
                                color: isEnabled ? "#15803D" : "#DC2626",
                                border: `1px solid ${isEnabled ? "#BBF7D0" : "#FECACA"}`,
                              }}
                            />
                          </TableCell>
                          {PERM_COLS.map((c) => (
                            <TableCell key={c.key} sx={{ px: 1.2, py: 1.3, textAlign: "center" }}>
                              <Box sx={{ display: "flex", justifyContent: "center" }}>
                                <PermCheck
                                  checked={perms[c.key] === Y}
                                  onChange={() => togglePerm(idStr, c.key)}
                                  isViewCol={c.key === "mVisible"}
                                  isAiCol={c.key === "mAi"}
                                />
                              </Box>
                            </TableCell>
                          ))}
                          <TableCell sx={{ px: 2, py: 1.3, textAlign: "right", whiteSpace: "nowrap" }}>
                            <Tooltip title="Add Sub-Menu">
                              <IconButton size="small" onClick={() => openAddMenu(row)} sx={{ color: "#0D9488", "&:hover": { background: "#F0FDFA" } }}>
                                <AddIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit Menu">
                              <IconButton size="small" onClick={() => openEditMenu(row)} sx={{ color: "#2563EB", "&:hover": { background: "#EFF6FF" } }}>
                                <EditIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Menu">
                              <IconButton size="small" onClick={() => setDelConfirm({ open: true, row, deleting: false })} sx={{ color: "#DC2626", "&:hover": { background: "#FEF2F2" } }}>
                                <DeleteIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>

                        {/* Sub-menus */}
                        {subMenus.length > 0 && (
                          <TableRow>
                            <TableCell colSpan={12} sx={{ p: 0, border: 0 }}>
                              <Collapse in={!!expandedRows[idStr]} timeout="auto" unmountOnExit>
                                <Box sx={{ mx: 3, my: 1, borderRadius: "12px", border: "1px solid #BFDBFE", background: "#F8FAFF", overflow: "hidden" }}>
                                  <Table size="small">
                                    <TableBody>
                                      {subMenus.map((sub) => {
                                        const subId = String(sub.menuItemId);
                                        const subPerms = getEffectivePerms(subId);
                                        const subPending = !!pendingChanges[subId];
                                        const subEnabled = sub.status !== "Disable";
                                        return (
                                          <TableRow key={subId} sx={{ background: subPending ? "#FFFBEB" : "transparent", borderBottom: "1px solid #E0E7FF" }}>
                                            <TableCell sx={{ width: 40, px: 1 }} />
                                            <TableCell sx={{ px: 2, py: 1 }}>
                                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <SubdirectoryArrowRightIcon sx={{ fontSize: 16, color: "#3B82F6" }} />
                                                <Box>
                                                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#334155" }}>
                                                    {sub.menuItemDesc}
                                                  </Typography>
                                                  {sub.main_menu_action_name && (
                                                    <Typography sx={{ fontSize: 11, color: "#64748B", fontFamily: "monospace" }}>
                                                      {sub.main_menu_action_name}
                                                    </Typography>
                                                  )}
                                                </Box>
                                              </Box>
                                            </TableCell>
                                            <TableCell sx={{ px: 1.5, py: 1 }}>
                                              <Chip
                                                label={subEnabled ? "Enable" : "Disable"}
                                                size="small"
                                                sx={{
                                                  height: 20,
                                                  fontSize: 10.5,
                                                  fontWeight: 700,
                                                  background: subEnabled ? "#DCFCE7" : "#FEE2E2",
                                                  color: subEnabled ? "#15803D" : "#DC2626",
                                                }}
                                              />
                                            </TableCell>
                                            {PERM_COLS.map((c) => (
                                              <TableCell key={c.key} sx={{ px: 1.2, py: 1, textAlign: "center" }}>
                                                <Box sx={{ display: "flex", justifyContent: "center" }}>
                                                  <PermCheck
                                                    checked={subPerms[c.key] === Y}
                                                    onChange={() => togglePerm(subId, c.key)}
                                                    isViewCol={c.key === "mVisible"}
                                                    isAiCol={c.key === "mAi"}
                                                  />
                                                </Box>
                                              </TableCell>
                                            ))}
                                            <TableCell sx={{ px: 2, py: 1, textAlign: "right", whiteSpace: "nowrap" }}>
                                              <Tooltip title="Edit Sub-Menu">
                                                <IconButton size="small" onClick={() => openEditMenu(sub)} sx={{ color: "#2563EB" }}>
                                                  <EditIcon sx={{ fontSize: 16 }} />
                                                </IconButton>
                                              </Tooltip>
                                              <Tooltip title="Delete Sub-Menu">
                                                <IconButton size="small" onClick={() => setDelConfirm({ open: true, row: sub, deleting: false })} sx={{ color: "#DC2626" }}>
                                                  <DeleteIcon sx={{ fontSize: 16 }} />
                                                </IconButton>
                                              </Tooltip>
                                            </TableCell>
                                          </TableRow>
                                        );
                                      })}
                                    </TableBody>
                                  </Table>
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Box sx={{ borderTop: "1.5px solid #F1F5F9", background: "#FAFBFF", display: "flex", alignItems: "center", justifyContent: "space-between", px: 2 }}>
          <Typography sx={{ fontSize: 12.5, color: hasPending ? "#D97706" : "#64748B", fontWeight: hasPending ? 700 : 500 }}>
            {hasPending ? `${Object.keys(pendingChanges).length} unsaved permission change(s)` : `${filteredRows.length} root menu(s)`}
          </Typography>
          <TablePagination
            component="div"
            count={filteredRows.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rpp}
            onRowsPerPageChange={(e) => {
              setRpp(+e.target.value);
              setPage(0);
            }}
            rowsPerPageOptions={[10, 15, 25, 50, 100]}
            labelRowsPerPage="Rows per page"
          />
        </Box>
      </Paper>
        </>
      )}

      {/* Compact 560px 2x2 Grid Create / Edit Menu Modal */}
      <Dialog
        open={menuDialog.open}
        onClose={() => setMenuDialog({ open: false, mode: "add", row: null })}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            maxWidth: "560px !important",
            width: "100% !important",
            borderRadius: "18px !important",
            overflow: "hidden",
            boxShadow: "0 32px 80px rgba(0,0,0,0.22)",
          },
        }}
      >
        <Box sx={{ background: GRAD, px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 38, height: 38, borderRadius: "10px", background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <SecurityIcon sx={{ color: "#fff", fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: "17.5px", fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>
                {menuDialog.mode === "add" ? "Create Menu Item" : "Edit Menu Item"}
              </Typography>
              <Typography sx={{ fontSize: "12.5px", color: "rgba(255,255,255,0.85)", mt: 0.2 }}>
                {menuDialog.mode === "add" ? "Add a new menu or sub-menu to the application" : "Update menu metadata, route, and status"}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setMenuDialog({ open: false, mode: "add", row: null })} sx={{ color: "rgba(255,255,255,0.8)" }}>
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        <DialogContent sx={{ background: "#F8FAFC", px: 3, py: 2.5 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                Menu Name <span style={{ color: "#EF4444" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Sales Orders"
                value={menuForm.menuItemDesc}
                onChange={(e) => setMenuForm((f) => ({ ...f, menuItemDesc: e.target.value }))}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", background: "#fff", fontSize: "14.5px" } }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                Module Name
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Enterprise Sales"
                value={menuForm.moduleName}
                onChange={(e) => setMenuForm((f) => ({ ...f, moduleName: e.target.value }))}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", background: "#fff", fontSize: "14.5px" } }}
              />
            </Box>

            <Box sx={{ gridColumn: { xs: "span 1", sm: "span 2" } }}>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                Route Path (Action Name)
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. /salesorder"
                value={menuForm.main_menu_action_name}
                onChange={(e) => setMenuForm((f) => ({ ...f, main_menu_action_name: e.target.value }))}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", background: "#fff", fontSize: "14.5px" } }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                Parent Menu
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={Number(menuForm.menuId) || 0}
                  onChange={(e) => setMenuForm((f) => ({ ...f, menuId: Number(e.target.value) }))}
                  sx={{ borderRadius: "10px", background: "#fff", fontSize: "14.5px" }}
                >
                  <MenuItem value={0}>None (Root Menu)</MenuItem>
                  {allRootMenus
                    .filter((m) => !menuDialog.row || m.menuItemId !== menuDialog.row.menuItemId)
                    .map((m) => (
                      <MenuItem key={m.menuItemId} value={m.menuItemId}>
                        {m.menuItemDesc}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                Status
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={menuForm.status}
                  onChange={(e) => setMenuForm((f) => ({ ...f, status: e.target.value }))}
                  sx={{ borderRadius: "10px", background: "#fff", fontSize: "14.5px" }}
                >
                  <MenuItem value="Enable">Enable</MenuItem>
                  <MenuItem value="Disable">Disable</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                Sequence Order
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                placeholder="e.g. 1"
                value={menuForm.itemSeq}
                onChange={(e) => setMenuForm((f) => ({ ...f, itemSeq: e.target.value }))}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", background: "#fff", fontSize: "14.5px" } }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                Icon Key (Optional)
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. dashboard"
                value={menuForm.main_menu_icon_name}
                onChange={(e) => setMenuForm((f) => ({ ...f, main_menu_icon_name: e.target.value }))}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px", background: "#fff", fontSize: "14.5px" } }}
              />
            </Box>
          </Box>
        </DialogContent>

        <Box sx={{ px: 3, py: 2, background: "#fff", borderTop: "1.5px solid #E2E8F0", display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            onClick={() => setMenuDialog({ open: false, mode: "add", row: null })}
            variant="outlined"
            sx={{ textTransform: "none", borderRadius: "10px", fontSize: "13.5px", fontWeight: 700, padding: "9px 20px", borderColor: "#CBD5E1", color: "#475569" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveMenu}
            disabled={savingMenu}
            variant="contained"
            sx={{ textTransform: "none", borderRadius: "10px", fontSize: "13.5px", fontWeight: 700, padding: "9px 20px", background: GRAD }}
          >
            {savingMenu ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : menuDialog.mode === "add" ? "Create Menu" : "Save Menu"}
          </Button>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={delConfirm.open}
        onClose={() => setDelConfirm({ open: false, row: null, deleting: false })}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "18px", overflow: "hidden" } }}
      >
        <DialogContent sx={{ textAlign: "center", py: 3.5, px: 3 }}>
          <Box sx={{ width: 52, height: 52, borderRadius: "14px", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
            <WarningAmberIcon sx={{ color: "#DC2626", fontSize: 28 }} />
          </Box>
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#1E293B", mb: 0.8 }}>
            Delete "{delConfirm.row?.menuItemDesc}"?
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#64748B", mb: 3 }}>
            This will permanently remove the menu, its sub-menus, and all associated role permissions.
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5 }}>
            <Button
              variant="outlined"
              onClick={() => setDelConfirm({ open: false, row: null, deleting: false })}
              sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 700, px: 2.5, borderColor: "#CBD5E1", color: "#475569" }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              disabled={delConfirm.deleting}
              onClick={handleDeleteMenu}
              sx={{ textTransform: "none", borderRadius: "10px", fontWeight: 700, px: 2.5, background: "#DC2626", "&:hover": { background: "#B91C1C" } }}
            >
              {delConfirm.deleting ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : "Delete Menu"}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      <Snackbar
        open={notify.open}
        autoHideDuration={3500}
        onClose={() => setNotify((n) => ({ ...n, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={notify.type} variant="filled" onClose={() => setNotify((n) => ({ ...n, open: false }))} sx={{ borderRadius: "10px", fontWeight: 600 }}>
          {notify.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
