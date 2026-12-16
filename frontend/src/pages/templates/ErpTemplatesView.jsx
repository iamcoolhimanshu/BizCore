import React, { useState, useEffect, useMemo } from "react";
import api from "../../api/api";

const FORMAT_CONFIG = {
  HTML: { color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE", icon: "🌐" },
  PDF:  { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", icon: "📄" },
  XLSX: { color: "#059669", bg: "#ECFDF5", border: "#A7F3D0", icon: "📊" },
  CSV:  { color: "#0D9488", bg: "#F0FDFA", border: "#99F6E4", icon: "📑" },
  DOCX: { color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", icon: "📝" },
};

const MODULE_OPTIONS = [
  "Enterprise Sales",
  "Retail Sales",
  "Marketing",
  "Inventory Management",
  "Finance Management",
  "Sales Force Automation",
  "Sales Funnel",
  "Service Management",
  "Hospital Management",
  "HRMS",
  "Warranty Management",
];

const MODULE_ENTITIES_MAP = {
  "Enterprise Sales": [
    { value: "Dashboard", label: "Dashboard" },
    { value: "Leads", label: "Leads" },
    { value: "Deals", label: "Deals" },
    { value: "Contacts", label: "Contacts" },
    { value: "Companies", label: "Companies" },
    { value: "Products", label: "Products" },
    { value: "SKU", label: "SKU" },
    { value: "Quotes", label: "Quotes" },
    { value: "Sales Order", label: "Sales Order" },
    { value: "Receivable Invoice", label: "Receivable Invoice" },
    { value: "Return Order", label: "Return Order" },
    { value: "Store / Dealer", label: "Store / Dealer" },
    { value: "Partner Store", label: "Partner Store" },
    { value: "Document Repo", label: "Document Repo" },
  ],
  "Retail Sales": [
    { value: "Contacts", label: "Contacts" },
    { value: "Customer 360", label: "Customer 360" },
    { value: "Household", label: "Household" },
    { value: "Loyalty Program", label: "Loyalty Program" },
    { value: "Offers & Coupons", label: "Offers & Coupons" },
    { value: "Price List", label: "Price List" },
    { value: "Cart Management", label: "Cart Management" },
    { value: "POS Terminal", label: "POS Terminal" },
    { value: "Returns", label: "Returns" },
    { value: "Complaints", label: "Complaints" },
    { value: "Store / Dealer", label: "Store / Dealer" },
    { value: "Appointments", label: "Appointments" },
    { value: "Fees & Franchise", label: "Fees & Franchise" },
  ],
  "Marketing": [
    { value: "Leads", label: "Leads" },
    { value: "Lead Scoring", label: "Lead Scoring" },
    { value: "Lead Collaboration", label: "Lead Collaboration" },
    { value: "Lead Scraping", label: "Lead Scraping" },
    { value: "DataBank", label: "DataBank" },
    { value: "Webshop", label: "Webshop" },
    { value: "Products", label: "Products" },
    { value: "Campaigns", label: "Campaigns" },
    { value: "Video Meeting", label: "Video Meeting" },
    { value: "WhatsApp Ops", label: "WhatsApp Ops" },
    { value: "Email Sequences", label: "Email Sequences" },
    { value: "Internationalization", label: "Internationalization" },
  ],
  "Inventory Management": [
    { value: "Inventory", label: "Inventory" },
    { value: "Procurement", label: "Procurement" },
    { value: "Approval Center", label: "Approval Center" },
    { value: "SO & Shipping", label: "SO & Shipping" },
    { value: "Service Sales Order", label: "Service Sales Order" },
    { value: "Product Engineering", label: "Product Engineering" },
    { value: "Project Manufacturing", label: "Project Manufacturing" },
    { value: "Manufacturing", label: "Manufacturing" },
    { value: "Planning & MRP", label: "Planning & MRP" },
    { value: "Work Orders", label: "Work Orders" },
    { value: "Locator Control", label: "Locator Control" },
    { value: "Active Inventory", label: "Active Inventory" },
    { value: "Receivable Invoice", label: "Receivable Invoice" },
    { value: "Payment", label: "Payment" },
    { value: "Warehouse", label: "Warehouse" },
    { value: "Project Estimator", label: "Project Estimator" },
    { value: "Replenishment", label: "Replenishment" },
    { value: "Transfers", label: "Transfers" },
  ],
  "Finance Management": [
    { value: "General Ledger", label: "General Ledger (GL)" },
    { value: "Accounts Payable", label: "Accounts Payable (AP)" },
    { value: "Payable Invoice", label: "Payable Invoice" },
    { value: "Receivable Invoice", label: "Receivable Invoice" },
    { value: "Payment", label: "Payment" },
  ],
  "Sales Force Automation": [
    { value: "Field Sales", label: "Field Sales" },
    { value: "ORE", label: "ORE" },
    { value: "Forecasting", label: "Forecasting" },
  ],
  "Sales Funnel": [
    { value: "Dashboard", label: "Dashboard" },
    { value: "Prospects", label: "Prospects" },
    { value: "Follow-Ups", label: "Follow-Ups" },
    { value: "Meetings", label: "Meetings" },
    { value: "Activities", label: "Activities" },
    { value: "Requirements", label: "Requirements" },
    { value: "Documents", label: "Documents" },
    { value: "Communication", label: "Communication" },
    { value: "Customers", label: "Customers" },
    { value: "Opportunities", label: "Opportunities" },
  ],
  "Service Management": [
    { value: "Demo Scheduling", label: "Demo Scheduling" },
    { value: "Opportunity Support", label: "Opportunity Support" },
    { value: "Customer Engagement", label: "Customer Engagement" },
    { value: "Proposal Planning", label: "Proposal Planning" },
    { value: "Support Tickets", label: "Support Tickets" },
    { value: "Service Requests", label: "Service Requests" },
    { value: "Case Management", label: "Case Management" },
    { value: "Field Service", label: "Field Service" },
    { value: "Dispatch & Scheduling", label: "Dispatch & Scheduling" },
    { value: "Maintenance", label: "Maintenance" },
    { value: "SLA Tracking", label: "SLA Tracking" },
    { value: "Asset Management", label: "Asset Management" },
    { value: "Billing & Invoicing", label: "Billing & Invoicing" },
    { value: "Customer Feedback", label: "Customer Feedback" },
    { value: "Technicians", label: "Technicians" },
    { value: "Knowledge Base", label: "Knowledge Base" },
  ],
  "Hospital Management": [
    { value: "Dashboard", label: "Dashboard" },
    { value: "Patients", label: "Patients" },
    { value: "Appointments", label: "Appointments" },
    { value: "OPD", label: "OPD" },
    { value: "IPD / Admissions", label: "IPD / Admissions" },
    { value: "Emergency", label: "Emergency" },
    { value: "Discharge", label: "Discharge" },
    { value: "Prescriptions", label: "Prescriptions" },
    { value: "Nursing Notes", label: "Nursing Notes" },
    { value: "Doctors", label: "Doctors" },
    { value: "Staff", label: "Staff" },
    { value: "Wards & Beds", label: "Wards & Beds" },
    { value: "Operation Theatre", label: "Operation Theatre" },
    { value: "Departments", label: "Departments" },
    { value: "Hospital Mgmt", label: "Hospital Mgmt" },
    { value: "Lab & Reports", label: "Lab & Reports" },
    { value: "Pharmacy", label: "Pharmacy" },
    { value: "Insurance", label: "Insurance" },
    { value: "Billing", label: "Billing" },
    { value: "Advance Payment", label: "Advance Payment" },
    { value: "Reports", label: "Reports" },
    { value: "Admin Mgmt", label: "Admin Mgmt" },
  ],
  "HRMS": [
    { value: "My Info", label: "My Info" },
    { value: "Dashboard", label: "Dashboard" },
    { value: "My Team", label: "My Team" },
    { value: "We Are Hiring", label: "We Are Hiring" },
    { value: "Appointment", label: "Appointment" },
    { value: "Joining Letters", label: "Joining Letters" },
    { value: "On Joining", label: "On Joining" },
    { value: "Induction Program", label: "Induction Program" },
  ],
  "Warranty Management": [
    { value: "Warranty Dashboard", label: "Warranty Dashboard" },
    { value: "Installed Base", label: "Installed Base" },
    { value: "Warranty Claims", label: "Warranty Claims" },
    { value: "Support Workbench", label: "Support Workbench" },
    { value: "Serial Genealogy", label: "Serial Genealogy" },
    { value: "Warranty Policies", label: "Warranty Policies" },
    { value: "Warranty Teams", label: "Warranty Teams" },
    { value: "Warranty Effectivity Rules", label: "Warranty Effectivity Rules" },
    { value: "Technical Diagnostics", label: "Technical Diagnostics" },
    { value: "Service & FIR Reports", label: "Service & FIR Reports" },
    { value: "Return Authorizations", label: "Return Authorizations" },
    { value: "Replacement Orders", label: "Replacement Orders" },
    { value: "Repair Orders & QC", label: "Repair Orders & QC" },
    { value: "Customer Portal (Live)", label: "Customer Portal (Live)" },
  ],
};

const AVAILABLE_PLACEHOLDERS = [
  { group: "General / Report Header", vars: ["{{company.name}}", "{{report.name}}", "{{report.generatedDate}}", "{{currentUser.name}}", "{{total.records}}", "{{parameter.fromDate}}", "{{parameter.toDate}}"] },
  { group: "Lead Entity Placeholders", vars: ["{{lead.name}}", "{{lead.company}}", "{{lead.email}}", "{{lead.phone}}", "{{lead.status}}", "{{lead.leadScore}}", "{{lead.source}}", "{{lead.owner}}", "{{lead.createdDate}}"] },
  { group: "Sales / Order Placeholders", vars: ["{{order.orderNumber}}", "{{order.customerName}}", "{{order.amount}}", "{{order.status}}", "{{order.orderDate}}"] },
];

export default function ErpTemplatesView({ onToast }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterModule, setFilterModule] = useState("All Modules");
  const [filterFormat, setFilterFormat] = useState("All Formats");
  const [filterStatus, setFilterStatus] = useState("All Status");
  const [sortBy, setSortBy] = useState("modified"); // modified, name, version, format
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list" - default starts with Grid View

  // Modals
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [editorData, setEditorData] = useState(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await api.get("/Templates");
      const list = Array.isArray(res.data) ? res.data : [];
      // Filter templates that are ERP_REPORT or belong to ERP category or have format defined
      let erpList = list.filter(
        (t) =>
          t.templateType === "ERP_REPORT" ||
          (t.category && t.category.toLowerCase().includes("erp")) ||
          (t.tags && t.tags.toLowerCase().includes("erp")) ||
          t.format
      );

      // If no ERP templates yet, seed default standard Lead ERP Report
      if (erpList.length === 0) {
        try {
          const seedRes = await api.post("/Templates/seed-lead-erp");
          if (seedRes.data) {
            erpList = [seedRes.data];
          }
        } catch {
          // fallback fetch again
        }
      }
      setTemplates(erpList);
    } catch (err) {
      console.error("Failed to load ERP templates:", err);
      if (onToast) onToast("Failed to load ERP templates", "warning");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (tmpl, e) => {
    if (e) e.stopPropagation();
    const nextStatus = tmpl.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const updated = { ...tmpl, status: nextStatus };
      await api.put(`/Templates/${tmpl.id}`, updated);
      setTemplates((prev) => prev.map((t) => (t.id === tmpl.id ? { ...t, status: nextStatus } : t)));
      if (onToast) onToast(`Template marked as ${nextStatus}`, "success");
    } catch (err) {
      console.error("Error toggling status:", err);
      if (onToast) onToast("Error updating status", "warning");
    }
  };

  const handleDelete = async (id, name, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete template "${name}"?`)) return;
    try {
      await api.delete(`/Templates/${id}`);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      if (onToast) onToast(`Template "${name}" deleted successfully`, "warning");
    } catch (err) {
      console.error("Error deleting template:", err);
      if (onToast) onToast("Error deleting template", "warning");
    }
  };

  const handleDuplicate = async (tmpl, e) => {
    if (e) e.stopPropagation();
    try {
      const copy = {
        ...tmpl,
        id: null,
        templateName: `${tmpl.templateName} (Copy)`,
        createdAt: null,
        updatedAt: null,
      };
      const res = await api.post("/Templates", copy);
      setTemplates((prev) => [res.data, ...prev]);
      if (onToast) onToast(`Template duplicated as "${copy.templateName}"`, "success");
    } catch (err) {
      console.error("Error duplicating template:", err);
      if (onToast) onToast("Failed to duplicate template", "warning");
    }
  };

  const handleDownload = (tmpl, e) => {
    if (e) e.stopPropagation();
    const format = (tmpl.format || "HTML").toUpperCase();
    let blob;
    let fileName = tmpl.fileName || `${tmpl.templateName.toLowerCase().replace(/\s+/g, "_")}.${format.toLowerCase()}`;

    if (tmpl.attachments && tmpl.attachments.startsWith("data:")) {
      // Base64 download
      const link = document.createElement("a");
      link.href = tmpl.attachments;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const content = tmpl.body || "";
    if (format === "HTML") {
      blob = new Blob([content], { type: "text/html;charset=utf-8" });
    } else if (format === "CSV") {
      blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    } else {
      blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    if (onToast) onToast(`Downloading "${fileName}"`, "success");
  };

  // Filtered and sorted templates
  const filteredTemplates = useMemo(() => {
    return templates
      .filter((t) => {
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          (t.templateName && t.templateName.toLowerCase().includes(q)) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.module && t.module.toLowerCase().includes(q)) ||
          (t.compatibleEntity && t.compatibleEntity.toLowerCase().includes(q)) ||
          (t.tags && t.tags.toLowerCase().includes(q));

        const matchModule = filterModule === "All Modules" || t.module === filterModule;
        const matchFormat =
          filterFormat === "All Formats" || (t.format && t.format.toUpperCase() === filterFormat.toUpperCase());
        const matchStatus =
          filterStatus === "All Status" || (t.status && t.status.toUpperCase() === filterStatus.toUpperCase());

        return matchSearch && matchModule && matchFormat && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === "name") return (a.templateName || "").localeCompare(b.templateName || "");
        if (sortBy === "version") return (b.version || "1.0").localeCompare(a.version || "1.0");
        if (sortBy === "format") return (a.format || "").localeCompare(b.format || "");
        // modified default
        const da = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const db = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return db - da;
      });
  }, [templates, search, filterModule, filterFormat, filterStatus, sortBy]);

  // KPIs
  const stats = useMemo(() => {
    const total = templates.length;
    const active = templates.filter((t) => (t.status || "ACTIVE") === "ACTIVE").length;
    const htmlCount = templates.filter((t) => (t.format || "HTML").toUpperCase() === "HTML").length;
    const docsCount = templates.filter((t) => ["PDF", "XLSX", "CSV", "DOCX"].includes((t.format || "").toUpperCase())).length;
    return { total, active, htmlCount, docsCount };
  }, [templates]);

  return (
    <div className="erp-templates-container" style={{ padding: "24px 32px", width: "100%", boxSizing: "border-box" }}>
      {/* ── Header Banner ── */}
      <div
        style={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #0F3D96 100%)",
          borderRadius: 16,
          padding: "24px 30px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 24,
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.2)",
          color: "#FFF",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
            }}
          >
            🏛️
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.4px" }}>ERP Templates</div>
            <div style={{ fontSize: 13, color: "rgba(255, 255, 255, 0.7)", marginTop: 3 }}>
              Enterprise business templates &amp; layouts for Report Builder, PDF exports, spreadsheets, and document engines
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => setShowUploadModal(true)}
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              color: "#FFF",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              borderRadius: 10,
              padding: "10px 18px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)")}
          >
            <span>⬆️</span> Upload Template
          </button>

          <button
            onClick={() => {
              setEditorData({
                templateName: "",
                category: "ERP Templates",
                module: "Enterprise Sales",
                compatibleEntity: "Leads",
                format: "HTML",
                version: "1.0",
                status: "ACTIVE",
                description: "",
                tags: "erp, report",
                body: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; padding: 20px; color: #1e293b; }
    .header { border-bottom: 2px solid #2563eb; padding-bottom: 10px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th { background: #f1f5f9; padding: 8px; text-align: left; border-bottom: 2px solid #cbd5e1; }
    td { padding: 8px; border-bottom: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="header">
    <h2>{{company.name}}</h2>
    <h3>{{report.name}}</h3>
    <p>Generated: {{report.generatedDate}} | Total: {{total.records}}</p>
  </div>
  <table>
    <thead>
      <tr><th>Lead Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Status</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>{{lead.name}}</td><td>{{lead.company}}</td><td>{{lead.email}}</td><td>{{lead.phone}}</td><td>{{lead.status}}</td>
      </tr>
    </tbody>
  </table>
</body>
</html>`,
              });
              setShowEditorModal(true);
            }}
            style={{
              background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
              color: "#FFF",
              border: "none",
              borderRadius: 10,
              padding: "10px 20px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 4px 14px rgba(37, 99, 235, 0.35)",
            }}
          >
            <span>+</span> Create Template
          </button>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #1E3A8A, #2563EB)",
            borderRadius: 14,
            padding: "18px 22px",
            color: "#FFF",
            boxShadow: "0 4px 16px rgba(37, 99, 235, 0.2)",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8, textTransform: "uppercase", letterSpacing: 0.5 }}>
            Total ERP Templates
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{stats.total}</div>
          <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>Configured report layouts</div>
        </div>

        <div
          style={{
            background: "linear-gradient(135deg, #065F46, #059669)",
            borderRadius: 14,
            padding: "18px 22px",
            color: "#FFF",
            boxShadow: "0 4px 16px rgba(5, 150, 105, 0.2)",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8, textTransform: "uppercase", letterSpacing: 0.5 }}>
            Active Templates
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{stats.active}</div>
          <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>Ready for Report Builder</div>
        </div>

        <div
          style={{
            background: "linear-gradient(135deg, #4338CA, #6366F1)",
            borderRadius: 14,
            padding: "18px 22px",
            color: "#FFF",
            boxShadow: "0 4px 16px rgba(99, 102, 241, 0.2)",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8, textTransform: "uppercase", letterSpacing: 0.5 }}>
            HTML Formatted
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{stats.htmlCount}</div>
          <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>Dynamic web &amp; print views</div>
        </div>

        <div
          style={{
            background: "linear-gradient(135deg, #9A3412, #EA580C)",
            borderRadius: 14,
            padding: "18px 22px",
            color: "#FFF",
            boxShadow: "0 4px 16px rgba(234, 88, 12, 0.2)",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8, textTransform: "uppercase", letterSpacing: 0.5 }}>
            Docs &amp; Spreadsheets
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{stats.docsCount}</div>
          <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>PDF, XLSX, CSV, DOCX</div>
        </div>
      </div>

      {/* ── Toolbar: Search, Filters & Sorting ── */}
      <div
        style={{
          background: "#FFF",
          borderRadius: 14,
          padding: "16px 20px",
          border: "1px solid #E2E8F0",
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 260 }}>
          <div
            style={{
              position: "relative",
              flex: 1,
              maxWidth: 320,
            }}
          >
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }}>
              🔍
            </span>
            <input
              type="text"
              placeholder="Search ERP templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 12px 8px 36px",
                border: "1.5px solid #E2E8F0",
                borderRadius: 8,
                fontSize: 13,
                outline: "none",
                background: "#F8FAFC",
                color: "#0F172A",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Module Filter */}
          <select
            value={filterModule}
            onChange={(e) => setFilterModule(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1.5px solid #E2E8F0",
              borderRadius: 8,
              fontSize: 13,
              background: "#FFF",
              color: "#334155",
              cursor: "pointer",
            }}
          >
            <option value="All Modules">All Modules</option>
            {MODULE_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          {/* Format Filter */}
          <select
            value={filterFormat}
            onChange={(e) => setFilterFormat(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1.5px solid #E2E8F0",
              borderRadius: 8,
              fontSize: 13,
              background: "#FFF",
              color: "#334155",
              cursor: "pointer",
            }}
          >
            <option value="All Formats">All Formats</option>
            <option value="HTML">HTML</option>
            <option value="PDF">PDF</option>
            <option value="XLSX">XLSX</option>
            <option value="CSV">CSV</option>
            <option value="DOCX">DOCX</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1.5px solid #E2E8F0",
              borderRadius: 8,
              fontSize: 13,
              background: "#FFF",
              color: "#334155",
              cursor: "pointer",
            }}
          >
            <option value="All Status">All Status</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* View Mode Toggle: Grid & List */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#F1F5F9",
              padding: 3,
              borderRadius: 8,
              border: "1.5px solid #E2E8F0",
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid View"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 12px",
                border: "none",
                borderRadius: 6,
                fontSize: 12.5,
                fontWeight: viewMode === "grid" ? 700 : 500,
                background: viewMode === "grid" ? "#FFFFFF" : "transparent",
                color: viewMode === "grid" ? "#2563EB" : "#64748B",
                boxShadow: viewMode === "grid" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <span style={{ fontSize: 13 }}>▦</span>
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List View"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 12px",
                border: "none",
                borderRadius: 6,
                fontSize: 12.5,
                fontWeight: viewMode === "list" ? 700 : 500,
                background: viewMode === "list" ? "#FFFFFF" : "transparent",
                color: viewMode === "list" ? "#2563EB" : "#64748B",
                boxShadow: viewMode === "list" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <span style={{ fontSize: 13 }}>▤</span>
              <span>List</span>
            </button>
          </div>

          {/* Sort By */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: "8px 12px",
                border: "1.5px solid #E2E8F0",
                borderRadius: 8,
                fontSize: 13,
                background: "#FFF",
                color: "#0F172A",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <option value="modified">Modified Date (Newest)</option>
              <option value="name">Template Name (A-Z)</option>
              <option value="version">Version (High to Low)</option>
              <option value="format">Format Type</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Content Card (Grid View or List View) ── */}
      <div
        style={{
          background: viewMode === "grid" ? "transparent" : "#FFF",
          borderRadius: 16,
          border: viewMode === "grid" ? "none" : "1px solid #E2E8F0",
          boxShadow: viewMode === "grid" ? "none" : "0 4px 20px rgba(0,0,0,0.04)",
          overflow: "hidden",
        }}
      >
        {loading ? (
          <div style={{ padding: "60px 20px", textAlign: "center", color: "#64748B", fontSize: 14, background: "#FFF", borderRadius: 16, border: "1px solid #E2E8F0" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            <div>Loading ERP templates...</div>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div style={{ padding: "60px 20px", textAlign: "center", background: "#FFF", borderRadius: 16, border: "1px solid #E2E8F0" }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🏛️</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#0F172A" }}>No ERP Templates Found</div>
            <div style={{ fontSize: 13, color: "#64748B", marginTop: 4, marginBottom: 20 }}>
              {search || filterModule !== "All Modules" || filterFormat !== "All Formats"
                ? "Try clearing your filters to see more templates."
                : "Create your first ERP report template or upload an HTML/Excel file."}
            </div>
            <button
              onClick={() => setShowUploadModal(true)}
              style={{
                background: "#2563EB",
                color: "#FFF",
                border: "none",
                borderRadius: 8,
                padding: "9px 18px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Upload Template
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* ── GRID VIEW (CARDS) ── */
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 16,
            }}
          >
            {filteredTemplates.map((tmpl) => {
              const fmt = (tmpl.format || "HTML").toUpperCase();
              const fmtCfg = FORMAT_CONFIG[fmt] || FORMAT_CONFIG.HTML;
              const isActive = (tmpl.status || "ACTIVE") === "ACTIVE";
              const isSelected = selectedIds.includes(tmpl.id);

              return (
                <div
                  key={tmpl.id}
                  onClick={() => {
                    setActiveTemplate(tmpl);
                    setShowPreviewModal(true);
                  }}
                  style={{
                    background: "#FFFFFF",
                    borderRadius: 14,
                    border: `1.5px solid ${isSelected ? "#2563EB" : "#E2E8F0"}`,
                    boxShadow: isSelected
                      ? "0 8px 24px rgba(37, 99, 235, 0.18)"
                      : "0 2px 8px rgba(0,0,0,0.03)",
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                    position: "relative",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = "0 10px 25px rgba(37, 99, 235, 0.12)";
                    e.currentTarget.style.borderColor = "#CBD5E1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = isSelected
                      ? "0 8px 24px rgba(37, 99, 235, 0.18)"
                      : "0 2px 8px rgba(0,0,0,0.03)";
                    e.currentTarget.style.borderColor = isSelected ? "#2563EB" : "#E2E8F0";
                  }}
                >
                  {/* Top Card Header */}
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              prev.includes(tmpl.id) ? prev.filter((x) => x !== tmpl.id) : [...prev, tmpl.id]
                            )
                          }
                          style={{ cursor: "pointer", width: 15, height: 15, accentColor: "#2563EB" }}
                        />
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: fmtCfg.color,
                            background: fmtCfg.bg,
                            border: `1px solid ${fmtCfg.border}`,
                            padding: "2px 7px",
                            borderRadius: 6,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          {fmt}
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#64748B",
                            background: "#F1F5F9",
                            padding: "2px 6px",
                            borderRadius: 6,
                          }}
                        >
                          v{tmpl.version || "1.0"}
                        </span>
                      </div>

                      {/* Status pill button */}
                      <div onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => handleToggleStatus(tmpl, e)}
                          style={{
                            background: isActive ? "#DCFCE7" : "#F1F5F9",
                            color: isActive ? "#15803D" : "#64748B",
                            border: `1px solid ${isActive ? "#86EFAC" : "#CBD5E1"}`,
                            padding: "3px 8px",
                            borderRadius: 12,
                            fontSize: 10.5,
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            transition: "all 0.15s",
                          }}
                          title="Click to toggle status"
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: isActive ? "#22C55E" : "#94A3B8",
                            }}
                          />
                          {tmpl.status || "ACTIVE"}
                        </button>
                      </div>
                    </div>

                    {/* Template Icon & Name */}
                    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 10 }}>
                      <div
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 10,
                          background: fmtCfg.bg,
                          border: `1px solid ${fmtCfg.border}`,
                          color: fmtCfg.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 20,
                          flexShrink: 0,
                        }}
                      >
                        {fmtCfg.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#0F172A",
                            lineHeight: 1.35,
                            marginBottom: 4,
                            wordBreak: "break-word",
                          }}
                          title={tmpl.templateName}
                        >
                          {tmpl.templateName}
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            color: "#64748B",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {tmpl.fileName || tmpl.description || "Enterprise ERP Layout"}
                        </div>
                      </div>
                    </div>

                    {/* Meta Chips: Category & Module */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          background: "#F1F5F9",
                          color: "#475569",
                          padding: "3px 8px",
                          borderRadius: 6,
                          border: "1px solid #E2E8F0",
                        }}
                      >
                        📁 {tmpl.module || "Inventory Management"}
                      </span>
                      {tmpl.compatibleEntity && (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            background: "#EEF2FF",
                            color: "#4F46E5",
                            padding: "3px 8px",
                            borderRadius: 6,
                            border: "1px solid #C7D2FE",
                          }}
                        >
                          Entity: {tmpl.compatibleEntity}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom: Author & Action Buttons */}
                  <div
                    style={{
                      borderTop: "1px solid #F1F5F9",
                      paddingTop: 10,
                      marginTop: 6,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ fontSize: 11, color: "#94A3B8" }}>
                      <span style={{ fontWeight: 600, color: "#475569" }}>{tmpl.modifiedBy || tmpl.createdBy || "Admin"}</span>
                      {" • "}
                      {tmpl.updatedAt ? new Date(tmpl.updatedAt).toLocaleDateString() : "Recently"}
                    </div>

                    {/* Action buttons */}
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 4 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => {
                          setActiveTemplate(tmpl);
                          setShowPreviewModal(true);
                        }}
                        title="Preview Template"
                        style={{
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          borderRadius: 6,
                          padding: "4px 7px",
                          cursor: "pointer",
                          fontSize: 12,
                          color: "#2563EB",
                        }}
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => {
                          setEditorData({ ...tmpl });
                          setShowEditorModal(true);
                        }}
                        title="Edit Template"
                        style={{
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          borderRadius: 6,
                          padding: "4px 7px",
                          cursor: "pointer",
                          fontSize: 12,
                          color: "#475569",
                        }}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={(e) => handleDuplicate(tmpl, e)}
                        title="Duplicate Template"
                        style={{
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          borderRadius: 6,
                          padding: "4px 7px",
                          cursor: "pointer",
                          fontSize: 12,
                          color: "#475569",
                        }}
                      >
                        📋
                      </button>
                      <button
                        onClick={(e) => handleDownload(tmpl, e)}
                        title="Download Template"
                        style={{
                          background: "#F8FAFC",
                          border: "1px solid #E2E8F0",
                          borderRadius: 6,
                          padding: "4px 7px",
                          cursor: "pointer",
                          fontSize: 12,
                          color: "#059669",
                        }}
                      >
                        ⬇️
                      </button>
                      <button
                        onClick={(e) => handleDelete(tmpl.id, tmpl.templateName, e)}
                        title="Delete Template"
                        style={{
                          background: "#FEF2F2",
                          border: "1px solid #FECACA",
                          borderRadius: 6,
                          padding: "4px 7px",
                          cursor: "pointer",
                          fontSize: 12,
                          color: "#DC2626",
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── LIST VIEW (TABLE) ── */
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#F8FAFC", borderBottom: "2px solid #E2E8F0" }}>
                  <th style={{ padding: "14px 16px", width: 40 }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredTemplates.length && filteredTemplates.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedIds(filteredTemplates.map((t) => t.id));
                        else setSelectedIds([]);
                      }}
                      style={{ cursor: "pointer" }}
                    />
                  </th>
                  <th style={{ padding: "14px 16px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    Template Name
                  </th>
                  <th style={{ padding: "14px 16px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    Category &amp; Entity
                  </th>
                  <th style={{ padding: "14px 16px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    Module
                  </th>
                  <th style={{ padding: "14px 16px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    Format
                  </th>
                  <th style={{ padding: "14px 16px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    Version
                  </th>
                  <th style={{ padding: "14px 16px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    Modified Date
                  </th>
                  <th style={{ padding: "14px 16px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    Status
                  </th>
                  <th style={{ padding: "14px 20px", color: "#475569", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5, textAlign: "right" }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTemplates.map((tmpl) => {
                  const fmt = (tmpl.format || "HTML").toUpperCase();
                  const fmtCfg = FORMAT_CONFIG[fmt] || FORMAT_CONFIG.HTML;
                  const isActive = (tmpl.status || "ACTIVE") === "ACTIVE";

                  return (
                    <tr
                      key={tmpl.id}
                      style={{
                        borderBottom: "1px solid #F1F5F9",
                        transition: "background 0.15s",
                        cursor: "pointer",
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseOut={(e) => (e.currentTarget.style.background = "#FFF")}
                      onClick={() => {
                        setActiveTemplate(tmpl);
                        setShowPreviewModal(true);
                      }}
                    >
                      {/* Checkbox */}
                      <td style={{ padding: "14px 16px" }} onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(tmpl.id)}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              prev.includes(tmpl.id) ? prev.filter((x) => x !== tmpl.id) : [...prev, tmpl.id]
                            )
                          }
                          style={{ cursor: "pointer" }}
                        />
                      </td>

                      {/* Name & description */}
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 10,
                              background: fmtCfg.bg,
                              border: `1px solid ${fmtCfg.border}`,
                              color: fmtCfg.color,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 18,
                              flexShrink: 0,
                            }}
                          >
                            {fmtCfg.icon}
                          </div>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>{tmpl.templateName}</div>
                            <div
                              style={{
                                fontSize: 12,
                                color: "#64748B",
                                maxWidth: 280,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {tmpl.description || tmpl.fileName || "No description provided"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Entity */}
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>
                            {tmpl.category || "ERP Templates"}
                          </span>
                          {tmpl.compatibleEntity && (
                            <span
                              style={{
                                fontSize: 10.5,
                                fontWeight: 700,
                                background: "#EEF2FF",
                                color: "#4F46E5",
                                padding: "2px 6px",
                                borderRadius: 6,
                                width: "fit-content",
                              }}
                            >
                              Entity: {tmpl.compatibleEntity}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Module */}
                      <td style={{ padding: "14px 16px" }}>
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 600,
                            background: "#F1F5F9",
                            color: "#475569",
                            padding: "4px 8px",
                            borderRadius: 6,
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          {tmpl.module || "Enterprise Sales"}
                        </span>
                      </td>

                      {/* Format */}
                      <td style={{ padding: "14px 16px" }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            color: fmtCfg.color,
                            background: fmtCfg.bg,
                            border: `1px solid ${fmtCfg.border}`,
                            padding: "3px 8px",
                            borderRadius: 6,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          {fmt}
                        </span>
                      </td>

                      {/* Version */}
                      <td style={{ padding: "14px 16px" }}>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: "#475569",
                            background: "#F8FAFC",
                            padding: "2px 8px",
                            borderRadius: 12,
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          v{tmpl.version || "1.0"}
                        </span>
                      </td>

                      {/* Modified Date */}
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: "#334155" }}>
                          {tmpl.modifiedBy || tmpl.createdBy || "Admin"}
                        </div>
                        <div style={{ fontSize: 11, color: "#94A3B8" }}>
                          {tmpl.updatedAt ? new Date(tmpl.updatedAt).toLocaleDateString() : "Recently"}
                        </div>
                      </td>

                      {/* Status Toggle */}
                      <td style={{ padding: "14px 16px" }} onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => handleToggleStatus(tmpl, e)}
                          style={{
                            background: isActive ? "#DCFCE7" : "#F1F5F9",
                            color: isActive ? "#15803D" : "#64748B",
                            border: `1px solid ${isActive ? "#86EFAC" : "#CBD5E1"}`,
                            padding: "4px 10px",
                            borderRadius: 14,
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            transition: "all 0.15s",
                          }}
                          title="Click to toggle status"
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: isActive ? "#22C55E" : "#94A3B8",
                            }}
                          />
                          {tmpl.status || "ACTIVE"}
                        </button>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "14px 20px", textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          {/* Preview */}
                          <button
                            onClick={() => {
                              setActiveTemplate(tmpl);
                              setShowPreviewModal(true);
                            }}
                            title="Preview Template"
                            style={{
                              background: "#F8FAFC",
                              border: "1px solid #E2E8F0",
                              borderRadius: 6,
                              padding: "5px 8px",
                              cursor: "pointer",
                              fontSize: 13,
                              color: "#2563EB",
                            }}
                          >
                            👁️
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => {
                              setEditorData({ ...tmpl });
                              setShowEditorModal(true);
                            }}
                            title="Edit Template"
                            style={{
                              background: "#F8FAFC",
                              border: "1px solid #E2E8F0",
                              borderRadius: 6,
                              padding: "5px 8px",
                              cursor: "pointer",
                              fontSize: 13,
                              color: "#475569",
                            }}
                          >
                            ✏️
                          </button>

                          {/* Duplicate */}
                          <button
                            onClick={(e) => handleDuplicate(tmpl, e)}
                            title="Duplicate Template"
                            style={{
                              background: "#F8FAFC",
                              border: "1px solid #E2E8F0",
                              borderRadius: 6,
                              padding: "5px 8px",
                              cursor: "pointer",
                              fontSize: 13,
                              color: "#475569",
                            }}
                          >
                            📋
                          </button>

                          {/* Download */}
                          <button
                            onClick={(e) => handleDownload(tmpl, e)}
                            title="Download Template"
                            style={{
                              background: "#F8FAFC",
                              border: "1px solid #E2E8F0",
                              borderRadius: 6,
                              padding: "5px 8px",
                              cursor: "pointer",
                              fontSize: 13,
                              color: "#059669",
                            }}
                          >
                            ⬇️
                          </button>

                          {/* Delete */}
                          <button
                            onClick={(e) => handleDelete(tmpl.id, tmpl.templateName, e)}
                            title="Delete Template"
                            style={{
                              background: "#FEF2F2",
                              border: "1px solid #FECACA",
                              borderRadius: 6,
                              padding: "5px 8px",
                              cursor: "pointer",
                              fontSize: 13,
                              color: "#DC2626",
                            }}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal 1: Multi-Format Upload Modal ── */}
      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={(newTmpl) => {
            setTemplates((prev) => [newTmpl, ...prev]);
            setShowUploadModal(false);
            if (onToast) onToast(`Template "${newTmpl.templateName}" uploaded successfully!`, "success");
          }}
        />
      )}

      {/* ── Modal 2: Create / Edit Code Editor Modal ── */}
      {showEditorModal && editorData && (
        <EditorModal
          initialData={editorData}
          onClose={() => setShowEditorModal(false)}
          onSuccess={(savedTmpl) => {
            setTemplates((prev) => {
              const idx = prev.findIndex((t) => t.id === savedTmpl.id);
              if (idx >= 0) {
                const copy = [...prev];
                copy[idx] = savedTmpl;
                return copy;
              }
              return [savedTmpl, ...prev];
            });
            setShowEditorModal(false);
            if (onToast) onToast(`Template "${savedTmpl.templateName}" saved successfully!`, "success");
          }}
        />
      )}

      {/* ── Modal 3: Preview Modal ── */}
      {showPreviewModal && activeTemplate && (
        <PreviewModal
          template={activeTemplate}
          onClose={() => setShowPreviewModal(false)}
          onEdit={() => {
            setShowPreviewModal(false);
            setEditorData({ ...activeTemplate });
            setShowEditorModal(true);
          }}
        />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   UPLOAD MODAL
══════════════════════════════════════════════════════════════ */
function UploadModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [templateName, setTemplateName] = useState("");
  const [category, setCategory] = useState("ERP Templates");
  const [module, setModule] = useState("Enterprise Sales");
  const [compatibleEntity, setCompatibleEntity] = useState("Leads");
  const [format, setFormat] = useState("HTML");
  const [version, setVersion] = useState("1.0");
  const [status, setStatus] = useState("ACTIVE");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("erp, upload");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = (f) => {
    if (!f) return;
    setFile(f);
    const fname = f.name.replace(/\.[^/.]+$/, "");
    if (!templateName) setTemplateName(fname);
    const ext = f.name.split(".").pop().toUpperCase();
    if (["HTML", "HTM"].includes(ext)) setFormat("HTML");
    else if (ext === "PDF") setFormat("PDF");
    else if (ext === "XLSX" || ext === "XLS") setFormat("XLSX");
    else if (ext === "CSV") setFormat("CSV");
    else if (ext === "DOCX" || ext === "DOC") setFormat("DOCX");
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a template file to upload.");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("templateName", templateName || file.name);
      formData.append("category", category);
      formData.append("module", module);
      formData.append("compatibleEntity", compatibleEntity);
      formData.append("format", format);
      formData.append("version", version);
      formData.append("status", status);
      formData.append("description", description);
      formData.append("tags", tags);

      const res = await api.post("/Templates/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onSuccess(res.data);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload template. Falling back to local store.");
    } finally {
      setUploading(false);
    }
  };

  return (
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
        padding: 20,
      }}
    >
      <div
        style={{
          background: "#FFF",
          borderRadius: 16,
          width: "100%",
          maxWidth: 620,
          boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid #E2E8F0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#F8FAFC",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>⬆️</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>Upload ERP Template</div>
              <div style={{ fontSize: 12, color: "#64748B" }}>Support for HTML, PDF, XLSX, CSV, and DOCX layouts</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 18,
              cursor: "pointer",
              color: "#94A3B8",
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleUploadSubmit} style={{ padding: 24 }}>
          {/* File Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFileChange(e.dataTransfer.files[0]);
              }
            }}
            style={{
              border: `2px dashed ${dragOver ? "#2563EB" : "#CBD5E1"}`,
              borderRadius: 12,
              padding: "24px 16px",
              textAlign: "center",
              background: dragOver ? "#EFF6FF" : "#F8FAFC",
              cursor: "pointer",
              marginBottom: 18,
              transition: "all 0.2s",
            }}
            onClick={() => document.getElementById("file-upload-input").click()}
          >
            <input
              id="file-upload-input"
              type="file"
              accept=".html,.htm,.pdf,.xlsx,.xls,.csv,.docx,.doc,.txt"
              style={{ display: "none" }}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) handleFileChange(e.target.files[0]);
              }}
            />
            <div style={{ fontSize: 36, marginBottom: 6 }}>📁</div>
            {file ? (
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>{file.name}</div>
                <div style={{ fontSize: 12, color: "#059669", marginTop: 2 }}>
                  Ready to upload ({(file.size / 1024).toFixed(1)} KB)
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>
                  Choose a file or drag it here
                </div>
                <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>
                  Supports .html, .pdf, .xlsx, .csv, .docx
                </div>
              </div>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Template Name *
              </label>
              <input
                type="text"
                required
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g. Lead ERP Report"
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 13,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 13,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                <option value="HTML">HTML (.html)</option>
                <option value="PDF">PDF (.pdf)</option>
                <option value="XLSX">Excel (.xlsx)</option>
                <option value="CSV">CSV (.csv)</option>
                <option value="DOCX">Word (.docx)</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Target Module
              </label>
              <select
                value={module}
                onChange={(e) => {
                  const newMod = e.target.value;
                  setModule(newMod);
                  const entities = MODULE_ENTITIES_MAP[newMod] || [];
                  if (entities.length > 0) {
                    setCompatibleEntity(entities[0].value);
                  }
                }}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 13,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                {MODULE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Compatible Entity ({module})
              </label>
              <select
                value={compatibleEntity}
                onChange={(e) => setCompatibleEntity(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 13,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                {(MODULE_ENTITIES_MAP[module] || MODULE_ENTITIES_MAP["Enterprise Sales"] || []).map((ent) => (
                  <option key={ent.value} value={ent.value}>
                    {ent.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Version
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 13,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 13,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Standard layout for Enterprise Sales Lead reports"
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: 8,
                border: "1.5px solid #CBD5E1",
                fontSize: 13,
                marginTop: 4,
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "#F1F5F9",
                color: "#475569",
                border: "none",
                borderRadius: 8,
                padding: "9px 16px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              style={{
                background: "#2563EB",
                color: "#FFF",
                border: "none",
                borderRadius: 8,
                padding: "9px 20px",
                fontSize: 13,
                fontWeight: 700,
                cursor: uploading ? "not-allowed" : "pointer",
              }}
            >
              {uploading ? "Uploading..." : "Save Template"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   EDITOR MODAL (Visual & Code)
══════════════════════════════════════════════════════════════ */
function EditorModal({ initialData, onClose, onSuccess }) {
  const [form, setForm] = useState({
    ...initialData,
    templateType: "ERP_REPORT",
  });
  const [activeTab, setActiveTab] = useState("editor"); // editor, preview, variables
  const [saving, setSaving] = useState(false);

  const handleInsertVar = (varName) => {
    setForm((prev) => ({
      ...prev,
      body: (prev.body || "") + " " + varName,
    }));
  };

  const handleSave = async () => {
    if (!form.templateName) {
      alert("Please enter a template name.");
      return;
    }
    setSaving(true);
    try {
      let res;
      if (form.id) {
        res = await api.put(`/Templates/${form.id}`, form);
      } else {
        res = await api.post("/Templates", form);
      }
      onSuccess(res.data);
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to save template.");
    } finally {
      setSaving(false);
    }
  };

  return (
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
        padding: 24,
      }}
    >
      <div
        style={{
          background: "#FFF",
          borderRadius: 16,
          width: "100%",
          maxWidth: 960,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 24px",
            borderBottom: "1px solid #E2E8F0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#F8FAFC",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>✏️</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                {form.id ? `Edit: ${form.templateName}` : "Create New ERP Template"}
              </div>
              <div style={{ fontSize: 12, color: "#64748B" }}>
                Design report layout with dynamic variables and multi-format bindings
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={() => setActiveTab("editor")}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                background: activeTab === "editor" ? "#2563EB" : "#F1F5F9",
                color: activeTab === "editor" ? "#FFF" : "#475569",
                border: "none",
              }}
            >
              💻 Code Editor
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                background: activeTab === "preview" ? "#2563EB" : "#F1F5F9",
                color: activeTab === "preview" ? "#FFF" : "#475569",
                border: "none",
              }}
            >
              👁️ Live Preview
            </button>
            <button
              onClick={() => setActiveTab("variables")}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                background: activeTab === "variables" ? "#2563EB" : "#F1F5F9",
                color: activeTab === "variables" ? "#FFF" : "#475569",
                border: "none",
              }}
            >
              🏷️ Variables ({AVAILABLE_PLACEHOLDERS.reduce((acc, g) => acc + g.vars.length, 0)})
            </button>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                fontSize: 18,
                cursor: "pointer",
                color: "#94A3B8",
                marginLeft: 12,
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {/* Metadata Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Template Name
              </label>
              <input
                type="text"
                value={form.templateName}
                onChange={(e) => setForm({ ...form, templateName: e.target.value })}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 12.5,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Module
              </label>
              <select
                value={form.module || "Enterprise Sales"}
                onChange={(e) => {
                  const newMod = e.target.value;
                  const entities = MODULE_ENTITIES_MAP[newMod] || [];
                  setForm({
                    ...form,
                    module: newMod,
                    compatibleEntity: entities.length > 0 ? entities[0].value : "",
                  });
                }}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 12.5,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                {MODULE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Entity ({form.module || "Enterprise Sales"})
              </label>
              <select
                value={form.compatibleEntity || "Leads"}
                onChange={(e) => setForm({ ...form, compatibleEntity: e.target.value })}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 12.5,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                {(MODULE_ENTITIES_MAP[form.module] || MODULE_ENTITIES_MAP["Enterprise Sales"] || []).map((ent) => (
                  <option key={ent.value} value={ent.value}>
                    {ent.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Format
              </label>
              <select
                value={form.format || "HTML"}
                onChange={(e) => setForm({ ...form, format: e.target.value })}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 12.5,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                <option value="HTML">HTML</option>
                <option value="PDF">PDF</option>
                <option value="XLSX">XLSX</option>
                <option value="CSV">CSV</option>
                <option value="DOCX">DOCX</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                Status
              </label>
              <select
                value={form.status || "ACTIVE"}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: 6,
                  border: "1.5px solid #CBD5E1",
                  fontSize: 12.5,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          {activeTab === "editor" && (
            <div>
              {/* Variable Quick Chips */}
              <div style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#64748B" }}>Click to insert variable:</span>
                {["{{company.name}}", "{{report.name}}", "{{lead.name}}", "{{lead.email}}", "{{lead.phone}}", "{{lead.status}}", "{{total.records}}"].map(
                  (v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handleInsertVar(v)}
                      style={{
                        background: "#EEF2FF",
                        color: "#2563EB",
                        border: "1px solid #BFDBFE",
                        borderRadius: 6,
                        padding: "2px 8px",
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {v}
                    </button>
                  )
                )}
              </div>

              <textarea
                rows={18}
                value={form.body || ""}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="Write your HTML or document template code here..."
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 10,
                  border: "1.5px solid #CBD5E1",
                  fontFamily: "'DM Mono', monospace",
                  fontSize: 12.5,
                  lineHeight: 1.5,
                  background: "#0F172A",
                  color: "#38BDF8",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>
          )}

          {activeTab === "preview" && (
            <div
              style={{
                border: "1px solid #E2E8F0",
                borderRadius: 10,
                minHeight: 400,
                background: "#FFF",
                overflow: "hidden",
              }}
            >
              <iframe
                title="Preview"
                srcDoc={renderSampleHtml(form.body || "")}
                style={{ width: "100%", height: 420, border: "none" }}
              />
            </div>
          )}

          {activeTab === "variables" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {AVAILABLE_PLACEHOLDERS.map((grp) => (
                <div
                  key={grp.group}
                  style={{
                    background: "#F8FAFC",
                    padding: 16,
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A", marginBottom: 10 }}>
                    {grp.group}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {grp.vars.map((v) => (
                      <div
                        key={v}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          background: "#FFF",
                          padding: "6px 10px",
                          borderRadius: 6,
                          border: "1px solid #E2E8F0",
                        }}
                      >
                        <code style={{ fontSize: 12, color: "#2563EB", fontWeight: 600 }}>{v}</code>
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertVar(v);
                            setActiveTab("editor");
                          }}
                          style={{
                            background: "#2563EB",
                            color: "#FFF",
                            border: "none",
                            borderRadius: 4,
                            padding: "3px 8px",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Insert
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #E2E8F0",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 10,
            background: "#F8FAFC",
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: "#F1F5F9",
              color: "#475569",
              border: "none",
              borderRadius: 8,
              padding: "9px 18px",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              background: "#2563EB",
              color: "#FFF",
              border: "none",
              borderRadius: 8,
              padding: "9px 22px",
              fontSize: 13,
              fontWeight: 700,
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Saving..." : "Save Template"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PREVIEW MODAL
══════════════════════════════════════════════════════════════ */
function PreviewModal({ template, onClose, onEdit }) {
  const [viewMode, setViewMode] = useState("rendered"); // rendered, raw

  const handlePrint = () => {
    const iframe = document.getElementById("preview-iframe");
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.print();
    }
  };

  return (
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
        padding: 24,
      }}
    >
      <div
        style={{
          background: "#FFF",
          borderRadius: 16,
          width: "100%",
          maxWidth: 960,
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 24px",
            borderBottom: "1px solid #E2E8F0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#F8FAFC",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 24 }}>👁️</span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#0F172A" }}>
                Preview: {template.templateName}
              </div>
              <div style={{ fontSize: 12, color: "#64748B" }}>
                Format: <strong>{template.format || "HTML"}</strong> • Version:{" "}
                <strong>v{template.version || "1.0"}</strong> • Module:{" "}
                <strong>{template.module || "Enterprise Sales"}</strong>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={() => setViewMode("rendered")}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                background: viewMode === "rendered" ? "#2563EB" : "#F1F5F9",
                color: viewMode === "rendered" ? "#FFF" : "#475569",
                border: "none",
              }}
            >
              Visual View
            </button>
            <button
              onClick={() => setViewMode("raw")}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                background: viewMode === "raw" ? "#2563EB" : "#F1F5F9",
                color: viewMode === "raw" ? "#FFF" : "#475569",
                border: "none",
              }}
            >
              Raw Source
            </button>
            <button
              onClick={handlePrint}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                background: "#059669",
                color: "#FFF",
                border: "none",
              }}
            >
              🖨️ Print
            </button>
            <button
              onClick={onEdit}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                background: "#F1F5F9",
                color: "#0F172A",
                border: "1px solid #CBD5E1",
              }}
            >
              ✏️ Edit
            </button>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                fontSize: 18,
                cursor: "pointer",
                color: "#94A3B8",
                marginLeft: 10,
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {viewMode === "rendered" ? (
            <div style={{ border: "1px solid #E2E8F0", borderRadius: 10, background: "#FFF", overflow: "hidden" }}>
              <iframe
                id="preview-iframe"
                title="Visual Preview"
                srcDoc={renderSampleHtml(template.body || "")}
                style={{ width: "100%", height: 500, border: "none" }}
              />
            </div>
          ) : (
            <pre
              style={{
                background: "#0F172A",
                color: "#38BDF8",
                padding: 16,
                borderRadius: 10,
                fontFamily: "'DM Mono', monospace",
                fontSize: 12,
                overflowX: "auto",
                maxHeight: 500,
              }}
            >
              {template.body || "No raw body content"}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper to replace dynamic variables with realistic sample data for preview
function renderSampleHtml(templateHtml) {
  if (!templateHtml) return "<div style='font-family:sans-serif;padding:20px;'>No template content available.</div>";

  const sampleData = {
    "{{company.name}}": "Real IT Solutions Pvt Ltd",
    "{{report.name}}": "Enterprise Sales - Lead Analysis Report",
    "{{report.generatedDate}}": new Date().toLocaleString(),
    "{{currentUser.name}}": "Himanshu (Admin)",
    "{{total.records}}": "4",
    "{{parameter.fromDate}}": "2026-09-01",
    "{{parameter.toDate}}": "2026-09-30",
  };

  const sampleRows = [
    { name: "Acme Global Tech", company: "Acme Corp", email: "contact@acme.com", phone: "+1 555-0199", status: "Hot", leadScore: "95", source: "Website", owner: "Himanshu", createdDate: "2026-09-10" },
    { name: "Global Vertex AI", company: "Vertex Inc", email: "info@vertex.ai", phone: "+91 98765-43210", status: "Qualified", leadScore: "88", source: "Inbound Call", owner: "Sales Team", createdDate: "2026-09-11" },
    { name: "Nexus Horizon Ltd", company: "Nexus Soft", email: "sales@nexus.com", phone: "+44 20 7946 0912", status: "Contacted", leadScore: "74", source: "Partner", owner: "Admin", createdDate: "2026-09-12" },
    { name: "Zenith Cloud Corp", company: "Zenith Group", email: "lead@zenith.org", phone: "+91 87654-32109", status: "New", leadScore: "62", source: "Campaign", owner: "Himanshu", createdDate: "2026-09-13" },
  ];

  let html = templateHtml;
  Object.keys(sampleData).forEach((key) => {
    html = html.split(key).join(sampleData[key]);
  });

  // Handle row placeholders loop
  if (html.includes("<!-- ROWS_PLACEHOLDER -->") && html.includes("<!-- /ROWS_PLACEHOLDER -->")) {
    const parts = html.split("<!-- ROWS_PLACEHOLDER -->");
    const afterParts = parts[1].split("<!-- /ROWS_PLACEHOLDER -->");
    const rowTemplate = afterParts[0];

    const renderedRows = sampleRows
      .map((row, idx) => {
        let r = rowTemplate;
        r = r.split("{{row.index}}").join(String(idx + 1));
        r = r.split("{{lead.index}}").join(String(idx + 1));
        r = r.split("{{lead.name}}").join(row.name);
        r = r.split("{{lead.company}}").join(row.company);
        r = r.split("{{lead.email}}").join(row.email);
        r = r.split("{{lead.phone}}").join(row.phone);
        r = r.split("{{lead.status}}").join(row.status);
        r = r.split("{{lead.leadScore}}").join(row.leadScore);
        r = r.split("{{lead.source}}").join(row.source);
        r = r.split("{{lead.owner}}").join(row.owner);
        r = r.split("{{lead.createdDate}}").join(row.createdDate);
        return r;
      })
      .join("");

    html = parts[0] + renderedRows + afterParts[1];
  }

  return html;
}
