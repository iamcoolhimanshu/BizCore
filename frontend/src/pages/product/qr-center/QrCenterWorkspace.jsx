import React, { useState, useEffect, useMemo, useRef } from "react";
import LabelPreviewCard, { printCustomLabel } from "./LabelPreviewCard";
import {
  LABEL_SIZE_PRESETS,
  DEFAULT_TEMPLATES,
  getSavedTemplates,
  getTemplateById,
  saveTemplate,
  deleteTemplate,
  duplicateTemplate,
  getProductMappings,
  attachTemplateToItems,
  detachTemplateFromItems
} from "./qrCenterStorage";

// Icons
import QrCode2Icon from "@mui/icons-material/QrCode2";
import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import TuneIcon from "@mui/icons-material/Tune";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import SearchIcon from "@mui/icons-material/Search";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import DeleteIcon from "@mui/icons-material/Delete";
import AspectRatioIcon from "@mui/icons-material/AspectRatio";
import PaletteIcon from "@mui/icons-material/Palette";
import CheckBoxIcon from "@mui/icons-material/CheckBox";

export default function QrCenterWorkspace({
  products = [],
  skuMasters = [],
  variants = [],
  categories = [],
  brands = [],
  notify
}) {
  // ── 1. Templates State ──
  const [templates, setTemplates] = useState(() => getSavedTemplates());
  const [selectedTemplateId, setSelectedTemplateId] = useState(() => {
    const list = getSavedTemplates();
    return list[0]?.id || "tpl_standard_thermal_50x25";
  });
  const [activeTemplate, setActiveTemplate] = useState(() => {
    return getTemplateById(selectedTemplateId) || DEFAULT_TEMPLATES[0];
  });

  // Keep activeTemplate in sync with selectedTemplateId
  useEffect(() => {
    const found = templates.find(t => t.id === selectedTemplateId);
    if (found) {
      setActiveTemplate(found);
    }
  }, [selectedTemplateId, templates]);

  // Listen for storage events (e.g. from other tabs or actions)
  useEffect(() => {
    const handleStorageUpdate = () => {
      setTemplates(getSavedTemplates());
      setMappings(getProductMappings());
    };
    window.addEventListener("surecrm_qr_storage_update", handleStorageUpdate);
    return () => window.removeEventListener("surecrm_qr_storage_update", handleStorageUpdate);
  }, []);

  // ── 2. Product & SKU Mappings State ──
  const [mappings, setMappings] = useState(() => getProductMappings());
  const [selectedItemKeys, setSelectedItemKeys] = useState(new Set());
  const [tableSearch, setTableSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all"); // "all" | "attached" | "unassigned"

  // ── 3. Designer Controls State ──
  // Default to 1.35x zoom so 50x25mm labels are immediately readable and large on modern screens
  const [previewScale, setPreviewScale] = useState(1.35);
  const [sampleProductIndex, setSampleProductIndex] = useState(0);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const logoInputRef = useRef(null);

  // Flattened Catalog Items (Products + SKUs)
  const catalogItems = useMemo(() => {
    const items = [];
    products.forEach(p => {
      const pVariants = variants.filter(v => String(v.productId) === String(p.id));
      const brandObj = brands.find(b => String(b.id) === String(p.brandId));
      const catObj = categories.find(c => String(c.id) === String(p.categoryId));

      const baseItem = {
        key: `prod_${p.id}`,
        id: p.id,
        productId: p.id,
        productName: p.productName || "Unnamed Product",
        productCode: p.productCode || `PRD-${p.id}`,
        sku: p.sku || p.productCode || `PRD-${p.id}`,
        barcode: p.barcode || p.productCode || `PRD-${p.id}`,
        brandName: brandObj?.brandName || p.brand || "",
        categoryName: catObj?.categoryName || p.category || "",
        price: p.price || p.mrp || 0,
        mrp: p.mrp || p.price || 0,
        type: "product",
      };
      items.push(baseItem);

      pVariants.forEach(v => {
        items.push({
          key: `prod_sku_${p.id}_${v.sku}`,
          id: p.id,
          variantId: v.id,
          productId: p.id,
          productName: `${p.productName} (${v.variantName || v.sku})`,
          productCode: p.productCode,
          sku: v.sku,
          barcode: v.barcode || v.sku,
          brandName: baseItem.brandName,
          categoryName: baseItem.categoryName,
          price: v.price || baseItem.price,
          mrp: v.mrp || baseItem.mrp,
          type: "variant",
        });
      });
    });
    return items;
  }, [products, skuMasters, variants, categories, brands]);

  // Current sample product for live preview
  const currentPreviewItem = useMemo(() => {
    if (catalogItems.length > 0) {
      return catalogItems[sampleProductIndex % catalogItems.length];
    }
    return {
      id: 1,
      productName: "Classmate Notebook A4",
      productCode: "CLA-A4-200-RUL",
      sku: "CLA-A4-200-RUL",
      barcode: "8901314002005",
      brandName: "Classmate",
      categoryName: "Stationery",
      price: 85,
      mrp: 85,
    };
  }, [catalogItems, sampleProductIndex]);

  // Filtered Items for bulk assignment table
  const filteredCatalogItems = useMemo(() => {
    const q = tableSearch.toLowerCase().trim();
    return catalogItems.filter(item => {
      const matchQ = !q ||
        (item.productName || "").toLowerCase().includes(q) ||
        (item.sku || "").toLowerCase().includes(q) ||
        (item.productCode || "").toLowerCase().includes(q) ||
        (item.brandName || "").toLowerCase().includes(q);

      const matchCat = categoryFilter === "all" || item.categoryName === categoryFilter;

      const isAttached = !!mappings[item.key] || !!mappings[`prod_${item.id}`] || (item.sku && !!mappings[`sku_${item.sku}`]);
      const matchAssign = assignmentFilter === "all" ? true
        : assignmentFilter === "attached" ? isAttached
        : !isAttached;

      return matchQ && matchCat && matchAssign;
    });
  }, [catalogItems, tableSearch, categoryFilter, assignmentFilter, mappings]);

  // KPI Calculations
  const totalItemsCount = catalogItems.length;
  const attachedItemsCount = useMemo(() => {
    return catalogItems.filter(item => {
      return !!mappings[item.key] || !!mappings[`prod_${item.id}`] || (item.sku && !!mappings[`sku_${item.sku}`]);
    }).length;
  }, [catalogItems, mappings]);
  const unassignedCount = Math.max(0, totalItemsCount - attachedItemsCount);

  // ── Handler: Update Active Template In Place ──
  const updateTemplateField = (field, value) => {
    setActiveTemplate(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // ── Handler: Size Preset Selected ──
  const handleSizePresetChange = (presetId) => {
    const preset = LABEL_SIZE_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    if (preset.id === "custom") {
      updateTemplateField("labelType", "custom");
    } else {
      setActiveTemplate(prev => ({
        ...prev,
        widthMm: preset.widthMm,
        heightMm: preset.heightMm,
        unit: preset.unit,
        labelType: preset.id
      }));
    }
  };

  // ── Handler: Save Current Template Changes ──
  const handleSaveActiveTemplate = () => {
    const updated = saveTemplate(activeTemplate);
    if (updated) {
      setTemplates(getSavedTemplates());
      if (notify) notify(`Template "${updated.name}" saved successfully!`, "success");
    }
  };

  // ── Handler: Create New Template ──
  const handleCreateNewTemplate = () => {
    if (!newTemplateName.trim()) {
      if (notify) notify("Please enter a name for the new template.", "warning");
      return;
    }
    const newTpl = {
      ...activeTemplate,
      id: "tpl_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
      name: newTemplateName.trim(),
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveTemplate(newTpl);
    setTemplates(getSavedTemplates());
    setSelectedTemplateId(newTpl.id);
    setShowSaveModal(false);
    setNewTemplateName("");
    if (notify) notify(`New template "${newTpl.name}" created!`, "success");
  };

  // ── Handler: Duplicate Template ──
  const handleDuplicateTemplate = () => {
    const duplicated = duplicateTemplate(activeTemplate.id);
    if (duplicated) {
      setTemplates(getSavedTemplates());
      setSelectedTemplateId(duplicated.id);
      if (notify) notify(`Duplicated as "${duplicated.name}"`, "success");
    }
  };

  // ── Handler: Delete Template ──
  const handleDeleteTemplate = () => {
    if (templates.length <= 1) {
      if (notify) notify("Cannot delete the only remaining template.", "warning");
      return;
    }
    try {
      const remaining = deleteTemplate(activeTemplate.id);
      setTemplates(remaining);
      setSelectedTemplateId(remaining[0].id);
      if (notify) notify("Template deleted successfully.", "success");
    } catch (err) {
      if (notify) notify(err.message, "error");
    }
  };

  // ── Handler: Logo Upload & Removal ──
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      if (notify) notify("Logo file size must be under 2MB.", "warning");
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const dataUrl = uploadEvent.target?.result;
      updateTemplateField("logoUrl", dataUrl);
      updateTemplateField("showLogo", true);
      if (notify) notify("Logo uploaded! Displaying in top corner.", "success");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    updateTemplateField("logoUrl", "");
    if (notify) notify("Custom logo removed.", "info");
  };

  // ── Zoom Handlers ──
  const handleZoomIn = () => {
    setPreviewScale(prev => Math.min(2.5, Math.round((prev + 0.15) * 100) / 100));
  };

  const handleZoomOut = () => {
    setPreviewScale(prev => Math.max(0.6, Math.round((prev - 0.15) * 100) / 100));
  };

  const handleZoomReset = () => {
    setPreviewScale(1.0);
  };

  // ── Handler: Toggle Selection in Table ──
  const toggleSelectItem = (key) => {
    const next = new Set(selectedItemKeys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setSelectedItemKeys(next);
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      const allKeys = new Set(filteredCatalogItems.map(i => i.key));
      setSelectedItemKeys(allKeys);
    } else {
      setSelectedItemKeys(new Set());
    }
  };

  // ── Handler: Attach Active Template to Selected Items ──
  const handleAttachTemplate = () => {
    if (selectedItemKeys.size === 0) {
      if (notify) notify("Please select at least one product or SKU to attach.", "warning");
      return;
    }
    const itemsToAttach = catalogItems.filter(i => selectedItemKeys.has(i.key));
    const count = attachTemplateToItems(activeTemplate.id, itemsToAttach);
    setMappings(getProductMappings());
    if (notify) notify(`Template "${activeTemplate.name}" attached to ${count} item(s)!`, "success");
  };

  // ── Handler: Detach Template from Selected Items ──
  const handleDetachTemplate = () => {
    if (selectedItemKeys.size === 0) {
      if (notify) notify("Please select items to detach.", "warning");
      return;
    }
    const itemsToDetach = catalogItems.filter(i => selectedItemKeys.has(i.key));
    const count = detachTemplateFromItems(itemsToDetach);
    setMappings(getProductMappings());
    if (notify) notify(`Custom template detached from ${count} item(s). Reverted to default.`, "info");
  };

  // ── Handler: Bulk Print Selected ──
  const handleBulkPrintSelected = () => {
    const selectedList = catalogItems.filter(i => selectedItemKeys.has(i.key));
    const itemsToPrint = selectedList.length > 0 ? selectedList : [currentPreviewItem];
    printCustomLabel(itemsToPrint, activeTemplate, notify);
  };

  return (
    <div className="tms-root" style={{ width: "100%", maxWidth: "100%", padding: "20px 24px", boxSizing: "border-box" }}>
      {/* ── Top Aurora Banner ── */}
      <div
        style={{
          background: "linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)",
          borderRadius: 16,
          padding: "22px 28px",
          color: "#FFFFFF",
          boxShadow: "0 10px 25px -5px rgba(49, 46, 129, 0.3)",
          marginBottom: 20,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 14,
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid rgba(255, 255, 255, 0.25)",
            }}
          >
            <QrCode2Icon style={{ fontSize: 30, color: "#FFFFFF" }} />
          </div>
          <div>
            <div style={{ fontSize: 21, fontWeight: 800, letterSpacing: "-0.02em" }}>
              QR Center &amp; Thermal Label Studio
            </div>
            <div style={{ fontSize: 12.5, color: "rgba(255, 255, 255, 0.85)", marginTop: 2 }}>
              Enterprise Barcode &amp; Unique Product QR Designer • Thermal Print Ready • Public Verification Passports
            </div>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            onClick={handleSaveActiveTemplate}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#10B981",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 10,
              padding: "9px 18px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
            }}
          >
            <SaveIcon style={{ fontSize: 17 }} />
            Save Changes
          </button>

          <button
            type="button"
            onClick={() => printCustomLabel(currentPreviewItem, activeTemplate, notify)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#FFFFFF",
              color: "#1E1B4B",
              border: "none",
              borderRadius: 10,
              padding: "9px 18px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            }}
          >
            <PrintIcon style={{ fontSize: 17, color: "#4338CA" }} />
            Print Sample
          </button>
        </div>
      </div>

      {/* ── 4-Card Colorful KPI Ribbon ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "16px 18px", border: "1px solid #E2E8F0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Catalog Items</span>
            <span style={{ background: "#EEF2FF", color: "#4F46E5", padding: "3px 7px", borderRadius: 6, fontSize: 11.5, fontWeight: 700 }}>{totalItemsCount}</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A", marginTop: 6 }}>{totalItemsCount}</div>
          <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 3 }}>Products &amp; Active SKUs</div>
        </div>

        <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "16px 18px", border: "1px solid #E2E8F0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Label Templates</span>
            <span style={{ background: "#FAF5FF", color: "#7C3AED", padding: "3px 7px", borderRadius: 6, fontSize: 11.5, fontWeight: 700 }}>{templates.length}</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#7C3AED", marginTop: 6 }}>{templates.length}</div>
          <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 3 }}>Saved Custom Designs</div>
        </div>

        <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "16px 18px", border: "1px solid #E2E8F0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Attached Items</span>
            <span style={{ background: "#ECFDF5", color: "#059669", padding: "3px 7px", borderRadius: 6, fontSize: 11.5, fontWeight: 700 }}>{attachedItemsCount}</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#059669", marginTop: 6 }}>{attachedItemsCount}</div>
          <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 3 }}>Linked to Custom Templates</div>
        </div>

        <div style={{ background: "#FFFFFF", borderRadius: 12, padding: "16px 18px", border: "1px solid #E2E8F0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Default Fallback</span>
            <span style={{ background: "#FFF7ED", color: "#EA580C", padding: "3px 7px", borderRadius: 6, fontSize: 11.5, fontWeight: 700 }}>{unassignedCount}</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#EA580C", marginTop: 6 }}>{unassignedCount}</div>
          <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 3 }}>Using Standard Label</div>
        </div>
      </div>

      {/* ── Main Studio Grid: Left Configuration & Right Live Preview ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "380px 1fr",
          gap: 20,
          marginBottom: 28,
          alignItems: "stretch",
        }}
      >
        {/* ── LEFT PANEL: High-Level SaaS Designer Controls ── */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: 16,
            border: "1.5px solid #E2E8F0",
            padding: 20,
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {/* Card 1: Template Selection & Action Toolbar (Proper Non-Overflow Layout) */}
          <div
            style={{
              background: "#F8FAFC",
              borderRadius: 12,
              border: "1.5px solid #E2E8F0",
              padding: "14px 16px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Active Label Template
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#64748B" }}>
                {templates.length} Saved
              </span>
            </div>

            {/* Full-Width Select Dropdown */}
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1.5px solid #CBD5E1",
                fontSize: 13,
                fontWeight: 700,
                color: "#0F172A",
                background: "#FFFFFF",
                outline: "none",
                marginBottom: 10,
              }}
            >
              {templates.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.widthMm}×{t.heightMm}mm)
                </option>
              ))}
            </select>

            {/* Action Toolbar Below Select */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
              <button
                type="button"
                onClick={() => setShowSaveModal(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  background: "#EEF2FF",
                  color: "#4F46E5",
                  border: "1px solid #C7D2FE",
                  borderRadius: 6,
                  padding: "7px 8px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <AddIcon style={{ fontSize: 15 }} />
                New
              </button>

              <button
                type="button"
                onClick={handleDuplicateTemplate}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  background: "#FFFFFF",
                  color: "#334155",
                  border: "1px solid #CBD5E1",
                  borderRadius: 6,
                  padding: "7px 8px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <ContentCopyIcon style={{ fontSize: 14 }} />
                Duplicate
              </button>

              <button
                type="button"
                onClick={handleDeleteTemplate}
                disabled={templates.length <= 1}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  background: templates.length <= 1 ? "#F1F5F9" : "#FEF2F2",
                  color: templates.length <= 1 ? "#94A3B8" : "#EF4444",
                  border: `1px solid ${templates.length <= 1 ? "#E2E8F0" : "#FECACA"}`,
                  borderRadius: 6,
                  padding: "7px 8px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: templates.length <= 1 ? "not-allowed" : "pointer",
                }}
              >
                <DeleteOutlineIcon style={{ fontSize: 15 }} />
                Delete
              </button>
            </div>
          </div>

          {/* Card 2: Dimensions & Thermal Presets */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1.5px solid #E2E8F0",
              padding: "14px 16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <AspectRatioIcon style={{ fontSize: 17, color: "#4F46E5" }} />
              <span style={{ fontSize: 11.5, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Label Dimensions (Thermal Presets)
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 10 }}>
              {LABEL_SIZE_PRESETS.slice(0, 4).map(preset => {
                const isSelected = activeTemplate.widthMm === preset.widthMm && activeTemplate.heightMm === preset.heightMm;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSizePresetChange(preset.id)}
                    style={{
                      padding: "8px 10px",
                      borderRadius: 6,
                      border: `1.5px solid ${isSelected ? "#4F46E5" : "#E2E8F0"}`,
                      background: isSelected ? "#EEF2FF" : "#F8FAFC",
                      color: isSelected ? "#4F46E5" : "#334155",
                      fontSize: 11.5,
                      fontWeight: 800,
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {preset.widthMm} × {preset.heightMm} mm
                  </button>
                );
              })}
            </div>

            {/* Custom Width & Height Inputs */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Width (mm)</label>
                <input
                  type="number"
                  min="20"
                  max="200"
                  value={activeTemplate.widthMm}
                  onChange={(e) => updateTemplateField("widthMm", Number(e.target.value) || 20)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "8px 10px",
                    borderRadius: 6,
                    border: "1.5px solid #CBD5E1",
                    fontSize: 13,
                    fontWeight: 700,
                    marginTop: 3,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Height (mm)</label>
                <input
                  type="number"
                  min="15"
                  max="300"
                  value={activeTemplate.heightMm}
                  onChange={(e) => updateTemplateField("heightMm", Number(e.target.value) || 15)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "8px 10px",
                    borderRadius: 6,
                    border: "1.5px solid #CBD5E1",
                    fontSize: 13,
                    fontWeight: 700,
                    marginTop: 3,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Card 3: Company Logo & Top Corner Header */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1.5px solid #E2E8F0",
              padding: "14px 16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <PaletteIcon style={{ fontSize: 17, color: "#059669" }} />
              <span style={{ fontSize: 11.5, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Branding &amp; Corner Logo
              </span>
            </div>

            {/* Company Name */}
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Company Name</label>
              <input
                type="text"
                placeholder="e.g. BIZCORE"
                value={activeTemplate.companyName || ""}
                onChange={(e) => updateTemplateField("companyName", e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 13,
                  fontWeight: 700,
                  marginTop: 3,
                }}
              />
            </div>

            {/* Subtitle */}
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Header Subtitle</label>
              <input
                type="text"
                placeholder="e.g. PRODUCT IDENTIFIER / AUTHENTIC ITEM"
                value={activeTemplate.subHeader || ""}
                onChange={(e) => updateTemplateField("subHeader", e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 12,
                  marginTop: 3,
                }}
              />
            </div>

            {/* Logo Manager with Thumbnail Preview */}
            <div
              style={{
                background: "#F8FAFC",
                border: "1.5px dashed #CBD5E1",
                borderRadius: 8,
                padding: "10px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                {activeTemplate.logoUrl ? (
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 6,
                      background: "#FFFFFF",
                      border: "1px solid #CBD5E1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 2,
                    }}
                  >
                    <img
                      src={activeTemplate.logoUrl}
                      alt="Logo"
                      style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 6,
                      background: "#EEF2FF",
                      color: "#4F46E5",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <PhotoCameraIcon style={{ fontSize: 20 }} />
                  </div>
                )}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#0F172A" }}>
                    {activeTemplate.logoUrl ? "Logo Active" : "No Custom Logo"}
                  </div>
                  <div style={{ fontSize: 10.5, color: "#64748B" }}>
                    Top-Left Corner Display
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                <input
                  type="file"
                  ref={logoInputRef}
                  accept="image/*"
                  onChange={handleLogoUpload}
                  style={{ display: "none" }}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  style={{
                    background: "#0F172A",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: 6,
                    padding: "6px 10px",
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {activeTemplate.logoUrl ? "Replace" : "Upload"}
                </button>

                {activeTemplate.logoUrl && (
                  <button
                    type="button"
                    title="Remove Logo"
                    onClick={handleRemoveLogo}
                    style={{
                      background: "#FEF2F2",
                      color: "#EF4444",
                      border: "1px solid #FECACA",
                      borderRadius: 6,
                      padding: "6px 8px",
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    <DeleteIcon style={{ fontSize: 14 }} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Card 4: Field Display Toggles */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1.5px solid #E2E8F0",
              padding: "14px 16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <CheckBoxIcon style={{ fontSize: 17, color: "#EA580C" }} />
              <span style={{ fontSize: 11.5, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Visible Fields &amp; Elements
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[
                { key: "showQrCode", label: "Unique QR Code" },
                { key: "showBarcode", label: "Code-128 Barcode" },
                { key: "showProductName", label: "Product Name" },
                { key: "showSku", label: "SKU / Variant Code" },
                { key: "showPrice", label: "Price / MRP" },
                { key: "showCategory", label: "Category" },
                { key: "showBrand", label: "Brand Name" },
                { key: "showBrandHeader", label: "Brand Header" },
                { key: "showBatch", label: "Batch / Lot No" },
                { key: "showMfgDate", label: "Mfg / Exp Date" },
              ].map(({ key, label }) => {
                const checked = !!activeTemplate[key];
                return (
                  <label
                    key={key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 11.5,
                      fontWeight: checked ? 700 : 500,
                      color: checked ? "#0F172A" : "#64748B",
                      cursor: "pointer",
                      userSelect: "none",
                      padding: "5px 6px",
                      borderRadius: 6,
                      background: checked ? "#F8FAFC" : "transparent",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => updateTemplateField(key, e.target.checked)}
                      style={{ cursor: "pointer", accentColor: "#4F46E5", width: 15, height: 15 }}
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Card 5: Layout Styling (Borders & Alignment) */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 12,
              border: "1.5px solid #E2E8F0",
              padding: "14px 16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <TuneIcon style={{ fontSize: 17, color: "#64748B" }} />
              <span style={{ fontSize: 11.5, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Border &amp; Layout Styling
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
              <div>
                <label style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Border Style</label>
                <select
                  value={activeTemplate.borderStyle || "dashed"}
                  onChange={(e) => updateTemplateField("borderStyle", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "7px 10px",
                    borderRadius: 6,
                    border: "1.5px solid #CBD5E1",
                    fontSize: 12,
                    fontWeight: 600,
                    marginTop: 3,
                  }}
                >
                  <option value="dashed">Dashed (Standard Thermal)</option>
                  <option value="solid">Solid Crisp</option>
                  <option value="double">Double Border</option>
                  <option value="none">Border-less</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Text Alignment</label>
                <select
                  value={activeTemplate.textAlign || "center"}
                  onChange={(e) => updateTemplateField("textAlign", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "7px 10px",
                    borderRadius: 6,
                    border: "1.5px solid #CBD5E1",
                    fontSize: 12,
                    fontWeight: 600,
                    marginTop: 3,
                  }}
                >
                  <option value="center">Center Aligned</option>
                  <option value="left">Left Aligned</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: 10, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Custom Tagline / Disclaimer</label>
              <input
                type="text"
                placeholder="e.g. Scan to Verify Authenticity • Official Seal"
                value={activeTemplate.tagline || ""}
                onChange={(e) => updateTemplateField("tagline", e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 12,
                  marginTop: 3,
                }}
              />
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL: Real-time Live Label Preview & Simulator ── */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: 16,
            border: "1.5px solid #E2E8F0",
            padding: 24,
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            boxSizing: "border-box",
          }}
        >
          {/* Preview Toolbar with Interactive Stepper Zoom */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1.5px solid #F1F5F9",
              paddingBottom: 14,
              marginBottom: 16,
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                Live Thermal Label Preview
              </div>
              <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 2 }}>
                Dimensions: {activeTemplate.widthMm} × {activeTemplate.heightMm} mm • Aspect Ratio 1:1
              </div>
            </div>

            {/* Sample Item Selector & Interactive Stepper Zoom Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {catalogItems.length > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>Sample:</span>
                  <select
                    value={sampleProductIndex}
                    onChange={(e) => setSampleProductIndex(Number(e.target.value))}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: "1.5px solid #CBD5E1",
                      fontSize: 12,
                      fontWeight: 700,
                      maxWidth: 190,
                      color: "#0F172A",
                    }}
                  >
                    {catalogItems.slice(0, 30).map((it, idx) => (
                      <option key={it.key} value={idx}>
                        {it.productName.slice(0, 26)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* ── Interactive [-] [Scale%] [+] Stepper Zoom ── */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "#F8FAFC",
                  borderRadius: 8,
                  border: "1.5px solid #CBD5E1",
                  padding: "2px",
                  gap: 2,
                }}
              >
                <button
                  type="button"
                  title="Zoom Out"
                  onClick={handleZoomOut}
                  disabled={previewScale <= 0.6}
                  style={{
                    width: 28,
                    height: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 6,
                    border: "none",
                    background: previewScale <= 0.6 ? "transparent" : "#FFFFFF",
                    color: previewScale <= 0.6 ? "#CBD5E1" : "#0F172A",
                    fontSize: 17,
                    fontWeight: 900,
                    cursor: previewScale <= 0.6 ? "not-allowed" : "pointer",
                    boxShadow: previewScale <= 0.6 ? "none" : "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                >
                  −
                </button>

                <button
                  type="button"
                  title="Reset Zoom to 100%"
                  onClick={handleZoomReset}
                  style={{
                    minWidth: 50,
                    height: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 6,
                    border: "none",
                    background: "transparent",
                    color: "#4F46E5",
                    fontSize: 12,
                    fontWeight: 900,
                    cursor: "pointer",
                    padding: "0 6px",
                  }}
                >
                  {Math.round(previewScale * 100)}%
                </button>

                <button
                  type="button"
                  title="Zoom In"
                  onClick={handleZoomIn}
                  disabled={previewScale >= 2.5}
                  style={{
                    width: 28,
                    height: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 6,
                    border: "none",
                    background: previewScale >= 2.5 ? "transparent" : "#FFFFFF",
                    color: previewScale >= 2.5 ? "#CBD5E1" : "#0F172A",
                    fontSize: 17,
                    fontWeight: 900,
                    cursor: previewScale >= 2.5 ? "not-allowed" : "pointer",
                    boxShadow: previewScale >= 2.5 ? "none" : "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Live Preview Stage Area */}
          <div
            style={{
              flex: 1,
              background: "radial-gradient(#CBD5E1 1.5px, transparent 1.5px)",
              backgroundSize: "20px 20px",
              backgroundColor: "#F8FAFC",
              borderRadius: 14,
              border: "1.5px dashed #CBD5E1",
              padding: "48px 32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "auto",
              minHeight: 580,
              boxSizing: "border-box",
            }}
          >
            <LabelPreviewCard
              template={activeTemplate}
              product={currentPreviewItem}
              scale={previewScale}
            />
          </div>

          {/* Verification URL Simulator Badge */}
          <div
            style={{
              background: "#F8FAFC",
              border: "1px solid #E2E8F0",
              borderRadius: 10,
              padding: "10px 14px",
              marginTop: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <CheckCircleIcon style={{ fontSize: 18, color: "#10B981" }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#0F172A" }}>
                  Cryptographic Verification URL Encoded in QR
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#64748B",
                    fontFamily: "monospace",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {`${window.location.origin}/#/verify-product?id=${currentPreviewItem.id}&sku=${encodeURIComponent(currentPreviewItem.sku || "")}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/#/verify-product?id=${currentPreviewItem.id}&sku=${encodeURIComponent(currentPreviewItem.sku || "")}`;
                window.open(url, "_blank");
              }}
              style={{
                background: "#EEF2FF",
                color: "#4F46E5",
                border: "1px solid #C7D2FE",
                borderRadius: 6,
                padding: "6px 12px",
                fontSize: 11.5,
                fontWeight: 800,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Test Scan URL
            </button>
          </div>
        </div>
      </div>

      {/* ── BOTTOM SECTION: Bulk Product / SKU Assignment & Batch Print Table ── */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 16,
          border: "1px solid #E2E8F0",
          padding: 22,
          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}
      >
        {/* Table Action Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#0F172A" }}>
              Attach Label Template &amp; Bulk Print Studio
            </div>
            <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
              Select products or individual SKUs to assign the &quot;{activeTemplate.name}&quot; design and print in bulk
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              disabled={selectedItemKeys.size === 0}
              onClick={handleAttachTemplate}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: selectedItemKeys.size > 0 ? "#4F46E5" : "#E2E8F0",
                color: selectedItemKeys.size > 0 ? "#FFFFFF" : "#94A3B8",
                border: "none",
                borderRadius: 8,
                padding: "9px 16px",
                fontSize: 13,
                fontWeight: 700,
                cursor: selectedItemKeys.size > 0 ? "pointer" : "not-allowed",
              }}
            >
              <TuneIcon style={{ fontSize: 16 }} />
              Attach to Selected ({selectedItemKeys.size})
            </button>

            <button
              type="button"
              disabled={selectedItemKeys.size === 0}
              onClick={handleDetachTemplate}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#F8FAFC",
                color: selectedItemKeys.size > 0 ? "#EF4444" : "#94A3B8",
                border: "1px solid #CBD5E1",
                borderRadius: 8,
                padding: "9px 14px",
                fontSize: 13,
                fontWeight: 600,
                cursor: selectedItemKeys.size > 0 ? "pointer" : "not-allowed",
              }}
            >
              Detach Design
            </button>

            <button
              type="button"
              onClick={handleBulkPrintSelected}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#0F172A",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 8,
                padding: "9px 18px",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <PrintIcon style={{ fontSize: 16 }} />
              Bulk Print {selectedItemKeys.size > 0 ? `(${selectedItemKeys.size})` : "Sample"}
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
            flexWrap: "wrap",
          }}
        >
          {/* Search Box */}
          <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
            <SearchIcon style={{ position: "absolute", left: 10, top: 10, fontSize: 18, color: "#94A3B8" }} />
            <input
              type="text"
              placeholder="Search product name, SKU, code, brand..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "8px 12px 8px 36px",
                borderRadius: 8,
                border: "1.5px solid #CBD5E1",
                fontSize: 13,
              }}
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1.5px solid #CBD5E1",
              fontSize: 13,
              color: "#334155",
            }}
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.categoryName}>{c.categoryName}</option>
            ))}
          </select>

          {/* Assignment Status Filter */}
          <select
            value={assignmentFilter}
            onChange={(e) => setAssignmentFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1.5px solid #CBD5E1",
              fontSize: 13,
              color: "#334155",
            }}
          >
            <option value="all">All Assignment Status</option>
            <option value="attached">Custom Template Attached</option>
            <option value="unassigned">Default Fallback</option>
          </select>
        </div>

        {/* Catalog Table */}
        <div style={{ overflowX: "auto", border: "1px solid #E2E8F0", borderRadius: 10 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F8FAFC", borderBottom: "1.5px solid #E2E8F0" }}>
                <th style={{ padding: "12px 14px", width: 40 }}>
                  <input
                    type="checkbox"
                    checked={filteredCatalogItems.length > 0 && selectedItemKeys.size === filteredCatalogItems.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    style={{ cursor: "pointer", accentColor: "#4F46E5", width: 16, height: 16 }}
                  />
                </th>
                <th style={{ padding: "12px 14px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", fontSize: 11 }}>Item / SKU</th>
                <th style={{ padding: "12px 14px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", fontSize: 11 }}>Code &amp; Barcode</th>
                <th style={{ padding: "12px 14px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", fontSize: 11 }}>Category &amp; Brand</th>
                <th style={{ padding: "12px 14px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", fontSize: 11 }}>Price</th>
                <th style={{ padding: "12px 14px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", fontSize: 11 }}>Attached Template</th>
                <th style={{ padding: "12px 14px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", fontSize: 11, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCatalogItems.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 40, textAlign: "center", color: "#64748B" }}>
                    No products or SKUs matched your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCatalogItems.map(item => {
                  const isSelected = selectedItemKeys.has(item.key);
                  const attachedTplId = mappings[item.key] || mappings[`prod_${item.id}`] || (item.sku && mappings[`sku_${item.sku}`]);
                  const attachedTpl = attachedTplId ? templates.find(t => t.id === attachedTplId) : null;

                  return (
                    <tr
                      key={item.key}
                      style={{
                        borderBottom: "1px solid #F1F5F9",
                        background: isSelected ? "#F8FAFF" : "#FFFFFF",
                        transition: "background 0.15s ease",
                      }}
                    >
                      <td style={{ padding: "10px 14px" }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectItem(item.key)}
                          style={{ cursor: "pointer", accentColor: "#4F46E5", width: 16, height: 16 }}
                        />
                      </td>

                      <td style={{ padding: "10px 14px" }}>
                        <div style={{ fontWeight: 700, color: "#0F172A" }}>{item.productName}</div>
                        <div style={{ fontFamily: "monospace", fontSize: 11.5, color: "#4F46E5", marginTop: 2 }}>
                          SKU: {item.sku}
                        </div>
                      </td>

                      <td style={{ padding: "10px 14px" }}>
                        <div style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: "#334155" }}>
                          {item.productCode}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748B" }}>
                          Bar: {item.barcode}
                        </div>
                      </td>

                      <td style={{ padding: "10px 14px" }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>{item.categoryName || "—"}</div>
                        <div style={{ fontSize: 11, color: "#64748B" }}>{item.brandName || "—"}</div>
                      </td>

                      <td style={{ padding: "10px 14px", fontWeight: 800, color: "#059669" }}>
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </td>

                      <td style={{ padding: "10px 14px" }}>
                        {attachedTpl ? (
                          <span
                            style={{
                              background: "#EEF2FF",
                              color: "#4F46E5",
                              border: "1px solid #C7D2FE",
                              padding: "3px 8px",
                              borderRadius: 6,
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <CheckCircleIcon style={{ fontSize: 13 }} />
                            {attachedTpl.name}
                          </span>
                        ) : (
                          <span
                            style={{
                              background: "#F1F5F9",
                              color: "#64748B",
                              padding: "3px 8px",
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 600,
                            }}
                          >
                            Default Fallback
                          </span>
                        )}
                      </td>

                      <td style={{ padding: "10px 14px", textAlign: "right" }}>
                        <button
                          type="button"
                          onClick={() => printCustomLabel(item, attachedTpl || activeTemplate, notify)}
                          title="Print this Label"
                          style={{
                            background: "#F8FAFC",
                            border: "1px solid #CBD5E1",
                            borderRadius: 6,
                            padding: "6px 10px",
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 700,
                            color: "#334155",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <PrintIcon style={{ fontSize: 14 }} />
                          Print
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Save As New Template Modal ── */}
      {showSaveModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              maxWidth: 440,
              width: "100%",
              padding: 24,
              boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: "#0F172A", marginBottom: 6 }}>
              Create New Label Template
            </div>
            <div style={{ fontSize: 12.5, color: "#64748B", marginBottom: 16 }}>
              Give your custom label layout a name to save it to your library.
            </div>

            <input
              type="text"
              placeholder="e.g. Luxury Jewellery 40×20mm or Warehouse Pallet"
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "10px 14px",
                borderRadius: 8,
                border: "1.5px solid #CBD5E1",
                fontSize: 14,
                marginBottom: 20,
              }}
              autoFocus
            />

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 8,
                  border: "1px solid #CBD5E1",
                  background: "#F8FAFC",
                  color: "#475569",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateNewTemplate}
                style={{
                  padding: "9px 20px",
                  borderRadius: 8,
                  border: "none",
                  background: "#4F46E5",
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Create Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
