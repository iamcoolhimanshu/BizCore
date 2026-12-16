import React, { useState } from "react";
import {
  Users as UsersIcon,
  UserCheck,
  UserX,
  Mail,
  Lock,
  UserPlus,
  ShieldAlert,
  Clock,
  Building2,
  Briefcase,
  Award,
  Activity,
  CheckCircle2,
  XCircle,
  Monitor,
} from "lucide-react";

const CHART_COLORS = [
  "#2563EB",
  "#0891B2",
  "#7C3AED",
  "#059669",
  "#D97706",
  "#E11D48",
  "#4F46E5",
  "#0D9488",
];

const STATUS_COLORS = {
  ACTIVE: "#10B981",
  INACTIVE: "#64748B",
  PENDING: "#F59E0B",
  LOCKED: "#EF4444",
};

function HorizontalBarChart({ title, subtitle, icon: Icon, data = [], emptyText = "No records found" }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const total = data.reduce((sum, d) => sum + Number(d.count || 0), 0);
  const max = Math.max(...data.map((d) => Number(d.count || 0)), 1);

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        border: "1px solid #E2E8F0",
        boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        minHeight: 250,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "#EFF6FF",
              color: "#2563EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon size={17} />
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>{title}</div>
            <div style={{ fontSize: 11.5, color: "#64748B" }}>{subtitle}</div>
          </div>
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: "#64748B", background: "#F8FAFC", padding: "3px 9px", borderRadius: 99, border: "1px solid #E2E8F0" }}>
          {total} total
        </span>
      </div>

      {data.length === 0 ? (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#94A3B8", fontSize: 12.5 }}>
          {emptyText}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
          {data.slice(0, 6).map((item, idx) => {
            const count = Number(item.count || 0);
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            const widthPct = Math.max((count / max) * 100, 4);
            const color = CHART_COLORS[idx % CHART_COLORS.length];
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={item.label || idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{
                  padding: "4px 6px",
                  borderRadius: 8,
                  background: isHovered ? "#F8FAFC" : "transparent",
                  transition: "background 0.15s",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "68%" }}>
                    {item.label || "Unassigned"}
                  </span>
                  <span style={{ fontWeight: 700, color: "#0F172A" }}>
                    {count} <span style={{ color: "#64748B", fontWeight: 500 }}>({pct}%)</span>
                  </span>
                </div>
                <div style={{ height: 7, background: "#F1F5F9", borderRadius: 99, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${widthPct}%`,
                      height: "100%",
                      background: color,
                      borderRadius: 99,
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusDonutChart({ distribution = [], total = 0, activeFilter, onSelectStatus }) {
  const size = 148;
  const stroke = 20;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  let offset = 0;
  const segments = distribution.map((d) => {
    const count = Number(d.count || 0);
    const ratio = total > 0 ? count / total : 0;
    const dash = ratio * circ;
    const seg = { ...d, count, dash, offset, color: STATUS_COLORS[d.key] || "#94A3B8" };
    offset += dash;
    return seg;
  });

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        border: "1px solid #E2E8F0",
        boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        minHeight: 250,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: "#ECFDF5",
            color: "#059669",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Activity size={17} />
        </div>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>User Status Distribution</div>
          <div style={{ fontSize: 11.5, color: "#64748B" }}>Click any status to filter directory</div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", gap: 16, flex: 1, flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
          <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1F5F9" strokeWidth={stroke} />
            {segments.map((seg) =>
              seg.count > 0 ? (
                <circle
                  key={seg.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${seg.dash} ${circ - seg.dash}`}
                  strokeDashoffset={-seg.offset}
                  style={{ cursor: "pointer", transition: "opacity 0.2s" }}
                  onClick={() => onSelectStatus(activeFilter === seg.key ? "ALL" : seg.key)}
                />
              ) : null
            )}
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A", lineHeight: 1 }}>{total}</div>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", marginTop: 3 }}>
              Users
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 135 }}>
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
            const selected = activeFilter === seg.key;
            return (
              <button
                key={seg.key}
                type="button"
                onClick={() => onSelectStatus(selected ? "ALL" : seg.key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: selected ? `1.5px solid ${seg.color}` : "1px solid #F1F5F9",
                  background: selected ? "#F8FAFC" : "#fff",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, fontWeight: 600, color: "#334155" }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: seg.color }} />
                  {seg.label}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#0F172A" }}>
                  {seg.count} <span style={{ color: "#94A3B8", fontWeight: 500 }}>({pct}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function UserOverviewPanel({
  stats,
  loading,
  activeStatusFilter,
  onSelectKpiFilter,
  onOpenUser360,
}) {
  const s = stats || {};
  const total = Number(s.totalUsers || 0);

  const kpis = [
    {
      key: "ALL",
      label: "Total Users",
      value: total,
      sub: "100% of scoped directory",
      icon: UsersIcon,
      gradient: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)",
      shadow: "rgba(37,99,235,0.24)",
    },
    {
      key: "ACTIVE",
      label: "Active Users",
      value: Number(s.activeUsers || 0),
      sub: `${s.activePct || 0}% of total users`,
      icon: UserCheck,
      gradient: "linear-gradient(135deg, #065F46 0%, #059669 100%)",
      shadow: "rgba(5,150,105,0.24)",
    },
    {
      key: "INACTIVE",
      label: "Inactive Users",
      value: Number(s.inactiveUsers || 0),
      sub: `${s.inactivePct || 0}% deactivated`,
      icon: UserX,
      gradient: "linear-gradient(135deg, #334155 0%, #475569 100%)",
      shadow: "rgba(71,85,105,0.22)",
    },
    {
      key: "PENDING",
      label: "Pending Invitations",
      value: Number(s.pendingInvitations || 0),
      sub: `${s.pendingPct || 0}% awaiting setup`,
      icon: Mail,
      gradient: "linear-gradient(135deg, #B45309 0%, #D97706 100%)",
      shadow: "rgba(217,119,6,0.24)",
    },
    {
      key: "LOCKED",
      label: "Locked Accounts",
      value: Number(s.lockedAccounts || 0),
      sub: `${s.lockedPct || 0}% security locked`,
      icon: Lock,
      gradient: "linear-gradient(135deg, #991B1B 0%, #DC2626 100%)",
      shadow: "rgba(220,38,38,0.24)",
    },
    {
      key: "RECENT",
      label: "Recently Added (30d)",
      value: Number(s.recentlyAddedUsers || 0),
      sub: `${s.recentlyAddedPct || 0}% joined last 30d`,
      icon: UserPlus,
      gradient: "linear-gradient(135deg, #0E7490 0%, #0891B2 100%)",
      shadow: "rgba(8,145,178,0.24)",
    },
  ];

  const formatTime = (val) => {
    if (!val) return "—";
    try {
      return new Date(val).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(val);
    }
  };

  return (
    <div style={{ marginBottom: 24 }}>
      {/* ── 6 KPI CARDS ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 14,
          marginBottom: 18,
        }}
      >
        {kpis.map((k) => {
          const Icon = k.icon;
          const isSelected = activeStatusFilter === k.key;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => onSelectKpiFilter(isSelected && k.key !== "ALL" ? "ALL" : k.key)}
              style={{
                background: k.gradient,
                borderRadius: 14,
                padding: "16px 18px",
                border: isSelected ? "2px solid #93C5FD" : "2px solid transparent",
                boxShadow: isSelected ? `0 8px 24px ${k.shadow}` : `0 4px 16px ${k.shadow}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
                textAlign: "left",
                position: "relative",
                overflow: "hidden",
                transition: "transform 0.16s ease, box-shadow 0.16s ease",
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "rgba(255,255,255,0.78)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {k.label}
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#fff", lineHeight: 1.1, margin: "6px 0 4px" }}>
                  {loading ? "—" : k.value}
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.72)", fontWeight: 500 }}>
                  {k.sub}
                </div>
              </div>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 11,
                  background: "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.22)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>
            </button>
          );
        })}
      </div>

      {/* ── CHARTS GRID ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 16,
          marginBottom: 18,
        }}
      >
        <StatusDonutChart
          distribution={s.statusDistribution || []}
          total={total}
          activeFilter={activeStatusFilter}
          onSelectStatus={onSelectKpiFilter}
        />
        <HorizontalBarChart
          title="Users by Role"
          subtitle="Active role distribution"
          icon={Award}
          data={s.usersByRole || []}
          emptyText="No role assignments yet"
        />
        <HorizontalBarChart
          title="Users by Department"
          subtitle="Department headcount"
          icon={Briefcase}
          data={s.usersByDepartment || []}
          emptyText="No departments assigned"
        />
        <HorizontalBarChart
          title="Users by Organization"
          subtitle="Tenant & workspace breakdown"
          icon={Building2}
          data={s.usersByOrganization || []}
          emptyText="No organization records"
        />
      </div>

      {/* ── RECENTLY ADDED + RECENT LOGIN ACTIVITY ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 16,
        }}
      >
        {/* Recently Added Users */}
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            border: "1px solid #E2E8F0",
            boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "14px 18px", borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <UserPlus size={16} color="#2563EB" />
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>Recently Added Users</span>
            </div>
            <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>Latest {(s.recentlyAddedList || []).length}</span>
          </div>
          <div style={{ padding: "8px 14px" }}>
            {(s.recentlyAddedList || []).length === 0 ? (
              <div style={{ padding: "28px 12px", textAlign: "center", color: "#94A3B8", fontSize: 12.5 }}>
                No recently added users
              </div>
            ) : (
              (s.recentlyAddedList || []).slice(0, 5).map((u) => (
                <div
                  key={u.userId}
                  onClick={() => onOpenUser360 && onOpenUser360(u.userId)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 8px",
                    borderBottom: "1px solid #F8FAFC",
                    cursor: "pointer",
                    borderRadius: 8,
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#F8FAFC"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "#EFF6FF",
                        color: "#2563EB",
                        fontWeight: 700,
                        fontSize: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {(u.fullName || u.email || "?").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>{u.fullName || u.username}</div>
                      <div style={{ fontSize: 11, color: "#64748B" }}>{u.email}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: "2px 8px",
                        borderRadius: 99,
                        background: u.statusCategory === "LOCKED" ? "#FEE2E2" : u.statusCategory === "INACTIVE" ? "#F1F5F9" : "#D1FAE5",
                        color: u.statusCategory === "LOCKED" ? "#B91C1C" : u.statusCategory === "INACTIVE" ? "#475569" : "#065F46",
                      }}
                    >
                      {u.statusCategory || "ACTIVE"}
                    </span>
                    <div style={{ fontSize: 10.5, color: "#94A3B8", marginTop: 3 }}>{formatTime(u.createdate)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Login Activity */}
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            border: "1px solid #E2E8F0",
            boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "14px 18px", borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ShieldAlert size={16} color="#0891B2" />
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>Recent Login Activity</span>
            </div>
            <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>Live Auth Stream</span>
          </div>
          <div style={{ padding: "8px 14px" }}>
            {(s.recentLoginActivity || []).length === 0 ? (
              <div style={{ padding: "28px 12px", textAlign: "center", color: "#94A3B8", fontSize: 12.5 }}>
                No login events recorded yet
              </div>
            ) : (
              (s.recentLoginActivity || []).slice(0, 5).map((evt) => {
                const ok = evt.status === "SUCCESS";
                return (
                  <div
                    key={evt.id}
                    onClick={() => evt.userId && onOpenUser360 && onOpenUser360(evt.userId)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 8px",
                      borderBottom: "1px solid #F8FAFC",
                      cursor: evt.userId ? "pointer" : "default",
                      borderRadius: 8,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "#F8FAFC"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {ok ? <CheckCircle2 size={16} color="#10B981" /> : <XCircle size={16} color="#EF4444" />}
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>
                          {evt.userName || evt.email || "Unknown User"}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748B", display: "flex", alignItems: "center", gap: 6 }}>
                          <Monitor size={11} />
                          <span>{evt.ipAddress || "—"}</span>
                          {evt.deviceType && <span>· {evt.deviceType}</span>}
                          {evt.browserName && <span>· {evt.browserName}</span>}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 99,
                          background: ok ? "#D1FAE5" : "#FEE2E2",
                          color: ok ? "#065F46" : "#B91C1C",
                        }}
                      >
                        {evt.status}
                      </span>
                      <div style={{ fontSize: 10.5, color: "#94A3B8", marginTop: 3, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 3 }}>
                        <Clock size={10} />
                        {formatTime(evt.loginTimestamp)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
