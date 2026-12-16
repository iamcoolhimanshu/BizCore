import React, { useState, useEffect, useCallback } from "react";
import api from "../../api/api";
import {
  X,
  Shield,
  Activity,
  User as UserIcon,
  Lock,
  Unlock,
  LogOut,
  KeyRound,
  RotateCcw,
  Monitor,
  Globe,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Search,
  ChevronDown,
  ChevronRight,
  Trash2,
  Building2,
  Mail,
  Phone,
  Edit3,
} from "lucide-react";

const ACTION_ICON = (action = "") => {
  const a = action.toUpperCase();
  if (a.includes("FAILED")) return { Icon: AlertTriangle, bg: "#FEE2E2", color: "#DC2626" };
  if (a.includes("LOGIN")) return { Icon: CheckCircle2, bg: "#D1FAE5", color: "#059669" };
  if (a.includes("LOCK")) return { Icon: Lock, bg: "#FEE2E2", color: "#B91C1C" };
  if (a.includes("UNLOCK")) return { Icon: Unlock, bg: "#D1FAE5", color: "#059669" };
  if (a.includes("LOGOUT") || a.includes("REVOKE")) return { Icon: LogOut, bg: "#FEF3C7", color: "#D97706" };
  if (a.includes("PASSWORD")) return { Icon: KeyRound, bg: "#EDE9FE", color: "#7C3AED" };
  return { Icon: Activity, bg: "#EFF6FF", color: "#2563EB" };
};

