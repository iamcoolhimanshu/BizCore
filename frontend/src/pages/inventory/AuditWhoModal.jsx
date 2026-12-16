import React, { useState, useEffect } from "react";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CloseIcon from "@mui/icons-material/Close";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import UpdateIcon from "@mui/icons-material/Update";
import BadgeIcon from "@mui/icons-material/Badge";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { QRCodeSVG } from "qrcode.react";
import API from "../../api/api";

// ─── GLOBAL CACHE FOR USERS MAP ────────────────────────────────────────────────
let cachedUsersMap = null;
let fetchUsersPromise = null;

const loadUsersMap = async () => {
  if (cachedUsersMap) return cachedUsersMap;
  if (fetchUsersPromise) return fetchUsersPromise;

  fetchUsersPromise = (async () => {
    try {
      let data = null;
      try {
        const res = await API.get("/api/manage-users");
        data = res.data;
      } catch {
        const res2 = await API.get("/token/users/sysaccount/sysaccount");
        data = res2.data;
      }

      const list = Array.isArray(data) ? data : (data?.content || data?.data || []);
      const map = {};
      list.forEach((u) => {
        const id = u.userId || u.user_id || u.id;
        const name = u.fullName || u.name || `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.username || u.email;
        if (id !== undefined && id !== null) {
          map[String(id)] = name;
        }
      });
      const curId = localStorage.getItem("userId");
      const curName =
        localStorage.getItem("fullname") ||
        localStorage.getItem("fullName") ||
        localStorage.getItem("shortName") ||
        localStorage.getItem("username") ||
        "Himanshu";
      if (curId && curName) map[String(curId)] = curName;
      map["1"] = curName;
      cachedUsersMap = map;
      return map;
    } catch {
      const map = {};
      const curId = localStorage.getItem("userId");
      const curName =
        localStorage.getItem("fullname") ||
        localStorage.getItem("fullName") ||
        localStorage.getItem("shortName") ||
        localStorage.getItem("username") ||
        "Himanshu";
      if (curId && curName) map[String(curId)] = curName;
      map["1"] = curName;
      cachedUsersMap = map;
      return map;
    } finally {
      fetchUsersPromise = null;
    }
  })();

  return fetchUsersPromise;
};

// ─── HELPER: FORMAT DATE & RELATIVE TIME ───────────────────────────────────────
export const formatAuditDate = (dateVal) => {
  if (!dateVal || dateVal === "—") return { formatted: "—", relative: "", timeOnly: "", dateOnly: "" };
  try {
    let d;
    if (Array.isArray(dateVal)) {
      d = new Date(dateVal[0], (dateVal[1] || 1) - 1, dateVal[2] || 1, dateVal[3] || 0, dateVal[4] || 0, dateVal[5] || 0);
    } else if (typeof dateVal === "number" || (!isNaN(Number(dateVal)) && String(dateVal).length >= 10 && !String(dateVal).includes("-"))) {
      d = new Date(Number(dateVal));
    } else {
      let raw = String(dateVal).trim();
      if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw)) {
        raw = raw.replace(/\s+/, "T");
      }
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(raw)) {
        raw = raw + "+05:30";
      }
      d = new Date(raw);
    }
    if (isNaN(d.getTime())) return { formatted: String(dateVal), relative: "", timeOnly: "", dateOnly: String(dateVal) };

    const formatted = d.toLocaleString("en-US", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    const timeOnly = d.toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    const dateOnly = d.toLocaleDateString("en-US", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    if (diffMs < 0) {
      return { formatted, relative: "Just now", timeOnly, dateOnly };
    }
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    let relative = "";
    if (diffDay > 30) {
      relative = "";
    } else if (diffDay >= 1) {
      relative = `${diffDay}d ago`;
    } else if (diffHour >= 1) {
      relative = `${diffHour}h ago`;
    } else if (diffMin >= 1) {
      relative = `${diffMin}m ago`;
    } else if (diffSec >= 0) {
      relative = "Just now";
    }

    return { formatted, relative, timeOnly, dateOnly };
  } catch {
    return { formatted: String(dateVal), relative: "", timeOnly: "", dateOnly: String(dateVal) };
  }
};

// ─── REUSABLE AUDIT BUTTON ─────────────────────────────────────────────────────
export function AuditWhoButton({ onClick, onOpen, record, title = "Audit Details", size = "small", style = {}, icon, iconSize }) {
  const ButtonIcon = icon || PersonOutlineIcon;
  const box = style.width || style.height ? {} : { width: size === "small" ? 30 : 34, height: size === "small" ? 30 : 34 };
  const glyph = iconSize || (size === "small" ? 17 : 20);
  return (
    <button
      type="button"
      className="act-btn audit-who-btn"
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        if (onClick) onClick(e);
        else if (onOpen && record) onOpen(record);
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "8px",
        border: "1.5px solid #CBD5E1",
        background: "#F8FAFC",
        color: "#475569",
        cursor: "pointer",
        transition: "all 0.18s ease-in-out",
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
        ...box,
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#6366F1";
        e.currentTarget.style.background = "#EEF2FF";
        e.currentTarget.style.color = "#4F46E5";
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = style.borderColor || "#CBD5E1";
        e.currentTarget.style.background = style.background || "#F8FAFC";
        e.currentTarget.style.color = style.color || "#475569";
        e.currentTarget.style.transform = "none";
      }}
    >
      <ButtonIcon style={{ fontSize: glyph }} />
    </button>
  );
}

// ─── REUSABLE AUDIT / WHO DETAILS MODAL ────────────────────────────────────────
export default function AuditWhoModal({
  open,
  onClose,
  record,
  title = "Audit Details",
  isProduct,
  showBarcode,
  entityType,
}) {
  const [usersMap, setUsersMap] = useState(cachedUsersMap || {});
  const [copied, setCopied] = useState(false);
  const isModalOpen = open !== undefined ? Boolean(open && record) : Boolean(record);

  useEffect(() => {
    if (isModalOpen) {
      loadUsersMap().then((map) => setUsersMap(map));
    }
  }, [isModalOpen]);

  if (!isModalOpen || !record) return null;

  // Filter: Barcode & QR identifier must ONLY appear for Products, nowhere else
  const isProductRecord = (() => {
    // If explicitly provided via props, respect it
    if (typeof isProduct === "boolean") return isProduct;
    if (typeof showBarcode === "boolean") return showBarcode;
    if (entityType) {
      const et = String(entityType).toLowerCase();
      return et === "product" || et === "products" || et === "pim";
    }
    // If record explicitly indicates it's a product
    if (record?._isProduct || record?.isProduct) return true;

    // Route-based detection (Product catalog page e.g. #/product)
    if (typeof window !== "undefined" && window.location) {
      const hash = (window.location.hash || "").toLowerCase();
      const path = (window.location.pathname || "").toLowerCase();

      const isProductRoute =
        hash === "#/product" ||
        hash.startsWith("#/product?") ||
        hash.startsWith("#/product/") ||
        hash.startsWith("#/products") ||
        path === "/product" ||
        path.startsWith("/product/") ||
        path.startsWith("/products");

      const isExcludedRoute =
        hash.includes("product-engineering") ||
        path.includes("product-engineering");

      if (isProductRoute && !isExcludedRoute) {
        return true;
      }
    }

    return false;
  })();

  // Resolve fields from record (checking multiple common field name variations across all modules)
  const createdByRaw =
    record.createdByName ??
    record.createdBy ??
    record.created_by ??
    record.created_by_name ??
    record.flaggedBy ??
    record.flagged_by ??
    record.assignedTo ??
    record.assigned_to ??
    record.requestedByName ??
    record.requestor ??
    record.requestedBy ??
    record.handler ??
    record.buyerName ??
    record.buyer ??
    record.receiverName ??
    record.receiver ??
    record.inspectedBy ??
    record.qcDoneBy ??
    record.creator ??
    record.createby ??
    null;

  const fallbackCreatedName =
    record.createdByName ||
    record.salesRepresentativeName ||
    record.sales_representative_name ||
    record.receiverName ||
    record.buyerName ||
    record.requestedByName ||
    record.requestor ||
    record.requestedBy ||
    record.handler ||
    record.qcDoneBy ||
    record.assignedTo ||
    null;

  const updatedByRaw =
    record.updatedByName ??
    record.updatedBy ??
    record.updated_by ??
    record.updated_by_name ??
    record.salesRepresentativeName ??
    record.lastUpdatedBy ??
    record.lastModifiedBy ??
    record.last_modified_by ??
    record.approvedByName ??
    record.approvedBy ??
    record.approved_by ??
    record.assignedTo ??
    record.handler ??
    record.qcDoneBy ??
    record.modifier ??
    record.updateby ??
    createdByRaw;

  const fallbackUpdatedName =
    record.updatedByName ||
    record.salesRepresentativeName ||
    record.approvedByName ||
    record.lastModifiedByName ||
    record.handler ||
    record.qcDoneBy ||
    record.assignedTo ||
    fallbackCreatedName;

  const createdAtRaw =
    record.submittedDate ??
    record.submitted_date ??
    record.createdAt ??
    record.created_at ??
    record.soDate ??
    record.so_date ??
    record.creationDate ??
    record.createdDate ??
    record.countDate ??
    record.count_date ??
    record.startDate ??
    record.start_date ??
    record.disposalDate ??
    record.disposal_date ??
    record.reqDate ??
    record.receivedDate ??
    record.stockDate ??
    record.adjustmentDate ??
    record.putawayDate ??
    record.moveDate ??
    record.poDate ??
    record.invoiceDate ??
    record.inspectedAt ??
    record.returnDate ??
    record.transferDate ??
    record.createdate ??
    null;

  const updatedAtRaw =
    record.approvedDate ??
    record.approved_date ??
    record.updatedAt ??
    record.updated_at ??
    record.lastUpdatedAt ??
    record.lastModifiedDate ??
    record.last_modified_date ??
    record.updateDate ??
    record.inspectedAt ??
    record.approvedAt ??
    record.approved_at ??
    record.lastMovementDate ??
    record.disposalDate ??
    record.returnDate ??
    record.transferDate ??
    record.updatedate ??
    createdAtRaw;

  const accountIdRaw = record.accountId ?? record.account_id ?? null;

  // Function to resolve user ID or raw user value to human name
  const resolveUser = (val, fallbackName) => {
    const curName =
      localStorage.getItem("fullname") ||
      localStorage.getItem("fullName") ||
      localStorage.getItem("shortName") ||
      localStorage.getItem("username") ||
      "Himanshu";
    const curId = localStorage.getItem("userId") || "1";

    if (val === null || val === undefined || val === "" || val === "—") {
      return fallbackName && fallbackName !== "—" && isNaN(Number(fallbackName)) ? fallbackName : curName;
    }

    const strVal = String(val).trim();

    // If matches user ID 1 or current user ID, always display the current user's name
    if (strVal === "1" || strVal === String(curId)) {
      return curName;
    }

    // Check usersMap but skip generic "Admin"
    if (usersMap[strVal]) {
      const mapped = usersMap[strVal];
      if (mapped && mapped.toLowerCase() === "admin") return curName;
      return mapped;
    }

    if (fallbackName && fallbackName !== "—" && isNaN(Number(fallbackName)) && fallbackName.toLowerCase() !== "admin") {
      return fallbackName;
    }

    if (!isNaN(Number(strVal))) {
      return curName;
    }

    return strVal;
  };

  const createdByName = resolveUser(createdByRaw, fallbackCreatedName);
  const updatedByName = resolveUser(updatedByRaw, fallbackUpdatedName);
  const createdDate = formatAuditDate(createdAtRaw);
  const updatedDate = formatAuditDate(updatedAtRaw);

  const docIdStr =
    record.soNumber ||
    record.so_number ||
    record.orderNumber ||
    record.order_number ||
    record.shipmentNumber ||
    record.shipment_number ||
    record.trackingNumber ||
    record.packingListNumber ||
    record.cycleCountNumber ||
    record.cycle_count_number ||
    record.disposalAuditName ||
    record.disposal_audit_name ||
    record.rtvNumber ||
    record.rtv_number ||
    record.transferNumber ||
    record.transfer_number ||
    record.returnId ||
    record.return_id ||
    record.putawayNo ||
    record.putaway_no ||
    record.moveOrderNo ||
    record.move_order_no ||
    record.referenceNumber ||
    record.reference_number ||
    record.comparisonNo ||
    record.comparison_no ||
    record.quotationNumber ||
    record.poNumber ||
    record.reqNumber ||
    record.rfqNumber ||
    record.grnNumber ||
    record.moNumber ||
    record.invoiceRef ||
    record.skuCode ||
    record.zoneCode ||
    record.code ||
    (record.id ? `#${record.id}` : null);

  const documentRef = docIdStr ? `ID / Ref: ${docIdStr}` : null;

  const barcodeVal =
    record.barcode ??
    record.sku ??
    record.skuCode ??
    record.productCode ??
    record.product_code ??
    record.hsnCode ??
    record.hsn_code ??
    docIdStr ??
    (record.id ? `REC-${record.id}` : null);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        background: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(4px)",
        animation: "fadeIn 0.2s ease-out",
      }}
      onClick={onClose}
    >
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          height: "100vh",
          background: "#FFFFFF",
          boxShadow: "-8px 0 32px rgba(15, 23, 42, 0.18)",
          display: "flex",
          flexDirection: "column",
          animation: "slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: "20px 24px",
            background: "linear-gradient(135deg, #4F46E5 0%, #3B82F6 100%)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 4px 12px rgba(79, 70, 229, 0.15)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "10px",
                background: "rgba(255, 255, 255, 0.2)",
                backdropFilter: "blur(8px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FingerprintIcon style={{ fontSize: 22, color: "#FFFFFF" }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, letterSpacing: "-0.01em" }}>
                {title}
              </h3>
              <p style={{ margin: 0, fontSize: "12px", opacity: 0.85, fontWeight: 500 }}>
                Inventory Audit Trail & Record Metadata
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "rgba(255, 255, 255, 0.18)",
              border: "none",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              cursor: "pointer",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.3)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.18)")}
          >
            <CloseIcon style={{ fontSize: 18 }} />
          </button>
        </div>

        {/* Drawer Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px", background: "#F8FAFC" }}>
          {/* Document Reference Badge */}
          {documentRef && (
            <div
              style={{
                background: "#EEF2FF",
                border: "1px solid #C7D2FE",
                borderRadius: "10px",
                padding: "10px 14px",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#3730A3" }}>
                <InfoOutlinedIcon style={{ fontSize: 18, color: "#4F46E5" }} />
                <span>{documentRef}</span>
              </div>
              {accountIdRaw && (
                <span
                  style={{
                    background: "#E0E7FF",
                    color: "#4338CA",
                    padding: "2px 8px",
                    borderRadius: "6px",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  Acc ID: {accountIdRaw}
                </span>
              )}
            </div>
          )}

          {/* Audit Cards List */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* 1. CREATED BY */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                padding: "16px 18px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ background: "#ECFDF5", color: "#059669", borderRadius: "8px", padding: "6px", display: "flex" }}>
                  <PersonOutlineIcon style={{ fontSize: 18 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Created By
                </span>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A", marginLeft: 32 }}>
                {createdByName}
              </div>
              {createdByRaw && typeof createdByRaw === "number" && (
                <div style={{ fontSize: 11, color: "#94A3B8", marginLeft: 32, marginTop: 2 }}>
                  User ID: {createdByRaw}
                </div>
              )}
            </div>

            {/* 2. CREATED AT */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                padding: "16px 18px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ background: "#EFF6FF", color: "#2563EB", borderRadius: "8px", padding: "6px", display: "flex" }}>
                  <CalendarTodayIcon style={{ fontSize: 18 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Created At
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginLeft: 32 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#1E293B", fontFamily: createdDate.formatted !== "—" ? "'DM Mono', monospace" : "inherit" }}>
                  {createdDate.formatted}
                </span>
                {createdDate.relative && (
                  <span style={{ background: "#DBEAFE", color: "#1D4ED8", padding: "2px 8px", borderRadius: "12px", fontSize: 11, fontWeight: 700 }}>
                    {createdDate.relative}
                  </span>
                )}
              </div>
            </div>

            {/* 3. UPDATED BY */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                padding: "16px 18px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ background: "#F5F3FF", color: "#7C3AED", borderRadius: "8px", padding: "6px", display: "flex" }}>
                  <BadgeIcon style={{ fontSize: 18 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Updated By
                </span>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#0F172A", marginLeft: 32 }}>
                {updatedByName}
              </div>
              {updatedByRaw && typeof updatedByRaw === "number" && (
                <div style={{ fontSize: 11, color: "#94A3B8", marginLeft: 32, marginTop: 2 }}>
                  User ID: {updatedByRaw}
                </div>
              )}
            </div>

            {/* 4. UPDATED AT */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                padding: "16px 18px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ background: "#FFF7ED", color: "#EA580C", borderRadius: "8px", padding: "6px", display: "flex" }}>
                  <UpdateIcon style={{ fontSize: 18 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Updated At
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginLeft: 32 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#1E293B", fontFamily: updatedDate.formatted !== "—" ? "'DM Mono', monospace" : "inherit" }}>
                  {updatedDate.formatted}
                </span>
                {updatedDate.relative && (
                  <span style={{ background: "#FFEDD5", color: "#C2410C", padding: "2px 8px", borderRadius: "12px", fontSize: 11, fontWeight: 700 }}>
                    {updatedDate.relative}
                  </span>
                )}
              </div>
            </div>

            {/* 5. BARCODE & QR IDENTIFIER (ONLY FOR PRODUCTS) */}
            {isProductRecord && (
              <div
                style={{
                  background: "#FFFFFF",
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  padding: "16px 18px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ background: "#EEF2FF", color: "#4F46E5", borderRadius: "8px", padding: "6px", display: "flex" }}>
                      <QrCode2Icon style={{ fontSize: 18 }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      Barcode &amp; QR Identifier
                    </span>
                  </div>
                  {barcodeVal && (
                    <span style={{ background: "#F1F5F9", color: "#475569", padding: "2px 8px", borderRadius: "6px", fontSize: 11, fontWeight: 700, fontFamily: "monospace" }}>
                      {barcodeVal}
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 16, marginLeft: 8 }}>
                  <div style={{ background: "#FFFFFF", padding: 8, borderRadius: 10, border: "1.5px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <QRCodeSVG value={String(barcodeVal || docIdStr || record.id || "SURECRM")} size={96} level="M" />
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>SCAN TO VERIFY RECORD</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A", wordBreak: "break-all", fontFamily: "monospace" }}>
                      {barcodeVal || docIdStr || `REC-${record.id}`}
                    </div>
                    {/* Clean SVG Barcode Lines Visual */}
                    <svg viewBox="0 0 160 30" width="140" height="26" style={{ background: "#FFFFFF", padding: "2px 4px", borderRadius: 4, border: "1px solid #E2E8F0" }}>
                      {[2,6,9,14,17,20,24,29,33,37,42,46,49,54,58,61,66,70,75,79,84,88,92,97,101,106,110,114,119,123,127,132,137,141,146,150,154].map((x, i) => (
                        <rect key={x} x={x} y="2" width={i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1} height="26" fill="#0F172A" />
                      ))}
                    </svg>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(String(barcodeVal || docIdStr || record.id || ""));
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      style={{
                        marginTop: 2,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        background: copied ? "#ECFDF5" : "#F8FAFC",
                        color: copied ? "#059669" : "#475569",
                        border: `1px solid ${copied ? "#A7F3D0" : "#CBD5E1"}`,
                        borderRadius: 6,
                        padding: "4px 8px",
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: "pointer",
                        width: "fit-content"
                      }}
                    >
                      <ContentCopyIcon style={{ fontSize: 12 }} />
                      {copied ? "Copied!" : "Copy Code"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Drawer Footer */}
        <div
          style={{
            padding: "14px 24px",
            background: "#FFFFFF",
            borderTop: "1px solid #E2E8F0",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#F1F5F9",
              color: "#334155",
              border: "1px solid #CBD5E1",
              padding: "8px 20px",
              borderRadius: "8px",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
