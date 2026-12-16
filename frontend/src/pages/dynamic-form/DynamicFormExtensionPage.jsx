import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Tooltip,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  InputAdornment,
  Switch,
  FormControlLabel,
  Snackbar,
  Alert,
} from "@mui/material";

// Icons
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import HistoryIcon from "@mui/icons-material/History";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import SaveIcon from "@mui/icons-material/Save";
import PublishIcon from "@mui/icons-material/Publish";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import LayersIcon from "@mui/icons-material/Layers";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import NumbersIcon from "@mui/icons-material/Numbers";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowDropDownCircleIcon from "@mui/icons-material/ArrowDropDownCircle";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DrawIcon from "@mui/icons-material/Draw";
import StarRateIcon from "@mui/icons-material/StarRate";
import FunctionsIcon from "@mui/icons-material/Functions";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import DynamicFormIcon from "@mui/icons-material/DynamicForm";
import CloseIcon from "@mui/icons-material/Close";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import RuleIcon from "@mui/icons-material/Rule";

import DynamicFieldRenderer from "../../components/dynamic-form/DynamicFieldRenderer";
import {
  getDashboardStats,
  getExtensions,
  getExtensionById,
  createExtension,
  updateExtension,
  deleteExtension,
  cloneExtension,
  validateExtension,
  publishExtension,
  unpublishExtension,
  getVersions,
  rollbackVersion,
  getAvailableModules,
} from "../../api/dynamicFormApi";

// ─── Field Library Catalog Definition ────────────────────────────────────────

