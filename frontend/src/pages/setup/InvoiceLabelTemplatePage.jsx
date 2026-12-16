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
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import ReceiptIcon from "@mui/icons-material/Receipt";
import LabelIcon from "@mui/icons-material/Label";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import ViewListIcon from "@mui/icons-material/ViewList";
import GridViewIcon from "@mui/icons-material/GridView";
import VerifiedIcon from "@mui/icons-material/Verified";
import SearchIcon from "@mui/icons-material/Search";
import { jsPDF } from "jspdf";
import API from "../../api/api";
import { environment } from "../../config/environment";

const DEFAULT_INVOICE_CONFIG = {
  showLogo: true,
  showStoreName: true,
  showAddress: true,
  showPhone: true,
  showGst: true,
  showCustomer: true,
  showCashier: true,
  showTerminal: true,
  showLineItems: true,
  showRate: true,
  showTax: true,
  showDiscount: true,
  showTotalSavings: true,
  showBarcode: true,
  showQrCode: false,
  showFooter: true,
  fontSize: 12,
  customFooterText: "Thank you for shopping with us! Please visit again.",
};

const DEFAULT_LABEL_CONFIG = {
  showStoreName: true,
  showItemName: true,
  showSku: true,
  showBarcode: true,
  showQrCode: false,
  showMrp: true,
  showSalePrice: true,
  showTaxInclusive: true,
  showSavings: true,
  barcodeHeight: 38,
  fontSize: 9,
};

