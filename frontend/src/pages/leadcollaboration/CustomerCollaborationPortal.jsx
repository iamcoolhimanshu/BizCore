import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import leadCollaborationApi from "../../api/leadCollaborationApi";
import { LeadCollaborationStyles } from "./leadCollaborationStyles.jsx";
import ForumIcon from "@mui/icons-material/Forum";
import LockIcon from "@mui/icons-material/Lock";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import EventIcon from "@mui/icons-material/Event";
import InfoIcon from "@mui/icons-material/Info";
import HeadsetMicIcon from "@mui/icons-material/HeadsetMic";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import DownloadIcon from "@mui/icons-material/Download";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EditCalendarIcon from "@mui/icons-material/EditCalendar";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import TimelineIcon from "@mui/icons-material/Timeline";

export default function CustomerCollaborationPortal() {
  const { token } = useParams();
  const [portalData, setPortalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittingInvite, setSubmittingInvite] = useState(false);
  const [submittingReschedule, setSubmittingReschedule] = useState(false);
  const [actionDocId, setActionDocId] = useState(null);
  const [activeTab, setActiveTab] = useState("home");

  // Auth OTP State
  const [userEmail, setUserEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState("");

  // Modals
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({
    requestedNewTime: "",
    reason: "",
  });

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [stakeholderData, setStakeholderData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    designation: "Engineering Head",
    department: "Projects",
  });

  const loadPortalData = async () => {
    try {
      setLoading(true);
      const res = await leadCollaborationApi.getPublicPortalData(token);
      setPortalData(res);
    } catch (err) {
      console.error("Failed to load portal data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadPortalData();
  }, [token]);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      await leadCollaborationApi.requestOtp(token, userEmail);
      setOtpSent(true);
    } catch (err) {
      console.error("OTP Error", err);
      setAuthError(err.response?.data?.message || "Failed to send OTP verification code. Please check your email / mobile.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await leadCollaborationApi.verifyOtp(token, userEmail, otpCode);
      setCurrentUser(res.user);
    } catch (err) {
      console.error("Verify Error", err);
      setAuthError(err.response?.data?.message || "Invalid OTP code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDocumentAccess = async (docId, accessType) => {
    try {
      setActionDocId(docId);
      const email = currentUser?.email || userEmail || "";
      if (accessType === "VIEW") {
        const viewUrl = leadCollaborationApi.getPublicDocumentViewUrl(token, docId, email);
        window.open(viewUrl, "_blank");
      } else {
        const downloadUrl = leadCollaborationApi.getPublicDocumentDownloadUrl(token, docId, email);
        window.location.href = downloadUrl;
      }
      setTimeout(() => {
        loadPortalData();
      }, 1200);
    } catch (err) {
      console.error("Failed to access document", err);
    } finally {
      setActionDocId(null);
    }
  };

  const handleRequestRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingReschedule(true);
      await leadCollaborationApi.requestMeetingReschedule(
        token,
        selectedMeetingId,
        rescheduleData.requestedNewTime,
        rescheduleData.reason,
        currentUser?.fullName || userEmail
      );
      setIsRescheduleModalOpen(false);
      setRescheduleData({ requestedNewTime: "", reason: "" });
      alert("Meeting reschedule request submitted to Sales Representative successfully!");
      loadPortalData();
    } catch (err) {
      console.error("Failed to submit reschedule request", err);
    } finally {
      setSubmittingReschedule(false);
    }
  };

  const handleInviteStakeholder = async (e) => {
    e.preventDefault();
    try {
      setSubmittingInvite(true);
      await leadCollaborationApi.registerCustomerStakeholder(token, stakeholderData);
      setIsInviteModalOpen(false);
      setStakeholderData({ fullName: "", email: "", mobile: "", designation: "Engineering Head", department: "Projects" });
      alert("Stakeholder added to Customer Buying Committee successfully!");
      loadPortalData();
    } catch (err) {
      console.error("Failed to invite stakeholder", err);
    } finally {
      setSubmittingInvite(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#0B132B" }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#3B82F6", display: "flex", alignItems: "center", gap: 10 }}>
          <div className="spinner-sm" style={{ width: 22, height: 22, borderColor: "rgba(59,130,246,0.3)", borderTopColor: "#3B82F6" }} />
          Loading Customer Collaboration Space...
        </div>
      </div>
    );
  }

  const workspace = portalData?.workspace;

  return (
    <div>
      <LeadCollaborationStyles />

      {/* ── HIGH LEVEL CUSTOMER LOGIN SCREEN (Matching Image 2 Spec) ── */}
      {!currentUser ? (
        <div className="auth-page-wrap">
          <div className="auth-bg-circle-1" />
          <div className="auth-bg-circle-2" />
          <div className="auth-particle auth-p1" />
          <div className="auth-particle auth-p2" />
          <div className="auth-particle auth-p3" />
          <div className="auth-particle auth-p4" />
          <div className="auth-particle auth-p5" />
          <div className="auth-particle auth-p6" />

          <div className="auth-card-split">
            {/* Left Hero Brand Panel */}
            <div className="auth-card-left">
              <div>
                <div className="auth-logo-badge">
                  <ForumIcon style={{ fontSize: 24 }} />
                </div>
                <div className="auth-left-title">Welcome Back</div>
                <div className="auth-left-sub">
                  Sign in to access your dedicated Customer Collaboration Workspace for real-time project technical specs, proposals, and meeting schedules.
                </div>

                <div className="auth-ws-pill">
                  <div className="auth-ws-lbl">Company & Opportunity</div>
                  <div className="auth-ws-val">{workspace?.companyName || "Client Portal"}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>{workspace?.leadTitle}</div>
                </div>
              </div>

              <div className="auth-feat-list">
                <div className="auth-feat-item">
                  <CheckCircleIcon style={{ fontSize: 18, color: "#10B981", flexShrink: 0 }} />
                  <span>Secure 6-Digit Email OTP Verification</span>
                </div>
                <div className="auth-feat-item">
                  <CheckCircleIcon style={{ fontSize: 18, color: "#10B981", flexShrink: 0 }} />
                  <span>Live Proposal & BOQ Document Repository</span>
                </div>
                <div className="auth-feat-item">
                  <CheckCircleIcon style={{ fontSize: 18, color: "#10B981", flexShrink: 0 }} />
                  <span>Direct Meeting Reschedule & Stakeholder Invite</span>
                </div>
              </div>

              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 24 }}>
                Powered by BizCore Collaboration Hub &copy; {new Date().getFullYear()}
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="auth-card-right">
              <div className="auth-right-hdr">
                <div className="auth-right-title">Customer Verification</div>
                <div className="auth-right-sub">
                  {!otpSent ? "Enter your registered email address or mobile number." : `Enter the 6-digit verification code sent to ${userEmail}`}
                </div>
              </div>

              {authError && (
                <div className="auth-alert-error">
                  <strong>Verification Error:</strong> {authError}
                </div>
              )}

              {!otpSent ? (
                <form onSubmit={handleRequestOtp}>
                  <div className="auth-input-grp">
                    <label className="auth-input-lbl">Work Email / Mobile Number</label>
                    <input
                      type="text"
                      required
                      className="auth-input-ctrl"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="auth-btn-submit">
                    {submitting ? (
                      <>
                        <div className="spinner-sm" /> Sending OTP Code...
                      </>
                    ) : (
                      <>
                        Send Verification OTP &rarr;
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp}>
                  <div className="auth-alert-info">
                    A 6-digit verification code has been sent to <strong>{userEmail}</strong>. Please check your email inbox or spam folder.
                  </div>

                  <div className="auth-input-grp">
                    <label className="auth-input-lbl">Enter 6-Digit Verification Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      className="auth-input-ctrl"
                      style={{ letterSpacing: 4, fontSize: 18, textAlign: "center", fontWeight: 800 }}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "flex", gap: 12 }}>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="btn-outline"
                      style={{ flex: 1, justifyContent: "center", padding: 14, borderRadius: 12 }}
                    >
                      Back
                    </button>
                    <button type="submit" disabled={submitting} className="auth-btn-submit" style={{ flex: 2, marginTop: 0 }}>
                      {submitting ? (
                        <>
                          <div className="spinner-sm" /> Verifying...
                        </>
                      ) : (
                        <>
                          Verify & Access Workspace &rarr;
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Authenticated Customer Collaboration Workspace — FULLSCREEN 100% LAYOUT */
        <div className="lc-wrap" style={{ background: "#F1F5F9", minHeight: "100vh", padding: "24px 32px" }}>
          {/* Top Customer Header Bar */}
          <div className="header-banner" style={{ marginBottom: 16 }}>
            <div className="header-left">
              <div className="header-icon-wrap" style={{ background: "rgba(255,255,255,0.2)" }}>
                <ForumIcon style={{ fontSize: 26 }} />
              </div>
              <div>
                <div className="header-title">{workspace?.companyName} — Customer Portal</div>
                <div className="header-sub">
                  Project: {workspace?.leadTitle} | Authenticated as <strong>{currentUser?.fullName}</strong> ({currentUser?.roleInOpportunity})
                </div>
              </div>
            </div>

            <button onClick={() => setIsInviteModalOpen(true)} className="btn-new">
              <PersonAddIcon style={{ fontSize: 16 }} /> Invite Stakeholder
            </button>
          </div>

          {/* Navigation Bar */}
          <div style={{ display: "flex", gap: 8, background: "#FFFFFF", padding: 6, borderRadius: 12, border: "1px solid #E2E8F0", marginBottom: 20 }}>
            {[
              { id: "home", label: "Home Summary", icon: <InfoIcon style={{ fontSize: 16 }} /> },
              ...(portalData?.hasProjectBlueprint || portalData?.projectMilestones?.length > 0 ? [
                { id: "milestones", label: `Project Milestones & Timeline (${portalData?.projectMilestones?.length || 0})`, icon: <AccountTreeIcon style={{ fontSize: 16 }} /> }
              ] : []),
              { id: "documents", label: `Shared Documents (${portalData?.documents?.length || 0})`, icon: <InsertDriveFileIcon style={{ fontSize: 16 }} /> },
              { id: "meetings", label: `Meeting Schedule (${portalData?.meetings?.length || 0})`, icon: <EventIcon style={{ fontSize: 16 }} /> },
              { id: "about", label: "Company & Solutions", icon: <ForumIcon style={{ fontSize: 16 }} /> },
              { id: "support", label: "Support & Account Manager", icon: <HeadsetMicIcon style={{ fontSize: 16 }} /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="btn-outline"
                style={{
                  flex: 1,
                  justifyContent: "center",
                  background: activeTab === tab.id ? "#1652CC" : "transparent",
                  color: activeTab === tab.id ? "#FFFFFF" : "#64748B",
                  border: activeTab === tab.id ? "1px solid #1652CC" : "1px solid transparent",
                  borderRadius: 8,
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  transition: "all 0.2s ease"
                }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* TAB: PROJECT MILESTONES & TIMELINE */}
          {activeTab === "milestones" && (
            <div>
              {/* Milestone Blueprint Header */}
              <div className="main-card" style={{ marginBottom: 16, borderLeft: "4px solid #1652CC" }}>
                <div style={{ padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="badge badge-purple" style={{ fontSize: 11, fontWeight: 700 }}>PROJECT BLUEPRINT</span>
                      <span style={{ fontSize: 12, color: "#64748B" }}>Customer Real-Time Tracking</span>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>
                      {portalData?.templateTitle || "Standard Project Execution & Milestones"}
                    </div>
                    <div style={{ fontSize: 12.5, color: "#64748B", marginTop: 2 }}>
                      Track project stages, Gantt chart schedule, milestone deliverables, and next upcoming activities in real time.
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Overall Completion</div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: "#10B981" }}>
                        {Math.round(
                          ((portalData?.projectMilestones?.filter((m) => m.status === "COMPLETED")?.length || 0) /
                            (portalData?.projectMilestones?.length || 1)) *
                            100
                        )}%
                      </div>
                    </div>
                    <div style={{ width: 100, background: "#E2E8F0", height: 10, borderRadius: 99, overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          background: "linear-gradient(90deg, #10B981 0%, #059669 100%)",
                          width: `${Math.round(
                            ((portalData?.projectMilestones?.filter((m) => m.status === "COMPLETED")?.length || 0) /
                              (portalData?.projectMilestones?.length || 1)) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* NEXT ACTIVITIES & FOCUS HIGHLIGHT */}
              {portalData?.projectMilestones?.some((m) => m.status === "IN_PROGRESS" || m.status === "PENDING" || m.status === "SCHEDULED" || !m.status) && (
                <div className="main-card" style={{ marginBottom: 16, background: "linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%)", border: "1px solid #BFDBFE" }}>
                  <div style={{ padding: "16px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <span style={{ fontSize: 16 }}>🚀</span>
                      <div style={{ fontWeight: 800, fontSize: 14, color: "#1E40AF", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        Next Key Activities & Immediate Deliverables
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
                      {portalData?.projectMilestones
                        ?.filter((m) => m.status === "IN_PROGRESS" || m.status === "PENDING" || m.status === "SCHEDULED" || !m.status)
                        ?.slice(0, 3)
                        ?.map((nextAct, nIdx) => (
                          <div key={nIdx} style={{ background: "#FFFFFF", padding: 14, borderRadius: 10, border: "1px solid #DBEAFE", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 6 }}>
                              <span className="badge badge-blue" style={{ fontSize: 10 }}>Stage #{nextAct.sequence || nIdx + 1}</span>
                              <span style={{ fontSize: 11, fontWeight: 700, color: "#2563EB" }}>{nextAct.slaTargetText || `${nextAct.durationDays || 1}d target`}</span>
                            </div>
                            <div style={{ fontWeight: 800, fontSize: 13.5, color: "#0F172A", marginTop: 6 }}>
                              {nextAct.activityName}
                            </div>
                            <div style={{ fontSize: 12, color: "#64748B", marginTop: 3 }}>
                              Deliverable: <strong style={{ color: "#334155" }}>{nextAct.expectedOutput || "Project Milestone"}</strong>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Milestones Cards / Gantt Breakdown */}
              <div className="main-card">
                <div className="section-hdr">
                  <div className="section-hdr-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <TimelineIcon style={{ fontSize: 18, color: "#1652CC" }} /> Project Gantt Chart & Milestone Schedule
                  </div>
                  <div style={{ fontSize: 12, color: "#64748B" }}>
                    Total Project Stages: <strong>{portalData?.projectMilestones?.length || 0}</strong>
                  </div>
                </div>

                <div className="tbl-wrap">
                  {portalData?.projectMilestones?.length > 0 ? (
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: 50 }}>#</th>
                          <th>Stage / Milestone</th>
                          <th>Category</th>
                          <th>SLA / Duration</th>
                          <th>Expected Customer Deliverable</th>
                          <th style={{ width: 180 }}>Gantt Timeline & Progress</th>
                          <th style={{ width: 120 }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {portalData?.projectMilestones?.map((m, idx) => (
                          <tr key={m.id || idx} style={{ background: m.status === "COMPLETED" ? "#F0FDF4" : m.status === "IN_PROGRESS" ? "#EFF6FF" : "inherit" }}>
                            <td style={{ fontWeight: 800, color: "#64748B" }}>{m.sequence || idx + 1}</td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span style={{ fontWeight: 800, color: "#0F172A" }}>{m.activityName}</span>
                                {m.isMilestone && (
                                  <span className="badge badge-purple" style={{ fontSize: 10, padding: "2px 6px" }}>Milestone</span>
                                )}
                              </div>
                            </td>
                            <td>
                              <span className="badge badge-blue">{m.activityCategory}</span>
                            </td>
                            <td style={{ fontWeight: 600, color: "#475569" }}>
                              {m.slaTargetText || `${m.durationDays || 1} Day(s)`}
                            </td>
                            <td>
                              <span style={{ fontSize: 13, color: "#334155" }}>{m.expectedOutput || "Standard Deliverable"}</span>
                            </td>
                            <td>
                              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, fontWeight: 700, color: "#64748B" }}>
                                  <span>{m.durationDays || 1}d duration</span>
                                  <span>{m.progress || 0}%</span>
                                </div>
                                <div style={{ width: "100%", background: "#E2E8F0", height: 7, borderRadius: 99, overflow: "hidden" }}>
                                  <div
                                    style={{
                                      height: "100%",
                                      background: m.status === "COMPLETED" ? "#10B981" : m.status === "IN_PROGRESS" ? "#3B82F6" : "#94A3B8",
                                      width: `${m.progress || (m.status === "COMPLETED" ? 100 : (m.status === "IN_PROGRESS" ? 50 : 0))}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td>
                              {m.status === "COMPLETED" ? (
                                <span className="badge badge-green" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                                  <CheckCircleIcon style={{ fontSize: 13 }} /> Completed
                                </span>
                              ) : m.status === "IN_PROGRESS" ? (
                                <span className="badge badge-blue" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                                  <div className="spinner-sm" style={{ width: 10, height: 10, borderWidth: 2 }} /> In Progress
                                </span>
                              ) : (
                                <span className="badge" style={{ background: "#F1F5F9", color: "#64748B" }}>Scheduled</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div style={{ padding: 40, textAlign: "center", color: "#64748B" }}>
                      No project blueprint milestones configured for this opportunity yet.
                    </div>
                  )}
                </div>
              </div>

              {/* Compliance Note */}
              <div style={{ marginTop: 16, padding: "12px 16px", background: "#F8FAFC", borderRadius: 10, border: "1px solid #E2E8F0", display: "flex", alignItems: "center", gap: 10 }}>
                <LockIcon style={{ fontSize: 18, color: "#64748B" }} />
                <span style={{ fontSize: 12, color: "#64748B" }}>
                  <strong>Client Security & Privacy:</strong> Internal vendor cost sheets, internal task breakdown, and trade margins are restricted and accessible only to certified account engineers.
                </span>
              </div>
            </div>
          )}

          {/* TAB 1: HOME */}
          {activeTab === "home" && (
            <div>
              <div className="main-card">
                <div className="section-hdr">
                  <div className="section-hdr-title">Shared Project Summary</div>
                </div>
                <div style={{ padding: 20 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
                    {portalData?.sharedInformation?.map((info) => (
                      <div key={info.id} style={{ background: "#F8FAFC", padding: 14, borderRadius: 10, border: "1px solid #E2E8F0" }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>{info.fieldLabel}</div>
                        <div style={{ fontSize: 14, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{info.fieldValue || "—"}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Account Manager Card */}
              <div className="main-card">
                <div className="section-hdr">
                  <div className="section-hdr-title">Your Dedicated Account Manager</div>
                </div>
                <div style={{ padding: 20, display: "flex", alignItems: "center", gap: 20 }}>
                  <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#1652CC", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800 }}>
                    {portalData?.accountManager?.name?.charAt(0) || "A"}
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>{portalData?.accountManager?.name}</div>
                    <div style={{ fontSize: 13, color: "#1652CC", fontWeight: 600 }}>{portalData?.accountManager?.role}</div>
                    <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>
                      Email: {portalData?.accountManager?.email} | Phone: {portalData?.accountManager?.phone}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DOCUMENTS */}
          {activeTab === "documents" && (
            <div className="main-card">
              <div className="section-hdr">
                <div className="section-hdr-title">Shared Proposal & Technical Repository</div>
              </div>
              <div className="tbl-wrap">
                {portalData?.documents?.length > 0 ? (
                  <table>
                    <thead>
                      <tr>
                        <th>Document Title</th>
                        <th>Category</th>
                        <th>Version</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {portalData?.documents?.map((doc) => (
                        <tr key={doc.id}>
                          <td style={{ fontWeight: 800 }}>{doc.fileName}</td>
                          <td><span className="badge badge-blue">{doc.category}</span></td>
                          <td>{doc.version}</td>
                          <td>
                            <div style={{ display: "flex", gap: 8 }}>
                              <button
                                onClick={() => handleDocumentAccess(doc.id, "VIEW")}
                                disabled={actionDocId === doc.id}
                                className="btn-outline"
                                style={{ padding: "5px 12px", fontSize: 12 }}
                              >
                                {actionDocId === doc.id ? <div className="spinner-sm" style={{ width: 14, height: 14, borderColor: "rgba(0,0,0,0.2)", borderTopColor: "#1652CC" }} /> : null}
                                View Document
                              </button>

                              <button
                                onClick={() => handleDocumentAccess(doc.id, "DOWNLOAD")}
                                disabled={actionDocId === doc.id}
                                className="btn-primary"
                                style={{ padding: "5px 12px", fontSize: 12 }}
                              >
                                {actionDocId === doc.id ? (
                                  <div className="spinner-sm" style={{ width: 14, height: 14 }} />
                                ) : (
                                  <DownloadIcon style={{ fontSize: 14 }} />
                                )}
                                Download File
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ padding: 40, textAlign: "center", color: "#64748B" }}>No shared documents available.</div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: MEETINGS */}
          {activeTab === "meetings" && (
            <div className="main-card">
              <div className="section-hdr">
                <div className="section-hdr-title">Meeting & Discussion Schedule</div>
              </div>
              <div className="tbl-wrap">
                {portalData?.meetings?.length > 0 ? (
                  <table>
                    <thead>
                      <tr>
                        <th>Activity Title</th>
                        <th>Type</th>
                        <th>Scheduled Date & Time</th>
                        <th>Status</th>
                        <th>Customer Interaction</th>
                      </tr>
                    </thead>
                    <tbody>
                      {portalData?.meetings?.map((m) => (
                        <tr key={m.id}>
                          <td style={{ fontWeight: 800 }}>{m.title}</td>
                          <td>{m.activityType}</td>
                          <td style={{ fontWeight: 700, color: "#1652CC" }}>
                            {m.scheduledStartTime ? new Date(m.scheduledStartTime).toLocaleString() : "TBD"}
                          </td>
                          <td><span className="badge badge-green">{m.status}</span></td>
                          <td>
                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                onClick={() => {
                                  setSelectedMeetingId(m.id);
                                  setIsRescheduleModalOpen(true);
                                }}
                                className="btn-outline"
                                style={{ padding: "5px 10px", fontSize: 12 }}
                              >
                                <EditCalendarIcon style={{ fontSize: 14 }} /> Request Reschedule
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ padding: 40, textAlign: "center", color: "#64748B" }}>No upcoming meetings scheduled.</div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ABOUT US */}
          {activeTab === "about" && (
            <div className="main-card">
              <div className="section-hdr">
                <div className="section-hdr-title">Company Overview & Solutions Portfolio</div>
              </div>
              <div style={{ padding: 20, fontSize: 14, lineHeight: 1.6, color: "#334155" }}>
                {workspace?.companyPortfolioSummary || "We provide high-performance industrial equipment, CRM automation, and turnkey engineering solutions designed for optimal operational reliability and sustainability."}
              </div>
            </div>
          )}

          {/* TAB 5: SUPPORT */}
          {activeTab === "support" && (
            <div className="main-card">
              <div className="section-hdr">
                <div className="section-hdr-title">Technical Support & Service Contacts</div>
              </div>
              <div style={{ padding: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ background: "#F8FAFC", padding: 16, borderRadius: 10 }}>
                  <div style={{ fontWeight: 800, color: "#0F172A" }}>Helpdesk Support</div>
                  <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>Email: {workspace?.supportEmail || "support@company.com"}</div>
                  <div style={{ fontSize: 12, color: "#64748B" }}>Phone: {workspace?.supportPhone || "+1 (800) 555-0199"}</div>
                </div>

                <div style={{ background: "#F8FAFC", padding: 16, borderRadius: 10 }}>
                  <div style={{ fontWeight: 800, color: "#0F172A" }}>Service & Warranty</div>
                  <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>Standard Warranty: 24 Months Comprehensive</div>
                  <div style={{ fontSize: 12, color: "#64748B" }}>24/7 Priority Emergency Support Available</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── RESCHEDULE REQUEST MODAL ── */}
      {isRescheduleModalOpen && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card">
            <div className="lc-modal-hdr-gradient">
              <div className="lc-modal-title">Request Meeting Reschedule</div>
              <button onClick={() => setIsRescheduleModalOpen(false)} className="lc-modal-close">&times;</button>
            </div>
            <form onSubmit={handleRequestRescheduleSubmit} className="lc-modal-body">
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Proposed New Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  className="lc-form-ctrl"
                  value={rescheduleData.requestedNewTime}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, requestedNewTime: e.target.value })}
                />
              </div>

              <div className="lc-form-grp">
                <label className="lc-form-lbl">Reason for Rescheduling</label>
                <textarea
                  className="lc-form-ctrl"
                  rows="3"
                  value={rescheduleData.reason}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setIsRescheduleModalOpen(false)} className="btn-outline">Cancel</button>
                <button type="submit" disabled={submittingReschedule} className="btn-primary">
                  {submittingReschedule ? <div className="spinner-sm" /> : null}
                  Submit Reschedule Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── INVITE STAKEHOLDER MODAL ── */}
      {isInviteModalOpen && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card">
            <div className="lc-modal-hdr-gradient">
              <div className="lc-modal-title">Add Stakeholder to Buying Committee</div>
              <button onClick={() => setIsInviteModalOpen(false)} className="lc-modal-close">&times;</button>
            </div>
            <form onSubmit={handleInviteStakeholder} className="lc-modal-body">
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Stakeholder Full Name</label>
                <input
                  type="text"
                  required
                  className="lc-form-ctrl"
                  value={stakeholderData.fullName}
                  onChange={(e) => setStakeholderData({ ...stakeholderData, fullName: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Email Address</label>
                  <input
                    type="email"
                    required
                    className="lc-form-ctrl"
                    value={stakeholderData.email}
                    onChange={(e) => setStakeholderData({ ...stakeholderData, email: e.target.value })}
                  />
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Designation / Role</label>
                  <input
                    type="text"
                    className="lc-form-ctrl"
                    value={stakeholderData.designation}
                    onChange={(e) => setStakeholderData({ ...stakeholderData, designation: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setIsInviteModalOpen(false)} className="btn-outline">Cancel</button>
                <button type="submit" disabled={submittingInvite} className="btn-primary">
                  {submittingInvite ? <div className="spinner-sm" /> : null}
                  Add Stakeholder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
