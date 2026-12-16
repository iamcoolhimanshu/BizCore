import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  Chip,
  Tooltip,
  Paper,
  Divider,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  CircularProgress,
  Alert,
  Snackbar,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import StarIcon from "@mui/icons-material/Star";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import ViewListIcon from "@mui/icons-material/ViewList";
import GridViewIcon from "@mui/icons-material/GridView";
import VerifiedIcon from "@mui/icons-material/Verified";
import SearchIcon from "@mui/icons-material/Search";
import DescriptionIcon from "@mui/icons-material/Description";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import PersonIcon from "@mui/icons-material/Person";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import CodeIcon from "@mui/icons-material/Code";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import API from "../../api/api";
import { environment } from "../../config/environment";

// Dynamic Variable Dictionary for Leads, Deals & Documents
const DYNAMIC_KEYS = {
  "Lead Fields": [
    { key: "{{lead.fullName}}", desc: "Full Name of Lead", example: "Karan Kumar" },
    { key: "{{lead.company}}", desc: "Company / Organization", example: "Amazon India" },
    { key: "{{lead.email}}", desc: "Primary Email Address", example: "karan.kumar@amazon.com" },
    { key: "{{lead.phoneNumber}}", desc: "Primary Phone Number", example: "+91 98765 43210" },
    { key: "{{lead.jobTitle}}", desc: "Job Title / Role", example: "Procurement Director" },
    { key: "{{lead.department}}", desc: "Department", example: "Supply Chain & Operations" },
    { key: "{{lead.leadStatus}}", desc: "Current Status", example: "Qualified" },
    { key: "{{lead.leadPriority}}", desc: "Priority", example: "High Priority" },
    { key: "{{lead.leadSource}}", desc: "Lead Source", example: "Direct Outreach" },
    { key: "{{lead.leadScore}}", desc: "AI Lead Score", example: "88" },
    { key: "{{lead.address}}", desc: "Address / City", example: "Sector 62, Noida, UP" },
    { key: "{{lead.leadOwner}}", desc: "Account Owner", example: "Varun Sharma" },
  ],
  "Deal Fields": [
    { key: "{{deal.dealName}}", desc: "Deal / Opportunity Title", example: "Enterprise Cloud Subscription 2026" },
    { key: "{{deal.companyName}}", desc: "Client Organization", example: "Tata Motors Corp" },
    { key: "{{deal.contactName}}", desc: "Contact Person", example: "Rajesh Malhotra" },
    { key: "{{deal.amount}}", desc: "Total Deal Value", example: "₹ 8,50,000" },
    { key: "{{deal.stage}}", desc: "Current Stage", example: "Proposal / Price Quote" },
    { key: "{{deal.probability}}", desc: "Win Probability (%)", example: "80%" },
    { key: "{{deal.closingDate}}", desc: "Target Closing Date", example: "15-Nov-2026" },
    { key: "{{deal.billingAddress}}", desc: "Billing Address", example: "Plot 45, Cyber City, Gurugram, HR" },
    { key: "{{deal.shippingAddress}}", desc: "Shipping / Service Address", example: "Tech Park, Whitefield, Bengaluru, KA" },
    { key: "{{deal.priority}}", desc: "Opportunity Priority", example: "Enterprise Tier 1" },
    { key: "{{deal.dealOwner}}", desc: "Sales Representative", example: "Ananya Deshmukh" },
    { key: "{{deal.description}}", desc: "Deal Terms & Scope", example: "100 Licenses with 24x7 Dedicated Enterprise SLA support." },
  ],
  "Company / Sender": [
    { key: "{{company.name}}", desc: "Sender Enterprise Name", example: "Real It Solutions Pvt Ltd" },
    { key: "{{company.address}}", desc: "Registered Office Address", example: "Tower B, Cyber Hub, Gurugram, India" },
    { key: "{{company.phone}}", desc: "Support Helpline", example: "+91 1800 200 4567" },
    { key: "{{company.email}}", desc: "Official Communications Email", example: "contact@realitsolutions.com" },
    { key: "{{company.gstin}}", desc: "GSTIN Number", example: "07AAACR1234F1Z5" },
    { key: "{{company.website}}", desc: "Official Portal URL", example: "www.realitsolutions.com" },
  ],
  "Date & System": [
    { key: "{{current.date}}", desc: "Current Date", example: "27-Oct-2026" },
    { key: "{{current.time}}", desc: "Current Time", example: "06:30 PM" },
    { key: "{{document.ref}}", desc: "Unique Reference Code", example: "CRMBP-2026-8842" },
    { key: "{{valid.until}}", desc: "Quotation Expiry Date", example: "26-Nov-2026 (30 Days)" },
  ],
};

const DEFAULT_LEAD_CONFIG = {
  showLogo: true,
  showLeadInfo: true,
  showCompanyInfo: true,
  showBant: true,
  showNotes: true,
  showSignature: true,
};