export default function InvoiceLabelTemplatePage() {
  const [activeSubTab, setActiveSubTab] = useState("ALL"); // ALL, INVOICE, LABEL, DEFAULT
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

  // Standard Create/Edit Form State with 100% Dynamic Store & Layout Fields
  const [form, setForm] = useState({
    id: null,
    templateName: "Custom Receipt Template",
    templateType: "INVOICE",
    description: "",
    paperSize: "80mm",
    paperWidth: 80.0,
    paperHeight: 0.0,
    orientation: "PORTRAIT",
    isDefault: false,
    isActive: true,
    isSystem: false,
    // Dynamic Store & Branding (Fully Editable)
    storeName: "BizCore SuperStore",
    storeAddress: "Tech Park, Sector 62, Noida, UP",
    storePhone: "+91 98765 43210",
    storeEmail: "store@bizcore.com",
    gstin: "07AAAAA0000A1Z5",
    tagline: "Quality & Freshness Guaranteed",
    currencySymbol: "Rs.",
    fontSize: 12,
    customFooterText: "Thank you for shopping with us! Please visit again.",
    termsConditions: "Goods once sold cannot be returned without receipt.",
    // Visible Field Toggles
    config: { ...DEFAULT_INVOICE_CONFIG },
  });

  // Upload ERP Template Form State (Image 5)
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    templateName: "",
    format: "HTML (.html)",
    targetModule: "POS Billing & Retail",
    compatibleEntity: "Invoices & Receipts",
    version: "1.0",
    initialStatus: "ACTIVE",
    description: "",
  });
  const fileInputRef = useRef(null);

  const storeName = localStorage.getItem("storeName") || "BizCore SuperStore";

  // Fetch Templates using API axios instance
  const fetchTemplates = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await API.get("/api/pos/templates");
      const data = Array.isArray(res.data) ? res.data : [];
      setTemplates(data);
    } catch (err) {
      console.warn("Could not reach backend templates, using fallback:", err);
      setTemplates([]);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Quick Seed Trigger
  const handleSeedDefaults = async () => {
    setLoading(true);
    try {
      await API.post("/api/pos/templates/seed");
      await fetchTemplates(true);
      setToast({ open: true, message: "Standard templates seeded successfully", severity: "success" });
    } catch (err) {
      setToast({ open: true, message: "Could not seed templates: " + err.message, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  // KPI Calculations
  const kpis = useMemo(() => {
    const total = templates.length;
    const invoices = templates.filter((t) => t.templateType === "INVOICE").length;
    const labels = templates.filter((t) => t.templateType === "LABEL").length;
    const defaults = templates.filter((t) => t.isDefault).length;
    const uploads = templates.filter((t) => t.fileUrl).length;
    const systems = templates.filter((t) => t.isSystem).length;
    return { total, invoices, labels, defaults, uploads, systems };
  }, [templates]);

  // Filtered Templates
  const filteredTemplates = useMemo(() => {
    return templates.filter((t) => {
      // Sub-tab filter
      if (activeSubTab === "INVOICE" && t.templateType !== "INVOICE") return false;
      if (activeSubTab === "LABEL" && t.templateType !== "LABEL") return false;
      if (activeSubTab === "DEFAULT" && !t.isDefault) return false;

      // Status filter
      if (filterStatus === "ACTIVE" && !t.isActive) return false;
      if (filterStatus === "INACTIVE" && t.isActive) return false;
      if (filterStatus === "DEFAULT" && !t.isDefault) return false;

      // Format filter
      if (filterFormat !== "ALL") {
        if (t.paperSize !== filterFormat && t.fileFormat !== filterFormat) return false;
      }

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = (t.templateName || "").toLowerCase().includes(q);
        const descMatch = (t.description || "").toLowerCase().includes(q);
        const sizeMatch = (t.paperSize || "").toLowerCase().includes(q);
        const formatMatch = (t.fileFormat || "").toLowerCase().includes(q);
        if (!nameMatch && !descMatch && !sizeMatch && !formatMatch) return false;
      }

      return true;
    });
  }, [templates, activeSubTab, filterStatus, filterFormat, searchQuery]);

  // Handle Paper Size Change with Automatic Width/Height and Type Mapping
  const handlePaperSizeChange = (newSize) => {
    let w = 80.0;
    let h = 0.0;
    let type = "INVOICE";
    let orient = "PORTRAIT";

    if (newSize === "80mm") {
      w = 80.0; h = 0.0; type = "INVOICE"; orient = "PORTRAIT";
    } else if (newSize === "58mm") {
      w = 58.0; h = 0.0; type = "INVOICE"; orient = "PORTRAIT";
    } else if (newSize === "A4") {
      w = 210.0; h = 297.0; type = "INVOICE"; orient = "PORTRAIT";
    } else if (newSize === "50x25mm") {
      w = 50.0; h = 25.0; type = "LABEL"; orient = "LANDSCAPE";
    } else if (newSize === "40x30mm") {
      w = 40.0; h = 30.0; type = "LABEL"; orient = "LANDSCAPE";
    } else if (newSize === "60x40mm") {
      w = 60.0; h = 40.0; type = "LABEL"; orient = "LANDSCAPE";
    }

    setForm((prev) => ({
      ...prev,
      paperSize: newSize,
      paperWidth: w,
      paperHeight: h,
      templateType: type,
      orientation: orient,
      config: {
        ...(type === "INVOICE" ? DEFAULT_INVOICE_CONFIG : DEFAULT_LABEL_CONFIG),
        ...prev.config,
      },
    }));
  };

  // Handle Standard Create Modal Open
  const handleOpenCreate = () => {
    setForm({
      id: null,
      templateName: "Custom Receipt Template",
      templateType: "INVOICE",
      description: "",
      paperSize: "80mm",
      paperWidth: 80.0,
      paperHeight: 0.0,
      orientation: "PORTRAIT",
      isDefault: false,
      isActive: true,
      isSystem: false,
      storeName: storeName || "BizCore SuperStore",
      storeAddress: "Tech Park, Sector 62, Noida, UP",
      storePhone: "+91 98765 43210",
      storeEmail: "store@bizcore.com",
      gstin: "07AAAAA0000A1Z5",
      tagline: "Quality & Freshness Guaranteed",
      currencySymbol: "Rs.",
      fontSize: 12,
      customFooterText: "Thank you for shopping with us! Please visit again.",
      termsConditions: "Goods once sold cannot be returned without receipt.",
      config: { ...DEFAULT_INVOICE_CONFIG },
    });
    setEditModalOpen(true);
  };

  // Handle Standard Edit Modal Open
  const handleOpenEdit = (t) => {
    let cfg = {};
    try {
      cfg = JSON.parse(t.templateConfig || "{}");
    } catch (_) {
      cfg = t.templateType === "INVOICE" ? { ...DEFAULT_INVOICE_CONFIG } : { ...DEFAULT_LABEL_CONFIG };
    }
    setForm({
      id: t.id,
      templateName: t.templateName || "",
      templateType: t.templateType || "INVOICE",
      description: t.description || "",
      paperSize: t.paperSize || "80mm",
      paperWidth: t.paperWidth != null ? t.paperWidth : 80.0,
      paperHeight: t.paperHeight != null ? t.paperHeight : 0.0,
      orientation: t.orientation || "PORTRAIT",
      isDefault: Boolean(t.isDefault),
      isActive: t.isActive !== false,
      isSystem: Boolean(t.isSystem),
      // Fully Dynamic editable fields extracted from config or entity
      storeName: cfg.storeName || t.storeName || storeName || "BizCore SuperStore",
      storeAddress: cfg.storeAddress || "Tech Park, Sector 62, Noida, UP",
      storePhone: cfg.storePhone || "+91 98765 43210",
      storeEmail: cfg.storeEmail || "store@bizcore.com",
      gstin: cfg.gstin || "07AAAAA0000A1Z5",
      tagline: cfg.tagline || "",
      currencySymbol: cfg.currencySymbol || "Rs.",
      fontSize: cfg.fontSize || 12,
      customFooterText: cfg.customFooterText || "Thank you for shopping with us! Please visit again.",
      termsConditions: cfg.termsConditions || "Goods once sold cannot be returned without receipt.",
      config: {
        ...(t.templateType === "INVOICE" ? DEFAULT_INVOICE_CONFIG : DEFAULT_LABEL_CONFIG),
        ...cfg,
      },
    });
    setEditModalOpen(true);
  };

  // Save Standard Template (Persists All Dynamic Custom Fields to DB)
  const handleSaveStandard = async () => {
    if (!form.templateName.trim()) {
      setToast({ open: true, message: "Template name is required", severity: "warning" });
      return;
    }
    setSaving(true);
    try {
      const mergedConfig = {
        ...form.config,
        storeName: form.storeName || "",
        storeAddress: form.storeAddress || "",
        storePhone: form.storePhone || "",
        storeEmail: form.storeEmail || "",
        gstin: form.gstin || "",
        tagline: form.tagline || "",
        currencySymbol: form.currencySymbol || "Rs.",
        fontSize: Number(form.fontSize) || 12,
        customFooterText: form.customFooterText || "",
        termsConditions: form.termsConditions || "",
      };

      const payload = {
        id: form.id,
        templateName: form.templateName.trim(),
        templateType: form.templateType,
        storeName: form.storeName || "",
        description: form.description,
        paperSize: form.paperSize,
        paperWidth: Number(form.paperWidth) || 0,
        paperHeight: Number(form.paperHeight) || 0,
        orientation: form.orientation,
        isDefault: form.isDefault,
        isActive: form.isActive,
        isSystem: form.isSystem,
        templateConfig: JSON.stringify(mergedConfig),
      };

      await API.post("/api/pos/templates", payload);
      setToast({ open: true, message: "Template saved successfully", severity: "success" });
      setEditModalOpen(false);
      fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Failed to save template: " + err.message, severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  // Handle Upload ERP Template (Image 5)
  const handleUploadSubmit = async () => {
    if (!uploadForm.templateName.trim()) {
      setToast({ open: true, message: "Template Name is required", severity: "warning" });
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      if (uploadFile) {
        formData.append("file", uploadFile);
      }
      formData.append("templateName", uploadForm.templateName.trim());
      formData.append(
        "templateType",
        uploadForm.compatibleEntity.toLowerCase().includes("label") ? "LABEL" : "INVOICE"
      );
      formData.append("fileFormat", uploadForm.format.split(" ")[0]);
      formData.append("targetModule", uploadForm.targetModule);
      formData.append("compatibleEntity", uploadForm.compatibleEntity);
      formData.append("version", uploadForm.version || "1.0");
      formData.append("initialStatus", uploadForm.initialStatus);
      formData.append("description", uploadForm.description);

      await API.post("/api/pos/templates/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setToast({ open: true, message: "ERP Template uploaded successfully", severity: "success" });
      setUploadModalOpen(false);
      setUploadFile(null);
      fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Upload failed: " + err.message, severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await API.put(`/api/pos/templates/${id}/set-default`);
      setToast({ open: true, message: "Default template updated", severity: "success" });
      fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Failed to set default template", severity: "error" });
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await API.post(`/api/pos/templates/${id}/duplicate`);
      setToast({ open: true, message: "Template duplicated successfully", severity: "success" });
      fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Failed to duplicate template", severity: "error" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this template?")) return;
    try {
      await API.delete(`/api/pos/templates/${id}`);
      setToast({ open: true, message: "Template deleted", severity: "success" });
      fetchTemplates(true);
    } catch (err) {
      setToast({ open: true, message: "Failed to delete template", severity: "error" });
    }
  };

  // Generate Real Downloadable PDF via jsPDF with 100% Dynamic Store & Layout Data
  const generatePdf = (template) => {
    try {
      const isInv = template.templateType === "INVOICE";
      let cfg = {};
      try {
        cfg = typeof template.config === "object" ? template.config : JSON.parse(template.templateConfig || "{}");
      } catch (_) {
        cfg = isInv ? DEFAULT_INVOICE_CONFIG : DEFAULT_LABEL_CONFIG;
      }

      const tStoreName = cfg.storeName || template.storeName || storeName || "BizCore SuperStore";
      const tAddress = cfg.storeAddress || "";
      const tPhone = cfg.storePhone || "";
      const tGstin = cfg.gstin || "";
      const tFooter = cfg.customFooterText || "";
      const tTerms = cfg.termsConditions || "";
      const tCurrency = cfg.currencySymbol || "Rs.";

      const width = template.paperWidth || (isInv ? 80 : 50);
      const height = template.paperHeight && template.paperHeight > 0 ? template.paperHeight : (isInv ? 180 : 25);
      const orientation = width > height ? "l" : "p";

      const doc = new jsPDF({
        orientation,
        unit: "mm",
        format: [width, height],
      });

      if (isInv) {
        let y = 8;
        doc.setFont("courier", "bold");
        doc.setFontSize(cfg.fontSize ? cfg.fontSize + 1 : 12);
        if (cfg.showStoreName !== false && tStoreName) {
          doc.text(tStoreName, width / 2, y, { align: "center" });
          y += 5;
        }
        doc.setFont("courier", "normal");
        doc.setFontSize(8);
        if (cfg.showAddress !== false && tAddress) {
          doc.text(tAddress, width / 2, y, { align: "center" });
          y += 4;
        }
        if (cfg.showPhone !== false && tPhone) {
          doc.text("Ph: " + tPhone, width / 2, y, { align: "center" });
          y += 4;
        }
        if (cfg.showGst !== false && tGstin) {
          doc.text("GSTIN: " + tGstin, width / 2, y, { align: "center" });
          y += 5;
        }
        doc.text("------------------------------------------", width / 2, y, { align: "center" });
        y += 4;
        doc.text("ITEM                    QTY       AMT", 5, y);
        y += 4;
        doc.text("Organic Almond 250g      1     240.00", 5, y);
        y += 4;
        doc.text("Fresh Cow Milk 1L        2     130.00", 5, y);
        y += 4;
        doc.text("------------------------------------------", width / 2, y, { align: "center" });
        y += 4;
        doc.setFont("courier", "bold");
        doc.text(`GRAND TOTAL:         ${tCurrency} 370.00`, 5, y);
        y += 5;
        if (cfg.showBarcode !== false) {
          doc.setFontSize(7);
          doc.text("*TXN-20261026-0042*", width / 2, y, { align: "center" });
          y += 5;
        }
        if (cfg.showFooter !== false && tFooter) {
          doc.setFontSize(7);
          doc.text(tFooter, width / 2, y, { align: "center" });
          y += 4;
        }
        if (tTerms) {
          doc.setFontSize(6);
          doc.text(tTerms, width / 2, y, { align: "center", maxWidth: width - 10 });
        }
      } else {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        if (cfg.showStoreName !== false && tStoreName) {
          doc.text(tStoreName.toUpperCase(), width / 2, 4, { align: "center" });
        }
        doc.setFontSize(9);
        if (cfg.showItemName !== false) {
          doc.text("ORGANIC ALMOND 250G", width / 2, 8, { align: "center" });
        }
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        if (cfg.showSku !== false) {
          doc.text("SKU: PRD-ALM-250", width / 2, 12, { align: "center" });
        }
        if (cfg.showBarcode !== false) {
          doc.setFont("courier", "bold");
          doc.text("||||||| | |||| | ||||||", width / 2, 16, { align: "center" });
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text(`OUR PRICE: ${tCurrency} 240.00`, width / 2, 21, { align: "center" });
      }

      doc.save(`${template.templateName || "Template"}.pdf`);
      setToast({ open: true, message: "PDF downloaded successfully", severity: "success" });
    } catch (err) {
      setToast({ open: true, message: "Failed to generate PDF", severity: "error" });
    }
  };

  return (
    <Box
      className="tms-root"
      sx={{
        p: { xs: 2, sm: 3 },
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        minHeight: "100vh",
        background: "#F8FAFC",
      }}
    >
      {/* ── 1. MASTER HEADER BANNER (Images 2, 3, 4 standard) ────────────────── */}
      <Box
        sx={{
          mb: 3,
          p: { xs: 2.5, sm: 3.5 },
          borderRadius: "16px",
          background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #1D4ED8 100%)",
          color: "#fff",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2.5,
          boxShadow: "0 10px 25px -4px rgba(30, 58, 138, 0.25)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.6,
              borderRadius: "14px",
              background: "rgba(255, 255, 255, 0.14)",
              backdropFilter: "blur(10px)",
              display: "flex",
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            <ReceiptLongIcon sx={{ fontSize: 34, color: "#60A5FA" }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              Invoice & Label Template Studio
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.85)", mt: 0.4 }}>
              Configure thermal receipts (80mm, 58mm, A4), barcode shelf labels & ERP document blueprints.
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
          <Button
            variant="outlined"
            onClick={handleSeedDefaults}
            startIcon={<AutorenewIcon />}
            sx={{
              borderColor: "rgba(255,255,255,0.35)",
              color: "#fff",
              textTransform: "none",
              fontWeight: 700,
              fontSize: 13,
              borderRadius: "10px",
              px: 2,
              "&:hover": { borderColor: "#fff", background: "rgba(255,255,255,0.1)" },
            }}
          >
            Seed Standard Blueprints
          </Button>

          {/* Upload ERP Template Trigger Button (Feature 3 / Image 5) */}
          <Button
            variant="contained"
            onClick={() => setUploadModalOpen(true)}
            startIcon={<CloudUploadIcon />}
            sx={{
              background: "rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(8px)",
              color: "#fff",
              textTransform: "none",
              fontWeight: 700,
              fontSize: 13,
              borderRadius: "10px",
              px: 2,
              border: "1px solid rgba(255, 255, 255, 0.3)",
              "&:hover": { background: "rgba(255, 255, 255, 0.3)" },
            }}
          >
            Upload ERP Template
          </Button>

          <Button
            variant="contained"
            onClick={handleOpenCreate}
            startIcon={<AddIcon />}
            sx={{
              background: "#FFFFFF",
              color: "#1E3A8A",
              fontWeight: 800,
              textTransform: "none",
              fontSize: 13.5,
              borderRadius: "10px",
              px: 2.2,
              boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
              "&:hover": { background: "#F1F5F9" },
            }}
          >
            + Create Template
          </Button>
        </Box>
      </Box>

      {/* ── 2. COLORFUL 6-CARD KPI RIBBON (Images 2, 3, 4 standard) ───────────── */}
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
          { label: "TOTAL TEMPLATES", val: kpis.total, sub: "All registered formats", color: "#2563EB", bg: "#EFF6FF", icon: <ReceiptLongIcon /> },
          { label: "INVOICE RECEIPTS", val: kpis.invoices, sub: "80mm, 58mm & A4 rolls", color: "#059669", bg: "#ECFDF5", icon: <ReceiptIcon /> },
          { label: "BARCODE LABELS", val: kpis.labels, sub: "50x25, 40x30 & shelf tags", color: "#0284C7", bg: "#F0F9FF", icon: <LabelIcon /> },
          { label: "DEFAULT ACTIVE", val: kpis.defaults, sub: "POS active counter rolls", color: "#D97706", bg: "#FFFBEB", icon: <StarIcon /> },
          { label: "CUSTOM UPLOADS", val: kpis.uploads, sub: "Imported ERP layouts", color: "#7C3AED", bg: "#F5F3FF", icon: <CloudUploadIcon /> },
          { label: "SYSTEM BLUEPRINTS", val: kpis.systems, sub: "Canonical standards", color: "#475569", bg: "#F1F5F9", icon: <VerifiedIcon /> },
        ].map((k, i) => (
          <Paper
            key={i}
            sx={{
              p: 2,
              borderRadius: "14px",
              border: `1px solid ${k.color}25`,
              background: "#FFFFFF",
              boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transition: "all 0.2s ease",
              "&:hover": { transform: "translateY(-2px)", boxShadow: `0 8px 20px ${k.color}18` },
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#64748B", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                {k.label}
              </Typography>
              <Box
                sx={{
                  p: 0.8,
                  borderRadius: "8px",
                  background: k.bg,
                  color: k.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {React.cloneElement(k.icon, { sx: { fontSize: 18 } })}
              </Box>
            </Box>
            <Box>
              <Typography sx={{ fontSize: 24, fontWeight: 900, color: "#0F172A", lineHeight: 1.1 }}>
                {k.val}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#94A3B8", mt: 0.5 }}>
                {k.sub}
              </Typography>
            </Box>
          </Paper>
        ))}
      </Box>

      {/* ── 3. CAPSULE SUB-TABS NAVIGATION (Images 2, 3 standard) ─────────────── */}
      <Box sx={{ display: "flex", gap: 1.5, mb: 2.5, flexWrap: "wrap", alignItems: "center" }}>
        {[
          { key: "ALL", label: "All Templates", count: kpis.total },
          { key: "INVOICE", label: "Invoice Templates", count: kpis.invoices },
          { key: "LABEL", label: "Product Label Templates", count: kpis.labels },
          { key: "DEFAULT", label: "Default Active", count: kpis.defaults },
        ].map((tab) => {
          const active = activeSubTab === tab.key;
          return (
            <Button
              key={tab.key}
              onClick={() => setActiveSubTab(tab.key)}
              sx={{
                px: 2.2,
                py: 0.9,
                borderRadius: "30px",
                fontSize: 13,
                fontWeight: 700,
                textTransform: "none",
                background: active ? "#2563EB" : "#FFFFFF",
                color: active ? "#FFFFFF" : "#475569",
                border: active ? "1px solid #2563EB" : "1px solid #CBD5E1",
                boxShadow: active ? "0 4px 12px rgba(37, 99, 235, 0.25)" : "none",
                "&:hover": {
                  background: active ? "#1D4ED8" : "#F1F5F9",
                },
              }}
            >
              {tab.label}
              <Box
                component="span"
                sx={{
                  ml: 1,
                  px: 1,
                  py: 0.1,
                  borderRadius: "10px",
                  fontSize: 11,
                  fontWeight: 800,
                  background: active ? "rgba(255,255,255,0.25)" : "#E2E8F0",
                  color: active ? "#fff" : "#475569",
                }}
              >
                {tab.count}
              </Box>
            </Button>
          );
        })}
      </Box>

      {/* ── 4. FILTER & SEARCH TOOLBAR (Images 2, 3, 4 standard) ──────────────── */}
      <Paper
        sx={{
          p: 1.8,
          mb: 3,
          borderRadius: "14px",
          border: "1px solid #E2E8F0",
          background: "#FFFFFF",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        {/* Left: Search input */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
          <TextField
            size="small"
            placeholder="Search template name, paper size, module..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: "#94A3B8", mr: 1, fontSize: 20 }} />,
            }}
            sx={{
              maxWidth: { xs: "100%", md: 360 },
              width: "100%",
              "& .MuiOutlinedInput-root": { borderRadius: "10px", fontSize: 13.5 },
            }}
          />

          <Select
            size="small"
            value={filterFormat}
            onChange={(e) => setFilterFormat(e.target.value)}
            sx={{ minWidth: 150, borderRadius: "10px", fontSize: 13 }}
          >
            <MenuItem value="ALL">All Formats / Sizes</MenuItem>
            <MenuItem value="80mm">80mm Thermal</MenuItem>
            <MenuItem value="58mm">58mm Compact</MenuItem>
            <MenuItem value="A4">A4 Full Sheet</MenuItem>
            <MenuItem value="50x25mm">50 × 25 mm Label</MenuItem>
            <MenuItem value="40x30mm">40 × 30 mm Tag</MenuItem>
            <MenuItem value="60x40mm">60 × 40 mm Shelf</MenuItem>
            <MenuItem value="HTML">HTML (.html)</MenuItem>
            <MenuItem value="PDF">PDF (.pdf)</MenuItem>
          </Select>

          <Select
            size="small"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            sx={{ minWidth: 130, borderRadius: "10px", fontSize: 13 }}
          >
            <MenuItem value="ALL">All Statuses</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="INACTIVE">Inactive</MenuItem>
            <MenuItem value="DEFAULT">Default Only</MenuItem>
          </Select>
        </Box>

        {/* Right: View mode switcher & Refresh */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              display: "flex",
              border: "1px solid #CBD5E1",
              borderRadius: "10px",
              overflow: "hidden",
            }}
          >
            <Tooltip title="Table View">
              <IconButton
                size="small"
                onClick={() => setViewMode("table")}
                sx={{
                  borderRadius: 0,
                  background: viewMode === "table" ? "#2563EB" : "#fff",
                  color: viewMode === "table" ? "#fff" : "#64748B",
                  "&:hover": { background: viewMode === "table" ? "#1D4ED8" : "#F1F5F9" },
                }}
              >
                <ViewListIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Grid Cards View">
              <IconButton
                size="small"
                onClick={() => setViewMode("grid")}
                sx={{
                  borderRadius: 0,
                  background: viewMode === "grid" ? "#2563EB" : "#fff",
                  color: viewMode === "grid" ? "#fff" : "#64748B",
                  "&:hover": { background: viewMode === "grid" ? "#1D4ED8" : "#F1F5F9" },
                }}
              >
                <GridViewIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          <Button
            size="small"
            variant="outlined"
            onClick={() => fetchTemplates()}
            startIcon={<RefreshIcon />}
            sx={{
              textTransform: "none",
              borderRadius: "10px",
              fontWeight: 700,
              borderColor: "#CBD5E1",
              color: "#475569",
              fontSize: 13,
            }}
          >
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* ── 5. CONTENT: TABLE OR GRID VIEW ────────────────────────────────────── */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 10 }}>
          <CircularProgress sx={{ color: "#2563EB" }} />
        </Box>
      ) : filteredTemplates.length === 0 ? (
        <Paper
          sx={{
            p: 6,
            textAlign: "center",
            borderRadius: "16px",
            border: "1.5px dashed #CBD5E1",
            background: "#FFFFFF",
          }}
        >
          <ReceiptLongIcon sx={{ fontSize: 50, color: "#94A3B8", mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: "#1E293B" }}>
            No Templates Match Filter Criteria
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748B", mt: 0.5, mb: 3 }}>
            Seed standard templates or upload an ERP print layout to get started.
          </Typography>
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center" }}>
            <Button variant="outlined" onClick={handleSeedDefaults} startIcon={<AutorenewIcon />}>
              Seed Standard Blueprints
            </Button>
            <Button variant="contained" onClick={() => setUploadModalOpen(true)} startIcon={<CloudUploadIcon />}>
              Upload ERP Template
            </Button>
          </Box>
        </Paper>
      ) : viewMode === "table" ? (
        /* ── TABLE VIEW (Image 2, 3, 4 style) ── */
        <Paper sx={{ borderRadius: "16px", border: "1px solid #E2E8F0", overflow: "hidden", background: "#fff" }}>
          <Table sx={{ minWidth: 850 }}>
            <TableHead sx={{ background: "#F8FAFC" }}>
              <TableRow>
                <TableCell sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Template Name
                </TableCell>
                <TableCell sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Category
                </TableCell>
                <TableCell sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Paper / Size
                </TableCell>
                <TableCell sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Dimensions
                </TableCell>
                <TableCell sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Version
                </TableCell>
                <TableCell sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Status
                </TableCell>
                <TableCell sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Role / Scope
                </TableCell>
                <TableCell align="right" sx={{ fontSize: 11.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTemplates.map((t) => {
                const isInv = t.templateType === "INVOICE";
                return (
                  <TableRow
                    key={t.id}
                    hover
                    sx={{
                      transition: "background 0.15s ease",
                      "&:hover": { background: "#F8FAFC" },
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 34,
                            height: 34,
                            borderRadius: "8px",
                            background: isInv ? "#EFF6FF" : "#FDF4FF",
                            color: isInv ? "#2563EB" : "#9333EA",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {isInv ? <ReceiptLongIcon sx={{ fontSize: 18 }} /> : <LabelIcon sx={{ fontSize: 18 }} />}
                        </Box>
                        <Box>
                          <Typography sx={{ fontWeight: 800, fontSize: 13.5, color: "#0F172A" }}>
                            {t.templateName}
                          </Typography>
                          <Typography sx={{ fontSize: 11.5, color: "#64748B", maxWidth: 300 }} noWrap>
                            {t.description || (isInv ? "Thermal checkout receipt" : "Adhesive barcode shelf label")}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={isInv ? "INVOICE" : "LABEL"}
                        size="small"
                        sx={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          background: isInv ? "#EFF6FF" : "#FDF4FF",
                          color: isInv ? "#2563EB" : "#9333EA",
                          borderRadius: "6px",
                          border: `1px solid ${isInv ? "#BFDBFE" : "#F5D0FE"}`,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontFamily: "monospace", fontWeight: 700, fontSize: 12.5, color: "#334155" }}>
                        {t.paperSize}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                        {t.paperWidth}mm {t.paperHeight > 0 ? `× ${t.paperHeight}mm` : "(Continuous)"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={t.version ? `v${t.version}` : "v1.0"}
                        size="small"
                        sx={{ fontSize: 11, fontWeight: 700, background: "#F1F5F9", color: "#475569" }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={t.isActive ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          fontSize: 11,
                          fontWeight: 800,
                          background: t.isActive ? "#DCFCE7" : "#FEE2E2",
                          color: t.isActive ? "#15803D" : "#B91C1C",
                          borderRadius: "6px",
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      {t.isDefault ? (
                        <Chip
                          icon={<StarIcon sx={{ fontSize: "14px !important", color: "#D97706" }} />}
                          label="DEFAULT"
                          size="small"
                          sx={{
                            background: "#FEF3C7",
                            color: "#B45309",
                            fontWeight: 800,
                            fontSize: 10.5,
                            border: "1px solid #FDE68A",
                          }}
                        />
                      ) : (
                        <Button
                          size="small"
                          onClick={() => handleSetDefault(t.id)}
                          sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "none", p: 0.2 }}
                        >
                          Set Default
                        </Button>
                      )}
                    </TableCell>

                    <TableCell align="right">
                      <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                        <Tooltip title="Preview Layout">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedTemplate(t);
                              setPreviewModalOpen(true);
                            }}
                            sx={{ color: "#2563EB", background: "#EFF6FF", "&:hover": { background: "#DBEAFE" } }}
                          >
                            <VisibilityIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Download PDF">
                          <IconButton
                            size="small"
                            onClick={() => generatePdf(t)}
                            sx={{ color: "#059669", background: "#ECFDF5", "&:hover": { background: "#D1FAE5" } }}
                          >
                            <PictureAsPdfIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Duplicate Template">
                          <IconButton
                            size="small"
                            onClick={() => handleDuplicate(t.id)}
                            sx={{ color: "#4F46E5", background: "#EEF2FF", "&:hover": { background: "#E0E7FF" } }}
                          >
                            <ContentCopyIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Properties">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(t)}
                            sx={{ color: "#0284C7", background: "#F0F9FF", "&:hover": { background: "#E0F2FE" } }}
                          >
                            <EditIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                        {!t.isSystem && (
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(t.id)}
                              sx={{ color: "#EF4444", background: "#FEF2F2", "&:hover": { background: "#FEE2E2" } }}
                            >
                              <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      ) : (
        /* ── GRID CARDS VIEW (Visual Representation) ── */
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
            gap: 2.5,
          }}
        >
          {/* Upload New Template Action Card */}
          <Paper
            onClick={() => setUploadModalOpen(true)}
            sx={{
              p: 3,
              borderRadius: "16px",
              border: "2px dashed #93C5FD",
              background: "#EFF6FF",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              cursor: "pointer",
              transition: "all 0.2s ease",
              minHeight: 220,
              "&:hover": {
                background: "#DBEAFE",
                transform: "translateY(-2px)",
                borderColor: "#3B82F6",
              },
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "#2563EB",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1.5,
                boxShadow: "0 4px 10px rgba(37, 99, 235, 0.3)",
              }}
            >
              <CloudUploadIcon />
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: 15, color: "#1E3A8A" }}>
              Upload ERP / Print Layout
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.5, px: 2 }}>
              Import custom HTML, PDF, XLSX, CSV, JSON or ZPL layouts directly
            </Typography>
          </Paper>

          {filteredTemplates.map((tpl) => {
            const isInv = tpl.templateType === "INVOICE";
            return (
              <Paper
                key={tpl.id}
                sx={{
                  p: 2.5,
                  borderRadius: "16px",
                  border: tpl.isDefault ? "2px solid #2563EB" : "1px solid #E2E8F0",
                  background: "#FFFFFF",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: tpl.isDefault ? "0 8px 20px -4px rgba(37, 99, 235, 0.2)" : "0 2px 6px rgba(0,0,0,0.03)",
                  position: "relative",
                  transition: "all 0.2s ease",
                  "&:hover": { transform: "translateY(-2px)", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.08)" },
                }}
              >
                <Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: "10px",
                          background: isInv ? "#EFF6FF" : "#FDF4FF",
                          color: isInv ? "#2563EB" : "#9333EA",
                          display: "flex",
                        }}
                      >
                        {isInv ? <ReceiptLongIcon /> : <LabelIcon />}
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 800, fontSize: 15.5, color: "#0F172A" }}>
                          {tpl.templateName}
                        </Typography>
                        <Typography sx={{ fontSize: 11.5, color: "#64748B", fontFamily: "monospace" }}>
                          {tpl.paperSize} · {tpl.paperWidth}mm {tpl.paperHeight > 0 ? `× ${tpl.paperHeight}mm` : "Roll"}
                        </Typography>
                      </Box>
                    </Box>

                    {tpl.isDefault ? (
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: "14px !important", color: "#2563EB" }} />}
                        label="DEFAULT"
                        size="small"
                        sx={{ background: "#EFF6FF", color: "#2563EB", fontWeight: 800, fontSize: 10.5 }}
                      />
                    ) : (
                      <Button
                        size="small"
                        onClick={() => handleSetDefault(tpl.id)}
                        sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "none" }}
                      >
                        Set Default
                      </Button>
                    )}
                  </Box>

                  <Typography sx={{ fontSize: 12.5, color: "#475569", mb: 2, minHeight: 36 }}>
                    {tpl.description || (isInv ? "Thermal checkout receipt" : "Adhesive barcode shelf label")}
                  </Typography>

                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
                    <Chip
                      label={tpl.isActive ? "Active" : "Inactive"}
                      size="small"
                      sx={{
                        background: tpl.isActive ? "#DCFCE7" : "#FEE2E2",
                        color: tpl.isActive ? "#15803D" : "#B91C1C",
                        fontWeight: 800,
                        fontSize: 10.5,
                      }}
                    />
                    {tpl.isSystem && (
                      <Chip
                        label="System Blueprint"
                        size="small"
                        sx={{ background: "#F1F5F9", color: "#475569", fontWeight: 700, fontSize: 10.5 }}
                      />
                    )}
                    {tpl.fileFormat && (
                      <Chip
                        label={tpl.fileFormat}
                        size="small"
                        sx={{ background: "#EEF2FF", color: "#4F46E5", fontWeight: 700, fontSize: 10.5 }}
                      />
                    )}
                  </Box>
                </Box>

                {/* Card Actions */}
                <Box
                  sx={{
                    pt: 2,
                    borderTop: "1px solid #F1F5F9",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    <Tooltip title="Preview Layout">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedTemplate(tpl);
                          setPreviewModalOpen(true);
                        }}
                        sx={{ color: "#2563EB" }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download PDF">
                      <IconButton size="small" onClick={() => generatePdf(tpl)} sx={{ color: "#059669" }}>
                        <PictureAsPdfIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Duplicate">
                      <IconButton size="small" onClick={() => handleDuplicate(tpl.id)} sx={{ color: "#4F46E5" }}>
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>

                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                      onClick={() => handleOpenEdit(tpl)}
                      sx={{ textTransform: "none", fontWeight: 700, fontSize: 12, borderRadius: "8px" }}
                    >
                      Edit
                    </Button>
                    {!tpl.isSystem && (
                      <IconButton size="small" onClick={() => handleDelete(tpl.id)} sx={{ color: "#EF4444" }}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}

      {/* ── 6. FEATURE 3: UPLOAD ERP TEMPLATE MODAL (IMAGE 5) ─────────────────── */}
      <Dialog
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "18px", maxWidth: 560, width: "100%", p: 1 } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            pb: 1,
            pt: 2,
            px: 2.5,
          }}
        >
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "10px",
                background: "#EFF6FF",
                color: "#2563EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CloudUploadIcon />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 17, color: "#0F172A" }}>
                Upload ERP Template
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                Support for HTML, PDF, XLSX, CSV, and DOCX layouts
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setUploadModalOpen(false)} size="small" sx={{ color: "#94A3B8" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ px: 2.5, py: 1 }}>
          {/* Drag & Drop File Zone */}
          <Box
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                setUploadFile(e.dataTransfer.files[0]);
                if (!uploadForm.templateName) {
                  setUploadForm({
                    ...uploadForm,
                    templateName: e.dataTransfer.files[0].name.replace(/\.[^/.]+$/, ""),
                  });
                }
              }
            }}
            sx={{
              p: 3,
              mb: 2.5,
              borderRadius: "14px",
              border: "1.5px dashed #93C5FD",
              background: "#F8FAFC",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.2s ease",
              "&:hover": { background: "#EFF6FF", borderColor: "#2563EB" },
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept=".html,.pdf,.xlsx,.csv,.json,.docx,.zpl,.prn"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setUploadFile(e.target.files[0]);
                  if (!uploadForm.templateName) {
                    setUploadForm({
                      ...uploadForm,
                      templateName: e.target.files[0].name.replace(/\.[^/.]+$/, ""),
                    });
                  }
                }
              }}
            />

            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "10px",
                background: "#FEF3C7",
                color: "#D97706",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1,
              }}
            >
              <FolderOpenIcon sx={{ fontSize: 26 }} />
            </Box>

            <Typography sx={{ fontWeight: 800, fontSize: 14, color: "#1E293B" }}>
              {uploadFile ? uploadFile.name : "Choose a file or drag it here"}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: "#94A3B8", mt: 0.3 }}>
              {uploadFile ? `${(uploadFile.size / 1024).toFixed(1)} KB selected` : "Supports .html, .pdf, .xlsx, .csv, .docx"}
            </Typography>
          </Box>

          {/* 2x2 Form Grid (Exact replica of Image 5) */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", mb: 0.6, letterSpacing: "0.04em" }}>
                TEMPLATE NAME *
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="e.g. Lead ERP Report"
                value={uploadForm.templateName}
                onChange={(e) => setUploadForm({ ...uploadForm, templateName: e.target.value })}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: 13 } }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", mb: 0.6, letterSpacing: "0.04em" }}>
                FORMAT
              </Typography>
              <Select
                size="small"
                fullWidth
                value={uploadForm.format}
                onChange={(e) => setUploadForm({ ...uploadForm, format: e.target.value })}
                sx={{ borderRadius: "8px", fontSize: 13 }}
              >
                <MenuItem value="HTML (.html)">HTML (.html)</MenuItem>
                <MenuItem value="PDF (.pdf)">PDF (.pdf)</MenuItem>
                <MenuItem value="JSON (.json)">JSON (.json)</MenuItem>
                <MenuItem value="XLSX (.xlsx)">XLSX (.xlsx)</MenuItem>
                <MenuItem value="CSV (.csv)">CSV (.csv)</MenuItem>
                <MenuItem value="DOCX (.docx)">DOCX (.docx)</MenuItem>
              </Select>
            </Box>

            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", mb: 0.6, letterSpacing: "0.04em" }}>
                TARGET MODULE
              </Typography>
              <Select
                size="small"
                fullWidth
                value={uploadForm.targetModule}
                onChange={(e) => setUploadForm({ ...uploadForm, targetModule: e.target.value })}
                sx={{ borderRadius: "8px", fontSize: 13 }}
              >
                <MenuItem value="POS Billing & Retail">POS Billing & Retail</MenuItem>
                <MenuItem value="Enterprise Sales">Enterprise Sales</MenuItem>
                <MenuItem value="Inventory & Warehouse">Inventory & Warehouse</MenuItem>
                <MenuItem value="Manufacturing">Manufacturing</MenuItem>
                <MenuItem value="Finance Management">Finance Management</MenuItem>
              </Select>
            </Box>

            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", mb: 0.6, letterSpacing: "0.04em" }}>
                COMPATIBLE ENTITY
              </Typography>
              <Select
                size="small"
                fullWidth
                value={uploadForm.compatibleEntity}
                onChange={(e) => setUploadForm({ ...uploadForm, compatibleEntity: e.target.value })}
                sx={{ borderRadius: "8px", fontSize: 13 }}
              >
                <MenuItem value="Invoices & Receipts">Invoices & Receipts</MenuItem>
                <MenuItem value="Product Shelf Labels">Product Shelf Labels</MenuItem>
                <MenuItem value="Sales Orders">Sales Orders</MenuItem>
                <MenuItem value="Leads">Leads</MenuItem>
                <MenuItem value="Delivery Challans">Delivery Challans</MenuItem>
              </Select>
            </Box>

            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", mb: 0.6, letterSpacing: "0.04em" }}>
                VERSION
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={uploadForm.version}
                onChange={(e) => setUploadForm({ ...uploadForm, version: e.target.value })}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: 13 } }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", mb: 0.6, letterSpacing: "0.04em" }}>
                INITIAL STATUS
              </Typography>
              <Select
                size="small"
                fullWidth
                value={uploadForm.initialStatus}
                onChange={(e) => setUploadForm({ ...uploadForm, initialStatus: e.target.value })}
                sx={{ borderRadius: "8px", fontSize: 13 }}
              >
                <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                <MenuItem value="INACTIVE">INACTIVE</MenuItem>
                <MenuItem value="DRAFT">DRAFT</MenuItem>
              </Select>
            </Box>

            <Box sx={{ gridColumn: { sm: "span 2" } }}>
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", mb: 0.6, letterSpacing: "0.04em" }}>
                DESCRIPTION
              </Typography>
              <TextField
                size="small"
                fullWidth
                placeholder="e.g. Standard layout for Enterprise Sales Lead reports"
                value={uploadForm.description}
                onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                multiline
                rows={2}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: 13 } }}
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, pb: 2, pt: 1 }}>
          <Button
            onClick={() => setUploadModalOpen(false)}
            variant="outlined"
            sx={{ textTransform: "none", borderRadius: "8px", color: "#64748B", borderColor: "#CBD5E1", fontWeight: 700 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUploadSubmit}
            disabled={saving}
            variant="contained"
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              background: "#2563EB",
              fontWeight: 700,
              px: 3,
              "&:hover": { background: "#1D4ED8" },
            }}
          >
            {saving ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : "Save Template"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── 7. RICH DYNAMIC CREATE / EDIT TEMPLATE STUDIO MODAL ──────────────── */}
      <Dialog
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "18px",
            maxHeight: "92vh",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <DialogTitle
          sx={{
            background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: 3,
            py: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "10px",
                background: "rgba(37, 99, 235, 0.25)",
                border: "1px solid rgba(147, 197, 253, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#60A5FA",
              }}
            >
              <PrintIcon sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, fontSize: 17, lineHeight: 1.2 }}>
                {form.id ? "Edit Print Template Studio" : "Create New Print Template"}
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#94A3B8" }}>
                100% Dynamic Editor: Customize store details, address, phone, tax ID, and visible layout sections
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setEditModalOpen(false)} sx={{ color: "#94A3B8", "&:hover": { color: "#fff" } }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2.5, background: "#F1F5F9", overflowY: "auto", flex: 1 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.25fr 0.75fr" },
              gap: 2.5,
              alignItems: "start",
            }}
          >
            {/* ── LEFT COLUMN: THE RICH TEMPLATE EDITOR ── */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.2 }}>
              {/* SECTION 1: BASIC TEMPLATE DETAILS (Image 1 replica) */}
              <Paper sx={{ p: 2.5, borderRadius: "14px", border: "1px solid #E2E8F0", background: "#fff" }}>
                <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1E293B", letterSpacing: "0.04em", textTransform: "uppercase", mb: 2 }}>
                  1. Basic Template Details
                </Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                  <TextField
                    label="Template Name *"
                    value={form.templateName}
                    onChange={(e) => setForm({ ...form, templateName: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. Thermal Receipt (80mm Standard)"
                  />
                  <Select
                    value={form.paperSize}
                    onChange={(e) => handlePaperSizeChange(e.target.value)}
                    size="small"
                    fullWidth
                  >
                    <MenuItem value="80mm">80mm Thermal Receipt (Standard POS)</MenuItem>
                    <MenuItem value="58mm">58mm Thermal Receipt (Mobile)</MenuItem>
                    <MenuItem value="A4">A4 Full Sheet</MenuItem>
                    <MenuItem value="50x25mm">50 × 25 mm (Shelf Label)</MenuItem>
                    <MenuItem value="40x30mm">40 × 30 mm (Price Tag)</MenuItem>
                    <MenuItem value="60x40mm">60 × 40 mm (Shelf Edge)</MenuItem>
                    <MenuItem value="Custom">Custom Dimensions</MenuItem>
                  </Select>

                  <TextField
                    label="Width (mm)"
                    type="number"
                    value={form.paperWidth}
                    onChange={(e) => setForm({ ...form, paperWidth: parseFloat(e.target.value) || 0 })}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Height (mm - 0 for continuous roll)"
                    type="number"
                    value={form.paperHeight}
                    onChange={(e) => setForm({ ...form, paperHeight: parseFloat(e.target.value) || 0 })}
                    size="small"
                    fullWidth
                  />

                  <TextField
                    label="Description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    size="small"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Describe printer type, counter location, or use case"
                    sx={{ gridColumn: { sm: "span 2" } }}
                  />

                  <Box sx={{ gridColumn: { sm: "span 2" }, display: "flex", gap: 3, pt: 0.5 }}>
                    <FormControlLabel
                      control={<Switch checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} color="primary" />}
                      label={<Typography sx={{ fontSize: 13, fontWeight: 600 }}>Set as Default Template</Typography>}
                    />
                    <FormControlLabel
                      control={<Switch checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} color="primary" />}
                      label={<Typography sx={{ fontSize: 13, fontWeight: 600 }}>Active</Typography>}
                    />
                  </Box>
                </Box>
              </Paper>

              {/* SECTION 2: STORE & BRANDING INFORMATION (DYNAMIC - NOT HARDCODED) */}
              <Paper sx={{ p: 2.5, borderRadius: "14px", border: "1px solid #E2E8F0", background: "#fff" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1E293B", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    2. Store & Branding Information (Dynamic)
                  </Typography>
                  <Chip label="Fully Editable" size="small" sx={{ background: "#EFF6FF", color: "#2563EB", fontWeight: 700, fontSize: 11 }} />
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                  <TextField
                    label="Store / Business Name *"
                    value={form.storeName}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. BizCore SuperStore"
                  />
                  <TextField
                    label="GSTIN / Tax ID"
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. 07AAAAA0000A1Z5"
                  />

                  <TextField
                    label="Store Address Line *"
                    value={form.storeAddress}
                    onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. Tech Park, Sector 62, Noida, UP"
                    sx={{ gridColumn: { sm: "span 2" } }}
                  />

                  <TextField
                    label="Store Phone / Mobile *"
                    value={form.storePhone}
                    onChange={(e) => setForm({ ...form, storePhone: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. +91 98765 43210"
                  />
                  <TextField
                    label="Store Email"
                    value={form.storeEmail}
                    onChange={(e) => setForm({ ...form, storeEmail: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. store@bizcore.com"
                  />

                  <TextField
                    label="Header Tagline / Subtitle"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. Quality & Freshness Guaranteed"
                  />
                  <TextField
                    label="Currency Symbol / Prefix"
                    value={form.currencySymbol}
                    onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
                    size="small"
                    fullWidth
                    placeholder="e.g. Rs. or ₹ or $"
                  />
                </Box>
              </Paper>

              {/* SECTION 3: VISIBLE FIELDS & LAYOUT TOGGLES (Image 1 Section 2 replica) */}
              <Paper sx={{ p: 2.5, borderRadius: "14px", border: "1px solid #E2E8F0", background: "#fff" }}>
                <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1E293B", letterSpacing: "0.04em", textTransform: "uppercase", mb: 2 }}>
                  3. Visible Fields & Layout Toggles
                </Typography>
                {form.templateType === "INVOICE" ? (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
                      rowGap: 1.2,
                      columnGap: 1.5,
                    }}
                  >
                    {[
                      { key: "showLogo", label: "Show Logo" },
                      { key: "showStoreName", label: "Store Name" },
                      { key: "showAddress", label: "Store Address" },
                      { key: "showPhone", label: "Store Phone" },
                      { key: "showGst", label: "GSTIN / Tax ID" },
                      { key: "showCustomer", label: "Customer Info" },
                      { key: "showCashier", label: "Cashier Name" },
                      { key: "showTerminal", label: "Terminal ID" },
                      { key: "showRate", label: "Rate / Price Col" },
                      { key: "showTax", label: "Tax Summary" },
                      { key: "showDiscount", label: "Discounts" },
                      { key: "showTotalSavings", label: "Savings Callout" },
                      { key: "showBarcode", label: "Invoice Barcode" },
                      { key: "showQrCode", label: "UPI QR Code" },
                      { key: "showFooter", label: "Footer Note" },
                    ].map((item) => (
                      <FormControlLabel
                        key={item.key}
                        control={
                          <Switch
                            size="small"
                            checked={Boolean(form.config[item.key])}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                config: { ...form.config, [item.key]: e.target.checked },
                              })
                            }
                            color="primary"
                          />
                        }
                        label={<Typography sx={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{item.label}</Typography>}
                      />
                    ))}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
                      rowGap: 1.2,
                      columnGap: 1.5,
                    }}
                  >
                    {[
                      { key: "showStoreName", label: "Store Name" },
                      { key: "showItemName", label: "Item Name" },
                      { key: "showSku", label: "SKU / Code" },
                      { key: "showBarcode", label: "Barcode (Code128)" },
                      { key: "showQrCode", label: "QR Code" },
                      { key: "showMrp", label: "MRP Price" },
                      { key: "showSalePrice", label: "Selling Price" },
                      { key: "showTaxInclusive", label: "Tax Inclusive Tag" },
                      { key: "showSavings", label: "Savings Callout" },
                    ].map((item) => (
                      <FormControlLabel
                        key={item.key}
                        control={
                          <Switch
                            size="small"
                            checked={Boolean(form.config[item.key])}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                config: { ...form.config, [item.key]: e.target.checked },
                              })
                            }
                            color="primary"
                          />
                        }
                        label={<Typography sx={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{item.label}</Typography>}
                      />
                    ))}
                  </Box>
                )}
              </Paper>

              {/* SECTION 4: FOOTER & POLICIES (DYNAMIC) */}
              <Paper sx={{ p: 2.5, borderRadius: "14px", border: "1px solid #E2E8F0", background: "#fff" }}>
                <Typography sx={{ fontWeight: 800, fontSize: 12.5, color: "#1E293B", letterSpacing: "0.04em", textTransform: "uppercase", mb: 2 }}>
                  4. Footer & Policies (Dynamic)
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <TextField
                    label="Custom Footer Message"
                    value={form.customFooterText}
                    onChange={(e) => setForm({ ...form, customFooterText: e.target.value })}
                    size="small"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="e.g. Thank you for shopping with us! Please visit again."
                  />
                  <TextField
                    label="Terms & Return Policy"
                    value={form.termsConditions}
                    onChange={(e) => setForm({ ...form, termsConditions: e.target.value })}
                    size="small"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="e.g. Goods once sold will not be exchanged without receipt."
                  />
                </Box>
              </Paper>
            </Box>

            {/* ── RIGHT COLUMN: LIVE INTERACTIVE THERMAL PREVIEW (MATCHES PDF EXACTLY) ── */}
            <Box sx={{ position: { md: "sticky" }, top: 20 }}>
              <Paper
                elevation={3}
                sx={{
                  p: 2,
                  borderRadius: "14px",
                  border: "1px solid #CBD5E1",
                  background: "#1E293B",
                  color: "#fff",
                  mb: 1.5,
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 13, letterSpacing: "0.04em", textTransform: "uppercase", color: "#93C5FD" }}>
                    Live Dynamic Preview
                  </Typography>
                  <Chip
                    label={`${form.paperWidth || 80}mm • ${form.paperSize}`}
                    size="small"
                    sx={{ background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, fontSize: 11 }}
                  />
                </Box>
                <Typography sx={{ fontSize: 11, color: "#94A3B8", mt: 0.3 }}>
                  Updates instantly as you edit store name, address, or phone
                </Typography>
              </Paper>

              {/* The Live Physical Paper Receipt Simulation */}
              <Paper
                elevation={6}
                sx={{
                  p: 2.5,
                  background: "#FFFFFF",
                  color: "#0F172A",
                  borderRadius: "8px",
                  border: "1px solid #E2E8F0",
                  fontFamily: "'Courier New', Courier, monospace",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
                  fontSize: 12.5,
                  lineHeight: 1.35,
                  mx: "auto",
                  maxWidth: form.paperWidth ? `${Math.min(form.paperWidth * 4.2, 380)}px` : "340px",
                }}
              >
                {form.templateType === "INVOICE" ? (
                  <Box sx={{ textAlign: "center" }}>
                    {form.config.showLogo && (
                      <Box sx={{ display: "inline-block", p: 0.6, border: "1px dashed #94A3B8", borderRadius: 1, mb: 1, fontSize: 10, color: "#64748B" }}>
                        [STORE LOGO]
                      </Box>
                    )}

                    {form.config.showStoreName && (
                      <Typography sx={{ fontFamily: "inherit", fontWeight: 900, fontSize: 15, color: "#0F172A" }}>
                        {form.storeName || "BizCore SuperStore"}
                      </Typography>
                    )}

                    {form.tagline && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 10.5, color: "#64748B", fontStyle: "italic" }}>
                        {form.tagline}
                      </Typography>
                    )}

                    {form.config.showAddress && form.storeAddress && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 11, color: "#334155", mt: 0.3 }}>
                        {form.storeAddress}
                      </Typography>
                    )}

                    {form.config.showPhone && form.storePhone && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 11, color: "#334155" }}>
                        Ph: {form.storePhone}
                      </Typography>
                    )}

                    {form.config.showGst && form.gstin && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 11, color: "#334155", fontWeight: 700 }}>
                        GSTIN: {form.gstin}
                      </Typography>
                    )}

                    <Divider sx={{ my: 1.2, borderStyle: "dashed", borderColor: "#64748B" }} />

                    {/* Metadata Section */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, textAlign: "left", color: "#475569" }}>
                      <span>Inv: #TXN-20261026-0042</span>
                      <span>26-Oct-2026 18:30</span>
                    </Box>

                    {(form.config.showCashier || form.config.showTerminal || form.config.showCustomer) && (
                      <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 10, textAlign: "left", color: "#64748B", mt: 0.3 }}>
                        {form.config.showCustomer && <span>Cust: Walk-in Client</span>}
                        {form.config.showCashier && <span>Cashier: Admin</span>}
                        {form.config.showTerminal && <span>POS-01</span>}
                      </Box>
                    )}

                    <Divider sx={{ my: 1.2, borderStyle: "dashed", borderColor: "#64748B" }} />

                    {/* Line Items Header */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 11, textAlign: "left" }}>
                      <span style={{ flex: 2 }}>ITEM</span>
                      <span style={{ width: 40, textAlign: "center" }}>QTY</span>
                      {form.config.showRate && <span style={{ width: 50, textAlign: "right" }}>RATE</span>}
                      <span style={{ width: 60, textAlign: "right" }}>AMT</span>
                    </Box>

                    {/* Sample Line Items */}
                    <Box sx={{ my: 0.8 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 11, py: 0.2, textAlign: "left" }}>
                        <span style={{ flex: 2 }}>Organic Almond 250g</span>
                        <span style={{ width: 40, textAlign: "center" }}>1</span>
                        {form.config.showRate && <span style={{ width: 50, textAlign: "right" }}>240.00</span>}
                        <span style={{ width: 60, textAlign: "right" }}>240.00</span>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 11, py: 0.2, textAlign: "left" }}>
                        <span style={{ flex: 2 }}>Fresh Cow Milk 1L</span>
                        <span style={{ width: 40, textAlign: "center" }}>2</span>
                        {form.config.showRate && <span style={{ width: 50, textAlign: "right" }}>65.00</span>}
                        <span style={{ width: 60, textAlign: "right" }}>130.00</span>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 1.2, borderStyle: "dashed", borderColor: "#64748B" }} />

                    {/* Tax & Discount Breakdown if Enabled */}
                    {(form.config.showTax || form.config.showDiscount) && (
                      <Box sx={{ fontSize: 10.5, textAlign: "right", color: "#475569", my: 0.5 }}>
                        {form.config.showDiscount && <div>Item Discount: -{form.currencySymbol} 20.00</div>}
                        {form.config.showTax && <div>Tax (CGST 2.5% + SGST 2.5%): {form.currencySymbol} 18.50</div>}
                      </Box>
                    )}

                    {/* Grand Total Row */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 13.5 }}>
                      <span>GRAND TOTAL:</span>
                      <span>{form.currencySymbol} 370.00</span>
                    </Box>

                    {form.config.showTotalSavings && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 10, color: "#16A34A", fontWeight: 700, mt: 0.5 }}>
                        ★ You Saved {form.currencySymbol} 20.00 on this order! ★
                      </Typography>
                    )}

                    <Divider sx={{ my: 1.2, borderStyle: "dashed", borderColor: "#64748B" }} />

                    {/* Barcode Section */}
                    {form.config.showBarcode && (
                      <Box sx={{ my: 0.8 }}>
                        <Typography sx={{ fontFamily: "inherit", fontSize: 11, letterSpacing: "2.5px", fontWeight: 700 }}>
                          *TXN-20261026-0042*
                        </Typography>
                      </Box>
                    )}

                    {/* UPI QR Code */}
                    {form.config.showQrCode && (
                      <Box sx={{ my: 1, p: 1, border: "1px dashed #94A3B8", display: "inline-block", borderRadius: 1 }}>
                        <Typography sx={{ fontFamily: "inherit", fontSize: 10, color: "#64748B" }}>
                          [SCAN & PAY UPI QR CODE]
                        </Typography>
                      </Box>
                    )}

                    {/* Custom Footer Message */}
                    {form.config.showFooter && form.customFooterText && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 10.5, color: "#475569", mt: 0.8, fontStyle: "italic" }}>
                        {form.customFooterText}
                      </Typography>
                    )}

                    {form.termsConditions && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 8.5, color: "#94A3B8", mt: 0.6 }}>
                        {form.termsConditions}
                      </Typography>
                    )}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      textAlign: "center",
                      border: "1.5px solid #0F172A",
                      borderRadius: 1.5,
                      p: 1.5,
                      background: "#F8FAFC",
                    }}
                  >
                    {form.config.showStoreName && (
                      <Typography sx={{ fontFamily: "inherit", fontWeight: 800, fontSize: 11, color: "#64748B" }}>
                        {(form.storeName || "BIZCORE SUPERSTORE").toUpperCase()}
                      </Typography>
                    )}

                    {form.config.showItemName && (
                      <Typography sx={{ fontFamily: "inherit", fontWeight: 900, fontSize: 13, color: "#0F172A", my: 0.5 }}>
                        ORGANIC ALMOND 250G
                      </Typography>
                    )}

                    {form.config.showSku && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 9.5, color: "#64748B" }}>
                        SKU: PRD-ALM-250
                      </Typography>
                    )}

                    {form.config.showBarcode && (
                      <Box sx={{ my: 0.8 }}>
                        <Typography sx={{ fontFamily: "inherit", fontSize: 12, letterSpacing: "3px", fontWeight: 900 }}>
                          |||| | ||||| || ||||
                        </Typography>
                        <Typography sx={{ fontFamily: "inherit", fontSize: 8.5 }}>8901030999912</Typography>
                      </Box>
                    )}

                    {form.config.showMrp && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 10, color: "#94A3B8", textDecoration: "line-through" }}>
                        MRP: {form.currencySymbol} 260.00
                      </Typography>
                    )}

                    {form.config.showSalePrice && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 15, fontWeight: 900, color: "#0F172A" }}>
                        {form.currencySymbol} 240.00
                      </Typography>
                    )}

                    {form.config.showTaxInclusive && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 8.5, color: "#64748B" }}>
                        (Incl. of all taxes)
                      </Typography>
                    )}
                  </Box>
                )}
              </Paper>

              {/* Sample PDF Download from Inside Editor */}
              <Box sx={{ mt: 1.5, display: "flex", justifyContent: "center" }}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<PictureAsPdfIcon sx={{ fontSize: 16 }} />}
                  onClick={() =>
                    generatePdf({
                      ...form,
                      templateConfig: JSON.stringify({
                        ...form.config,
                        storeName: form.storeName,
                        storeAddress: form.storeAddress,
                        storePhone: form.storePhone,
                        storeEmail: form.storeEmail,
                        gstin: form.gstin,
                        tagline: form.tagline,
                        currencySymbol: form.currencySymbol,
                        fontSize: form.fontSize,
                        customFooterText: form.customFooterText,
                        termsConditions: form.termsConditions,
                      }),
                    })
                  }
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 12,
                    borderRadius: "8px",
                    color: "#059669",
                    borderColor: "#6EE7B7",
                    "&:hover": { borderColor: "#059669", background: "#ECFDF5" },
                  }}
                >
                  Download Sample PDF
                </Button>
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 2,
            background: "#fff",
            borderTop: "1px solid #E2E8F0",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <Typography sx={{ fontSize: 12, color: "#64748B" }}>
            * All store details and layout toggles will be saved dynamically to the database.
          </Typography>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Button
              onClick={() => setEditModalOpen(false)}
              variant="outlined"
              sx={{ textTransform: "none", borderRadius: "8px", color: "#64748B", borderColor: "#CBD5E1", fontWeight: 700 }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveStandard}
              disabled={saving}
              sx={{
                background: "#2563EB",
                fontWeight: 700,
                px: 3.5,
                borderRadius: "8px",
                textTransform: "none",
                "&:hover": { background: "#1D4ED8" },
              }}
            >
              {saving ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : "Save Template"}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* ── 8. PREVIEW DIALOG ─────────────────────────────────────────────────── */}
      <Dialog
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "18px" } }}
      >
        <DialogTitle sx={{ background: "#0F172A", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Live Template Preview
          </Typography>
          <IconButton onClick={() => setPreviewModalOpen(false)} sx={{ color: "#94A3B8" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3, background: "#F1F5F9", display: "flex", justifyContent: "center" }}>
          {selectedTemplate && (() => {
            let cfg = {};
            try {
              cfg = typeof selectedTemplate.config === "object"
                ? selectedTemplate.config
                : JSON.parse(selectedTemplate.templateConfig || "{}");
            } catch (_) {
              cfg = {};
            }
            const pStore = cfg.storeName || selectedTemplate.storeName || storeName || "BizCore SuperStore";
            const pAddress = cfg.storeAddress || "";
            const pPhone = cfg.storePhone || "";
            const pGstin = cfg.gstin || "";
            const pCurrency = cfg.currencySymbol || "Rs.";
            const pFooter = cfg.customFooterText || "";
            const pTerms = cfg.termsConditions || "";

            return (
              <Paper
                elevation={4}
                sx={{
                  width: selectedTemplate.paperWidth ? `${Math.min(selectedTemplate.paperWidth * 4.2, 420)}px` : "340px",
                  p: 2.5,
                  background: "#fff",
                  borderRadius: 1.5,
                  fontFamily: "'Courier New', Courier, monospace",
                  color: "#0F172A",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  border: "1px solid #E2E8F0",
                }}
              >
                {selectedTemplate.templateType === "INVOICE" ? (
                  <Box sx={{ textAlign: "center", fontSize: 13, lineHeight: 1.4 }}>
                    {cfg.showLogo && (
                      <Box sx={{ display: "inline-block", p: 0.6, border: "1px dashed #94A3B8", borderRadius: 1, mb: 1, fontSize: 10, color: "#64748B" }}>
                        [STORE LOGO]
                      </Box>
                    )}
                    {cfg.showStoreName !== false && (
                      <Typography sx={{ fontFamily: "inherit", fontWeight: 900, fontSize: 16 }}>
                        {pStore}
                      </Typography>
                    )}
                    {cfg.tagline && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 11, color: "#64748B", fontStyle: "italic" }}>
                        {cfg.tagline}
                      </Typography>
                    )}
                    {cfg.showAddress !== false && pAddress && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 11, color: "#475569" }}>
                        {pAddress}
                      </Typography>
                    )}
                    {cfg.showPhone !== false && pPhone && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 11, color: "#475569" }}>
                        Ph: {pPhone}
                      </Typography>
                    )}
                    {cfg.showGst !== false && pGstin && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 11, color: "#475569", fontWeight: 700 }}>
                        GSTIN: {pGstin}
                      </Typography>
                    )}
                    <Divider sx={{ my: 1.5, borderStyle: "dashed" }} />
                    <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 11, textAlign: "left" }}>
                      <span>Inv: #TXN-20261026-0042</span>
                      <span>26-Oct-2026 18:30</span>
                    </Box>
                    <Divider sx={{ my: 1.5, borderStyle: "dashed" }} />
                    <Box sx={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 11 }}>
                      <span style={{ flex: 2, textAlign: "left" }}>ITEM</span>
                      <span style={{ width: 40, textAlign: "center" }}>QTY</span>
                      {cfg.showRate && <span style={{ width: 50, textAlign: "right" }}>RATE</span>}
                      <span style={{ width: 60, textAlign: "right" }}>AMT</span>
                    </Box>
                    <Box sx={{ my: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 11, py: 0.3 }}>
                        <span style={{ flex: 2, textAlign: "left" }}>Organic Almond 250g</span>
                        <span style={{ width: 40, textAlign: "center" }}>1</span>
                        {cfg.showRate && <span style={{ width: 50, textAlign: "right" }}>240.00</span>}
                        <span style={{ width: 60, textAlign: "right" }}>240.00</span>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 11, py: 0.3 }}>
                        <span style={{ flex: 2, textAlign: "left" }}>Fresh Cow Milk 1L</span>
                        <span style={{ width: 40, textAlign: "center" }}>2</span>
                        {cfg.showRate && <span style={{ width: 50, textAlign: "right" }}>65.00</span>}
                        <span style={{ width: 60, textAlign: "right" }}>130.00</span>
                      </Box>
                    </Box>
                    <Divider sx={{ my: 1.5, borderStyle: "dashed" }} />
                    <Box sx={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 14 }}>
                      <span>GRAND TOTAL:</span>
                      <span>{pCurrency} 370.00</span>
                    </Box>
                    <Divider sx={{ my: 1.5, borderStyle: "dashed" }} />
                    {cfg.showBarcode !== false && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 9.5, letterSpacing: "2px", fontWeight: 700 }}>
                        *TXN-20261026-0042*
                      </Typography>
                    )}
                    {cfg.showFooter !== false && pFooter && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 10, color: "#64748B", mt: 1, fontStyle: "italic" }}>
                        {pFooter}
                      </Typography>
                    )}
                    {pTerms && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 8.5, color: "#94A3B8", mt: 0.6 }}>
                        {pTerms}
                      </Typography>
                    )}
                  </Box>
                ) : (
                  <Box sx={{ textAlign: "center", border: "1.5px solid #0F172A", borderRadius: 1.5, p: 1.5, background: "#F8FAFC" }}>
                    {cfg.showStoreName !== false && (
                      <Typography sx={{ fontFamily: "inherit", fontWeight: 800, fontSize: 11, color: "#64748B" }}>
                        {pStore.toUpperCase()}
                      </Typography>
                    )}
                    {cfg.showItemName !== false && (
                      <Typography sx={{ fontFamily: "inherit", fontWeight: 900, fontSize: 14, color: "#0F172A", my: 0.5 }}>
                        ORGANIC ALMOND 250G
                      </Typography>
                    )}
                    {cfg.showSku !== false && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 10, color: "#64748B" }}>
                        SKU: PRD-ALM-250
                      </Typography>
                    )}
                    {cfg.showBarcode !== false && (
                      <Box sx={{ my: 1 }}>
                        <Typography sx={{ fontFamily: "inherit", fontSize: 10, letterSpacing: "3px", fontWeight: 900 }}>
                          |||| | ||||| || ||||
                        </Typography>
                        <Typography sx={{ fontFamily: "inherit", fontSize: 8 }}>8901030999912</Typography>
                      </Box>
                    )}
                    {cfg.showSalePrice !== false && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 15, fontWeight: 900, color: "#0F172A" }}>
                        {pCurrency} 240.00
                      </Typography>
                    )}
                    {cfg.showTaxInclusive !== false && (
                      <Typography sx={{ fontFamily: "inherit", fontSize: 8, color: "#64748B" }}>
                        (Incl. of all taxes)
                      </Typography>
                    )}
                  </Box>
                )}
              </Paper>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ p: 2, background: "#fff", borderTop: "1px solid #E2E8F0" }}>
          <Button
            startIcon={<PictureAsPdfIcon />}
            onClick={() => selectedTemplate && generatePdf(selectedTemplate)}
            sx={{ textTransform: "none", color: "#059669", fontWeight: 700 }}
          >
            Download PDF
          </Button>
          <Button
            startIcon={<PrintIcon />}
            variant="contained"
            onClick={() => window.print()}
            sx={{ background: "#2563EB", textTransform: "none", fontWeight: 700 }}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
