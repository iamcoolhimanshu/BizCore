import React, { useState, useMemo } from "react";
import api from "../../api/api";

const LOC_EXC_TYPES = [
  { value: "LOCAL_STRIKE", label: "Local Strike" },
  { value: "HEAVY_CROWD", label: "Heavy Crowd" },
  { value: "ROAD_BLOCK", label: "Road Block" },
  { value: "FLOOD", label: "Flood" },
  { value: "NATURAL_DISASTER", label: "Natural Disaster" },
  { value: "EMERGENCY_CLOSURE", label: "Emergency Closure" },
  { value: "PUBLIC_DISTURBANCE", label: "Public Disturbance" },
  { value: "OTHER", label: "Other" },
];

const ENG_EXC_TYPES = [
  { value: "LEAVE", label: "Leave" },
  { value: "SICK_LEAVE", label: "Sick Leave" },
  { value: "EMERGENCY_LEAVE", label: "Emergency Leave" },
  { value: "PERSONAL_UNAVAILABILITY", label: "Personal Unavailability" },
  { value: "TRAINING", label: "Training" },
  { value: "SUSPENSION", label: "Suspension" },
  { value: "OTHER", label: "Other" },
];

const STATUS_STYLE = {
  ACTIVE: { bg: "#FEF2F2", color: "#DC2626" },
  UPCOMING: { bg: "#FFFBEB", color: "#D97706" },
  EXPIRED: { bg: "#F1F5F9", color: "#64748B" },
  RESOLVED: { bg: "#ECFDF5", color: "#059669" },
  CANCELLED: { bg: "#F1F5F9", color: "#475569" },
};

const emptyLocForm = () => ({
  id: null,
  exceptionName: "",
  exceptionType: "LOCAL_STRIKE",
  companyId: "",
  companyName: "",
  locationId: "",
  locationName: "",
  affectedArea: "",
  startDateTime: "",
  endDateTime: "",
  impactType: "RESTRICTED",
  allocationBehaviour: "BLOCK_ALLOCATION",
  reason: "",
});

const emptyEngForm = () => ({
  id: null,
  exceptionName: "",
  exceptionType: "LEAVE",
  companyId: "",
  companyName: "",
  engineerId: "",
  engineerCode: "",
  engineerName: "",
  startDateTime: "",
  endDateTime: "",
  availabilityStatus: "UNAVAILABLE",
  reason: "",
  source: "MANUAL",
});

