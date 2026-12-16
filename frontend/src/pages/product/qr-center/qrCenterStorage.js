/**
 * QR Center Storage Service
 * Persistently stores and retrieves QR & Barcode Label Templates and Product/SKU assignments.
 */

const STORAGE_KEY_TEMPLATES = "surecrm_product_qr_templates";
const STORAGE_KEY_MAPPINGS = "surecrm_product_label_mappings";

export const LABEL_SIZE_PRESETS = [
  { id: "50x25", name: '50 × 25 mm (2" × 1") Standard Thermal', widthMm: 50, heightMm: 25, unit: "mm" },
  { id: "50x50", name: '50 × 50 mm (2" × 2") Square Retail', widthMm: 50, heightMm: 50, unit: "mm" },
  { id: "50x75", name: '50 × 75 mm (2" × 3") Retail Tag / Passport', widthMm: 50, heightMm: 75, unit: "mm" },
  { id: "50x80", name: '50 × 80 mm (2" × 3.2") Portrait Product Tag', widthMm: 50, heightMm: 80, unit: "mm" },
  { id: "75x50", name: '75 × 50 mm (3" × 2") Shelf Edge Tag', widthMm: 75, heightMm: 50, unit: "mm" },
  { id: "100x50", name: '100 × 50 mm (4" × 2") Shipping Box', widthMm: 100, heightMm: 50, unit: "mm" },
  { id: "100x150", name: '100 × 150 mm (4" × 6") Master Carton / Pallet', widthMm: 100, heightMm: 150, unit: "mm" },
  { id: "40x20", name: '40 × 20 mm (1.5" × 0.8") Compact Jewelry', widthMm: 40, heightMm: 20, unit: "mm" },
  { id: "custom", name: "Custom Dimensions...", widthMm: 60, heightMm: 40, unit: "mm" }
];

export const DEFAULT_TEMPLATES = [
  {
    id: "tpl_standard_thermal_50x25",
    name: 'Standard Thermal 50×25mm (2"×1")',
    widthMm: 50,
    heightMm: 25,
    unit: "mm",
    labelType: "thermal",
    orientation: "portrait",
    companyName: "BIZCORE",
    subHeader: "PRODUCT IDENTIFIER",
    logoUrl: "",
    showLogo: true,
    showBrandHeader: true,
    showQrCode: true,
    qrSize: 76,
    showBarcode: true,
    barcodeHeight: 28,
    barcodeType: "CODE128",
    showProductName: true,
    showSku: true,
    showCategory: true,
    showBrand: true,
    showPrice: true,
    priceCurrency: "₹",
    showBatch: false,
    showMfgDate: false,
    showExpDate: false,
    tagline: "",
    borderStyle: "dashed",
    borderColor: "#475569",
    borderWidth: 1.5,
    borderRadius: 8,
    textAlign: "center",
    primaryColor: "#0F172A",
    accentColor: "#059669",
    isDefault: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "tpl_square_retail_50x50",
    name: 'Square Retail Tag 50×50mm (2"×2")',
    widthMm: 50,
    heightMm: 50,
    unit: "mm",
    labelType: "thermal",
    orientation: "square",
    companyName: "BIZCORE RETAIL",
    subHeader: "CERTIFIED ORIGINAL",
    logoUrl: "",
    showLogo: true,
    showBrandHeader: true,
    showQrCode: true,
    qrSize: 96,
    showBarcode: true,
    barcodeHeight: 32,
    barcodeType: "CODE128",
    showProductName: true,
    showSku: true,
    showCategory: true,
    showBrand: true,
    showPrice: true,
    priceCurrency: "₹",
    showBatch: true,
    showMfgDate: false,
    showExpDate: false,
    tagline: "Scan to Verify Authenticity",
    borderStyle: "solid",
    borderColor: "#0F172A",
    borderWidth: 1.5,
    borderRadius: 10,
    textAlign: "center",
    primaryColor: "#0F172A",
    accentColor: "#2563EB",
    isDefault: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "tpl_shelf_label_75x50",
    name: 'Shelf Edge / Bin Tag 75×50mm (3"×2")',
    widthMm: 75,
    heightMm: 50,
    unit: "mm",
    labelType: "thermal",
    orientation: "landscape",
    companyName: "BIZCORE STORE",
    subHeader: "SHELF DISPLAY",
    logoUrl: "",
    showLogo: true,
    showBrandHeader: true,
    showQrCode: true,
    qrSize: 84,
    showBarcode: true,
    barcodeHeight: 32,
    barcodeType: "CODE128",
    showProductName: true,
    showSku: true,
    showCategory: true,
    showBrand: true,
    showPrice: true,
    priceCurrency: "₹",
    showBatch: false,
    showMfgDate: false,
    showExpDate: false,
    tagline: "Best Price Guaranteed",
    borderStyle: "solid",
    borderColor: "#CBD5E1",
    borderWidth: 1,
    borderRadius: 8,
    textAlign: "left",
    primaryColor: "#0F172A",
    accentColor: "#D97706",
    isDefault: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "tpl_master_carton_100x150",
    name: 'Warehouse Carton / Pallet 100×150mm (4"×6")',
    widthMm: 100,
    heightMm: 150,
    unit: "mm",
    labelType: "shipping",
    orientation: "portrait",
    companyName: "BIZCORE LOGISTICS",
    subHeader: "MASTER PACKAGING & DISPATCH",
    logoUrl: "",
    showLogo: true,
    showBrandHeader: true,
    showQrCode: true,
    qrSize: 130,
    showBarcode: true,
    barcodeHeight: 46,
    barcodeType: "CODE128",
    showProductName: true,
    showSku: true,
    showCategory: true,
    showBrand: true,
    showPrice: true,
    priceCurrency: "₹",
    showBatch: true,
    showMfgDate: true,
    showExpDate: true,
    tagline: "DO NOT ACCEPT IF SEAL BROKEN",
    borderStyle: "solid",
    borderColor: "#0F172A",
    borderWidth: 2,
    borderRadius: 6,
    textAlign: "left",
    primaryColor: "#0F172A",
    accentColor: "#4F46E5",
    isDefault: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z"
  }
];