export default function LeadDealTemplatePage() {
  const [activeSubTab, setActiveSubTab] = useState("ALL"); // ALL, LEAD, DEAL, QUOTATION, DEFAULT
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'grid'
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterFormat, setFilterFormat] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  // Modals
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });
  const [previewWithSample, setPreviewWithSample] = useState(true);

  // Editor Form State
  const [form, setForm] = useState({
    id: null,
    templateName: "Enterprise Commercial Proposal",
    templateType: "DEAL",
    description: "Standard proposal document blueprint for enterprise clients.",
    paperSize: "A4",
    paperWidth: 210.0,
    paperHeight: 297.0,
    orientation: "PORTRAIT",
    isDefault: false,
    isActive: true,
    isSystem: false,
    headerTitle: "COMMERCIAL PROPOSAL & SCOPE BLUEPRINT",
    subtitle: "Proposal prepared for {{deal.companyName}}",
    tagline: "Engineered for Scalability & High Business Impact",
    currencySymbol: "₹",
    fontSize: 12,
    primaryColor: "#059669",
    termsConditions: "1. Proposal validity: 30 days from issuance.\n2. Payment terms: 50% advance upon contract signing, 50% upon delivery.\n3. Taxes applicable as per prevailing statutory GST rules.",
    footerNotes: "BizCore Enterprise Solutions • Accounts & Billing: accounts@bizcore.com",
    templateContent: `<div style="font-family: Arial, sans-serif; padding: 24px;">
  <div style="display: flex; justify-content: space-between; border-bottom: 2px solid {{primaryColor}}; padding-bottom: 12px;">
    <div>
      <h2 style="color: {{primaryColor}}; margin: 0;">{{company.name}}</h2>
      <p style="margin: 2px 0; color: #64748B; font-size: 12px;">{{company.address}} | GST: {{company.gstin}}</p>
    </div>
    <div style="text-align: right;">
      <h3 style="margin: 0; color: #0F172A;">{{headerTitle}}</h3>
      <p style="margin: 2px 0; font-size: 12px; color: #64748B;">Date: {{current.date}} | Ref: {{document.ref}}</p>
    </div>
  </div>

  <div style="margin: 18px 0; background: #F8FAFC; padding: 14px; border-radius: 8px; border: 1px solid #E2E8F0;">
    <p style="margin: 4px 0;"><strong>Opportunity:</strong> {{deal.dealName}}</p>
    <p style="margin: 4px 0;"><strong>Client Organization:</strong> {{deal.companyName}} (Attention: {{deal.contactName}})</p>
    <p style="margin: 4px 0;"><strong>Deal Value:</strong> <span style="font-size: 16px; color: {{primaryColor}}; font-weight: bold;">{{deal.amount}}</span> (Stage: {{deal.stage}})</p>
    <p style="margin: 4px 0;"><strong>Billing Address:</strong> {{deal.billingAddress}}</p>
    <p style="margin: 4px 0;"><strong>Assigned Sales Rep:</strong> {{deal.dealOwner}}</p>
  </div>

  <h4 style="color: #0F172A; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px;">Scope & Specifications:</h4>
  <p style="white-space: pre-line; font-size: 13px; color: #334155;">{{deal.description}}</p>

  <h4 style="color: #0F172A; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; margin-top: 20px;">Commercial Terms & Milestones:</h4>
  <p style="white-space: pre-line; font-size: 12px; color: #475569;">{{termsConditions}}</p>

  <div style="display: flex; justify-content: space-between; margin-top: 60px;">
    <div>
      __________________________<br />
      <strong>Accepted by {{deal.companyName}}</strong><br />
      <span style="font-size: 11px; color: #64748B;">Signature & Company Stamp</span>
    </div>
    <div>
      __________________________<br />
      <strong>Authorized Signatory ({{company.name}})</strong><br />
      <span style="font-size: 11px; color: #64748B;">Executive Verification</span>
    </div>
  </div>
</div>`,
    config: { ...DEFAULT_LEAD_CONFIG },
  });

  const contentTextareaRef = useRef(null);

  // Upload Blueprint State
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    templateName: "",
    format: "HTML (.html)",
    targetModule: "Enterprise Sales",
    compatibleEntity: "Leads & Deals",
    version: "1.0",
    initialStatus: "ACTIVE",
    description: "",
  });
  const fileInputRef = useRef(null);

  // Fetch Templates from Backend API
  const fetchTemplates = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await API.get("/api/crm/templates");
      const data = Array.isArray(res.data) ? res.data : [];
      setTemplates(data);
    } catch (err) {
      console.warn("Could not fetch CRM templates, seeding defaults if needed:", err);
      setTemplates([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Seed Standard Blueprints
  const handleSeedDefaults = async () => {
    setLoading(true);
    try {
      await API.post("/api/crm/templates/seed");
      setToast({ open: true, message: "Standard Lead & Deal blueprints seeded successfully!", severity: "success" });
      await fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Error seeding blueprints: " + (err.response?.data?.message || err.message), severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Insert Dynamic Key into Content Textarea at cursor position
  const handleInsertKey = (keyString) => {
    const textarea = contentTextareaRef.current;
    if (!textarea) {
      setForm((prev) => ({ ...prev, templateContent: prev.templateContent + " " + keyString }));
    } else {
      const start = textarea.selectionStart || 0;
      const end = textarea.selectionEnd || 0;
      const current = form.templateContent || "";
      const updated = current.substring(0, start) + keyString + current.substring(end);
      setForm((prev) => ({ ...prev, templateContent: updated }));
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + keyString.length, start + keyString.length);
      }, 50);
    }
    setToast({ open: true, message: `Inserted ${keyString} into template!`, severity: "info" });
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setForm({
      id: null,
      templateName: "New Blueprint",
      templateType: "DEAL",
      description: "",
      paperSize: "A4",
      paperWidth: 210.0,
      paperHeight: 297.0,
      orientation: "PORTRAIT",
      isDefault: false,
      isActive: true,
      isSystem: false,
      headerTitle: "COMMERCIAL PROPOSAL",
      subtitle: "Proposal Document",
      tagline: "Quality Enterprise Solutions",
      currencySymbol: "₹",
      fontSize: 12,
      primaryColor: "#1D4ED8",
      termsConditions: "Standard Net 30 Days commercial terms.",
      footerNotes: "Confidential • All Rights Reserved",
      templateContent: `<div style="font-family: Arial, sans-serif; padding: 24px;">
  <h2>{{company.name}}</h2>
  <h3>{{headerTitle}}</h3>
  <p>Prepared for: <strong>{{lead.fullName}}</strong> ({{lead.company}})</p>
  <p>Deal Opportunity: <strong>{{deal.dealName}}</strong> - Value: <strong>{{deal.amount}}</strong></p>
  <hr />
  <p>{{deal.description}}</p>
</div>`,
      config: { ...DEFAULT_LEAD_CONFIG },
    });
    setEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (tpl) => {
    let cfg = { ...DEFAULT_LEAD_CONFIG };
    if (tpl.templateConfig) {
      try {
        cfg = { ...cfg, ...JSON.parse(tpl.templateConfig) };
      } catch (_) {}
    }
    setForm({
      id: tpl.id,
      templateName: tpl.templateName || "",
      templateType: tpl.templateType || "DEAL",
      description: tpl.description || "",
      paperSize: tpl.paperSize || "A4",
      paperWidth: tpl.paperWidth || 210.0,
      paperHeight: tpl.paperHeight || 297.0,
      orientation: tpl.orientation || "PORTRAIT",
      isDefault: Boolean(tpl.isDefault),
      isActive: Boolean(tpl.isActive),
      isSystem: Boolean(tpl.isSystem),
      headerTitle: tpl.headerTitle || "COMMERCIAL PROPOSAL",
      subtitle: tpl.subtitle || "",
      tagline: tpl.tagline || "",
      currencySymbol: tpl.currencySymbol || "₹",
      fontSize: tpl.fontSize || 12,
      primaryColor: tpl.primaryColor || "#1D4ED8",
      termsConditions: tpl.termsConditions || "",
      footerNotes: tpl.footerNotes || "",
      templateContent: tpl.templateContent || "",
      config: cfg,
    });
    setEditModalOpen(true);
  };

  // Save Template
  const handleSaveTemplate = async () => {
    if (!form.templateName.trim()) {
      setToast({ open: true, message: "Please provide a template blueprint name", severity: "warning" });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        id: form.id,
        templateName: form.templateName.trim(),
        templateType: form.templateType,
        description: form.description,
        paperSize: form.paperSize,
        paperWidth: form.paperWidth,
        paperHeight: form.paperHeight,
        orientation: form.orientation,
        isDefault: form.isDefault,
        isActive: form.isActive,
        isSystem: form.isSystem,
        headerTitle: form.headerTitle,
        subtitle: form.subtitle,
        tagline: form.tagline,
        currencySymbol: form.currencySymbol,
        fontSize: form.fontSize,
        primaryColor: form.primaryColor,
        termsConditions: form.termsConditions,
        footerNotes: form.footerNotes,
        templateContent: form.templateContent,
        templateConfig: JSON.stringify(form.config),
      };

      await API.post("/api/crm/templates", payload);
      setToast({ open: true, message: "Template blueprint saved successfully!", severity: "success" });
      setEditModalOpen(false);
      await fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Error saving blueprint: " + (err.response?.data?.message || err.message), severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  // Delete Template
  const handleDeleteTemplate = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blueprint?")) return;
    try {
      await API.delete(`/api/crm/templates/${id}`);
      setToast({ open: true, message: "Template deleted successfully", severity: "info" });
      await fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Delete failed: " + (err.response?.data?.message || err.message), severity: "error" });
    }
  };

  // Duplicate Template
  const handleDuplicate = (tpl) => {
    const copy = {
      ...tpl,
      id: null,
      templateName: `${tpl.templateName} (Copy)`,
      isDefault: false,
      isSystem: false,
    };
    handleOpenEdit(copy);
  };

  // Set Default
  const handleSetDefault = async (tpl) => {
    try {
      await API.post("/api/crm/templates", { ...tpl, isDefault: true });
      setToast({ open: true, message: `"${tpl.templateName}" set as default ${tpl.templateType} template.`, severity: "success" });
      await fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Failed setting default: " + err.message, severity: "error" });
    }
  };

  // Render Template with Sample or Database Dynamic Keys
  const renderResolvedHtml = (rawHtml, isSampleMode = true) => {
    if (!rawHtml) return "<p>No template content defined yet.</p>";

    let resolved = rawHtml
      .replaceAll("{{primaryColor}}", form.primaryColor || "#1D4ED8")
      .replaceAll("{{headerTitle}}", form.headerTitle || "DOCUMENT")
      .replaceAll("{{termsConditions}}", form.termsConditions || "")
      .replaceAll("{{footerNotes}}", form.footerNotes || "");

    // Flatten all dynamic variables
    Object.values(DYNAMIC_KEYS).forEach((group) => {
      group.forEach((item) => {
        const replacement = isSampleMode ? item.example : item.key;
        resolved = resolved.replaceAll(item.key, replacement);
      });
    });

    return resolved;
  };

  // Filtered Templates
  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      // Subtab filter
      if (activeSubTab === "LEAD" && tpl.templateType !== "LEAD") return false;
      if (activeSubTab === "DEAL" && tpl.templateType !== "DEAL") return false;
      if (activeSubTab === "QUOTATION" && !["QUOTATION", "PROPOSAL", "AGREEMENT"].includes(tpl.templateType)) return false;
      if (activeSubTab === "DEFAULT" && !tpl.isDefault) return false;

      // Status filter
      if (filterStatus === "ACTIVE" && !tpl.isActive) return false;
      if (filterStatus === "INACTIVE" && tpl.isActive) return false;

      // Format filter
      if (filterFormat !== "ALL" && (tpl.paperSize || "").toUpperCase() !== filterFormat.toUpperCase()) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = (tpl.templateName || "").toLowerCase().includes(q);
        const matchType = (tpl.templateType || "").toLowerCase().includes(q);
        const matchDesc = (tpl.description || "").toLowerCase().includes(q);
        if (!matchName && !matchType && !matchDesc) return false;
      }
      return true;
    });
  }, [templates, activeSubTab, filterStatus, filterFormat, searchQuery]);

  // KPIs
  const totalCount = templates.length;
  const leadCount = templates.filter((t) => t.templateType === "LEAD").length;
  const dealCount = templates.filter((t) => t.templateType === "DEAL").length;
  const defaultCount = templates.filter((t) => t.isDefault).length;
  const customCount = templates.filter((t) => !t.isSystem).length;
  const systemCount = templates.filter((t) => t.isSystem).length;

  return (
    <Box className="tms-root" sx={{ p: { xs: 2, sm: 3 }, width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>
      {/* 1. Master Aurora Header Banner */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 45%, #0284C7 100%)",
          borderRadius: "20px",
          p: { xs: 2.5, sm: 3.5 },
          color: "#ffffff",
          boxShadow: "0 10px 25px -5px rgba(29, 78, 216, 0.35)",
          mb: 3,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: "16px",
                background: "rgba(255, 255, 255, 0.15)",
                backdropFilter: "blur(10px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(255, 255, 255, 0.25)",
              }}
            >
              <DescriptionIcon sx={{ fontSize: 32, color: "#ffffff" }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
                Lead & Deal Template Studio
              </Typography>
              <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.85)", mt: 0.3 }}>
                Configure dynamic blueprints, proposals, quotations & print slips for Leads & Deals with live dynamic key insertion
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              startIcon={<AutorenewIcon />}
              onClick={handleSeedDefaults}
              sx={{
                color: "#ffffff",
                borderColor: "rgba(255, 255, 255, 0.6)",
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 700,
                fontSize: "13px",
                "&:hover": { borderColor: "#ffffff", background: "rgba(255, 255, 255, 0.1)" },
              }}
            >
              Seed Standard Blueprints
            </Button>
            <Button
              variant="outlined"
              startIcon={<CloudUploadIcon />}
              onClick={() => setUploadModalOpen(true)}
              sx={{
                color: "#ffffff",
                borderColor: "rgba(255, 255, 255, 0.6)",
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 700,
                fontSize: "13px",
                "&:hover": { borderColor: "#ffffff", background: "rgba(255, 255, 255, 0.1)" },
              }}
            >
              Upload Blueprint
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenCreate}
              sx={{
                background: "#ffffff",
                color: "#1D4ED8",
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 800,
                fontSize: "13.5px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                "&:hover": { background: "#F8FAFC" },
              }}
            >
              + Create Template
            </Button>
          </Box>
        </Box>
      </Box>

      {/* 2. 6-Card KPI Ribbon */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, 1fr)",
            sm: "repeat(3, 1fr)",
            md: "repeat(6, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        {[
          { label: "TOTAL TEMPLATES", val: totalCount, sub: "Registered Formats", color: "#1D4ED8", bg: "#EFF6FF", icon: <DescriptionIcon /> },
          { label: "LEAD BLUEPRINTS", val: leadCount, sub: "Welcome & Briefings", color: "#0284C7", bg: "#F0F9FF", icon: <PersonIcon /> },
          { label: "DEAL BLUEPRINTS", val: dealCount, sub: "Proposals & Contracts", color: "#059669", bg: "#ECFDF5", icon: <MonetizationOnIcon /> },
          { label: "DEFAULT ACTIVE", val: defaultCount, sub: "Auto-Render Defaults", color: "#D97706", bg: "#FFFBEB", icon: <StarIcon /> },
          { label: "CUSTOM UPLOADS", val: customCount, sub: "User Defined", color: "#7C3AED", bg: "#FAF5FF", icon: <CloudUploadIcon /> },
          { label: "SYSTEM BLUEPRINTS", val: systemCount, sub: "Canonical Standards", color: "#0D9488", bg: "#F0FDFA", icon: <VerifiedIcon /> },
        ].map((kpi, idx) => (
          <Paper
            key={idx}
            elevation={0}
            sx={{
              p: 2,
              borderRadius: "14px",
              border: "1.5px solid #E2E8F0",
              background: "#ffffff",
              transition: "transform 0.15s, box-shadow 0.15s",
              "&:hover": { transform: "translateY(-2px)", boxShadow: "0 6px 16px rgba(0,0,0,0.06)" },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 800, color: "#64748B", letterSpacing: "0.04em" }}>
                {kpi.label}
              </Typography>
              <Box sx={{ width: 28, height: 28, borderRadius: "8px", background: kpi.bg, color: kpi.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {React.cloneElement(kpi.icon, { sx: { fontSize: 16 } })}
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "#0F172A", mb: 0.3 }}>
              {kpi.val}
            </Typography>
            <Typography sx={{ fontSize: "11.5px", color: "#94A3B8", fontWeight: 600 }}>{kpi.sub}</Typography>
          </Paper>
        ))}
      </Box>

      {/* 3. Capsule Navigation Tabs */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5, flexWrap: "wrap" }}>
        {[
          { key: "ALL", label: "All Templates", count: totalCount },
          { key: "LEAD", label: "Lead Templates", count: leadCount },
          { key: "DEAL", label: "Deal Templates", count: dealCount },
          { key: "QUOTATION", label: "Quotation & Proposals", count: templates.filter((t) => ["QUOTATION", "PROPOSAL"].includes(t.templateType)).length },
          { key: "DEFAULT", label: "Default Active", count: defaultCount },
        ].map((tab) => (
          <Chip
            key={tab.key}
            label={`${tab.label} (${tab.count})`}
            clickable
            onClick={() => setActiveSubTab(tab.key)}
            sx={{
              fontWeight: activeSubTab === tab.key ? 800 : 600,
              fontSize: "12.5px",
              py: 2.2,
              px: 1,
              borderRadius: "20px",
              background: activeSubTab === tab.key ? "#1D4ED8" : "#ffffff",
              color: activeSubTab === tab.key ? "#ffffff" : "#475569",
              border: `1.5px solid ${activeSubTab === tab.key ? "#1D4ED8" : "#CBD5E1"}`,
              boxShadow: activeSubTab === tab.key ? "0 4px 10px rgba(29, 78, 216, 0.25)" : "none",
              "&:hover": { background: activeSubTab === tab.key ? "#1D4ED8" : "#F1F5F9" },
            }}
          />
        ))}
      </Box>

      {/* 4. Toolbar Filter Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 1.8,
          borderRadius: "14px",
          border: "1.5px solid #E2E8F0",
          background: "#ffffff",
          mb: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1, minWidth: 260 }}>
          <TextField
            size="small"
            placeholder="Search templates by name, type, description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: "#94A3B8", fontSize: 18, mr: 1 }} />,
            }}
            sx={{
              flex: 1,
              maxWidth: 420,
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                fontSize: "13px",
              },
            }}
          />

          <Select
            size="small"
            value={filterFormat}
            onChange={(e) => setFilterFormat(e.target.value)}
            sx={{ borderRadius: "10px", fontSize: "12.5px", minWidth: 140 }}
          >
            <MenuItem value="ALL">All Paper Sizes</MenuItem>
            <MenuItem value="A4">A4 Corporate</MenuItem>
            <MenuItem value="A5">A5 Compact</MenuItem>
            <MenuItem value="LETTER">US Letter</MenuItem>
            <MenuItem value="80MM">80mm Thermal</MenuItem>
          </Select>

          <Select
            size="small"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            sx={{ borderRadius: "10px", fontSize: "12.5px", minWidth: 130 }}
          >
            <MenuItem value="ALL">All Statuses</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="INACTIVE">Inactive</MenuItem>
          </Select>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ border: "1px solid #CBD5E1", borderRadius: "10px", p: 0.3, display: "flex" }}>
            <IconButton
              size="small"
              onClick={() => setViewMode("table")}
              sx={{
                borderRadius: "8px",
                background: viewMode === "table" ? "#1D4ED8" : "transparent",
                color: viewMode === "table" ? "#ffffff" : "#64748B",
                "&:hover": { background: viewMode === "table" ? "#1D4ED8" : "#F1F5F9" },
              }}
            >
              <ViewListIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => setViewMode("grid")}
              sx={{
                borderRadius: "8px",
                background: viewMode === "grid" ? "#1D4ED8" : "transparent",
                color: viewMode === "grid" ? "#ffffff" : "#64748B",
                "&:hover": { background: viewMode === "grid" ? "#1D4ED8" : "#F1F5F9" },
              }}
            >
              <GridViewIcon fontSize="small" />
            </IconButton>
          </Box>
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => fetchTemplates()}
            sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700, borderColor: "#CBD5E1", color: "#334155" }}
          >
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* 5. Data View: Table or Grid */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress size={36} sx={{ color: "#1D4ED8" }} />
        </Box>
      ) : filteredTemplates.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: "center",
            borderRadius: "16px",
            border: "1.5px dashed #CBD5E1",
            background: "#ffffff",
          }}
        >
          <DescriptionIcon sx={{ fontSize: 48, color: "#94A3B8", mb: 1 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: "#1E293B" }}>
            No Lead/Deal Templates Found
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748B", mt: 0.5, mb: 2.5 }}>
            Get started by seeding canonical Lead & Deal blueprints or create your custom dynamic template.
          </Typography>
          <Button variant="contained" startIcon={<AutorenewIcon />} onClick={handleSeedDefaults} sx={{ background: "#1D4ED8", textTransform: "none", fontWeight: 700, borderRadius: "10px" }}>
            Seed Standard Blueprints
          </Button>
        </Paper>
      ) : viewMode === "table" ? (
        <Paper elevation={0} sx={{ borderRadius: "14px", border: "1.5px solid #E2E8F0", overflow: "hidden", background: "#ffffff" }}>
          <Table>
            <TableHead sx={{ background: "#F8FAFC" }}>
              <TableRow>
                <TableCell sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B", py: 1.5 }}>TEMPLATE NAME</TableCell>
                <TableCell sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B" }}>CATEGORY</TableCell>
                <TableCell sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B" }}>PAPER SIZE</TableCell>
                <TableCell sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B" }}>ORIENTATION</TableCell>
                <TableCell sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B" }}>STATUS</TableCell>
                <TableCell sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B" }}>ROLE / SCOPE</TableCell>
                <TableCell align="right" sx={{ fontSize: "12px", fontWeight: 800, color: "#64748B" }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTemplates.map((tpl) => (
                <TableRow
                  key={tpl.id}
                  hover
                  sx={{
                    "&:hover": { background: "#F1F5F9" },
                    borderBottom: "1px solid #E2E8F0",
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: "8px",
                          background: tpl.templateType === "LEAD" ? "#EFF6FF" : "#ECFDF5",
                          color: tpl.templateType === "LEAD" ? "#1D4ED8" : "#059669",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {tpl.templateType === "LEAD" ? <PersonIcon fontSize="small" /> : <MonetizationOnIcon fontSize="small" />}
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: "13.5px", fontWeight: 700, color: "#0F172A" }}>
                          {tpl.templateName}
                        </Typography>
                        <Typography sx={{ fontSize: "11.5px", color: "#64748B", maxWidth: 360, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {tpl.description || "Dynamic CRM document template"}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={tpl.templateType}
                      size="small"
                      sx={{
                        fontSize: "11px",
                        fontWeight: 800,
                        borderRadius: "6px",
                        background: tpl.templateType === "LEAD" ? "#EFF6FF" : "#ECFDF5",
                        color: tpl.templateType === "LEAD" ? "#1D4ED8" : "#059669",
                        border: `1px solid ${tpl.templateType === "LEAD" ? "#BFDBFE" : "#A7F3D0"}`,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontSize: "12.5px", fontWeight: 700, color: "#334155" }}>
                    {tpl.paperSize || "A4"}
                  </TableCell>
                  <TableCell sx={{ fontSize: "12px", color: "#64748B", fontWeight: 600 }}>
                    {tpl.orientation || "PORTRAIT"}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={tpl.isActive ? "Active" : "Inactive"}
                      size="small"
                      sx={{
                        fontSize: "11px",
                        fontWeight: 700,
                        borderRadius: "12px",
                        background: tpl.isActive ? "#F0FDF4" : "#FEF2F2",
                        color: tpl.isActive ? "#15803D" : "#B91C1C",
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    {tpl.isDefault ? (
                      <Chip
                        icon={<StarIcon sx={{ fontSize: 13, color: "#D97706 !important" }} />}
                        label="DEFAULT"
                        size="small"
                        sx={{
                          fontSize: "10.5px",
                          fontWeight: 800,
                          borderRadius: "6px",
                          background: "#FFFBEB",
                          color: "#D97706",
                          border: "1px solid #FDE68A",
                        }}
                      />
                    ) : (
                      <Button
                        size="small"
                        onClick={() => handleSetDefault(tpl)}
                        sx={{ fontSize: "11.5px", textTransform: "none", color: "#64748B", fontWeight: 600, "&:hover": { color: "#1D4ED8" } }}
                      >
                        Set Default
                      </Button>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                      <Tooltip title="Preview & Print">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedTemplate(tpl);
                            setForm((prev) => ({ ...prev, ...tpl }));
                            setPreviewModalOpen(true);
                          }}
                          sx={{ color: "#0284C7" }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Duplicate">
                        <IconButton size="small" onClick={() => handleDuplicate(tpl)} sx={{ color: "#7C3AED" }}>
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Blueprint">
                        <IconButton size="small" onClick={() => handleOpenEdit(tpl)} sx={{ color: "#1D4ED8" }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {!tpl.isSystem && (
                        <Tooltip title="Delete">
                          <IconButton size="small" onClick={() => handleDeleteTemplate(tpl.id)} sx={{ color: "#EF4444" }}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ) : (
        /* Grid View */
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }, gap: 2.5 }}>
          {filteredTemplates.map((tpl) => (
            <Paper
              key={tpl.id}
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: "16px",
                border: "1.5px solid #E2E8F0",
                background: "#ffffff",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "all 0.2s",
                "&:hover": { transform: "translateY(-3px)", boxShadow: "0 8px 20px rgba(0,0,0,0.06)" },
              }}
            >
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "10px",
                        background: tpl.templateType === "LEAD" ? "#EFF6FF" : "#ECFDF5",
                        color: tpl.templateType === "LEAD" ? "#1D4ED8" : "#059669",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {tpl.templateType === "LEAD" ? <PersonIcon /> : <MonetizationOnIcon />}
                    </Box>
                    <Box>
                      <Chip
                        label={tpl.templateType}
                        size="small"
                        sx={{
                          fontSize: "10px",
                          fontWeight: 800,
                          borderRadius: "4px",
                          background: tpl.templateType === "LEAD" ? "#EFF6FF" : "#ECFDF5",
                          color: tpl.templateType === "LEAD" ? "#1D4ED8" : "#059669",
                        }}
                      />
                    </Box>
                  </Box>
                  {tpl.isDefault && (
                    <Chip
                      icon={<StarIcon sx={{ fontSize: 13, color: "#D97706 !important" }} />}
                      label="DEFAULT"
                      size="small"
                      sx={{ fontSize: "10px", fontWeight: 800, background: "#FFFBEB", color: "#D97706", border: "1px solid #FDE68A" }}
                    />
                  )}
                </Box>
                <Typography sx={{ fontSize: "14.5px", fontWeight: 800, color: "#0F172A", mb: 0.5 }}>
                  {tpl.templateName}
                </Typography>
                <Typography sx={{ fontSize: "12px", color: "#64748B", mb: 2, height: 36, overflow: "hidden" }}>
                  {tpl.description || "Lead & Deal dynamic document blueprint"}
                </Typography>
                <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                  <Chip label={tpl.paperSize || "A4"} size="small" sx={{ fontSize: "11px", fontWeight: 700 }} />
                  <Chip label={tpl.orientation || "PORTRAIT"} size="small" sx={{ fontSize: "11px" }} />
                </Box>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pt: 1.5, borderTop: "1px solid #F1F5F9" }}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<VisibilityIcon />}
                  onClick={() => {
                    setSelectedTemplate(tpl);
                    setForm((prev) => ({ ...prev, ...tpl }));
                    setPreviewModalOpen(true);
                  }}
                  sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 700, fontSize: "12px" }}
                >
                  Preview
                </Button>
                <Box sx={{ display: "flex", gap: 0.5 }}>
                  <IconButton size="small" onClick={() => handleOpenEdit(tpl)} sx={{ color: "#1D4ED8" }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDuplicate(tpl)} sx={{ color: "#7C3AED" }}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      {/* ── 6. High-Level Blueprint Editor Modal with Dynamic Key Selector ── */}
      <Dialog
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "18px", overflow: "hidden", maxHeight: "92vh" },
        }}
      >
        <DialogTitle
          sx={{
            background: "linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 100%)",
            color: "#ffffff",
            p: 2.2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <AutoAwesomeIcon sx={{ fontSize: 22, color: "#60A5FA" }} />
            <Box>
              <Typography sx={{ fontSize: "16px", fontWeight: 800 }}>
                {form.id ? `Edit Blueprint: ${form.templateName}` : "Create Lead & Deal Blueprint"}
              </Typography>
              <Typography sx={{ fontSize: "11.5px", color: "rgba(255, 255, 255, 0.8)" }}>
                Click dynamic variables below to auto-inject dynamic Lead & Deal keys into the blueprint
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => setEditModalOpen(false)} sx={{ color: "#ffffff" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 2.5, background: "#F8FAFC" }}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr" }, gap: 3 }}>
            {/* Left Column: Form & Content Editor */}
            <Box>
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 1.5 }}>
                1. General Settings & Layout
              </Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5, mb: 2 }}>
                <TextField
                  label="TEMPLATE NAME"
                  size="small"
                  value={form.templateName}
                  onChange={(e) => setForm({ ...form, templateName: e.target.value })}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
                <Select
                  size="small"
                  value={form.templateType}
                  onChange={(e) => setForm({ ...form, templateType: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="LEAD">LEAD (Discovery & Briefing)</MenuItem>
                  <MenuItem value="DEAL">DEAL (Commercial Proposal)</MenuItem>
                  <MenuItem value="QUOTATION">QUOTATION (Pricing Slip)</MenuItem>
                  <MenuItem value="AGREEMENT">AGREEMENT (Sales Contract)</MenuItem>
                </Select>
                <Select
                  size="small"
                  value={form.paperSize}
                  onChange={(e) => setForm({ ...form, paperSize: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="A4">A4 Corporate Sheet (210×297 mm)</MenuItem>
                  <MenuItem value="A5">A5 Compact Sheet (148×210 mm)</MenuItem>
                  <MenuItem value="Letter">US Letter (8.5×11 in)</MenuItem>
                  <MenuItem value="80mm">80mm Thermal Slip (Continuous)</MenuItem>
                </Select>
                <TextField
                  label="PRIMARY THEME COLOR"
                  size="small"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <Box sx={{ width: 16, height: 16, borderRadius: "4px", background: form.primaryColor, mr: 1, border: "1px solid #CBD5E1" }} />
                    ),
                  }}
                />
              </Box>

              {/* ── Dynamic Keys Selector Panel ── */}
              <Box
                sx={{
                  background: "#ffffff",
                  p: 2,
                  borderRadius: "14px",
                  border: "1.5px solid #E2E8F0",
                  mb: 2.5,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                  <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#1D4ED8", display: "flex", alignItems: "center", gap: 0.8 }}>
                    <CodeIcon sx={{ fontSize: 16 }} /> Dynamic Keys (Click to Insert at Cursor)
                  </Typography>
                  <Typography sx={{ fontSize: "11px", color: "#64748B" }}>
                    Values auto-populate when generating document
                  </Typography>
                </Box>
                <Divider sx={{ mb: 1.5 }} />

                {Object.entries(DYNAMIC_KEYS).map(([category, keys]) => (
                  <Box key={category} sx={{ mb: 1.5 }}>
                    <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.8 }}>
                      {category}
                    </Typography>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                      {keys.map((k) => (
                        <Tooltip key={k.key} title={`${k.desc} (e.g. ${k.example})`}>
                          <Chip
                            label={k.key}
                            size="small"
                            clickable
                            onClick={() => handleInsertKey(k.key)}
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "11px",
                              fontWeight: 700,
                              borderRadius: "6px",
                              background: category === "Lead Fields" ? "#EFF6FF" : category === "Deal Fields" ? "#ECFDF5" : "#F8FAFC",
                              color: category === "Lead Fields" ? "#1D4ED8" : category === "Deal Fields" ? "#059669" : "#334155",
                              border: "1px solid #CBD5E1",
                              "&:hover": { background: "#1D4ED8", color: "#ffffff" },
                            }}
                          />
                        </Tooltip>
                      ))}
                    </Box>
                  </Box>
                ))}
              </Box>

              {/* Template Content HTML Editor */}
              <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 1 }}>
                2. Blueprint Layout & Content (HTML / Markdown)
              </Typography>
              <TextField
                inputRef={contentTextareaRef}
                multiline
                rows={12}
                fullWidth
                value={form.templateContent}
                onChange={(e) => setForm({ ...form, templateContent: e.target.value })}
                sx={{
                  background: "#ffffff",
                  "& .MuiOutlinedInput-root": {
                    fontFamily: "monospace",
                    fontSize: "12.5px",
                    lineHeight: 1.5,
                  },
                }}
              />

              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5, mt: 2 }}>
                <TextField
                  label="TERMS & CONDITIONS"
                  multiline
                  rows={2}
                  size="small"
                  value={form.termsConditions}
                  onChange={(e) => setForm({ ...form, termsConditions: e.target.value })}
                  fullWidth
                />
                <TextField
                  label="FOOTER NOTES"
                  multiline
                  rows={2}
                  size="small"
                  value={form.footerNotes}
                  onChange={(e) => setForm({ ...form, footerNotes: e.target.value })}
                  fullWidth
                />
              </Box>

              <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                <FormControlLabel
                  control={<Switch checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />}
                  label={<Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Active</Typography>}
                />
                <FormControlLabel
                  control={<Switch checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />}
                  label={<Typography sx={{ fontSize: "13px", fontWeight: 600 }}>Set as Default Blueprint</Typography>}
                />
              </Box>
            </Box>

            {/* Right Column: Live Dynamic Preview */}
            <Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                <Typography sx={{ fontSize: "12px", fontWeight: 800, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Live Document Preview
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={previewWithSample}
                      onChange={(e) => setPreviewWithSample(e.target.checked)}
                    />
                  }
                  label={<Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#1D4ED8" }}>Populate Sample Data</Typography>}
                />
              </Box>

              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  borderRadius: "12px",
                  background: "#ffffff",
                  minHeight: 520,
                  maxHeight: "75vh",
                  overflowY: "auto",
                  border: "1px solid #CBD5E1",
                }}
              >
                <div
                  dangerouslySetInnerHTML={{
                    __html: renderResolvedHtml(form.templateContent, previewWithSample),
                  }}
                />
              </Paper>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2, background: "#ffffff", borderTop: "1px solid #E2E8F0" }}>
          <Button onClick={() => setEditModalOpen(false)} sx={{ textTransform: "none", fontWeight: 700, color: "#64748B" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveTemplate}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
            sx={{
              background: "#1D4ED8",
              textTransform: "none",
              fontWeight: 800,
              borderRadius: "10px",
              px: 3,
              "&:hover": { background: "#1E40AF" },
            }}
          >
            {saving ? "Saving Blueprint..." : "Save Blueprint"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── 7. Preview & Print Modal ── */}
      <Dialog
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "18px" } }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #E2E8F0" }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {selectedTemplate?.templateName || "Template Preview"}
          </Typography>
          <IconButton size="small" onClick={() => setPreviewModalOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3, background: "#F1F5F9" }}>
          <Paper elevation={2} sx={{ p: 4, background: "#ffffff", borderRadius: "10px", minHeight: 460 }}>
            <div
              dangerouslySetInnerHTML={{
                __html: renderResolvedHtml(selectedTemplate?.templateContent, true),
              }}
            />
          </Paper>
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: "1px solid #E2E8F0" }}>
          <Button startIcon={<PrintIcon />} variant="outlined" onClick={() => window.print()} sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}>
            Print Document
          </Button>
          <Button variant="contained" onClick={() => setPreviewModalOpen(false)} sx={{ background: "#1D4ED8", borderRadius: "10px", textTransform: "none", fontWeight: 700 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── 8. Upload Custom ERP Blueprint Modal ── */}
      <Dialog
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "18px" } }}
      >
        <DialogTitle sx={{ background: "#1D4ED8", color: "#ffffff", fontWeight: 800 }}>
          Upload ERP Template Blueprint
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ mt: 1 }}>
            <TextField
              label="BLUEPRINT NAME *"
              size="small"
              fullWidth
              value={uploadForm.templateName}
              onChange={(e) => setUploadForm({ ...uploadForm, templateName: e.target.value })}
              sx={{ mb: 2 }}
            />
            <Select
              size="small"
              fullWidth
              value={uploadForm.format}
              onChange={(e) => setUploadForm({ ...uploadForm, format: e.target.value })}
              sx={{ mb: 2 }}
            >
              <MenuItem value="HTML (.html)">HTML Template (.html)</MenuItem>
              <MenuItem value="PDF (.pdf)">PDF Blueprint (.pdf)</MenuItem>
              <MenuItem value="DOCX (.docx)">Word Document (.docx)</MenuItem>
            </Select>

            <Box
              onClick={() => fileInputRef.current?.click()}
              sx={{
                border: "2px dashed #93C5FD",
                borderRadius: "14px",
                p: 3,
                textAlign: "center",
                cursor: "pointer",
                background: "#EFF6FF",
                mb: 2,
              }}
            >
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={(e) => setUploadFile(e.target.files[0])}
              />
              <UploadFileIcon sx={{ fontSize: 36, color: "#1D4ED8", mb: 0.5 }} />
              <Typography sx={{ fontWeight: 700, color: "#1D4ED8", fontSize: "13.5px" }}>
                {uploadFile ? uploadFile.name : "Choose File or Drag & Drop"}
              </Typography>
              <Typography sx={{ fontSize: "11.5px", color: "#64748B", mt: 0.5 }}>
                Supports HTML, PDF, Word documents up to 10MB
              </Typography>
            </Box>

            <TextField
              label="DESCRIPTION"
              multiline
              rows={2}
              size="small"
              fullWidth
              value={uploadForm.description}
              onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setUploadModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (!uploadForm.templateName) {
                setToast({ open: true, message: "Please provide a blueprint name", severity: "warning" });
                return;
              }
              const formData = new FormData();
              if (uploadFile) formData.append("file", uploadFile);
              formData.append("templateName", uploadForm.templateName);
              formData.append("templateType", "DEAL");
              formData.append("targetModule", uploadForm.targetModule);
              formData.append("compatibleEntity", uploadForm.compatibleEntity);
              formData.append("description", uploadForm.description);

              try {
                await API.post("/api/crm/templates/upload", formData, {
                  headers: { "Content-Type": "multipart/form-data" },
                });
                setToast({ open: true, message: "Blueprint uploaded successfully!", severity: "success" });
                setUploadModalOpen(false);
                await fetchTemplates(true);
              } catch (err) {
                setToast({ open: true, message: "Upload failed: " + err.message, severity: "error" });
              }
            }}
            sx={{ background: "#1D4ED8", fontWeight: 700 }}
          >
            Upload Blueprint
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} sx={{ fontWeight: 700 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