export default function CalendarExceptionTab({
  locExceptions,
  engExceptions,
  excStats,
  companies,
  serviceLocations,
  engineers,
  onReload,
  notify,
}) {
  const [subTab, setSubTab] = useState("location");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [locModalOpen, setLocModalOpen] = useState(false);
  const [locForm, setLocForm] = useState(emptyLocForm);
  const [savingLoc, setSavingLoc] = useState(false);

  const [engModalOpen, setEngModalOpen] = useState(false);
  const [engForm, setEngForm] = useState(emptyEngForm);
  const [savingEng, setSavingEng] = useState(false);

  const filteredLoc = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (locExceptions || []).filter((e) => {
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (!q) return true;
      return `${e.exceptionCode || ""} ${e.exceptionName || ""} ${e.locationName || ""} ${e.affectedArea || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [locExceptions, search, statusFilter]);

  const filteredEng = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (engExceptions || []).filter((e) => {
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (!q) return true;
      return `${e.exceptionCode || ""} ${e.exceptionName || ""} ${e.engineerName || ""} ${e.engineerCode || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [engExceptions, search, statusFilter]);

  const saveLocException = async () => {
    if (!locForm.exceptionName?.trim() || !locForm.startDateTime || !locForm.endDateTime) {
      notify("Exception Name, Start Date & Time, and End Date & Time are required.", "error");
      return;
    }
    setSavingLoc(true);
    try {
      const payload = {
        ...locForm,
        companyId: locForm.companyId ? Number(locForm.companyId) : null,
        locationId: locForm.locationId ? Number(locForm.locationId) : null,
      };
      if (locForm.id) {
        await api.put(`/calendar/exceptions/location/${locForm.id}`, payload);
        notify("Location exception updated");
      } else {
        await api.post("/calendar/exceptions/location", payload);
        notify("Location exception created");
      }
      setLocModalOpen(false);
      onReload();
    } catch (e) {
      notify(e?.response?.data?.error || "Failed to save location exception", "error");
    } finally {
      setSavingLoc(false);
    }
  };

  const saveEngException = async () => {
    if (!engForm.exceptionName?.trim() || !engForm.engineerId || !engForm.startDateTime || !engForm.endDateTime) {
      notify("Exception Name, Service Engineer, Start Date & Time, and End Date & Time are required.", "error");
      return;
    }
    setSavingEng(true);
    try {
      const payload = {
        ...engForm,
        companyId: engForm.companyId ? Number(engForm.companyId) : null,
        engineerId: Number(engForm.engineerId),
      };
      if (engForm.id) {
        await api.put(`/calendar/exceptions/engineer/${engForm.id}`, payload);
        notify("Engineer exception updated");
      } else {
        await api.post("/calendar/exceptions/engineer", payload);
        notify("Engineer exception created");
      }
      setEngModalOpen(false);
      onReload();
    } catch (e) {
      notify(e?.response?.data?.error || "Failed to save engineer exception", "error");
    } finally {
      setSavingEng(false);
    }
  };

  const changeStatus = async (kind, id, status) => {
    try {
      await api.patch(`/calendar/exceptions/${kind}/${id}/status`, { status });
      notify(`Exception marked as ${status}`);
      onReload();
    } catch (e) {
      notify(e?.response?.data?.error || "Failed to update exception status", "error");
    }
  };

  const deleteException = async (kind, id) => {
    try {
      await api.delete(`/calendar/exceptions/${kind}/${id}`);
      notify("Exception deleted", "warning");
      onReload();
    } catch {
      notify("Failed to delete exception", "error");
    }
  };

  return (
    <div>
      {/* 4 KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 18 }}>
        <div style={{ background: "linear-gradient(135deg,#1D4ED8,#2563EB)", borderRadius: 14, padding: "16px 20px", color: "#fff" }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.8, textTransform: "uppercase" }}>Total Exceptions</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{excStats?.totalExceptions ?? 0}</div>
        </div>
        <div style={{ background: "linear-gradient(135deg,#DC2626,#EF4444)", borderRadius: 14, padding: "16px 20px", color: "#fff" }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.8, textTransform: "uppercase" }}>Active Exceptions</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{excStats?.activeExceptions ?? 0}</div>
        </div>
        <div style={{ background: "linear-gradient(135deg,#D97706,#F59E0B)", borderRadius: 14, padding: "16px 20px", color: "#fff" }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.8, textTransform: "uppercase" }}>Upcoming Exceptions</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{excStats?.upcomingExceptions ?? 0}</div>
        </div>
        <div style={{ background: "linear-gradient(135deg,#059669,#10B981)", borderRadius: 14, padding: "16px 20px", color: "#fff" }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.8, textTransform: "uppercase" }}>Resolved / Cancelled</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{excStats?.resolvedCancelledExceptions ?? 0}</div>
        </div>
      </div>

      {/* Sub-Tabs & Toolbar */}
      <div className="main-card">
        <div className="card-hdr" style={{ flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className={`btn-sm ${subTab === "location" ? "btn-primary btn-teal" : "btn-outline"}`}
              onClick={() => setSubTab("location")}
            >
              A. Location-Based Exceptions ({locExceptions.length})
            </button>
            <button
              type="button"
              className={`btn-sm ${subTab === "engineer" ? "btn-primary btn-teal" : "btn-outline"}`}
              onClick={() => setSubTab("engineer")}
            >
              B. Engineer-Based Exceptions ({engExceptions.length})
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input
              className="form-input"
              style={{ width: 220, padding: "6px 10px" }}
              placeholder="Search exceptions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 140, padding: "6px 10px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="EXPIRED">Expired</option>
            </select>
            {subTab === "location" ? (
              <button
                type="button"
                className="btn-primary btn-teal btn-sm"
                onClick={() => {
                  setLocForm(emptyLocForm());
                  setLocModalOpen(true);
                }}
              >
                + Add Location Exception
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary btn-teal btn-sm"
                onClick={() => {
                  setEngForm(emptyEngForm());
                  setEngModalOpen(true);
                }}
              >
                + Add Engineer Exception
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          {subTab === "location" ? (
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
                  {["Code", "Exception Name", "Type", "Location & Area", "Time Range", "Behaviour", "Status", "Actions"].map((h) => (
                    <th key={h} style={{ padding: "11px 14px", fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredLoc.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ padding: 36, textAlign: "center", color: "#94A3B8" }}>
                      No location-based exceptions found.
                    </td>
                  </tr>
                ) : (
                  filteredLoc.map((ex) => {
                    const st = STATUS_STYLE[ex.status] || STATUS_STYLE.EXPIRED;
                    return (
                      <tr key={ex.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                        <td style={{ padding: "11px 14px", fontFamily: "monospace", fontWeight: 700, color: "#0369A1" }}>{ex.exceptionCode}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 600 }}>
                          {ex.exceptionName}
                          {ex.companyName && <div style={{ fontSize: 11, color: "#64748B" }}>{ex.companyName}</div>}
                        </td>
                        <td style={{ padding: "11px 14px", fontSize: 12 }}>{ex.exceptionType}</td>
                        <td style={{ padding: "11px 14px", fontSize: 12 }}>
                          <div>{ex.locationName || "All Locations"}</div>
                          {ex.affectedArea && <div style={{ fontSize: 11, color: "#64748B" }}>Area: {ex.affectedArea}</div>}
                        </td>
                        <td style={{ padding: "11px 14px", fontSize: 11.5 }}>
                          {ex.startDateTime?.replace("T", " ").slice(0, 16)} → {ex.endDateTime?.replace("T", " ").slice(0, 16)}
                        </td>
                        <td style={{ padding: "11px 14px", fontSize: 11.5 }}>
                          <span className="badge" style={{ background: "#EEF2FF", color: "#1E40AF" }}>{ex.allocationBehaviour}</span>
                        </td>
                        <td style={{ padding: "11px 14px" }}>
                          <span className="badge" style={{ background: st.bg, color: st.color }}>{ex.status}</span>
                        </td>
                        <td style={{ padding: "11px 14px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => {
                                setLocForm({
                                  ...ex,
                                  companyId: ex.companyId ? String(ex.companyId) : "",
                                  locationId: ex.locationId ? String(ex.locationId) : "",
                                  startDateTime: ex.startDateTime ? ex.startDateTime.slice(0, 16) : "",
                                  endDateTime: ex.endDateTime ? ex.endDateTime.slice(0, 16) : "",
                                });
                                setLocModalOpen(true);
                              }}
                            >
                              Edit
                            </button>
                            {(ex.status === "ACTIVE" || ex.status === "UPCOMING") && (
                              <button type="button" className="btn-outline btn-sm" onClick={() => changeStatus("location", ex.id, "RESOLVED")}>
                                Resolve
                              </button>
                            )}
                            <button type="button" className="btn-outline btn-sm" style={{ color: "#DC2626" }} onClick={() => deleteException("location", ex.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
                  {["Code", "Exception Name", "Engineer", "Type", "Time Range", "Availability", "Source", "Status", "Actions"].map((h) => (
                    <th key={h} style={{ padding: "11px 14px", fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredEng.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ padding: 36, textAlign: "center", color: "#94A3B8" }}>
                      No engineer-based exceptions found.
                    </td>
                  </tr>
                ) : (
                  filteredEng.map((ex) => {
                    const st = STATUS_STYLE[ex.status] || STATUS_STYLE.EXPIRED;
                    return (
                      <tr key={ex.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                        <td style={{ padding: "11px 14px", fontFamily: "monospace", fontWeight: 700, color: "#0369A1" }}>{ex.exceptionCode}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 600 }}>{ex.exceptionName}</td>
                        <td style={{ padding: "11px 14px", fontSize: 12 }}>
                          <div>{ex.engineerName}</div>
                          <div style={{ fontSize: 11, color: "#64748B", fontFamily: "monospace" }}>{ex.engineerCode}</div>
                        </td>
                        <td style={{ padding: "11px 14px", fontSize: 12 }}>{ex.exceptionType}</td>
                        <td style={{ padding: "11px 14px", fontSize: 11.5 }}>
                          {ex.startDateTime?.replace("T", " ").slice(0, 16)} → {ex.endDateTime?.replace("T", " ").slice(0, 16)}
                        </td>
                        <td style={{ padding: "11px 14px" }}>
                          <span className="badge" style={{ background: "#FEF2F2", color: "#B91C1C" }}>{ex.availabilityStatus}</span>
                        </td>
                        <td style={{ padding: "11px 14px" }}>
                          <span className="badge" style={{ background: ex.source === "LEAVE_MANAGEMENT" ? "#F3E8FF" : "#E0F2FE", color: ex.source === "LEAVE_MANAGEMENT" ? "#7C3AED" : "#0369A1" }}>
                            {ex.source}{ex.referenceRecordCode ? ` (${ex.referenceRecordCode})` : ""}
                          </span>
                        </td>
                        <td style={{ padding: "11px 14px" }}>
                          <span className="badge" style={{ background: st.bg, color: st.color }}>{ex.status}</span>
                        </td>
                        <td style={{ padding: "11px 14px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            {ex.source === "MANUAL" && (
                              <button
                                type="button"
                                className="btn-outline btn-sm"
                                onClick={() => {
                                  setEngForm({
                                    ...ex,
                                    companyId: ex.companyId ? String(ex.companyId) : "",
                                    engineerId: ex.engineerId ? String(ex.engineerId) : "",
                                    startDateTime: ex.startDateTime ? ex.startDateTime.slice(0, 16) : "",
                                    endDateTime: ex.endDateTime ? ex.endDateTime.slice(0, 16) : "",
                                  });
                                  setEngModalOpen(true);
                                }}
                              >
                                Edit
                              </button>
                            )}
                            {(ex.status === "ACTIVE" || ex.status === "UPCOMING") && (
                              <button type="button" className="btn-outline btn-sm" onClick={() => changeStatus("engineer", ex.id, "RESOLVED")}>
                                Resolve
                              </button>
                            )}
                            <button type="button" className="btn-outline btn-sm" style={{ color: "#DC2626" }} onClick={() => deleteException("engineer", ex.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Location Exception Modal */}
      {locModalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setLocModalOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 560 }}>
            <div className="modal-hdr">
              <div className="modal-hdr-title">{locForm.id ? "Edit Location Exception" : "New Location-Based Exception"}</div>
              <button className="modal-close" onClick={() => setLocModalOpen(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Exception Name *</label>
                  <input className="form-input" placeholder="e.g. City Bandh / Flood" value={locForm.exceptionName} onChange={(e) => setLocForm((p) => ({ ...p, exceptionName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Exception Type *</label>
                  <select className="form-select" value={locForm.exceptionType} onChange={(e) => setLocForm((p) => ({ ...p, exceptionType: e.target.value }))}>
                    {LOC_EXC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <select
                    className="form-select"
                    value={locForm.companyId}
                    onChange={(e) => {
                      const comp = companies.find((c) => String(c.id) === e.target.value);
                      setLocForm((p) => ({ ...p, companyId: e.target.value, companyName: comp ? comp.company_name : "" }));
                    }}
                  >
                    <option value="">-- All Companies --</option>
                    {companies.map((c) => <option key={c.id} value={String(c.id)}>{c.company_name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <select
                    className="form-select"
                    value={locForm.locationId}
                    onChange={(e) => {
                      const loc = serviceLocations.find((l) => String(l.id) === e.target.value);
                      setLocForm((p) => ({ ...p, locationId: e.target.value, locationName: loc ? loc.locationName : "" }));
                    }}
                  >
                    <option value="">-- Select Service Location --</option>
                    {serviceLocations.map((l) => <option key={l.id} value={String(l.id)}>{l.locationName} ({l.city})</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">Affected Area / Service Zone (Optional)</label>
                  <input className="form-input" placeholder="e.g. Andheri East, MIDC (comma-separated)" value={locForm.affectedArea} onChange={(e) => setLocForm((p) => ({ ...p, affectedArea: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date &amp; Time *</label>
                  <input type="datetime-local" className="form-input" value={locForm.startDateTime} onChange={(e) => setLocForm((p) => ({ ...p, startDateTime: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date &amp; Time *</label>
                  <input type="datetime-local" className="form-input" value={locForm.endDateTime} onChange={(e) => setLocForm((p) => ({ ...p, endDateTime: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Impact Type</label>
                  <select className="form-select" value={locForm.impactType} onChange={(e) => setLocForm((p) => ({ ...p, impactType: e.target.value }))}>
                    <option value="RESTRICTED">Restricted</option>
                    <option value="COMPLETELY_UNAVAILABLE">Completely Unavailable</option>
                    <option value="WARNING_ONLY">Warning Only</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Allocation Behaviour</label>
                  <select className="form-select" value={locForm.allocationBehaviour} onChange={(e) => setLocForm((p) => ({ ...p, allocationBehaviour: e.target.value }))}>
                    <option value="BLOCK_ALLOCATION">Block Allocation</option>
                    <option value="ALLOW_WITH_WARNING">Allow with Warning</option>
                    <option value="REDUCE_ALLOCATION_PRIORITY">Reduce Allocation Priority</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reason / Description</label>
                <input className="form-input" placeholder="Operational details..." value={locForm.reason} onChange={(e) => setLocForm((p) => ({ ...p, reason: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setLocModalOpen(false)}>Cancel</button>
              <button className="btn-primary btn-teal" disabled={savingLoc} onClick={saveLocException}>
                {savingLoc ? "Saving..." : "Save Exception"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Engineer Exception Modal */}
      {engModalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setEngModalOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 560 }}>
            <div className="modal-hdr">
              <div className="modal-hdr-title">{engForm.id ? "Edit Engineer Exception" : "New Engineer-Based Exception"}</div>
              <button className="modal-close" onClick={() => setEngModalOpen(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Exception Name *</label>
                  <input className="form-input" placeholder="e.g. Technical Training" value={engForm.exceptionName} onChange={(e) => setEngForm((p) => ({ ...p, exceptionName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Exception Type *</label>
                  <select className="form-select" value={engForm.exceptionType} onChange={(e) => setEngForm((p) => ({ ...p, exceptionType: e.target.value }))}>
                    {ENG_EXC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <select
                    className="form-select"
                    value={engForm.companyId}
                    onChange={(e) => {
                      const comp = companies.find((c) => String(c.id) === e.target.value);
                      setEngForm((p) => ({ ...p, companyId: e.target.value, companyName: comp ? comp.company_name : "" }));
                    }}
                  >
                    <option value="">-- Select Company --</option>
                    {companies.map((c) => <option key={c.id} value={String(c.id)}>{c.company_name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Service Engineer *</label>
                  <select
                    className="form-select"
                    value={engForm.engineerId}
                    onChange={(e) => {
                      const eng = engineers.find((x) => String(x.id) === e.target.value);
                      setEngForm((p) => ({
                        ...p,
                        engineerId: e.target.value,
                        engineerCode: eng ? eng.engineerCode : "",
                        engineerName: eng ? (eng.fullName || eng.engineerName) : "",
                      }));
                    }}
                  >
                    <option value="">-- Select Engineer --</option>
                    {engineers.map((eng) => (
                      <option key={eng.id} value={String(eng.id)}>
                        {eng.fullName || eng.engineerName} ({eng.engineerCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date &amp; Time *</label>
                  <input type="datetime-local" className="form-input" value={engForm.startDateTime} onChange={(e) => setEngForm((p) => ({ ...p, startDateTime: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date &amp; Time *</label>
                  <input type="datetime-local" className="form-input" value={engForm.endDateTime} onChange={(e) => setEngForm((p) => ({ ...p, endDateTime: e.target.value }))} />
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">Availability Status</label>
                  <select className="form-select" value={engForm.availabilityStatus} onChange={(e) => setEngForm((p) => ({ ...p, availabilityStatus: e.target.value }))}>
                    <option value="UNAVAILABLE">Unavailable</option>
                    <option value="RESTRICTED">Restricted</option>
                    <option value="AVAILABLE">Available</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <input className="form-input" placeholder="Reason for unavailability..." value={engForm.reason} onChange={(e) => setEngForm((p) => ({ ...p, reason: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setEngModalOpen(false)}>Cancel</button>
              <button className="btn-primary btn-teal" disabled={savingEng} onClick={saveEngException}>
                {savingEng ? "Saving..." : "Save Exception"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
