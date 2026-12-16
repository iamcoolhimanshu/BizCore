import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton,
  Chip, TablePagination, Tooltip, Select, MenuItem,
  FormControl, CircularProgress, InputAdornment, TextField,
  Autocomplete, Checkbox, Dialog, DialogContent, Avatar,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SaveIcon from "@mui/icons-material/Save";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PersonIcon from "@mui/icons-material/Person";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AltRouteIcon from "@mui/icons-material/AltRoute";
import FilterListIcon from "@mui/icons-material/FilterList";
import SecurityIcon from "@mui/icons-material/Security";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CloseIcon from "@mui/icons-material/Close";
import SubdirectoryArrowRightIcon from "@mui/icons-material/SubdirectoryArrowRight";
import AppsIcon from "@mui/icons-material/Apps";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import API from "../../api/api";

const ACTION_COLS = [
  { key: "mCreate", label: "Create" },
  { key: "mEdit", label: "Edit" },
  { key: "mDelete", label: "Delete" },
  { key: "mQuery", label: "Query" },
  { key: "mexport", label: "Export" },
  { key: "mAi", label: "AI" },
];

export default function UserMenuAccessTab({ allRootMenus, onNotify }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingAccess, setLoadingAccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Overrides from backend: { [menuId]: UserMenuAccess }
  const [serverOverrides, setServerOverrides] = useState({});
  // Role defaults for the selected user: { [menuId]: GrpMenuAccess }
  const [roleAccessMap, setRoleAccessMap] = useState({});

  // Local pending changes: { [menuId]: { accessType, mVisible, mCreate, mEdit, mDelete, mQuery, mexport, mAi } }
  const [pendingChanges, setPendingChanges] = useState({});

  // Selection for bulk actions
  const [selectedMenuIds, setSelectedMenuIds] = useState(new Set());

  // Search & Filters
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [stateFilter, setStateFilter] = useState("ALL"); // ALL | ALLOW | DENY | INHERIT
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(20);

  // Reset all confirmation dialog
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Bulk DENY confirmation dialog
  const [denyConfirmOpen, setDenyConfirmOpen] = useState(false);

  // Module grouping toggle & expanded modules
  const [groupByModule, setGroupByModule] = useState(true);
  const [expandedModules, setExpandedModules] = useState({});

  // Load all registered users
  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res = await API.get("/api1/user-menu-access/users");
      const list = Array.isArray(res.data) ? res.data : [];
      setUsers(list);
      if (list.length > 0 && !selectedUser) {
        setSelectedUser(list[0]);
      }
    } catch {
      onNotify("Failed to load registered users", "error");
    } finally {
      setLoadingUsers(false);
    }
  }, [selectedUser, onNotify]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Load user overrides and role permissions when selected user changes
  const loadUserData = useCallback(async (user, silent = false) => {
    if (!user || !user.userId) return;
    if (!silent) setLoadingAccess(true);
    try {
      const promises = [
        API.get(`/api1/user-menu-access/overrides/${user.userId}`),
      ];

      // If user has a role, fetch the role's base permissions for display
      if (user.usrGrpId) {
        promises.push(API.get(`/api1/getusracces1/${user.usrGrpId}`));
      } else {
        promises.push(Promise.resolve({ data: [] }));
      }

      const [overridesRes, roleRes] = await Promise.all(promises);

      const overridesList = Array.isArray(overridesRes.data) ? overridesRes.data : [];
      const overMap = {};
      for (const o of overridesList) {
        overMap[String(o.menuId)] = o;
      }
      setServerOverrides(overMap);

      const roleList = Array.isArray(roleRes.data) ? roleRes.data : [];
      const rMap = {};
      for (const r of roleList) {
        const mid = r.menuItemId?.menuItemId ?? r.menuItemId ?? r.gmenuid;
        if (mid != null) rMap[String(mid)] = r;
      }
      setRoleAccessMap(rMap);
      setPendingChanges({});
      setSelectedMenuIds(new Set());
    } catch {
      onNotify("Failed to load user permissions", "error");
    } finally {
      if (!silent) setLoadingAccess(false);
    }
  }, [onNotify]);

  useEffect(() => {
    if (selectedUser) {
      loadUserData(selectedUser, false);
    }
  }, [selectedUser, loadUserData]);

  // Flatten menus into a list including submenus
  const flatMenuList = useMemo(() => {
    const list = [];
    for (const root of allRootMenus) {
      list.push({ ...root, isSub: false, parentName: null });
      if (Array.isArray(root.subMenus)) {
        for (const sub of root.subMenus) {
          list.push({ ...sub, isSub: true, parentName: root.menuItemDesc });
        }
      }
    }
    return list;
  }, [allRootMenus]);

  // Helper to get effective state of a menu for current selected user
  const getMenuState = useCallback((menuItemId) => {
    const idStr = String(menuItemId);
    if (pendingChanges[idStr]) {
      return pendingChanges[idStr];
    }
    const override = serverOverrides[idStr];
    if (override && override.accessType) {
      return {
        accessType: override.accessType.toUpperCase(),
        mVisible: override.mVisible || (override.accessType === "ALLOW" ? "Y" : "N"),
        mCreate: override.mCreate || "Y",
        mEdit: override.mEdit || "Y",
        mDelete: override.mDelete || "N",
        mQuery: override.mQuery || "Y",
        mexport: override.mexport || "Y",
        mAi: override.mAi || "Y",
      };
    }
    // Default to INHERIT
    return {
      accessType: "INHERIT",
      mVisible: "Y",
      mCreate: "Y",
      mEdit: "Y",
      mDelete: "N",
      mQuery: "Y",
      mexport: "Y",
      mAi: "Y",
    };
  }, [pendingChanges, serverOverrides]);

  // Check what role grants for a menu (for displaying under INHERIT)
  const getRoleGrant = useCallback((menuItemId) => {
    const r = roleAccessMap[String(menuItemId)];
    if (!r) return null;
    const vis = String(r.mVisible || "Y").toUpperCase();
    return vis === "Y" || vis === "TRUE";
  }, [roleAccessMap]);

  // Handle changing access type (ALLOW / DENY / INHERIT)
  const handleSetAccessType = (menuItemId, newType) => {
    const idStr = String(menuItemId);
    const current = getMenuState(menuItemId);
    setPendingChanges(prev => ({
      ...prev,
      [idStr]: {
        ...current,
        accessType: newType,
        mVisible: newType === "ALLOW" ? "Y" : newType === "DENY" ? "N" : current.mVisible,
      },
    }));
  };

  // Toggle action permission for ALLOW state
  const handleToggleAction = (menuItemId, actionKey) => {
    const idStr = String(menuItemId);
    const current = getMenuState(menuItemId);
    const nextVal = current[actionKey] === "Y" ? "N" : "Y";
    setPendingChanges(prev => ({
      ...prev,
      [idStr]: {
        ...current,
        [actionKey]: nextVal,
      },
    }));
  };

  // Bulk actions on selected menus
  const handleBulkSetState = (targetType) => {
    if (selectedMenuIds.size === 0) {
      onNotify("Please select at least one menu first", "warning");
      return;
    }
    const updates = {};
    for (const mid of selectedMenuIds) {
      const cur = getMenuState(mid);
      updates[String(mid)] = {
        ...cur,
        accessType: targetType,
        mVisible: targetType === "ALLOW" ? "Y" : targetType === "DENY" ? "N" : cur.mVisible,
      };
    }
    setPendingChanges(prev => ({ ...prev, ...updates }));
    onNotify(`Set ${selectedMenuIds.size} menu(s) to ${targetType}`);
    setSelectedMenuIds(new Set());
  };

  // Save changes to backend
  const handleSaveChanges = async () => {
    if (!selectedUser) return;
    const entries = Object.entries(pendingChanges);
    if (entries.length === 0) {
      onNotify("No unsaved changes to save", "info");
      return;
    }

    setSaving(true);
    try {
      const payload = entries.map(([midStr, data]) => ({
        menuId: Number(midStr),
        accessType: data.accessType,
        mVisible: data.mVisible,
        mCreate: data.mCreate,
        mEdit: data.mEdit,
        mDelete: data.mDelete,
        mQuery: data.mQuery,
        mexport: data.mexport,
        mAi: data.mAi,
      }));

      await API.put(`/api1/user-menu-access/bulk/${selectedUser.userId}`, payload);
      onNotify(`Successfully saved permissions for ${selectedUser.fullName || selectedUser.username}!`);
      window.dispatchEvent(new Event("menuAccessUpdated"));
      await loadUserData(selectedUser, true);
    } catch {
      onNotify("Failed to save user permissions", "error");
    } finally {
      setSaving(false);
    }
  };

  // Reset all to role defaults
  const handleResetAllToRole = async () => {
    if (!selectedUser) return;
    setResetting(true);
    try {
      await API.delete(`/api1/user-menu-access/reset/${selectedUser.userId}`);
      onNotify(`Reset all permissions for ${selectedUser.fullName || selectedUser.username} to Role Defaults`);
      setResetDialogOpen(false);
      window.dispatchEvent(new Event("menuAccessUpdated"));
      await loadUserData(selectedUser, true);
    } catch {
      onNotify("Failed to reset permissions", "error");
    } finally {
      setResetting(false);
    }
  };

  // Module filter options
  const moduleOptions = useMemo(() => {
    const set = new Set();
    for (const m of flatMenuList) {
      if (m.moduleName && m.moduleName.trim()) set.add(m.moduleName.trim());
    }
    return ["ALL", ...Array.from(set).sort()];
  }, [flatMenuList]);

  // Filtered rows
  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    return flatMenuList.filter(m => {
      if (moduleFilter !== "ALL" && (m.moduleName || "").trim() !== moduleFilter) return false;

      const state = getMenuState(m.menuItemId);
      if (stateFilter !== "ALL" && state.accessType !== stateFilter) return false;

      if (!q) return true;
      const desc = (m.menuItemDesc || "").toLowerCase();
      const mod = (m.moduleName || "").toLowerCase();
      const act = (m.main_menu_action_name || "").toLowerCase();
      return desc.includes(q) || mod.includes(q) || act.includes(q);
    });
  }, [flatMenuList, search, moduleFilter, stateFilter, getMenuState]);

  // Paginated slice
  const paginatedMenus = useMemo(() => {
    const start = page * rpp;
    return filteredMenus.slice(start, start + rpp);
  }, [filteredMenus, page, rpp]);

  // Grouped by module for module-wise accordion view
  const groupedByModule = useMemo(() => {
    const map = new Map();
    for (const m of filteredMenus) {
      const mod = (m.moduleName || "General").trim() || "General";
      if (!map.has(mod)) map.set(mod, []);
      map.get(mod).push(m);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredMenus]);

  const toggleModuleExpand = (modName) => {
    setExpandedModules((prev) => ({
      ...prev,
      [modName]: prev[modName] === undefined ? false : !prev[modName],
    }));
  };

  const toggleModuleAllSelect = (items) => {
    const ids = items.map((i) => i.menuItemId);
    const allSelected = ids.every((id) => selectedMenuIds.has(id));
    setSelectedMenuIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (allSelected) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };

  // Compute Summary KPI Counts
  const kpis = useMemo(() => {
    let allowed = 0;
    let denied = 0;
    let inherited = 0;

    for (const m of flatMenuList) {
      const s = getMenuState(m.menuItemId);
      if (s.accessType === "ALLOW") allowed++;
      else if (s.accessType === "DENY") denied++;
      else inherited++;
    }

    return {
      total: flatMenuList.length,
      allowed,
      denied,
      inherited,
    };
  }, [flatMenuList, getMenuState]);

  // Selection toggle
  const toggleSelectMenu = (id) => {
    setSelectedMenuIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllVisible = () => {
    if (selectedMenuIds.size === paginatedMenus.length) {
      setSelectedMenuIds(new Set());
    } else {
      setSelectedMenuIds(new Set(paginatedMenus.map(m => m.menuItemId)));
    }
  };

  const unsavedCount = Object.keys(pendingChanges).length;

  const renderMenuRow = (m, rowNum) => {
    const mid = m.menuItemId;
    const state = getMenuState(mid);
    const isGloballyDisabled = String(m.status || "").toLowerCase() === "disable";
    const roleGrant = getRoleGrant(mid);
    const isSelected = selectedMenuIds.has(mid);
    const isSub = m.isSub;

    return (
      <TableRow
        key={mid}
        hover
        sx={{
          background: isSelected ? "#F0F9FF" : "#FFFFFF",
          "&:hover": { background: isSelected ? "#E0F2FE" : "#F8FAFC" },
        }}
      >
        <TableCell padding="checkbox" sx={{ pl: 2 }}>
          <Checkbox
            size="small"
            checked={isSelected}
            onChange={() => toggleSelectMenu(mid)}
          />
        </TableCell>
        <TableCell sx={{ fontSize: 12, color: "#94A3B8", fontWeight: 700 }}>
          {rowNum}
        </TableCell>
        <TableCell sx={{ py: 1.2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {isSub && (
              <SubdirectoryArrowRightIcon sx={{ fontSize: 15, color: "#94A3B8" }} />
            )}
            <Box>
              <Typography sx={{ fontSize: 13.5, fontWeight: isSub ? 600 : 800, color: "#0F172A" }}>
                {m.menuItemDesc}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#64748B", fontFamily: "monospace" }}>
                {m.main_menu_action_name || "-"}
              </Typography>
            </Box>
          </Box>
        </TableCell>
        <TableCell sx={{ py: 1.2 }}>
          <Chip
            label={m.moduleName || "General"}
            size="small"
            sx={{ fontSize: 11, fontWeight: 700, height: 22, background: "#F1F5F9", color: "#475569" }}
          />
        </TableCell>
        <TableCell sx={{ py: 1.2, textAlign: "center" }}>
          <Box sx={{ display: "inline-flex", borderRadius: "8px", border: "1px solid #CBD5E1", p: "2px", background: "#F8FAFC" }}>
            {["ALLOW", "DENY", "INHERIT"].map((opt) => {
              const active = state.accessType === opt;
              const bg =
                opt === "ALLOW"
                  ? "linear-gradient(135deg, #059669, #10B981)"
                  : opt === "DENY"
                  ? "linear-gradient(135deg, #DC2626, #EF4444)"
                  : "linear-gradient(135deg, #4F46E5, #6366F1)";
              const hoverCol = opt === "ALLOW" ? "#059669" : opt === "DENY" ? "#DC2626" : "#4F46E5";
              return (
                <Box
                  key={opt}
                  onClick={() => handleSetAccessType(mid, opt)}
                  sx={{
                    px: 1.3,
                    py: 0.5,
                    fontSize: 11,
                    fontWeight: 800,
                    borderRadius: "6px",
                    cursor: "pointer",
                    userSelect: "none",
                    transition: "all 0.15s ease",
                    background: active ? bg : "transparent",
                    color: active ? "#FFFFFF" : "#64748B",
                    boxShadow: active ? "0 2px 6px rgba(15,23,42,0.18)" : "none",
                    "&:hover": { color: active ? "#FFFFFF" : hoverCol },
                  }}
                >
                  {opt}
                </Box>
              );
            })}
          </Box>
        </TableCell>
        <TableCell sx={{ py: 1.2 }}>
          {isGloballyDisabled ? (
            <Chip label="Globally Disabled" size="small" sx={{ height: 22, fontSize: 10.5, fontWeight: 700, background: "#FEE2E2", color: "#991B1B" }} />
          ) : state.accessType === "ALLOW" ? (
            <Chip label="User Allowed" size="small" sx={{ height: 22, fontSize: 10.5, fontWeight: 700, background: "#DCFCE7", color: "#166534" }} />
          ) : state.accessType === "DENY" ? (
            <Chip label="User Denied" size="small" sx={{ height: 22, fontSize: 10.5, fontWeight: 700, background: "#FEE2E2", color: "#991B1B" }} />
          ) : (
            <Chip
              label={roleGrant ? "Role: Allowed" : "Role: Denied"}
              size="small"
              sx={{
                height: 22,
                fontSize: 10.5,
                fontWeight: 700,
                background: roleGrant ? "#ECFDF5" : "#FFFBEB",
                color: roleGrant ? "#047857" : "#B45309",
                border: `1px solid ${roleGrant ? "#A7F3D0" : "#FDE68A"}`,
              }}
            />
          )}
        </TableCell>
        {ACTION_COLS.map((col) => {
          const isAllow = state.accessType === "ALLOW";
          const isInherit = state.accessType === "INHERIT";
          const isChecked = isAllow
            ? state[col.key] === "Y"
            : isInherit && roleAccessMap[String(mid)]
            ? roleAccessMap[String(mid)][col.key] === "Y" || roleAccessMap[String(mid)][col.key] === "true"
            : false;

          return (
            <TableCell key={col.key} sx={{ py: 1, textAlign: "center" }}>
              <Box
                onClick={() => isAllow && handleToggleAction(mid, col.key)}
                sx={{
                  width: 20,
                  height: 20,
                  margin: "0 auto",
                  borderRadius: "5px",
                  cursor: isAllow ? "pointer" : "default",
                  opacity: isAllow ? 1 : 0.6,
                  border: isChecked
                    ? col.key === "mAi"
                      ? "2px solid #7C3AED"
                      : "2px solid #059669"
                    : "2px solid #CBD5E1",
                  background: isChecked
                    ? col.key === "mAi"
                      ? "linear-gradient(135deg, #7C3AED, #A855F7)"
                      : "linear-gradient(135deg, #059669, #10B981)"
                    : "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.15s ease",
                }}
              >
                {isChecked && (
                  <svg width="10" height="10" viewBox="0 0 11 11" fill="none">
                    <path d="M2 5.5L4.5 8L9 3" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </Box>
            </TableCell>
          );
        })}
      </TableRow>
    );
  };

  return (
    <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 2.5 }}>
      {/* User Selector Header Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: "16px",
          background: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          boxShadow: "0 4px 16px rgba(15,23,42,0.04)",
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
          {/* User Autocomplete */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1, minWidth: 280, maxWidth: 520 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "12px",
                background: "linear-gradient(135deg, #4F46E5, #6366F1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontWeight: 800,
                fontSize: 18,
                flexShrink: 0,
              }}
            >
              {selectedUser ? (selectedUser.fullName || selectedUser.username || "U")[0].toUpperCase() : <PersonIcon />}
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", mb: 0.5 }}>
                Select Registered User
              </Typography>
              <Autocomplete
                size="small"
                options={users}
                loading={loadingUsers}
                value={selectedUser}
                onChange={(_, newVal) => {
                  if (newVal) setSelectedUser(newVal);
                }}
                getOptionLabel={(opt) => `${opt.fullName || opt.username} (${opt.email || "No Email"}) [ID: ${opt.userId}]`}
                isOptionEqualToValue={(option, value) => option.userId === value.userId}
                renderOption={(props, option) => (
                  <Box component="li" {...props} key={option.userId} sx={{ py: 1, px: 1.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Box>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#1E293B" }}>
                        {option.fullName || option.username}
                      </Typography>
                      <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
                        {option.email || "No email"} • @{option.username}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 0.8, alignItems: "center" }}>
                      <Chip
                        label={option.roleName || "User"}
                        size="small"
                        sx={{ fontSize: 10.5, fontWeight: 700, height: 22, background: "#EEF2FF", color: "#4F46E5" }}
                      />
                      <Typography sx={{ fontSize: 10.5, color: "#94A3B8", fontWeight: 700 }}>
                        #{option.userId}
                      </Typography>
                    </Box>
                  </Box>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Search user by name, email, or user ID..."
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "10px",
                        fontSize: 13.5,
                        background: "#F8FAFC",
                      },
                    }}
                  />
                )}
              />
            </Box>
          </Box>

          {/* User Details Badge */}
          {selectedUser && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, background: "#F8FAFC", p: 1.2, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#0F172A" }}>
                  {selectedUser.fullName || selectedUser.username}
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
                  Role: <strong style={{ color: "#4F46E5" }}>{selectedUser.roleName || "User"}</strong> • ID: #{selectedUser.userId}
                </Typography>
              </Box>
              <Chip
                label={selectedUser.status || "Active"}
                size="small"
                sx={{
                  height: 22,
                  fontSize: 11,
                  fontWeight: 700,
                  background: "#ECFDF5",
                  color: "#059669",
                  border: "1px solid #A7F3D0",
                }}
              />
            </Box>
          )}

          {/* Action Buttons */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => setResetDialogOpen(true)}
              startIcon={<RestartAltIcon />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12.5,
                borderRadius: "10px",
                borderColor: "#E2E8F0",
                color: "#64748B",
                "&:hover": { borderColor: "#CBD5E1", background: "#F8FAFC" },
              }}
            >
              Reset to Role Defaults
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={handleSaveChanges}
              disabled={saving || unsavedCount === 0}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
              sx={{
                textTransform: "none",
                fontWeight: 800,
                fontSize: 12.5,
                borderRadius: "10px",
                background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
                boxShadow: "0 2px 8px rgba(37,99,235,0.3)",
                px: 2.2,
              }}
            >
              {saving ? "Saving..." : unsavedCount > 0 ? `Save Changes (${unsavedCount})` : "Save Changes"}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* KPI Ribbon */}
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 2 }}>
        {[
          {
            label: "Total Menus",
            value: kpis.total,
            desc: "All registered system menus",
            icon: <AppsIcon sx={{ fontSize: 24, color: "#2563EB" }} />,
            bg: "#EFF6FF",
            border: "#BFDBFE",
            accent: "#1D4ED8",
          },
          {
            label: "Explicitly Allowed",
            value: kpis.allowed,
            desc: "Explicit user ALLOW overrides",
            icon: <CheckCircleIcon sx={{ fontSize: 24, color: "#059669" }} />,
            bg: "#ECFDF5",
            border: "#A7F3D0",
            accent: "#047857",
          },
          {
            label: "Explicitly Denied",
            value: kpis.denied,
            desc: "Explicit user DENY overrides",
            icon: <CancelIcon sx={{ fontSize: 24, color: "#DC2626" }} />,
            bg: "#FEF2F2",
            border: "#FECACA",
            accent: "#B91C1C",
          },
          {
            label: "Inherited From Role",
            value: kpis.inherited,
            desc: "Following role default permissions",
            icon: <AltRouteIcon sx={{ fontSize: 24, color: "#6366F1" }} />,
            bg: "#EEF2FF",
            border: "#C7D2FE",
            accent: "#4F46E5",
          },
        ].map((k) => (
          <Paper
            key={k.label}
            elevation={0}
            sx={{
              p: 2,
              borderRadius: "14px",
              background: "#FFFFFF",
              border: `1.5px solid ${k.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                {k.label}
              </Typography>
              <Typography sx={{ fontSize: 26, fontWeight: 900, color: k.accent, mt: 0.3, lineHeight: 1.1 }}>
                {k.value}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#94A3B8", mt: 0.3 }}>
                {k.desc}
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
          p: 1.8,
          borderRadius: "14px",
          background: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, flex: 1, minWidth: 260 }}>
          {/* Search */}
          <TextField
            size="small"
            placeholder="Search menu by name, route, or module..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: "#94A3B8" }} />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearch("")}>
                    <CloseIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
            sx={{
              minWidth: 260,
              flex: 1,
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                fontSize: 13,
                background: "#F8FAFC",
              },
            }}
          />

          {/* Module Filter */}
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select
              value={moduleFilter}
              onChange={(e) => {
                setModuleFilter(e.target.value);
                setPage(0);
              }}
              sx={{ borderRadius: "10px", fontSize: 13, background: "#F8FAFC" }}
            >
              <MenuItem value="ALL">All Modules</MenuItem>
              {moduleOptions.filter(m => m !== "ALL").map(m => (
                <MenuItem key={m} value={m}>{m}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* State Filter */}
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <Select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setPage(0);
              }}
              sx={{ borderRadius: "10px", fontSize: 13, background: "#F8FAFC" }}
            >
              <MenuItem value="ALL">All States</MenuItem>
              <MenuItem value="ALLOW">🟢 ALLOW Only</MenuItem>
              <MenuItem value="DENY">🔴 DENY Only</MenuItem>
              <MenuItem value="INHERIT">⚪ INHERIT Only</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Bulk Action Buttons */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {selectedMenuIds.size > 0 && (
            <>
              <Chip
                label={`${selectedMenuIds.size} Selected`}
                size="small"
                sx={{ fontWeight: 800, fontSize: 11, background: "#EEF2FF", color: "#4F46E5" }}
              />
              <Button
                variant="outlined"
                size="small"
                color="success"
                onClick={() => handleBulkSetState("ALLOW")}
                sx={{ textTransform: "none", fontWeight: 700, fontSize: 12, borderRadius: "8px" }}
              >
                Allow Selected
              </Button>
              <Button
                variant="outlined"
                size="small"
                color="error"
                onClick={() => setDenyConfirmOpen(true)}
                sx={{ textTransform: "none", fontWeight: 700, fontSize: 12, borderRadius: "8px" }}
              >
                Deny Selected
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => handleBulkSetState("INHERIT")}
                sx={{ textTransform: "none", fontWeight: 700, fontSize: 12, borderRadius: "8px", color: "#64748B", borderColor: "#CBD5E1" }}
              >
                Reset Selected
              </Button>
            </>
          )}

          <Button
            variant={groupByModule ? "contained" : "outlined"}
            size="small"
            startIcon={<FolderOpenIcon sx={{ fontSize: 16 }} />}
            onClick={() => setGroupByModule((g) => !g)}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              fontSize: 12,
              borderRadius: "8px",
              background: groupByModule ? "#EEF2FF" : "transparent",
              color: groupByModule ? "#4F46E5" : "#64748B",
              borderColor: "#CBD5E1",
              boxShadow: "none",
              "&:hover": { background: "#E0E7FF" },
            }}
          >
            {groupByModule ? "Grouped by Module" : "Flat View"}
          </Button>

          <Tooltip title="Reload user overrides">
            <IconButton
              size="small"
              onClick={() => selectedUser && loadUserData(selectedUser, false)}
              sx={{ color: "#64748B", border: "1px solid #E2E8F0", borderRadius: "8px" }}
            >
              <RefreshIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {/* Menus Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: "16px",
          border: "1.5px solid #E2E8F0",
          overflow: "hidden",
          background: "#FFFFFF",
        }}
      >
        <TableContainer sx={{ maxHeight: 680 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox" sx={{ background: "#F8FAFC", pl: 2 }}>
                  <Checkbox
                    size="small"
                    indeterminate={selectedMenuIds.size > 0 && selectedMenuIds.size < paginatedMenus.length}
                    checked={paginatedMenus.length > 0 && selectedMenuIds.size === paginatedMenus.length}
                    onChange={handleSelectAllVisible}
                  />
                </TableCell>
                <TableCell sx={{ background: "#F8FAFC", fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  #
                </TableCell>
                <TableCell sx={{ background: "#F8FAFC", fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase", minWidth: 220 }}>
                  Menu Item & Route
                </TableCell>
                <TableCell sx={{ background: "#F8FAFC", fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Module
                </TableCell>
                <TableCell sx={{ background: "#F8FAFC", fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase", textAlign: "center", minWidth: 230 }}>
                  Permission State
                </TableCell>
                <TableCell sx={{ background: "#F8FAFC", fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase", minWidth: 150 }}>
                  Effective Status
                </TableCell>
                {ACTION_COLS.map((col) => (
                  <TableCell
                    key={col.key}
                    sx={{
                      background: "#F8FAFC",
                      fontSize: 11,
                      fontWeight: 800,
                      color: "#64748B",
                      textTransform: "uppercase",
                      textAlign: "center",
                    }}
                  >
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingAccess ? (
                <TableRow>
                  <TableCell colSpan={6 + ACTION_COLS.length} sx={{ py: 8, textAlign: "center" }}>
                    <CircularProgress size={32} />
                    <Typography sx={{ mt: 1.5, fontSize: 13, color: "#64748B" }}>
                      Loading user permissions...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredMenus.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6 + ACTION_COLS.length} sx={{ py: 8, textAlign: "center" }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#64748B" }}>
                      No matching menus found
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: "#94A3B8", mt: 0.5 }}>
                      Try adjusting your search query or module filters
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : groupByModule ? (
                groupedByModule.map(([modName, items]) => {
                  const isExpanded = expandedModules[modName] !== false;
                  const allModSelected = items.length > 0 && items.every((i) => selectedMenuIds.has(i.menuItemId));
                  const someModSelected = !allModSelected && items.some((i) => selectedMenuIds.has(i.menuItemId));

                  return (
                    <React.Fragment key={modName}>
                      <TableRow sx={{ background: "#F1F5F9" }}>
                        <TableCell padding="checkbox" sx={{ pl: 2 }}>
                          <Checkbox
                            size="small"
                            indeterminate={someModSelected}
                            checked={allModSelected}
                            onChange={() => toggleModuleAllSelect(items)}
                          />
                        </TableCell>
                        <TableCell colSpan={5 + ACTION_COLS.length} sx={{ py: 1, cursor: "pointer" }} onClick={() => toggleModuleExpand(modName)}>
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              {isExpanded ? <ExpandMoreIcon sx={{ fontSize: 19, color: "#475569" }} /> : <ChevronRightIcon sx={{ fontSize: 19, color: "#475569" }} />}
                              <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1E293B" }}>
                                {modName}
                              </Typography>
                              <Chip label={`${items.length} menu(s)`} size="small" sx={{ height: 20, fontSize: 10.5, fontWeight: 700, background: "#E2E8F0", color: "#334155" }} />
                            </Box>
                          </Box>
                        </TableCell>
                      </TableRow>
                      {isExpanded && items.map((m, idx) => renderMenuRow(m, idx + 1))}
                    </React.Fragment>
                  );
                })
              ) : (
                paginatedMenus.map((m, idx) => renderMenuRow(m, page * rpp + idx + 1))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination Bar (flat view) or Summary Bar (grouped view) */}
        {!groupByModule ? (
          <TablePagination
            component="div"
            count={filteredMenus.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rpp}
            onRowsPerPageChange={(e) => {
              setRpp(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[15, 20, 50, 100]}
            sx={{ borderTop: "1px solid #E2E8F0", background: "#F8FAFC" }}
          />
        ) : (
          <Box sx={{ px: 2.5, py: 1.4, borderTop: "1px solid #E2E8F0", background: "#F8FAFC", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: unsavedCount > 0 ? "#D97706" : "#64748B" }}>
              {unsavedCount > 0 ? `${unsavedCount} unsaved change(s) pending` : `Showing ${filteredMenus.length} menu(s) across ${groupedByModule.length} module(s)`}
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Bulk Deny Confirmation Dialog */}
      <Dialog
        open={denyConfirmOpen}
        onClose={() => setDenyConfirmOpen(false)}
        PaperProps={{ sx: { borderRadius: "18px", maxWidth: 460, width: "100%", p: 1 } }}
      >
        <DialogContent sx={{ p: 3, textAlign: "center" }}>
          <Box sx={{ width: 52, height: 52, borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
            <WarningAmberIcon sx={{ fontSize: 28, color: "#DC2626" }} />
          </Box>
          <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#0F172A", mb: 1 }}>
            Confirm Bulk Revocation
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#64748B", mb: 3 }}>
            Are you sure you want to explicitly <strong>DENY</strong> {selectedMenuIds.size} selected menu(s) for{" "}
            <strong>{selectedUser?.fullName || selectedUser?.username}</strong>? This will override their role defaults.
          </Typography>
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
            <Button variant="outlined" onClick={() => setDenyConfirmOpen(false)} sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px", px: 3, borderColor: "#CBD5E1", color: "#64748B" }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                setDenyConfirmOpen(false);
                handleBulkSetState("DENY");
              }}
              sx={{ textTransform: "none", fontWeight: 800, borderRadius: "10px", px: 3 }}
            >
              Yes, Deny Selected
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Reset Confirmation Dialog */}
      <Dialog
        open={resetDialogOpen}
        onClose={() => !resetting && setResetDialogOpen(false)}
        PaperProps={{
          sx: { borderRadius: "18px", maxWidth: 480, width: "100%", p: 1 },
        }}
      >
        <DialogContent sx={{ p: 3, textAlign: "center" }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "#FEF2F2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <WarningAmberIcon sx={{ fontSize: 32, color: "#DC2626" }} />
          </Box>
          <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0F172A", mb: 1 }}>
            Reset User to Role Defaults?
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#64748B", mb: 3 }}>
            This will remove all individual menu overrides (ALLOW and DENY) for{" "}
            <strong>{selectedUser?.fullName || selectedUser?.username}</strong>. The user will immediately inherit their assigned role's default permissions.
          </Typography>
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
            <Button
              variant="outlined"
              onClick={() => setResetDialogOpen(false)}
              disabled={resetting}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "10px", px: 3, borderColor: "#CBD5E1", color: "#64748B" }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleResetAllToRole}
              disabled={resetting}
              startIcon={resetting ? <CircularProgress size={16} color="inherit" /> : <RestartAltIcon />}
              sx={{ textTransform: "none", fontWeight: 800, borderRadius: "10px", px: 3 }}
            >
              {resetting ? "Resetting..." : "Yes, Reset to Role Defaults"}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