const FIELD_PALETTE = [
  {
    category: "Basic Elements",
    items: [
      { type: "TEXT", label: "Single Line Text", icon: <TextFieldsIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "TEXTAREA", label: "Multi Line Text", icon: <TextFieldsIcon sx={{ fontSize: 16 }} />, defaultWidth: "100%" },
      { type: "NUMBER", label: "Number", icon: <NumbersIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "DECIMAL", label: "Decimal", icon: <NumbersIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "CURRENCY", label: "Currency ($/₹)", icon: <AttachMoneyIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "EMAIL", label: "Email Address", icon: <EmailIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "PHONE", label: "Phone Number", icon: <PhoneIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "URL", label: "Web URL", icon: <TextFieldsIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "PASSWORD", label: "Password", icon: <TextFieldsIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
    ],
  },
  {
    category: "Selection Elements",
    items: [
      {
        type: "DROPDOWN",
        label: "Dropdown Select",
        icon: <ArrowDropDownCircleIcon sx={{ fontSize: 16 }} />,
        defaultWidth: "50%",
        defaultOptions: [
          { optionLabel: "Option 1", optionValue: "OPT_1", colorCode: "#2563EB" },
          { optionLabel: "Option 2", optionValue: "OPT_2", colorCode: "#059669" },
        ],
      },
      {
        type: "MULTI_SELECT",
        label: "Multi Select",
        icon: <CheckBoxIcon sx={{ fontSize: 16 }} />,
        defaultWidth: "50%",
        defaultOptions: [
          { optionLabel: "Choice A", optionValue: "A" },
          { optionLabel: "Choice B", optionValue: "B" },
        ],
      },
      {
        type: "RADIO",
        label: "Radio Buttons",
        icon: <RadioButtonCheckedIcon sx={{ fontSize: 16 }} />,
        defaultWidth: "50%",
        defaultOptions: [
          { optionLabel: "Yes", optionValue: "YES" },
          { optionLabel: "No", optionValue: "NO" },
        ],
      },
      { type: "CHECKBOX", label: "Single Checkbox", icon: <CheckBoxIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "TOGGLE", label: "Toggle Switch", icon: <ToggleOnIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
    ],
  },
  {
    category: "Date & Time",
    items: [
      { type: "DATE", label: "Date Picker", icon: <CalendarMonthIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "TIME", label: "Time Picker", icon: <AccessTimeIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "DATETIME", label: "Date & Time", icon: <CalendarMonthIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "DATE_RANGE", label: "Date Range", icon: <CalendarMonthIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
    ],
  },
  {
    category: "Advanced Elements",
    items: [
      { type: "FILE_UPLOAD", label: "File Document Upload", icon: <CloudUploadIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "IMAGE_UPLOAD", label: "Photo / Image Upload", icon: <CloudUploadIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "SIGNATURE", label: "E-Signature Pad", icon: <DrawIcon sx={{ fontSize: 16 }} />, defaultWidth: "100%" },
      { type: "PERCENTAGE", label: "Percentage (%)", icon: <NumbersIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "RATING", label: "Star Rating", icon: <StarRateIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "FORMULA", label: "Calculated Formula", icon: <FunctionsIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "LOOKUP", label: "Entity Lookup", icon: <LayersIcon sx={{ fontSize: 16 }} />, defaultWidth: "50%" },
      { type: "RICH_TEXT", label: "Rich Text Note", icon: <TextFieldsIcon sx={{ fontSize: 16 }} />, defaultWidth: "100%" },
    ],
  },
  {
    category: "Layout Elements",
    items: [
      { type: "HEADING", label: "Section Sub-Heading", icon: <ViewColumnIcon sx={{ fontSize: 16 }} />, defaultWidth: "100%" },
      { type: "DIVIDER", label: "Visual Divider", icon: <ViewColumnIcon sx={{ fontSize: 16 }} />, defaultWidth: "100%" },
      { type: "DESCRIPTION", label: "Notice / Description Card", icon: <ViewColumnIcon sx={{ fontSize: 16 }} />, defaultWidth: "100%" },
    ],
  },
];

const DEFAULT_MODULES = [
  {
    moduleId: "customer",
    moduleName: "Customer",
    category: "CRM",
    supportedForms: [{ formKey: "customer_form", formName: "Customer Master Intake", entityName: "Customer" }],
  },
  {
    moduleId: "supplier",
    moduleName: "Supplier",
    category: "Procurement",
    supportedForms: [{ formKey: "supplier_form", formName: "Supplier Profile Form", entityName: "Supplier" }],
  },
  {
    moduleId: "product",
    moduleName: "Product",
    category: "Inventory",
    supportedForms: [{ formKey: "product_form", formName: "Product Specification Form", entityName: "Product" }],
  },
  {
    moduleId: "employee",
    moduleName: "Employee",
    category: "HRMS",
    supportedForms: [{ formKey: "employee_form", formName: "Employee Profile Form", entityName: "Employee" }],
  },
  {
    moduleId: "procurement",
    moduleName: "Procurement",
    category: "Procurement",
    supportedForms: [{ formKey: "po_form", formName: "Purchase Order Form", entityName: "PurchaseOrder" }],
  },
  {
    moduleId: "sales",
    moduleName: "Sales",
    category: "Sales",
    supportedForms: [{ formKey: "so_form", formName: "Sales Order Entry", entityName: "SalesOrder" }],
  },
  {
    moduleId: "inventory",
    moduleName: "Inventory",
    category: "Inventory",
    supportedForms: [{ formKey: "inv_form", formName: "Stock Movement Form", entityName: "StockItem" }],
  },
  {
    moduleId: "service_management",
    moduleName: "Service Management",
    category: "Service",
    supportedForms: [{ formKey: "service_form", formName: "Service Ticket Form", entityName: "ServiceTicket" }],
  },
  {
    moduleId: "work_order",
    moduleName: "Work Order",
    category: "Manufacturing",
    supportedForms: [{ formKey: "wo_form", formName: "Work Order Ticket", entityName: "WorkOrder" }],
  },
  {
    moduleId: "crm",
    moduleName: "CRM",
    category: "CRM",
    supportedForms: [{ formKey: "lead_form", formName: "Lead Capture Form", entityName: "Lead" }],
  },
  {
    moduleId: "hrms",
    moduleName: "HRMS",
    category: "HRMS",
    supportedForms: [{ formKey: "hrms_form", formName: "Personnel Record Form", entityName: "Employee" }],
  },
];

export default function DynamicFormExtensionPage() {
  // Navigation / View states
  const [view, setView] = useState("dashboard"); // "dashboard", "builder"
  const [activeTab, setActiveTab] = useState("builder"); // "builder", "preview", "rules", "settings", "history"

  // Data states
  const [stats, setStats] = useState({
    totalExtensions: 0,
    publishedExtensions: 0,
    draftExtensions: 0,
    totalCustomFields: 0,
    activeModules: 0,
    recentlyUpdated: null,
  });
  const [extensions, setExtensions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modulesList, setModulesList] = useState(DEFAULT_MODULES);

  // Filtering & Pagination
  const [search, setSearch] = useState("");
  const [selectedModule, setSelectedModule] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  // Create Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    extensionName: "",
    extensionCode: "",
    description: "",
    targetModule: "Customer",
    targetEntity: "Customer",
    targetForm: "Customer Master Intake",
    extensionCategory: "General",
    status: "DRAFT",
  });
  const [creating, setCreating] = useState(false);

  // Active Builder State
  const [currentExtension, setCurrentExtension] = useState(null);
  const [selectedField, setSelectedField] = useState(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Versions state
  const [versionsList, setVersionsList] = useState([]);
  const [versionsLoading, setVersionsLoading] = useState(false);

  // Preview form interactive state
  const [previewValues, setPreviewValues] = useState({});

  // Notification Toast
  const [toast, setToast] = useState({ open: false, msg: "", severity: "info" });
  const showToast = (msg, severity = "success") => setToast({ open: true, msg, severity });

  // ─── Fetch Dashboard & Modules ─────────────────────────────────────────────

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, extData, modData] = await Promise.all([
        getDashboardStats().catch(() => ({})),
        getExtensions({ search, module: selectedModule, status: selectedStatus }).catch(() => ({ content: [] })),
        getAvailableModules().catch(() => []),
      ]);

      if (statsData) setStats(statsData);
      setExtensions(extData.content || (Array.isArray(extData) ? extData : []));
      if (modData && Array.isArray(modData) && modData.length > 0) {
        setModulesList(modData);
      }
    } catch (err) {
      showToast("Failed to load dynamic form data: " + (err.message || ""), "error");
    } finally {
      setLoading(false);
    }
  }, [search, selectedModule, selectedStatus]);

  useEffect(() => {
    if (view === "dashboard") {
      loadDashboardData();
    }
  }, [view, loadDashboardData]);

  // ─── Handlers: Intake / Create ─────────────────────────────────────────────

  const handleOpenCreateModal = () => {
    const defaultMod = modulesList.length > 0 ? modulesList[0] : null;
    const defaultForm = defaultMod?.supportedForms?.[0];

    setCreateForm({
      extensionName: "",
      extensionCode: `EXT-${(defaultMod?.moduleName || "CUST").toUpperCase().substring(0, 4)}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      description: "",
      targetModule: defaultMod?.moduleName || "Customer",
      targetEntity: defaultForm?.entityName || "Customer",
      targetForm: defaultForm?.formName || "Customer Master Intake",
      extensionCategory: "General",
      status: "DRAFT",
    });
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = async () => {
    if (!createForm.extensionName.trim()) {
      showToast("Please enter an Extension Name", "error");
      return;
    }
    setCreating(true);
    try {
      const created = await createExtension({
        ...createForm,
        sections: [
          {
            sectionCode: "SEC_CUSTOM_1",
            sectionName: "Custom Extension Fields",
            description: "Additional dynamic fields configured for " + createForm.targetForm,
            columnLayout: "2-column",
            collapsible: true,
            defaultExpanded: true,
            fields: [],
          },
        ],
        rules: [],
      });
      showToast("Dynamic Form Extension created successfully!");
      setCreateModalOpen(false);
      openBuilder(created.id);
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to create extension", "error");
    } finally {
      setCreating(false);
    }
  };

  // ─── Builder Flow ──────────────────────────────────────────────────────────

  const openBuilder = async (id) => {
    setLoading(true);
    try {
      const full = await getExtensionById(id);
      setCurrentExtension(full);
      setSelectedField(full.fields?.[0] || null);
      setPreviewValues({});
      setView("builder");
      setActiveTab("builder");
    } catch (err) {
      showToast("Failed to load extension builder: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!currentExtension) return;
    setSavingDraft(true);
    try {
      const updated = await updateExtension(currentExtension.id, currentExtension);
      setCurrentExtension(updated);
      showToast("Draft saved successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to save draft", "error");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleValidate = async () => {
    if (!currentExtension) return;
    try {
      const res = await validateExtension(currentExtension.id);
      if (res.valid) {
        showToast("Validation passed! Form is valid and ready to publish.", "success");
      } else {
        showToast("Validation failed: " + res.errors.join("; "), "error");
      }
    } catch (err) {
      showToast("Validation failed: " + err.message, "error");
    }
  };

  const handlePublish = async () => {
    if (!currentExtension) return;
    setPublishing(true);
    try {
      // Save current changes first
      await updateExtension(currentExtension.id, currentExtension);
      const published = await publishExtension(currentExtension.id);
      setCurrentExtension(published);
      showToast(`Extension ${published.extensionCode} published successfully as v${published.currentVersion}!`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to publish", "error");
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!currentExtension) return;
    try {
      const unpublished = await unpublishExtension(currentExtension.id);
      setCurrentExtension(unpublished);
      showToast("Extension deactivated / unpublished", "info");
    } catch (err) {
      showToast("Failed to unpublish: " + err.message, "error");
    }
  };

  const handleClone = async (id) => {
    try {
      const cloned = await cloneExtension(id);
      showToast(`Cloned extension created: ${cloned.extensionCode}`);
      loadDashboardData();
    } catch (err) {
      showToast("Failed to clone: " + err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to archive this dynamic form extension?")) return;
    try {
      await deleteExtension(id);
      showToast("Extension archived successfully");
      loadDashboardData();
    } catch (err) {
      showToast("Failed to delete: " + err.message, "error");
    }
  };

  // ─── Field & Section Canvas Manipulation ───────────────────────────────────

  const addFieldToSection = (sectionIndex, fieldItem) => {
    if (!currentExtension) return;

    const key = (fieldItem.label.toLowerCase().replace(/[^a-z0-9]/g, "_") + "_" + Math.floor(100 + Math.random() * 900)).replace(/_+/g, "_");
    const newField = {
      id: Date.now(),
      fieldKey: key,
      fieldLabel: fieldItem.label,
      fieldType: fieldItem.type,
      placeholder: `Enter ${fieldItem.label}...`,
      helpText: "",
      description: "",
      defaultValue: "",
      fieldWidth: fieldItem.defaultWidth || "50%",
      required: false,
      uniqueField: false,
      readOnly: false,
      disabled: false,
      hidden: false,
      options: fieldItem.defaultOptions ? [...fieldItem.defaultOptions] : [],
      optionsJson: fieldItem.defaultOptions ? JSON.stringify(fieldItem.defaultOptions) : "",
      formulaExpression: "",
      lookupTarget: "",
    };

    const nextSections = [...(currentExtension.sections || [])];
    if (nextSections[sectionIndex]) {
      nextSections[sectionIndex].fields = [...(nextSections[sectionIndex].fields || []), newField];
    }

    const allFields = nextSections.flatMap((s) => s.fields || []);
    setCurrentExtension({ ...currentExtension, sections: nextSections, fields: allFields });
    setSelectedField(newField);
    showToast(`Added '${fieldItem.label}' field`);
  };

  const addSection = () => {
    if (!currentExtension) return;
    const num = (currentExtension.sections?.length || 0) + 1;
    const newSec = {
      id: Date.now(),
      sectionCode: `SEC_${num}_${Date.now()}`,
      sectionName: `Custom Section ${num}`,
      description: "Additional details section",
      columnLayout: "2-column",
      collapsible: true,
      defaultExpanded: true,
      fields: [],
    };
    const nextSections = [...(currentExtension.sections || []), newSec];
    setCurrentExtension({ ...currentExtension, sections: nextSections });
    showToast(`Added new section: Custom Section ${num}`);
  };

  const updateSectionMeta = (secIndex, patch) => {
    const nextSections = [...(currentExtension.sections || [])];
    nextSections[secIndex] = { ...nextSections[secIndex], ...patch };
    setCurrentExtension({ ...currentExtension, sections: nextSections });
  };

  const removeSection = (secIndex) => {
    if (!window.confirm("Remove this section and all fields inside it?")) return;
    const nextSections = [...currentExtension.sections];
    nextSections.splice(secIndex, 1);
    const allFields = nextSections.flatMap((s) => s.fields || []);
    setCurrentExtension({ ...currentExtension, sections: nextSections, fields: allFields });
    setSelectedField(null);
  };

  const moveSection = (secIndex, direction) => {
    const next = [...currentExtension.sections];
    const target = secIndex + direction;
    if (target < 0 || target >= next.length) return;
    const temp = next[secIndex];
    next[secIndex] = next[target];
    next[target] = temp;
    setCurrentExtension({ ...currentExtension, sections: next });
  };

  const updateSelectedField = (patch) => {
    if (!selectedField || !currentExtension) return;
    const updated = { ...selectedField, ...patch };
    setSelectedField(updated);

    const nextSections = currentExtension.sections.map((sec) => ({
      ...sec,
      fields: (sec.fields || []).map((f) => (f.id === selectedField.id || f.fieldKey === selectedField.fieldKey ? updated : f)),
    }));
    const allFields = nextSections.flatMap((s) => s.fields || []);
    setCurrentExtension({ ...currentExtension, sections: nextSections, fields: allFields });
  };

  const removeField = (fieldId) => {
    const nextSections = currentExtension.sections.map((sec) => ({
      ...sec,
      fields: (sec.fields || []).filter((f) => f.id !== fieldId),
    }));
    const allFields = nextSections.flatMap((s) => s.fields || []);
    setCurrentExtension({ ...currentExtension, sections: nextSections, fields: allFields });
    if (selectedField?.id === fieldId) {
      setSelectedField(null);
    }
  };

  const duplicateField = (fieldToDup, secIndex) => {
    const dup = {
      ...fieldToDup,
      id: Date.now(),
      fieldKey: fieldToDup.fieldKey + "_copy",
      fieldLabel: fieldToDup.fieldLabel + " (Copy)",
    };
    const nextSections = [...currentExtension.sections];
    nextSections[secIndex].fields.push(dup);
    const allFields = nextSections.flatMap((s) => s.fields || []);
    setCurrentExtension({ ...currentExtension, sections: nextSections, fields: allFields });
    setSelectedField(dup);
    showToast(`Duplicated field: ${dup.fieldLabel}`);
  };

  // ─── Render: Master Router (Dashboard vs Builder) ──────────────────────────

  return (
    <Box className="tms-root" sx={{ p: { xs: 2, sm: 3 }, width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>
      {view === "dashboard" ? (
        renderDashboardView({
          stats,
          extensions,
          loading,
          search,
          setSearch,
          selectedModule,
          setSelectedModule,
          selectedStatus,
          setSelectedStatus,
          modulesList,
          handleOpenCreateModal,
          openBuilder,
          handleClone,
          handleDelete,
        })
      ) : (
        renderBuilderView({
          currentExtension,
          setCurrentExtension,
          activeTab,
          setActiveTab,
          selectedField,
          setSelectedField,
          savingDraft,
          handleSaveDraft,
          handleValidate,
          publishing,
          handlePublish,
          handleUnpublish,
          setView,
          addFieldToSection,
          addSection,
          updateSectionMeta,
          removeSection,
          moveSection,
          updateSelectedField,
          removeField,
          duplicateField,
          previewValues,
          setPreviewValues,
          versionsList,
          setVersionsList,
          versionsLoading,
          setVersionsLoading,
          showToast,
        })
      )}

      {/* Guided Create Extension Intake Modal (560px Standard) */}
      <Dialog
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        maxWidth="sm"
        PaperProps={{
          className: "tms-modal-paper-form",
          sx: { maxWidth: "560px !important", width: "100% !important", borderRadius: "18px !important" },
        }}
      >
        <DialogTitle
          sx={{
            background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)",
            color: "#fff",
            p: 2.2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <DynamicFormIcon sx={{ fontSize: 22 }} />
            <Box>
              <Typography sx={{ fontSize: 16.5, fontWeight: 800 }}>Create Dynamic Form Extension</Typography>
              <Typography sx={{ fontSize: 11.5, color: "rgba(255,255,255,0.75)" }}>
                Extend existing CRM application forms with custom metadata-driven fields
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => setCreateModalOpen(false)} sx={{ color: "rgba(255,255,255,0.7)" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3, background: "#F8FAFC" }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
              mt: 1,
            }}
          >
            {/* Extension Name */}
            <Box sx={{ gridColumn: "span 2" }}>
              <Typography sx={formLabelSx}>Extension Name *</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Customer KYC & Compliance Extension"
                value={createForm.extensionName}
                onChange={(e) => setCreateForm({ ...createForm, extensionName: e.target.value })}
                sx={formInputSx}
              />
            </Box>

            {/* Target Module */}
            <Box>
              <Typography sx={formLabelSx}>Target Module *</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={createForm.targetModule}
                  onChange={(e) => {
                    const modName = e.target.value;
                    const mod = modulesList.find((m) => m.moduleName === modName);
                    const firstForm = mod?.supportedForms?.[0];
                    setCreateForm({
                      ...createForm,
                      targetModule: modName,
                      targetEntity: firstForm?.entityName || modName,
                      targetForm: firstForm?.formName || `${modName} Master Form`,
                    });
                  }}
                  sx={formInputSx}
                >
                  {modulesList.map((m) => (
                    <MenuItem key={m.moduleId || m.moduleName} value={m.moduleName}>
                      {m.moduleName} {m.category ? `(${m.category})` : ""}
                    </MenuItem>
                  ))}
                  {!modulesList.some((m) => m.moduleName === createForm.targetModule) && (
                    <MenuItem key="fallback-module" value={createForm.targetModule}>
                      {createForm.targetModule}
                    </MenuItem>
                  )}
                </Select>
              </FormControl>
            </Box>

            {/* Target Form / Screen */}
            <Box>
              <Typography sx={formLabelSx}>Target Form / Screen *</Typography>
              {(() => {
                const currentMod = modulesList.find((m) => m.moduleName === createForm.targetModule);
                const forms = currentMod?.supportedForms || [];
                return forms.length > 0 ? (
                  <FormControl fullWidth size="small">
                    <Select
                      value={createForm.targetForm}
                      onChange={(e) => {
                        const form = forms.find((f) => f.formName === e.target.value);
                        setCreateForm({
                          ...createForm,
                          targetForm: e.target.value,
                          targetEntity: form?.entityName || createForm.targetEntity,
                        });
                      }}
                      sx={formInputSx}
                    >
                      {forms.map((f) => (
                        <MenuItem key={f.formKey || f.formName} value={f.formName}>
                          {f.formName}
                        </MenuItem>
                      ))}
                      {!forms.some((f) => f.formName === createForm.targetForm) && (
                        <MenuItem key="fallback-form" value={createForm.targetForm}>
                          {createForm.targetForm}
                        </MenuItem>
                      )}
                    </Select>
                  </FormControl>
                ) : (
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="e.g. Master Intake Form"
                    value={createForm.targetForm}
                    onChange={(e) => setCreateForm({ ...createForm, targetForm: e.target.value })}
                    sx={formInputSx}
                  />
                );
              })()}
            </Box>

            {/* Target Entity */}
            <Box>
              <Typography sx={formLabelSx}>Target Entity Model</Typography>
              <TextField
                fullWidth
                size="small"
                value={createForm.targetEntity}
                onChange={(e) => setCreateForm({ ...createForm, targetEntity: e.target.value })}
                sx={formInputSx}
              />
            </Box>

            {/* Extension Category */}
            <Box>
              <Typography sx={formLabelSx}>Category</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={createForm.extensionCategory}
                  onChange={(e) => setCreateForm({ ...createForm, extensionCategory: e.target.value })}
                  sx={formInputSx}
                >
                  <MenuItem value="General">General</MenuItem>
                  <MenuItem value="Compliance">Compliance & Legal</MenuItem>
                  <MenuItem value="Financial">Financial & Tax</MenuItem>
                  <MenuItem value="Operations">Operations</MenuItem>
                  <MenuItem value="Custom">Custom Integration</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Extension Code (Auto-generated unique) */}
            <Box sx={{ gridColumn: "span 2" }}>
              <Typography sx={formLabelSx}>Extension Code (Unique Identifier)</Typography>
              <TextField
                fullWidth
                size="small"
                disabled
                value={createForm.extensionCode}
                sx={formInputSx}
                helperText="Auto-generated unique API identifier"
              />
            </Box>

            {/* Description */}
            <Box sx={{ gridColumn: "span 2" }}>
              <Typography sx={formLabelSx}>Description & Scope</Typography>
              <TextField
                multiline
                rows={2}
                fullWidth
                size="small"
                placeholder="Explain the business purpose and field requirements of this form extension..."
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                sx={formInputSx}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, background: "#fff", borderTop: "1px solid #E2E8F0" }}>
          <Button onClick={() => setCreateModalOpen(false)} sx={{ textTransform: "none", color: "#64748B" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateSubmit}
            disabled={creating}
            startIcon={creating ? <CircularProgress size={16} /> : <AddIcon />}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)",
              fontWeight: 700,
              px: 2.5,
            }}
          >
            {creating ? "Creating..." : "Launch Form Builder →"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Alert Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} sx={{ borderRadius: "10px", boxShadow: "0 4px 16px rgba(0,0,0,0.15)" }}>
          {toast.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// ─── Sub-View 1: Enterprise Dashboard ────────────────────────────────────────

function renderDashboardView({
  stats,
  extensions,
  loading,
  search,
  setSearch,
  selectedModule,
  setSelectedModule,
  selectedStatus,
  setSelectedStatus,
  modulesList,
  handleOpenCreateModal,
  openBuilder,
  handleClone,
  handleDelete,
}) {
  return (
    <>
      {/* Aurora Master Banner */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #090D1A 0%, #172554 45%, #1E40AF 75%, #2563EB 100%)",
          borderRadius: "20px",
          p: { xs: 2.5, sm: 3.5 },
          color: "#fff",
          mb: 3,
          boxShadow: "0 12px 35px rgba(30,58,138,0.28)",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          "&::after": {
            content: '""',
            position: "absolute",
            top: -60,
            right: -60,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(96,165,250,0.25) 0%, transparent 70%)",
            pointerEvents: "none",
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2.2 }}>
          <Box
            sx={{
              width: 58,
              height: 58,
              borderRadius: "16px",
              background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 100%)",
              backdropFilter: "blur(12px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1.5px solid rgba(255,255,255,0.25)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
            }}
          >
            <DynamicFormIcon sx={{ fontSize: 34, color: "#60A5FA" }} />
          </Box>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, flexWrap: "wrap" }}>
              <Typography sx={{ fontSize: 23, fontWeight: 900, letterSpacing: "-0.02em" }}>
                Dynamic Form Extension Engine
              </Typography>
              <Chip
                label="Enterprise SaaS v2.0"
                size="small"
                sx={{
                  height: 22,
                  fontSize: 10.5,
                  fontWeight: 800,
                  background: "rgba(255,255,255,0.15)",
                  color: "#93C5FD",
                  border: "1px solid rgba(147,197,253,0.3)",
                }}
              />
            </Box>
            <Typography sx={{ fontSize: 13, color: "rgba(255,255,255,0.85)", mt: 0.4 }}>
              Design, customize and dynamically extend all BizCore application forms with custom fields, conditional logic and runtime integration
            </Typography>

            {/* Quick feature badges in banner */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 1.2, flexWrap: "wrap" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, fontSize: 11, color: "rgba(255,255,255,0.85)", fontWeight: 700 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: "#34D399" }} />
                Cross-Module Discovery
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, fontSize: 11, color: "rgba(255,255,255,0.85)", fontWeight: 700 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: "#60A5FA" }} />
                Zero Schema Alterations
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, fontSize: 11, color: "rgba(255,255,255,0.85)", fontWeight: 700 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", background: "#FBBF24" }} />
                Reactive Conditional Engine
              </Box>
            </Box>
          </Box>
        </Box>

        <Button
          variant="contained"
          onClick={handleOpenCreateModal}
          startIcon={<AddIcon />}
          sx={{
            background: "#ffffff",
            color: "#1E3A8A",
            fontWeight: 800,
            textTransform: "none",
            borderRadius: "11px",
            px: 2.8,
            py: 1.2,
            boxShadow: "0 6px 20px rgba(0,0,0,0.18)",
            transition: "all 0.2s ease",
            "&:hover": { background: "#F8FAFC", transform: "translateY(-2px)", boxShadow: "0 8px 25px rgba(0,0,0,0.22)" },
          }}
        >
          Create Dynamic Extension
        </Button>
      </Box>

      {/* 6 Colorful KPI Ribbon Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", lg: "repeat(6, 1fr)" },
          gap: 2,
          mb: 3,
        }}
      >
        <KpiCard
          label="Total Extensions"
          value={stats.totalExtensions}
          subtext="100% of configured forms"
          gradient="linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)"
          shadow="0 4px 20px rgba(30,58,138,0.30)"
          icon={<DynamicFormIcon sx={{ fontSize: 20 }} />}
        />
        <KpiCard
          label="Published"
          value={stats.publishedExtensions}
          subtext="Active in runtime forms"
          gradient="linear-gradient(135deg, #065F46 0%, #059669 100%)"
          shadow="0 4px 20px rgba(5,150,105,0.28)"
          icon={<CheckCircleOutlineIcon sx={{ fontSize: 20 }} />}
        />
        <KpiCard
          label="Drafts"
          value={stats.draftExtensions}
          subtext="Pending validation"
          gradient="linear-gradient(135deg, #D97706 0%, #F59E0B 100%)"
          shadow="0 4px 20px rgba(217,119,6,0.28)"
          icon={<EditIcon sx={{ fontSize: 20 }} />}
        />
        <KpiCard
          label="Custom Fields"
          value={stats.totalCustomFields}
          subtext="Dynamic attributes"
          gradient="linear-gradient(135deg, #334155 0%, #475569 100%)"
          shadow="0 4px 20px rgba(51,65,85,0.28)"
          icon={<TextFieldsIcon sx={{ fontSize: 20 }} />}
        />
        <KpiCard
          label="Active Modules"
          value={stats.activeModules}
          subtext="Connected screen targets"
          gradient="linear-gradient(135deg, #991B1B 0%, #DC2626 100%)"
          shadow="0 4px 20px rgba(220,38,38,0.28)"
          icon={<LayersIcon sx={{ fontSize: 20 }} />}
        />
        <KpiCard
          label="Engine Status"
          value="OPERATIONAL"
          subtext="Hot-reload reactive"
          gradient="linear-gradient(135deg, #0369A1 0%, #0EA5E9 100%)"
          shadow="0 4px 20px rgba(14,165,233,0.28)"
          icon={<CheckCircleOutlineIcon sx={{ fontSize: 20 }} />}
          isStatus
        />
      </Box>

      {/* Filter and Action Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: "14px",
          border: "1px solid #E2E8F0",
          background: "#fff",
          mb: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1, minWidth: 260 }}>
          <TextField
            size="small"
            placeholder="Search by code, extension name, module, form..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#94A3B8", fontSize: 19 }} />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: "100%", sm: 340 }, ...formInputSx }}
          />

          {/* Module Filter */}
          <FormControl size="small" sx={{ width: 170 }}>
            <Select value={selectedModule} onChange={(e) => setSelectedModule(e.target.value)} sx={formInputSx}>
              <MenuItem value="ALL">All Modules</MenuItem>
              {modulesList.map((m) => (
                <MenuItem key={m.moduleId} value={m.moduleName}>
                  {m.moduleName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Status Filter */}
          <FormControl size="small" sx={{ width: 140 }}>
            <Select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} sx={formInputSx}>
              <MenuItem value="ALL">All Status</MenuItem>
              <MenuItem value="PUBLISHED">Published</MenuItem>
              <MenuItem value="DRAFT">Draft</MenuItem>
              <MenuItem value="INACTIVE">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Typography sx={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>
          Showing {extensions.length} extensions
        </Typography>
      </Paper>

      {/* Extensions Listing Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: "14px",
          border: "1px solid #E2E8F0",
          background: "#fff",
          overflow: "hidden",
        }}
      >
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
            <CircularProgress size={32} />
          </Box>
        ) : extensions.length === 0 ? (
          <Box sx={{ p: 7, textAlign: "center", background: "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)" }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: "18px",
                background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
                border: "1.5px solid #BFDBFE",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
                boxShadow: "0 6px 18px rgba(37,99,235,0.12)",
              }}
            >
              <DynamicFormIcon sx={{ fontSize: 32, color: "#2563EB" }} />
            </Box>
            <Typography sx={{ fontSize: 17, fontWeight: 800, color: "#0F172A" }}>
              No Dynamic Form Extensions Found
            </Typography>
            <Typography sx={{ fontSize: 13, color: "#64748B", mt: 0.6, mb: 2.5, maxWidth: 460, mx: "auto" }}>
              Extend any existing module form with custom fields, layouts, and conditional logic. Get started by creating your first extension!
            </Typography>
            <Button
              variant="contained"
              onClick={handleOpenCreateModal}
              startIcon={<AddIcon />}
              sx={{
                textTransform: "none",
                borderRadius: "10px",
                background: "linear-gradient(135deg,#1E40AF,#2563EB)",
                fontWeight: 800,
                px: 3,
                py: 1,
                boxShadow: "0 4px 14px rgba(37,99,235,0.3)",
                "&:hover": { background: "linear-gradient(135deg,#1D4ED8,#1E3A8A)", transform: "translateY(-1px)" },
              }}
            >
              Create First Extension
            </Button>
          </Box>
        ) : (
          <Table size="small">
            <TableHead sx={{ background: "#F8FAFC" }}>
              <TableRow>
                <TableCell sx={tableHdrSx}>Extension</TableCell>
                <TableCell sx={tableHdrSx}>Target Module</TableCell>
                <TableCell sx={tableHdrSx}>Target Form</TableCell>
                <TableCell align="center" sx={tableHdrSx}>Fields</TableCell>
                <TableCell align="center" sx={tableHdrSx}>Version</TableCell>
                <TableCell align="center" sx={tableHdrSx}>Status</TableCell>
                <TableCell sx={tableHdrSx}>Last Modified</TableCell>
                <TableCell sx={tableHdrSx}>Created By</TableCell>
                <TableCell align="center" sx={tableHdrSx}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {extensions.map((ext) => (
                <TableRow
                  key={ext.id}
                  hover
                  sx={{ "&:hover": { background: "#F1F5F9" }, "& td": { borderBottom: "1px solid #E2E8F0", py: 1.4 } }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "8px",
                          background: "#EFF6FF",
                          color: "#2563EB",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <DynamicFormIcon sx={{ fontSize: 18 }} />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>
                          {ext.extensionName}
                        </Typography>
                        <Typography sx={{ fontSize: 11, fontFamily: "monospace", color: "#64748B" }}>
                          {ext.extensionCode}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ext.targetModule}
                      size="small"
                      sx={{ fontSize: 11, fontWeight: 700, background: "#F1F5F9", color: "#334155" }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography sx={{ fontSize: 12.5, color: "#334155" }}>
                      {ext.targetForm}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1E293B" }}>
                      {ext.totalFields || 0}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={`v${ext.currentVersion || 1}`}
                      size="small"
                      sx={{ fontSize: 11, fontWeight: 800, background: "#EFF6FF", color: "#1D4ED8" }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <StatusBadge status={ext.status} />
                  </TableCell>
                  <TableCell>
                    <Typography sx={{ fontSize: 12, color: "#64748B" }}>
                      {ext.updatedAt ? new Date(ext.updatedAt).toLocaleDateString() : "—"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography sx={{ fontSize: 12, color: "#334155" }}>
                      {ext.createdByName || "Admin"}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
                      <Tooltip title="Open Form Builder">
                        <IconButton size="small" onClick={() => openBuilder(ext.id)} sx={{ color: "#2563EB" }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Clone Extension">
                        <IconButton size="small" onClick={() => handleClone(ext.id)} sx={{ color: "#0D9488" }}>
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete / Archive">
                        <IconButton size="small" onClick={() => handleDelete(ext.id)} sx={{ color: "#EF4444" }}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>
    </>
  );
}

// ─── Sub-View 2: 3-Panel Form Builder ────────────────────────────────────────

function renderBuilderView({
  currentExtension,
  setCurrentExtension,
  activeTab,
  setActiveTab,
  selectedField,
  setSelectedField,
  savingDraft,
  handleSaveDraft,
  handleValidate,
  publishing,
  handlePublish,
  handleUnpublish,
  setView,
  addFieldToSection,
  addSection,
  updateSectionMeta,
  removeSection,
  moveSection,
  updateSelectedField,
  removeField,
  duplicateField,
  previewValues,
  setPreviewValues,
  versionsList,
  setVersionsList,
  versionsLoading,
  setVersionsLoading,
  showToast,
}) {
  if (!currentExtension) return null;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "calc(100vh - 110px)", gap: 1.5 }}>
      {/* Top Header Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          px: 2.5,
          borderRadius: "14px",
          border: "1px solid #E2E8F0",
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <IconButton size="small" onClick={() => setView("dashboard")} sx={{ background: "#F1F5F9", mr: 0.5 }}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography sx={{ fontSize: 16, fontWeight: 900, color: "#0F172A" }}>
                {currentExtension.extensionName}
              </Typography>
              <Chip
                label={currentExtension.extensionCode}
                size="small"
                sx={{ fontSize: 11, fontFamily: "monospace", background: "#F1F5F9" }}
              />
              <Chip
                label={currentExtension.targetModule}
                size="small"
                sx={{ fontSize: 10.5, fontWeight: 700, background: "#EFF6FF", color: "#2563EB" }}
              />
              <StatusBadge status={currentExtension.status} />
              <Chip
                label={`v${currentExtension.currentVersion || 1}`}
                size="small"
                sx={{ fontSize: 10.5, fontWeight: 800, background: "#EEF2FF", color: "#4F46E5" }}
              />
            </Box>
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
              Target Form: <strong>{currentExtension.targetForm}</strong> · Category: {currentExtension.extensionCategory}
            </Typography>
          </Box>
        </Box>

        {/* Tab Switcher */}
        <Tabs
          value={activeTab}
          onChange={(e, val) => setActiveTab(val)}
          sx={{
            minHeight: 36,
            "& .MuiTab-root": { minHeight: 36, py: 0.5, px: 2, fontSize: 12.5, fontWeight: 700, textTransform: "none" },
          }}
        >
          <Tab value="builder" label="Form Builder" />
          <Tab value="preview" label="Live Preview" />
          <Tab value="rules" label={`Rules (${currentExtension.rules?.length || 0})`} />
          <Tab value="history" label="Version History" />
        </Tabs>

        {/* Action Buttons */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={handleValidate}
            startIcon={<FactCheckIcon sx={{ fontSize: 16 }} />}
            sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 700, borderColor: "#CBD5E1", color: "#334155" }}
          >
            Validate
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={handleSaveDraft}
            disabled={savingDraft}
            startIcon={savingDraft ? <CircularProgress size={14} /> : <SaveIcon sx={{ fontSize: 16 }} />}
            sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 700, borderColor: "#93C5FD", color: "#1D4ED8" }}
          >
            {savingDraft ? "Saving..." : "Save Draft"}
          </Button>
          {currentExtension.status === "PUBLISHED" ? (
            <Button
              size="small"
              variant="outlined"
              color="warning"
              onClick={handleUnpublish}
              startIcon={<PauseCircleOutlineIcon sx={{ fontSize: 16 }} />}
              sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 700 }}
            >
              Unpublish
            </Button>
          ) : (
            <Button
              size="small"
              variant="contained"
              onClick={handlePublish}
              disabled={publishing}
              startIcon={publishing ? <CircularProgress size={14} /> : <PublishIcon sx={{ fontSize: 16 }} />}
              sx={{
                textTransform: "none",
                borderRadius: "8px",
                fontWeight: 700,
                background: "linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)",
              }}
            >
              {publishing ? "Publishing..." : "Publish v" + (currentExtension.currentVersion || 1)}
            </Button>
          )}
        </Box>
      </Paper>

      {/* Tab 1: Form Builder (3-Panel Layout) */}
      {activeTab === "builder" && (
        <Box sx={{ display: "grid", gridTemplateColumns: "260px 1fr 320px", gap: 1.5, flex: 1, minHeight: 0 }}>
          {/* ── LEFT PANEL: Field Library ── */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "14px",
              border: "1px solid #E2E8F0",
              background: "#fff",
              overflow: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box sx={{ p: 1.8, borderBottom: "1px solid #F1F5F9" }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#1E293B", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Field Library
              </Typography>
              <Typography sx={{ fontSize: 11, color: "#94A3B8" }}>
                Click to add into selected section
              </Typography>
            </Box>

            <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 2 }}>
              {FIELD_PALETTE.map((cat, i) => (
                <Box key={i}>
                  <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.07em", mb: 0.8 }}>
                    {cat.category}
                  </Typography>
                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0.8 }}>
                    {cat.items.map((item, j) => (
                      <Box
                        key={j}
                        onClick={() => addFieldToSection(0, item)}
                        sx={{
                          p: 1,
                          borderRadius: "8px",
                          border: "1px solid #E2E8F0",
                          background: "#F8FAFC",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          textAlign: "center",
                          gap: 0.4,
                          transition: "all 0.15s ease",
                          "&:hover": {
                            background: "#EFF6FF",
                            borderColor: "#93C5FD",
                            transform: "translateY(-1px)",
                            boxShadow: "0 2px 8px rgba(37,99,235,0.12)",
                          },
                        }}
                      >
                        <Box sx={{ color: "#2563EB" }}>{item.icon}</Box>
                        <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#334155", lineHeight: 1.2 }}>
                          {item.label}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* ── CENTER PANEL: Form Canvas ── */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "14px",
              border: "1px solid #E2E8F0",
              background: "#F8FAFC",
              overflow: "auto",
              p: 2.5,
              display: "flex",
              flexDirection: "column",
              gap: 2.5,
            }}
          >
            {/* Canvas Header */}
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0F172A" }}>
                  Form Canvas & Sections
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
                  {currentExtension.sections?.length || 0} sections · {currentExtension.fields?.length || 0} custom fields
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addSection}
                sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 700 }}
              >
                Add Section
              </Button>
            </Box>

            {/* Sections List */}
            {(currentExtension.sections || []).map((section, secIdx) => (
              <Paper
                key={section.id || secIdx}
                elevation={0}
                sx={{
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  background: "#fff",
                  p: 2,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.02)",
                }}
              >
                {/* Section Meta Toolbar */}
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1.5, mb: 1.5, borderBottom: "1px solid #F1F5F9" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <TextField
                      size="small"
                      variant="standard"
                      value={section.sectionName}
                      onChange={(e) => updateSectionMeta(secIdx, { sectionName: e.target.value })}
                      InputProps={{ disableUnderline: true }}
                      sx={{ "& input": { fontSize: 13.5, fontWeight: 800, color: "#1E3A8A" } }}
                    />
                    <Chip label={section.columnLayout} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 700 }} />
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <FormControl size="small" sx={{ width: 110 }}>
                      <Select
                        value={section.columnLayout || "2-column"}
                        onChange={(e) => updateSectionMeta(secIdx, { columnLayout: e.target.value })}
                        size="small"
                        sx={{ height: 28, fontSize: 11 }}
                      >
                        <MenuItem value="1-column">1 Column</MenuItem>
                        <MenuItem value="2-column">2 Columns</MenuItem>
                        <MenuItem value="3-column">3 Columns</MenuItem>
                        <MenuItem value="4-column">4 Columns</MenuItem>
                      </Select>
                    </FormControl>
                    <IconButton size="small" onClick={() => moveSection(secIdx, -1)} disabled={secIdx === 0}>
                      <ArrowUpwardIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => moveSection(secIdx, 1)} disabled={secIdx === currentExtension.sections.length - 1}>
                      <ArrowDownwardIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => removeSection(secIdx)} sx={{ color: "#EF4444" }}>
                      <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                </Box>

                {/* Section Fields Grid */}
                {(!section.fields || section.fields.length === 0) ? (
                  <Box
                    sx={{
                      p: 3,
                      textAlign: "center",
                      borderRadius: "8px",
                      border: "1.5px dashed #CBD5E1",
                      background: "#F8FAFC",
                    }}
                  >
                    <Typography sx={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>
                      Section is empty. Click any field in the left library to add.
                    </Typography>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        section.columnLayout === "1-column"
                          ? "1fr"
                          : section.columnLayout === "3-column"
                          ? "repeat(3, 1fr)"
                          : section.columnLayout === "4-column"
                          ? "repeat(4, 1fr)"
                          : "repeat(2, 1fr)",
                      gap: 1.5,
                    }}
                  >
                    {section.fields.map((field) => {
                      const isSelected = selectedField?.id === field.id || selectedField?.fieldKey === field.fieldKey;
                      const isFullSpan = field.fieldWidth === "100%" || field.fieldWidth === "col-span-2";

                      return (
                        <Box
                          key={field.id || field.fieldKey}
                          onClick={() => setSelectedField(field)}
                          sx={{
                            gridColumn: isFullSpan ? "1 / -1" : "span 1",
                            p: 1.4,
                            borderRadius: "10px",
                            border: isSelected ? "2px solid #2563EB" : "1px solid #E2E8F0",
                            background: isSelected ? "#F0F7FF" : "#FFFFFF",
                            boxShadow: isSelected ? "0 2px 10px rgba(37,99,235,0.15)" : "none",
                            cursor: "pointer",
                            position: "relative",
                            transition: "all 0.15s ease",
                            "&:hover": { borderColor: "#93C5FD", background: isSelected ? "#F0F7FF" : "#F8FAFC" },
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                              <DragIndicatorIcon sx={{ fontSize: 15, color: "#94A3B8" }} />
                              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>
                                {field.fieldLabel}
                                {field.required && <span style={{ color: "#DC2626", marginLeft: 4 }}>*</span>}
                              </Typography>
                            </Box>
                            <Chip
                              label={field.fieldType}
                              size="small"
                              sx={{ height: 18, fontSize: 9.5, fontWeight: 700, background: "#F1F5F9" }}
                            />
                          </Box>
                          <Typography sx={{ fontSize: 11, fontFamily: "monospace", color: "#64748B" }}>
                            {field.fieldKey}
                          </Typography>

                          {/* Quick Actions */}
                          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5, mt: 1 }}>
                            <Tooltip title="Duplicate">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  duplicateField(field, secIdx);
                                }}
                                sx={{ p: 0.4 }}
                              >
                                <ContentCopyIcon sx={{ fontSize: 14, color: "#64748B" }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Remove">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeField(field.id);
                                }}
                                sx={{ p: 0.4, color: "#EF4444" }}
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Paper>
            ))}
          </Paper>

          {/* ── RIGHT PANEL: Field Properties Drawer ── */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "14px",
              border: "1px solid #E2E8F0",
              background: "#fff",
              overflow: "auto",
              p: 2,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {selectedField ? (
              <>
                <Box sx={{ pb: 1, borderBottom: "1px solid #F1F5F9" }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#0F172A", textTransform: "uppercase" }}>
                    Field Properties
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: "#64748B" }}>
                    Configuring {selectedField.fieldType}
                  </Typography>
                </Box>

                {/* Field Label */}
                <Box>
                  <Typography sx={formLabelSx}>Field Label</Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={selectedField.fieldLabel}
                    onChange={(e) => {
                      const label = e.target.value;
                      const key = label.toLowerCase().replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_");
                      updateSelectedField({ fieldLabel: label, fieldKey: selectedField.fieldKey || key });
                    }}
                    sx={formInputSx}
                  />
                </Box>

                {/* Field Key / API Name */}
                <Box>
                  <Typography sx={formLabelSx}>API Name / Field Key</Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={selectedField.fieldKey}
                    onChange={(e) => updateSelectedField({ fieldKey: e.target.value.replace(/[^a-zA-Z0-9_]/g, "_") })}
                    sx={formInputSx}
                    helperText="Unique identifier used in formulas and APIs"
                  />
                </Box>

                {/* Placeholder */}
                <Box>
                  <Typography sx={formLabelSx}>Placeholder Text</Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={selectedField.placeholder || ""}
                    onChange={(e) => updateSelectedField({ placeholder: e.target.value })}
                    sx={formInputSx}
                  />
                </Box>

                {/* Help Text / Tooltip */}
                <Box>
                  <Typography sx={formLabelSx}>Help Text / Tooltip</Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={selectedField.helpText || ""}
                    onChange={(e) => updateSelectedField({ helpText: e.target.value })}
                    sx={formInputSx}
                  />
                </Box>

                {/* Field Width */}
                <Box>
                  <Typography sx={formLabelSx}>Field Width</Typography>
                  <FormControl fullWidth size="small">
                    <Select
                      value={selectedField.fieldWidth || "50%"}
                      onChange={(e) => updateSelectedField({ fieldWidth: e.target.value })}
                      sx={formInputSx}
                    >
                      <MenuItem value="25%">25% Width</MenuItem>
                      <MenuItem value="33%">33% Width (1/3rd)</MenuItem>
                      <MenuItem value="50%">50% Width (Half)</MenuItem>
                      <MenuItem value="66%">66% Width (2/3rds)</MenuItem>
                      <MenuItem value="100%">100% Width (Full Row)</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                {/* Toggles: Required, Unique, Disabled, ReadOnly */}
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, p: 1.5, background: "#F8FAFC", borderRadius: "10px" }}>
                  <FormControlLabel
                    control={<Switch size="small" checked={!!selectedField.required} onChange={(e) => updateSelectedField({ required: e.target.checked })} />}
                    label={<Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>Mandatory (Required)</Typography>}
                  />
                  <FormControlLabel
                    control={<Switch size="small" checked={!!selectedField.uniqueField} onChange={(e) => updateSelectedField({ uniqueField: e.target.checked })} />}
                    label={<Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>Unique Constraint</Typography>}
                  />
                  <FormControlLabel
                    control={<Switch size="small" checked={!!selectedField.readOnly} onChange={(e) => updateSelectedField({ readOnly: e.target.checked })} />}
                    label={<Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>Read Only</Typography>}
                  />
                  <FormControlLabel
                    control={<Switch size="small" checked={!!selectedField.hidden} onChange={(e) => updateSelectedField({ hidden: e.target.checked })} />}
                    label={<Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>Hidden Field</Typography>}
                  />
                </Box>

                {/* Dropdown Options Manager if DROPDOWN, RADIO, or MULTI_SELECT */}
                {(selectedField.fieldType === "DROPDOWN" || selectedField.fieldType === "RADIO" || selectedField.fieldType === "MULTI_SELECT") && (
                  <Box sx={{ mt: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                      <Typography sx={formLabelSx}>Dropdown Options</Typography>
                      <Button
                        size="small"
                        onClick={() => {
                          const opts = selectedField.options ? [...selectedField.options] : [];
                          opts.push({ optionLabel: `Option ${opts.length + 1}`, optionValue: `OPT_${opts.length + 1}` });
                          updateSelectedField({ options: opts, optionsJson: JSON.stringify(opts) });
                        }}
                        sx={{ fontSize: 11, p: 0, textTransform: "none" }}
                      >
                        + Add Option
                      </Button>
                    </Box>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                      {(selectedField.options || []).map((opt, oIdx) => (
                        <Box key={oIdx} sx={{ display: "flex", gap: 0.6 }}>
                          <TextField
                            size="small"
                            placeholder="Label"
                            value={opt.optionLabel}
                            onChange={(e) => {
                              const opts = [...selectedField.options];
                              opts[oIdx].optionLabel = e.target.value;
                              opts[oIdx].optionValue = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "_");
                              updateSelectedField({ options: opts, optionsJson: JSON.stringify(opts) });
                            }}
                            sx={{ ...formInputSx, flex: 1 }}
                          />
                          <IconButton
                            size="small"
                            onClick={() => {
                              const opts = [...selectedField.options];
                              opts.splice(oIdx, 1);
                              updateSelectedField({ options: opts, optionsJson: JSON.stringify(opts) });
                            }}
                          >
                            <CloseIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}

                {/* Formula expression if FORMULA */}
                {selectedField.fieldType === "FORMULA" && (
                  <Box>
                    <Typography sx={formLabelSx}>Formula Expression</Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="e.g. {quantity} * {rate}"
                      value={selectedField.formulaExpression || ""}
                      onChange={(e) => updateSelectedField({ formulaExpression: e.target.value })}
                      sx={formInputSx}
                      helperText="Wrap field API names in curly braces {fieldKey}"
                    />
                  </Box>
                )}
              </>
            ) : (
              <Box sx={{ p: 4, textAlign: "center", color: "#94A3B8" }}>
                <EditIcon sx={{ fontSize: 32, mb: 1, opacity: 0.5 }} />
                <Typography sx={{ fontSize: 13, fontWeight: 700 }}>No Field Selected</Typography>
                <Typography sx={{ fontSize: 11.5, mt: 0.5 }}>Click any field on the canvas to configure its properties</Typography>
              </Box>
            )}
          </Paper>
        </Box>
      )}

      {/* Tab 2: Live Form Preview */}
      {activeTab === "preview" && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: "14px", border: "1px solid #E2E8F0", background: "#F8FAFC", overflow: "auto", flex: 1 }}>
          <Box sx={{ maxWidth: 900, mx: "auto" }}>
            <Box sx={{ mb: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#1E3A8A" }}>
                Interactive Live Runtime Preview
              </Typography>
              <Button size="small" onClick={() => setPreviewValues({})} sx={{ textTransform: "none" }}>
                Reset Test Values
              </Button>
            </Box>
            <DynamicFieldRenderer
              schema={currentExtension}
              values={previewValues}
              onChange={(k, v) => setPreviewValues((prev) => ({ ...prev, [k]: v }))}
              mode="edit"
            />
            {/* Real-time State Inspector */}
            <Box sx={{ mt: 3, p: 2, background: "#1E293B", borderRadius: "10px", color: "#38BDF8", fontFamily: "monospace", fontSize: 12 }}>
              <Typography sx={{ color: "#94A3B8", fontSize: 11, fontWeight: 700, mb: 1 }}>
                LIVE JSON STATE INSPECTOR:
              </Typography>
              <pre style={{ margin: 0 }}>{JSON.stringify(previewValues, null, 2)}</pre>
            </Box>
          </Box>
        </Paper>
      )}

      {/* Tab 3: Conditional Rules Engine */}
      {activeTab === "rules" && (
        <RenderRulesEngineTab
          currentExtension={currentExtension}
          setCurrentExtension={setCurrentExtension}
          showToast={showToast}
        />
      )}

      {/* Tab 4: Version History */}
      {activeTab === "history" && (
        <RenderVersionHistoryTab
          currentExtension={currentExtension}
          versionsList={versionsList}
          setVersionsList={setVersionsList}
          versionsLoading={versionsLoading}
          setVersionsLoading={setVersionsLoading}
          showToast={showToast}
          openBuilder={openBuilder}
        />
      )}
    </Box>
  );
}

// ─── Sub-Tab: Conditional Rules Engine ───────────────────────────────────────

function RenderRulesEngineTab({ currentExtension, setCurrentExtension, showToast }) {
  const rules = currentExtension.rules || [];

  const addRule = () => {
    const fields = currentExtension.fields || [];
    const source = fields[0]?.fieldKey || "customerType";
    const target = fields[1]?.fieldKey || fields[0]?.fieldKey || "gstNumber";

    const newRule = {
      id: Date.now(),
      ruleName: `Rule ${rules.length + 1}`,
      logicalOperator: "AND",
      conditionsJson: JSON.stringify([{ sourceField: source, operator: "EQUALS", value: "Corporate" }]),
      actionsJson: JSON.stringify([{ targetField: target, action: "SHOW" }]),
      active: true,
    };
    setCurrentExtension({ ...currentExtension, rules: [...rules, newRule] });
    showToast("Added new conditional rule");
  };

  const updateRule = (index, patch) => {
    const next = [...rules];
    next[index] = { ...next[index], ...patch };
    setCurrentExtension({ ...currentExtension, rules: next });
  };

  const removeRule = (index) => {
    const next = [...rules];
    next.splice(index, 1);
    setCurrentExtension({ ...currentExtension, rules: next });
  };

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: "14px", border: "1px solid #E2E8F0", background: "#fff", flex: 1, overflow: "auto" }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
            Conditional Logic & Dynamic Rules Engine
          </Typography>
          <Typography sx={{ fontSize: 12, color: "#64748B" }}>
            Configure reactive IF condition THEN action rules (Show/Hide, Required/Optional, Enable/Disable)
          </Typography>
        </Box>
        <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={addRule} sx={{ textTransform: "none", borderRadius: "8px" }}>
          Add Rule
        </Button>
      </Box>

      {rules.length === 0 ? (
        <Box sx={{ p: 6, textAlign: "center", background: "#F8FAFC", borderRadius: "12px", border: "1px dashed #CBD5E1" }}>
          <RuleIcon sx={{ fontSize: 40, color: "#94A3B8", mb: 1 }} />
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#475569" }}>
            No Conditional Rules Configured
          </Typography>
          <Typography sx={{ fontSize: 12, color: "#94A3B8", mt: 0.5 }}>
            Create rules to dynamically show/hide fields, enforce conditional requirements, or toggle editable states.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {rules.map((rule, idx) => {
            let conds = [];
            let acts = [];
            try {
              conds = typeof rule.conditionsJson === "string" ? JSON.parse(rule.conditionsJson) : rule.conditionsJson;
              acts = typeof rule.actionsJson === "string" ? JSON.parse(rule.actionsJson) : rule.actionsJson;
            } catch (e) { }

            return (
              <Paper key={rule.id || idx} elevation={0} sx={{ p: 2.2, borderRadius: "12px", border: "1px solid #E2E8F0", background: "#F8FAFC" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <TextField
                      size="small"
                      value={rule.ruleName}
                      onChange={(e) => updateRule(idx, { ruleName: e.target.value })}
                      sx={{ ...formInputSx, width: 220 }}
                    />
                    <FormControlLabel
                      control={<Switch size="small" checked={!!rule.active} onChange={(e) => updateRule(idx, { active: e.target.checked })} />}
                      label={<Typography sx={{ fontSize: 12, fontWeight: 700 }}>Rule Active</Typography>}
                    />
                  </Box>
                  <IconButton size="small" onClick={() => removeRule(idx)} sx={{ color: "#EF4444" }}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Box>

                {/* Condition row */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", p: 1.5, background: "#fff", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
                  <Chip label="IF" size="small" sx={{ fontWeight: 900, background: "#EFF6FF", color: "#1D4ED8" }} />
                  <TextField
                    size="small"
                    placeholder="Source Field Key"
                    value={conds[0]?.sourceField || ""}
                    onChange={(e) => {
                      const nextC = [{ ...conds[0], sourceField: e.target.value }];
                      updateRule(idx, { conditionsJson: JSON.stringify(nextC) });
                    }}
                    sx={{ width: 180, ...formInputSx }}
                  />
                  <FormControl size="small" sx={{ width: 140 }}>
                    <Select
                      value={conds[0]?.operator || "EQUALS"}
                      onChange={(e) => {
                        const nextC = [{ ...conds[0], operator: e.target.value }];
                        updateRule(idx, { conditionsJson: JSON.stringify(nextC) });
                      }}
                      sx={formInputSx}
                    >
                      <MenuItem value="EQUALS">Equals (=)</MenuItem>
                      <MenuItem value="NOT_EQUALS">Not Equals (≠)</MenuItem>
                      <MenuItem value="CONTAINS">Contains</MenuItem>
                      <MenuItem value="GREATER_THAN">Greater Than (&gt;)</MenuItem>
                      <MenuItem value="LESS_THAN">Less Than (&lt;)</MenuItem>
                      <MenuItem value="IS_EMPTY">Is Empty</MenuItem>
                      <MenuItem value="IS_NOT_EMPTY">Is Not Empty</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    size="small"
                    placeholder="Target Value"
                    value={conds[0]?.value || ""}
                    onChange={(e) => {
                      const nextC = [{ ...conds[0], value: e.target.value }];
                      updateRule(idx, { conditionsJson: JSON.stringify(nextC) });
                    }}
                    sx={{ width: 160, ...formInputSx }}
                  />

                  {/* Action row */}
                  <Chip label="THEN" size="small" sx={{ fontWeight: 900, background: "#ECFDF5", color: "#047857" }} />
                  <FormControl size="small" sx={{ width: 150 }}>
                    <Select
                      value={acts[0]?.action || "SHOW"}
                      onChange={(e) => {
                        const nextA = [{ ...acts[0], action: e.target.value }];
                        updateRule(idx, { actionsJson: JSON.stringify(nextA) });
                      }}
                      sx={formInputSx}
                    >
                      <MenuItem value="SHOW">Show Field</MenuItem>
                      <MenuItem value="HIDE">Hide Field</MenuItem>
                      <MenuItem value="MAKE_REQUIRED">Make Required</MenuItem>
                      <MenuItem value="MAKE_OPTIONAL">Make Optional</MenuItem>
                      <MenuItem value="ENABLE">Enable Field</MenuItem>
                      <MenuItem value="DISABLE">Disable Field</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    size="small"
                    placeholder="Target Field Key"
                    value={acts[0]?.targetField || ""}
                    onChange={(e) => {
                      const nextA = [{ ...acts[0], targetField: e.target.value }];
                      updateRule(idx, { actionsJson: JSON.stringify(nextA) });
                    }}
                    sx={{ width: 180, ...formInputSx }}
                  />
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
    </Paper>
  );
}

// ─── Sub-Tab: Version History & Rollback ─────────────────────────────────────

function RenderVersionHistoryTab({
  currentExtension,
  versionsList,
  setVersionsList,
  versionsLoading,
  setVersionsLoading,
  showToast,
  openBuilder,
}) {
  useEffect(() => {
    if (currentExtension?.id) {
      setVersionsLoading(true);
      getVersions(currentExtension.id)
        .then((res) => setVersionsList(res || []))
        .catch((err) => showToast("Failed to load versions: " + err.message, "error"))
        .finally(() => setVersionsLoading(false));
    }
  }, [currentExtension?.id, setVersionsList, setVersionsLoading, showToast]);

  const handleRollback = async (versionId) => {
    if (!window.confirm("Rollback form layout to this snapshot version?")) return;
    try {
      await rollbackVersion(currentExtension.id, versionId);
      showToast("Rolled back successfully!");
      openBuilder(currentExtension.id);
    } catch (err) {
      showToast("Rollback failed: " + err.message, "error");
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: "14px", border: "1px solid #E2E8F0", background: "#fff", flex: 1, overflow: "auto" }}>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
          Immutable Version History & Rollback Ledger
        </Typography>
        <Typography sx={{ fontSize: 12, color: "#64748B" }}>
          Every publish creates a stable, historical snapshot ensuring existing record schemas never corrupt
        </Typography>
      </Box>

      {versionsLoading ? (
        <CircularProgress size={24} />
      ) : versionsList.length === 0 ? (
        <Box sx={{ p: 4, textAlign: "center", background: "#F8FAFC", borderRadius: "10px" }}>
          <HistoryIcon sx={{ fontSize: 36, color: "#94A3B8", mb: 1 }} />
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#475569" }}>
            No Published Historical Versions Yet
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#94A3B8" }}>
            Publishing this extension will generate an immutable snapshot in this ledger.
          </Typography>
        </Box>
      ) : (
        <Table size="small">
          <TableHead sx={{ background: "#F8FAFC" }}>
            <TableRow>
              <TableCell sx={tableHdrSx}>Version</TableCell>
              <TableCell sx={tableHdrSx}>Change Summary</TableCell>
              <TableCell align="center" sx={tableHdrSx}>Total Fields</TableCell>
              <TableCell sx={tableHdrSx}>Published At</TableCell>
              <TableCell sx={tableHdrSx}>Published By</TableCell>
              <TableCell align="center" sx={tableHdrSx}>Rollback Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {versionsList.map((ver) => (
              <TableRow key={ver.id} hover>
                <TableCell>
                  <Chip label={`v${ver.versionNumber}`} size="small" sx={{ fontWeight: 800, background: "#EFF6FF", color: "#1D4ED8" }} />
                </TableCell>
                <TableCell sx={{ fontSize: 12.5, color: "#334155" }}>
                  {ver.changeSummary || "Standard revision snapshot"}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 800 }}>
                  {ver.totalFields || 0}
                </TableCell>
                <TableCell sx={{ fontSize: 12, color: "#64748B" }}>
                  {ver.publishedAt ? new Date(ver.publishedAt).toLocaleString() : "—"}
                </TableCell>
                <TableCell sx={{ fontSize: 12, color: "#334155" }}>
                  {ver.publishedByName || "Admin"}
                </TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleRollback(ver.id)}
                    sx={{ textTransform: "none", fontSize: 11, borderRadius: "6px" }}
                  >
                    Restore v{ver.versionNumber}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Paper>
  );
}

// ─── Shared Visual Components & Tokens ───────────────────────────────────────

function KpiCard({ label, value, subtext, gradient, shadow, icon, isStatus }) {
  return (
    <Box
      sx={{
        borderRadius: "14px",
        p: "18px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
        background: gradient,
        boxShadow: shadow || "0 4px 20px rgba(0,0,0,0.18)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 8px 25px rgba(0,0,0,0.25)",
        },
        "&::after": {
          content: '""',
          position: "absolute",
          right: -18,
          bottom: -18,
          width: 85,
          height: 85,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)",
        },
      }}
    >
      <Box sx={{ zIndex: 1, minWidth: 0, pr: 1 }}>
        <Typography
          sx={{
            fontSize: "10.5px",
            fontWeight: 800,
            color: "rgba(255,255,255,0.76)",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {label}
        </Typography>
        <Typography
          sx={{
            fontSize: isStatus ? "20px" : "28px",
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.15,
            my: "5px",
            letterSpacing: "-0.01em",
          }}
        >
          {value ?? 0}
        </Typography>
        <Typography
          sx={{
            fontSize: "10.5px",
            color: "rgba(255,255,255,0.72)",
            display: "flex",
            alignItems: "center",
            gap: "5px",
            fontWeight: 500,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {subtext}
        </Typography>
      </Box>

      <Box
        sx={{
          width: 42,
          height: 42,
          background: "rgba(255,255,255,0.16)",
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFFFFF",
          border: "1px solid rgba(255,255,255,0.22)",
          flexShrink: 0,
          zIndex: 1,
        }}
      >
        {icon}
      </Box>
    </Box>
  );
}

function StatusBadge({ status }) {
  const st = (status || "DRAFT").toUpperCase();
  const meta =
    st === "PUBLISHED"
      ? { label: "Published", bg: "#DCFCE7", color: "#15803D" }
      : st === "VALIDATED"
      ? { label: "Validated", bg: "#EFF6FF", color: "#1D4ED8" }
      : st === "INACTIVE"
      ? { label: "Inactive", bg: "#F1F5F9", color: "#64748B" }
      : { label: "Draft", bg: "#FEF3C7", color: "#B45309" };

  return (
    <Chip
      label={meta.label}
      size="small"
      sx={{
        background: meta.bg,
        color: meta.color,
        fontWeight: 800,
        fontSize: 10.5,
        height: 20,
      }}
    />
  );
}

const formLabelSx = {
  fontSize: "12px",
  fontWeight: 700,
  color: "#334155",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  mb: 0.6,
};

const formInputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "9px",
    background: "#ffffff",
    fontSize: "13.5px",
    "& fieldset": { borderColor: "#CBD5E1", borderWidth: "1.5px" },
    "&:hover fieldset": { borderColor: "#94A3B8" },
    "&.Mui-focused fieldset": { borderColor: "#2563EB", borderWidth: "2px" },
  },
};

const tableHdrSx = {
  fontSize: "11px",
  fontWeight: 700,
  color: "#64748B",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  py: 1.4,
  borderBottom: "1px solid #E2E8F0",
};