// Helper to notify listeners of changes
function notifyStorageChange(type, detail) {
  try {
    window.dispatchEvent(new CustomEvent("surecrm_qr_storage_update", { detail: { type, detail } }));
  } catch (e) {
    // Ignore in non-browser env
  }
}

/**
 * Get all saved templates from localStorage or fallback to defaults
 */
export function getSavedTemplates() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TEMPLATES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Error reading QR templates:", e);
  }
  // Initialize with defaults if empty
  try {
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(DEFAULT_TEMPLATES));
  } catch (e) {}
  return DEFAULT_TEMPLATES;
}

/**
 * Get a single template by ID
 */
export function getTemplateById(templateId) {
  const all = getSavedTemplates();
  return all.find(t => t.id === templateId) || all[0] || DEFAULT_TEMPLATES[0];
}

/**
 * Save or update a template
 */
export function saveTemplate(template) {
  if (!template) return null;
  const all = getSavedTemplates();
  const now = new Date().toISOString();
  
  let targetId = template.id;
  if (!targetId || targetId.startsWith("temp_")) {
    targetId = "tpl_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7);
  }

  const updatedTemplate = {
    ...template,
    id: targetId,
    updatedAt: now,
    createdAt: template.createdAt || now,
  };

  const existingIdx = all.findIndex(t => t.id === targetId);
  let updatedList;
  if (existingIdx >= 0) {
    updatedList = [...all];
    updatedList[existingIdx] = updatedTemplate;
  } else {
    updatedList = [updatedTemplate, ...all];
  }

  try {
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(updatedList));
    notifyStorageChange("template_saved", updatedTemplate);
  } catch (e) {
    console.error("Failed to persist template:", e);
  }

  return updatedTemplate;
}

/**
 * Delete a template by ID
 */
