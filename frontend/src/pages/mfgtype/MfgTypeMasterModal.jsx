import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog, DialogContent, Box, Typography, Button, TextField,
  IconButton, Chip, Table, TableHead, TableBody, TableRow,
  TableCell, Tooltip, CircularProgress, Switch, FormControl,
  Select, MenuItem, InputAdornment, Alert
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import API from "../../api/api";

export default function MfgTypeMasterModal({ open, onClose, onTypeUpdated }) {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [toast, setToast] = useState({ open: false, msg: "", severity: "success" });

  // Add / Edit form dialog
  const [formDialog, setFormDialog] = useState({ open: false, mode: "add", data: null });
  const [form, setForm] = useState({ mfgTypeCode: "", mfgTypeName: "", description: "", isActive: true });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete confirmation dialog
  const [deleteDialog, setDeleteDialog] = useState({ open: false, data: null });
  const [deleting, setDeleting] = useState(false);

  const showToast = (msg, severity = "success") => {
    setToast({ open: true, msg, severity });
  };

  const fetchTypes = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await API.get("/token/mfg-types");
      setTypes(Array.isArray(res.data) ? res.data : []);
    } catch {
      try {
        const res2 = await API.get("/api/mfg-types");
        setTypes(Array.isArray(res2.data) ? res2.data : []);
      } catch (err) {
        showToast("Failed to fetch MFG Types: " + (err.response?.data?.error || err.message), "error");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchTypes();
    }
  }, [open, fetchTypes]);

  const handleOpenAdd = () => {
    setForm({ mfgTypeCode: "", mfgTypeName: "", description: "", isActive: true });
    setFormError("");
    setFormDialog({ open: true, mode: "add", data: null });
  };

  const handleOpenEdit = (item) => {
    setForm({
      mfgTypeCode: item.mfgTypeCode || "",
      mfgTypeName: item.mfgTypeName || "",
      description: item.description || "",
      isActive: item.isActive !== false && item.status !== "Inactive",
    });
    setFormError("");
    setFormDialog({ open: true, mode: "edit", data: item });
  };

  const handleSave = async () => {
    const code = form.mfgTypeCode.trim().toUpperCase();
    const name = form.mfgTypeName.trim();

    if (!code) {
      setFormError("MFG Type Code is required");
      return;
    }
    if (!name) {
      setFormError("MFG Type Name is required");
      return;
    }

    setSaving(true);
    setFormError("");

    const payload = {
      mfgTypeCode: code,
      mfgTypeName: name,
      description: form.description ? form.description.trim() : "",
      isActive: form.isActive,
      status: form.isActive ? "Active" : "Inactive",
    };

    try {
      if (formDialog.mode === "add") {
        await API.post("/token/mfg-types", payload);
        showToast("MFG Type created successfully", "success");
      } else {
        await API.put(`/token/mfg-types/${formDialog.data.id}`, payload);
        showToast("MFG Type updated successfully", "success");
      }
      setFormDialog({ open: false, mode: "add", data: null });
      fetchTypes(true);
      if (onTypeUpdated) onTypeUpdated();
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || err.message || "Failed to save MFG Type";
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      await API.patch(`/token/mfg-types/${item.id}/status`);
      showToast(`MFG Type '${item.mfgTypeName}' marked as ${!item.isActive ? "Active" : "Inactive"}`, "success");
      fetchTypes(true);
      if (onTypeUpdated) onTypeUpdated();
    } catch (err) {
      showToast(err.response?.data?.error || "Failed to toggle status", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog.data) return;
    setDeleting(true);
    try {
      await API.delete(`/token/mfg-types/${deleteDialog.data.id}`);
      showToast(`MFG Type '${deleteDialog.data.mfgTypeName}' deleted successfully`, "success");
      setDeleteDialog({ open: false, data: null });
      fetchTypes(true);
      if (onTypeUpdated) onTypeUpdated();
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || "Failed to delete MFG Type";
      showToast(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  // Filtered list
  const filteredTypes = types.filter(t => {
    const q = search.toLowerCase();
    const matchQ = !q || (t.mfgTypeCode || "").toLowerCase().includes(q) ||
      (t.mfgTypeName || "").toLowerCase().includes(q) ||
      (t.description || "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "ALL" ? true :
      statusFilter === "ACTIVE" ? t.isActive !== false : t.isActive === false;
    return matchQ && matchStatus;
  });

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        sx={{ zIndex: 1700 }}
        PaperProps={{
          sx: {
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow: "0 32px 80px rgba(0,0,0,0.28)",
            maxHeight: "92vh",
            display: "flex",
            flexDirection: "column",
          }
        }}
      >
        {/* Banner Header */}
        <Box sx={{
          background: "linear-gradient(135deg, #0F172A 0%, #C2410C 50%, #EA580C 100%)",
          px: 3.5, py: 2.2,
          display: "flex", alignItems: "center", justifyContent: "space-between"
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{
              width: 38, height: 38, borderRadius: "10px",
              background: "rgba(255,255,255,0.18)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <PrecisionManufacturingIcon sx={{ color: "#fff", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 17, fontWeight: 900, color: "#fff" }}>
                Manufacturing Type Master
              </Typography>
              <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.7)", mt: 0.2 }}>
                Configure Discrete, Process, Project & custom manufacturing classifications
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Tooltip title="Refresh data">
              <IconButton size="small" onClick={() => fetchTypes()} sx={{ color: "rgba(255,255,255,0.8)" }}>
                <RefreshIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose} sx={{ color: "rgba(255,255,255,0.8)" }}>
              <CloseIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>

        {/* Content Body */}
        <DialogContent sx={{ p: 3, background: "#F8FAFC", overflowY: "auto", flex: 1 }}>
          {/* Action Toolbar */}
          <Box sx={{
            display: "flex", flexWrap: "wrap", alignItems: "center",
            justifyContent: "space-between", gap: 1.5, mb: 2.5
          }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1, minWidth: 260 }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Search by code, name, description..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 18, color: "#94A3B8" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  maxWidth: 360,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    background: "#fff",
                    fontSize: 13,
                    "& fieldset": { borderColor: "#E2E8F0" }
                  }
                }}
              />
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <Select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  sx={{
                    borderRadius: "10px", background: "#fff", fontSize: 12.5,
                    "& fieldset": { borderColor: "#E2E8F0" }
                  }}
                >
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  <MenuItem value="ACTIVE">Active Only</MenuItem>
                  <MenuItem value="INACTIVE">Inactive Only</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={handleOpenAdd}
              sx={{
                textTransform: "none",
                borderRadius: "9px",
                background: "linear-gradient(135deg, #C2410C 0%, #EA580C 100%)",
                fontSize: 12.5,
                fontWeight: 700,
                px: 2.2, py: 0.8,
                boxShadow: "0 2px 10px rgba(234,88,12,0.30)",
                "&:hover": {
                  background: "linear-gradient(135deg, #9A3412 0%, #C2410C 100%)",
                }
              }}
            >
              + New MFG Type
            </Button>
          </Box>

          {/* Table Container */}
          <Box sx={{
            background: "#fff",
            borderRadius: "14px",
            border: "1px solid #E2E8F0",
            overflow: "hidden",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)"
          }}>
            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 8 }}>
                <CircularProgress size={30} sx={{ color: "#EA580C" }} />
              </Box>
            ) : filteredTypes.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 7, px: 3 }}>
                <Box sx={{
                  width: 56, height: 56, borderRadius: "50%", background: "#FFF7ED",
                  color: "#EA580C", display: "inline-flex", alignItems: "center",
                  justifyContent: "center", mb: 1.5
                }}>
                  <PrecisionManufacturingIcon sx={{ fontSize: 28 }} />
                </Box>
                <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
                  No Manufacturing Types Found
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#64748B", mt: 0.5, mb: 2 }}>
                  {search ? "No records match your search criteria." : "Get started by adding your first manufacturing classification."}
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                  onClick={handleOpenAdd}
                  sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#EA580C", color: "#EA580C", fontWeight: 700 }}
                >
                  Create First MFG Type
                </Button>
              </Box>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow sx={{
                    background: "#F8FAFC",
                    "& th": {
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#64748B",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      py: 1.5,
                      borderBottom: "1px solid #E2E8F0"
                    }
                  }}>
                    <TableCell sx={{ width: 140 }}>Code</TableCell>
                    <TableCell sx={{ width: 170 }}>Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="center" sx={{ width: 110 }}>Status</TableCell>
                    <TableCell align="right" sx={{ width: 140 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTypes.map((item) => {
                    const isActive = item.isActive !== false && item.status !== "Inactive";
                    return (
                      <TableRow
                        key={item.id}
                        sx={{
                          "&:hover": { background: "#F8FAFC" },
                          "& td": { py: 1.4, fontSize: 13, borderBottom: "1px solid #F1F5F9" }
                        }}
                      >
                        <TableCell>
                          <Typography sx={{
                            fontFamily: "monospace",
                            fontWeight: 700,
                            fontSize: 12,
                            color: "#0F172A",
                            background: "#F1F5F9",
                            display: "inline-block",
                            px: 1, py: 0.3,
                            borderRadius: "6px"
                          }}>
                            {item.mfgTypeCode}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#0F172A" }}>
                          {item.mfgTypeName}
                        </TableCell>
                        <TableCell sx={{ color: "#64748B", fontSize: 12.5 }}>
                          {item.description || "—"}
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={isActive ? "Active" : "Inactive"}
                            size="small"
                            sx={{
                              background: isActive ? "#DCFCE7" : "#FEE2E2",
                              color: isActive ? "#15803D" : "#B91C1C",
                              fontWeight: 700,
                              fontSize: 10.5,
                              height: 20
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                            <Tooltip title={isActive ? "Deactivate" : "Activate"}>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(item)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#16A34A" },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#16A34A" }
                                }}
                              />
                            </Tooltip>
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => handleOpenEdit(item)}
                                sx={{ color: "#3B82F6", p: 0.7, "&:hover": { background: "#EFF6FF" } }}
                              >
                                <EditIcon sx={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => setDeleteDialog({ open: true, data: item })}
                                sx={{ color: "#EF4444", p: 0.7, "&:hover": { background: "#FEF2F2" } }}
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Form Modal (Rule #3: 560px modal, 2x2 grid standard) */}
      <Dialog
        open={formDialog.open}
        onClose={() => !saving && setFormDialog({ open: false, mode: "add", data: null })}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            maxWidth: "560px !important",
            width: "100% !important",
            borderRadius: "18px !important",
            overflow: "hidden"
          }
        }}
      >
        <Box sx={{
          background: "linear-gradient(135deg, #1E293B, #0F172A)",
          px: 3, py: 2,
          display: "flex", alignItems: "center", justifyContent: "space-between"
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: "8px",
              background: "rgba(255,255,255,0.15)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <PrecisionManufacturingIcon sx={{ color: "#fff", fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>
                {formDialog.mode === "add" ? "Create MFG Type" : "Edit MFG Type"}
              </Typography>
              <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>
                {formDialog.mode === "add" ? "Define a new manufacturing classification" : `Editing: ${formDialog.data?.mfgTypeName}`}
              </Typography>
            </Box>
          </Box>
          <IconButton
            size="small"
            onClick={() => setFormDialog({ open: false, mode: "add", data: null })}
            disabled={saving}
            sx={{ color: "rgba(255,255,255,0.7)" }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        <DialogContent sx={{ p: 3, background: "#F8FAFC" }}>
          {formError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: "10px", fontSize: 12.5 }}>
              {formError}
            </Alert>
          )}

          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            {/* Field 1: Code */}
            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.6, letterSpacing: "0.04em" }}>
                MFG Type Code <span style={{ color: "#EF4444" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. HYBRID"
                value={form.mfgTypeCode}
                onChange={e => setForm(p => ({ ...p, mfgTypeCode: e.target.value.toUpperCase() }))}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    background: "#fff",
                    fontSize: 13,
                    fontFamily: "monospace",
                    fontWeight: 600,
                    "& fieldset": { borderColor: "#CBD5E1" },
                    "&.Mui-focused fieldset": { borderColor: "#EA580C" }
                  }
                }}
              />
            </Box>

            {/* Field 2: Name */}
            <Box>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.6, letterSpacing: "0.04em" }}>
                MFG Type Name <span style={{ color: "#EF4444" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Hybrid Production"
                value={form.mfgTypeName}
                onChange={e => setForm(p => ({ ...p, mfgTypeName: e.target.value }))}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    background: "#fff",
                    fontSize: 13,
                    fontWeight: 600,
                    "& fieldset": { borderColor: "#CBD5E1" },
                    "&.Mui-focused fieldset": { borderColor: "#EA580C" }
                  }
                }}
              />
            </Box>

            {/* Field 3: Status */}
            <Box sx={{ gridColumn: "1 / -1" }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.6, letterSpacing: "0.04em" }}>
                Status
              </Typography>
              <Box sx={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                p: "10px 14px", background: "#fff", borderRadius: "10px", border: "1.5px solid #CBD5E1"
              }}>
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: form.isActive ? "#15803D" : "#64748B" }}>
                    {form.isActive ? "Active (Available in dropdowns)" : "Inactive (Hidden from new dropdown selections)"}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: "#94A3B8" }}>
                    Inactive types cannot be chosen for new organisations
                  </Typography>
                </Box>
                <Switch
                  checked={form.isActive}
                  onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": { color: "#16A34A" },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#16A34A" }
                  }}
                />
              </Box>
            </Box>

            {/* Field 4: Description (full span) */}
            <Box sx={{ gridColumn: "1 / -1" }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.6, letterSpacing: "0.04em" }}>
                Description
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Brief description of manufacturing characteristics, workflows and production lines..."
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    background: "#fff",
                    fontSize: 13,
                    "& fieldset": { borderColor: "#CBD5E1" },
                    "&.Mui-focused fieldset": { borderColor: "#EA580C" }
                  }
                }}
              />
            </Box>
          </Box>
        </DialogContent>

        <Box sx={{
          px: 3, py: 2, background: "#fff", borderTop: "1px solid #E2E8F0",
          display: "flex", justifyContent: "flex-end", gap: 1.5
        }}>
          <Button
            variant="outlined"
            onClick={() => setFormDialog({ open: false, mode: "add", data: null })}
            disabled={saving}
            sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#CBD5E1", color: "#64748B", fontWeight: 700 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #C2410C 0%, #EA580C 100%)",
              fontWeight: 700,
              px: 3,
              "&:hover": { background: "linear-gradient(135deg, #9A3412 0%, #C2410C 100%)" }
            }}
          >
            {saving ? "Saving…" : formDialog.mode === "add" ? "Create MFG Type" : "Save Changes"}
          </Button>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleting && setDeleteDialog({ open: false, data: null })}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "16px", p: 1 } }}
      >
        <DialogContent sx={{ textAlign: "center", pt: 3 }}>
          <Box sx={{
            width: 50, height: 50, borderRadius: "50%", background: "#FEE2E2",
            color: "#EF4444", display: "inline-flex", alignItems: "center",
            justifyContent: "center", mb: 1.5
          }}>
            <WarningAmberIcon sx={{ fontSize: 28 }} />
          </Box>
          <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0F172A", mb: 1 }}>
            Delete Manufacturing Type?
          </Typography>
          <Typography sx={{ fontSize: 13, color: "#64748B", mb: 1 }}>
            Are you sure you want to permanently delete <strong>{deleteDialog.data?.mfgTypeName}</strong>?
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#94A3B8" }}>
            Note: If any Organisations are currently using this MFG Type, deletion will be blocked to preserve data integrity.
          </Typography>
        </DialogContent>
        <Box sx={{ p: 2, display: "flex", justifyContent: "center", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => setDeleteDialog({ open: false, data: null })}
            disabled={deleting}
            sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#CBD5E1", color: "#64748B" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={deleting}
            sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 700, px: 2.5 }}
          >
            {deleting ? "Deleting…" : "Confirm Delete"}
          </Button>
        </Box>
      </Dialog>

      {/* Floating In-App Toast */}
      {toast.open && (
        <Box sx={{
          position: "fixed", bottom: 28, right: 28, zIndex: 9999,
          background: toast.severity === "error" ? "#FEF2F2" : "#ECFDF5",
          border: `1.5px solid ${toast.severity === "error" ? "#FECACA" : "#A7F3D0"}`,
          color: toast.severity === "error" ? "#991B1B" : "#065F46",
          borderRadius: "12px", px: 2.2, py: 1.4,
          boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          display: "flex", alignItems: "center", gap: 1.2
        }}>
          {toast.severity === "error" ? (
            <WarningAmberIcon sx={{ fontSize: 18, color: "#DC2626" }} />
          ) : (
            <CheckCircleOutlineIcon sx={{ fontSize: 18, color: "#16A34A" }} />
          )}
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
            {toast.msg}
          </Typography>
          <IconButton size="small" onClick={() => setToast({ open: false, msg: "", severity: "success" })} sx={{ ml: 1, p: 0.2 }}>
            <CloseIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Box>
      )}
    </>
  );
}
