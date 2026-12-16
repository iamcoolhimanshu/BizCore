import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Box, Typography, Button, IconButton, Dialog, DialogContent, DialogActions,
  TextField, Switch, Chip, TablePagination, Tooltip, InputAdornment,
  CircularProgress
} from "@mui/material";
import WebhookIcon from "@mui/icons-material/Webhook";
import DashboardIcon from "@mui/icons-material/Dashboard";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import EventNoteIcon from "@mui/icons-material/EventNote";
import HistoryIcon from "@mui/icons-material/History";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SpeedIcon from "@mui/icons-material/Speed";
import LockIcon from "@mui/icons-material/Lock";
import FilterListIcon from "@mui/icons-material/FilterList";
import CheckIcon from "@mui/icons-material/Check";
import SendIcon from "@mui/icons-material/Send";
import HubIcon from "@mui/icons-material/Hub";
import SyncProblemIcon from "@mui/icons-material/SyncProblem";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import TuneIcon from "@mui/icons-material/Tune";
import LinkIcon from "@mui/icons-material/Link";
import CodeIcon from "@mui/icons-material/Code";
import SecurityIcon from "@mui/icons-material/Security";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import BoltIcon from "@mui/icons-material/Bolt";

import api from "../../api/api";
import "./webhook.css";

const BLANK_FORM = {
  webhookName: "",
  webhookUrl: "",
  eventType: "all",
  subscribedEvents: "all",
  httpMethod: "POST",
  authType: "NONE",
  authToken: "",
  secretKey: "",
  customHeadersJson: "",
  connectionTimeoutMs: 5000,
  requestTimeoutMs: 10000,
  httpHeaderKey: "",
  httpHeaderValue: "",
  filterField: "",
  filterOperator: "EQUALS",
  filterValue: "",
  filterCondition: "AND",
  environment: "PRODUCTION",
  retryCount: 3,
  isActive: true,
  description: ""
};

