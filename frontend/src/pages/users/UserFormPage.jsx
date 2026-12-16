import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import api from "../../api/api";
import { ArrowLeft, Eye, EyeOff, Lock, Check, AlertTriangle, Users as UsersIcon, Upload } from "lucide-react";

const VALIDATORS = {
  first_name: (v) => {
    if (!v.trim()) return "First name is required";
    if (!/^[A-Za-z\s]+$/.test(v)) return "Only alphabets allowed";
    return "";
  },
  last_name: (v) => {
    if (!v.trim()) return "Last name is required";
    if (!/^[A-Za-z\s]+$/.test(v)) return "Only alphabets allowed";
    return "";
  },
  email: (v, existingEmails = [], editingEmail = "") => {
    if (!v.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Invalid email format";
    if (existingEmails.includes(v.toLowerCase()) && v.toLowerCase() !== editingEmail.toLowerCase()) return "Email already exists";
    return "";
  },
  username: (v) => {
    if (!v) return "";
    if (v.length < 3 || v.length > 30) return "Username must be 3–30 characters";
    if (!/^[a-zA-Z0-9_.]+$/.test(v)) return "Only letters, numbers, _ and . allowed";
    if (v.includes("@")) return "Username cannot contain @";
    return "";
  },
  mob_no: (v) => {
    if (!v) return "";
    const digits = v.replace(/\D/g, "");
    if (digits.length !== 10) return "Must be exactly 10 digits";
    return "";
  },
  new_password: (v, isEdit = false) => {
    if (!v && isEdit) return "";
    if (!v) return "Password is required";
    if (v.length < 8) return "At least 8 characters";
    if (!/[A-Z]/.test(v)) return "Include at least 1 uppercase letter";
    if (!/[0-9]/.test(v)) return "Include at least 1 number";
    if (!/[!@#$%^&*]/.test(v)) return "Include at least 1 special character (!@#$%^&*)";
    return "";
  },
  confirm_password: (v, pw) => {
    if (!v && !pw) return "";
    if (!v) return "Please confirm password";
    if (v !== pw) return "Passwords do not match";
    return "";
  },
};

function pwStrength(pw) {
  if (!pw) return { level: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[!@#$%^&*]/.test(pw)) score++;
  if (pw.length >= 12) score++;
  if (score <= 1) return { level: 1, label: "Weak", color: "#DC2626" };
  if (score <= 2) return { level: 2, label: "Fair", color: "#D97706" };
  if (score <= 3) return { level: 3, label: "Good", color: "#0891B2" };
  return { level: 4, label: "Strong", color: "#059669" };
}

function empPhotoUrl(url) {
  if (!url) return null;
  return url.startsWith("http") ? url : `${api.defaults.baseURL}${url}`;
}

const EMPTY_FORM = {
  first_name: "", last_name: "", email: "", username: "", mob_no: "", new_password: "", confirm_password: "",
  level: "", roleMasterId: "", department: "",
  isSupplier: false, supplierId: "",
  isDealer: false, dealerEntityName: "", dealerGstNo: "", dealerPrincipalCompanyName: "",
  serviceEngineer: false, isServiceUser: false, serviceSupervisorName: "", serviceFranchiseeName: "", serviceBaseLocation: "",
  isDeliveryBoy: false, vehicleType: "BIKE", vehicleNumber: "", drivingLicenseNumber: "", baseLocation: "",
  deliveryZoneId: "", deliverySupervisor: "", emergencyContact: "", joiningDate: "", availabilityStatus: "ONLINE",
  documentVerificationStatus: "PENDING", profilePhoto: "", drivingLicenseDoc: "", vehicleRcDoc: "", identityDoc: ""
};
const EMPTY_ERR = { first_name: "", last_name: "", email: "", username: "", mob_no: "", new_password: "", confirm_password: "" };

function Field({ label, req, err, ok, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 11.5, fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}{req && <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {err && (
        <div style={{ fontSize: 11.5, color: "#EF4444", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
          <AlertTriangle size={12} /> {err}
        </div>
      )}
      {ok && !err && (
        <div style={{ fontSize: 11.5, color: "#10B981", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
          <Check size={12} /> Looks good
        </div>
      )}
    </div>
  );
}

export default function UserFormPage() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const location = useLocation();
  const isEdit = Boolean(userId);

  const [editing, setEditing] = useState(location.state?.user || null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState(EMPTY_ERR);
  const [touched, setTouched] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingUser, setLoadingUser] = useState(false);
  const [toast, setToast] = useState(null);

  const [roleOptions, setRoleOptions] = useState([]);
  const [levelOptions, setLevelOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [zoneOptions, setZoneOptions] = useState([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  const accountId = localStorage.getItem("accountId") || "";
  const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";

  const notify = useCallback((msg, type = "success") => {
    setToast({ msg, type, key: Date.now() });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const populateFromUser = useCallback((u) => {
    if (!u) return;
    setEditing(u);
    const rawUsername = u.username || "";
    const safeUsername = /^[a-zA-Z0-9_.]{3,30}$/.test(rawUsername) ? rawUsername : "";
    setForm({
      first_name: u.fullName?.split(" ")[0] || "",
      last_name: u.fullName?.split(" ").slice(1).join(" ") || "",
      email: u.email || "",
      username: safeUsername,
      mob_no: u.mob_no != null ? String(u.mob_no) : "",
      new_password: "",
      confirm_password: "",
      level: u.level || "",
      roleMasterId: u.roleMasterId != null ? String(u.roleMasterId) : "",
      department: u.department || "",
      isSupplier: Boolean(u.isSupplier === true || u.isSupplier === "true" || u.supplierId != null || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("SUPPLIER")))),
      supplierId: u.supplierId != null ? String(u.supplierId) : "",
      isDealer: Boolean(u.isDealer === true || u.isDealer === "true" || u.dealerId != null || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("DEALER")))),
      dealerEntityName: u.dealerEntityName || "",
      dealerGstNo: u.dealerGstNo || "",
      dealerPrincipalCompanyName: u.dealerPrincipalCompanyName || "",
      serviceEngineer: Boolean(u.serviceEngineer === true || u.serviceEngineer === "true" || u.isServiceUser === true || u.isServiceUser === "true" || u.serviceManagementUser === true || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("SERVICE")))),
      isServiceUser: Boolean(u.serviceEngineer === true || u.serviceEngineer === "true" || u.isServiceUser === true || u.isServiceUser === "true" || u.serviceManagementUser === true || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("SERVICE")))),
      serviceSupervisorName: u.serviceSupervisorName || "",
      serviceFranchiseeName: u.serviceFranchiseeName || "",
      serviceBaseLocation: u.serviceBaseLocation || "",
      isDeliveryBoy: Boolean(u.isDeliveryBoy === true || u.isDeliveryBoy === "true" || u.deliveryBoyId != null || (Array.isArray(u.roles) && u.roles.some(r => String(r.name || "").toUpperCase().includes("DELIVERY")))),
      vehicleType: "BIKE",
      vehicleNumber: "",
      drivingLicenseNumber: "",
      baseLocation: "",
      deliveryZoneId: "",
      deliverySupervisor: "",
      emergencyContact: "",
      joiningDate: "",
      availabilityStatus: "ONLINE",
      documentVerificationStatus: "PENDING",
      profilePhoto: "",
      drivingLicenseDoc: "",
      vehicleRcDoc: "",
      identityDoc: "",
    });
    if (u.userId) {
      api.get(`/api/delivery/boys/user/${u.userId}`).then(res => {
        if (res.data) {
          const d = res.data;
          setForm(prev => ({
            ...prev,
            isDeliveryBoy: true,
            vehicleType: d.vehicleType || "BIKE",
            vehicleNumber: d.vehicleNumber || "",
            drivingLicenseNumber: d.drivingLicenseNumber || "",
            baseLocation: d.baseLocation || "",
            deliveryZoneId: d.zoneId != null ? String(d.zoneId) : "",
            deliverySupervisor: d.supervisorName || "",
            emergencyContact: d.emergencyContact || "",
            joiningDate: d.joiningDate ? String(d.joiningDate).slice(0, 10) : "",
            availabilityStatus: d.availabilityStatus || "ONLINE",
            documentVerificationStatus: d.documentVerificationStatus || "PENDING",
            profilePhoto: d.profilePhoto || "",
            drivingLicenseDoc: d.drivingLicenseDoc || "",
            vehicleRcDoc: d.vehicleRcDoc || "",
            identityDoc: d.identityDoc || "",
          }));
        }
      }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const loadInitial = async () => {
      setLoadingUser(true);
      try {
        const toList = d => Array.isArray(d) ? d : Array.isArray(d?.users) ? d.users : Array.isArray(d?.content) ? d.content : [];
        const endpoint = (isSuperAdmin || !accountId)
          ? `/api/manage-users/my-org?_t=${Date.now()}`
          : `/api/manage-users/${accountId}?_t=${Date.now()}`;
        const r = await api.get(endpoint);
        const list = toList(r.data);
        setUsers(list);
        if (isEdit && !location.state?.user) {
          const found = list.find(x => String(x.userId) === String(userId));
          if (found) populateFromUser(found);
        }
      } catch {
        setUsers([]);
      } finally {
        setLoadingUser(false);
      }
    };
    loadInitial();
    if (isEdit && location.state?.user) {
      populateFromUser(location.state.user);
    }
  }, [accountId, isSuperAdmin, isEdit, userId, location.state, populateFromUser]);

  const DEFAULT_ROLES = [
    { id: 1, name: "Admin" },
    { id: 2, name: "Manager" },
    { id: 3, name: "Sales Executive" },
    { id: 4, name: "Support Rep" },
    { id: 5, name: "Accountant" },
    { id: 6, name: "RIS_USERS" }
  ];

  useEffect(() => {
    const fetchMasters = async () => {
      try {
        let r = await api.get("/RoleMaster/active");
        let data = Array.isArray(r.data) ? r.data : [];
        if (data.length === 0) {
          let r2 = await api.get("/RoleMaster");
          data = Array.isArray(r2.data) ? r2.data : [];
        }
        setRoleOptions(data.length > 0 ? data : DEFAULT_ROLES);
      } catch { setRoleOptions(DEFAULT_ROLES); }

      try {
        let l = await api.get("/LevelMaster/active");
        let data = Array.isArray(l.data) ? l.data : [];
        if (data.length === 0) {
          let l2 = await api.get("/LevelMaster");
          data = Array.isArray(l2.data) ? l2.data : [];
        }
        setLevelOptions(data);
      } catch { setLevelOptions([]); }

      try {
        let d = await api.get("/api/department/active");
        let data = Array.isArray(d.data) ? d.data : [];
        if (data.length === 0) {
          let d2 = await api.get("/api/department");
          data = Array.isArray(d2.data) ? d2.data : [];
        }
        setDepartmentOptions(data);
      } catch { setDepartmentOptions([]); }

      try {
        let s = await api.get("/inventory/suppliers");
        setSupplierOptions(Array.isArray(s.data) ? s.data : []);
      } catch { setSupplierOptions([]); }

      try {
        let z = await api.get("/api/delivery/zones/active");
        setZoneOptions(Array.isArray(z.data) ? z.data : []);
      } catch { setZoneOptions([]); }
    };
    fetchMasters();
  }, []);

  const validateField = useCallback((name, value) => {
    const emails = users.map(u => (u.email || "").toLowerCase());
    const editingEmail = editing?.email || "";
    switch (name) {
      case "first_name": return VALIDATORS.first_name(value);
      case "last_name": return VALIDATORS.last_name(value);
      case "email": return VALIDATORS.email(value, emails, editingEmail);
      case "username": return VALIDATORS.username(value);
      case "mob_no": return VALIDATORS.mob_no(value);
      case "new_password": return VALIDATORS.new_password(value, isEdit);
      case "confirm_password": return VALIDATORS.confirm_password(value, form.new_password);
      default: return "";
    }
  }, [users, editing, form.new_password, isEdit]);

  const handleChange = (name, value) => {
    setForm(f => ({ ...f, [name]: value }));
    setTouched(t => ({ ...t, [name]: true }));
    const err = validateField(name, value);
    setErrors(e => ({ ...e, [name]: err }));
    if (name === "new_password") {
      const cpErr = VALIDATORS.confirm_password(form.confirm_password, value);
      setErrors(e => ({ ...e, confirm_password: cpErr }));
    }
  };

  const handlePhotoSelect = (file) => {
    if (!file) return;
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
      notify("Invalid file type. Allowed: JPG, JPEG, PNG, WEBP", "error");
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = e => setPhotoPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDocUpload = async (field, file) => {
    if (!file) return;
    setUploadingDoc(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/api/delivery/upload?category=docs", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res?.data?.fileUrl) {
        setForm(f => ({ ...f, [field]: res.data.fileUrl }));
        notify("Document uploaded successfully!");
      }
    } catch (e) {
      notify("Document upload failed: " + (e?.response?.data?.message || e.message), "error");
    } finally {
      setUploadingDoc(false);
    }
  };

  const validateAll = () => {
    const fields = ["first_name", "last_name", "email", "username", "mob_no", "new_password", "confirm_password"];
    const newErrors = {};
    fields.forEach(f => { newErrors[f] = validateField(f, form[f]); });
    setErrors(newErrors);
    setTouched(fields.reduce((a, f) => ({ ...a, [f]: true }), {}));
    return Object.values(newErrors).every(e => !e);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;
    setSaving(true);
    try {
      let targetUserId = editing?.userId || (isEdit ? Number(userId) : null);

      if (isEdit) {
        const payload = {
          fullName: (form.first_name + " " + form.last_name).trim(),
          email: form.email,
          mob_no: form.mob_no ? Number(form.mob_no) : null,
          username: form.username || "",
          level: form.level || null,
          roleMasterId: form.roleMasterId ? Number(form.roleMasterId) : null,
          department: form.department || null,
          isSupplier: form.isSupplier,
          supplierId: form.isSupplier && form.supplierId ? Number(form.supplierId) : null,
          isDealer: form.isDealer,
          dealerEntityName: form.isDealer ? (form.dealerEntityName || null) : null,
          dealerGstNo: form.isDealer ? (form.dealerGstNo || null) : null,
          dealerPrincipalCompanyName: form.isDealer ? (form.dealerPrincipalCompanyName || null) : null,
          serviceEngineer: form.serviceEngineer || form.isServiceUser,
          isServiceUser: form.serviceEngineer || form.isServiceUser,
          serviceManagementUser: form.serviceEngineer || form.isServiceUser,
          serviceSupervisorName: (form.serviceEngineer || form.isServiceUser) ? (form.serviceSupervisorName || null) : null,
          serviceFranchiseeName: (form.serviceEngineer || form.isServiceUser) ? (form.serviceFranchiseeName || null) : null,
          serviceBaseLocation: (form.serviceEngineer || form.isServiceUser) ? (form.serviceBaseLocation || null) : null,
          isDeliveryBoy: Boolean(form.isDeliveryBoy),
        };
        if (form.new_password?.trim()) payload.userPassw = form.new_password;
        await api.put(`/api/updateAppUserDto/${targetUserId}`, payload);
        notify("User updated successfully!");
      } else {
        const currentAccountId = localStorage.getItem("accountId") || accountId;
        const res = await api.post("/api/addOneAppUser", {
          account_id: currentAccountId ? Number(currentAccountId) : null,
          accountId: currentAccountId ? Number(currentAccountId) : null,
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          new_password: form.new_password,
          confirm_password: form.confirm_password,
          mob_no: form.mob_no ? Number(form.mob_no) : null,
          level: form.level || null,
          roleMasterId: form.roleMasterId ? Number(form.roleMasterId) : null,
          department: form.department || null,
          isSupplier: form.isSupplier,
          supplierId: form.isSupplier && form.supplierId ? Number(form.supplierId) : null,
          isDealer: form.isDealer,
          dealerEntityName: form.isDealer ? (form.dealerEntityName || null) : null,
          dealerGstNo: form.isDealer ? (form.dealerGstNo || null) : null,
          dealerPrincipalCompanyName: form.isDealer ? (form.dealerPrincipalCompanyName || null) : null,
          serviceEngineer: form.serviceEngineer || form.isServiceUser,
          isServiceUser: form.serviceEngineer || form.isServiceUser,
          serviceManagementUser: form.serviceEngineer || form.isServiceUser,
          serviceSupervisorName: (form.serviceEngineer || form.isServiceUser) ? (form.serviceSupervisorName || null) : null,
          serviceFranchiseeName: (form.serviceEngineer || form.isServiceUser) ? (form.serviceFranchiseeName || null) : null,
          serviceBaseLocation: (form.serviceEngineer || form.isServiceUser) ? (form.serviceBaseLocation || null) : null,
          isDeliveryBoy: Boolean(form.isDeliveryBoy),
        });
        targetUserId = res?.data?.userId;
        notify("User created successfully!");
      }

      if (form.isDeliveryBoy && targetUserId) {
        try {
          await api.post("/api/delivery/boys", {
            userId: targetUserId,
            firstName: form.first_name,
            lastName: form.last_name,
            email: form.email,
            phone: form.mob_no,
            vehicleType: form.vehicleType,
            vehicleNumber: form.vehicleNumber,
            drivingLicenseNumber: form.drivingLicenseNumber,
            baseLocation: form.baseLocation,
            zoneId: form.deliveryZoneId ? Number(form.deliveryZoneId) : null,
            supervisorName: form.deliverySupervisor,
            emergencyContact: form.emergencyContact,
            joiningDate: form.joiningDate || null,
            availabilityStatus: form.availabilityStatus || "ONLINE",
            profilePhoto: form.profilePhoto || null,
            drivingLicenseDoc: form.drivingLicenseDoc || null,
            vehicleRcDoc: form.vehicleRcDoc || null,
            identityDoc: form.identityDoc || null,
            documentVerificationStatus: form.documentVerificationStatus || "PENDING",
          });
        } catch (err) {
          console.error("Delivery boy profile sync failed", err);
        }
      }

      if (photoFile && targetUserId) {
        setPhotoUploading(true);
        try {
          const fd = new FormData();
          fd.append("file", photoFile);
          await api.post(`/api/manage-users/${targetUserId}/upload-photo`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        } catch (err) {
          notify(err?.response?.data?.error || "Photo upload failed", "error");
        } finally {
          setPhotoUploading(false);
        }
      }

      navigate("/users");
    } catch (err) {
      notify(err?.response?.data?.message || "Error saving user", "error");
    } finally {
      setSaving(false);
    }
  };

  const fProps = (name) => ({
    err: touched[name] && errors[name],
    ok: touched[name] && !errors[name] && form[name],
  });

  const inputStyle = (name) => ({
    fontFamily: "inherit",
    fontSize: 13.5,
    color: "#0F172A",
    background: "#fff",
    border: `1.5px solid ${touched[name] && errors[name] ? "#EF4444" : touched[name] && !errors[name] && form[name] ? "#10B981" : "#CBD5E1"}`,
    borderRadius: 10,
    padding: "10px 14px",
    width: "100%",
    outline: "none",
  });

  const str = pwStrength(form.new_password);

  return (
    <div style={{ padding: "24px 30px 44px", width: "100%", maxWidth: "100%", boxSizing: "border-box", background: "#EEF2F7", minHeight: "100vh" }}>
      {/* Header Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 50%, #0891B2 100%)",
          borderRadius: 16,
          padding: "22px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
          marginBottom: 22,
          boxShadow: "0 8px 28px rgba(37,99,235,0.24)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <UsersIcon size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: 21, fontWeight: 800, margin: 0 }}>
              {isEdit ? "Edit User Profile" : "Create New User"}
            </h1>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>
              {isEdit ? "Update user account, role assignments, and capabilities" : "Register a new CRM user with role & security policies"}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/users")}
          style={{
            background: "#fff",
            color: "#1E3A8A",
            border: "none",
            borderRadius: 10,
            padding: "9px 16px",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontFamily: "inherit",
          }}
        >
          <ArrowLeft size={15} /> Back to Users
        </button>
      </div>

      {loadingUser && isEdit && !editing ? (
        <div style={{ background: "#fff", borderRadius: 16, padding: 40, textAlign: "center", color: "#64748B" }}>
          Loading user details…
        </div>
      ) : (
        <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Section 1: Profile */}
          <div style={cardStyle}>
            <div style={cardHeaderStyle}>Profile &amp; Identity</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
              <div style={{
                width: 68, height: 68, borderRadius: "50%", overflow: "hidden",
                background: "#EEF2F7", display: "flex", alignItems: "center", justifyContent: "center",
                border: "2px solid #CBD5E1", flexShrink: 0,
              }}>
                {photoPreview || (editing && empPhotoUrl(editing.empPhotoUrl)) ? (
                  <img src={photoPreview || empPhotoUrl(editing.empPhotoUrl)} alt="Employee" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontSize: 22, fontWeight: 700, color: "#94A3B8" }}>
                    {(form.first_name || "?").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <label style={{
                  display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer",
                  background: "#F8FAFC", border: "1.5px solid #CBD5E1", borderRadius: 9,
                  padding: "7px 14px", fontSize: 12.5, fontWeight: 700, color: "#0F172A"
                }}>
                  <Upload size={14} /> {photoUploading ? "Uploading…" : "Choose Photo"}
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" style={{ display: "none" }} onChange={e => handlePhotoSelect(e.target.files?.[0])} />
                </label>
                <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 5 }}>JPG, PNG or WEBP</div>
              </div>
            </div>

            <div style={grid2Style}>
              <Field label="First Name" req {...fProps("first_name")}>
                <input style={inputStyle("first_name")} placeholder="e.g. Rahul" value={form.first_name}
                  onChange={e => handleChange("first_name", e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, first_name: true }))} />
              </Field>
              <Field label="Last Name" req {...fProps("last_name")}>
                <input style={inputStyle("last_name")} placeholder="e.g. Sharma" value={form.last_name}
                  onChange={e => handleChange("last_name", e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, last_name: true }))} />
              </Field>
              <Field label="Email Address" req {...fProps("email")}>
                <input style={inputStyle("email")} type="email" placeholder="user@example.com" value={form.email}
                  onChange={e => handleChange("email", e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, email: true }))} />
              </Field>
              <Field label="Username" {...fProps("username")}>
                <input style={inputStyle("username")} placeholder="Optional" value={form.username}
                  onChange={e => handleChange("username", e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, username: true }))} />
              </Field>
            </div>
          </div>

          {/* Section 2: Role & Department */}
          <div style={cardStyle}>
            <div style={cardHeaderStyle}>Role, Level &amp; Department</div>
            <div style={grid3Style}>
              <Field label="Role" {...fProps("roleMasterId")}>
                <select style={inputStyle("roleMasterId")} value={form.roleMasterId || ""} onChange={e => handleChange("roleMasterId", e.target.value)}>
                  <option value="">Select role</option>
                  {roleOptions.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                </select>
              </Field>
              <Field label="Level" {...fProps("level")}>
                <select style={inputStyle("level")} value={form.level || ""} onChange={e => handleChange("level", e.target.value)}>
                  <option value="">Select level</option>
                  {levelOptions.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                </select>
              </Field>
              <Field label="Department" {...fProps("department")}>
                <select style={inputStyle("department")} value={form.department || ""} onChange={e => handleChange("department", e.target.value)}>
                  <option value="">Select department</option>
                  {departmentOptions.map(d => (
                    <option key={d.id} value={d.departmentName}>{d.departmentName} ({d.departmentCode})</option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

          {/* Section 3: Capabilities */}
          <div style={cardStyle}>
            <div style={cardHeaderStyle}>User Capabilities &amp; Attributes</div>
            <div style={grid2Style}>
              <ToggleCard
                title="Supplier User"
                desc="Flag this account as a Supplier portal user"
                checked={!!form.isSupplier}
                onChange={v => setForm(f => ({ ...f, isSupplier: v }))}
              />
              <ToggleCard
                title="Dealer User"
                desc="Flag this account as a Dealer portal user"
                checked={!!form.isDealer}
                onChange={v => setForm(f => ({ ...f, isDealer: v }))}
              />
              <ToggleCard
                title="Service Engineer"
                desc="Identify this user as a Field Service Engineer"
                checked={!!(form.serviceEngineer || form.isServiceUser)}
                onChange={v => setForm(f => ({ ...f, serviceEngineer: v, isServiceUser: v }))}
              />
              <ToggleCard
                title="Delivery Boy"
                desc="Flag this account as an eCommerce Delivery Boy partner"
                checked={!!form.isDeliveryBoy}
                onChange={v => setForm(f => ({ ...f, isDeliveryBoy: v }))}
              />
            </div>

            {form.isSupplier && (
              <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid #E2E8F0" }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: "#1D4ED8", textTransform: "uppercase", marginBottom: 12 }}>
                  Supplier Portal Details
                </div>
                <div style={grid2Style}>
                  <Field label="Linked Supplier">
                    <select style={inputStyle("supplierId")} value={form.supplierId || ""} onChange={e => setForm(f => ({ ...f, supplierId: e.target.value }))}>
                      <option value="">Select Supplier</option>
                      {supplierOptions.map(s => (
                        <option key={s.id || s.supplierId} value={String(s.id || s.supplierId)}>
                          {s.supplierName || s.name || s.companyName || `Supplier #${s.id || s.supplierId}`}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>
            )}

            {form.isDealer && (
              <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid #E2E8F0" }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: "#9D174D", textTransform: "uppercase", marginBottom: 12 }}>
                  Dealer Portal Details
                </div>
                <div style={grid3Style}>
                  <Field label="Dealer Entity Name">
                    <input style={inputStyle("dealerEntityName")} placeholder="e.g. Apex Distributors Pvt Ltd" value={form.dealerEntityName}
                      onChange={e => setForm(f => ({ ...f, dealerEntityName: e.target.value }))} />
                  </Field>
                  <Field label="Dealer GST Number">
                    <input style={inputStyle("dealerGstNo")} placeholder="e.g. 27ABCDE1234F1Z5" value={form.dealerGstNo}
                      onChange={e => setForm(f => ({ ...f, dealerGstNo: e.target.value.toUpperCase() }))} />
                  </Field>
                  <Field label="Principal Company">
                    <input style={inputStyle("dealerPrincipalCompanyName")} placeholder="e.g. Principal Corp" value={form.dealerPrincipalCompanyName}
                      onChange={e => setForm(f => ({ ...f, dealerPrincipalCompanyName: e.target.value }))} />
                  </Field>
                </div>
              </div>
            )}

            {(form.serviceEngineer || form.isServiceUser) && (
              <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid #E2E8F0" }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: "#059669", textTransform: "uppercase", marginBottom: 12 }}>
                  Service Engineer Details
                </div>
                <div style={grid3Style}>
                  <Field label="Service Supervisor">
                    <input style={inputStyle("serviceSupervisorName")} placeholder="e.g. Regional Service Lead" value={form.serviceSupervisorName}
                      onChange={e => setForm(f => ({ ...f, serviceSupervisorName: e.target.value }))} />
                  </Field>
                  <Field label="Franchisee Name">
                    <input style={inputStyle("serviceFranchiseeName")} placeholder="e.g. Metro Service Hub" value={form.serviceFranchiseeName}
                      onChange={e => setForm(f => ({ ...f, serviceFranchiseeName: e.target.value }))} />
                  </Field>
                  <Field label="Service Base Location">
                    <input style={inputStyle("serviceBaseLocation")} placeholder="e.g. Mumbai West" value={form.serviceBaseLocation}
                      onChange={e => setForm(f => ({ ...f, serviceBaseLocation: e.target.value }))} />
                  </Field>
                </div>
              </div>
            )}

            {form.isDeliveryBoy && (
              <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid #E2E8F0" }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: "#4F46E5", textTransform: "uppercase", marginBottom: 12 }}>
                  Delivery Boy Information &amp; Documents
                </div>
                <div style={grid3Style}>
                  <Field label="Vehicle Type">
                    <select style={inputStyle("vehicleType")} value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}>
                      <option value="BIKE">Motorcycle / Bike</option>
                      <option value="SCOOTER">Scooter / Moped</option>
                      <option value="VAN">Delivery Van / Truck</option>
                      <option value="OTHER">Other Vehicle</option>
                    </select>
                  </Field>
                  <Field label="Vehicle Number">
                    <input style={inputStyle("vehicleNumber")} placeholder="e.g. MH-02-AB-1234" value={form.vehicleNumber}
                      onChange={e => setForm(f => ({ ...f, vehicleNumber: e.target.value.toUpperCase() }))} />
                  </Field>
                  <Field label="Driving License Number">
                    <input style={inputStyle("drivingLicenseNumber")} placeholder="e.g. DL-0420110012345" value={form.drivingLicenseNumber}
                      onChange={e => setForm(f => ({ ...f, drivingLicenseNumber: e.target.value.toUpperCase() }))} />
                  </Field>
                  <Field label="Base Location">
                    <input style={inputStyle("baseLocation")} placeholder="e.g. Central Hub" value={form.baseLocation}
                      onChange={e => setForm(f => ({ ...f, baseLocation: e.target.value }))} />
                  </Field>
                  <Field label="Delivery Zone">
                    <select style={inputStyle("deliveryZoneId")} value={form.deliveryZoneId} onChange={e => setForm(f => ({ ...f, deliveryZoneId: e.target.value }))}>
                      <option value="">Select Zone / All Zones</option>
                      {zoneOptions.map(z => <option key={z.id} value={z.id}>{z.zoneName} ({z.zoneCode})</option>)}
                    </select>
                  </Field>
                  <Field label="Supervisor">
                    <input style={inputStyle("deliverySupervisor")} placeholder="e.g. Dispatch Manager" value={form.deliverySupervisor}
                      onChange={e => setForm(f => ({ ...f, deliverySupervisor: e.target.value }))} />
                  </Field>
                  <Field label="Emergency Contact">
                    <input style={inputStyle("emergencyContact")} placeholder="e.g. 9876543210" value={form.emergencyContact}
                      onChange={e => setForm(f => ({ ...f, emergencyContact: e.target.value }))} />
                  </Field>
                  <Field label="Joining Date">
                    <input type="date" style={inputStyle("joiningDate")} value={form.joiningDate}
                      onChange={e => setForm(f => ({ ...f, joiningDate: e.target.value }))} />
                  </Field>
                  <Field label="Availability Status">
                    <select style={inputStyle("availabilityStatus")} value={form.availabilityStatus} onChange={e => setForm(f => ({ ...f, availabilityStatus: e.target.value }))}>
                      <option value="ONLINE">Online</option>
                      <option value="ON_DUTY">On Duty</option>
                      <option value="OFFLINE">Offline</option>
                    </select>
                  </Field>
                </div>
                <div style={{ ...grid3Style, marginTop: 14 }}>
                  <DocBox label="Driving License Doc" url={form.drivingLicenseDoc} uploading={uploadingDoc} onUpload={f => handleDocUpload("drivingLicenseDoc", f)} />
                  <DocBox label="Vehicle RC Document" url={form.vehicleRcDoc} uploading={uploadingDoc} onUpload={f => handleDocUpload("vehicleRcDoc", f)} />
                  <DocBox label="Identity Document" url={form.identityDoc} uploading={uploadingDoc} onUpload={f => handleDocUpload("identityDoc", f)} />
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Contact & Security */}
          <div style={cardStyle}>
            <div style={cardHeaderStyle}>Contact &amp; Security</div>
            <div style={grid3Style}>
              <Field label="Mobile Number" {...fProps("mob_no")}>
                <input style={inputStyle("mob_no")} placeholder="10-digit number" value={form.mob_no}
                  onChange={e => handleChange("mob_no", e.target.value.replace(/\D/g, "").slice(0, 10))}
                  onBlur={() => setTouched(t => ({ ...t, mob_no: true }))} />
              </Field>
              <Field label={isEdit ? "New Password (optional)" : "Password"} req={!isEdit} {...fProps("new_password")}>
                <div style={{ position: "relative" }}>
                  <Lock size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                  <input
                    style={{ ...inputStyle("new_password"), paddingLeft: 36, paddingRight: 36 }}
                    type={showPw ? "text" : "password"}
                    placeholder={isEdit ? "Leave blank to keep" : "Min 8 chars"}
                    value={form.new_password}
                    onChange={e => handleChange("new_password", e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, new_password: true }))}
                  />
                  <button type="button" onClick={() => setShowPw(p => !p)} style={eyeBtnStyle}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {form.new_password && (
                  <div style={{ marginTop: 4 }}>
                    <div style={{ display: "flex", gap: 4 }}>
                      {[1, 2, 3, 4].map(l => (
                        <div key={l} style={{ height: 3, flex: 1, borderRadius: 4, background: l <= str.level ? str.color : "#E2E8F0" }} />
                      ))}
                    </div>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: str.color, marginTop: 3 }}>{str.label}</div>
                  </div>
                )}
              </Field>
              <Field label="Confirm Password" req={!isEdit && !!form.new_password} {...fProps("confirm_password")}>
                <div style={{ position: "relative" }}>
                  <Lock size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} />
                  <input
                    style={{ ...inputStyle("confirm_password"), paddingLeft: 36, paddingRight: 36 }}
                    type={showCpw ? "text" : "password"}
                    placeholder="Re-enter password"
                    value={form.confirm_password}
                    onChange={e => handleChange("confirm_password", e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, confirm_password: true }))}
                  />
                  <button type="button" onClick={() => setShowCpw(p => !p)} style={eyeBtnStyle}>
                    {showCpw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>
            </div>
          </div>

          {/* Sticky Action Footer */}
          <div style={{
            background: "#fff", borderRadius: 14, border: "1px solid #E2E8F0",
            padding: "14px 22px", display: "flex", justifyContent: "flex-end", gap: 12
          }}>
            <button
              type="button"
              onClick={() => navigate("/users")}
              style={{
                background: "#fff", color: "#475569", border: "1.5px solid #CBD5E1",
                borderRadius: 10, padding: "10px 20px", fontSize: 13.5, fontWeight: 700, cursor: "pointer", fontFamily: "inherit"
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                background: "linear-gradient(135deg, #2563EB, #1E3A8A)", color: "#fff", border: "none",
                borderRadius: 10, padding: "10px 26px", fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                boxShadow: "0 4px 14px rgba(37,99,235,0.3)", fontFamily: "inherit"
              }}
            >
              {saving ? "Saving…" : isEdit ? "Update User" : "Create User"}
            </button>
          </div>
        </form>
      )}

      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 1300,
          background: toast.type === "error" ? "#DC2626" : "#059669", color: "#fff",
          padding: "11px 18px", borderRadius: 10, fontSize: 13, fontWeight: 700,
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)"
        }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

