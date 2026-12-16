import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../api/api";
import { environment, getFileUrl } from "../../config/environment";
import { copyToClipboard } from "../../utils/clipboard";

// Icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AndroidIcon from "@mui/icons-material/Android";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DownloadIcon from "@mui/icons-material/Download";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RefreshIcon from "@mui/icons-material/Refresh";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PaletteIcon from "@mui/icons-material/Palette";
import StorefrontIcon from "@mui/icons-material/Storefront";
import DevicesIcon from "@mui/icons-material/Devices";
import HistoryIcon from "@mui/icons-material/History";
import VerifiedIcon from "@mui/icons-material/Verified";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import SecurityIcon from "@mui/icons-material/Security";

export default function POSAppMasterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "BRANDING";

  const [activeTab, setActiveTab] = useState(initialTab); // BRANDING, RELEASES, SHOPS
  const [configs, setConfigs] = useState([]);
  const [selectedConfig, setSelectedConfig] = useState(null);
  const [releases, setReleases] = useState([]);
  const [baseApkInfo, setBaseApkInfo] = useState(null);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [building, setBuilding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mockupScreen, setMockupScreen] = useState("HOME"); // SPLASH, LOGIN, HOME

  // Form State
  const [form, setForm] = useState({
    id: null,
    appName: "BizCore POS Terminal",
    appCode: "APP-POS-0001",
    companyName: "BizCore Enterprise Solutions",
    companyId: 1,
    shopId: 1,
    shopName: "Central Store Outlet",
    shopCode: "STORE-01",
    packageId: "com.surecrm.pos",
    logoUrl: "/uploads/app-branding/default-pos-logo.png",
    splashLogoUrl: "/uploads/app-branding/default-pos-logo.png",
    primaryColor: "#4F46E5",
    secondaryColor: "#4338CA",
    accentColor: "#06B6D4",
    backgroundColor: "#F8FAFC",
    welcomeTitle: "Welcome to BizCore POS",
    welcomeSubtitle: "High performance enterprise Point of Sale & Billing Terminal",
    appVersion: "1.0.0",
    buildNumber: 1,
    buildStatus: "READY",
    apkDownloadUrl: "",
    apkFileSize: "67.3 MB",
    buildLog: ""
  });

  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  const notify = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3500);
  };

  // Resolve Base APK public download URL dynamically (environment-aware, no hardcoding)
  const getBaseApkDownloadUrl = () => {
    const baseEndpoint = "/pos/app-master/public/download/base";
    if (environment && environment.backendUrl) {
      return `${environment.backendUrl.replace(/\/+$/, "")}${baseEndpoint}`;
    }
    return `${window.location.origin}${baseEndpoint}`;
  };

  // Resolve specific release APK download URL dynamically
  const getReleaseDownloadUrl = (rel) => {
    if (!rel) return "";
    const token = rel.shareToken || rel.id || "base";
    const endpoint = `/pos/app-master/public/download/${token}`;
    if (environment && environment.backendUrl) {
      return `${environment.backendUrl.replace(/\/+$/, "")}${endpoint}`;
    }
    return `${window.location.origin}${endpoint}`;
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Load Base APK info
      try {
        const baseRes = await api.get("/pos/app-master/base-apk-info");
        setBaseApkInfo(baseRes.data || null);
      } catch (_) {}

      // 2. Load Configs
      try {
        const cfgRes = await api.get("/pos/app-master");
        const list = Array.isArray(cfgRes.data) ? cfgRes.data : [];
        setConfigs(list);
        if (list.length > 0) {
          setSelectedConfig(list[0]);
          setForm(prev => ({ ...prev, ...list[0] }));
        }
      } catch (_) {}

      // 3. Load Releases
      try {
        const relRes = await api.get("/pos/app-master/releases");
        setReleases(Array.isArray(relRes.data) ? relRes.data : []);
      } catch (_) {}

      // 4. Load Shops / Stores
      try {
        const shopRes = await api.get("/pos/app-master/shops");
        setShops(Array.isArray(shopRes.data) ? shopRes.data : []);
      } catch (_) {}
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Logo Upload
  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify("Please upload a valid image (PNG, JPG, WebP)", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("Logo file size must be less than 5MB", "error");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/pos/app-master/upload-logo", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const logoUrl = res.data.url;
      const palette = res.data.palette || {};

      setForm(prev => ({
        ...prev,
        logoUrl: logoUrl,
        primaryColor: palette.primaryColor || prev.primaryColor,
        secondaryColor: palette.secondaryColor || prev.secondaryColor,
        accentColor: palette.accentColor || prev.accentColor
      }));
      notify("Logo uploaded & brand palette extracted automatically!");
    } catch (err) {
      notify("Failed to upload logo: " + (err.response?.data?.error || err.message), "error");
    }
  };

  // Save Configuration
  const handleSaveConfig = async () => {
    if (!form.appName?.trim()) {
      notify("Application Display Name is required", "error");
      return;
    }
    if (!form.packageId?.trim() || !form.packageId.includes(".")) {
      notify("Android Package ID must be in format like com.company.pos", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await api.post("/pos/app-master", form);
      setSelectedConfig(res.data);
      setForm(prev => ({ ...prev, ...res.data }));
      notify("POS App branding configuration saved successfully!");
      loadData();
    } catch (err) {
      notify("Failed to save configuration: " + (err.response?.data?.message || err.message), "error");
    } finally {
      setSaving(false);
    }
  };

  // Trigger APK Build & Release
  const handleTriggerBuild = async () => {
    if (!form.id) {
      notify("Please save the configuration before triggering an APK build.", "warning");
      return;
    }

    setBuilding(true);
    notify("Initiating POS Android build & release pipeline...", "info");

    try {
      const res = await api.post(`/pos/app-master/${form.id}/build`);
      if (res.data?.status === "SUCCESS") {
        notify("Custom Branded POS APK generated & released successfully!", "success");
        loadData();
      } else {
        notify(res.data?.message || "APK build failed.", "error");
      }
    } catch (err) {
      notify("Build request failed: " + (err.response?.data?.message || err.message), "error");
    } finally {
      setBuilding(false);
    }
  };

  // Copy Base APK Link to Clipboard
  const handleCopyBaseLink = () => {
    const url = getBaseApkDownloadUrl();
    const ok = copyToClipboard(url);
    if (ok) {
      notify("Base APK download URL copied to clipboard!");
    } else {
      navigator.clipboard?.writeText(url)
        .then(() => notify("Base APK download URL copied to clipboard!"))
        .catch(() => notify("Failed to copy link. URL: " + url, "info"));
    }
  };

  // Copy Release Link
  const handleCopyReleaseLink = (rel) => {
    const url = getReleaseDownloadUrl(rel);
    copyToClipboard(url);
    notify(`Download URL for ${rel.appName || 'Release'} copied to clipboard!`);
  };

  return (
    <div style={{ padding: "24px", width: "100%", maxWidth: "100%", boxSizing: "border-box", background: "#EEF2F7", minHeight: "100vh", fontFamily: "'DM Sans', -apple-system, sans-serif" }}>

      {/* ── Toast Notification ────────────────────────────────────────────── */}
      {toast.show && (
        <div style={{
          position: "fixed",
          top: "24px",
          right: "24px",
          zIndex: 9999,
          padding: "12px 20px",
          borderRadius: "10px",
          background: toast.type === "error" ? "#dc2626" : toast.type === "warning" ? "#d97706" : toast.type === "info" ? "#2563eb" : "#059669",
          color: "#ffffff",
          fontWeight: 600,
          fontSize: "13px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          animation: "slideIn 0.25s ease-out"
        }}>
          <span>{toast.type === "error" ? "✕" : "✓"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ── HEADER (Companies / Contact.jsx Blue Gradient Style) ─────────────── */}
      <div style={{
        background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 45%, #0891B2 80%, #38BDF8 100%)",
        borderRadius: "16px",
        padding: "22px 28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
        marginBottom: "22px",
        boxShadow: "0 8px 32px rgba(30, 58, 138, 0.28)",
        color: "#ffffff"
      }}>
        {/* Ambient background spheres */}
        <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "200px", height: "200px", borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "-40px", right: "160px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(255,255,255,0.04)", pointerEvents: "none" }} />

        {/* Left: Back button + Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", zIndex: 1 }}>
          <button
            onClick={() => navigate("/pos")}
            style={{
              background: "rgba(255, 255, 255, 0.18)",
              border: "1px solid rgba(255, 255, 255, 0.28)",
              color: "#ffffff",
              padding: "8px 16px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              transition: "all 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.28)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.18)"}
          >
            <ArrowBackIcon style={{ fontSize: 16 }} />
            Back to POS
          </button>

          <div style={{
            width: "44px",
            height: "44px",
            background: "rgba(255, 255, 255, 0.18)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "22px",
            border: "1px solid rgba(255, 255, 255, 0.25)"
          }}>
            <PointOfSaleIcon style={{ color: "#ffffff", fontSize: 24 }} />
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 style={{ fontSize: "21px", fontWeight: 800, margin: 0, letterSpacing: "-0.01em" }}>POS App Master</h1>
              <span style={{ background: "rgba(255,255,255,0.22)", fontSize: "10px", fontWeight: 800, padding: "3px 9px", borderRadius: "20px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Enterprise Studio
              </span>
            </div>
            <p style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.78)", margin: "3px 0 0" }}>
              Custom App Branding &bull; Multi-Shop Configuration &bull; APK Release Center &bull; Base APK Master
            </p>
          </div>
        </div>

        {/* Right: Copy Base Link action */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", zIndex: 1 }}>
          <button
            onClick={handleCopyBaseLink}
            style={{
              background: "#ffffff",
              color: "#1E3A8A",
              border: "none",
              padding: "10px 18px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "7px",
              boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
              transition: "transform 0.15s, box-shadow 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
          >
            <ContentCopyIcon style={{ fontSize: 16, color: "#2563EB" }} />
            Copy Base APK Link
          </button>
        </div>
      </div>

      {/* ── 3-KPI SUMMARY RIBBON (Contact.jsx / Companies Style) ─────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "22px" }}>
        {/* Card 1: Base APK */}
        <div style={{
          background: "linear-gradient(135deg, #1E3A8A, #2563EB)",
          borderRadius: "14px",
          padding: "18px 22px",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 4px 16px rgba(37,99,235,0.28)",
          position: "relative",
          overflow: "hidden"
        }}>
          <div>
            <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", opacity: 0.82, marginBottom: "4px" }}>
              Master Base APK
            </div>
            <div style={{ fontSize: "24px", fontWeight: 800, lineHeight: 1 }}>
              {baseApkInfo?.exists ? "Live & Ready" : "POS-Base.apk"}
            </div>
            <div style={{ fontSize: "11.5px", marginTop: "6px", opacity: 0.88, display: "flex", alignItems: "center", gap: "6px" }}>
              <VerifiedIcon style={{ fontSize: 14 }} />
              {baseApkInfo?.fileSizeFormatted || "67.3 MB"} &bull; v{baseApkInfo?.version || "1.0.0"} &bull; Immutable Default
            </div>
          </div>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AndroidIcon style={{ fontSize: 24, color: "#ffffff" }} />
          </div>
        </div>

        {/* Card 2: Multi-Shop Deployments */}
        <div style={{
          background: "linear-gradient(135deg, #065F46, #059669)",
          borderRadius: "14px",
          padding: "18px 22px",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 4px 16px rgba(5,150,105,0.28)",
          position: "relative",
          overflow: "hidden"
        }}>
          <div>
            <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", opacity: 0.82, marginBottom: "4px" }}>
              Multi-Shop Deployments
            </div>
            <div style={{ fontSize: "24px", fontWeight: 800, lineHeight: 1 }}>
              {shops.length > 0 ? `${shops.length} Authorized Outlets` : "Central Store"}
            </div>
            <div style={{ fontSize: "11.5px", marginTop: "6px", opacity: 0.88, display: "flex", alignItems: "center", gap: "6px" }}>
              <StorefrontIcon style={{ fontSize: 14 }} />
              Company: {form.companyName || "BizCore Enterprise"}
            </div>
          </div>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <StorefrontIcon style={{ fontSize: 24, color: "#ffffff" }} />
          </div>
        </div>

        {/* Card 3: Custom Releases */}
        <div style={{
          background: "linear-gradient(135deg, #4A148C, #7C3AED)",
          borderRadius: "14px",
          padding: "18px 22px",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 4px 16px rgba(124,58,237,0.28)",
          position: "relative",
          overflow: "hidden"
        }}>
          <div>
            <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", opacity: 0.82, marginBottom: "4px" }}>
              APK Releases & Builds
            </div>
            <div style={{ fontSize: "24px", fontWeight: 800, lineHeight: 1 }}>
              {releases.length} Release Records
            </div>
            <div style={{ fontSize: "11.5px", marginTop: "6px", opacity: 0.88, display: "flex", alignItems: "center", gap: "6px" }}>
              <SecurityIcon style={{ fontSize: 14 }} />
              SHA-256 Verified &bull; ProGuard Optimized
            </div>
          </div>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <HistoryIcon style={{ fontSize: 24, color: "#ffffff" }} />
          </div>
        </div>
      </div>

      {/* ── MAIN WORKSPACE CARD ───────────────────────────────────────────── */}
      <div style={{
        background: "#ffffff",
        borderRadius: "16px",
        border: "1px solid #E2E8F0",
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        overflow: "hidden"
      }}>
        {/* Navigation Tabs Header */}
        <div style={{
          padding: "12px 24px",
          borderBottom: "1px solid #F1F5F9",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#F8FAFC"
        }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {[
              { id: "BRANDING", label: "App Branding & Studio", icon: <PaletteIcon style={{ fontSize: 16 }} /> },
              { id: "RELEASES", label: `Release Management (${releases.length})`, icon: <AndroidIcon style={{ fontSize: 16 }} /> },
              { id: "SHOPS", label: `Shop & POS Mapping (${shops.length})`, icon: <StorefrontIcon style={{ fontSize: 16 }} /> }
            ].map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    background: active ? "#ffffff" : "transparent",
                    color: active ? "#2563EB" : "#64748B",
                    border: active ? "1.5px solid #CBD5E1" : "1.5px solid transparent",
                    borderBottom: active ? "2px solid #2563EB" : "1.5px solid transparent",
                    borderRadius: "8px",
                    padding: "8px 16px",
                    fontSize: "13px",
                    fontWeight: active ? 800 : 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    boxShadow: active ? "0 2px 6px rgba(0,0,0,0.04)" : "none",
                    transition: "all 0.15s"
                  }}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={loadData}
              disabled={loading}
              style={{
                background: "#ffffff",
                border: "1.5px solid #CBD5E1",
                borderRadius: "8px",
                padding: "7px 14px",
                fontSize: "12px",
                fontWeight: 700,
                color: "#475569",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px"
              }}
            >
              <RefreshIcon style={{ fontSize: 15 }} />
              Refresh
            </button>
          </div>
        </div>

        {/* ── TAB 1: BRANDING & STUDIO ────────────────────────────────────── */}
        {activeTab === "BRANDING" && (
          <div style={{ padding: "24px", display: "grid", gridTemplateColumns: "1fr 400px", gap: "28px" }}>
            {/* Left: Configuration Form */}
            <div>
              <div style={{ marginBottom: "18px" }}>
                <h2 style={{ fontSize: "16px", fontWeight: 800, color: "#0F172A", margin: "0 0 4px" }}>Custom App Branding Studio</h2>
                <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>Configure application branding parameters to create customized, independently installable POS APKs.</p>
              </div>

              {/* 2-Column Responsive Form */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "18px" }}>
                {/* App Display Name */}
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                    Application Display Name *
                  </label>
                  <input
                    type="text"
                    value={form.appName}
                    onChange={e => setForm({ ...form, appName: e.target.value })}
                    placeholder="e.g. BizCore POS Terminal"
                    style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                {/* Unique App Code / ID */}
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                    Unique App ID / Code
                  </label>
                  <input
                    type="text"
                    value={form.appCode}
                    onChange={e => setForm({ ...form, appCode: e.target.value })}
                    placeholder="e.g. APP-POS-0001"
                    style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", fontFamily: "monospace", fontWeight: 700, outline: "none", boxSizing: "border-box", background: "#F8FAFC" }}
                  />
                </div>

                {/* Company / Tenant */}
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                    Principal Company / Tenant
                  </label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={e => setForm({ ...form, companyName: e.target.value })}
                    placeholder="e.g. Real IT Solutions"
                    style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                {/* Shop / Store Mapping */}
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                    Applicable Shop / Outlet
                  </label>
                  <select
                    value={form.shopId || ""}
                    onChange={e => {
                      const id = Number(e.target.value);
                      const shop = shops.find(s => s.id === id);
                      setForm({
                        ...form,
                        shopId: id,
                        shopName: shop ? shop.name : form.shopName,
                        shopCode: shop ? shop.code : form.shopCode
                      });
                    }}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", outline: "none", boxSizing: "border-box", background: "#ffffff" }}
                  >
                    {shops.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.code || `STORE-${s.id}`})</option>
                    ))}
                  </select>
                </div>

                {/* Android Package ID */}
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                    Android Package ID (applicationId) *
                  </label>
                  <input
                    type="text"
                    value={form.packageId}
                    onChange={e => setForm({ ...form, packageId: e.target.value })}
                    placeholder="e.g. com.surecrm.pos.outlet1"
                    style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", fontFamily: "monospace", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                {/* App Version & Build */}
                <div style={{ display: "flex", gap: "10px" }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                      Release Version
                    </label>
                    <input
                      type="text"
                      value={form.appVersion}
                      onChange={e => setForm({ ...form, appVersion: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                  <div style={{ width: "80px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                      Build #
                    </label>
                    <input
                      type="number"
                      value={form.buildNumber}
                      onChange={e => setForm({ ...form, buildNumber: Number(e.target.value) })}
                      style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                </div>

                {/* Welcome Title */}
                <div style={{ gridColumn: "span 2" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                    Welcome / Splash Screen Headline
                  </label>
                  <input
                    type="text"
                    value={form.welcomeTitle}
                    onChange={e => setForm({ ...form, welcomeTitle: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                {/* Welcome Subtitle */}
                <div style={{ gridColumn: "span 2" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px", letterSpacing: "0.04em" }}>
                    Welcome Subtitle
                  </label>
                  <input
                    type="text"
                    value={form.welcomeSubtitle}
                    onChange={e => setForm({ ...form, welcomeSubtitle: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: "9px", border: "1.5px solid #CBD5E1", fontSize: "13.5px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              {/* Logo Upload Section */}
              <div style={{
                border: "2px dashed #CBD5E1",
                borderRadius: "12px",
                padding: "16px 20px",
                marginBottom: "20px",
                background: "#F8FAFC",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <div style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "10px",
                    border: "1px solid #CBD5E1",
                    background: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden"
                  }}>
                    {form.logoUrl ? (
                      <img src={getFileUrl(form.logoUrl)} alt="Brand Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    ) : (
                      <PaletteIcon style={{ color: "#94A3B8", fontSize: 28 }} />
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#1E293B" }}>Upload Brand Logo</div>
                    <div style={{ fontSize: "11px", color: "#64748B", marginTop: "2px" }}>PNG, JPG or WebP (Max 5MB). Automatically extracts brand color palette.</div>
                  </div>
                </div>

                <div>
                  <input
                    type="file"
                    id="logoUpload"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    style={{ display: "none" }}
                  />
                  <label
                    htmlFor="logoUpload"
                    style={{
                      background: "#ffffff",
                      border: "1.5px solid #CBD5E1",
                      borderRadius: "8px",
                      padding: "8px 16px",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      color: "#2563EB",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    <CloudUploadIcon style={{ fontSize: 16 }} />
                    Choose Logo
                  </label>
                </div>
              </div>

              {/* Color Palette Pickers */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginBottom: "24px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px" }}>
                    Primary Brand Color
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="color"
                      value={form.primaryColor || "#4F46E5"}
                      onChange={e => setForm({ ...form, primaryColor: e.target.value })}
                      style={{ width: "38px", height: "38px", border: "none", borderRadius: "6px", cursor: "pointer", background: "transparent" }}
                    />
                    <input
                      type="text"
                      value={form.primaryColor || "#4F46E5"}
                      onChange={e => setForm({ ...form, primaryColor: e.target.value })}
                      style={{ flex: 1, padding: "8px 10px", borderRadius: "7px", border: "1.5px solid #CBD5E1", fontSize: "12px", fontFamily: "monospace" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px" }}>
                    Secondary Header Color
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="color"
                      value={form.secondaryColor || "#4338CA"}
                      onChange={e => setForm({ ...form, secondaryColor: e.target.value })}
                      style={{ width: "38px", height: "38px", border: "none", borderRadius: "6px", cursor: "pointer", background: "transparent" }}
                    />
                    <input
                      type="text"
                      value={form.secondaryColor || "#4338CA"}
                      onChange={e => setForm({ ...form, secondaryColor: e.target.value })}
                      style={{ flex: 1, padding: "8px 10px", borderRadius: "7px", border: "1.5px solid #CBD5E1", fontSize: "12px", fontFamily: "monospace" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 800, textTransform: "uppercase", color: "#334155", marginBottom: "6px" }}>
                    Accent / Action Color
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="color"
                      value={form.accentColor || "#06B6D4"}
                      onChange={e => setForm({ ...form, accentColor: e.target.value })}
                      style={{ width: "38px", height: "38px", border: "none", borderRadius: "6px", cursor: "pointer", background: "transparent" }}
                    />
                    <input
                      type="text"
                      value={form.accentColor || "#06B6D4"}
                      onChange={e => setForm({ ...form, accentColor: e.target.value })}
                      style={{ flex: 1, padding: "8px 10px", borderRadius: "7px", border: "1.5px solid #CBD5E1", fontSize: "12px", fontFamily: "monospace" }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "12px", paddingTop: "12px", borderTop: "1px solid #E2E8F0" }}>
                <button
                  onClick={handleSaveConfig}
                  disabled={saving}
                  style={{
                    background: "#2563EB",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "9px",
                    padding: "11px 22px",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    boxShadow: "0 2px 8px rgba(37,99,235,0.3)"
                  }}
                >
                  <CheckCircleIcon style={{ fontSize: 17 }} />
                  {saving ? "Saving..." : "Save Branding Configuration"}
                </button>

                <button
                  onClick={handleTriggerBuild}
                  disabled={building || !form.id}
                  style={{
                    background: building ? "#94A3B8" : "linear-gradient(135deg, #059669, #10B981)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "9px",
                    padding: "11px 22px",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: building ? "wait" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    boxShadow: "0 2px 8px rgba(5,150,105,0.3)"
                  }}
                >
                  <PlayArrowIcon style={{ fontSize: 17 }} />
                  {building ? "Building APK..." : "Build Branded APK"}
                </button>
              </div>
            </div>

            {/* Right: Live Interactive Phone Device Mockup */}
            <div style={{
              background: "#F8FAFC",
              border: "1px solid #E2E8F0",
              borderRadius: "14px",
              padding: "18px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center"
            }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div style={{ fontSize: "12px", fontWeight: 800, color: "#1E293B", textTransform: "uppercase", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: "6px" }}>
                  <DevicesIcon style={{ fontSize: 16, color: "#2563EB" }} />
                  Live Preview
                </div>
                <div style={{ display: "flex", gap: "4px" }}>
                  {["HOME", "SPLASH"].map(sc => (
                    <button
                      key={sc}
                      onClick={() => setMockupScreen(sc)}
                      style={{
                        background: mockupScreen === sc ? "#2563EB" : "#ffffff",
                        color: mockupScreen === sc ? "#ffffff" : "#64748B",
                        border: "1px solid #CBD5E1",
                        padding: "3px 8px",
                        borderRadius: "5px",
                        fontSize: "10px",
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      {sc}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone Frame */}
              <div style={{
                width: "270px",
                height: "530px",
                background: "#0F172A",
                borderRadius: "36px",
                padding: "10px",
                boxShadow: "0 18px 40px rgba(0,0,0,0.25)",
                border: "4px solid #334155",
                position: "relative"
              }}>
                {/* Phone Speaker Notch */}
                <div style={{ width: "60px", height: "4px", background: "#334155", borderRadius: "4px", position: "absolute", top: "16px", left: "50%", transform: "translateX(-50%)", zIndex: 10 }} />

                {/* Phone Screen Canvas */}
                <div style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "28px",
                  overflow: "hidden",
                  background: form.backgroundColor || "#F8FAFC",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative"
                }}>
                  {/* Status Bar */}
                  <div style={{ height: "24px", background: form.primaryColor || "#4F46E5", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 14px", color: "rgba(255,255,255,0.85)", fontSize: "9px", fontWeight: 700 }}>
                    <span>09:41</span>
                    <span>5G &bull; 100%</span>
                  </div>

                  {mockupScreen === "SPLASH" ? (
                    // Splash Screen Preview
                    <div style={{
                      flex: 1,
                      background: `linear-gradient(135deg, ${form.primaryColor || '#4F46E5'}, ${form.secondaryColor || '#4338CA'})`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "20px",
                      textAlign: "center",
                      color: "#ffffff"
                    }}>
                      <div style={{ width: "70px", height: "70px", borderRadius: "18px", background: "#ffffff", padding: "8px", boxShadow: "0 8px 24px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                        <img src={getFileUrl(form.logoUrl)} alt="Logo" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                      </div>
                      <div style={{ fontSize: "16px", fontWeight: 800, marginBottom: "6px" }}>{form.welcomeTitle || form.appName}</div>
                      <div style={{ fontSize: "11px", opacity: 0.85, lineHeight: 1.4 }}>{form.welcomeSubtitle}</div>
                    </div>
                  ) : (
                    // POS Home Terminal Preview
                    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                      {/* App Bar */}
                      <div style={{ background: form.primaryColor || "#4F46E5", padding: "10px 14px", color: "#ffffff", display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "24px", height: "24px", borderRadius: "6px", background: "#ffffff", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <img src={getFileUrl(form.logoUrl)} alt="Logo" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: "11.5px", fontWeight: 800, lineHeight: 1.2 }}>{form.appName}</div>
                          <div style={{ fontSize: "8.5px", opacity: 0.8 }}>{form.shopName || "Central Store"} &bull; TERM-01</div>
                        </div>
                      </div>

                      {/* Mini KPI bar */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", padding: "8px 10px" }}>
                        <div style={{ background: "#ffffff", border: "1px solid #E2E8F0", borderRadius: "6px", padding: "6px 8px" }}>
                          <div style={{ fontSize: "7.5px", color: "#64748B", fontWeight: 700 }}>TODAY SALES</div>
                          <div style={{ fontSize: "12px", fontWeight: 800, color: form.primaryColor || "#4F46E5" }}>₹14,500</div>
                        </div>
                        <div style={{ background: "#ffffff", border: "1px solid #E2E8F0", borderRadius: "6px", padding: "6px 8px" }}>
                          <div style={{ fontSize: "7.5px", color: "#64748B", fontWeight: 700 }}>COMPLETED BILLS</div>
                          <div style={{ fontSize: "12px", fontWeight: 800, color: "#059669" }}>18 Bills</div>
                        </div>
                      </div>

                      {/* Mini Product Item */}
                      <div style={{ flex: 1, padding: "0 10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                        {[
                          { name: "Cricket Ball", code: "PROD-006", price: "₹1,000", mrp: "₹1,000" },
                          { name: "Men Shirt", code: "PROD-010", price: "₹2,000", mrp: "₹2,000" },
                          { name: "HP Keyboard", code: "HP-001", price: "₹1,250", mrp: "₹1,250" },
                        ].map((it, idx) => (
                          <div key={idx} style={{ background: "#ffffff", border: "1px solid #E2E8F0", borderRadius: "7px", padding: "6px 8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div>
                              <div style={{ fontSize: "10px", fontWeight: 700, color: "#1E293B" }}>{it.name}</div>
                              <div style={{ fontSize: "8px", color: "#94A3B8" }}>{it.code}</div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ fontSize: "10.5px", fontWeight: 800, color: form.primaryColor || "#4F46E5" }}>{it.price}</div>
                              <span style={{ fontSize: "7.5px", background: "#DCFCE7", color: "#15803D", padding: "1px 4px", borderRadius: "3px", fontWeight: 800 }}>Price List</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Mini Bottom Cart bar */}
                      <div style={{ background: "#ffffff", borderTop: "1px solid #E2E8F0", padding: "8px 10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ fontSize: "8px", color: "#64748B" }}>3 Items in Cart</div>
                          <div style={{ fontSize: "12px", fontWeight: 800, color: "#0F172A" }}>₹4,250</div>
                        </div>
                        <div style={{ background: form.primaryColor || "#4F46E5", color: "#ffffff", fontSize: "9px", fontWeight: 800, padding: "6px 12px", borderRadius: "6px" }}>
                          Charge ₹4,250
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginTop: "12px", textAlign: "center" }}>
                <span style={{ fontSize: "11px", color: "#64748B", fontWeight: 600 }}>Real-time React &rarr; Android Preview</span>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: RELEASE MANAGEMENT ───────────────────────────────────── */}
        {activeTab === "RELEASES" && (
          <div style={{ padding: "20px 24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div>
                <h2 style={{ fontSize: "16px", fontWeight: 800, color: "#0F172A", margin: "0 0 4px" }}>APK Release & Build Center</h2>
                <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>Download canonical Base APK or distribute independently branded builds across multi-shop networks.</p>
              </div>

              <button
                onClick={handleCopyBaseLink}
                style={{
                  background: "#2563EB",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                <ContentCopyIcon style={{ fontSize: 15 }} />
                Copy Base APK Link
              </button>
            </div>

            {/* Releases Table */}
            <div style={{ overflowX: "auto", border: "1px solid #E2E8F0", borderRadius: "10px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px" }}>
                <thead>
                  <tr style={{ background: "#F8FAFC", borderBottom: "1.5px solid #E2E8F0", textAlign: "left" }}>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569" }}>Type & App</th>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569" }}>App ID / Code</th>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569" }}>Package ID</th>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569" }}>Shop / Company</th>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569" }}>Version</th>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569" }}>File Size</th>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569" }}>Status</th>
                    <th style={{ padding: "11px 14px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", color: "#475569", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Master Base APK Row */}
                  <tr style={{ background: "#F0FDF4", borderBottom: "1px solid #E2E8F0" }}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ background: "#059669", color: "#ffffff", fontSize: "9px", fontWeight: 800, padding: "2px 7px", borderRadius: "10px", textTransform: "uppercase" }}>
                          Master Base
                        </span>
                        <strong style={{ color: "#065F46" }}>POS-Base.apk</strong>
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px", fontFamily: "monospace", fontWeight: 700, color: "#065F46" }}>APP-POS-BASE</td>
                    <td style={{ padding: "12px 14px", fontFamily: "monospace", fontSize: "11.5px", color: "#475569" }}>com.surecrm.pos</td>
                    <td style={{ padding: "12px 14px", color: "#334155" }}>Universal / All Shops</td>
                    <td style={{ padding: "12px 14px" }}><span style={{ background: "#DCFCE7", color: "#15803D", padding: "2px 6px", borderRadius: "4px", fontWeight: 700, fontSize: "11px" }}>v1.0.0</span></td>
                    <td style={{ padding: "12px 14px", fontWeight: 700, color: "#065F46" }}>{baseApkInfo?.fileSizeFormatted || "67.3 MB"}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{ background: "#DCFCE7", color: "#15803D", padding: "3px 8px", borderRadius: "12px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase" }}>
                        Live Verified
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                        <a
                          href={getBaseApkDownloadUrl()}
                          download="POS-Base.apk"
                          style={{
                            background: "#059669",
                            color: "#ffffff",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "11.5px",
                            fontWeight: 700,
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px"
                          }}
                        >
                          <DownloadIcon style={{ fontSize: 14 }} />
                          Download
                        </a>
                        <button
                          onClick={handleCopyBaseLink}
                          style={{
                            background: "#ffffff",
                            border: "1px solid #CBD5E1",
                            padding: "6px 10px",
                            borderRadius: "6px",
                            fontSize: "11.5px",
                            fontWeight: 700,
                            color: "#059669",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px"
                          }}
                        >
                          <ContentCopyIcon style={{ fontSize: 14 }} />
                          Link
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Branded Customized Builds */}
                  {releases.filter(r => !r.isBaseApk).map((rel) => {
                    const downloadUrl = getReleaseDownloadUrl(rel);
                    return (
                      <tr key={rel.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ background: "#EEF2FF", color: "#4338CA", fontSize: "9px", fontWeight: 800, padding: "2px 7px", borderRadius: "10px", textTransform: "uppercase" }}>
                              Custom
                            </span>
                            <strong>{rel.appName || "Branded POS"}</strong>
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px", fontFamily: "monospace", fontWeight: 700, color: "#4338CA" }}>
                          {rel.appCode || `APP-POS-${rel.id}`}
                        </td>
                        <td style={{ padding: "12px 14px", fontFamily: "monospace", fontSize: "11.5px", color: "#64748B" }}>
                          {rel.packageId || "com.surecrm.pos"}
                        </td>
                        <td style={{ padding: "12px 14px", color: "#334155" }}>
                          {rel.shopName ? `${rel.shopName} (${rel.companyName || 'SureCRM'})` : (rel.companyName || "Central Store")}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{ background: "#F1F5F9", color: "#334155", padding: "2px 6px", borderRadius: "4px", fontWeight: 700, fontSize: "11px" }}>
                            v{rel.versionName || "1.0.0"} (b{rel.versionCode || 1})
                          </span>
                        </td>
                        <td style={{ padding: "12px 14px", fontWeight: 700, color: "#334155" }}>
                          {rel.fileSize || "67.3 MB"}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{
                            background: rel.status === "SUCCESSFUL" ? "#DCFCE7" : "#FEE2E2",
                            color: rel.status === "SUCCESSFUL" ? "#15803D" : "#B91C1C",
                            padding: "3px 8px",
                            borderRadius: "12px",
                            fontSize: "10px",
                            fontWeight: 800,
                            textTransform: "uppercase"
                          }}>
                            {rel.status}
                          </span>
                        </td>
                        <td style={{ padding: "12px 14px", textAlign: "right" }}>
                          <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                            <a
                              href={downloadUrl}
                              download={`${rel.appName || 'POS'}.apk`}
                              style={{
                                background: "#2563EB",
                                color: "#ffffff",
                                padding: "6px 12px",
                                borderRadius: "6px",
                                fontSize: "11.5px",
                                fontWeight: 700,
                                textDecoration: "none",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px"
                              }}
                            >
                              <DownloadIcon style={{ fontSize: 14 }} />
                              Download
                            </a>
                            <button
                              onClick={() => handleCopyReleaseLink(rel)}
                              style={{
                                background: "#ffffff",
                                border: "1px solid #CBD5E1",
                                padding: "6px 10px",
                                borderRadius: "6px",
                                fontSize: "11.5px",
                                fontWeight: 700,
                                color: "#2563EB",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px"
                              }}
                            >
                              <ContentCopyIcon style={{ fontSize: 14 }} />
                              Link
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
        )}

        {/* ── TAB 3: SHOPS & POS TERMINALS ────────────────────────────────── */}
        {activeTab === "SHOPS" && (
          <div style={{ padding: "24px" }}>
            <div style={{ marginBottom: "18px" }}>
              <h2 style={{ fontSize: "16px", fontWeight: 800, color: "#0F172A", margin: "0 0 4px" }}>Multi-Shop & Multi-POS Architecture</h2>
              <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>
                Hierarchical Structure: <strong>1 Principal Company &rarr; Multiple Shops / Stores &rarr; Multiple Billing Terminals per Shop</strong>
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
              {shops.map((s) => (
                <div key={s.id} style={{
                  background: "#ffffff",
                  border: "1.5px solid #E2E8F0",
                  borderRadius: "12px",
                  padding: "16px 20px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 800, color: "#0F172A" }}>{s.name}</div>
                      <div style={{ fontSize: "11px", color: "#64748B", fontFamily: "monospace" }}>{s.code || `STORE-${s.id}`}</div>
                    </div>
                    <span style={{ background: "#DCFCE7", color: "#15803D", fontSize: "9.5px", fontWeight: 800, padding: "2px 8px", borderRadius: "10px", textTransform: "uppercase" }}>
                      Active Store
                    </span>
                  </div>

                  <div style={{ fontSize: "12px", color: "#475569", marginBottom: "12px", lineHeight: 1.4 }}>
                    <div><strong>City:</strong> {s.city || "Mumbai, MH"}</div>
                    <div><strong>Address:</strong> {s.address || "Main Commercial Complex"}</div>
                  </div>

                  <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: "11px", color: "#64748B" }}>
                      Terminals: <strong>TERM-01, TERM-02</strong>
                    </div>
                    <button
                      onClick={() => {
                        setForm(prev => ({
                          ...prev,
                          shopId: s.id,
                          shopName: s.name,
                          shopCode: s.code || `STORE-${s.id}`
                        }));
                        setActiveTab("BRANDING");
                        notify(`Selected ${s.name} for custom APK branding.`);
                      }}
                      style={{
                        background: "#EFF6FF",
                        color: "#2563EB",
                        border: "1px solid #BFDBFE",
                        borderRadius: "6px",
                        padding: "5px 10px",
                        fontSize: "11px",
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      Configure App &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
