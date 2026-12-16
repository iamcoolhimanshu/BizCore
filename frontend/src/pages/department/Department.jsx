import React, { useState, useEffect, useCallback } from "react";
import api from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";

const DEPT_TYPES = [
  "Operations", "Finance", "Information Technology", "Sales & Marketing",
  "Human Resources", "Executive", "Procurement & Sourcing", "Quality Assurance",
  "Supply Chain & Logistics", "Customer Service", "Research & Development", "Legal & Compliance", "Other"
];

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      background: type === "error" ? "#DC2626" : "#059669", color: "#fff",
      padding: "10px 18px", borderRadius: 8, fontWeight: 700, fontSize: 13,
      boxShadow: "0 4px 14px rgba(0,0,0,0.18)", display: "flex", alignItems: "center", gap: 8
    }}>
      {type === "error" ? "⚠️" : "✓"} {msg}
    </div>
  );
}

export default function Department() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [toast, setToast] = useState(null);
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    departmentCode: "",
    departmentName: "",
    departmentType: "Operations",
    departmentHead: "",
    parentDepartment: "",
    locationBranch: "",
    description: "",
    status: "ACTIVE"
  });

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const [hierarchies, setHierarchies] = useState([]);
  const [hierarchiesLoading, setHierarchiesLoading] = useState(false);

  const fetchHierarchies = useCallback(async () => {
    setHierarchiesLoading(true);
    try {
      const res = await api.get("/HierarchyMaster");
      const list = Array.isArray(res.data) ? res.data : [];
      const activeList = list.filter(h => h.active !== false);
      setHierarchies(activeList.length > 0 ? activeList : list);
    } catch {
      setHierarchies([]);
    } finally {
      setHierarchiesLoading(false);
    }
  }, []);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/department");
      setDepartments(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setDepartments([]);
      showToast("Failed to load departments", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
    fetchHierarchies();
  }, [fetchDepartments, fetchHierarchies]);

  const openAddModal = () => {
    setEditingDept(null);
    setForm({
      departmentCode: `DEPT-${Math.floor(1000 + Math.random() * 9000)}`,
      departmentName: "",
      departmentType: "Operations",
      departmentHead: "",
      locationBranch: "",
      description: "",
      status: "ACTIVE"
    });
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setForm({
      departmentCode: dept.departmentCode || "",
      departmentName: dept.departmentName || "",
      departmentType: dept.departmentType || "Operations",
      departmentHead: dept.departmentHead || "",
      locationBranch: dept.locationBranch || "",
      description: dept.description || "",
      status: dept.status || "ACTIVE"
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.departmentCode.trim() || !form.departmentName.trim()) {
      showToast("Department Code and Name are required", "error");
      return;
    }

    setSaving(true);
    try {
      if (editingDept) {
        await api.put(`/api/department/${editingDept.id}`, form);
        showToast("Department updated successfully!");
      } else {
        await api.post("/api/department", form);
        showToast("Department created successfully!");
      }
      setModalOpen(false);
      fetchDepartments();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to save department", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
    try {
      await api.delete(`/api/department/${id}`);
      showToast("Department deleted successfully!");
      fetchDepartments();
    } catch (err) {
      showToast("Failed to delete department", "error");
    }
  };

  const filteredDepts = departments.filter(d => {
    const matchesSearch =
      (d.departmentCode || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.departmentName || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.departmentHead || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.locationBranch || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalDepts = departments.length;
  const activeDepts = departments.filter(d => d.status === "ACTIVE").length;
  const inactiveDepts = totalDepts - activeDepts;

  return (
    <div style={{ padding: "24px 32px", width: "100%", fontFamily: "'DM Sans', sans-serif" }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header Banner */}
      <div style={{
        background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 50%, #0284C7 100%)",
        borderRadius: 16, padding: "24px 32px", color: "#fff", marginBottom: 24,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        boxShadow: "0 8px 32px rgba(37, 99, 235, 0.22)"
      }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#93C5FD", marginBottom: 4 }}>
            ORGANIZATION SETUP & STRUCTURE
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 10 }}>
            <span>🏢</span> Department Master
          </div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>
            Manage company departments, structural hierarchy, and location assignments
          </div>
        </div>

        <button
          onClick={openAddModal}
          style={{
            background: "#FFFFFF", color: "#1E3A8A", border: "none",
            padding: "10px 20px", borderRadius: 10, fontWeight: 800, fontSize: 13,
            cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8,
            boxShadow: "0 4px 14px rgba(0,0,0,0.12)"
          }}
        >
          <span>＋</span> Add Department
        </button>
      </div>

      {/* KPI Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 14, padding: "18px 20px", boxShadow: "0 2px 6px rgba(0,0,0,0.03)" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>Total Departments</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1E293B", marginTop: 4 }}>{totalDepts}</div>
        </div>

        <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 14, padding: "18px 20px", boxShadow: "0 2px 6px rgba(0,0,0,0.03)" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#059669", textTransform: "uppercase", letterSpacing: "0.05em" }}>Active Departments</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#059669", marginTop: 4 }}>{activeDepts}</div>
        </div>

        <div style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 14, padding: "18px 20px", boxShadow: "0 2px 6px rgba(0,0,0,0.03)" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#DC2626", textTransform: "uppercase", letterSpacing: "0.05em" }}>Inactive Departments</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#DC2626", marginTop: 4 }}>{inactiveDepts}</div>
        </div>
      </div>

      {/* Table Container Card */}
      <div style={{ background: "#FFFFFF", borderRadius: 16, border: "1px solid #E2E8F0", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", overflow: "hidden" }}>

        {/* Toolbar Filter */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <input
              type="text"
              placeholder="Search code, name, head, location…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: 280, height: 38, padding: "0 12px", borderRadius: 8,
                border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none"
              }}
            />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              style={{
                height: 38, padding: "0 12px", borderRadius: 8,
                border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none", background: "#fff"
              }}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </select>
          </div>

          <div style={{ fontSize: 12, fontWeight: 600, color: "#64748B" }}>
            Showing {filteredDepts.length} of {totalDepts} departments
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F8FAFC", borderBottom: "1.5px solid #E2E8F0", textTransform: "uppercase", fontSize: 11, color: "#64748B", fontWeight: 700, letterSpacing: "0.05em" }}>
                <th style={{ padding: "12px 16px", textAlign: "left" }}>Code</th>
                <th style={{ padding: "12px 16px", textAlign: "left" }}>Department Name</th>
                <th style={{ padding: "12px 16px", textAlign: "left" }}>Type</th>
                <th style={{ padding: "12px 16px", textAlign: "left" }}>Head</th>
                <th style={{ padding: "12px 16px", textAlign: "left" }}>Location / Branch</th>
                <th style={{ padding: "12px 16px", textAlign: "center" }}>Status</th>
                <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32, color: "#64748B" }}>Loading departments…</td>
                </tr>
              ) : filteredDepts.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32, color: "#94A3B8" }}>No departments found.</td>
                </tr>
              ) : (
                filteredDepts.map(dept => (
                  <tr key={dept.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                    <td style={{ padding: "12px 16px", fontWeight: 700, color: "#1E3A8A" }}>
                      {dept.departmentCode}
                    </td>
                    <td style={{ padding: "12px 16px", fontWeight: 600, color: "#0F172A" }}>
                      {dept.departmentName}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#475569" }}>
                      <span style={{ background: "#F1F5F9", color: "#334155", padding: "2px 8px", borderRadius: 6, fontSize: 11.5, fontWeight: 600 }}>
                        {dept.departmentType || "General"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", color: "#334155" }}>
                      {dept.departmentHead || "—"}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#475569" }}>
                      {dept.locationBranch || "—"}
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <span style={{
                        background: dept.status === "ACTIVE" ? "#DCFCE7" : "#F1F5F9",
                        color: dept.status === "ACTIVE" ? "#15803D" : "#64748B",
                        padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700
                      }}>
                        {dept.status || "ACTIVE"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <AuditWhoButton iconSize={14} style={{ width: 24, height: 24 }} onClick={() => setWhoModalRecord(dept)} />
                        <button
                          onClick={() => openEditModal(dept)}
                          title="Edit"
                          style={{
                            background: "#EFF6FF", color: "#2563EB", border: "1px solid #BFDBFE",
                            borderRadius: 6, padding: "4px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer"
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(dept.id)}
                          title="Delete"
                          style={{
                            background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA",
                            borderRadius: 6, padding: "4px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer"
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Department Modal */}
      {modalOpen && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9990,
          background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center"
        }} onClick={e => e.target === e.currentTarget && setModalOpen(false)}>

          <div style={{
            background: "#FFFFFF", width: "95vw", maxWidth: 640, borderRadius: 16,
            boxShadow: "0 20px 50px rgba(0,0,0,0.25)", overflow: "hidden"
          }}>
            {/* Modal Header */}
            <div style={{
              background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)",
              padding: "16px 24px", color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                {editingDept ? "✏️ Edit Department" : "🏢 Add New Department"}
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: "none", border: "none", color: "#fff", fontSize: 20, cursor: "pointer", fontWeight: 700 }}
              >
                ×
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} style={{ padding: 24 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                    Department Code <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.departmentCode}
                    onChange={e => setForm({ ...form, departmentCode: e.target.value })}
                    placeholder="e.g. DEPT-001"
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                    Department Name <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.departmentName}
                    onChange={e => setForm({ ...form, departmentName: e.target.value })}
                    placeholder="e.g. Information Technology"
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                    Department Type
                  </label>
                  <select
                    value={form.departmentType}
                    onChange={e => setForm({ ...form, departmentType: e.target.value })}
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none", background: "#fff" }}
                  >
                    {DEPT_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                    Department Head
                  </label>
                  <select
                    value={form.departmentHead}
                    onChange={e => setForm({ ...form, departmentHead: e.target.value })}
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none", background: "#fff" }}
                  >
                    <option value="">{hierarchiesLoading ? "Loading hierarchies…" : "Select Department Head (Hierarchy)"}</option>
                    {hierarchies.map(h => (
                      <option key={h.id || h.name} value={h.name}>{h.name}</option>
                    ))}
                    {form.departmentHead && !hierarchies.some(h => h.name === form.departmentHead) && (
                      <option value={form.departmentHead}>{form.departmentHead}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                    Location / Branch
                  </label>
                  <input
                    type="text"
                    value={form.locationBranch}
                    onChange={e => setForm({ ...form, locationBranch: e.target.value })}
                    placeholder="e.g. Head Office / HQ"
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none" }}
                  />
                </div>

                <div style={{ gridColumn: "span 2" }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Department responsibilities and scope…"
                    style={{ width: "100%", padding: 8, borderRadius: 8, border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none", fontFamily: "inherit" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #CBD5E1", fontSize: 13, outline: "none", background: "#fff" }}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>

              </div>

              {/* Modal Footer */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, paddingTop: 12, borderTop: "1px solid #E2E8F0" }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ background: "#F1F5F9", color: "#475569", border: "none", padding: "8px 16px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ background: saving ? "#94A3B8" : "#2563EB", color: "#fff", border: "none", padding: "8px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: "pointer" }}
                >
                  {saving ? "Saving…" : (editingDept ? "Update Department" : "Create Department")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />
    </div>
  );
}