function ToggleCard({ title, desc, checked, onChange }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 16px", background: "#F8FAFC", borderRadius: 12, border: "1px solid #E2E8F0"
    }}>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>{title}</div>
        <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 2 }}>{desc}</div>
      </div>
      <label style={{ position: "relative", display: "inline-block", width: 44, height: 24, cursor: "pointer", flexShrink: 0 }}>
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ opacity: 0, width: 0, height: 0 }} />
        <span style={{ position: "absolute", inset: 0, backgroundColor: checked ? "#2563EB" : "#CBD5E1", borderRadius: 24, transition: "0.2s" }}>
          <span style={{ position: "absolute", height: 18, width: 18, left: checked ? 22 : 3, bottom: 3, backgroundColor: "#fff", borderRadius: "50%", transition: "0.2s" }} />
        </span>
      </label>
    </div>
  );
}

function DocBox({ label, url, uploading, onUpload }) {
  return (
    <div style={{ padding: "12px 14px", background: "#F8FAFC", borderRadius: 10, border: "1px dashed #CBD5E1" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#1E293B", marginBottom: 6 }}>{label}</div>
      <input type="file" accept="image/*,.pdf" disabled={uploading} onChange={e => onUpload(e.target.files?.[0])} />
      {url && (
        <div style={{ fontSize: 11.5, color: "#059669", marginTop: 5 }}>
          ✓ Uploaded: <a href={url} target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "underline" }}>View</a>
        </div>
      )}
    </div>
  );
}

const cardStyle = {
  background: "#fff",
  borderRadius: 16,
  border: "1px solid #E2E8F0",
  boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
  padding: "20px 24px",
};
const cardHeaderStyle = {
  fontSize: 14.5,
  fontWeight: 800,
  color: "#0F172A",
  marginBottom: 16,
  paddingBottom: 10,
  borderBottom: "1px solid #F1F5F9",
};
const grid2Style = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 };
const grid3Style = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 };
const eyeBtnStyle = {
  position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
  background: "none", border: "none", cursor: "pointer", color: "#64748B", display: "flex", padding: 2,
};
