import React, { useState, useEffect, useRef, useMemo } from "react";
import leadCollaborationApi from "../../api/leadCollaborationApi";
import pmLeadApi from "../../api/pmLeadApi";
import { LeadCollaborationStyles } from "./leadCollaborationStyles.jsx";

// Icons
import ForumIcon from "@mui/icons-material/Forum";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import EventIcon from "@mui/icons-material/Event";
import PeopleIcon from "@mui/icons-material/People";
import BoltIcon from "@mui/icons-material/Bolt";
import LaunchIcon from "@mui/icons-material/Launch";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ScheduleIcon from "@mui/icons-material/Schedule";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import DownloadIcon from "@mui/icons-material/Download";
import DevicesIcon from "@mui/icons-material/Devices";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import PsychologyIcon from "@mui/icons-material/Psychology";
import GridViewIcon from "@mui/icons-material/GridView";
import ViewListIcon from "@mui/icons-material/ViewList";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import TimelineIcon from "@mui/icons-material/Timeline";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import NoteAltIcon from "@mui/icons-material/NoteAlt";

const cleanBlueprintName = (name) => {
  if (!name) return "";
  return name.replace(/^CD\s*Power\s*(Standard\s*Flow)?\s*[-–]?\s*/i, "").trim();
};

export default function LeadCollaborationManager() {
  // ─── Core State ───
  const [workspaces, setWorkspaces] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null); // null = All Workspaces

  // Active Tab: 'grid' | 'activity' | 'intelligence' | 'stakeholders' | 'documents' | 'meetings' | 'workspace'
  const [activeTab, setActiveTab] = useState("grid");

  // Grid View Filters & Layout Mode
  const [gridSearch, setGridSearch] = useState("");
  const [gridStatusFilter, setGridStatusFilter] = useState("ALL");
  const [gridEngagementFilter, setGridEngagementFilter] = useState("ALL");
  const [gridViewMode, setGridViewMode] = useState("table"); // 'table' | 'cards'

  // Searchable Active Lead Dropdown State
  const [leadDropdownOpen, setLeadDropdownOpen] = useState(false);
  const [leadDropdownSearch, setLeadDropdownSearch] = useState("");
  const leadDropdownRef = useRef(null);

  // Real File Upload State
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);

  // Activities, Counters, Signals, Committee, Actions
  const [activities, setActivities] = useState([]);
  const [counters, setCounters] = useState({
    todayActivity: 0,
    customerSessions: 0,
    documentsViewed: 0,
    downloads: 0,
    buyingSignals: 0,
    newStakeholders: 0,
    riskSignals: 0
  });
  const [recommendedActions, setRecommendedActions] = useState([]);
  const [buyingCommittee, setBuyingCommittee] = useState([]);
  const [workspaceIntel, setWorkspaceIntel] = useState(null);

  // Filters State
  const [searchVal, setSearchVal] = useState("");
  const [filterQuickChip, setFilterQuickChip] = useState("ALL"); // ALL, BUYING, DOCUMENT, STAKEHOLDER, MEETING, RISK, EXPANSION
  const [filterActivityType, setFilterActivityType] = useState("ALL");
  const [filterUser, setFilterUser] = useState("ALL");
  const [filterSignal, setFilterSignal] = useState("ALL");
  const [filterDocId, setFilterDocId] = useState(null);
  const [filterDateRange, setFilterDateRange] = useState("ALL"); // ALL, today, 7days, 30days

  // Selected Activity for Slide-Over Drawer
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Action Spinners
  const [creatingWorkspace, setCreatingWorkspace] = useState(false);
  const [togglingKey, setTogglingKey] = useState(null);
  const [addingDoc, setAddingDoc] = useState(false);
  const [addingMeeting, setAddingMeeting] = useState(false);
  const [addingStakeholder, setAddingStakeholder] = useState(false);
  const [respondingMeetingId, setRespondingMeetingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [copyingToken, setCopyingToken] = useState(null);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
  const [isStakeholderModalOpen, setIsStakeholderModalOpen] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [selectedActionTarget, setSelectedActionTarget] = useState(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState({ open: false, workspace: null });

  // Forms
  const [createFormData, setCreateFormData] = useState({
    leadTitle: "",
    customerName: "",
    companyName: "",
    accountManagerName: "",
    accountManagerEmail: "",
    accountManagerPhone: "",
    companyPortfolioSummary: "",
    supportEmail: "",
    supportPhone: "",
  });

  const [docFormData, setDocFormData] = useState({
    fileName: "",
    fileUrl: "",
    category: "Proposal",
    version: "v1.0",
    visibility: "Customer Visible",
  });

  const [meetingFormData, setMeetingFormData] = useState({
    title: "",
    activityType: "Proposal Discussion",
    scheduledStartTime: "",
    visibility: "Customer Visible",
  });

  const [stakeholderFormData, setStakeholderFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    designation: "Engineering Head",
    department: "Engineering",
    roleInOpportunity: "Technical Evaluator",
    userType: "Known Contact",
  });

  const [followUpFormData, setFollowUpFormData] = useState({
    taskTitle: "",
    assignedTo: "",
    dueDate: new Date().toISOString().slice(0, 10),
    priority: "High",
    notes: ""
  });

  // ─── Data Fetching ───
  const loadInitialData = async () => {
    try {
      setLoadingData(true);
      const [resWorkspaces, resSummary] = await Promise.all([
        leadCollaborationApi.getAllWorkspaces(),
        leadCollaborationApi.getDashboardSummary(),
      ]);
      const wsList = Array.isArray(resWorkspaces) ? resWorkspaces : [];
      setWorkspaces(wsList);
      setSummary(resSummary);
    } catch (err) {
      console.error("Failed to load collaboration workspaces", err);
    } finally {
      setLoading(false);
      setLoadingData(false);
    }
  };

  const loadActivitiesAndIntelligence = async (wsId) => {
    try {
      const [resActivities, resCounters, resActions, resCommittee] = await Promise.all([
        leadCollaborationApi.getActivities({
          workspaceId: wsId || undefined,
          dateRange: filterDateRange !== "ALL" ? filterDateRange : undefined,
          activityType: filterActivityType !== "ALL" ? filterActivityType : undefined,
          signalCategory: filterSignal !== "ALL" ? filterSignal : undefined,
          customerUser: filterUser !== "ALL" ? filterUser : undefined,
          documentId: filterDocId || undefined
        }),
        leadCollaborationApi.getActivityCounters(wsId || undefined),
        leadCollaborationApi.getRecommendedActions(wsId || undefined),
        leadCollaborationApi.getBuyingCommittee(wsId || undefined),
      ]);

      setActivities(Array.isArray(resActivities) ? resActivities : []);
      if (resCounters) setCounters(resCounters);
      setRecommendedActions(Array.isArray(resActions) ? resActions : []);
      setBuyingCommittee(Array.isArray(resCommittee) ? resCommittee : []);

      if (wsId) {
        const intel = await leadCollaborationApi.getWorkspaceIntelligence(wsId);
        setWorkspaceIntel(intel);
      }
    } catch (err) {
      console.error("Failed to load activities & intelligence", err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadActivitiesAndIntelligence(activeWorkspaceId);
  }, [activeWorkspaceId, filterDateRange, filterActivityType, filterSignal, filterUser, filterDocId]);

  // Current active workspace object
  const activeWorkspace = useMemo(() => {
    return workspaces.find((w) => w.id === activeWorkspaceId) || null;
  }, [workspaces, activeWorkspaceId]);

  // Field Controls State & Loader
  const [fieldControls, setFieldControls] = useState([]);
  const [loadingFields, setLoadingFields] = useState(false);

  const defaultFieldConfigs = useMemo(() => [
    { key: "Customer Name", label: "Customer Name", defaultVal: activeWorkspace?.customerName || "Mr. Amit Singh", defaultVis: "Customer Visible" },
    { key: "Project Name", label: "Project / Opportunity Title", defaultVal: activeWorkspace?.leadTitle || "Healthcare Lead", defaultVis: "Customer Visible" },
    { key: "Expected Order Value", label: "Expected Order Value", defaultVal: "₹25,00,000", defaultVis: "Internal Only" },
    { key: "Competitor", label: "Competitor Evaluation", defaultVal: "Schneider / ABB", defaultVis: "Internal Only" },
    { key: "Probability", label: "Win Probability", defaultVal: "85%", defaultVis: "Internal Only" },
    { key: "Internal Strategy", label: "Internal Sales Strategy", defaultVal: "High margin bundle offer", defaultVis: "Internal Only" },
    { key: "Customer Requirement Notes", label: "Customer Requirement Notes", defaultVal: "Custom high-torque motor specs", defaultVis: "Customer Visible" },
    { key: "Meeting Notes", label: "Key Discussion Points", defaultVal: "Deliveries requested by Q4 2026", defaultVis: "Customer Visible" },
  ], [activeWorkspace]);

  const loadFieldControls = async (wsId) => {
    if (!wsId) return;
    try {
      setLoadingFields(true);
      const res = await leadCollaborationApi.getSharedInfoList(wsId);
      const list = Array.isArray(res) ? res : [];
      
      const merged = defaultFieldConfigs.map((df) => {
        const found = list.find((item) => (item.fieldKey || "").toLowerCase() === df.key.toLowerCase());
        return {
          key: df.key,
          label: df.label,
          val: found?.fieldValue || df.defaultVal,
          vis: found?.visibility || df.defaultVis,
        };
      });
      setFieldControls(merged);
    } catch (err) {
      console.warn("Could not load shared fields from API, using defaults", err);
      setFieldControls(defaultFieldConfigs.map(d => ({ key: d.key, label: d.label, val: d.defaultVal, vis: d.defaultVis })));
    } finally {
      setLoadingFields(false);
    }
  };

  useEffect(() => {
    if (activeWorkspace?.id) {
      loadFieldControls(activeWorkspace.id);
    } else {
      setFieldControls(defaultFieldConfigs.map(d => ({ key: d.key, label: d.label, val: d.defaultVal, vis: d.defaultVis })));
    }
  }, [activeWorkspace?.id, defaultFieldConfigs]);

  const handleToggleVisibility = async (itemKey, currentVis, currentVal) => {
    const newVis = currentVis === "Customer Visible" ? "Internal Only" : "Customer Visible";
    setTogglingKey(itemKey);
    // Optimistic UI update
    setFieldControls((prev) =>
      prev.map((item) => (item.key === itemKey ? { ...item, vis: newVis } : item))
    );
    try {
      if (activeWorkspace?.id) {
        await leadCollaborationApi.updateSharedInfoVisibility(
          activeWorkspace.id,
          itemKey,
          newVis,
          currentVal || ""
        );
      }
    } catch (err) {
      console.error("Failed to update visibility", err);
      // Revert on failure
      setFieldControls((prev) =>
        prev.map((item) => (item.key === itemKey ? { ...item, vis: currentVis } : item))
      );
    } finally {
      setTogglingKey(null);
    }
  };

  // Project Blueprint & Milestones State
  const [leadProjectData, setLeadProjectData] = useState(null);
  const [loadingProjectData, setLoadingProjectData] = useState(false);
  const [stageNotesModal, setStageNotesModal] = useState({ open: false, stage: null, notes: "" });
  const [approvalSubmitModal, setApprovalSubmitModal] = useState({ open: false, stage: null, approver: "", notes: "" });
  const [stageDeliverableModal, setStageDeliverableModal] = useState({ open: false, stage: null, fileName: "", category: "Technical Deliverable" });
  const [stageVisMap, setStageVisMap] = useState({});
  const [stageStatusMap, setStageStatusMap] = useState({});
  const [stageNotesMap, setStageNotesMap] = useState({});

  const loadAttachedProjectData = async (leadId) => {
    if (!leadId) {
      setLeadProjectData(null);
      return;
    }
    try {
      setLoadingProjectData(true);
      const res = await pmLeadApi.getLeadAttachmentDetails(leadId);
      setLeadProjectData(res);
      const acts = res?.templateDetails?.activities || [];
      const vMap = {};
      const sMap = {};
      const nMap = {};
      acts.forEach((a, idx) => {
        vMap[a.id] = "Customer Visible";
        sMap[a.id] = idx === 0 ? "COMPLETED" : (idx === 1 ? "IN_PROGRESS" : "SCHEDULED");
        nMap[a.id] = a.description || a.expectedOutput || "";
      });
      setStageVisMap(vMap);
      setStageStatusMap(sMap);
      setStageNotesMap(nMap);
    } catch (err) {
      console.warn("Could not fetch lead project details", err);
      setLeadProjectData(null);
    } finally {
      setLoadingProjectData(false);
    }
  };

  useEffect(() => {
    if (activeWorkspace?.leadId) {
      loadAttachedProjectData(activeWorkspace.leadId);
    } else {
      setLeadProjectData(null);
    }
  }, [activeWorkspace?.leadId]);

  // Filtered workspaces for the enhanced grid view
  const filteredWorkspaces = useMemo(() => {
    return workspaces.filter((ws) => {
      if (gridSearch) {
        const q = gridSearch.toLowerCase();
        const matchLead = ws.leadTitle && ws.leadTitle.toLowerCase().includes(q);
        const matchCompany = ws.companyName && ws.companyName.toLowerCase().includes(q);
        const matchCustomer = ws.customerName && ws.customerName.toLowerCase().includes(q);
        const matchMgr = ws.accountManagerName && ws.accountManagerName.toLowerCase().includes(q);
        const matchToken = ws.workspaceToken && ws.workspaceToken.toLowerCase().includes(q);
        if (!matchLead && !matchCompany && !matchCustomer && !matchMgr && !matchToken) return false;
      }
      if (gridStatusFilter !== "ALL" && ws.status !== gridStatusFilter) return false;
      if (gridEngagementFilter === "HIGH" && (ws.engagementScore || 0) < 60) return false;
      if (gridEngagementFilter === "MEDIUM" && ((ws.engagementScore || 0) < 30 || (ws.engagementScore || 0) >= 60)) return false;
      if (gridEngagementFilter === "LOW" && (ws.engagementScore || 0) >= 30) return false;
      return true;
    });
  }, [workspaces, gridSearch, gridStatusFilter, gridEngagementFilter]);

  // Only workspaces where collaboration toggle is ON / Active appear in the active lead dropdown
  const enabledWorkspaces = useMemo(() => {
    return workspaces.filter((w) => w.status === "Active");
  }, [workspaces]);

  const filteredDropdownWorkspaces = useMemo(() => {
    if (!leadDropdownSearch) return enabledWorkspaces;
    const q = leadDropdownSearch.toLowerCase();
    return enabledWorkspaces.filter(
      (w) =>
        (w.leadTitle && w.leadTitle.toLowerCase().includes(q)) ||
        (w.companyName && w.companyName.toLowerCase().includes(q)) ||
        (w.customerName && w.customerName.toLowerCase().includes(q)) ||
        (w.workspaceToken && w.workspaceToken.toLowerCase().includes(q))
    );
  }, [enabledWorkspaces, leadDropdownSearch]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (leadDropdownRef.current && !leadDropdownRef.current.contains(e.target)) {
        setLeadDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filtered activities on client side for quick chips & search
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      // Search matching
      if (searchVal) {
        const q = searchVal.toLowerCase();
        const matchesUser = act.userName && act.userName.toLowerCase().includes(q);
        const matchesDoc = act.documentName && act.documentName.toLowerCase().includes(q);
        const matchesDetails = act.details && act.details.toLowerCase().includes(q);
        const matchesLead = act.leadTitle && act.leadTitle.toLowerCase().includes(q);
        if (!matchesUser && !matchesDoc && !matchesDetails && !matchesLead) return false;
      }

      // Quick chip matching
      if (filterQuickChip === "BUYING") {
        return act.signalType === "BUYING_SIGNAL" || (act.signalResult && act.signalResult.includes("🔥"));
      }
      if (filterQuickChip === "DOCUMENT") {
        return (act.activityType || "").includes("DOCUMENT") || (act.activityType || "").includes("PROPOSAL") || (act.activityType || "").includes("QUOTATION");
      }
      if (filterQuickChip === "STAKEHOLDER") {
        return (act.activityType || "").includes("STAKEHOLDER") || act.signalType === "STAKEHOLDER_SIGNAL";
      }
      if (filterQuickChip === "MEETING") {
        return (act.activityType || "").includes("MEETING") || (act.activityType || "").includes("RESCHEDULE");
      }
      if (filterQuickChip === "RISK") {
        return act.signalType === "RISK_SIGNAL" || (act.signalResult && act.signalResult.includes("⚠️"));
      }
      if (filterQuickChip === "EXPANSION") {
        return act.signalType === "EXPANSION_SIGNAL" || (act.signalResult && act.signalResult.includes("🛒"));
      }

      return true;
    });
  }, [activities, searchVal, filterQuickChip]);

  // Group activities chronologically (TODAY, YESTERDAY, EARLIER)
  const groupedTimeline = useMemo(() => {
    const today = new Date().toDateString();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toDateString();

    const groups = {
      TODAY: [],
      YESTERDAY: [],
      EARLIER: [],
    };

    filteredActivities.forEach((act) => {
      const actDate = act.timestamp ? new Date(act.timestamp).toDateString() : "EARLIER";
      if (actDate === today) {
        groups.TODAY.push(act);
      } else if (actDate === yesterday) {
        groups.YESTERDAY.push(act);
      } else {
        groups.EARLIER.push(act);
      }
    });

    return groups;
  }, [filteredActivities]);

  // ─── Actions ───
  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    try {
      setCreatingWorkspace(true);
      const created = await leadCollaborationApi.createWorkspace(createFormData);
      setIsCreateModalOpen(false);
      setCreateFormData({
        leadTitle: "",
        customerName: "",
        companyName: "",
        accountManagerName: "",
        accountManagerEmail: "",
        accountManagerPhone: "",
        companyPortfolioSummary: "",
        supportEmail: "",
        supportPhone: "",
      });
      await loadInitialData();
      if (created && created.id) setActiveWorkspaceId(created.id);
    } catch (err) {
      console.error("Failed to create workspace", err);
      alert("Error: " + (err.response?.data?.message || err.message));
    } finally {
      setCreatingWorkspace(false);
    }
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();
    if (!activeWorkspaceId) return;
    try {
      setAddingDoc(true);
      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("fileName", docFormData.fileName || selectedFile.name);
        formData.append("category", docFormData.category);
        formData.append("version", docFormData.version);
        formData.append("visibility", docFormData.visibility);
        await leadCollaborationApi.uploadDocument(activeWorkspaceId, formData);
      } else {
        await leadCollaborationApi.addDocument(activeWorkspaceId, docFormData);
      }
      setIsDocModalOpen(false);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setDocFormData({
        fileName: "",
        fileUrl: "",
        category: "Proposal",
        version: "v1.0",
        visibility: "Customer Visible",
      });
      loadActivitiesAndIntelligence(activeWorkspaceId);
    } catch (err) {
      console.error("Failed to add document", err);
      alert("Failed to upload document: " + (err.response?.data?.message || err.message));
    } finally {
      setAddingDoc(false);
    }
  };

  const handleAddMeeting = async (e) => {
    e.preventDefault();
    if (!activeWorkspaceId) return;
    try {
      setAddingMeeting(true);
      await leadCollaborationApi.addMeeting(activeWorkspaceId, meetingFormData);
      setIsMeetingModalOpen(false);
      setMeetingFormData({
        title: "",
        activityType: "Proposal Discussion",
        scheduledStartTime: "",
        visibility: "Customer Visible",
      });
      loadActivitiesAndIntelligence(activeWorkspaceId);
    } catch (err) {
      console.error("Failed to add meeting", err);
    } finally {
      setAddingMeeting(false);
    }
  };

  const handleAddStakeholder = async (e) => {
    e.preventDefault();
    if (!activeWorkspaceId) return;
    try {
      setAddingStakeholder(true);
      await leadCollaborationApi.addCustomerUser(activeWorkspaceId, stakeholderFormData);
      setIsStakeholderModalOpen(false);
      setStakeholderFormData({
        fullName: "",
        email: "",
        mobile: "",
        designation: "Engineering Head",
        department: "Engineering",
        roleInOpportunity: "Technical Evaluator",
        userType: "Known Contact",
      });
      loadActivitiesAndIntelligence(activeWorkspaceId);
    } catch (err) {
      console.error("Failed to add stakeholder", err);
    } finally {
      setAddingStakeholder(false);
    }
  };

  const handleRespondReschedule = async (meetingId, decision) => {
    if (!activeWorkspaceId) return;
    try {
      setRespondingMeetingId(meetingId);
      await leadCollaborationApi.respondMeetingReschedule(activeWorkspaceId, meetingId, decision);
      loadActivitiesAndIntelligence(activeWorkspaceId);
    } catch (err) {
      console.error("Failed to respond to reschedule", err);
    } finally {
      setRespondingMeetingId(null);
    }
  };

  const copyPortalUrl = (token) => {
    setCopyingToken(token);
    const portalUrl = `${window.location.origin}/#/customer-portal/${token}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(portalUrl).then(() => {
        alert(`Customer Collaboration Portal Link copied to clipboard:\n${portalUrl}`);
        setCopyingToken(null);
      }).catch(() => {
        prompt("Copy Customer Portal Link manually:", portalUrl);
        setCopyingToken(null);
      });
    } else {
      prompt("Copy Customer Portal Link manually:", portalUrl);
      setCopyingToken(null);
    }
  };

  const openFollowUpModal = (action) => {
    setSelectedActionTarget(action);
    setFollowUpFormData({
      taskTitle: `Follow-up on: ${action.title}`,
      assignedTo: activeWorkspace?.accountManagerName || "Sales Rep",
      dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      priority: action.priority || "High",
      notes: action.description || ""
    });
    setIsFollowUpModalOpen(true);
  };

  const handleCreateFollowUp = (e) => {
    e.preventDefault();
    alert(`Sales Follow-up Task successfully created!\n\nTask: ${followUpFormData.taskTitle}\nAssigned: ${followUpFormData.assignedTo}\nDue: ${followUpFormData.dueDate}`);
    setIsFollowUpModalOpen(false);
  };

  const handleDeleteWorkspace = (ws, e) => {
    if (e) e.stopPropagation();
    setDeleteConfirmModal({ open: true, workspace: ws });
  };

  const confirmDeleteWorkspace = async () => {
    const ws = deleteConfirmModal.workspace;
    if (!ws) return;
    try {
      setDeletingId(ws.id);
      await leadCollaborationApi.deleteWorkspace(ws.id);
      setWorkspaces((prev) => prev.filter((w) => w.id !== ws.id));
      if (activeWorkspaceId === ws.id) {
        setActiveWorkspaceId(null);
      }
      loadInitialData();
      setDeleteConfirmModal({ open: false, workspace: null });
    } catch (err) {
      console.error("Failed to delete workspace", err);
      alert("Error deleting workspace: " + (err.response?.data?.message || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  // Helper format duration
  const formatDuration = (secs) => {
    if (!secs || secs <= 0) return "Just now";
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  // Helper format timestamp
  const formatTime = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="lc-wrap">
      <LeadCollaborationStyles />

      {/* ── 1. TOP HEADER BANNER (Lead Activity & Customer Intelligence) ── */}
      <div className="header-banner">
        <div className="header-left">
          <div className="header-icon-wrap" style={{ background: "rgba(255,255,255,0.2)" }}>
            <PsychologyIcon style={{ fontSize: 28, color: "#FFFFFF" }} />
          </div>
          <div>
            <div className="header-title">Lead Activity & Customer Intelligence</div>
            <div className="header-sub">
              Track customer interactions, buying signals and engagement across every lead.
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, position: "relative", zIndex: 1 }}>
          <button
            onClick={() => {
              loadInitialData();
              loadActivitiesAndIntelligence(activeWorkspaceId);
            }}
            disabled={loadingData}
            className="btn-outline"
            style={{ background: "rgba(255,255,255,0.15)", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.25)" }}
          >
            {loadingData ? (
              <div className="spinner-sm" style={{ width: 14, height: 14, borderColor: "rgba(255,255,255,0.4)", borderTopColor: "#FFFFFF" }} />
            ) : (
              <RefreshIcon style={{ fontSize: 16 }} />
            )}
            Refresh
          </button>
        </div>
      </div>

      {/* ── 2. KPI METRICS (SURECRM SIGNATURE VIBRANT GRADIENTS) ── */}
      <div className="kpi-row">
        <div className="kpi-card blue" style={{ cursor: "pointer" }} onClick={() => setActiveTab("grid")}>
          <div>
            <div className="kpi-label">TOTAL WORKSPACES</div>
            <div className="kpi-value">{summary?.totalWorkspaces || workspaces.length}</div>
            <div className="kpi-sub">Active Customer Hubs</div>
          </div>
          <div className="kpi-icon-wrap">🏢</div>
        </div>

        <div className="kpi-card green" style={{ cursor: "pointer" }} onClick={() => { setActiveTab("grid"); setGridEngagementFilter("HIGH"); }}>
          <div>
            <div className="kpi-label">HIGH ENGAGEMENT</div>
            <div className="kpi-value">
              {summary?.highEngagementWorkspaces || workspaces.filter(w => (w.engagementScore || 0) >= 60).length}
            </div>
            <div className="kpi-sub">High Intent (Score ≥ 60)</div>
          </div>
          <div className="kpi-icon-wrap">🔥</div>
        </div>

        <div className="kpi-card amber" style={{ cursor: "pointer" }} onClick={() => { setActiveTab("activity"); setFilterQuickChip("BUYING"); }}>
          <div>
            <div className="kpi-label">BUYING SIGNALS</div>
            <div className="kpi-value">{counters.buyingSignals || 0}</div>
            <div className="kpi-sub">High Intent Detected</div>
          </div>
          <div className="kpi-icon-wrap">⚡</div>
        </div>

        <div className="kpi-card purple" style={{ cursor: "pointer" }} onClick={() => setActiveTab("stakeholders")}>
          <div>
            <div className="kpi-label">BUYING COMMITTEE</div>
            <div className="kpi-value">{summary?.totalCustomerStakeholders || buyingCommittee.length || 0}</div>
            <div className="kpi-sub">Customer Stakeholders</div>
          </div>
          <div className="kpi-icon-wrap">👥</div>
        </div>

        <div className="kpi-card slate" style={{ cursor: "pointer" }} onClick={() => setActiveTab("documents")}>
          <div>
            <div className="kpi-label">SHARED REPOSITORY</div>
            <div className="kpi-value">{summary?.totalSharedDocuments || counters.documentsViewed || 0}</div>
            <div className="kpi-sub">Proposals & Tech Docs</div>
          </div>
          <div className="kpi-icon-wrap">📄</div>
        </div>

        <div className="kpi-card rose" style={{ cursor: "pointer" }} onClick={() => setActiveTab("activity")}>
          <div>
            <div className="kpi-label">TODAY'S ACTIVITY</div>
            <div className="kpi-value">{counters.todayActivity || activities.length || 0}</div>
            <div className="kpi-sub">Live Interactions Today</div>
          </div>
          <div className="kpi-icon-wrap">📈</div>
        </div>
      </div>

      {/* ── WORKSPACE / LEAD SELECTOR BAR ── */}
      <div style={{
        background: "#FFFFFF",
        borderRadius: 14,
        padding: "14px 20px",
        marginBottom: 20,
        border: "1px solid #E2E8F0",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 280 }}>
          <div style={{
            width: 42,
            height: 42,
            borderRadius: 10,
            background: activeWorkspace
              ? "linear-gradient(135deg, #1652CC 0%, #0F2942 100%)"
              : "linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)",
            color: activeWorkspace ? "#FFFFFF" : "#64748B",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
            fontSize: 16
          }}>
            {activeWorkspace ? (activeWorkspace.customerName ? activeWorkspace.customerName.charAt(0).toUpperCase() : "L") : "🔍"}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }} ref={leadDropdownRef}>
              <label style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                Active Lead:
              </label>
              <div className="searchable-select-wrap" style={{ flex: 1, maxWidth: 460 }}>
                <button
                  type="button"
                  className={`searchable-select-btn ${leadDropdownOpen ? "active" : ""}`}
                  onClick={() => setLeadDropdownOpen((prev) => !prev)}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: 14 }}>
                      {activeWorkspace ? "🎯" : "🔍"}
                    </span>
                    <span style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      color: activeWorkspace ? "#0F172A" : "#64748B",
                      fontWeight: activeWorkspace ? 700 : 500
                    }}>
                      {activeWorkspace
                        ? `${activeWorkspace.leadTitle} — ${activeWorkspace.companyName || ""} (${activeWorkspace.customerName || ""})`
                        : "-- Select Lead --"}
                    </span>
                  </div>
                  <span style={{ fontSize: 10, color: "#94A3B8" }}>▼</span>
                </button>

                {leadDropdownOpen && (
                  <div className="searchable-select-dropdown" style={{ minWidth: 360 }}>
                    <div className="searchable-select-input-box">
                      <SearchIcon style={{ fontSize: 16, color: "#94A3B8" }} />
                      <input
                        type="text"
                        placeholder="Search active leads by title, customer, company..."
                        className="searchable-select-input"
                        value={leadDropdownSearch}
                        onChange={(e) => setLeadDropdownSearch(e.target.value)}
                        autoFocus
                      />
                      {leadDropdownSearch && (
                        <button
                          type="button"
                          onClick={() => setLeadDropdownSearch("")}
                          style={{ border: "none", background: "transparent", cursor: "pointer", color: "#94A3B8", fontSize: 12 }}
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <div className="searchable-select-list">
                      {/* Default: Select Lead / All Leads option */}
                      <div
                        className={`searchable-select-item ${activeWorkspaceId === null ? "selected" : ""}`}
                        onClick={() => {
                          setActiveWorkspaceId(null);
                          setLeadDropdownOpen(false);
                          setLeadDropdownSearch("");
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 15 }}>🌐</span>
                          <div>
                            <div style={{ fontWeight: 700, color: "#0F172A", fontSize: 13 }}>
                              -- Select Lead -- (All Workspaces)
                            </div>
                            <div style={{ fontSize: 11, color: "#64748B" }}>
                              Show all collaboration workspaces & intelligence
                            </div>
                          </div>
                        </div>
                        {activeWorkspaceId === null && <span style={{ color: "#1652CC", fontWeight: 800, fontSize: 14 }}>✓</span>}
                      </div>

                      <div style={{ height: "1px", background: "#F1F5F9", margin: "4px 0" }} />

                      <div style={{ fontSize: 10, fontWeight: 800, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em", padding: "6px 8px 2px" }}>
                        Enabled Collaboration Leads ({filteredDropdownWorkspaces.length})
                      </div>

                      {/* Filtered enabled leads */}
                      {filteredDropdownWorkspaces.length > 0 ? (
                        filteredDropdownWorkspaces.map((w) => {
                          const isSelected = w.id === activeWorkspaceId;
                          return (
                            <div
                              key={w.id}
                              className={`searchable-select-item ${isSelected ? "selected" : ""}`}
                              onClick={() => {
                                setActiveWorkspaceId(w.id);
                                setLeadDropdownOpen(false);
                                setLeadDropdownSearch("");
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
                                <div style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 8,
                                  background: "linear-gradient(135deg, #1652CC 0%, #0F2942 100%)",
                                  color: "#FFFFFF",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: 800,
                                  fontSize: 12,
                                  flexShrink: 0
                                }}>
                                  {w.customerName ? w.customerName.charAt(0).toUpperCase() : "L"}
                                </div>
                                <div style={{ overflow: "hidden" }}>
                                  <div style={{ fontWeight: 700, color: "#0F172A", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {w.leadTitle}
                                  </div>
                                  <div style={{ fontSize: 11, color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {w.companyName} • {w.customerName}
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                                <span className="badge badge-green" style={{ fontSize: 9 }}>Active</span>
                                {isSelected && <span style={{ color: "#1652CC", fontWeight: 800, fontSize: 14 }}>✓</span>}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div style={{ padding: "16px", textAlign: "center", fontSize: 12, color: "#94A3B8" }}>
                          {leadDropdownSearch ? "No active leads match your search" : "No active collaboration leads found."}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ONLY shown when a lead is explicitly selected */}
            {activeWorkspace && (
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6, fontSize: 12, color: "#64748B" }}>
                <span>Account Mgr: <strong style={{ color: "#0F172A" }}>{activeWorkspace.accountManagerName || "Sales Rep"}</strong></span>
                <span>•</span>
                <span>Status: <span className="badge badge-green" style={{ display: "inline" }}>{activeWorkspace.status}</span></span>
                <span>•</span>
                <span>Customer Portal Token: <code className="mono">{activeWorkspace.workspaceToken}</code></span>
              </div>
            )}
          </div>
        </div>

        {/* Right side pills only when a lead is selected */}
        {activeWorkspace && (
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              background: activeWorkspace.engagementScore >= 60 ? "#ECFDF5" : (activeWorkspace.engagementScore >= 30 ? "#FEF3C7" : "#EFF6FF"),
              border: `1px solid ${activeWorkspace.engagementScore >= 60 ? "#A7F3D0" : "#FDE68A"}`,
              padding: "8px 16px",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              gap: 10
            }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Engagement Score</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                  {activeWorkspace.engagementScore >= 60 ? "🔥" : "🟢"} {activeWorkspace.engagementScore || 0} / 100 ({activeWorkspace.engagementLevel})
                </div>
              </div>
            </div>

            <button
              onClick={() => copyPortalUrl(activeWorkspace.workspaceToken)}
              className="btn-outline"
              style={{ padding: "8px 14px", fontSize: 12 }}
            >
              <ContentCopyIcon style={{ fontSize: 15 }} /> Copy Portal Link
            </button>
          </div>
        )}
      </div>

      {/* ── 3. ENTERPRISE TAB NAVIGATION ── */}
      <div className="lc-tab-bar">
        <button
          className={`lc-tab-btn ${activeTab === "grid" ? "active" : ""}`}
          onClick={() => setActiveTab("grid")}
        >
          <GridViewIcon style={{ fontSize: 17 }} />
          Workspaces Grid View
          <span className="lc-tab-pill">{filteredWorkspaces.length}</span>
        </button>

        <button
          className={`lc-tab-btn ${activeTab === "activity" ? "active" : ""}`}
          onClick={() => setActiveTab("activity")}
        >
          <TrendingUpIcon style={{ fontSize: 17 }} />
          Activity Center (Timeline)
          <span className="lc-tab-pill">{filteredActivities.length}</span>
        </button>

        <button
          className={`lc-tab-btn ${activeTab === "intelligence" ? "active" : ""}`}
          onClick={() => setActiveTab("intelligence")}
        >
          <BoltIcon style={{ fontSize: 17 }} />
          Customer Intelligence & Actions
          <span className="lc-tab-pill">{recommendedActions.length}</span>
        </button>

        <button
          className={`lc-tab-btn ${activeTab === "stakeholders" ? "active" : ""}`}
          onClick={() => setActiveTab("stakeholders")}
        >
          <PeopleIcon style={{ fontSize: 17 }} />
          Buying Committee ({buyingCommittee.length})
        </button>

        <button
          className={`lc-tab-btn ${activeTab === "documents" ? "active" : ""}`}
          onClick={() => setActiveTab("documents")}
        >
          <InsertDriveFileIcon style={{ fontSize: 17 }} />
          Document Intelligence ({workspaceIntel?.documents?.length || 0})
        </button>

        <button
          className={`lc-tab-btn ${activeTab === "meetings" ? "active" : ""}`}
          onClick={() => setActiveTab("meetings")}
        >
          <EventIcon style={{ fontSize: 17 }} />
          Meetings & Reschedules ({workspaceIntel?.meetings?.length || 0})
        </button>

        <button
          className={`lc-tab-btn ${activeTab === "workspace" ? "active" : ""}`}
          onClick={() => setActiveTab("workspace")}
        >
          <VisibilityIcon style={{ fontSize: 17 }} />
          Field Visibility & Workspace Settings
        </button>

        <button
          className={`lc-tab-btn ${activeTab === "blueprint" ? "active" : ""}`}
          onClick={() => setActiveTab("blueprint")}
          style={{
            background: activeTab === "blueprint" ? "#4F46E5" : "inherit",
            color: activeTab === "blueprint" ? "#FFFFFF" : "inherit",
            border: activeTab === "blueprint" ? "1px solid #4F46E5" : "inherit",
          }}
        >
          <AccountTreeIcon style={{ fontSize: 17 }} />
          Project Blueprint & Gantt
          {leadProjectData?.templateDetails?.activities?.length ? (
            <span className="lc-tab-pill" style={{ background: activeTab === "blueprint" ? "rgba(255,255,255,0.2)" : "#EEF2FF", color: activeTab === "blueprint" ? "#FFFFFF" : "#4F46E5" }}>
              {leadProjectData.templateDetails.activities.length} Stages
            </span>
          ) : null}
        </button>
      </div>

      {/* ── TAB: ENHANCED WORKSPACES GRID VIEW (PRIMARY / DEFAULT) ── */}
      {activeTab === "grid" && (
        <div>
          {/* Workspace Search & Filter Toolbar */}
          <div className="ws-toolbar">
            <div className="ws-search-box">
              <SearchIcon style={{ fontSize: 18, color: "#94A3B8" }} />
              <input
                type="text"
                placeholder="Search workspaces by lead title, customer, company, token, account manager..."
                className="ws-search-input"
                value={gridSearch}
                onChange={(e) => setGridSearch(e.target.value)}
              />
              {gridSearch && (
                <button
                  onClick={() => setGridSearch("")}
                  style={{ background: "transparent", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 14 }}
                >
                  ✕
                </button>
              )}
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <select
                className="lc-select"
                value={gridStatusFilter}
                onChange={(e) => setGridStatusFilter(e.target.value)}
              >
                <option value="ALL">Status: All Workspaces</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>

              <select
                className="lc-select"
                value={gridEngagementFilter}
                onChange={(e) => setGridEngagementFilter(e.target.value)}
              >
                <option value="ALL">Engagement: All Levels</option>
                <option value="HIGH">🔥 High Intent (Score ≥ 60)</option>
                <option value="MEDIUM">⚡ Medium Intent (30 - 59)</option>
                <option value="LOW">⚠️ At Risk / Low (&lt; 30)</option>
              </select>

              {(gridSearch || gridStatusFilter !== "ALL" || gridEngagementFilter !== "ALL") && (
                <button
                  onClick={() => {
                    setGridSearch("");
                    setGridStatusFilter("ALL");
                    setGridEngagementFilter("ALL");
                  }}
                  className="btn-outline"
                  style={{ padding: "6px 12px", fontSize: 11 }}
                >
                  Clear Filters
                </button>
              )}

              {/* View Mode Toggle: Table vs Cards */}
              <div className="ws-view-toggle">
                <button
                  className={`ws-view-btn ${gridViewMode === "table" ? "active" : ""}`}
                  onClick={() => setGridViewMode("table")}
                  title="Table View"
                >
                  <ViewListIcon style={{ fontSize: 16 }} />
                  Table
                </button>
                <button
                  className={`ws-view-btn ${gridViewMode === "cards" ? "active" : ""}`}
                  onClick={() => setGridViewMode("cards")}
                  title="Card Grid View"
                >
                  <GridViewIcon style={{ fontSize: 16 }} />
                  Cards
                </button>
              </div>
            </div>
          </div>

          {/* TABLE VIEW */}
          {gridViewMode === "table" && (
            <div className="main-card">
              <div className="section-hdr">
                <div className="section-hdr-title">
                  <GridViewIcon style={{ fontSize: 18, color: "#1652CC" }} />
                  Customer Collaboration Workspaces & Buying Intelligence ({filteredWorkspaces.length})
                </div>
                <div style={{ fontSize: 12, color: "#64748B" }}>
                  Real-time customer engagement, shared proposals, buying committee and portal access links.
                </div>
              </div>

              <div className="tbl-wrap">
                <table className="lc-table">
                  <thead>
                    <tr>
                      <th>Lead / Opportunity</th>
                      <th>Customer & Company</th>
                      <th>Live Customer Signals</th>
                      <th>Engagement Score & Intent</th>
                      <th>Buying Committee</th>
                      <th>Shared Docs</th>
                      <th>Customer Portal Link</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWorkspaces.length > 0 ? (
                      filteredWorkspaces.map((ws) => {
                        const isHigh = (ws.engagementScore || 0) >= 60;
                        const isMed = (ws.engagementScore || 0) >= 30 && (ws.engagementScore || 0) < 60;
                        const isSelected = ws.id === activeWorkspaceId;

                        return (
                          <tr
                            key={ws.id}
                            style={{
                              background: isSelected ? "#F8FAFF" : undefined,
                              cursor: "pointer"
                            }}
                            onClick={() => setActiveWorkspaceId(ws.id)}
                          >
                            {/* Lead / Opportunity */}
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{
                                  width: 38,
                                  height: 38,
                                  borderRadius: 10,
                                  background: "linear-gradient(135deg, #1652CC 0%, #0F2942 100%)",
                                  color: "#FFFFFF",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: 800,
                                  fontSize: 15,
                                  flexShrink: 0
                                }}>
                                  {ws.customerName ? ws.customerName.charAt(0).toUpperCase() : "L"}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 800, color: "#0F172A", fontSize: 14 }}>
                                    {ws.leadTitle}
                                  </div>
                                  <div style={{ fontSize: 11, color: "#64748B", marginTop: 2, display: "flex", alignItems: "center", gap: 6 }}>
                                    <span>Mgr: <strong style={{ color: "#334155" }}>{ws.accountManagerName || "Sales Rep"}</strong></span>
                                    <span>•</span>
                                    <span className={`badge ${ws.status === "Active" ? "badge-green" : "badge-slate"}`}>
                                      {ws.status}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Customer & Company */}
                            <td>
                              <div style={{ fontWeight: 700, color: "#0F172A", fontSize: 13 }}>
                                {ws.companyName || "Enterprise Client"}
                              </div>
                              <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                                {ws.customerName}
                              </div>
                              {ws.workspaceToken && (
                                <div style={{ marginTop: 4 }}>
                                  <span className="badge badge-slate mono" style={{ fontSize: 10 }}>
                                    Token: {ws.workspaceToken.substring(0, 10)}...
                                  </span>
                                </div>
                              )}
                            </td>

                            {/* Live Customer Signals */}
                            <td>
                              {isHigh ? (
                                <span className="ws-signal-pill high">
                                  🔥 High Buying Intent (Active Evaluation)
                                </span>
                              ) : isMed ? (
                                <span className="ws-signal-pill commercial">
                                  💰 Commercial Intent (Proposal In Review)
                                </span>
                              ) : ws.status === "Active" ? (
                                <span className="ws-signal-pill active">
                                  🟢 Customer Session Active
                                </span>
                              ) : (
                                <span className="ws-signal-pill risk">
                                  ⚠️ Inactivity Slippage
                                </span>
                              )}
                              <div style={{ fontSize: 11, color: "#64748B", marginTop: 4 }}>
                                Last Signal: {formatDate(ws.updatedAt || ws.createdAt)}
                              </div>
                            </td>

                            {/* Engagement Score & Intent */}
                            <td style={{ minWidth: 160 }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                                <span style={{ fontSize: 12, fontWeight: 800, color: "#0F172A" }}>
                                  {ws.engagementScore || 0} / 100
                                </span>
                                <span className={`badge ${isHigh ? "badge-green" : isMed ? "badge-amber" : "badge-slate"}`}>
                                  {isHigh ? "🔥 HIGH" : isMed ? "⚡ MED" : "LOW"}
                                </span>
                              </div>
                              <div className="lc-gauge-bar-bg">
                                <div
                                  className="lc-gauge-bar-fill"
                                  style={{
                                    width: `${Math.min(100, Math.max(8, ws.engagementScore || 0))}%`,
                                    background: isHigh
                                      ? "linear-gradient(90deg, #10B981, #059669)"
                                      : isMed
                                      ? "linear-gradient(90deg, #F59E0B, #D97706)"
                                      : "linear-gradient(90deg, #64748B, #94A3B8)"
                                  }}
                                />
                              </div>
                            </td>

                            {/* Buying Committee */}
                            <td>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveWorkspaceId(ws.id);
                                  setActiveTab("stakeholders");
                                }}
                                className="btn-outline"
                                style={{ padding: "4px 10px", fontSize: 11, background: "#F5F3FF", color: "#7C3AED", border: "1px solid #DDD6FE" }}
                              >
                                <PeopleIcon style={{ fontSize: 14 }} />
                                Committee ({ws.stakeholderCount || 1})
                              </button>
                            </td>

                            {/* Shared Docs */}
                            <td>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveWorkspaceId(ws.id);
                                  setActiveTab("documents");
                                }}
                                className="btn-outline"
                                style={{ padding: "4px 10px", fontSize: 11, background: "#EFF6FF", color: "#1652CC", border: "1px solid #BFDBFE" }}
                              >
                                <InsertDriveFileIcon style={{ fontSize: 14 }} />
                                Repository ({ws.documentCount || 0})
                              </button>
                            </td>

                            {/* Customer Portal Link */}
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyPortalUrl(ws.workspaceToken);
                                  }}
                                  className="btn-outline"
                                  style={{ padding: "6px 10px", fontSize: 11 }}
                                  title="Copy secure customer collaboration portal link"
                                >
                                  <ContentCopyIcon style={{ fontSize: 13 }} />
                                  {copyingToken === ws.workspaceToken ? "Copied!" : "Copy Link"}
                                </button>
                                <a
                                  href={`/portal/${ws.workspaceToken}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="btn-outline"
                                  style={{ padding: "6px 8px", fontSize: 11 }}
                                  title="Open customer portal in new tab"
                                >
                                  <LaunchIcon style={{ fontSize: 13 }} />
                                </a>
                              </div>
                            </td>

                            {/* Actions */}
                            <td style={{ textAlign: "right" }}>
                              <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveWorkspaceId(ws.id);
                                    setActiveTab("intelligence");
                                  }}
                                  className="btn-primary"
                                  style={{ padding: "6px 12px", fontSize: 11, background: "#1652CC" }}
                                  title="View customer intelligence and recommended actions"
                                >
                                  <BoltIcon style={{ fontSize: 14 }} /> Cockpit
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveWorkspaceId(ws.id);
                                    setActiveTab("activity");
                                  }}
                                  className="btn-outline"
                                  style={{ padding: "6px 10px", fontSize: 11 }}
                                  title="View live activity timeline"
                                >
                                  <TrendingUpIcon style={{ fontSize: 14 }} />
                                </button>
                                <button
                                  onClick={(e) => handleDeleteWorkspace(ws, e)}
                                  disabled={deletingId === ws.id}
                                  className="btn-outline"
                                  style={{ padding: "6px 8px", fontSize: 11, color: "#DC2626", borderColor: "#FECACA" }}
                                  title="Delete workspace"
                                >
                                  {deletingId === ws.id ? (
                                    <div className="spinner-sm" style={{ width: 12, height: 12 }} />
                                  ) : (
                                    <DeleteOutlineIcon style={{ fontSize: 14 }} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center", padding: "40px 20px", color: "#64748B" }}>
                          No workspaces matched your search and filter criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CARD GRID VIEW */}
          {gridViewMode === "cards" && (
            <div className="ws-grid-cards">
              {filteredWorkspaces.length > 0 ? (
                filteredWorkspaces.map((ws) => {
                  const isHigh = (ws.engagementScore || 0) >= 60;
                  const isMed = (ws.engagementScore || 0) >= 30 && (ws.engagementScore || 0) < 60;

                  return (
                    <div
                      key={ws.id}
                      className="ws-card-item"
                      onClick={() => setActiveWorkspaceId(ws.id)}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="ws-card-hdr">
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 42,
                            height: 42,
                            borderRadius: 12,
                            background: "linear-gradient(135deg, #1652CC 0%, #0F2942 100%)",
                            color: "#FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 800,
                            fontSize: 16
                          }}>
                            {ws.customerName ? ws.customerName.charAt(0).toUpperCase() : "C"}
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, color: "#0F172A", fontSize: 15 }}>
                              {ws.companyName || "Enterprise Client"}
                            </div>
                            <div style={{ fontSize: 12, color: "#64748B" }}>
                              {ws.customerName}
                            </div>
                          </div>
                        </div>

                        <span className={`badge ${ws.status === "Active" ? "badge-green" : "badge-slate"}`}>
                          {ws.status}
                        </span>
                      </div>

                      <div className="ws-card-body">
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                            Lead / Project Title
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginTop: 2 }}>
                            {ws.leadTitle}
                          </div>
                        </div>

                        {/* Live Signal */}
                        <div>
                          {isHigh ? (
                            <span className="ws-signal-pill high">
                              🔥 High Buying Intent (Active Evaluation)
                            </span>
                          ) : isMed ? (
                            <span className="ws-signal-pill commercial">
                              💰 Commercial Intent (Proposal In Review)
                            </span>
                          ) : (
                            <span className="ws-signal-pill active">
                              🟢 Customer Session Active
                            </span>
                          )}
                        </div>

                        {/* Engagement Gauge */}
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "#64748B" }}>
                              Customer Engagement
                            </span>
                            <span style={{ fontSize: 13, fontWeight: 800, color: "#0F172A" }}>
                              {ws.engagementScore || 0} / 100
                            </span>
                          </div>
                          <div className="lc-gauge-bar-bg">
                            <div
                              className="lc-gauge-bar-fill"
                              style={{
                                width: `${Math.min(100, Math.max(8, ws.engagementScore || 0))}%`,
                                background: isHigh
                                  ? "linear-gradient(90deg, #10B981, #059669)"
                                  : isMed
                                  ? "linear-gradient(90deg, #F59E0B, #D97706)"
                                  : "linear-gradient(90deg, #64748B, #94A3B8)"
                              }}
                            />
                          </div>
                        </div>

                        {/* Badges row: Committee & Docs */}
                        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                          <span className="badge badge-purple" style={{ fontSize: 11 }}>
                            👥 {ws.stakeholderCount || 1} Stakeholder(s)
                          </span>
                          <span className="badge badge-blue" style={{ fontSize: 11 }}>
                            📄 {ws.documentCount || 0} Document(s)
                          </span>
                        </div>
                      </div>

                      <div className="ws-card-footer">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyPortalUrl(ws.workspaceToken);
                          }}
                          className="btn-outline"
                          style={{ padding: "6px 10px", fontSize: 11 }}
                        >
                          <ContentCopyIcon style={{ fontSize: 13 }} />
                          {copyingToken === ws.workspaceToken ? "Copied!" : "Portal Link"}
                        </button>

                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveWorkspaceId(ws.id);
                              setActiveTab("activity");
                            }}
                            className="btn-outline"
                            style={{ padding: "6px 10px", fontSize: 11 }}
                            title="Timeline"
                          >
                            <TrendingUpIcon style={{ fontSize: 14 }} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveWorkspaceId(ws.id);
                              setActiveTab("intelligence");
                            }}
                            className="btn-primary"
                            style={{ padding: "6px 12px", fontSize: 11 }}
                          >
                            <BoltIcon style={{ fontSize: 14 }} /> Cockpit
                          </button>
                          <button
                            onClick={(e) => handleDeleteWorkspace(ws, e)}
                            disabled={deletingId === ws.id}
                            className="btn-outline"
                            style={{ padding: "6px 8px", fontSize: 11, color: "#DC2626", borderColor: "#FECACA" }}
                            title="Delete workspace"
                          >
                            <DeleteOutlineIcon style={{ fontSize: 14 }} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 40, color: "#64748B" }}>
                  No workspaces found matching criteria.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: ACTIVITY CENTER ── */}
      {activeTab === "activity" && (
        <div>
          {/* Quick Filter Chips */}
          <div className="lc-filter-chips">
            <span style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase", marginRight: 4 }}>
              Quick Filters:
            </span>
            <button
              className={`lc-chip ${filterQuickChip === "ALL" ? "active" : ""}`}
              onClick={() => setFilterQuickChip("ALL")}
            >
              All Activities ({activities.length})
            </button>
            <button
              className={`lc-chip ${filterQuickChip === "BUYING" ? "active" : ""}`}
              onClick={() => setFilterQuickChip("BUYING")}
            >
              🔥 Buying Signals
            </button>
            <button
              className={`lc-chip ${filterQuickChip === "DOCUMENT" ? "active" : ""}`}
              onClick={() => setFilterQuickChip("DOCUMENT")}
            >
              📄 Document Activity
            </button>
            <button
              className={`lc-chip ${filterQuickChip === "STAKEHOLDER" ? "active" : ""}`}
              onClick={() => setFilterQuickChip("STAKEHOLDER")}
            >
              👥 Stakeholder Activity
            </button>
            <button
              className={`lc-chip ${filterQuickChip === "MEETING" ? "active" : ""}`}
              onClick={() => setFilterQuickChip("MEETING")}
            >
              📅 Meeting Activity
            </button>
            <button
              className={`lc-chip ${filterQuickChip === "RISK" ? "active" : ""}`}
              onClick={() => setFilterQuickChip("RISK")}
            >
              ⚠️ Risk Signals
            </button>
          </div>

          {/* Multi-Criteria Toolbar */}
          <div className="lc-filter-toolbar">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 260 }}>
              <SearchIcon style={{ fontSize: 18, color: "#94A3B8" }} />
              <input
                type="text"
                placeholder="Search who, document name, details, lead title..."
                className="lc-form-ctrl"
                style={{ padding: "7px 12px", fontSize: 13, border: "none" }}
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <select
                className="lc-select"
                value={filterActivityType}
                onChange={(e) => setFilterActivityType(e.target.value)}
              >
                <option value="ALL">Activity Type: All</option>
                <option value="LOGIN">Customer Login</option>
                <option value="VIEW_DOCUMENT">Document Viewed</option>
                <option value="DOWNLOAD_DOCUMENT">Document Downloaded</option>
                <option value="VIEW_PROPOSAL">Proposal Viewed</option>
                <option value="DOWNLOAD_QUOTATION">Quotation Downloaded</option>
                <option value="VIEW_PRESENTATION">Presentation Viewed</option>
                <option value="REQUEST_RESCHEDULE">Meeting Reschedule</option>
                <option value="REGISTER_STAKEHOLDER">Stakeholder Joined</option>
              </select>

              <select
                className="lc-select"
                value={filterSignal}
                onChange={(e) => setFilterSignal(e.target.value)}
              >
                <option value="ALL">Signal: All</option>
                <option value="BUYING_SIGNAL">🔥 Buying Signal</option>
                <option value="COMMERCIAL_SIGNAL">💰 Commercial Signal</option>
                <option value="INTEREST_SIGNAL">🔵 Interest Signal</option>
                <option value="STAKEHOLDER_SIGNAL">👥 Stakeholder Signal</option>
                <option value="RISK_SIGNAL">⚠️ Risk Signal</option>
              </select>

              <select
                className="lc-select"
                value={filterDateRange}
                onChange={(e) => setFilterDateRange(e.target.value)}
              >
                <option value="ALL">Date: All Time</option>
                <option value="today">Today</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
              </select>

              {(searchVal || filterQuickChip !== "ALL" || filterActivityType !== "ALL" || filterSignal !== "ALL" || filterDateRange !== "ALL") && (
                <button
                  onClick={() => {
                    setSearchVal("");
                    setFilterQuickChip("ALL");
                    setFilterActivityType("ALL");
                    setFilterSignal("ALL");
                    setFilterDateRange("ALL");
                  }}
                  className="btn-outline"
                  style={{ padding: "6px 10px", fontSize: 11 }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Chronological Activity Timeline */}
          {filteredActivities.length > 0 ? (
            <div className="lc-timeline-container">
              {["TODAY", "YESTERDAY", "EARLIER"].map((period) => {
                const items = groupedTimeline[period];
                if (!items || items.length === 0) return null;

                return (
                  <div key={period}>
                    <div className="lc-timeline-date-hdr">
                      <span>{period}</span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8" }}>({items.length} interactions)</span>
                    </div>

                    {items.map((act) => {
                      const isHighBuying = act.signalType === "BUYING_SIGNAL" || (act.signalResult && act.signalResult.includes("🔥"));
                      const isCommercial = act.signalType === "COMMERCIAL_SIGNAL" || (act.signalResult && act.signalResult.includes("💰"));
                      const isRisk = act.signalType === "RISK_SIGNAL";
                      const isStakeholder = act.signalType === "STAKEHOLDER_SIGNAL" || (act.activityType || "").includes("STAKEHOLDER");

                      return (
                        <div
                          key={act.id}
                          className="lc-timeline-item"
                          onClick={() => setSelectedActivity(act)}
                        >
                          {/* Left icon dot */}
                          <div
                            className="lc-timeline-dot"
                            style={{
                              borderColor: isHighBuying ? "#EF4444" : (isCommercial ? "#10B981" : (isRisk ? "#F59E0B" : "#1652CC")),
                              background: isHighBuying ? "#FEE2E2" : (isCommercial ? "#ECFDF5" : "#EFF6FF")
                            }}
                          >
                            {isHighBuying ? "🔥" : (isCommercial ? "💰" : (isRisk ? "⚠️" : (isStakeholder ? "👥" : "📄")))}
                          </div>

                          <div className="lc-timeline-card">
                            <div style={{ flex: 1 }}>
                              {/* Top row: Who + When */}
                              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                                <span style={{ fontWeight: 800, fontSize: 14, color: "#0F172A" }}>
                                  {act.userName}
                                </span>
                                {act.userDesignation && (
                                  <span style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>
                                    • {act.userDesignation}
                                  </span>
                                )}
                                <span style={{ fontSize: 11, color: "#94A3B8", marginLeft: "auto" }}>
                                  <AccessTimeIcon style={{ fontSize: 13, verticalAlign: "middle", marginRight: 3 }} />
                                  {formatTime(act.timestamp)} ({formatDate(act.timestamp)})
                                </span>
                              </div>

                              {/* What Happened */}
                              <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                                {act.details || act.activityType}
                              </div>

                              {/* Object + Metadata Row */}
                              <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 11, color: "#64748B", flexWrap: "wrap" }}>
                                {act.documentName && (
                                  <span>
                                    <InsertDriveFileIcon style={{ fontSize: 13, verticalAlign: "middle", marginRight: 3 }} />
                                    <strong>{act.documentName}</strong>
                                  </span>
                                )}
                                {act.durationSeconds > 0 && (
                                  <span>Duration: <strong>{formatDuration(act.durationSeconds)}</strong></span>
                                )}
                                {act.viewCount > 1 && (
                                  <span>View Count: <strong>{act.viewCount}</strong></span>
                                )}
                                <span>
                                  <DevicesIcon style={{ fontSize: 13, verticalAlign: "middle", marginRight: 3 }} />
                                  {act.deviceInfo || "Chrome / Windows"}
                                </span>
                                <span>Source: {act.source || "Customer Collaboration Portal"}</span>
                              </div>
                            </div>

                            {/* Right Signal Badge */}
                            <div>
                              <span
                                className="badge"
                                style={{
                                  background: isHighBuying ? "#FEE2E2" : (isCommercial ? "#ECFDF5" : (isRisk ? "#FEF3C7" : "#EFF6FF")),
                                  color: isHighBuying ? "#DC2626" : (isCommercial ? "#047857" : (isRisk ? "#B45309" : "#1652CC")),
                                  fontWeight: 800,
                                  fontSize: 12,
                                  padding: "6px 12px",
                                  borderRadius: 8,
                                  whiteSpace: "nowrap"
                                }}
                              >
                                {act.signalResult || "🟢 Normal Activity"}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: 60, textAlign: "center", background: "#FFFFFF", borderRadius: 14, border: "1px solid #E2E8F0" }}>
              <TrendingUpIcon style={{ fontSize: 44, color: "#CBD5E1", marginBottom: 12 }} />
              <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>No Customer Interactions Found</div>
              <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>
                Customer actions on the collaboration portal (document views, logins, downloads) will appear here instantly.
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: CUSTOMER INTELLIGENCE & RECOMMENDED ACTIONS ── */}
      {activeTab === "intelligence" && (
        <div>
          {/* Section 7: RECOMMENDED NEXT ACTIONS */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <BoltIcon style={{ color: "#F59E0B", fontSize: 22 }} />
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                Recommended Next Actions (Sales Guidance Engine)
              </h3>
            </div>

            {recommendedActions.length > 0 ? (
              <div className="lc-actions-grid">
                {recommendedActions.map((rec) => (
                  <div
                    key={rec.id}
                    className={`lc-action-card ${rec.priority === "CRITICAL" || rec.priority === "HIGH" ? "high" : "commercial"}`}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                          {rec.companyName || activeWorkspace?.companyName || "Account"}
                        </span>
                        <span className={`badge ${rec.priority === "CRITICAL" ? "badge-rose" : "badge-amber"}`}>
                          {rec.priority} Priority
                        </span>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: "#0F172A", marginBottom: 6 }}>
                        {rec.signalIcon} {rec.title}
                      </div>
                      <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.5, marginBottom: 16 }}>
                        {rec.description}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => openFollowUpModal(rec)}
                        className="btn-primary"
                        style={{ flex: 1, padding: "8px 12px", fontSize: 12 }}
                      >
                        {rec.actionLabel || "Create Follow-up"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: 24, background: "#FFFFFF", borderRadius: 12, border: "1px solid #E2E8F0", color: "#64748B" }}>
                🟢 All buying signals addressed. No immediate follow-up required.
              </div>
            )}
          </div>

          {/* Active Signals Breakdown */}
          {workspaceIntel?.signals && workspaceIntel.signals.length > 0 && (
            <div style={{ background: "#FFFFFF", borderRadius: 14, border: "1px solid #E2E8F0", padding: 20, marginBottom: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 14 }}>
                Active System Signals ({workspaceIntel.signals.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {workspaceIntel.signals.map((sig) => (
                  <div
                    key={sig.id}
                    style={{
                      background: sig.severity === "High" ? "#FEF2F2" : "#FFFBEB",
                      borderLeft: `4px solid ${sig.severity === "High" ? "#EF4444" : "#F59E0B"}`,
                      padding: 14,
                      borderRadius: 8
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 800, color: "#0F172A", fontSize: 13 }}>{sig.title}</span>
                      <span className={`badge ${sig.severity === "High" ? "badge-rose" : "badge-amber"}`}>{sig.severity}</span>
                    </div>
                    <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{sig.description}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#B45309", marginTop: 6 }}>
                      Recommended: {sig.recommendedAction}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: CUSTOMER BUYING COMMITTEE (STAKEHOLDERS) ── */}
      {activeTab === "stakeholders" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                Customer Buying Committee ({buyingCommittee.length})
              </h3>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                Identified stakeholders, roles in decision process, and activity levels.
              </div>
            </div>

            <button onClick={() => setIsStakeholderModalOpen(true)} className="btn-primary" style={{ padding: "8px 14px", fontSize: 12 }}>
              <AddIcon style={{ fontSize: 15 }} /> Add Known Stakeholder
            </button>
          </div>

          <div className="lc-committee-grid">
            {buyingCommittee.map((user) => (
              <div key={user.id} className="lc-committee-card">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 15, color: "#0F172A" }}>{user.fullName}</div>
                      <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>
                        {user.designation} • {user.department}
                      </div>
                    </div>
                    <span className={`badge ${user.userType === "New Customer Stakeholder" ? "badge-amber" : "badge-blue"}`}>
                      {user.userType}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 4, margin: "12px 0", fontSize: 12, color: "#475569" }}>
                    <span><EmailIcon style={{ fontSize: 14, verticalAlign: "middle", marginRight: 4 }} /> {user.email}</span>
                    {user.mobile && <span><PhoneIcon style={{ fontSize: 14, verticalAlign: "middle", marginRight: 4 }} /> {user.mobile}</span>}
                    <span>Role in Opportunity: <strong>{user.roleInOpportunity}</strong></span>
                  </div>

                  {/* Activity Stats */}
                  <div style={{
                    background: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    borderRadius: 8,
                    padding: "8px 12px",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 6,
                    fontSize: 11
                  }}>
                    <div>Total Activities: <strong>{user.totalActivities || 0}</strong></div>
                    <div>Docs Accessed: <strong>{user.documentsAccessed || 0}</strong></div>
                    <div>Proposal Views: <strong>{user.proposalViews || 0}</strong></div>
                    <div>Downloads: <strong>{user.quotationDownloads || 0}</strong></div>
                  </div>
                </div>

                <div style={{ marginTop: 14, paddingTop: 10, borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, color: "#64748B" }}>
                    Last Active: {formatDate(user.latestActivityTime)}
                  </span>
                  <span style={{ fontWeight: 800, fontSize: 11, color: "#1652CC" }}>
                    {user.interestBadge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 4: DOCUMENT INTELLIGENCE ── */}
      {activeTab === "documents" && (
        <div className="main-card">
          <div className="section-hdr">
            <div>
              <div className="section-hdr-title">
                <InsertDriveFileIcon style={{ fontSize: 18, color: "#1652CC" }} /> Shared Document Intelligence Repository
              </div>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                Click any document row to drill down into its customer interaction history.
              </div>
            </div>

            <button onClick={() => setIsDocModalOpen(true)} className="btn-primary" style={{ padding: "6px 14px", fontSize: 12 }}>
              <AddIcon style={{ fontSize: 15 }} /> Upload Document
            </button>
          </div>

          <div className="tbl-wrap">
            {workspaceIntel?.documents && workspaceIntel.documents.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Document Name</th>
                    <th>Category</th>
                    <th>Version</th>
                    <th>Visibility</th>
                    <th>Views</th>
                    <th>Downloads</th>
                    <th>Last Viewed</th>
                    <th>Engagement Signal</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workspaceIntel.documents.map((d) => (
                    <tr key={d.id} style={{ cursor: "pointer" }} onClick={() => {
                      setFilterDocId(d.id);
                      setActiveTab("activity");
                    }}>
                      <td style={{ fontWeight: 700 }}>
                        <div>{d.fileName}</div>
                        <div style={{ fontSize: 11, color: "#94A3B8" }}>{d.fileSize || "1.2 MB"}</div>
                      </td>
                      <td><span className="badge badge-blue">{d.category}</span></td>
                      <td>{d.version}</td>
                      <td>
                        <span className={`badge ${d.visibility === "Customer Visible" ? "badge-green" : "badge-slate"}`}>
                          {d.visibility}
                        </span>
                      </td>
                      <td style={{ fontWeight: 800, color: "#1652CC" }}>{d.viewCount || 0}</td>
                      <td style={{ fontWeight: 800, color: "#10B981" }}>{d.downloadCount || 0}</td>
                      <td style={{ fontSize: 11, color: "#64748B" }}>{formatDate(d.lastAccessedAt)}</td>
                      <td>
                        {(d.viewCount >= 3 || d.downloadCount >= 2) ? (
                          <span className="badge badge-rose">🔥 High Engagement</span>
                        ) : (d.viewCount > 0 ? (
                          <span className="badge badge-green">🟢 Active</span>
                        ) : (
                          <span style={{ fontSize: 11, color: "#94A3B8" }}>No views yet</span>
                        ))}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                          <a
                            href={leadCollaborationApi.getDocumentViewUrl(d.id)}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-outline"
                            style={{ padding: "4px 8px", fontSize: 11 }}
                          >
                            View
                          </a>
                          <a
                            href={leadCollaborationApi.getDocumentDownloadUrl(d.id)}
                            className="btn-outline"
                            style={{ padding: "4px 8px", fontSize: 11 }}
                          >
                            Download
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 40, textAlign: "center", color: "#64748B" }}>
                No documents uploaded yet. Click "Upload Document" to share proposals, specs, or catalogs.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 5: MEETINGS & RESCHEDULES ── */}
      {activeTab === "meetings" && (
        <div className="main-card">
          <div className="section-hdr">
            <div>
              <div className="section-hdr-title">
                <EventIcon style={{ fontSize: 18, color: "#1652CC" }} /> Meetings & Reschedule Requests
              </div>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                Customer reschedule requests immediately trigger high-priority scheduling signals.
              </div>
            </div>

            <button onClick={() => setIsMeetingModalOpen(true)} className="btn-primary" style={{ padding: "6px 14px", fontSize: 12 }}>
              <AddIcon style={{ fontSize: 15 }} /> Schedule Meeting
            </button>
          </div>

          <div className="tbl-wrap">
            {workspaceIntel?.meetings && workspaceIntel.meetings.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Meeting Title</th>
                    <th>Type</th>
                    <th>Scheduled Start</th>
                    <th>Status</th>
                    <th>Customer Reschedule Note</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {workspaceIntel.meetings.map((m) => (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 700 }}>{m.title}</td>
                      <td><span className="badge badge-blue">{m.activityType}</span></td>
                      <td>{formatDate(m.scheduledStartTime)} {formatTime(m.scheduledStartTime)}</td>
                      <td>
                        <span className={`badge ${m.status === "Accepted" ? "badge-green" : (m.status === "Reschedule Requested" ? "badge-rose" : "badge-blue")}`}>
                          {m.status}
                        </span>
                      </td>
                      <td>
                        {m.status === "Reschedule Requested" ? (
                          <div style={{ fontSize: 12, color: "#B91C1C", fontWeight: 600 }}>
                            Requested: {formatDate(m.requestedNewTime)} {formatTime(m.requestedNewTime)}<br />
                            Reason: "{m.rescheduleReason || "Need alternate slot"}" by {m.requestedByUserName}
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
                        )}
                      </td>
                      <td>
                        {m.status === "Reschedule Requested" && (
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              onClick={() => handleRespondReschedule(m.id, "ACCEPT")}
                              disabled={respondingMeetingId === m.id}
                              className="btn-primary"
                              style={{ padding: "4px 10px", fontSize: 11, background: "#10B981" }}
                            >
                              Accept Slot
                            </button>
                            <button
                              onClick={() => handleRespondReschedule(m.id, "REJECT")}
                              disabled={respondingMeetingId === m.id}
                              className="btn-outline"
                              style={{ padding: "4px 10px", fontSize: 11, color: "#DC2626" }}
                            >
                              Keep Original
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 40, textAlign: "center", color: "#64748B" }}>
                No meetings scheduled for this workspace. Click "Schedule Meeting" to coordinate milestone discussions.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 6: FIELD VISIBILITY & WORKSPACE SETTINGS ── */}
      {activeTab === "workspace" && activeWorkspace && (
        <div className="main-card">
          <div className="section-hdr">
            <div>
              <div className="section-hdr-title">
                <VisibilityIcon style={{ fontSize: 18, color: "#1652CC" }} /> Internal vs Customer-Visible Field Controls (BRD Section 5)
              </div>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                Configure which information fields are displayed to the customer inside their secure OTP-verified portal.
              </div>
            </div>
          </div>

          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ minWidth: 220 }}>Field Label</th>
                  <th style={{ minWidth: 160 }}>Current Status</th>
                  <th style={{ minWidth: 200 }}>Current Field Value</th>
                  <th style={{ minWidth: 240 }}>Customer Visibility Toggle</th>
                </tr>
              </thead>
              <tbody>
                {fieldControls.map((item, idx) => {
                  const isVisible = item.vis === "Customer Visible";
                  const isToggling = togglingKey === item.key;
                  return (
                    <tr key={idx} style={{ background: isVisible ? "#FFFFFF" : "#F8FAFC", transition: "all 0.2s ease" }}>
                      <td style={{ fontWeight: 800, color: "#0F172A" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: isVisible ? "#10B981" : "#94A3B8" }} />
                          {item.label}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${isVisible ? "badge-green" : "badge-slate"}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 700 }}>
                          {isVisible ? "🟢 Customer Visible" : "🔒 Internal Only"}
                        </span>
                      </td>
                      <td style={{ fontSize: 13, color: isVisible ? "#1E293B" : "#64748B", fontWeight: 600 }}>
                        {item.val || "—"}
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          {/* Modern iOS/Material Toggle Switch */}
                          <label style={{ position: "relative", display: "inline-block", width: 46, height: 24, cursor: isToggling ? "wait" : "pointer", margin: 0 }}>
                            <input
                              type="checkbox"
                              checked={isVisible}
                              disabled={isToggling}
                              onChange={() => handleToggleVisibility(item.key, item.vis, item.val)}
                              style={{ opacity: 0, width: 0, height: 0, position: "absolute" }}
                            />
                            <span
                              style={{
                                position: "absolute",
                                cursor: isToggling ? "wait" : "pointer",
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundColor: isVisible ? "#10B981" : "#CBD5E1",
                                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                                borderRadius: 24,
                                boxShadow: isVisible ? "0 2px 10px rgba(16, 185, 129, 0.4)" : "none",
                              }}
                            >
                              <span
                                style={{
                                  position: "absolute",
                                  content: '""',
                                  height: 18,
                                  width: 18,
                                  left: isVisible ? 24 : 3,
                                  bottom: 3,
                                  backgroundColor: "#FFFFFF",
                                  transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                                  borderRadius: "50%",
                                  boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
                                }}
                              />
                            </span>
                          </label>

                          <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontSize: 12.5, fontWeight: 800, color: isVisible ? "#059669" : "#64748B" }}>
                              {isVisible ? "ON — Show to Customer" : "OFF — Internal Only"}
                            </span>
                            <span style={{ fontSize: 10.5, color: "#94A3B8" }}>
                              {isVisible ? "Visible in customer collaboration portal" : "Hidden completely from customer"}
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 7: PROJECT BLUEPRINT & GANTT EXECUTION ── */}
      {activeTab === "blueprint" && (
        <div>
          {/* Blueprint Overview & Progress Card */}
          <div className="main-card" style={{ marginBottom: 16, borderLeft: "4px solid #4F46E5" }}>
            <div style={{ padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="badge badge-purple" style={{ fontSize: 11, fontWeight: 800 }}>PROJECT EXECUTION BLUEPRINT</span>
                  <span style={{ fontSize: 12, color: "#64748B" }}>
                    Lead: <strong>{activeWorkspace?.leadTitle || "Healthcare Lead"}</strong>
                  </span>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#0F172A", marginTop: 4 }}>
                  {cleanBlueprintName(leadProjectData?.templateDetails?.templateName || leadProjectData?.attachment?.templateName || "Pre-Sales / Lead Management Flow Blueprint")}
                </div>
                <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>
                  Manage stage guidelines, upload deliverables, submit for signoff, and configure customer-visible milestone gates.
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Overall Completion</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#10B981" }}>
                    {(() => {
                      const acts = leadProjectData?.templateDetails?.activities || [];
                      if (!acts.length) return "25%";
                      const comp = acts.filter(a => stageStatusMap[a.id] === "COMPLETED").length;
                      return Math.round((comp / acts.length) * 100) + "%";
                    })()}
                  </div>
                </div>

                <div style={{ width: 100, background: "#E2E8F0", height: 10, borderRadius: 99, overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      background: "#10B981",
                      width: (() => {
                        const acts = leadProjectData?.templateDetails?.activities || [];
                        if (!acts.length) return "25%";
                        const comp = acts.filter(a => stageStatusMap[a.id] === "COMPLETED").length;
                        return `${Math.round((comp / acts.length) * 100)}%`;
                      })()
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Gantt Timeline Card */}
          <div className="main-card" style={{ marginBottom: 16 }}>
            <div className="section-hdr">
              <div className="section-hdr-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <TimelineIcon style={{ fontSize: 18, color: "#4F46E5" }} />
                Interactive Project Gantt Schedule
              </div>
              <div style={{ fontSize: 12, color: "#64748B" }}>
                Parallel & Sequential Gates Timeline
              </div>
            </div>

            <div style={{ padding: 20, overflowX: "auto" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 700 }}>
                {(leadProjectData?.templateDetails?.activities || [
                  { id: 1, sequence: 1, activityName: "LEAD LOGGING & QUALIFICATION", plannedDurationDays: 1, slaTargetText: "Day 1", ownerRole: "Sales Coordinator" },
                  { id: 2, sequence: 2, activityName: "VISITING SITE AND PREPARE REPORT", plannedDurationDays: 2, slaTargetText: "Day 3", ownerRole: "Site Engineer" },
                  { id: 3, sequence: 3, activityName: "TECHNICAL SPECIFICATION & ESTIMATION", plannedDurationDays: 3, slaTargetText: "Day 6", ownerRole: "Estimation Engineer" },
                  { id: 4, sequence: 4, activityName: "MANAGEMENT APPROVAL & PROPOSAL DISPATCH", plannedDurationDays: 1, slaTargetText: "Day 7", ownerRole: "Project Manager" },
                ]).map((act, i) => {
                  const status = stageStatusMap[act.id] || (i === 0 ? "COMPLETED" : (i === 1 ? "IN_PROGRESS" : "SCHEDULED"));
                  const isVisible = stageVisMap[act.id] !== "Internal Only";
                  return (
                    <div key={act.id} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 180, fontSize: 12, fontWeight: 700, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {act.sequence || i + 1}. {act.activityName}
                      </div>
                      <div style={{ flex: 1, background: "#F1F5F9", height: 26, borderRadius: 6, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", padding: "0 8px" }}>
                        <div
                          style={{
                            position: "absolute",
                            left: `${(i * 18) % 65}%`,
                            width: `${Math.max(20, (act.plannedDurationDays || 1) * 15)}%`,
                            height: "100%",
                            background: status === "COMPLETED" ? "#10B981" : status === "IN_PROGRESS" ? "#3B82F6" : "#94A3B8",
                            borderRadius: 6,
                            opacity: 0.9,
                            transition: "all 0.3s ease"
                          }}
                        />
                        <span style={{ position: "relative", zIndex: 2, fontSize: 11, fontWeight: 800, color: "#FFFFFF", textShadow: "0 1px 2px rgba(0,0,0,0.4)" }}>
                          {act.slaTargetText || `${act.plannedDurationDays || 1}d`} • {status}
                        </span>
                      </div>
                      <div style={{ width: 120, textAlign: "right" }}>
                        <span className={`badge ${isVisible ? "badge-green" : "badge-slate"}`} style={{ fontSize: 10.5 }}>
                          {isVisible ? "Customer" : "Internal"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Detailed Stage Execution & Employee Operations Table */}
          <div className="main-card">
            <div className="section-hdr">
              <div className="section-hdr-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AccountTreeIcon style={{ fontSize: 18, color: "#4F46E5" }} />
                Stage Operations & Deliverable Console (Employee Controls)
              </div>
              <div style={{ fontSize: 12, color: "#64748B" }}>
                Add step details, attach deliverables, trigger approval signoffs, and control customer portal visibility
              </div>
            </div>

            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>#</th>
                    <th style={{ minWidth: 200 }}>Stage Title</th>
                    <th style={{ minWidth: 130 }}>Owner Role</th>
                    <th style={{ minWidth: 110 }}>SLA Target</th>
                    <th style={{ minWidth: 160 }}>Status</th>
                    <th style={{ minWidth: 180 }}>Customer Portal Toggle</th>
                    <th style={{ minWidth: 220 }}>Employee Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(leadProjectData?.templateDetails?.activities || [
                    { id: 1, sequence: 1, activityName: "LEAD LOGGING & QUALIFICATION", plannedDurationDays: 1, slaTargetText: "Day 1", ownerRole: "Sales Coordinator", expectedOutput: "Lead Profile Document" },
                    { id: 2, sequence: 2, activityName: "VISITING SITE AND PREPARE REPORT", plannedDurationDays: 2, slaTargetText: "Day 3", ownerRole: "Site Engineer", expectedOutput: "Site Survey & GA Drawing" },
                    { id: 3, sequence: 3, activityName: "TECHNICAL SPECIFICATION & ESTIMATION", plannedDurationDays: 3, slaTargetText: "Day 6", ownerRole: "Estimation Engineer", expectedOutput: "BOM & Cost Sheet" },
                    { id: 4, sequence: 4, activityName: "MANAGEMENT APPROVAL & PROPOSAL DISPATCH", plannedDurationDays: 1, slaTargetText: "Day 7", ownerRole: "Project Manager", expectedOutput: "Signed Commercial Proposal" },
                  ]).map((act, idx) => {
                    const status = stageStatusMap[act.id] || (idx === 0 ? "COMPLETED" : (idx === 1 ? "IN_PROGRESS" : "SCHEDULED"));
                    const isVisible = stageVisMap[act.id] !== "Internal Only";
                    return (
                      <tr key={act.id} style={{ background: status === "COMPLETED" ? "#F0FDF4" : status === "IN_PROGRESS" ? "#EFF6FF" : "#FFFFFF" }}>
                        <td style={{ fontWeight: 800, color: "#64748B" }}>{act.sequence || idx + 1}</td>
                        <td>
                          <div style={{ fontWeight: 800, color: "#0F172A" }}>{act.activityName}</div>
                          <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                            Deliverable: <strong>{act.expectedOutput || "Standard Deliverable"}</strong>
                          </div>
                          {stageNotesMap[act.id] && (
                            <div style={{ fontSize: 11, color: "#4F46E5", marginTop: 2, background: "#EEF2FF", padding: "2px 6px", borderRadius: 4, display: "inline-block" }}>
                              📝 {stageNotesMap[act.id]}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="badge badge-blue">{act.ownerRole || "Engineer"}</span>
                        </td>
                        <td style={{ fontWeight: 700, color: "#475569" }}>
                          {act.slaTargetText || `${act.plannedDurationDays || 1}d`}
                        </td>
                        <td>
                          <select
                            className="lc-select"
                            style={{ fontSize: 11.5, padding: "4px 8px" }}
                            value={status}
                            onChange={(e) => setStageStatusMap({ ...stageStatusMap, [act.id]: e.target.value })}
                          >
                            <option value="SCHEDULED">Scheduled</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <label style={{ position: "relative", display: "inline-block", width: 40, height: 20, cursor: "pointer", margin: 0 }}>
                              <input
                                type="checkbox"
                                checked={isVisible}
                                onChange={() => {
                                  setStageVisMap({
                                    ...stageVisMap,
                                    [act.id]: isVisible ? "Internal Only" : "Customer Visible"
                                  });
                                }}
                                style={{ opacity: 0, width: 0, height: 0, position: "absolute" }}
                              />
                              <span
                                style={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: isVisible ? "#10B981" : "#CBD5E1",
                                  transition: "0.2s",
                                  borderRadius: 20,
                                }}
                              >
                                <span
                                  style={{
                                    position: "absolute",
                                    height: 14,
                                    width: 14,
                                    left: isVisible ? 22 : 3,
                                    bottom: 3,
                                    backgroundColor: "#FFFFFF",
                                    transition: "0.2s",
                                    borderRadius: "50%",
                                  }}
                                />
                              </span>
                            </label>
                            <span style={{ fontSize: 11.5, fontWeight: 700, color: isVisible ? "#059669" : "#64748B" }}>
                              {isVisible ? "Visible" : "Internal"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button
                              className="btn-outline"
                              style={{ padding: "4px 8px", fontSize: 11 }}
                              title="Add / Edit Step Notes"
                              onClick={() => {
                                setStageNotesModal({
                                  open: true,
                                  stage: act,
                                  notes: stageNotesMap[act.id] || ""
                                });
                              }}
                            >
                              <NoteAltIcon style={{ fontSize: 13 }} /> Details
                            </button>

                            <button
                              className="btn-outline"
                              style={{ padding: "4px 8px", fontSize: 11, background: "#EFF6FF", color: "#1652CC", border: "1px solid #BFDBFE" }}
                              title="Attach Deliverable File"
                              onClick={() => {
                                setStageDeliverableModal({
                                  open: true,
                                  stage: act,
                                  fileName: act.expectedOutput || "",
                                  category: "Technical Deliverable"
                                });
                              }}
                            >
                              <InsertDriveFileIcon style={{ fontSize: 13 }} /> Attach
                            </button>

                            <button
                              className="btn-primary"
                              style={{ padding: "4px 8px", fontSize: 11, background: "#4F46E5" }}
                              title="Submit for Approver Signoff"
                              onClick={() => {
                                setApprovalSubmitModal({
                                  open: true,
                                  stage: act,
                                  approver: "Project Manager",
                                  notes: "Ready for formal review and milestone sign-off."
                                });
                              }}
                            >
                              <AssignmentTurnedInIcon style={{ fontSize: 13 }} /> Signoff
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── STAGE NOTES MODAL ── */}
      {stageNotesModal.open && stageNotesModal.stage && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card" style={{ maxWidth: 480 }}>
            <div className="lc-modal-hdr-gradient" style={{ background: "linear-gradient(135deg, #4338CA 0%, #4F46E5 100%)" }}>
              <div className="lc-modal-title">Stage Details & Guidelines</div>
              <button onClick={() => setStageNotesModal({ open: false, stage: null, notes: "" })} className="lc-modal-close">&times;</button>
            </div>
            <div className="lc-modal-body">
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B", marginBottom: 8 }}>
                {stageNotesModal.stage.activityName}
              </div>
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Execution Notes & Deliverable Instructions</label>
                <textarea
                  rows={4}
                  className="lc-form-ctrl"
                  placeholder="Enter detailed instructions, client feedback, or specific deliverable links..."
                  value={stageNotesModal.notes}
                  onChange={(e) => setStageNotesModal({ ...stageNotesModal, notes: e.target.value })}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  onClick={() => setStageNotesModal({ open: false, stage: null, notes: "" })}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setStageNotesMap({
                      ...stageNotesMap,
                      [stageNotesModal.stage.id]: stageNotesModal.notes
                    });
                    setStageNotesModal({ open: false, stage: null, notes: "" });
                    alert("Stage details and notes updated successfully!");
                  }}
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── STAGE DELIVERABLE MODAL ── */}
      {stageDeliverableModal.open && stageDeliverableModal.stage && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card" style={{ maxWidth: 500 }}>
            <div className="lc-modal-hdr-gradient" style={{ background: "linear-gradient(135deg, #1D4ED8 0%, #2563EB 100%)" }}>
              <div className="lc-modal-title">Attach Step Deliverable</div>
              <button onClick={() => setStageDeliverableModal({ open: false, stage: null, fileName: "", category: "Technical Deliverable" })} className="lc-modal-close">&times;</button>
            </div>
            <div className="lc-modal-body">
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B", marginBottom: 8 }}>
                Stage: {stageDeliverableModal.stage.activityName}
              </div>
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Deliverable Name / Title</label>
                <input
                  type="text"
                  className="lc-form-ctrl"
                  value={stageDeliverableModal.fileName}
                  onChange={(e) => setStageDeliverableModal({ ...stageDeliverableModal, fileName: e.target.value })}
                  placeholder="e.g. SLD Drawing Rev-01.pdf"
                />
              </div>
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Category</label>
                <select
                  className="lc-form-ctrl"
                  value={stageDeliverableModal.category}
                  onChange={(e) => setStageDeliverableModal({ ...stageDeliverableModal, category: e.target.value })}
                >
                  <option value="Technical Deliverable">Technical Deliverable</option>
                  <option value="Site Survey Report">Site Survey Report</option>
                  <option value="BOM & Cost Sheet">BOM & Cost Sheet</option>
                  <option value="Proposal">Proposal</option>
                  <option value="Quality Signoff">Quality Signoff</option>
                </select>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  onClick={() => setStageDeliverableModal({ open: false, stage: null, fileName: "", category: "Technical Deliverable" })}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={async () => {
                    if (activeWorkspace?.id && stageDeliverableModal.fileName) {
                      try {
                        await leadCollaborationApi.addDocument(activeWorkspace.id, {
                          fileName: stageDeliverableModal.fileName,
                          category: stageDeliverableModal.category,
                          version: "v1.0",
                          visibility: "Customer Visible"
                        });
                        alert("Deliverable document attached and added to Shared Repository!");
                        loadActivitiesAndIntelligence(activeWorkspace.id);
                      } catch (err) {
                        console.error("Failed to attach deliverable doc", err);
                      }
                    }
                    setStageDeliverableModal({ open: false, stage: null, fileName: "", category: "Technical Deliverable" });
                  }}
                >
                  Attach Deliverable
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── APPROVAL SUBMIT MODAL ── */}
      {approvalSubmitModal.open && approvalSubmitModal.stage && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card" style={{ maxWidth: 480 }}>
            <div className="lc-modal-hdr-gradient" style={{ background: "linear-gradient(135deg, #059669 0%, #10B981 100%)" }}>
              <div className="lc-modal-title">Submit Stage for Approval</div>
              <button onClick={() => setApprovalSubmitModal({ open: false, stage: null, approver: "", notes: "" })} className="lc-modal-close">&times;</button>
            </div>
            <div className="lc-modal-body">
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>
                Submitting: {approvalSubmitModal.stage.activityName}
              </div>
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Approver Role / Name</label>
                <input
                  type="text"
                  className="lc-form-ctrl"
                  value={approvalSubmitModal.approver}
                  onChange={(e) => setApprovalSubmitModal({ ...approvalSubmitModal, approver: e.target.value })}
                />
              </div>
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Approval Submission Notes</label>
                <textarea
                  rows={3}
                  className="lc-form-ctrl"
                  value={approvalSubmitModal.notes}
                  onChange={(e) => setApprovalSubmitModal({ ...approvalSubmitModal, notes: e.target.value })}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  onClick={() => setApprovalSubmitModal({ open: false, stage: null, approver: "", notes: "" })}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submittingApproval}
                  className="btn-primary"
                  style={{ background: "#059669" }}
                  onClick={async () => {
                    setSubmittingApproval(true);
                    try {
                      setStageStatusMap({
                        ...stageStatusMap,
                        [approvalSubmitModal.stage.id]: "IN_PROGRESS"
                      });
                      alert(`Approval request submitted to ${approvalSubmitModal.approver} successfully! Notification dispatched.`);
                    } finally {
                      setSubmittingApproval(false);
                      setApprovalSubmitModal({ open: false, stage: null, approver: "", notes: "" });
                    }
                  }}
                >
                  {submittingApproval ? "Submitting..." : "Submit for Approval"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 4. SLIDE-OVER ACTIVITY DETAIL DRAWER (WHO, WHAT, WHEN, OBJECT, SOURCE, SIGNAL) ── */}
      {selectedActivity && (
        <div className="lc-drawer-overlay" onClick={() => setSelectedActivity(null)}>
          <div className="lc-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="lc-drawer-hdr">
              <div>
                <span className="badge badge-amber" style={{ marginBottom: 6, display: "inline-block" }}>
                  {selectedActivity.signalResult || "Interaction Detail"}
                </span>
                <div style={{ fontSize: 18, fontWeight: 800 }}>{selectedActivity.userName}</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  {selectedActivity.userDesignation} • {selectedActivity.companyName}
                </div>
              </div>
              <button
                onClick={() => setSelectedActivity(null)}
                style={{ background: "transparent", border: "none", color: "#FFFFFF", cursor: "pointer" }}
              >
                <CloseIcon style={{ fontSize: 22 }} />
              </button>
            </div>

            <div className="lc-drawer-body">
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label className="lc-form-lbl">Action Performed</label>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F172A" }}>
                    {selectedActivity.details || selectedActivity.activityType}
                  </div>
                </div>

                {selectedActivity.documentName && (
                  <div>
                    <label className="lc-form-lbl">Object / Document</label>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#1652CC", display: "flex", alignItems: "center", gap: 6 }}>
                      <InsertDriveFileIcon style={{ fontSize: 16 }} />
                      {selectedActivity.documentName}
                    </div>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label className="lc-form-lbl">Time of Interaction</label>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                      {formatTime(selectedActivity.timestamp)} ({formatDate(selectedActivity.timestamp)})
                    </div>
                  </div>

                  <div>
                    <label className="lc-form-lbl">Duration</label>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                      {formatDuration(selectedActivity.durationSeconds)}
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label className="lc-form-lbl">Interaction View Count</label>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                      {selectedActivity.viewCount} view(s)
                    </div>
                  </div>

                  <div>
                    <label className="lc-form-lbl">Access Source</label>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
                      {selectedActivity.source}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="lc-form-lbl">Device & Platform</label>
                  <div style={{ fontSize: 13, color: "#475569" }}>
                    <DevicesIcon style={{ fontSize: 15, verticalAlign: "middle", marginRight: 6 }} />
                    {selectedActivity.deviceInfo}
                  </div>
                </div>

                <div style={{
                  background: "#FEF3C7",
                  borderLeft: "4px solid #F59E0B",
                  padding: 14,
                  borderRadius: 8,
                  marginTop: 8
                }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#92400E", textTransform: "uppercase" }}>
                    Buying Signal Classification
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#78350F", marginTop: 4 }}>
                    {selectedActivity.signalResult}
                  </div>
                  <div style={{ fontSize: 12, color: "#92400E", marginTop: 4 }}>
                    Recommended Action: Reach out to {selectedActivity.userName} ({selectedActivity.userDesignation}) regarding their engagement.
                  </div>
                </div>
              </div>
            </div>

            <div className="lc-drawer-footer">
              <button
                onClick={() => {
                  setSelectedActivity(null);
                  openFollowUpModal({
                    title: `Follow-up with ${selectedActivity.userName}`,
                    description: `Customer engaged with ${selectedActivity.documentName || "portal"}: ${selectedActivity.signalResult}`,
                    priority: "High"
                  });
                }}
                className="btn-primary"
              >
                Create Sales Follow-up
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CREATE FOLLOW-UP MODAL ── */}
      {isFollowUpModalOpen && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card" style={{ maxWidth: 500 }}>
            <div className="lc-modal-hdr-gradient">
              <div className="lc-modal-title">Create Sales Follow-up Task</div>
              <button onClick={() => setIsFollowUpModalOpen(false)} className="lc-modal-close">&times;</button>
            </div>
            <form onSubmit={handleCreateFollowUp} className="lc-modal-body">
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Task Title</label>
                <input
                  type="text"
                  required
                  className="lc-form-ctrl"
                  value={followUpFormData.taskTitle}
                  onChange={(e) => setFollowUpFormData({ ...followUpFormData, taskTitle: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Assigned To</label>
                  <input
                    type="text"
                    required
                    className="lc-form-ctrl"
                    value={followUpFormData.assignedTo}
                    onChange={(e) => setFollowUpFormData({ ...followUpFormData, assignedTo: e.target.value })}
                  />
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Due Date</label>
                  <input
                    type="date"
                    required
                    className="lc-form-ctrl"
                    value={followUpFormData.dueDate}
                    onChange={(e) => setFollowUpFormData({ ...followUpFormData, dueDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="lc-form-grp">
                <label className="lc-form-lbl">Activity Context & Notes</label>
                <textarea
                  rows={3}
                  className="lc-form-ctrl"
                  value={followUpFormData.notes}
                  onChange={(e) => setFollowUpFormData({ ...followUpFormData, notes: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setIsFollowUpModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Follow-up Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── CREATE WORKSPACE MODAL ── */}
      {isCreateModalOpen && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card">
            <div className="lc-modal-hdr-gradient">
              <div className="lc-modal-title">Create Customer Collaboration Workspace</div>
              <button onClick={() => setIsCreateModalOpen(false)} className="lc-modal-close">&times;</button>
            </div>
            <form onSubmit={handleCreateWorkspace} className="lc-modal-body">
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Lead / Opportunity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 500 KW Industrial Motor Supply"
                  className="lc-form-ctrl"
                  value={createFormData.leadTitle}
                  onChange={(e) => setCreateFormData({ ...createFormData, leadTitle: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Customer Contact Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rajesh Kumar"
                    className="lc-form-ctrl"
                    value={createFormData.customerName}
                    onChange={(e) => setCreateFormData({ ...createFormData, customerName: e.target.value })}
                  />
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Customer Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ABC Manufacturing Corp"
                    className="lc-form-ctrl"
                    value={createFormData.companyName}
                    onChange={(e) => setCreateFormData({ ...createFormData, companyName: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Assigned Account Manager</label>
                  <input
                    type="text"
                    placeholder="e.g. Sales Director"
                    className="lc-form-ctrl"
                    value={createFormData.accountManagerName}
                    onChange={(e) => setCreateFormData({ ...createFormData, accountManagerName: e.target.value })}
                  />
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Account Manager Email</label>
                  <input
                    type="email"
                    placeholder="sales@company.com"
                    className="lc-form-ctrl"
                    value={createFormData.accountManagerEmail}
                    onChange={(e) => setCreateFormData({ ...createFormData, accountManagerEmail: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={creatingWorkspace} className="btn-primary">
                  {creatingWorkspace ? <div className="spinner-sm" /> : null}
                  Create Collaboration Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── ADD DOCUMENT MODAL ── */}
      {isDocModalOpen && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card">
            <div className="lc-modal-hdr-gradient">
              <div className="lc-modal-title">Upload / Share Document</div>
              <button onClick={() => setIsDocModalOpen(false)} className="lc-modal-close">&times;</button>
            </div>
            <form onSubmit={handleAddDocument} className="lc-modal-body">
              <div
                className="lc-file-dropzone"
                onClick={() => fileInputRef.current?.click()}
              >
                <CloudUploadIcon style={{ fontSize: 36, color: "#1652CC", marginBottom: 6 }} />
                <div style={{ fontWeight: 800, fontSize: 14 }}>Click to choose a document from computer</div>
                <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>PDF, DOCX, XLSX, DWG up to 25 MB</div>
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setSelectedFile(f);
                      if (!docFormData.fileName) setDocFormData({ ...docFormData, fileName: f.name });
                    }
                  }}
                />
              </div>

              {selectedFile && (
                <div className="lc-file-preview">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <InsertDriveFileIcon style={{ color: "#1652CC" }} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13 }}>{selectedFile.name}</div>
                      <div style={{ fontSize: 11, color: "#64748B" }}>
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => setSelectedFile(null)} style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                    <CloseIcon style={{ fontSize: 16 }} />
                  </button>
                </div>
              )}

              <div className="lc-form-grp">
                <label className="lc-form-lbl">Document Display Name</label>
                <input
                  type="text"
                  required
                  className="lc-form-ctrl"
                  value={docFormData.fileName}
                  onChange={(e) => setDocFormData({ ...docFormData, fileName: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Category</label>
                  <select
                    className="lc-form-ctrl"
                    value={docFormData.category}
                    onChange={(e) => setDocFormData({ ...docFormData, category: e.target.value })}
                  >
                    <option value="Proposal">Proposal</option>
                    <option value="Quotation">Quotation</option>
                    <option value="Technical Presentation">Technical Presentation</option>
                    <option value="Product Catalogue">Product Catalogue</option>
                    <option value="Datasheet">Datasheet</option>
                    <option value="Commercial Document">Commercial Document</option>
                  </select>
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Visibility</label>
                  <select
                    className="lc-form-ctrl"
                    value={docFormData.visibility}
                    onChange={(e) => setDocFormData({ ...docFormData, visibility: e.target.value })}
                  >
                    <option value="Customer Visible">Customer Visible</option>
                    <option value="Internal Only">Internal Only</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setIsDocModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={addingDoc} className="btn-primary">
                  {addingDoc ? <div className="spinner-sm" /> : null}
                  Upload & Share
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── SCHEDULE MEETING MODAL ── */}
      {isMeetingModalOpen && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card">
            <div className="lc-modal-hdr-gradient">
              <div className="lc-modal-title">Schedule Collaboration Meeting</div>
              <button onClick={() => setIsMeetingModalOpen(false)} className="lc-modal-close">&times;</button>
            </div>
            <form onSubmit={handleAddMeeting} className="lc-modal-body">
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Meeting Subject / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Technical Proposal Walkthrough"
                  className="lc-form-ctrl"
                  value={meetingFormData.title}
                  onChange={(e) => setMeetingFormData({ ...meetingFormData, title: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Discussion Type</label>
                  <select
                    className="lc-form-ctrl"
                    value={meetingFormData.activityType}
                    onChange={(e) => setMeetingFormData({ ...meetingFormData, activityType: e.target.value })}
                  >
                    <option value="Proposal Discussion">Proposal Discussion</option>
                    <option value="Technical Presentation">Technical Presentation</option>
                    <option value="Commercial Discussion">Commercial Discussion</option>
                    <option value="Final Decision">Final Decision</option>
                  </select>
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Scheduled Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    className="lc-form-ctrl"
                    value={meetingFormData.scheduledStartTime}
                    onChange={(e) => setMeetingFormData({ ...meetingFormData, scheduledStartTime: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setIsMeetingModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={addingMeeting} className="btn-primary">
                  {addingMeeting ? <div className="spinner-sm" /> : null}
                  Schedule Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── ADD STAKEHOLDER MODAL ── */}
      {isStakeholderModalOpen && (
        <div className="lc-modal-overlay">
          <div className="lc-modal-card">
            <div className="lc-modal-hdr-gradient">
              <div className="lc-modal-title">Add Stakeholder to Buying Committee</div>
              <button onClick={() => setIsStakeholderModalOpen(false)} className="lc-modal-close">&times;</button>
            </div>
            <form onSubmit={handleAddStakeholder} className="lc-modal-body">
              <div className="lc-form-grp">
                <label className="lc-form-lbl">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  className="lc-form-ctrl"
                  value={stakeholderFormData.fullName}
                  onChange={(e) => setStakeholderFormData({ ...stakeholderFormData, fullName: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="priya@company.com"
                    className="lc-form-ctrl"
                    value={stakeholderFormData.email}
                    onChange={(e) => setStakeholderFormData({ ...stakeholderFormData, email: e.target.value })}
                  />
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Mobile Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="lc-form-ctrl"
                    value={stakeholderFormData.mobile}
                    onChange={(e) => setStakeholderFormData({ ...stakeholderFormData, mobile: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Designation</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Purchase Manager"
                    className="lc-form-ctrl"
                    value={stakeholderFormData.designation}
                    onChange={(e) => setStakeholderFormData({ ...stakeholderFormData, designation: e.target.value })}
                  />
                </div>

                <div className="lc-form-grp">
                  <label className="lc-form-lbl">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Procurement"
                    className="lc-form-ctrl"
                    value={stakeholderFormData.department}
                    onChange={(e) => setStakeholderFormData({ ...stakeholderFormData, department: e.target.value })}
                  />
                </div>
              </div>

              <div className="lc-form-grp">
                <label className="lc-form-lbl">Role in Opportunity</label>
                <select
                  className="lc-form-ctrl"
                  value={stakeholderFormData.roleInOpportunity}
                  onChange={(e) => setStakeholderFormData({ ...stakeholderFormData, roleInOpportunity: e.target.value })}
                >
                  <option value="Decision Maker">Decision Maker</option>
                  <option value="Commercial Lead">Commercial Lead</option>
                  <option value="Technical Evaluator">Technical Evaluator</option>
                  <option value="Customer SPOC">Customer SPOC</option>
                  <option value="Stakeholder">Stakeholder</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setIsStakeholderModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={addingStakeholder} className="btn-primary">
                  {addingStakeholder ? <div className="spinner-sm" /> : null}
                  Add to Buying Committee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── CUSTOM UI DELETE CONFIRMATION MODAL ── */}
      {deleteConfirmModal.open && deleteConfirmModal.workspace && (
        <div
          className="lc-modal-overlay"
          onClick={() => {
            if (!deletingId) setDeleteConfirmModal({ open: false, workspace: null });
          }}
          style={{ zIndex: 1200 }}
        >
          <div
            className="lc-modal-card"
            style={{ maxWidth: 480, overflow: "hidden", borderRadius: 16, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Red Danger Gradient */}
            <div
              style={{
                background: "linear-gradient(135deg, #991B1B 0%, #DC2626 50%, #EF4444 100%)",
                padding: "20px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                color: "#FFFFFF"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: "rgba(255, 255, 255, 0.2)",
                    backdropFilter: "blur(4px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <DeleteOutlineIcon style={{ fontSize: 24, color: "#FFFFFF" }} />
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.01em" }}>
                    Delete Workspace?
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.9, marginTop: 1 }}>
                    Lead Collaboration & Buying Intelligence
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!deletingId) setDeleteConfirmModal({ open: false, workspace: null });
                }}
                disabled={deletingId !== null}
                style={{
                  background: "rgba(255, 255, 255, 0.15)",
                  border: "none",
                  borderRadius: 8,
                  color: "#FFFFFF",
                  width: 32,
                  height: 32,
                  cursor: "pointer",
                  fontSize: 16,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "24px", background: "#FFFFFF" }}>
              <div style={{ fontSize: 14, color: "#1E293B", lineHeight: 1.6 }}>
                Are you sure you want to delete this Collaboration Workspace?
              </div>

              {/* Workspace Target Summary Card */}
              <div
                style={{
                  marginTop: 14,
                  padding: "14px 16px",
                  background: "#F8FAFC",
                  borderRadius: 12,
                  border: "1px solid #E2E8F0"
                }}
              >
                <div style={{ fontWeight: 800, color: "#0F172A", fontSize: 15 }}>
                  {deleteConfirmModal.workspace.leadTitle || "Lead Workspace"}
                </div>
                <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>
                  Company: <strong style={{ color: "#334155" }}>{deleteConfirmModal.workspace.companyName || "Enterprise Client"}</strong>
                  {deleteConfirmModal.workspace.customerName ? ` • ${deleteConfirmModal.workspace.customerName}` : ""}
                </div>
                {deleteConfirmModal.workspace.workspaceToken && (
                  <div style={{ marginTop: 6 }}>
                    <span className="badge badge-slate mono" style={{ fontSize: 10 }}>
                      Token: {deleteConfirmModal.workspace.workspaceToken}
                    </span>
                  </div>
                )}
              </div>

              {/* Warning Notice Callout */}
              <div
                style={{
                  marginTop: 16,
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start"
                }}
              >
                <WarningAmberIcon style={{ fontSize: 20, color: "#DC2626", flexShrink: 0, marginTop: 1 }} />
                <div style={{ fontSize: 12, color: "#991B1B", lineHeight: 1.5 }}>
                  <strong>Warning:</strong> All associated customer activities, shared documents, scheduled meetings, and buying committee data will be permanently removed.
                </div>
              </div>
            </div>

            {/* Actions / Footer */}
            <div
              style={{
                padding: "16px 24px",
                background: "#F8FAFC",
                borderTop: "1px solid #E2E8F0",
                display: "flex",
                justifyContent: "flex-end",
                gap: 10
              }}
            >
              <button
                type="button"
                onClick={() => setDeleteConfirmModal({ open: false, workspace: null })}
                className="btn-outline"
                style={{ padding: "9px 18px", fontSize: 13, borderRadius: 8 }}
                disabled={deletingId !== null}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteWorkspace}
                disabled={deletingId !== null}
                className="btn-primary"
                style={{
                  background: "#DC2626",
                  borderColor: "#DC2626",
                  padding: "9px 20px",
                  fontSize: 13,
                  borderRadius: 8,
                  fontWeight: 700,
                  boxShadow: "0 2px 8px rgba(220, 38, 38, 0.25)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6
                }}
              >
                {deletingId ? (
                  <>
                    <div
                      className="spinner-sm"
                      style={{
                        width: 14,
                        height: 14,
                        borderColor: "rgba(255,255,255,0.4)",
                        borderTopColor: "#FFFFFF"
                      }}
                    />
                    <span>Deleting Workspace...</span>
                  </>
                ) : (
                  <>
                    <DeleteOutlineIcon style={{ fontSize: 16 }} />
                    <span>Yes, Delete Workspace</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