export default function Webhook() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get("tab") || "dashboard";

  // Data states
  const [dashboard, setDashboard] = useState(null);
  const [webhooks, setWebhooks] = useState([]);
  const [events, setEvents] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [failedList, setFailedList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [filterModule, setFilterModule] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(10);

  // Modals & Panels
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(BLANK_FORM);
  const [formSection, setFormSection] = useState("basic"); // basic, endpoint, events, filters, payload
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);
  const [modalEventSearch, setModalEventSearch] = useState("");
  const [modalModuleFilter, setModalModuleFilter] = useState("ALL");

  // Details Modal
  const [detailItem, setDetailItem] = useState(null);
  const [deliveryDetail, setDeliveryDetail] = useState(null);
  const [deliveryTab, setDeliveryTab] = useState("request");

  // Delete Dialog
  const [confirmDel, setConfirmDel] = useState({ open: false, id: null, name: "" });

  // Event Schema Modal
  const [inspectEvent, setInspectEvent] = useState(null);

  // Toast
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });
  const showToast = useCallback((msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  }, []);

  const setTab = (t) => {
    setSearchParams({ tab: t });
    setPage(0);
  };

  // Initial Load & Silent Background Refresh
  const loadAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [dashRes, whRes, evRes, delRes, failRes] = await Promise.all([
        api.get("/api/webhook/dashboard").catch(() => ({ data: null })),
        api.get("/api/webhook").catch(() => ({ data: [] })),
        api.get("/api/webhook/events").catch(() => ({ data: [] })),
        api.get("/api/webhook/deliveries").catch(() => ({ data: [] })),
        api.get("/api/webhook/failed").catch(() => ({ data: [] }))
      ]);

      if (dashRes?.data) setDashboard(dashRes.data);
      if (whRes?.data) setWebhooks(Array.isArray(whRes.data) ? whRes.data : []);
      if (evRes?.data) setEvents(Array.isArray(evRes.data) ? evRes.data : []);
      if (delRes?.data) setDeliveries(Array.isArray(delRes.data) ? delRes.data : []);
      if (failRes?.data) setFailedList(Array.isArray(failRes.data) ? failRes.data : []);
    } catch {
      showToast("Error synchronizing webhook data", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  // Handle Form changes
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const openAddModal = () => {
    setFormData(BLANK_FORM);
    setEditId(null);
    setFormSection("basic");
    setTestResult(null);
    setFormOpen(true);
  };

  const openEditModal = (item) => {
    setFormData({
      webhookName: item.webhookName || "",
      webhookUrl: item.webhookUrl || "",
      eventType: item.eventType || "all",
      subscribedEvents: item.subscribedEvents || item.eventType || "all",
      httpMethod: item.httpMethod || "POST",
      authType: item.authType || "NONE",
      authToken: item.authToken || "",
      secretKey: item.secretKey || "",
      customHeadersJson: item.customHeadersJson || "",
      connectionTimeoutMs: item.connectionTimeoutMs || 5000,
      requestTimeoutMs: item.requestTimeoutMs || 10000,
      httpHeaderKey: item.httpHeaderKey || "",
      httpHeaderValue: item.httpHeaderValue || "",
      filterField: item.filterField || "",
      filterOperator: item.filterOperator || "EQUALS",
      filterValue: item.filterValue || "",
      filterCondition: item.filterCondition || "AND",
      environment: item.environment || "PRODUCTION",
      retryCount: item.retryCount || 3,
      isActive: item.isActive ?? true,
      description: item.description || ""
    });
    setEditId(item.id);
    setFormSection("basic");
    setTestResult(null);
    setFormOpen(true);
  };

  const handleSaveWebhook = async () => {
    if (!formData.webhookName.trim() || !formData.webhookUrl.trim()) {
      showToast("Webhook Name and Destination URL are required", "warning");
      return;
    }
    try {
      if (editId) {
        await api.put(`/api/webhook/${editId}`, formData);
        showToast("Webhook configuration updated successfully!", "success");
      } else {
        await api.post("/api/webhook", formData);
        showToast("Webhook endpoint registered successfully!", "success");
      }
      setFormOpen(false);
      loadAll(true);
    } catch (e) {
      showToast(e?.response?.data?.message || "Failed to save webhook", "error");
    }
  };

  const handleTestModalEndpoint = async () => {
    if (!formData.webhookUrl.trim()) {
      showToast("Please provide a Destination URL to test", "warning");
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.post("/api/webhook/test", {
        webhookId: editId || null,
        destinationUrl: formData.webhookUrl,
        httpMethod: formData.httpMethod,
        authType: formData.authType,
        authToken: formData.authToken,
        secretKey: formData.secretKey,
        customHeadersJson: formData.customHeadersJson,
        httpHeaderKey: formData.httpHeaderKey,
        httpHeaderValue: formData.httpHeaderValue,
        eventType: formData.eventType || "test.ping"
      });
      setTestResult(res.data);
      if (res.data?.success) {
        showToast(`Test Succeeded: ${res.data.statusCode} OK (${res.data.latencyMs}ms)`, "success");
      } else {
        showToast(`Test Handshake Failed: ${res.data?.statusCode || "Error"} (${res.data?.latencyMs || 0}ms)`, "error");
      }
      loadAll(true);
    } catch (e) {
      setTestResult({
        success: false,
        statusCode: 504,
        statusText: "Connection Failed",
        errorMessage: e?.response?.data?.message || e.message || "Network unreachable"
      });
      showToast("Test request failed — verify URL and route", "error");
    } finally {
      setTesting(false);
    }
  };

  const handleQuickTest = async (item) => {
    try {
      showToast(`Delivering test payload to ${item.webhookName}...`, "info");
      const res = await api.post(`/api/webhook/${item.id}/test`);
      if (res.data?.status === "success") {
        showToast("Test payload delivered successfully!", "success");
      } else {
        showToast("Failed to deliver test payload", "error");
      }
      loadAll(true);
    } catch {
      showToast("Could not deliver test payload — check webhook destination URL", "error");
      loadAll(true);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/webhook/${confirmDel.id}`);
      showToast("Webhook endpoint removed successfully!", "warning");
      setConfirmDel({ open: false, id: null, name: "" });
      loadAll(true);
    } catch {
      showToast("Failed to delete webhook", "error");
    }
  };

  const handleRetryDelivery = async (logId) => {
    try {
      showToast(`Initiating event redelivery for log #${logId}...`, "info");
      const res = await api.post(`/api/webhook/deliveries/${logId}/retry`);
      if (res.data?.deliveryStatus === "SUCCESS") {
        showToast("Event redelivery succeeded!", "success");
      } else {
        showToast(`Retry attempt recorded: Status is ${res.data?.deliveryStatus}`, "warning");
      }
      loadAll(true);
      if (deliveryDetail && deliveryDetail.id === logId) {
        setDeliveryDetail(res.data);
      }
    } catch {
      showToast("Failed to trigger delivery retry", "error");
    }
  };

  const handleSimulateEvent = async (eventType) => {
    try {
      showToast(`Broadcasting live event trigger: ${eventType}...`, "info");
      const res = await api.post(`/api/webhook/events/${eventType}/simulate`);
      showToast(`Event [${eventType}] successfully dispatched to active endpoints!`, "success");
      loadAll(true);
    } catch {
      showToast(`Failed to dispatch event simulation`, "error");
    }
  };

  const copyToClipboard = (text, label = "Copied to clipboard") => {
    navigator.clipboard?.writeText(text);
    showToast(label, "info");
  };

  // Event category groups
  const eventModules = useMemo(() => {
    const set = new Set(events.map(e => e.module).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [events]);

  const filteredWebhooks = useMemo(() => {
    return webhooks.filter(w => {
      const q = search.toLowerCase();
      const matchQ = (w.webhookName || "").toLowerCase().includes(q) ||
        (w.webhookUrl || "").toLowerCase().includes(q) ||
        (w.eventType || "").toLowerCase().includes(q);
      const matchStatus = filterStatus === "ALL" ? true :
        filterStatus === "ACTIVE" ? Boolean(w.isActive) :
          !Boolean(w.isActive);
      return matchQ && matchStatus;
    });
  }, [webhooks, search, filterStatus]);

  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      const q = search.toLowerCase();
      const matchQ = (e.eventName || "").toLowerCase().includes(q) ||
        (e.eventType || "").toLowerCase().includes(q) ||
        (e.description || "").toLowerCase().includes(q);
      const matchMod = filterModule === "ALL" ? true : e.module === filterModule;
      return matchQ && matchMod;
    });
  }, [events, search, filterModule]);

  const filteredDeliveries = useMemo(() => {
    return deliveries.filter(d => {
      const q = search.toLowerCase();
      const matchQ = (d.eventId || "").toLowerCase().includes(q) ||
        (d.webhookName || "").toLowerCase().includes(q) ||
        (d.eventType || "").toLowerCase().includes(q) ||
        (d.destinationUrl || "").toLowerCase().includes(q);
      const matchStatus = filterStatus === "ALL" ? true : (d.deliveryStatus || "").toUpperCase() === filterStatus;
      const matchMod = filterModule === "ALL" ? true : d.moduleName === filterModule;
      return matchQ && matchStatus && matchMod;
    });
  }, [deliveries, search, filterStatus, filterModule]);

  // Multi-event subscription helper for form
  const toggleSubscribedEvent = (evt) => {
    const curList = (formData.subscribedEvents || "").split(",").map(s => s.trim()).filter(Boolean);
    let updated;
    if (curList.includes(evt)) {
      updated = curList.filter(e => e !== evt);
    } else {
      updated = [...curList, evt];
    }
    const str = updated.join(",");
    setFormData(prev => ({
      ...prev,
      subscribedEvents: str,
      eventType: updated[0] || "all"
    }));
  };

  const selectAllEventsForModule = (modName) => {
    const modEvents = events.filter(e => e.module === modName).map(e => e.eventType);
    const curList = new Set((formData.subscribedEvents || "").split(",").map(s => s.trim()).filter(Boolean));
    modEvents.forEach(e => curList.add(e));
    const updated = Array.from(curList).join(",");
    setFormData(prev => ({ ...prev, subscribedEvents: updated, eventType: Array.from(curList)[0] || "all" }));
  };

  const deselectAllEventsForModule = (modName) => {
    const modEvents = new Set(events.filter(e => e.module === modName).map(e => e.eventType));
    const curList = (formData.subscribedEvents || "").split(",").map(s => s.trim()).filter(e => !modEvents.has(e));
    const updated = curList.join(",");
    setFormData(prev => ({ ...prev, subscribedEvents: updated, eventType: curList[0] || "all" }));
  };

  // Generate payload preview for selected event
  const selectedEventPayloadPreview = useMemo(() => {
    const primary = (formData.subscribedEvents || "").split(",")[0] || formData.eventType || "lead.created";
    const found = events.find(e => e.eventType === primary);
    if (found && found.samplePayload) {
      return JSON.stringify(found.samplePayload, null, 2);
    }
    return JSON.stringify({
      event: primary,
      eventId: "EVT-LIVE-PREVIEW",
      timestamp: new Date().toISOString(),
      data: {
        id: 101,
        source: "BizCore Enterprise Webhook Center",
        note: "Dynamic sample schema"
      }
    }, null, 2);
  }, [formData.subscribedEvents, formData.eventType, events]);

  return (
    <Box className="wh-root" sx={{ p: { xs: 2, sm: 3 }, width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>

      {/* ── Top Master Aurora Banner ── */}
      <div className="wh-master-banner">
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div className="wh-banner-icon">
            <WebhookIcon sx={{ fontSize: 26, color: "#ffffff" }} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Typography sx={{ fontSize: 22, fontWeight: 800, color: "#ffffff", lineHeight: 1.2 }}>
                Webhook Management & Event Integration Center
              </Typography>
              <span className="badge badge-purple" style={{ background: "rgba(255,255,255,0.2)", color: "#ffffff", border: "1px solid rgba(255,255,255,0.3)" }}>
                Enterprise Gateway
              </span>
            </div>
            <Typography sx={{ fontSize: 13, color: "rgba(255,255,255,0.85)", mt: 0.4 }}>
              Zero-hardcode real-time webhook dispatching, event registry, retry governance, and payload delivery monitoring
            </Typography>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", zIndex: 1 }}>
          <Tooltip title="Silent Background Refresh">
            <IconButton onClick={() => loadAll(true)} disabled={refreshing} sx={{ color: "#ffffff", background: "rgba(255,255,255,0.14)", "&:hover": { background: "rgba(255,255,255,0.25)" } }}>
              <RefreshIcon sx={{ fontSize: 20, animation: refreshing ? "spin 1s linear infinite" : "none" }} />
            </IconButton>
          </Tooltip>
          <Button
            className="wh-btn-primary"
            onClick={openAddModal}
            startIcon={<AddIcon />}
            sx={{ background: "#ffffff !important", color: "#4F46E5 !important", "&:hover": { background: "#F8FAFC !important" }, boxShadow: "0 6px 18px rgba(0,0,0,0.15) !important" }}
          >
            Add Webhook
          </Button>
        </div>
      </div>

      {/* ── Capsule Subtab Navigation ── */}
      <div className="wh-subtab-bar">
        <button className={`wh-subtab-btn ${currentTab === "dashboard" ? "subtab-active" : ""}`} onClick={() => setTab("dashboard")}>
          <DashboardIcon sx={{ fontSize: 17 }} />
          Dashboard Overview
        </button>
        <button className={`wh-subtab-btn ${currentTab === "webhooks" ? "subtab-active" : ""}`} onClick={() => setTab("webhooks")}>
          <HubIcon sx={{ fontSize: 17 }} />
          Webhook Endpoints
          <span className="wh-subtab-badge">{webhooks.length}</span>
        </button>
        <button className={`wh-subtab-btn ${currentTab === "events" ? "subtab-active" : ""}`} onClick={() => setTab("events")}>
          <EventNoteIcon sx={{ fontSize: 17 }} />
          Event Registry
          <span className="wh-subtab-badge">{events.length}</span>
        </button>
        <button className={`wh-subtab-btn ${currentTab === "deliveries" ? "subtab-active" : ""}`} onClick={() => setTab("deliveries")}>
          <HistoryIcon sx={{ fontSize: 17 }} />
          Delivery Logs
          <span className="wh-subtab-badge">{deliveries.length}</span>
        </button>
        <button className={`wh-subtab-btn ${currentTab === "failed" ? "subtab-active" : ""}`} onClick={() => setTab("failed")}>
          <ErrorOutlineIcon sx={{ fontSize: 17 }} />
          Failed & Retries
          {failedList.length > 0 && (
            <span className="wh-subtab-badge" style={{ background: "#EF4444", color: "#fff" }}>{failedList.length}</span>
          )}
        </button>
      </div>

      {/* ── 6 KPI RIBBON CARDS ── */}
      <div className="wh-kpi-grid">
        <div className="wh-kpi-card">
          <div className="wh-kpi-title">TOTAL WEBHOOKS</div>
          <div className="wh-kpi-val">{dashboard?.totalWebhooks ?? webhooks.length}</div>
          <div className="wh-kpi-sub">Configured endpoints</div>
          <HubIcon className="wh-kpi-icon" sx={{ fontSize: 44, color: "#4F46E5" }} />
        </div>

        <div className="wh-kpi-card">
          <div className="wh-kpi-title">ACTIVE WEBHOOKS</div>
          <div className="wh-kpi-val" style={{ color: "#059669" }}>
            {dashboard?.activeWebhooks ?? webhooks.filter(w => w.isActive).length}
          </div>
          <div className="wh-kpi-sub">Ready for dispatch</div>
          <CheckCircleIcon className="wh-kpi-icon" sx={{ fontSize: 44, color: "#059669" }} />
        </div>

        <div className="wh-kpi-card">
          <div className="wh-kpi-title">TOTAL EVENTS TRIGGERED</div>
          <div className="wh-kpi-val">{dashboard?.totalEventsTriggered ?? deliveries.length}</div>
          <div className="wh-kpi-sub">Live system events</div>
          <SendIcon className="wh-kpi-icon" sx={{ fontSize: 44, color: "#2563EB" }} />
        </div>

        <div className="wh-kpi-card">
          <div className="wh-kpi-title">SUCCESSFUL DELIVERIES</div>
          <div className="wh-kpi-val" style={{ color: "#059669" }}>
            {dashboard?.successfulDeliveries ?? deliveries.filter(d => d.deliveryStatus === "SUCCESS").length}
          </div>
          <div className="wh-kpi-sub">2xx HTTP handshakes</div>
          <DoneAllIcon className="wh-kpi-icon" sx={{ fontSize: 44, color: "#059669" }} />
        </div>

        <div className="wh-kpi-card">
          <div className="wh-kpi-title">FAILED DELIVERIES</div>
          <div className="wh-kpi-val" style={{ color: "#DC2626" }}>
            {dashboard?.failedDeliveries ?? deliveries.filter(d => d.deliveryStatus === "FAILED" || d.deliveryStatus === "DEAD_LETTER").length}
          </div>
          <div className="wh-kpi-sub">Non-2xx / Timeouts</div>
          <CancelIcon className="wh-kpi-icon" sx={{ fontSize: 44, color: "#DC2626" }} />
        </div>

        <div className="wh-kpi-card">
          <div className="wh-kpi-title">PENDING RETRIES</div>
          <div className="wh-kpi-val" style={{ color: "#D97706" }}>
            {dashboard?.pendingRetries ?? deliveries.filter(d => d.deliveryStatus === "PENDING_RETRY").length}
          </div>
          <div className="wh-kpi-sub">Backoff scheduler</div>
          <SyncProblemIcon className="wh-kpi-icon" sx={{ fontSize: 44, color: "#D97706" }} />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          TAB 1: DASHBOARD
      ══════════════════════════════════════════════════════════════════ */}
      {currentTab === "dashboard" && (
        <div>
          {/* Charts Row */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px", marginBottom: "22px" }}>

            {/* Delivery Trend Chart */}
            <div className="neu-card" style={{ padding: "22px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                <div>
                  <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                    Webhook Delivery Trend (Last 7 Days)
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                    Daily delivery volume computed dynamically from active log history
                  </Typography>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "12px", fontWeight: 700 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 5, color: "#059669" }}>
                    <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#059669" }}></span> Success
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 5, color: "#DC2626" }}>
                    <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#DC2626" }}></span> Failed
                  </span>
                </div>
              </div>

              {/* Responsive SVG Chart */}
              <div style={{ width: "100%", height: "200px", position: "relative" }}>
                {(!dashboard?.deliveryTrend || dashboard.deliveryTrend.every(t => t.total === 0)) ? (
                  <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", color: "#94A3B8" }}>
                    <HistoryIcon sx={{ fontSize: 40, opacity: 0.4, mb: 1 }} />
                    <Typography sx={{ fontSize: 13, fontWeight: 600 }}>No event deliveries recorded yet in the past 7 days</Typography>
                    <Typography sx={{ fontSize: 11 }}>Trigger a webhook test or simulate an event to populate the trend</Typography>
                  </div>
                ) : (
                  <svg width="100%" height="100%" viewBox="0 0 700 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="successGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#059669" stopOpacity="0.3" />
                      </linearGradient>
                      <linearGradient id="failedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EF4444" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#DC2626" stopOpacity="0.3" />
                      </linearGradient>
                    </defs>

                    {/* Grid horizontal lines */}
                    {[40, 90, 140, 180].map((y, i) => (
                      <line key={i} x1="30" y1={y} x2="680" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                    ))}

                    {/* Bars for 7 days */}
                    {(() => {
                      const trendData = dashboard.deliveryTrend;
                      const maxVal = Math.max(...trendData.map(d => Math.max(d.total, 5)), 10);
                      const barWidth = 36;
                      const spacing = (650 - 30) / trendData.length;

                      return trendData.map((d, i) => {
                        const x = 50 + i * spacing;
                        const sH = (d.success / maxVal) * 140;
                        const fH = (d.failed / maxVal) * 140;
                        const sY = 180 - sH;
                        const fY = sY - fH;

                        return (
                          <g key={i}>
                            {/* Failed portion on top */}
                            {d.failed > 0 && (
                              <rect x={x} y={fY} width={barWidth} height={fH} fill="url(#failedGrad)" rx="3" />
                            )}
                            {/* Success portion */}
                            {d.success > 0 && (
                              <rect x={x} y={sY} width={barWidth} height={sH} fill="url(#successGrad)" rx="3" />
                            )}
                            {d.total === 0 && (
                              <rect x={x} y={178} width={barWidth} height={2} fill="#CBD5E1" rx="1" />
                            )}
                            {/* Date Label */}
                            <text x={x + barWidth / 2} y={196} textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="600">
                              {d.date}
                            </text>
                            {/* Total Label on hover/top */}
                            {d.total > 0 && (
                              <text x={x + barWidth / 2} y={fY - 5} textAnchor="middle" fontSize="10" fill="#0F172A" fontWeight="700">
                                {d.total}
                              </text>
                            )}
                          </g>
                        );
                      });
                    })()}
                  </svg>
                )}
              </div>
            </div>

            {/* Success vs Failure Donut Gauge */}
            <div className="neu-card" style={{ padding: "22px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                  Delivery Reliability
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                  Real-time success ratio
                </Typography>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", my: 2 }}>
                {(() => {
                  const rate = dashboard?.successFailureRatio?.successRatePercent ?? 100;
                  const radius = 64;
                  const strokeWidth = 14;
                  const circumference = 2 * Math.PI * radius;
                  const strokeDashoffset = circumference - (rate / 100) * circumference;

                  return (
                    <div style={{ position: "relative", width: 160, height: 160, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="160" height="160" style={{ transform: "rotate(-90deg)" }}>
                        <circle cx="80" cy="80" r={radius} stroke="#E2E8F0" strokeWidth={strokeWidth} fill="transparent" />
                        <circle
                          cx="80"
                          cy="80"
                          r={radius}
                          stroke="#10B981"
                          strokeWidth={strokeWidth}
                          fill="transparent"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          style={{ transition: "stroke-dashoffset 0.8s ease" }}
                        />
                      </svg>
                      <div style={{ position: "absolute", textAlign: "center" }}>
                        <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#0F172A", lineHeight: 1 }}>
                          {rate}%
                        </Typography>
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#059669", mt: 0.3 }}>
                          SUCCESS RATE
                        </Typography>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", background: "#F8FAFC", padding: "10px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                <div style={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B" }}>SUCCESS</Typography>
                  <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#059669" }}>
                    {dashboard?.successFailureRatio?.successCount ?? 0}
                  </Typography>
                </div>
                <div style={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B" }}>FAILURES</Typography>
                  <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#DC2626" }}>
                    {dashboard?.successFailureRatio?.failedCount ?? 0}
                  </Typography>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Top Triggered Events & Endpoint Health */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "22px" }}>

            {/* Top Triggered Events */}
            <div className="neu-card" style={{ padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#0F172A" }}>
                  Top Triggered Events
                </Typography>
                <Chip label="By Volume" size="small" sx={{ fontSize: 11, height: 22, fontWeight: 600 }} />
              </div>

              {(!dashboard?.topTriggeredEvents || dashboard.topTriggeredEvents.length === 0) ? (
                <div style={{ padding: "30px", textAlign: "center", color: "#94A3B8" }}>
                  <Typography sx={{ fontSize: 13 }}>No events triggered yet.</Typography>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {dashboard.topTriggeredEvents.map((ev, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "#F8FAFC", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: "#4F46E5", width: 18 }}>#{i + 1}</span>
                        <div>
                          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>{ev.eventType}</Typography>
                          <Typography sx={{ fontSize: 11, color: "#64748B" }}>{ev.module}</Typography>
                        </div>
                      </div>
                      <span className="badge badge-purple">{ev.count} triggers</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Endpoint Health Status */}
            <div className="neu-card" style={{ padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#0F172A" }}>
                  Endpoint Health Status
                </Typography>
                <Chip label="Real-time" size="small" sx={{ fontSize: 11, height: 22, fontWeight: 600 }} />
              </div>

              {(!dashboard?.endpointHealth || dashboard.endpointHealth.length === 0) ? (
                <div style={{ padding: "30px", textAlign: "center", color: "#94A3B8" }}>
                  <Typography sx={{ fontSize: 13 }}>No active endpoints configured.</Typography>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {dashboard.endpointHealth.map((ep, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "#F8FAFC", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                      <div style={{ minWidth: 0, flex: 1, pr: 2 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }} noWrap>
                          {ep.webhookName}
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: "#64748B" }} noWrap>
                          {ep.webhookUrl}
                        </Typography>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#64748B" }}>
                          {ep.avgLatencyMs ? `${ep.avgLatencyMs}ms` : "—"}
                        </Typography>
                        <span className={`badge ${ep.status === "HEALTHY" ? "badge-green" :
                            ep.status === "DEGRADED" ? "badge-amber" :
                              ep.status === "INACTIVE" ? "badge-gray" : "badge-red"
                          }`}>
                          {ep.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Recent Activity & Failed Alerts */}
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "20px" }}>

            {/* Recent Activity */}
            <div className="neu-card" style={{ padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#0F172A" }}>
                  Recent Webhook Activity
                </Typography>
                <Button size="small" onClick={() => setTab("deliveries")} endIcon={<ArrowForwardIosIcon sx={{ fontSize: 12 }} />} sx={{ fontSize: 12, textTransform: "none", fontWeight: 700 }}>
                  View All Logs
                </Button>
              </div>

              {(!dashboard?.recentActivity || dashboard.recentActivity.length === 0) ? (
                <div style={{ padding: "30px", textAlign: "center", color: "#94A3B8" }}>
                  <Typography sx={{ fontSize: 13 }}>No recent activity records found.</Typography>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {dashboard.recentActivity.slice(0, 5).map(log => (
                    <div key={log.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "#ffffff", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span className="wh-code">{log.eventId}</span>
                          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }} noWrap>
                            {log.webhookName}
                          </Typography>
                        </div>
                        <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.3 }}>
                          {log.eventType} • {log.responseDurationMs ? `${log.responseDurationMs}ms` : "—"}
                        </Typography>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span className={`badge ${log.deliveryStatus === "SUCCESS" ? "badge-green" :
                            log.deliveryStatus === "PENDING_RETRY" ? "badge-amber" : "badge-red"
                          }`}>
                          {log.httpStatus ? `${log.httpStatus}` : log.deliveryStatus}
                        </span>
                        <Tooltip title="View Payload & Response">
                          <IconButton size="small" onClick={() => setDeliveryDetail(log)} sx={{ color: "#4F46E5" }}>
                            <VisibilityIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Failed Delivery Alerts */}
            <div className="neu-card" style={{ padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <WarningAmberIcon sx={{ color: "#DC2626", fontSize: 20 }} />
                  <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#0F172A" }}>
                    Failed Delivery Alerts
                  </Typography>
                </div>
                {dashboard?.failedAlerts?.length > 0 && (
                  <span className="badge badge-red">{dashboard.failedAlerts.length} issues</span>
                )}
              </div>

              {(!dashboard?.failedAlerts || dashboard.failedAlerts.length === 0) ? (
                <div style={{ padding: "30px", textAlign: "center", color: "#059669" }}>
                  <CheckCircleIcon sx={{ fontSize: 36, opacity: 0.6, mb: 1 }} />
                  <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Zero Failed Deliveries</Typography>
                  <Typography sx={{ fontSize: 11, color: "#64748B" }}>All recent webhook dispatches succeeded cleanly.</Typography>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {dashboard.failedAlerts.slice(0, 4).map(alert => (
                    <div key={alert.id} style={{ padding: "10px 12px", background: "#FEF2F2", borderRadius: "8px", border: "1px solid #FECACA" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#991B1B" }}>
                          {alert.webhookName}
                        </Typography>
                        <span className="badge badge-red">{alert.httpStatus || "Timeout"}</span>
                      </div>
                      <Typography sx={{ fontSize: 11.5, color: "#B91C1C", lineBreak: "anywhere", mb: 1 }}>
                        {alert.errorMessage || "HTTP Handshake Error"}
                      </Typography>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <Typography sx={{ fontSize: 11, color: "#7F1D1D" }}>
                          Attempts: {alert.retryCount} / {alert.maxRetries || 3}
                        </Typography>
                        <Button
                          size="small"
                          onClick={() => handleRetryDelivery(alert.id)}
                          sx={{ fontSize: 11, fontWeight: 700, textTransform: "none", color: "#991B1B", py: 0.2 }}
                        >
                          Retry Now
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TAB 2: WEBHOOK ENDPOINTS
      ══════════════════════════════════════════════════════════════════ */}
      {currentTab === "webhooks" && (
        <div>
          {/* Action Toolbar */}
          <div className="wh-toolbar">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div className="wh-search-input">
                <SearchIcon sx={{ color: "#94A3B8", fontSize: 18 }} />
                <input
                  type="text"
                  placeholder="Search by name, URL, or event…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                className="wh-filter-select"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Only</option>
                <option value="INACTIVE">Inactive Only</option>
              </select>
            </div>

            <Button className="wh-btn-primary" onClick={openAddModal} startIcon={<AddIcon />}>
              Add Webhook
            </Button>
          </div>

          {/* Webhooks Table */}
          {filteredWebhooks.length === 0 ? (
            <div className="tms-empty-state-box">
              <div className="tms-empty-state-icon">
                <WebhookIcon sx={{ fontSize: 32 }} />
              </div>
              <div className="tms-empty-state-title">No Webhooks Configured</div>
              <div className="tms-empty-state-sub">
                Connect external enterprise services (Slack, ERP, Zapier, custom APIs) to receive real-time BizCore event payloads.
              </div>
              <Button className="wh-btn-primary" onClick={openAddModal} startIcon={<AddIcon />}>
                Create First Webhook
              </Button>
            </div>
          ) : (
            <div className="wh-table-container">
              <table className="wh-table">
                <thead>
                  <tr>
                    <th>Webhook Name</th>
                    <th>Destination URL</th>
                    <th>Method</th>
                    <th>Subscribed Events</th>
                    <th>Environment</th>
                    <th>Status</th>
                    <th>Triggered</th>
                    <th>Last Active</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWebhooks.slice(page * rpp, page * rpp + rpp).map(row => (
                    <tr key={row.id}>
                      <td>
                        <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>
                          {row.webhookName}
                        </Typography>
                        {row.description && (
                          <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
                            {row.description}
                          </Typography>
                        )}
                      </td>
                      <td style={{ maxWidth: 220 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <Typography sx={{ fontSize: 12.5, color: "#334155", fontVariantNumeric: "tabular-nums" }} noWrap>
                            {row.webhookUrl}
                          </Typography>
                          <Tooltip title="Copy URL">
                            <IconButton size="small" onClick={() => copyToClipboard(row.webhookUrl, "URL copied")} sx={{ p: 0.3 }}>
                              <ContentCopyIcon sx={{ fontSize: 13, color: "#94A3B8" }} />
                            </IconButton>
                          </Tooltip>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-gray" style={{ fontWeight: 800 }}>
                          {row.httpMethod || "POST"}
                        </span>
                      </td>
                      <td style={{ maxWidth: 180 }}>
                        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                          {(row.subscribedEvents || row.eventType || "all").split(",").slice(0, 2).map((ev, i) => (
                            <span key={i} className="badge badge-purple" style={{ fontSize: 10.5 }}>
                              {ev.trim()}
                            </span>
                          ))}
                          {(row.subscribedEvents || row.eventType || "").split(",").length > 2 && (
                            <span className="badge badge-gray" style={{ fontSize: 10 }}>
                              +{(row.subscribedEvents || "").split(",").length - 2} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${row.environment === "PRODUCTION" ? "badge-blue" :
                            row.environment === "STAGING" ? "badge-amber" : "badge-gray"
                          }`}>
                          {row.environment || "PRODUCTION"}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${row.isActive ? "badge-green" : "badge-red"}`}>
                          {row.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>
                          {row.totalTriggered ?? 0}
                        </Typography>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                          {row.lastTriggeredAt ? new Date(row.lastTriggeredAt).toLocaleString() : "Never"}
                        </Typography>
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Tooltip title="Send Test Payload">
                          <IconButton size="small" onClick={() => handleQuickTest(row)} sx={{ color: "#059669", background: "#D1FAE5", borderRadius: "8px", p: 0.7, mr: 0.6, "&:hover": { background: "#A7F3D0" } }}>
                            <PlayArrowIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="View Endpoint Details">
                          <IconButton size="small" onClick={() => setDetailItem(row)} sx={{ color: "#4F46E5", background: "#EEF2FF", borderRadius: "8px", p: 0.7, mr: 0.6, "&:hover": { background: "#E0E7FF" } }}>
                            <VisibilityIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Configuration">
                          <IconButton size="small" onClick={() => openEditModal(row)} sx={{ color: "#2563EB", background: "#EFF6FF", borderRadius: "8px", p: 0.7, mr: 0.6, "&:hover": { background: "#DBEAFE" } }}>
                            <EditIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Webhook">
                          <IconButton size="small" onClick={() => setConfirmDel({ open: true, id: row.id, name: row.webhookName })} sx={{ color: "#EF4444", background: "#FEF2F2", borderRadius: "8px", p: 0.7, "&:hover": { background: "#FEE2E2" } }}>
                            <DeleteIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={filteredWebhooks.length}
                rowsPerPage={rpp}
                page={page}
                onPageChange={(_, np) => setPage(np)}
                onRowsPerPageChange={e => { setRpp(parseInt(e.target.value, 10)); setPage(0); }}
              />
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TAB 3: EVENT REGISTRY
      ══════════════════════════════════════════════════════════════════ */}
      {currentTab === "events" && (
        <div>
          {/* Module Selector Ribbon */}
          <div style={{ display: "flex", gap: "8px", overflowX: "auto", pb: 1, mb: 2 }}>
            {eventModules.map(m => (
              <button
                key={m}
                onClick={() => setFilterModule(m)}
                className={`wh-subtab-btn ${filterModule === m ? "subtab-active" : ""}`}
                style={{ padding: "7px 14px", fontSize: "12.5px" }}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="wh-toolbar">
            <div className="wh-search-input">
              <SearchIcon sx={{ color: "#94A3B8", fontSize: 18 }} />
              <input
                type="text"
                placeholder="Search event type or description…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <Typography sx={{ fontSize: 13, color: "#64748B", fontWeight: 600 }}>
              {filteredEvents.length} registered events
            </Typography>
          </div>

          <div className="wh-table-container">
            <table className="wh-table">
              <thead>
                <tr>
                  <th>Event Name & Type</th>
                  <th>Module</th>
                  <th>Category</th>
                  <th>Trigger Source</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map(ev => (
                  <tr key={ev.eventType}>
                    <td>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>
                        {ev.eventName}
                      </Typography>
                      <span className="wh-code" style={{ color: "#4F46E5" }}>
                        {ev.eventType}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-purple">{ev.module}</span>
                    </td>
                    <td>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155" }}>
                        {ev.category}
                      </Typography>
                    </td>
                    <td style={{ maxWidth: 220 }}>
                      <Typography sx={{ fontSize: 11.5, color: "#64748B", fontFamily: "monospace" }} noWrap>
                        {ev.triggerSource}
                      </Typography>
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <Typography sx={{ fontSize: 12, color: "#475569" }}>
                        {ev.description}
                      </Typography>
                    </td>
                    <td>
                      <span className="badge badge-green">Active</span>
                    </td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <Button
                        size="small"
                        onClick={() => setInspectEvent(ev)}
                        startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />}
                        sx={{ fontSize: 12, fontWeight: 700, textTransform: "none", color: "#4F46E5", mr: 1 }}
                      >
                        Sample Payload
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleSimulateEvent(ev.eventType)}
                        startIcon={<SendIcon sx={{ fontSize: 13 }} />}
                        sx={{ fontSize: 12, fontWeight: 700, textTransform: "none", borderColor: "#4F46E5", color: "#4F46E5", borderRadius: "8px" }}
                      >
                        Simulate
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TAB 4: DELIVERY LOGS
      ══════════════════════════════════════════════════════════════════ */}
      {currentTab === "deliveries" && (
        <div>
          {/* Filter Toolbar */}
          <div className="wh-toolbar">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div className="wh-search-input">
                <SearchIcon sx={{ color: "#94A3B8", fontSize: 18 }} />
                <input
                  type="text"
                  placeholder="Search by Event ID, Webhook, URL…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                className="wh-filter-select"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Delivery Statuses</option>
                <option value="SUCCESS">Success (2xx)</option>
                <option value="FAILED">Failed</option>
                <option value="PENDING_RETRY">Pending Retry</option>
                <option value="DEAD_LETTER">Dead Letter Queue</option>
              </select>

              <select
                className="wh-filter-select"
                value={filterModule}
                onChange={e => setFilterModule(e.target.value)}
              >
                <option value="ALL">All Modules</option>
                {eventModules.filter(m => m !== "ALL").map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <Button
              className="wh-btn-secondary"
              onClick={() => loadAll(true)}
              startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}
            >
              Refresh Logs
            </Button>
          </div>

          {filteredDeliveries.length === 0 ? (
            <div className="tms-empty-state-box">
              <div className="tms-empty-state-icon">
                <HistoryIcon sx={{ fontSize: 32 }} />
              </div>
              <div className="tms-empty-state-title">No Delivery Logs Found</div>
              <div className="tms-empty-state-sub">
                Deliveries are recorded automatically when real CRM or inventory events trigger active webhook subscriptions.
              </div>
            </div>
          ) : (
            <div className="wh-table-container">
              <table className="wh-table">
                <thead>
                  <tr>
                    <th>Event ID</th>
                    <th>Webhook Name</th>
                    <th>Event Type</th>
                    <th>Destination URL</th>
                    <th>Triggered At</th>
                    <th>HTTP Status</th>
                    <th>Latency</th>
                    <th>Status</th>
                    <th>Retries</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDeliveries.slice(page * rpp, page * rpp + rpp).map(log => (
                    <tr key={log.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <span className="wh-code">{log.eventId}</span>
                          <Tooltip title="Copy Event ID">
                            <IconButton size="small" onClick={() => copyToClipboard(log.eventId, "Event ID copied")}>
                              <ContentCopyIcon sx={{ fontSize: 12, color: "#94A3B8" }} />
                            </IconButton>
                          </Tooltip>
                        </div>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>
                          {log.webhookName}
                        </Typography>
                      </td>
                      <td>
                        <span className="badge badge-purple">{log.eventType}</span>
                      </td>
                      <td style={{ maxWidth: 180 }}>
                        <Typography sx={{ fontSize: 12, color: "#64748B" }} noWrap>
                          {log.destinationUrl}
                        </Typography>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 12, color: "#475569" }}>
                          {log.triggeredAt ? new Date(log.triggeredAt).toLocaleString() : "—"}
                        </Typography>
                      </td>
                      <td>
                        <span className={`badge ${log.httpStatus && log.httpStatus >= 200 && log.httpStatus < 300 ? "badge-green" : "badge-red"
                          }`}>
                          {log.httpStatus ? `${log.httpStatus}` : "Timeout"}
                        </span>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#334155" }}>
                          {log.responseDurationMs ? `${log.responseDurationMs} ms` : "—"}
                        </Typography>
                      </td>
                      <td>
                        <span className={`badge ${log.deliveryStatus === "SUCCESS" ? "badge-green" :
                            log.deliveryStatus === "PENDING_RETRY" ? "badge-amber" :
                              log.deliveryStatus === "DEAD_LETTER" ? "badge-red" : "badge-red"
                          }`}>
                          {log.deliveryStatus}
                        </span>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                          {log.retryCount ?? 0} / {log.maxRetries || 3}
                        </Typography>
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Tooltip title="Inspect Request & Response">
                          <IconButton size="small" onClick={() => { setDeliveryDetail(log); setDeliveryTab("request"); }} sx={{ color: "#4F46E5", background: "#EEF2FF", borderRadius: "8px", p: 0.7, mr: 0.6 }}>
                            <VisibilityIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        {log.deliveryStatus !== "SUCCESS" && (
                          <Tooltip title="Retry Delivery">
                            <IconButton size="small" onClick={() => handleRetryDelivery(log.id)} sx={{ color: "#D97706", background: "#FEF3C7", borderRadius: "8px", p: 0.7 }}>
                              <RefreshIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <TablePagination
                rowsPerPageOptions={[10, 20, 50]}
                component="div"
                count={filteredDeliveries.length}
                rowsPerPage={rpp}
                page={page}
                onPageChange={(_, np) => setPage(np)}
                onRowsPerPageChange={e => { setRpp(parseInt(e.target.value, 10)); setPage(0); }}
              />
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TAB 5: FAILED DELIVERIES & RETRIES
      ══════════════════════════════════════════════════════════════════ */}
      {currentTab === "failed" && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <div>
              <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#0F172A" }}>
                Failed Deliveries & Dead Letter Queue (DLQ)
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#64748B" }}>
                Review network failures, inspect error responses, and initiate manual event replay
              </Typography>
            </div>
            <Button className="wh-btn-secondary" onClick={() => loadAll(true)} startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}>
              Refresh Failed Queue
            </Button>
          </div>

          {failedList.length === 0 ? (
            <div className="tms-empty-state-box">
              <div className="tms-empty-state-icon" style={{ background: "#D1FAE5", color: "#059669" }}>
                <CheckCircleIcon sx={{ fontSize: 32 }} />
              </div>
              <div className="tms-empty-state-title">No Failed Deliveries</div>
              <div className="tms-empty-state-sub">
                All external endpoints are operating normally with 100% successful handshakes.
              </div>
            </div>
          ) : (
            <div className="wh-table-container">
              <table className="wh-table">
                <thead>
                  <tr>
                    <th>Event ID</th>
                    <th>Webhook Target</th>
                    <th>Event Type</th>
                    <th>Failure Reason</th>
                    <th>HTTP Status</th>
                    <th>Attempt Count</th>
                    <th>Next Retry</th>
                    <th>DLQ Status</th>
                    <th style={{ textAlign: "right" }}>Manual Action</th>
                  </tr>
                </thead>
                <tbody>
                  {failedList.map(item => (
                    <tr key={item.id}>
                      <td><span className="wh-code">{item.eventId}</span></td>
                      <td>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{item.webhookName}</Typography>
                        <Typography sx={{ fontSize: 11, color: "#64748B" }} noWrap>{item.destinationUrl}</Typography>
                      </td>
                      <td><span className="badge badge-purple">{item.eventType}</span></td>
                      <td style={{ maxWidth: 220 }}>
                        <Typography sx={{ fontSize: 12, color: "#DC2626", fontWeight: 600 }}>
                          {item.errorMessage || "Network Timeout / Refused"}
                        </Typography>
                      </td>
                      <td>
                        <span className="badge badge-red">{item.httpStatus || "0 / Timeout"}</span>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
                          {item.retryCount} / {item.maxRetries || 3}
                        </Typography>
                      </td>
                      <td>
                        <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                          {item.nextRetryAt ? new Date(item.nextRetryAt).toLocaleTimeString() : "Exhausted"}
                        </Typography>
                      </td>
                      <td>
                        <span className={`badge ${item.deliveryStatus === "DEAD_LETTER" ? "badge-red" : "badge-amber"}`}>
                          {item.deliveryStatus === "DEAD_LETTER" ? "Dead Letter Queue" : "Retrying"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleRetryDelivery(item.id)}
                          startIcon={<RefreshIcon sx={{ fontSize: 14 }} />}
                          sx={{ background: "#4F46E5", fontSize: 12, fontWeight: 700, textTransform: "none", borderRadius: "8px" }}
                        >
                          Retry Now
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          SPACIOUS 980PX WEBHOOK CONFIGURATION STUDIO MODAL
      ══════════════════════════════════════════════════════════════════ */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{ className: "wh-modal-paper-studio" }}
      >
        {/* Modal Top Header */}
        <div className="tms-modal-hdr" style={{ padding: "18px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <WebhookIcon sx={{ color: "#ffffff", fontSize: 24 }} />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="tms-modal-hdr-title">{editId ? "Edit Webhook Configuration" : "Add Webhook Endpoint"}</span>
                <span className="badge badge-purple" style={{ fontSize: 11, background: "rgba(255,255,255,0.2)", color: "#ffffff", border: "1px solid rgba(255,255,255,0.3)" }}>
                  Studio v2.4
                </span>
                <span className={`badge ${formData.environment === "PRODUCTION" ? "badge-green" : "badge-amber"}`} style={{ fontSize: 11 }}>
                  {formData.environment}
                </span>
              </div>
              <div className="tms-modal-hdr-sub">Enterprise event trigger, secure endpoint handshake & real-time delivery rules</div>
            </div>
          </div>
          <IconButton onClick={() => setFormOpen(false)} sx={{ color: "#ffffff", opacity: 0.8, "&:hover": { opacity: 1 } }}>
            <CloseIcon />
          </IconButton>
        </div>

        {/* Split Studio Layout */}
        <div className="wh-studio-layout">
          {/* Left Navigation Sidebar */}
          <div className="wh-studio-sidebar">
            <div className="wh-studio-nav-list">
              {[
                { id: "basic", label: "1. Basic Info", sub: "Identity & Environment", icon: TuneIcon },
                { id: "endpoint", label: "2. Endpoint & Auth", sub: "URL, Method & Security", icon: LinkIcon },
                { id: "events", label: "3. Event Subscriptions", sub: "Topics & Modules", icon: BoltIcon },
                { id: "filters", label: "4. Conditional Filters", sub: "Payload Dispatch Rules", icon: FilterListIcon },
                { id: "payload", label: "5. Payload & Test", sub: "Handshake & Live Test", icon: CodeIcon },
              ].map(s => {
                const Icon = s.icon;
                const active = formSection === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`wh-studio-step-btn ${active ? "step-active" : ""}`}
                    onClick={() => setFormSection(s.id)}
                  >
                    <div className="wh-step-num">
                      <Icon sx={{ fontSize: 16 }} />
                    </div>
                    <div>
                      <div className="wh-step-text-title">{s.label}</div>
                      <div className="wh-step-text-sub">{s.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sidebar Summary Card */}
            <div className="wh-studio-summary-card">
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "#64748B", marginBottom: 8 }}>
                Endpoint Summary
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <span className="badge badge-blue" style={{ fontSize: 10, padding: "2px 6px" }}>{formData.httpMethod}</span>
                <span className={`badge ${formData.isActive ? "badge-green" : "badge-red"}`} style={{ fontSize: 10, padding: "2px 6px" }}>
                  {formData.isActive ? "ACTIVE" : "PAUSED"}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#334155", wordBreak: "break-all", fontFamily: "monospace", maxHeight: 38, overflow: "hidden" }}>
                {formData.webhookUrl || "URL pending..."}
              </div>
              <div style={{ fontSize: 11, color: "#64748B", marginTop: 8, borderTop: "1px solid #F1F5F9", paddingTop: 6 }}>
                Events: <b>{formData.subscribedEvents === "all" ? "All Registered" : (formData.subscribedEvents ? formData.subscribedEvents.split(",").length : 0)} Subscribed</b>
              </div>
            </div>
          </div>

          {/* Right Content Panel */}
          <div className="wh-studio-content">
            {/* Section 1: Basic Information */}
            {formSection === "basic" && (
              <div>
                <div className="wh-studio-section-title">Endpoint Identity & Scope</div>
                <div className="wh-studio-section-sub">Assign a recognizable gateway name, target environment, and delivery status.</div>

                <div className="form-grid-2">
                  <div className="col-span-2">
                    <label className="tms-form-label">Webhook Name *</label>
                    <input
                      type="text"
                      name="webhookName"
                      className="tms-form-input"
                      placeholder="e.g. ERP Inventory Sync Gateway"
                      value={formData.webhookName}
                      onChange={handleFormChange}
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="tms-form-label">Target Environment</label>
                    <div className="wh-choice-grid">
                      {[
                        { id: "PRODUCTION", label: "Production", desc: "Live cluster delivery", dot: "#10B981" },
                        { id: "STAGING", label: "Staging", desc: "Pre-release testing", dot: "#F59E0B" },
                        { id: "DEVELOPMENT", label: "Development", desc: "Sandbox / Local APIs", dot: "#3B82F6" },
                      ].map(env => (
                        <div
                          key={env.id}
                          className={`wh-choice-card ${formData.environment === env.id ? "selected" : ""}`}
                          onClick={() => setFormData(p => ({ ...p, environment: env.id }))}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ width: 8, height: 8, borderRadius: "50%", background: env.dot }} />
                            <span style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{env.label}</span>
                          </div>
                          <span style={{ fontSize: 11, color: "#64748B" }}>{env.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="tms-form-label">Endpoint Status</label>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F8FAFC", border: "1.5px solid #E2E8F0", padding: "12px 18px", borderRadius: "12px" }}>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: formData.isActive ? "#059669" : "#DC2626" }}>
                          {formData.isActive ? "Active (Receiving Events)" : "Paused (Ingestion Suspended)"}
                        </div>
                        <div style={{ fontSize: 11.5, color: "#64748B" }}>
                          {formData.isActive ? "Dispatches events in real time as business actions occur." : "Events for this endpoint will not be dispatched until re-activated."}
                        </div>
                      </div>
                      <Switch
                        checked={formData.isActive}
                        onChange={e => setFormData(p => ({ ...p, isActive: e.target.checked }))}
                        color="primary"
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="tms-form-label">Description / Purpose</label>
                    <textarea
                      name="description"
                      className="tms-form-textarea"
                      rows={3}
                      placeholder="e.g. Receives stock reserve events and updates warehouse external WMS"
                      value={formData.description}
                      onChange={handleFormChange}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Section 2: Endpoint Configuration */}
            {formSection === "endpoint" && (
              <div>
                <div className="wh-studio-section-title">Destination URL & Authentication</div>
                <div className="wh-studio-section-sub">Configure destination HTTP endpoint, authentication protocol, and connection timeouts.</div>

                <div className="form-grid-2">
                  <div className="col-span-2">
                    <label className="tms-form-label">Destination URL *</label>
                    <div className="wh-url-bar-container">
                      <select
                        name="httpMethod"
                        className="wh-method-select"
                        value={formData.httpMethod}
                        onChange={handleFormChange}
                      >
                        <option value="POST">POST</option>
                        <option value="PUT">PUT</option>
                        <option value="PATCH">PATCH</option>
                      </select>
                      <input
                        type="url"
                        name="webhookUrl"
                        className="wh-url-input-field"
                        placeholder="https://api.external-app.com/v1/webhook"
                        value={formData.webhookUrl}
                        onChange={handleFormChange}
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="tms-form-label">Authentication Type</label>
                    <div className="wh-choice-grid">
                      {[
                        { id: "NONE", label: "No Auth", desc: "Public / Open" },
                        { id: "BEARER", label: "Bearer Token", desc: "Authorization: Bearer" },
                        { id: "API_KEY", label: "API Key Header", desc: "X-API-Key: value" },
                        { id: "BASIC", label: "Basic Auth", desc: "user:pass base64" },
                        { id: "HMAC_SHA256", label: "HMAC-SHA256", desc: "Payload signature" },
                      ].map(at => (
                        <div
                          key={at.id}
                          className={`wh-choice-card ${formData.authType === at.id ? "selected" : ""}`}
                          onClick={() => setFormData(p => ({ ...p, authType: at.id }))}
                        >
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{at.label}</span>
                          <span style={{ fontSize: 11, color: "#64748B" }}>{at.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {formData.authType !== "NONE" && (
                    <div className="col-span-2">
                      <label className="tms-form-label">
                        {formData.authType === "BEARER" ? "Bearer Token / Secret Key *" :
                          formData.authType === "API_KEY" ? "API Key Value *" :
                            formData.authType === "BASIC" ? "Basic Auth Credentials (user:pass) *" : "Shared Secret Key *"}
                      </label>
                      <input
                        type="password"
                        name="authToken"
                        className="tms-form-input"
                        placeholder="Enter authentication secret or token..."
                        value={formData.authToken}
                        onChange={handleFormChange}
                      />
                    </div>
                  )}

                  <div className="col-span-2">
                    <label className="tms-form-label">HMAC-SHA256 Secret Key (Optional Signature)</label>
                    <input
                      type="password"
                      name="secretKey"
                      className="tms-form-input"
                      placeholder="whsec_xxxxxxxxxxxxxxxxxxxx"
                      value={formData.secretKey}
                      onChange={handleFormChange}
                    />
                  </div>

                  <div>
                    <label className="tms-form-label">Connection Timeout (ms)</label>
                    <input
                      type="number"
                      name="connectionTimeoutMs"
                      className="tms-form-input"
                      value={formData.connectionTimeoutMs}
                      onChange={handleFormChange}
                    />
                  </div>

                  <div>
                    <label className="tms-form-label">Request Timeout (ms)</label>
                    <input
                      type="number"
                      name="requestTimeoutMs"
                      className="tms-form-input"
                      value={formData.requestTimeoutMs}
                      onChange={handleFormChange}
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="tms-form-label">Custom HTTP Headers (JSON Object)</label>
                    <textarea
                      name="customHeadersJson"
                      className="tms-form-textarea"
                      rows={2}
                      placeholder='{"X-Tenant-ID": "ORG-901", "X-Service": "BizCore"}'
                      value={formData.customHeadersJson}
                      onChange={handleFormChange}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: Event Subscription */}
            {formSection === "events" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1, flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div className="wh-studio-section-title">Event Topics & Module Subscriptions</div>
                    <div className="wh-studio-section-sub" style={{ marginBottom: 12 }}>
                      Select which module event triggers will dispatch real-time webhooks to this endpoint.
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setFormData(p => ({ ...p, subscribedEvents: "all", eventType: "all" }))}
                      sx={{ fontSize: 11.5, fontWeight: 700, textTransform: "none", borderRadius: "8px" }}
                    >
                      Subscribe to All
                    </Button>
                    <Button
                      size="small"
                      onClick={() => setFormData(p => ({ ...p, subscribedEvents: "", eventType: "" }))}
                      sx={{ fontSize: 11.5, fontWeight: 700, textTransform: "none", color: "#DC2626", borderRadius: "8px" }}
                    >
                      Clear All
                    </Button>
                  </div>
                </div>

                {/* Filter Toolbar & Module Chips */}
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "14px", flexWrap: "wrap" }}>
                  <div className="wh-search-input" style={{ width: 220, padding: "6px 10px" }}>
                    <SearchIcon sx={{ color: "#94a3b8", fontSize: 18 }} />
                    <input
                      type="text"
                      placeholder="Filter events..."
                      value={modalEventSearch}
                      onChange={e => setModalEventSearch(e.target.value)}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {eventModules.map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setModalModuleFilter(m)}
                        style={{
                          border: modalModuleFilter === m ? "1.5px solid #4F46E5" : "1px solid #CBD5E1",
                          background: modalModuleFilter === m ? "#EEF2FF" : "#ffffff",
                          color: modalModuleFilter === m ? "#4338CA" : "#475569",
                          fontWeight: 700,
                          fontSize: "11px",
                          padding: "4px 10px",
                          borderRadius: "8px",
                          cursor: "pointer"
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2-Column Responsive Event Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", maxHeight: "45vh", overflowY: "auto", paddingRight: "4px" }}>
                  {events
                    .filter(ev => {
                      if (modalModuleFilter !== "ALL" && ev.module !== modalModuleFilter) return false;
                      if (modalEventSearch) {
                        const q = modalEventSearch.toLowerCase();
                        return (ev.eventName || "").toLowerCase().includes(q) || (ev.eventType || "").toLowerCase().includes(q);
                      }
                      return true;
                    })
                    .map(ev => {
                      const curSub = (formData.subscribedEvents || "").split(",").map(s => s.trim());
                      const checked = curSub.includes("all") || curSub.includes(ev.eventType);

                      return (
                        <div
                          key={ev.eventType}
                          className={`wh-event-grid-card ${checked ? "checked" : ""}`}
                          onClick={() => toggleSubscribedEvent(ev.eventType)}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {}}
                            style={{ marginTop: "3px", cursor: "pointer" }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                              <span style={{ fontWeight: 700, fontSize: "12.5px", color: "#0F172A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {ev.eventName}
                              </span>
                              <span className="badge badge-purple" style={{ fontSize: 9.5, padding: "2px 5px", flexShrink: 0 }}>
                                {ev.module}
                              </span>
                            </div>
                            <span className="wh-code" style={{ fontSize: 10.5, display: "inline-block", marginBottom: 3 }}>
                              {ev.eventType}
                            </span>
                            <div style={{ fontSize: 11, color: "#64748B", lineHeight: 1.3 }}>
                              {ev.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Section 4: Event Filters */}
            {formSection === "filters" && (
              <div>
                <div className="wh-studio-section-title">Conditional Dispatch Filters</div>
                <div className="wh-studio-section-sub">
                  Filter events so this endpoint only triggers when specific payload conditions are met.
                </div>

                <div style={{ background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: "12px", padding: "14px 18px", marginBottom: "20px" }}>
                  <Typography sx={{ fontSize: 12.5, color: "#1E40AF", fontWeight: 600 }}>
                    💡 Example: Set Field to <b>status</b>, Operator to <b>EQUALS</b>, and Value to <b>ACTIVE</b> to only receive active records.
                  </Typography>
                </div>

                <div className="form-grid-2">
                  <div>
                    <label className="tms-form-label">Filter Field</label>
                    <input
                      type="text"
                      name="filterField"
                      className="tms-form-input"
                      placeholder="e.g. status, amount, warehouseCode"
                      value={formData.filterField}
                      onChange={handleFormChange}
                    />
                  </div>

                  <div>
                    <label className="tms-form-label">Operator</label>
                    <select name="filterOperator" className="tms-form-select" value={formData.filterOperator} onChange={handleFormChange}>
                      <option value="EQUALS">Equals (==)</option>
                      <option value="NOT_EQUALS">Not Equals (!=)</option>
                      <option value="CONTAINS">Contains Substring</option>
                      <option value="GREATER_THAN">Greater Than (&gt;)</option>
                      <option value="LESS_THAN">Less Than (&lt;)</option>
                      <option value="IN">In List (Comma separated)</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="tms-form-label">Filter Match Value</label>
                    <input
                      type="text"
                      name="filterValue"
                      className="tms-form-input"
                      placeholder="e.g. HOT, 10000, CONFIRMED"
                      value={formData.filterValue}
                      onChange={handleFormChange}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Section 5: Payload Configuration & Preview */}
            {formSection === "payload" && (
              <div>
                <div className="wh-studio-section-title">JSON Handshake & Verification</div>
                <div className="wh-studio-section-sub">
                  Inspect the live JSON payload schema structure that will be dispatched to your webhook endpoint.
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#334155" }}>
                    Standard JSON Envelope
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<ContentCopyIcon sx={{ fontSize: 14 }} />}
                    onClick={() => {
                      navigator.clipboard.writeText(selectedEventPayloadPreview);
                      showToast("JSON payload copied to clipboard!");
                    }}
                    sx={{ fontSize: 11, fontWeight: 700, textTransform: "none", color: "#4F46E5" }}
                  >
                    Copy Payload
                  </Button>
                </div>

                <pre className="wh-json-box" style={{ maxHeight: "35vh", overflowY: "auto", fontSize: 12 }}>
                  {selectedEventPayloadPreview}
                </pre>
              </div>
            )}

            {/* Live Test Diagnostic Output */}
            {testResult && (
              <div style={{ marginTop: "18px", padding: "14px 18px", borderRadius: "12px", background: testResult.success ? "#F0FDF4" : "#FEF2F2", border: `1.5px solid ${testResult.success ? "#86EFAC" : "#FECACA"}` }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 800, color: testResult.success ? "#059669" : "#DC2626" }}>
                    {testResult.success ? `✓ Handshake Succeeded (${testResult.statusCode} OK)` : `✕ Handshake Failed (${testResult.statusCode || "Connection Error"})`}
                  </span>
                  <span className="badge badge-gray">{testResult.latencyMs || 0} ms response time</span>
                </div>
                {testResult.errorMessage && (
                  <Typography sx={{ fontSize: 12, color: "#B91C1C", mt: 0.5, mb: 1 }}>
                    {testResult.errorMessage}
                  </Typography>
                )}
                {testResult.responseBody && (
                  <div style={{ fontSize: 11, fontFamily: "monospace", color: "#334155", maxHeight: 90, overflowY: "auto", background: "#ffffff", padding: "6px 10px", borderRadius: "8px", border: "1px solid #CBD5E1", marginTop: 6 }}>
                    {testResult.responseBody}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Actions Footer */}
        <DialogActions sx={{ px: 3, py: 2, background: "#F8FAFC", borderTop: "1.5px solid #E2E8F0", justifyContent: "space-between" }}>
          <Button
            variant="outlined"
            onClick={handleTestModalEndpoint}
            disabled={testing}
            startIcon={testing ? <CircularProgress size={16} /> : <PlayArrowIcon />}
            sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700, color: "#4F46E5", borderColor: "#4F46E5", px: 2.5 }}
          >
            {testing ? "Testing Handshake..." : "Test Endpoint"}
          </Button>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Button
              onClick={() => setFormOpen(false)}
              sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600, color: "#64748B" }}
            >
              Cancel
            </Button>

            {formSection !== "basic" && (
              <Button
                variant="outlined"
                onClick={() => {
                  const steps = ["basic", "endpoint", "events", "filters", "payload"];
                  const idx = steps.indexOf(formSection);
                  if (idx > 0) setFormSection(steps[idx - 1]);
                }}
                startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
                sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600, color: "#334155", borderColor: "#CBD5E1" }}
              >
                Back
              </Button>
            )}

            {formSection !== "payload" ? (
              <Button
                variant="contained"
                onClick={() => {
                  const steps = ["basic", "endpoint", "events", "filters", "payload"];
                  const idx = steps.indexOf(formSection);
                  if (idx < steps.length - 1) setFormSection(steps[idx + 1]);
                }}
                endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                sx={{
                  background: "linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)",
                  borderRadius: "10px",
                  textTransform: "none",
                  fontWeight: 700,
                  px: 2.5,
                  boxShadow: "0 4px 12px rgba(79, 70, 229, 0.25)"
                }}
              >
                Next Step
              </Button>
            ) : null}

            <Button
              variant="contained"
              onClick={handleSaveWebhook}
              sx={{
                background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 700,
                px: 3,
                boxShadow: "0 4px 14px rgba(16, 185, 129, 0.3)"
              }}
            >
              {editId ? "Update Webhook" : "Save Webhook"}
            </Button>
          </div>
        </DialogActions>
      </Dialog>

      {/* ══════════════════════════════════════════════════════════════════
          DETAILS INSPECTION MODAL: SINGLE WEBHOOK
      ══════════════════════════════════════════════════════════════════ */}
      {detailItem && (
        <Dialog
          open={Boolean(detailItem)}
          onClose={() => setDetailItem(null)}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { borderRadius: "18px", overflow: "hidden" } }}
        >
          <div className="tms-modal-hdr">
            <div>
              <div className="tms-modal-hdr-title">{detailItem.webhookName}</div>
              <div className="tms-modal-hdr-sub">{detailItem.webhookUrl}</div>
            </div>
            <IconButton onClick={() => setDetailItem(null)} sx={{ color: "#fff" }}>
              <CloseIcon />
            </IconButton>
          </div>

          <DialogContent sx={{ p: 3 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", mb: 3 }}>
              <div style={{ background: "#F8FAFC", padding: "14px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", mb: 0.5 }}>
                  HTTP Method & Authentication
                </Typography>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", mb: 1 }}>
                  <span className="badge badge-gray">{detailItem.httpMethod || "POST"}</span>
                  <span className="badge badge-purple">{detailItem.authType || "NONE"}</span>
                  <span className="badge badge-blue">{detailItem.environment || "PRODUCTION"}</span>
                </div>
                {detailItem.authToken && (
                  <Typography sx={{ fontSize: 12, color: "#475569" }}>
                    Token / Key: <span className="wh-code">{detailItem.authToken}</span>
                  </Typography>
                )}
                {detailItem.secretKey && (
                  <Typography sx={{ fontSize: 12, color: "#475569", mt: 0.5 }}>
                    HMAC Secret: <span className="wh-code">{detailItem.secretKey}</span>
                  </Typography>
                )}
              </div>

              <div style={{ background: "#F8FAFC", padding: "14px", borderRadius: "10px", border: "1px solid #E2E8F0" }}>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", mb: 0.5 }}>
                  Timeouts & Retry Policy
                </Typography>
                <Typography sx={{ fontSize: 13, color: "#1E293B", mb: 0.5 }}>
                  Connect: <strong>{detailItem.connectionTimeoutMs}ms</strong> • Request: <strong>{detailItem.requestTimeoutMs}ms</strong>
                </Typography>
                <Typography sx={{ fontSize: 13, color: "#1E293B", mb: 0.5 }}>
                  Max Retries: <strong>{detailItem.retryCount ?? 3}</strong> attempts with exponential backoff
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#059669", fontWeight: 700 }}>
                  Total Lifetime Dispatches: {detailItem.totalTriggered ?? 0}
                </Typography>
              </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#475569", textTransform: "uppercase", mb: 1 }}>
                Subscribed Event Types
              </Typography>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(detailItem.subscribedEvents || detailItem.eventType || "all").split(",").map((ev, i) => (
                  <span key={i} className="badge badge-purple" style={{ fontSize: 12, padding: "4px 10px" }}>
                    {ev.trim()}
                  </span>
                ))}
              </div>
            </div>

            {detailItem.filterField && (
              <div style={{ background: "#F1F5F9", padding: "12px 14px", borderRadius: "8px", mb: 3 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#334155" }}>
                  Active Filter: If <code>{detailItem.filterField}</code> {detailItem.filterOperator} <code>"{detailItem.filterValue}"</code>
                </Typography>
              </div>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, background: "#F8FAFC", borderTop: "1px solid #E2E8F0" }}>
            <Button onClick={() => setDetailItem(null)} sx={{ fontWeight: 600, color: "#64748B" }}>Close</Button>
            <Button
              variant="contained"
              className="wh-btn-primary"
              onClick={() => { const item = detailItem; setDetailItem(null); openEditModal(item); }}
              startIcon={<EditIcon />}
            >
              Edit Webhook
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          DELIVERY LOG INSPECTOR MODAL: CONVOY-STYLE (IMAGE 1)
      ══════════════════════════════════════════════════════════════════ */}
      {deliveryDetail && (
        <Dialog
          open={Boolean(deliveryDetail)}
          onClose={() => setDeliveryDetail(null)}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { borderRadius: "18px", overflow: "hidden" } }}
        >
          <div className="tms-modal-hdr">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span className="wh-code" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", border: "none" }}>
                  {deliveryDetail.eventId}
                </span>
                <span className={`badge ${deliveryDetail.deliveryStatus === "SUCCESS" ? "badge-green" : "badge-red"}`}>
                  {deliveryDetail.httpStatus ? `${deliveryDetail.httpStatus} ${deliveryDetail.deliveryStatus}` : deliveryDetail.deliveryStatus}
                </span>
              </div>
              <div className="tms-modal-hdr-sub">{deliveryDetail.destinationUrl}</div>
            </div>
            <IconButton onClick={() => setDeliveryDetail(null)} sx={{ color: "#fff" }}>
              <CloseIcon />
            </IconButton>
          </div>

          {/* Subtabs for Inspector */}
          <div style={{ display: "flex", gap: "8px", background: "#F8FAFC", padding: "10px 20px", borderBottom: "1px solid #E2E8F0" }}>
            <button
              onClick={() => setDeliveryTab("request")}
              style={{
                border: "none",
                background: deliveryTab === "request" ? "#4F46E5" : "transparent",
                color: deliveryTab === "request" ? "#fff" : "#64748B",
                fontWeight: 700,
                fontSize: "12.5px",
                padding: "6px 14px",
                borderRadius: "8px",
                cursor: "pointer"
              }}
            >
              Request Payload & Headers
            </button>
            <button
              onClick={() => setDeliveryTab("response")}
              style={{
                border: "none",
                background: deliveryTab === "response" ? "#4F46E5" : "transparent",
                color: deliveryTab === "response" ? "#fff" : "#64748B",
                fontWeight: 700,
                fontSize: "12.5px",
                padding: "6px 14px",
                borderRadius: "8px",
                cursor: "pointer"
              }}
            >
              Response ({deliveryDetail.httpStatus || "N/A"})
            </button>
            {deliveryDetail.errorMessage && (
              <button
                onClick={() => setDeliveryTab("error")}
                style={{
                  border: "none",
                  background: deliveryTab === "error" ? "#DC2626" : "transparent",
                  color: deliveryTab === "error" ? "#fff" : "#DC2626",
                  fontWeight: 700,
                  fontSize: "12.5px",
                  padding: "6px 14px",
                  borderRadius: "8px",
                  cursor: "pointer"
                }}
              >
                Error Details
              </button>
            )}
          </div>

          <DialogContent sx={{ p: 2.5, maxHeight: "65vh", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                Triggered: <strong>{deliveryDetail.triggeredAt ? new Date(deliveryDetail.triggeredAt).toLocaleString() : "—"}</strong>
                {" "}• Latency: <strong>{deliveryDetail.responseDurationMs || 0} ms</strong>
                {" "}• Retry Count: <strong>{deliveryDetail.retryCount ?? 0} / {deliveryDetail.maxRetries || 3}</strong>
              </Typography>
              <Button
                size="small"
                onClick={() => copyToClipboard(
                  deliveryTab === "request" ? deliveryDetail.requestPayload : deliveryDetail.responseBody,
                  "Payload copied"
                )}
                startIcon={<ContentCopyIcon sx={{ fontSize: 13 }} />}
                sx={{ fontSize: 12, textTransform: "none", fontWeight: 700 }}
              >
                Copy Content
              </Button>
            </div>

            {deliveryTab === "request" && (
              <div>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", mb: 0.5 }}>
                  HTTP Request Payload
                </Typography>
                <pre className="wh-json-box" style={{ maxHeight: "300px" }}>
                  {(() => {
                    try {
                      return JSON.stringify(JSON.parse(deliveryDetail.requestPayload), null, 2);
                    } catch {
                      return deliveryDetail.requestPayload || "(Empty payload)";
                    }
                  })()}
                </pre>

                {deliveryDetail.requestHeaders && (
                  <div style={{ marginTop: "14px" }}>
                    <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", mb: 0.5 }}>
                      Request Headers
                    </Typography>
                    <pre className="wh-json-box" style={{ maxHeight: "120px", color: "#A7F3D0" }}>
                      {deliveryDetail.requestHeaders}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {deliveryTab === "response" && (
              <div>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", mb: 0.5 }}>
                  HTTP Response Body
                </Typography>
                <pre className="wh-json-box" style={{ maxHeight: "300px" }}>
                  {(() => {
                    try {
                      return JSON.stringify(JSON.parse(deliveryDetail.responseBody), null, 2);
                    } catch {
                      return deliveryDetail.responseBody || "(Empty response body)";
                    }
                  })()}
                </pre>

                {deliveryDetail.responseHeaders && (
                  <div style={{ marginTop: "14px" }}>
                    <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", mb: 0.5 }}>
                      Response Headers
                    </Typography>
                    <pre className="wh-json-box" style={{ maxHeight: "120px", color: "#FDE68A" }}>
                      {deliveryDetail.responseHeaders}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {deliveryTab === "error" && (
              <div style={{ padding: "16px", background: "#FEF2F2", borderRadius: "10px", border: "1px solid #FECACA" }}>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#991B1B", mb: 1 }}>
                  Delivery Failure Diagnostics
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#B91C1C", fontFamily: "monospace", lineBreak: "anywhere" }}>
                  {deliveryDetail.errorMessage || "No explicit stack trace recorded"}
                </Typography>
              </div>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2, background: "#F8FAFC", borderTop: "1px solid #E2E8F0", justifyContent: "space-between" }}>
            <Button onClick={() => setDeliveryDetail(null)} sx={{ fontWeight: 600, color: "#64748B" }}>Close</Button>
            {deliveryDetail.deliveryStatus !== "SUCCESS" && (
              <Button
                variant="contained"
                onClick={() => handleRetryDelivery(deliveryDetail.id)}
                startIcon={<RefreshIcon />}
                sx={{ background: "#4F46E5", textTransform: "none", fontWeight: 700 }}
              >
                Retry Delivery Now
              </Button>
            )}
          </DialogActions>
        </Dialog>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          EVENT SCHEMA PREVIEW MODAL
      ══════════════════════════════════════════════════════════════════ */}
      {inspectEvent && (
        <Dialog
          open={Boolean(inspectEvent)}
          onClose={() => setInspectEvent(null)}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { borderRadius: "18px", overflow: "hidden" } }}
        >
          <div className="tms-modal-hdr">
            <div>
              <div className="tms-modal-hdr-title">{inspectEvent.eventName}</div>
              <div className="tms-modal-hdr-sub">{inspectEvent.eventType} • {inspectEvent.module}</div>
            </div>
            <IconButton onClick={() => setInspectEvent(null)} sx={{ color: "#fff" }}>
              <CloseIcon />
            </IconButton>
          </div>

          <DialogContent sx={{ p: 2.5 }}>
            <Typography sx={{ fontSize: 12.5, color: "#475569", mb: 2 }}>
              {inspectEvent.description}
            </Typography>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                Sample Outbound JSON Schema
              </Typography>
              <Button
                size="small"
                onClick={() => copyToClipboard(JSON.stringify(inspectEvent.samplePayload, null, 2), "Payload schema copied")}
                startIcon={<ContentCopyIcon sx={{ fontSize: 12 }} />}
                sx={{ fontSize: 11, textTransform: "none", fontWeight: 700 }}
              >
                Copy JSON
              </Button>
            </div>

            <pre className="wh-json-box">
              {JSON.stringify(inspectEvent.samplePayload, null, 2)}
            </pre>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.8, background: "#F8FAFC", borderTop: "1px solid #E2E8F0", justifyContent: "space-between" }}>
            <Button onClick={() => setInspectEvent(null)} sx={{ fontWeight: 600, color: "#64748B" }}>Close</Button>
            <Button
              variant="contained"
              className="wh-btn-primary"
              onClick={() => { const ev = inspectEvent.eventType; setInspectEvent(null); handleSimulateEvent(ev); }}
              startIcon={<SendIcon />}
            >
              Simulate Event Trigger
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog
        open={confirmDel.open}
        onClose={() => setConfirmDel({ open: false, id: null, name: "" })}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "18px", overflow: "hidden" } }}
      >
        <Box sx={{ px: 3, pt: 3.5, pb: 2, textAlign: "center" }}>
          <Box sx={{ width: 56, height: 56, borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
            <WarningAmberIcon sx={{ fontSize: 30, color: "#EF4444" }} />
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: 17, color: "#0F172A", mb: 1 }}>Delete Webhook?</Typography>
          <Typography sx={{ fontSize: 13, color: "#64748B", lineHeight: 1.5 }}>
            Are you sure you want to delete <strong>"{confirmDel.name}"</strong>? All active event subscriptions for this endpoint will terminate immediately.
          </Typography>
        </Box>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1.5, justifyContent: "center" }}>
          <Button
            onClick={() => setConfirmDel({ open: false, id: null, name: "" })}
            sx={{ borderRadius: "10px", px: 3, py: 1, fontWeight: 600, fontSize: 13.5, textTransform: "none", color: "#475569", border: "1.5px solid #CBD5E1", background: "#fff" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleDelete}
            sx={{ borderRadius: "10px", px: 3, py: 1, fontWeight: 700, fontSize: 13.5, textTransform: "none", background: "#EF4444", "&:hover": { background: "#DC2626" } }}
          >
            Delete Endpoint
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── In-App Floating Toast Notification ── */}
      {toast.show && (
        <div className={`wh-toast toast-${toast.type}`}>
          {toast.type === "success" && <CheckCircleIcon sx={{ fontSize: 20 }} />}
          {toast.type === "error" && <CancelIcon sx={{ fontSize: 20 }} />}
          {toast.type === "warning" && <WarningAmberIcon sx={{ fontSize: 20 }} />}
          {toast.type === "info" && <SpeedIcon sx={{ fontSize: 20 }} />}
          <span>{toast.msg}</span>
        </div>
      )}
    </Box>
  );
}