export default function UserProfile360Modal({
  user,
  open,
  onClose,
  onEditUser,
  onRefreshDirectory,
  isAdmin,
  notify,
}) {
  const [activeTab, setActiveTab] = useState("security"); // overview | security | audit
  const [securityData, setSecurityData] = useState(null);
  const [secLoading, setSecLoading] = useState(false);
  const [loginPage, setLoginPage] = useState(0);

  // Audit state
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPages, setAuditPages] = useState(0);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditPage, setAuditPage] = useState(0);
  const [auditSearch, setAuditSearch] = useState("");
  const [auditModule, setAuditModule] = useState("ALL");
  const [auditAction, setAuditAction] = useState("ALL");
  const [auditResult, setAuditResult] = useState("ALL");
  const [auditRef, setAuditRef] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortDir, setSortDir] = useState("desc");
  const [expandedAuditId, setExpandedAuditId] = useState(null);
  const [filterOptions, setFilterOptions] = useState({ modules: [], actionTypes: [] });

  // Confirmation modal state
  const [confirmState, setConfirmState] = useState(null); // { title, desc, actionType, danger, needsReason }
  const [actionReason, setActionReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const loadSecurity = useCallback(async () => {
    if (!user?.userId) return;
    setSecLoading(true);
    try {
      const res = await api.get(`/api/manage-users/${user.userId}/security?page=${loginPage}&size=8`);
      setSecurityData(res.data);
    } catch (e) {
      notify?.(e?.response?.data?.error || "Failed to load security details", "error");
    } finally {
      setSecLoading(false);
    }
  }, [user?.userId, loginPage, notify]);

  const loadAuditLogs = useCallback(async () => {
    if (!user?.userId) return;
    setAuditLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(auditPage),
        size: "15",
        sortDir,
      });
      if (auditModule !== "ALL") params.set("moduleName", auditModule);
      if (auditAction !== "ALL") params.set("actionType", auditAction);
      if (auditResult !== "ALL") params.set("actionResult", auditResult);
      if (auditRef.trim()) params.set("recordReference", auditRef.trim());
      if (auditSearch.trim()) params.set("search", auditSearch.trim());
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);

      const res = await api.get(`/api/manage-users/${user.userId}/audit-logs?${params.toString()}`);
      setAuditLogs(res.data?.content || []);
      setAuditTotal(res.data?.totalElements || 0);
      setAuditPages(res.data?.totalPages || 0);
    } catch (e) {
      notify?.(e?.response?.data?.error || "Failed to load audit logs", "error");
    } finally {
      setAuditLoading(false);
    }
  }, [user?.userId, auditPage, sortDir, auditModule, auditAction, auditResult, auditRef, auditSearch, startDate, endDate, notify]);

  useEffect(() => {
    if (open && user?.userId) {
      loadSecurity();
      api.get("/api/manage-users/audit-logs/filters").then((r) => {
        setFilterOptions({
          modules: r.data?.modules || [],
          actionTypes: r.data?.actionTypes || [],
        });
      }).catch(() => {});
    }
  }, [open, user?.userId, loadSecurity]);

  useEffect(() => {
    if (open && user?.userId && activeTab === "audit") {
      loadAuditLogs();
    }
  }, [open, user?.userId, activeTab, loadAuditLogs]);

  if (!open || !user) return null;

  const accInfo = securityData?.accountInfo || {};
  const loginInfo = securityData?.loginInfo || {};
  const authSec = securityData?.authSecurity || {};
  const activeSessions = securityData?.activeSessions || [];
  const loginHistory = securityData?.loginHistory || [];
  const loginHistoryPages = securityData?.loginHistoryPages || 0;

  const isLocked = Boolean(accInfo.isBlocked ?? user.isBlocked);
  const statusLabel = accInfo.accountStatus || user.statusCategory || (user.active ? "ACTIVE" : "INACTIVE");

  const executeSecurityAction = async () => {
    if (!confirmState) return;
    setActionBusy(true);
    try {
      const uid = user.userId;
      switch (confirmState.actionType) {
        case "FORCE_LOGOUT":
          await api.post(`/api/manage-users/${uid}/security/force-logout`);
          notify("User forced out of all sessions");
          break;
        case "REVOKE_ALL":
          await api.post(`/api/manage-users/${uid}/security/revoke-sessions`);
          notify("All active sessions revoked");
          break;
        case "REVOKE_ONE":
          await api.delete(`/api/manage-users/${uid}/security/sessions/${encodeURIComponent(confirmState.sessionId)}`);
          notify("Session revoked");
          break;
        case "LOCK":
          await api.post(`/api/manage-users/${uid}/security/lock`, { reason: actionReason });
          notify("Account locked successfully");
          break;
        case "UNLOCK":
          await api.post(`/api/manage-users/${uid}/security/unlock`);
          notify("Account unlocked successfully");
          break;
        case "FORCE_PW_RESET":
          await api.post(`/api/manage-users/${uid}/security/force-password-reset`);
          notify("Password reset flagged for next login");
          break;
        case "RESET_FAILS":
          await api.post(`/api/manage-users/${uid}/security/reset-failed-attempts`);
          notify("Failed login counter reset to 0");
          break;
        default:
          break;
      }
      setConfirmState(null);
      setActionReason("");
      await loadSecurity();
      if (activeTab === "audit") await loadAuditLogs();
      onRefreshDirectory?.();
    } catch (e) {
      notify(e?.response?.data?.error || "Security action failed", "error");
    } finally {
      setActionBusy(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const params = new URLSearchParams({ userId: String(user.userId) });
      if (auditModule !== "ALL") params.set("moduleName", auditModule);
      if (auditAction !== "ALL") params.set("actionType", auditAction);
      if (auditResult !== "ALL") params.set("actionResult", auditResult);
      if (auditRef.trim()) params.set("recordReference", auditRef.trim());
      if (auditSearch.trim()) params.set("search", auditSearch.trim());
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);

      const res = await api.get(`/api/manage-users/audit-logs/export?${params.toString()}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `audit-logs-user-${user.userId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      notify("Audit logs exported to CSV");
    } catch {
      notify("Failed to export audit logs", "error");
    }
  };

  const fmtDate = (d) => {
    if (!d) return "—";
    try {
      return new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(d);
    }
  };

  const statusColors = {
    ACTIVE: { bg: "#D1FAE5", c: "#065F46" },
    INACTIVE: { bg: "#F1F5F9", c: "#475569" },
    PENDING: { bg: "#FEF3C7", c: "#B45309" },
    LOCKED: { bg: "#FEE2E2", c: "#B91C1C" },
  }[statusLabel] || { bg: "#EFF6FF", c: "#1D4ED8" };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1100,
        background: "rgba(15,23,42,0.58)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 18,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1120,
          maxHeight: "90vh",
          background: "#F8FAFC",
          borderRadius: 20,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 60px rgba(15,23,42,0.35)",
          border: "1px solid #E2E8F0",
        }}
      >
        {/* ── HEADER ── */}
        <div
          style={{
            background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #0891B2 100%)",
            padding: "20px 26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 14,
            color: "#fff",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                border: "2px solid rgba(255,255,255,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              {(user.fullName || user.email || "?").charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 18, fontWeight: 800 }}>{user.fullName || user.username}</span>
                <span
                  style={{
                    background: statusColors.bg,
                    color: statusColors.c,
                    fontSize: 10.5,
                    fontWeight: 800,
                    padding: "3px 10px",
                    borderRadius: 99,
                  }}
                >
                  {statusLabel}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.82)", marginTop: 3 }}>
                {user.email} · @{user.username || "—"} {user.department ? `· ${user.department}` : ""}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {onEditUser && (
              <button
                type="button"
                onClick={() => { onClose(); onEditUser(user); }}
                style={{
                  background: "rgba(255,255,255,0.16)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.28)",
                  borderRadius: 10,
                  padding: "7px 14px",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontFamily: "inherit",
                }}
              >
                <Edit3 size={14} /> Edit Profile
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.18)",
                color: "#fff",
                border: "none",
                width: 34,
                height: 34,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ── TABS ── */}
        <div
          style={{
            background: "#fff",
            borderBottom: "1px solid #E2E8F0",
            padding: "0 24px",
            display: "flex",
            gap: 6,
          }}
        >
          {[
            { id: "overview", label: "Profile & Access", icon: UserIcon },
            { id: "security", label: "Login & Security", icon: Shield },
            { id: "audit", label: "Activity & Audit Logs", icon: Activity },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                style={{
                  background: "none",
                  border: "none",
                  borderBottom: active ? "2.5px solid #2563EB" : "2.5px solid transparent",
                  color: active ? "#2563EB" : "#64748B",
                  padding: "13px 16px",
                  fontSize: 13,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                <Icon size={15} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ── BODY ── */}
        <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
          {/* TAB 1: PROFILE OVERVIEW */}
          {activeTab === "overview" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 18 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A", marginBottom: 14 }}>Identity & Contact</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748B", display: "flex", alignItems: "center", gap: 6 }}><Mail size={14} /> Email</span>
                    <span style={{ fontWeight: 600 }}>{user.email || "—"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748B", display: "flex", alignItems: "center", gap: 6 }}><Phone size={14} /> Mobile</span>
                    <span style={{ fontWeight: 600 }}>{user.mob_no || "—"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748B", display: "flex", alignItems: "center", gap: 6 }}><Building2 size={14} /> Organization</span>
                    <span style={{ fontWeight: 600 }}>{user.account?.companyName || user.account?.workspace || "Unassigned"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748B" }}>Department</span>
                    <span style={{ fontWeight: 600 }}>{user.department || "—"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748B" }}>Role / Level</span>
                    <span style={{ fontWeight: 600 }}>{user.roleMasterName || user.usrGrpName || "—"} {user.level ? `(${user.level})` : ""}</span>
                  </div>
                </div>
              </div>

              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 18 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A", marginBottom: 14 }}>Assigned Capabilities</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {user.isSupplier && <span style={{ background: "#EFF6FF", color: "#1D4ED8", padding: "5px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>Supplier User</span>}
                  {user.isDealer && <span style={{ background: "#FDF2F8", color: "#9D174D", padding: "5px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>Dealer User</span>}
                  {(user.serviceEngineer || user.isServiceUser) && <span style={{ background: "#ECFDF5", color: "#065F46", padding: "5px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>Service Engineer</span>}
                  {user.isDeliveryBoy && <span style={{ background: "#EEF2FF", color: "#4338CA", padding: "5px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>Delivery Boy</span>}
                  {!user.isSupplier && !user.isDealer && !user.serviceEngineer && !user.isServiceUser && !user.isDeliveryBoy && (
                    <span style={{ color: "#64748B", fontSize: 12.5 }}>Standard CRM User</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LOGIN & SECURITY */}
          {activeTab === "security" && (
            secLoading && !securityData ? (
              <div style={{ padding: 40, textAlign: "center", color: "#64748B" }}>Loading security telemetry…</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {/* Admin Controls Bar */}
                {isAdmin && (
                  <div
                    style={{
                      background: "#fff",
                      borderRadius: 14,
                      border: "1px solid #E2E8F0",
                      padding: "14px 18px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 10,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A", display: "flex", alignItems: "center", gap: 7 }}>
                      <Shield size={16} color="#2563EB" /> Security Controls
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setConfirmState({ title: "Force Logout User?", desc: "Immediately terminates all active sessions and invalidates current access.", actionType: "FORCE_LOGOUT", danger: true })}
                        style={{ background: "#FEF3C7", color: "#B45309", border: "1px solid #FDE68A", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}
                      >
                        <LogOut size={13} /> Force Logout
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmState({ title: "Revoke All Sessions?", desc: "Revokes all active sessions for this user across all devices.", actionType: "REVOKE_ALL", danger: true })}
                        style={{ background: "#F1F5F9", color: "#334155", border: "1px solid #CBD5E1", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}
                      >
                        <Trash2 size={13} /> Revoke All Sessions
                      </button>
                      {isLocked ? (
                        <button
                          type="button"
                          onClick={() => setConfirmState({ title: "Unlock Account?", desc: "Restores login access and resets failed login attempts to 0.", actionType: "UNLOCK", danger: false })}
                          style={{ background: "#D1FAE5", color: "#065F46", border: "1px solid #A7F3D0", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}
                        >
                          <Unlock size={13} /> Unlock Account
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmState({ title: "Lock Account?", desc: "Blocks this user from signing in and revokes all active sessions.", actionType: "LOCK", danger: true, needsReason: true })}
                          style={{ background: "#FEE2E2", color: "#B91C1C", border: "1px solid #FECACA", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}
                        >
                          <Lock size={13} /> Lock Account
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmState({ title: "Force Password Reset?", desc: "Requires the user to change their password on next login.", actionType: "FORCE_PW_RESET", danger: false })}
                        style={{ background: "#EDE9FE", color: "#6D28D9", border: "1px solid #DDD6FE", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}
                      >
                        <KeyRound size={13} /> Force Password Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmState({ title: "Reset Failed Login Attempts?", desc: "Resets the failed login counter back to 0.", actionType: "RESET_FAILS", danger: false })}
                        style={{ background: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}
                      >
                        <RotateCcw size={13} /> Reset Failed Attempts
                      </button>
                    </div>
                  </div>
                )}

                {/* 3 Security Info Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 14 }}>
                  <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 18 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#0F172A", marginBottom: 12 }}>Account Information</div>
                    <InfoRow label="Account Status" value={statusLabel} />
                    <InfoRow label="Created Date" value={fmtDate(accInfo.createdate)} />
                    <InfoRow label="Last Login" value={fmtDate(accInfo.lastLoginAt)} />
                    <InfoRow label="Last Password Change" value={fmtDate(accInfo.lastPwdChangedDate)} />
                    <InfoRow label="Lock Status" value={isLocked ? `Locked${accInfo.lockReason ? ` (${accInfo.lockReason})` : ""}` : "Unlocked"} />
                    <InfoRow label="Failed Login Attempts" value={String(accInfo.failedLoginAttempts ?? 0)} />
                  </div>

                  <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 18 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#0F172A", marginBottom: 12 }}>Login Information</div>
                    <InfoRow label="Last Login IP" value={loginInfo.lastLoginIp || "—"} mono />
                    <InfoRow label="Device" value={loginInfo.deviceType || "—"} />
                    <InfoRow label="Operating System" value={loginInfo.osName || "—"} />
                    <InfoRow label="Browser" value={loginInfo.browserName || "—"} />
                    <InfoRow label="Location" value={loginInfo.location || "Unavailable"} />
                    <InfoRow label="Last Login Result" value={loginInfo.lastLoginResult || "—"} />
                  </div>

                  <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 18 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#0F172A", marginBottom: 12 }}>Authentication Security</div>
                    <InfoRow label="Two-Factor Auth (2FA)" value={authSec.twoFactorEnabled ? "Enabled" : "Disabled"} />
                    <InfoRow label="Password Expiry Policy" value={`${authSec.passwordExpiryDays || 90} days`} />
                    <InfoRow label="Active Sessions" value={String(authSec.activeSessionsCount ?? 0)} />
                    <InfoRow label="Session Expiration" value={`${Math.round((authSec.sessionExpirationMinutes || 600) / 60)} hours`} />
                    <InfoRow label="Auth Method" value={authSec.authMethod || "JWT (Password)"} />
                    <InfoRow label="Force Reset Required" value={authSec.forcePasswordReset ? "Yes" : "No"} />
                  </div>
                </div>

                {/* Active Sessions */}
                <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 18 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A", marginBottom: 12 }}>
                    Active Sessions ({activeSessions.length})
                  </div>
                  {activeSessions.length === 0 ? (
                    <div style={{ padding: "18px 0", color: "#94A3B8", fontSize: 12.5 }}>No active sessions currently open.</div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                      {activeSessions.map((s) => (
                        <div key={s.sessionId} style={{ border: "1px solid #E2E8F0", borderRadius: 12, padding: 14, background: "#F8FAFC" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                            <span style={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A", display: "flex", alignItems: "center", gap: 6 }}>
                              <Monitor size={14} color="#2563EB" /> {s.deviceType} · {s.osName}
                            </span>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => setConfirmState({ title: "Revoke Session?", desc: `Terminate session from ${s.clientIp}?`, actionType: "REVOKE_ONE", sessionId: s.sessionId, danger: true })}
                                style={{ background: "#FEE2E2", color: "#B91C1C", border: "none", borderRadius: 6, padding: "3px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
                              >
                                Revoke
                              </button>
                            )}
                          </div>
                          <div style={{ fontSize: 11.5, color: "#64748B" }}>Browser: {s.browserName}</div>
                          <div style={{ fontSize: 11.5, color: "#64748B", fontFamily: "monospace" }}>IP: {s.clientIp || "—"}</div>
                          <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 4 }}>Started: {fmtDate(s.logintime)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Login History Table */}
                <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", overflow: "hidden" }}>
                  <div style={{ padding: "14px 18px", borderBottom: "1px solid #F1F5F9", fontSize: 13.5, fontWeight: 800, color: "#0F172A" }}>
                    Login History
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr style={{ background: "#F8FAFC" }}>
                          <th style={thStyle}>Timestamp</th>
                          <th style={thStyle}>Result</th>
                          <th style={thStyle}>IP Address</th>
                          <th style={thStyle}>Device / OS / Browser</th>
                          <th style={thStyle}>Reason</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loginHistory.length === 0 ? (
                          <tr><td colSpan={5} style={{ textAlign: "center", padding: 24, color: "#94A3B8", fontSize: 12.5 }}>No login history recorded yet</td></tr>
                        ) : loginHistory.map((h) => (
                          <tr key={h.id}>
                            <td style={tdStyle}>{fmtDate(h.loginTimestamp)}</td>
                            <td style={tdStyle}>
                              <span style={{
                                padding: "2px 8px", borderRadius: 99, fontSize: 10.5, fontWeight: 700,
                                background: h.status === "SUCCESS" ? "#D1FAE5" : "#FEE2E2",
                                color: h.status === "SUCCESS" ? "#065F46" : "#B91C1C",
                              }}>{h.status}</span>
                            </td>
                            <td style={{ ...tdStyle, fontFamily: "monospace" }}>{h.ipAddress || "—"}</td>
                            <td style={tdStyle}>{[h.deviceType, h.osName, h.browserName].filter(Boolean).join(" · ") || "—"}</td>
                            <td style={{ ...tdStyle, color: "#64748B" }}>{h.failureReason || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {loginHistoryPages > 1 && (
                    <div style={{ padding: "10px 16px", borderTop: "1px solid #F1F5F9", display: "flex", justifyContent: "flex-end", gap: 8 }}>
                      <button type="button" className="page-btn" disabled={loginPage === 0} onClick={() => setLoginPage((p) => p - 1)}>← Prev</button>
                      <span style={{ fontSize: 12, color: "#64748B", alignSelf: "center" }}>Page {loginPage + 1} of {loginHistoryPages}</span>
                      <button type="button" className="page-btn" disabled={loginPage >= loginHistoryPages - 1} onClick={() => setLoginPage((p) => p + 1)}>Next →</button>
                    </div>
                  )}
                </div>
              </div>
            )
          )}

          {/* TAB 3: ACTIVITY & AUDIT LOGS */}
          {activeTab === "audit" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Filter Toolbar */}
              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 14, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <div style={{ position: "relative", flex: "1 1 200px" }}>
                  <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                  <input
                    value={auditSearch}
                    onChange={(e) => { setAuditSearch(e.target.value); setAuditPage(0); }}
                    placeholder="Search audit logs, IP, record..."
                    style={{ width: "100%", padding: "7px 10px 7px 30px", borderRadius: 8, border: "1px solid #CBD5E1", fontSize: 12.5, outline: "none" }}
                  />
                </div>
                <select value={auditModule} onChange={(e) => { setAuditModule(e.target.value); setAuditPage(0); }} style={filterSelectStyle}>
                  <option value="ALL">All Modules</option>
                  {filterOptions.modules.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <select value={auditAction} onChange={(e) => { setAuditAction(e.target.value); setAuditPage(0); }} style={filterSelectStyle}>
                  <option value="ALL">All Actions</option>
                  {filterOptions.actionTypes.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <select value={auditResult} onChange={(e) => { setAuditResult(e.target.value); setAuditPage(0); }} style={filterSelectStyle}>
                  <option value="ALL">All Results</option>
                  <option value="SUCCESS">SUCCESS</option>
                  <option value="FAILED">FAILED</option>
                </select>
                <input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setAuditPage(0); }} style={filterSelectStyle} title="Start Date" />
                <input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setAuditPage(0); }} style={filterSelectStyle} title="End Date" />
                <input
                  value={auditRef}
                  onChange={(e) => { setAuditRef(e.target.value); setAuditPage(0); }}
                  placeholder="Record Ref"
                  style={{ ...filterSelectStyle, width: 120 }}
                />
                <select value={sortDir} onChange={(e) => setSortDir(e.target.value)} style={filterSelectStyle}>
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                </select>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  style={{ background: "#2563EB", color: "#fff", border: "none", borderRadius: 8, padding: "7px 13px", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}
                >
                  <Download size={13} /> Export CSV
                </button>
              </div>

              {/* Chronological Timeline */}
              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0", padding: 18 }}>
                {auditLoading ? (
                  <div style={{ padding: 30, textAlign: "center", color: "#64748B", fontSize: 13 }}>Loading audit trail…</div>
                ) : auditLogs.length === 0 ? (
                  <div style={{ padding: 36, textAlign: "center", color: "#94A3B8", fontSize: 13 }}>No audit events match your filters.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {auditLogs.map((log) => {
                      const { Icon, bg, color } = ACTION_ICON(log.actionType);
                      const expanded = expandedAuditId === log.auditId;
                      const ok = log.actionResult === "SUCCESS";
                      return (
                        <div
                          key={log.auditId}
                          style={{
                            border: "1px solid #E2E8F0",
                            borderRadius: 12,
                            padding: "12px 14px",
                            background: expanded ? "#F8FAFC" : "#fff",
                          }}
                        >
                          <div
                            onClick={() => setExpandedAuditId(expanded ? null : log.auditId)}
                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, cursor: "pointer" }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <div style={{ width: 34, height: 34, borderRadius: 10, background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <Icon size={16} />
                              </div>
                              <div>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                  <span style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{log.actionType}</span>
                                  <span style={{ background: "#EFF6FF", color: "#1D4ED8", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99 }}>{log.moduleName}</span>
                                  <span style={{ background: ok ? "#D1FAE5" : "#FEE2E2", color: ok ? "#065F46" : "#B91C1C", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99 }}>{log.actionResult}</span>
                                  {log.recordReference && <span style={{ fontSize: 11.5, color: "#64748B" }}>· {log.recordReference}</span>}
                                </div>
                                <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 3 }}>
                                  Actor: <strong>{log.actorUserName || "System"}</strong> · IP: <span style={{ fontFamily: "monospace" }}>{log.ipAddress || "—"}</span>
                                  {log.deviceInfo ? ` · ${log.deviceInfo}` : ""}
                                </div>
                              </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                              <span style={{ fontSize: 11.5, color: "#64748B" }}>{fmtDate(log.timestamp)}</span>
                              {expanded ? <ChevronDown size={16} color="#64748B" /> : <ChevronRight size={16} color="#64748B" />}
                            </div>
                          </div>

                          {expanded && (
                            <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed #CBD5E1", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, fontSize: 12 }}>
                              <div>
                                <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", marginBottom: 4 }}>Previous Value</div>
                                <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 8, padding: 8, fontFamily: "monospace", wordBreak: "break-word" }}>
                                  {log.previousValue || "—"}
                                </div>
                              </div>
                              <div>
                                <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", marginBottom: 4 }}>New Value</div>
                                <div style={{ background: "#ECFDF5", border: "1px solid #A7F3D0", borderRadius: 8, padding: 8, fontFamily: "monospace", wordBreak: "break-word" }}>
                                  {log.newValue || "—"}
                                </div>
                              </div>
                              {log.failureReason && (
                                <div style={{ gridColumn: "1 / -1", background: "#FEF2F2", color: "#991B1B", padding: 8, borderRadius: 8, fontSize: 12 }}>
                                  <strong>Failure Reason:</strong> {log.failureReason}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {auditPages > 1 && (
                  <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: "#64748B" }}>Total: {auditTotal} events</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button type="button" className="page-btn" disabled={auditPage === 0} onClick={() => setAuditPage((p) => p - 1)}>← Prev</button>
                      <span style={{ fontSize: 12, color: "#64748B", alignSelf: "center" }}>Page {auditPage + 1} of {auditPages}</span>
                      <button type="button" className="page-btn" disabled={auditPage >= auditPages - 1} onClick={() => setAuditPage((p) => p + 1)}>Next →</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── SECURITY ACTION CONFIRMATION DIALOG ── */}
      {confirmState && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1200,
            background: "rgba(15,23,42,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div style={{ background: "#fff", borderRadius: 16, maxWidth: 420, width: "100%", padding: 24, boxShadow: "0 20px 50px rgba(0,0,0,0.28)" }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A", marginBottom: 8 }}>{confirmState.title}</div>
            <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.5, marginBottom: 14 }}>{confirmState.desc}</div>
            {confirmState.needsReason && (
              <input
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Reason for locking account (optional)"
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #CBD5E1", fontSize: 13, marginBottom: 16 }}
              />
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="btn-outline"
                onClick={() => { setConfirmState(null); setActionReason(""); }}
                disabled={actionBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeSecurityAction}
                disabled={actionBusy}
                style={{
                  background: confirmState.danger ? "#DC2626" : "#2563EB",
                  color: "#fff",
                  border: "none",
                  borderRadius: 9,
                  padding: "9px 18px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {actionBusy ? "Processing…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, mono = false }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid #F1F5F9", fontSize: 12.5, gap: 10 }}>
      <span style={{ color: "#64748B" }}>{label}</span>
      <span style={{ fontWeight: 600, color: "#0F172A", fontFamily: mono ? "monospace" : "inherit", textAlign: "right" }}>{value}</span>
    </div>
  );
}

const thStyle = { fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", padding: "10px 14px", textAlign: "left", borderBottom: "1px solid #E2E8F0" };
const tdStyle = { fontSize: 12.5, color: "#1E293B", padding: "10px 14px", borderBottom: "1px solid #F1F5F9" };
const filterSelectStyle = { padding: "7px 10px", borderRadius: 8, border: "1px solid #CBD5E1", fontSize: 12.5, background: "#fff", outline: "none" };