export function deleteTemplate(templateId) {
  const all = getSavedTemplates();
  if (all.length <= 1) {
    throw new Error("Cannot delete the only remaining template. Keep at least one template.");
  }
  const filtered = all.filter(t => t.id !== templateId);
  try {
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(filtered));
    
    // Clean up mappings pointing to deleted template
    const mappings = getProductMappings();
    let hasChanges = false;
    const cleanMappings = { ...mappings };
    Object.keys(cleanMappings).forEach(key => {
      if (cleanMappings[key] === templateId) {
        delete cleanMappings[key];
        hasChanges = true;
      }
    });
    if (hasChanges) {
      localStorage.setItem(STORAGE_KEY_MAPPINGS, JSON.stringify(cleanMappings));
    }

    notifyStorageChange("template_deleted", { templateId });
  } catch (e) {
    console.error("Failed to delete template:", e);
  }
  return filtered;
}

/**
 * Duplicate a template
 */
export function duplicateTemplate(templateId) {
  const source = getTemplateById(templateId);
  if (!source) return null;
  const clone = {
    ...source,
    id: "tpl_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
    name: `${source.name} (Copy)`,
    isDefault: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  return saveTemplate(clone);
}

/**
 * Get all product & SKU to template mappings
 * Key format: "prod_${id}" or "sku_${skuCode}" or "prod_sku_${productId}_${sku}"
 * Value: templateId
 */
export function getProductMappings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MAPPINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Error reading product label mappings:", e);
  }
  return {};
}

/**
 * Find the attached template for a product or SKU
 */
export function getAttachedTemplate(productId, sku) {
  const mappings = getProductMappings();
  let templateId = null;

  if (sku && productId) {
    templateId = mappings[`prod_sku_${productId}_${sku}`];
  }
  if (!templateId && sku) {
    templateId = mappings[`sku_${sku}`];
  }
  if (!templateId && productId) {
    templateId = mappings[`prod_${productId}`];
  }

  if (templateId) {
    const tpl = getTemplateById(templateId);
    if (tpl) return tpl;
  }

  return null; // Return null if no attached template, allowing caller to use default fallback
}

/**
 * Attach a template to multiple items
 * items: array of { id, sku, productCode, type: 'product'|'variant' }
 */
export function attachTemplateToItems(templateId, items) {
  if (!templateId || !Array.isArray(items) || items.length === 0) return 0;
  const mappings = getProductMappings();
  let count = 0;

  items.forEach(item => {
    if (item.id) {
      mappings[`prod_${item.id}`] = templateId;
      count++;
    }
    if (item.sku) {
      mappings[`sku_${item.sku}`] = templateId;
    }
    if (item.id && item.sku) {
      mappings[`prod_sku_${item.id}_${item.sku}`] = templateId;
    }
  });

  try {
    localStorage.setItem(STORAGE_KEY_MAPPINGS, JSON.stringify(mappings));
    notifyStorageChange("mappings_updated", { templateId, count });
  } catch (e) {
    console.error("Failed to save product mappings:", e);
  }

  return count;
}

/**
 * Detach template from specified items
 */
export function detachTemplateFromItems(items) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const mappings = getProductMappings();
  let count = 0;

  items.forEach(item => {
    if (item.id && mappings[`prod_${item.id}`]) {
      delete mappings[`prod_${item.id}`];
      count++;
    }
    if (item.sku && mappings[`sku_${item.sku}`]) {
      delete mappings[`sku_${item.sku}`];
      count++;
    }
    if (item.id && item.sku && mappings[`prod_sku_${item.id}_${item.sku}`]) {
      delete mappings[`prod_sku_${item.id}_${item.sku}`];
      count++;
    }
  });

  try {
    localStorage.setItem(STORAGE_KEY_MAPPINGS, JSON.stringify(mappings));
    notifyStorageChange("mappings_updated", { count });
  } catch (e) {
    console.error("Failed to delete product mappings:", e);
  }

  return count;
}

export default {
  LABEL_SIZE_PRESETS,
  DEFAULT_TEMPLATES,
  getSavedTemplates,
  getTemplateById,
  saveTemplate,
  deleteTemplate,
  duplicateTemplate,
  getProductMappings,
  getAttachedTemplate,
  attachTemplateToItems,
  detachTemplateFromItems,
};
